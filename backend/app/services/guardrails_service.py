"""Guardrails for evidence validation, citation verification, and safe fallbacks."""

import re
from typing import Dict, List, Literal, Set, Tuple

CHUNK_REF_RE = re.compile(r"\b(coi_\d{5})\b", re.IGNORECASE)
ARTICLE_REF_RE = re.compile(r"\bArticle\s+(\d+[A-Z]*)\b", re.IGNORECASE)
PAGE_RANGE_RE = re.compile(r"\bpp?\.\s*(\d+)(?:\s*-\s*(\d+))?", re.IGNORECASE)


def validate_evidence(evidence: List[Dict]) -> bool:
    """Ensure retrieved evidence is non-empty and contains valid chunk metadata."""
    if not evidence:
        return False
    for item in evidence:
        if not item.get("chunk_id") or not item.get("text", "").strip():
            return False
        if item.get("page_start") is None or item.get("page_end") is None:
            return False
    return True


def validate_answer_citations(answer_text: str, evidence: List[Dict]) -> Tuple[bool, str]:
    """
    Verify that any chunk IDs, Article numbers, and page references in the generated
    answer match the retrieved evidence metadata.
    """
    if not answer_text or not answer_text.strip():
        return False, "Empty generated answer."

    valid_chunks: Set[str] = {e["chunk_id"].lower() for e in evidence}
    valid_articles: Set[str] = {
        str(e["article_number"]).upper()
        for e in evidence
        if e.get("article_number") is not None
    }
    valid_pages: Set[int] = set()
    for e in evidence:
        for p in range(int(e["page_start"]), int(e["page_end"]) + 1):
            valid_pages.add(p)

    # 1. Check chunk IDs
    cited_chunks = [m.lower() for m in CHUNK_REF_RE.findall(answer_text)]
    for cid in cited_chunks:
        if cid not in valid_chunks:
            return False, f"Fabricated chunk ID detected: {cid}"

    # 2. Check Article numbers
    cited_articles = [m.upper() for m in ARTICLE_REF_RE.findall(answer_text)]
    for art in cited_articles:
        if art not in valid_articles:
            return False, f"Unsupported Article number detected: Article {art}"

    # 3. Check page references
    for start_s, end_s in PAGE_RANGE_RE.findall(answer_text):
        p_start = int(start_s)
        p_end = int(end_s) if end_s else p_start
        if p_start not in valid_pages or p_end not in valid_pages:
            return False, f"Unsupported page reference detected: pp. {p_start}-{p_end}"

    return True, "ok"


def safe_fallback_message(language: Literal["en", "kn"]) -> str:
    """Return a safe educational-awareness fallback when evidence or citations fail."""
    if language == "kn":
        return (
            "ಲಭ್ಯವಿರುವ ಸಂವಿಧಾನದ ಸಾಕ್ಷ್ಯಗಳಿಂದ ಈ ಪ್ರಶ್ನೆಗೆ ವಿಶ್ವಾಸಾರ್ಹವಾಗಿ ಉತ್ತರಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. "
            "ದಯವಿಟ್ಟು ಅಧಿಕೃತ ಮೂಲಗಳನ್ನು ಪರಿಶೀಲಿಸಿ."
        )
    return (
        "AmendLens cannot confidently answer this question using its available "
        "retrieved constitutional sources. Please refer to official Government of India "
        "publications or consult a qualified legal professional."
    )
