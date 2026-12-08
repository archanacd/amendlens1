"""Generate BGE-M3 embeddings for Constitution chunks and build a local FAISS index."""

import json
import time
from pathlib import Path

import faiss
import numpy as np
import torch
from transformers import AutoModel, AutoTokenizer

CHUNKS_PATH = Path("data/processed/constitution_of_india_chunks.jsonl")
INDEXES_DIR = Path("data/indexes")
FAISS_INDEX_PATH = INDEXES_DIR / "constitution_bge_m3.faiss"
METADATA_PATH = INDEXES_DIR / "constitution_chunk_metadata.jsonl"
MANIFEST_PATH = INDEXES_DIR / "index_manifest.json"

MODEL_NAME = "BAAI/bge-m3"
BATCH_SIZE = 8


def build_index() -> None:
    if not CHUNKS_PATH.exists():
        raise FileNotFoundError(f"Chunks file not found: {CHUNKS_PATH}")

    INDEXES_DIR.mkdir(parents=True, exist_ok=True)

    chunks = [
        json.loads(line)
        for line in CHUNKS_PATH.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    texts = [c["text"] for c in chunks]
    print(f"Loaded {len(chunks)} chunks from {CHUNKS_PATH}")

    t0 = time.time()
    print(f"Loading model {MODEL_NAME} on CPU...")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    model = AutoModel.from_pretrained(MODEL_NAME)
    model.eval()

    def encode_texts(text_list):
        all_embs = []
        with torch.no_grad():
            for i in range(0, len(text_list), BATCH_SIZE):
                batch = text_list[i : i + BATCH_SIZE]
                encoded = tokenizer(
                    batch,
                    padding=True,
                    truncation=True,
                    max_length=512,
                    return_tensors="pt",
                )
                outputs = model(**encoded)
                # BGE-M3 dense embedding: CLS token pooling + L2 normalization
                cls_emb = outputs.last_hidden_state[:, 0]
                norm_emb = torch.nn.functional.normalize(cls_emb, p=2, dim=1)
                all_embs.append(norm_emb.cpu().numpy())
                if (i // BATCH_SIZE) % 10 == 0 or i + BATCH_SIZE >= len(text_list):
                    print(f"  Encoded {min(i + BATCH_SIZE, len(text_list))}/{len(text_list)} chunks")
        return np.vstack(all_embs).astype(np.float32)

    print(f"Generating normalized embeddings (batch_size={BATCH_SIZE})...")
    embeddings = encode_texts(texts)
    num_vectors, dim = embeddings.shape

    if num_vectors != len(chunks):
        raise RuntimeError(f"Expected {len(chunks)} embeddings, got {num_vectors}")

    index = faiss.IndexFlatIP(dim)
    index.add(embeddings)
    faiss.write_index(index, str(FAISS_INDEX_PATH))

    with METADATA_PATH.open("w", encoding="utf-8") as f:
        for vec_id, chunk in enumerate(chunks):
            record = {
                "vector_id": vec_id,
                "chunk_id": chunk["chunk_id"],
                "document_id": chunk["document_id"],
                "article_number": chunk["article_number"],
                "article_title": chunk["article_title"],
                "part": chunk["part"],
                "page_start": chunk["page_start"],
                "page_end": chunk["page_end"],
                "language": chunk["language"],
                "char_count": chunk["char_count"],
                "chunk_index": chunk["chunk_index"],
            }
            f.write(json.dumps(record, ensure_ascii=False) + "\n")

    elapsed = round(time.time() - t0, 2)
    manifest = {
        "model_name": MODEL_NAME,
        "embedding_dimensions": int(dim),
        "num_vectors": int(num_vectors),
        "faiss_index_type": "IndexFlatIP",
        "similarity_metric": "cosine_similarity (inner product on L2-normalized vectors)",
        "normalized_embeddings": True,
        "device": "cpu",
        "execution_time_seconds": elapsed,
        "faiss_index_file": str(FAISS_INDEX_PATH.as_posix()),
        "metadata_file": str(METADATA_PATH.as_posix()),
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print("Manifest:", json.dumps(manifest, indent=2))

    # Reload & sample similarity search verification
    reloaded = faiss.read_index(str(FAISS_INDEX_PATH))
    query = "protection of life and personal liberty"
    q_emb = encode_texts([query])
    scores, indices = reloaded.search(q_emb, 3)
    print(f"\nSample query: {query!r}")
    for rank, (idx, score) in enumerate(zip(indices[0], scores[0]), start=1):
        meta = chunks[idx]
        print(
            f"  #{rank} chunk_id={meta['chunk_id']} score={score:.4f} "
            f"article={meta['article_number']} part={meta['part']} "
            f"pages={meta['page_start']}-{meta['page_end']}"
        )


if __name__ == "__main__":
    build_index()
