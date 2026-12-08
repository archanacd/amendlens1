import json
from functools import lru_cache
from pathlib import Path
from typing import Dict, List, Optional

from fastapi import APIRouter, Query

PROJECT_ROOT = Path(__file__).resolve().parents[3]
CHUNKS_PATH = PROJECT_ROOT / "data/processed/constitution_of_india_chunks.jsonl"

router = APIRouter(prefix="/api/articles", tags=["Articles"])


@lru_cache(maxsize=1)
def _load_body_chunks() -> List[Dict]:
    if not CHUNKS_PATH.exists():
        return []
    chunks = [
        json.loads(line)
        for line in CHUNKS_PATH.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    return [c for c in chunks if c.get("page_start", 0) > 33]


@router.get("")
def list_articles(
    skip: int = Query(0, ge=0),
    limit: int = Query(30, ge=1, le=100),
    part: Optional[str] = Query(None),
):
    """List Constitution body chunks from data/processed/constitution_of_india_chunks.jsonl."""
    chunks = _load_body_chunks()
    if part:
        chunks = [c for c in chunks if (c.get("part") or "").lower() == part.lower()]
    total = len(chunks)
    items = chunks[skip : skip + limit]
    return {"total": total, "items": items}


@router.get("/search")
def search_articles(
    q: str = Query(..., min_length=1, max_length=200),
    limit: int = Query(20, ge=1, le=50),
):
    """Search Constitution body chunks by Article number, title, part, or keyword."""
    query = q.strip().lower()
    chunks = _load_body_chunks()
    matches = []
    for c in chunks:
        art = str(c.get("article_number") or "").lower()
        title = (c.get("article_title") or "").lower()
        part = (c.get("part") or "").lower()
        text = c.get("text", "").lower()
        if query == art or query in art or query in title or query in part or query in text:
            matches.append(c)
            if len(matches) >= limit:
                break
    return {"total": len(matches), "items": matches}
