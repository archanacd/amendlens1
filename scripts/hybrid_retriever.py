"""BM25 keyword search and Hybrid (BM25 + FAISS BGE-M3) Reciprocal Rank Fusion retriever."""

import json
import os
import re
from pathlib import Path
from typing import Dict, List, Optional

from rank_bm25 import BM25Okapi

CHUNKS_PATH = Path("data/processed/constitution_of_india_chunks.jsonl")
FAISS_INDEX_PATH = Path("data/indexes/constitution_bge_m3.faiss")
METADATA_PATH = Path("data/indexes/constitution_chunk_metadata.jsonl")
TEST_REPORT_PATH = Path("data/indexes/hybrid_test_results.json")

MODEL_NAME = "BAAI/bge-m3"
TOKEN_RE = re.compile(r"[\w\u0c80-\u0cff]+", re.UNICODE)
BODY_ARTICLE_RE = re.compile(
    r"(?:^|\n)\s*(?:\d+\[)?(\d+[A-Z]*)\.\s+[^\n]{2,120}?(?:—|\n[^\n]{0,80}—)",
    re.MULTILINE,
)


def tokenize_legal_text(text: str) -> List[str]:
    """
    Unicode-aware tokenizer for English and Kannada constitutional text.
    - Lowercases ASCII/Unicode text without stripping numbers, Article IDs, or negations.
    - Preserves Kannada Unicode block (\u0c80-\u0cff) and alphanumeric tokens.
    """
    return TOKEN_RE.findall(text.lower())


class HybridRetriever:
    """Combines BM25Okapi keyword search and FAISS BGE-M3 semantic search via RRF."""

    def __init__(
        self,
        rrf_k: int = 60,
        w_bm25: float = 1.0,
        w_faiss: float = 1.0,
        mode: Optional[str] = None,
    ):
        self.rrf_k = rrf_k
        self.w_bm25 = w_bm25
        self.w_faiss = w_faiss
        self.mode = (mode or os.getenv("RETRIEVAL_MODE", "hybrid")).strip().lower()
        if self.mode not in ("hybrid", "bm25"):
            raise ValueError(f"Unsupported RETRIEVAL_MODE: {self.mode!r}. Use 'hybrid' or 'bm25'.")

        self.chunks: List[Dict] = [
            json.loads(line)
            for line in CHUNKS_PATH.read_text(encoding="utf-8").splitlines()
            if line.strip()
        ]
        self.chunk_by_id: Dict[str, Dict] = {c["chunk_id"]: c for c in self.chunks}
        self.effective_articles: Dict[str, Optional[str]] = {}
        self.chunk_articles_set: Dict[str, set] = {}
        for c in self.chunks:
            art = c["article_number"]
            arts_in_chunk = set()
            if art:
                arts_in_chunk.add(str(art).upper())
            if c["page_start"] > 33:
                for m in BODY_ARTICLE_RE.findall(c["text"]):
                    arts_in_chunk.add(m.upper())
                if art is None and arts_in_chunk:
                    art = sorted(arts_in_chunk)[0]
            self.effective_articles[c["chunk_id"]] = art
            self.chunk_articles_set[c["chunk_id"]] = arts_in_chunk

        # Build BM25 index over all 589 chunks
        tokenized_corpus = [tokenize_legal_text(c["text"]) for c in self.chunks]
        self.bm25 = BM25Okapi(tokenized_corpus)

        self.faiss_index = None
        self.metadata: List[Dict] = []
        self.tokenizer = None
        self.model = None

        if len(self.chunks) != 589:
            raise RuntimeError(f"Expected 589 chunks, got {len(self.chunks)}")

        if self.mode == "hybrid":
            import faiss
            from transformers import AutoModel, AutoTokenizer

            self.faiss_index = faiss.read_index(str(FAISS_INDEX_PATH))
            self.metadata = [
                json.loads(line)
                for line in METADATA_PATH.read_text(encoding="utf-8").splitlines()
                if line.strip()
            ]
            if self.faiss_index.ntotal != 589:
                raise RuntimeError(
                    f"Expected 589 FAISS vectors, got {self.faiss_index.ntotal}"
                )
            self.tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
            self.model = AutoModel.from_pretrained(MODEL_NAME)
            self.model.eval()

    def _encode_query(self, query: str):
        import numpy as np
        import torch

        with torch.no_grad():
            encoded = self.tokenizer(
                [query], padding=True, truncation=True, max_length=512, return_tensors="pt"
            )
            outputs = self.model(**encoded)
            cls_emb = outputs.last_hidden_state[:, 0]
            norm_emb = torch.nn.functional.normalize(cls_emb, p=2, dim=1)
            return norm_emb.cpu().numpy().astype(np.float32)

    def search_bm25(self, query: str, top_k: int = 10) -> List[Dict]:
        tokens = tokenize_legal_text(query)
        scores = self.bm25.get_scores(tokens)
        top_pairs = sorted(enumerate(scores), key=lambda x: x[1], reverse=True)[:top_k]
        results = []
        rank = 0
        for idx, raw_score in top_pairs:
            score = float(raw_score)
            if score <= 0.0:
                continue
            rank += 1
            c = self.chunks[int(idx)]
            results.append(
                {
                    "chunk_id": c["chunk_id"],
                    "bm25_rank": rank,
                    "bm25_score": score,
                }
            )
        return results

    def search_faiss(self, query: str, top_k: int = 10) -> List[Dict]:
        if self.mode != "hybrid" or self.faiss_index is None:
            return []
        q_emb = self._encode_query(query)
        scores, indices = self.faiss_index.search(q_emb, top_k)
        results = []
        for rank, (idx, score) in enumerate(zip(indices[0], scores[0]), start=1):
            meta = self.metadata[int(idx)]
            results.append(
                {
                    "chunk_id": meta["chunk_id"],
                    "faiss_rank": rank,
                    "faiss_score": float(score),
                }
            )
        return results

    def search_hybrid(
        self, query: str, top_k: int = 5, candidate_k: int = 25
    ) -> List[Dict]:
        bm25_hits = self.search_bm25(query, top_k=candidate_k)
        faiss_hits = self.search_faiss(query, top_k=candidate_k)

        # Detect explicit Article number in English ("Article 15") or Kannada ("ವಿಧಿ 21")
        art_mentions = {
            m.upper()
            for m in re.findall(r"(?:article|ವಿಧಿ)\s+(\d+[A-Z]*)", query, re.IGNORECASE)
        }

        merged: Dict[str, Dict] = {}

        for hit in bm25_hits:
            cid = hit["chunk_id"]
            merged[cid] = {
                "chunk_id": cid,
                "bm25_rank": hit["bm25_rank"],
                "faiss_rank": None,
                "rrf_score": self.w_bm25 / (self.rrf_k + hit["bm25_rank"]),
                "found_by": ["bm25"],
            }

        for hit in faiss_hits:
            cid = hit["chunk_id"]
            rrf_add = self.w_faiss / (self.rrf_k + hit["faiss_rank"])
            if cid in merged:
                merged[cid]["faiss_rank"] = hit["faiss_rank"]
                merged[cid]["rrf_score"] += rrf_add
                merged[cid]["found_by"].append("faiss")
            else:
                merged[cid] = {
                    "chunk_id": cid,
                    "bm25_rank": None,
                    "faiss_rank": hit["faiss_rank"],
                    "rrf_score": rrf_add,
                    "found_by": ["faiss"],
                }

        # Ensure exact Article-number matches are always included as candidates
        if art_mentions:
            for c in self.chunks:
                arts_set = self.chunk_articles_set.get(c["chunk_id"], set())
                if arts_set & art_mentions:
                    cid = c["chunk_id"]
                    if cid not in merged:
                        merged[cid] = {
                            "chunk_id": cid,
                            "bm25_rank": None,
                            "faiss_rank": None,
                            "rrf_score": 0.0,
                            "found_by": ["exact_article"],
                        }

        # Apply ranking adjustments in retrieval layer:
        # 1. Down-weight front-matter / Table of Contents chunks (pages 1-33 with no article_number)
        # 2. Boost exact Article-number matches when explicitly queried
        for cid, item in merged.items():
            c = self.chunk_by_id[cid]
            arts_set = self.chunk_articles_set.get(cid, set())
            if c["article_number"] is None and not arts_set and c["page_end"] <= 33:
                item["rrf_score"] *= 0.65
            if arts_set & art_mentions:
                item["rrf_score"] += 0.02

        ranked = sorted(merged.values(), key=lambda x: x["rrf_score"], reverse=True)[:top_k]
        final_results = []
        for final_rank, item in enumerate(ranked, start=1):
            c = self.chunk_by_id[item["chunk_id"]]
            arts_set = self.chunk_articles_set.get(item["chunk_id"], set())
            matched_arts = sorted(arts_set & art_mentions) if art_mentions else []
            resolved_art = (
                matched_arts[0]
                if matched_arts
                else (self.effective_articles.get(item["chunk_id"]) or c["article_number"])
            )
            final_results.append(
                {
                    "hybrid_rank": final_rank,
                    "chunk_id": item["chunk_id"],
                    "article_number": resolved_art,
                    "article_title": c["article_title"],
                    "part": c["part"],
                    "page_start": c["page_start"],
                    "page_end": c["page_end"],
                    "bm25_rank": item["bm25_rank"],
                    "faiss_rank": item["faiss_rank"],
                    "rrf_score": round(item["rrf_score"], 6),
                    "found_by": item["found_by"],
                }
            )
        return final_results


def run_tests() -> None:
    retriever = HybridRetriever()
    print(
        f"BM25 indexed chunks: {len(retriever.chunks)} | "
        f"FAISS vectors: {retriever.faiss_index.ntotal}"
    )

    test_queries = [
        "Protection of life and personal liberty",
        "Article 14 equality before law",
        "Freedom of speech and expression",
        "Constitutional remedies under Article 32",
        "Fundamental duties",
        "State emergency provisions",
        "ಜೀವ ಮತ್ತು ವೈಯಕ್ತಿಕ ಸ್ವಾತಂತ್ರ್ಯದ ರಕ್ಷಣೆ",
    ]

    all_results = []
    for q in test_queries:
        hits = retriever.search_hybrid(q, top_k=3)
        all_results.append({"query": q, "results": hits})
        print(f"\nQUERY: {q}")
        for h in hits:
            print(
                f"  #{h['hybrid_rank']} {h['chunk_id']} | Art={h['article_number']} | "
                f"Pages={h['page_start']}-{h['page_end']} | "
                f"BM25={h['bm25_rank']} | FAISS={h['faiss_rank']} | "
                f"RRF={h['rrf_score']} | by={h['found_by']}"
            )

    TEST_REPORT_PATH.write_text(
        json.dumps(all_results, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"\nSaved test results to {TEST_REPORT_PATH}")


if __name__ == "__main__":
    run_tests()
