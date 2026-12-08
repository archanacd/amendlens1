"""Chunk extracted Constitution of India pages into natural, searchable JSONL chunks."""

import json
import re
from pathlib import Path
from typing import Dict, List, Optional, Tuple

INPUT_PATH = Path("data/processed/constitution_of_india_pages.json")
OUTPUT_CHUNKS_PATH = Path("data/processed/constitution_of_india_chunks.jsonl")
OUTPUT_REPORT_PATH = Path("data/processed/chunking_report.json")

DOCUMENT_ID = "constitution_of_india"
MAX_CHUNK_CHARS = 2200

PART_RE = re.compile(r"^\s*(PART\s+[IVXLCDM]+[A-Z]*)\b", re.MULTILINE)
ARTICLE_RE = re.compile(r"^(\d+[A-Z]*)\.\s+([^\n—]+)—")


def detect_language(text: str) -> str:
    if not text.strip():
        return "unknown"
    # Check for Kannada Unicode block
    if any("\u0c80" <= ch <= "\u0cff" for ch in text):
        return "kn"
    return "en"


def split_large_block(text: str, max_chars: int) -> List[str]:
    """Split a large block along newline boundaries without altering characters."""
    if len(text) <= max_chars:
        return [text]

    parts: List[str] = []
    lines = text.splitlines(keepends=True)
    current: List[str] = []
    current_len = 0

    for line in lines:
        if current_len + len(line) > max_chars and current:
            parts.append("".join(current))
            current = [line]
            current_len = len(line)
        else:
            current.append(line)
            current_len += len(line)

    if current:
        parts.append("".join(current))
    return parts


def chunk_constitution() -> None:
    if not INPUT_PATH.exists():
        raise FileNotFoundError(f"Input file not found: {INPUT_PATH}")

    data = json.loads(INPUT_PATH.read_text(encoding="utf-8"))
    pages = data["pages"]

    # Build a list of (page_number, line_text) preserving exact characters
    line_records: List[Tuple[int, str]] = []
    total_input_chars = 0
    for page in pages:
        pno = page["page_number"]
        ptext = page["text"]
        total_input_chars += len(ptext)
        for line in ptext.splitlines(keepends=True):
            line_records.append((pno, line))

    # Group lines into natural segments (Part / Article boundaries)
    segments: List[Dict] = []
    current_part: Optional[str] = None
    current_article_num: Optional[str] = None
    current_article_title: Optional[str] = None
    current_lines: List[str] = []
    current_pages: List[int] = []

    def flush_segment() -> None:
        if not current_lines:
            return
        segments.append(
            {
                "part": current_part,
                "article_number": current_article_num,
                "article_title": current_article_title,
                "page_start": min(current_pages),
                "page_end": max(current_pages),
                "text": "".join(current_lines),
            }
        )

    for pno, line in line_records:
        part_match = PART_RE.match(line)
        art_match = ARTICLE_RE.match(line.lstrip())

        if art_match:
            flush_segment()
            current_lines = [line]
            current_pages = [pno]
            current_article_num = art_match.group(1)
            current_article_title = art_match.group(2).strip()
        else:
            if part_match:
                # Update current_part when a Part heading appears
                if not current_lines:
                    current_part = part_match.group(1).strip()
                else:
                    flush_segment()
                    current_part = part_match.group(1).strip()
                    current_article_num = None
                    current_article_title = None
                    current_lines = [line]
                    current_pages = [pno]
                    continue
            current_lines.append(line)
            current_pages.append(pno)

    flush_segment()

    # Split oversized segments while preserving metadata and exact text
    chunks: List[Dict] = []
    chunk_index = 0
    missing_article_count = 0
    missing_part_count = 0

    for seg in segments:
        sub_texts = split_large_block(seg["text"], MAX_CHUNK_CHARS)
        for sub in sub_texts:
            if seg["article_number"] is None:
                missing_article_count += 1
            if seg["part"] is None:
                missing_part_count += 1

            chunks.append(
                {
                    "chunk_id": f"coi_{chunk_index + 1:05d}",
                    "document_id": DOCUMENT_ID,
                    "article_number": seg["article_number"],
                    "article_title": seg["article_title"],
                    "part": seg["part"],
                    "page_start": seg["page_start"],
                    "page_end": seg["page_end"],
                    "language": detect_language(sub),
                    "char_count": len(sub),
                    "chunk_index": chunk_index,
                    "text": sub,
                }
            )
            chunk_index += 1

    with OUTPUT_CHUNKS_PATH.open("w", encoding="utf-8") as f:
        for ch in chunks:
            f.write(json.dumps(ch, ensure_ascii=False) + "\n")

    total_output_chars = sum(ch["char_count"] for ch in chunks)
    report = {
        "input_file": str(INPUT_PATH.as_posix()),
        "output_chunks_file": str(OUTPUT_CHUNKS_PATH.as_posix()),
        "total_chunks": len(chunks),
        "total_input_chars": total_input_chars,
        "total_output_chars": total_output_chars,
        "exact_char_count_match": total_input_chars == total_output_chars,
        "chunks_without_article_number": missing_article_count,
        "chunks_without_part": missing_part_count,
    }

    with OUTPUT_REPORT_PATH.open("w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)

    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    chunk_constitution()
