"""Wrapper around scripts/hybrid_retriever.py for backend QA."""

import os
import sys
from pathlib import Path
from typing import Dict, List, Optional

PROJECT_ROOT = Path(__file__).resolve().parents[3]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

_retriever = None


def get_retriever():
    """Lazily initialize and return the singleton HybridRetriever."""
    global _retriever
    if _retriever is None:
        prev_cwd = Path.cwd()
        try:
            os.chdir(PROJECT_ROOT)
            from scripts.hybrid_retriever import HybridRetriever

            _retriever = HybridRetriever()
        finally:
            os.chdir(prev_cwd)
    return _retriever


def retrieve_evidence(question: str, top_k: int = 3) -> List[Dict]:
    """Retrieve top-k Constitution chunks with full text and metadata."""
    retriever = get_retriever()
    hits = retriever.search_hybrid(question, top_k=top_k)
    enriched: List[Dict] = []
    for h in hits:
        chunk = retriever.chunk_by_id[h["chunk_id"]]
        enriched.append(
            {
                "chunk_id": h["chunk_id"],
                "article_number": h["article_number"],
                "article_title": h["article_title"],
                "part": h["part"],
                "page_start": h["page_start"],
                "page_end": h["page_end"],
                "found_by": h["found_by"],
                "rrf_score": h["rrf_score"],
                "text": chunk["text"],
            }
        )
    return enriched
