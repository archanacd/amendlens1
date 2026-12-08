"""Extract page-by-page text and metadata from data/raw/constitution_of_india.pdf."""

import json
from pathlib import Path

import fitz

PDF_PATH = Path("data/raw/constitution_of_india.pdf")
PROCESSED_DIR = Path("data/processed")
PAGES_OUTPUT_PATH = PROCESSED_DIR / "constitution_of_india_pages.json"
REPORT_OUTPUT_PATH = PROCESSED_DIR / "extraction_report.json"

SHORT_PAGE_THRESHOLD = 100
SCAN_TEXT_THRESHOLD = 50


def extract_pdf() -> None:
    if not PDF_PATH.exists():
        raise FileNotFoundError(f"Source PDF not found: {PDF_PATH}")

    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

    doc = fitz.open(PDF_PATH)
    total_pages = len(doc)
    raw_metadata = doc.metadata or {}

    pages_data = []
    empty_pages = []
    short_pages = []
    possible_scanned_pages = []
    extraction_errors = []

    for idx in range(total_pages):
        page_number = idx + 1
        try:
            page = doc.load_page(idx)
            text = page.get_text("text")
            char_count = len(text.strip())
            image_count = len(page.get_images(full=False))

            is_empty = char_count == 0
            is_short = 0 < char_count < SHORT_PAGE_THRESHOLD
            is_possible_scan = char_count < SCAN_TEXT_THRESHOLD and image_count > 0

            if is_empty:
                empty_pages.append(page_number)
            elif is_short:
                short_pages.append(page_number)

            if is_possible_scan:
                possible_scanned_pages.append(page_number)

            pages_data.append(
                {
                    "page_number": page_number,
                    "char_count": char_count,
                    "image_count": image_count,
                    "is_empty": is_empty,
                    "is_short": is_short,
                    "possible_scanned_page": is_possible_scan,
                    "text": text,
                }
            )
        except Exception as exc:
            extraction_errors.append({"page_number": page_number, "error": str(exc)})

    doc.close()

    output_payload = {
        "source_file": str(PDF_PATH.as_posix()),
        "file_size_bytes": PDF_PATH.stat().st_size,
        "total_pages": total_pages,
        "pdf_metadata": raw_metadata,
        "pages": pages_data,
    }

    with PAGES_OUTPUT_PATH.open("w", encoding="utf-8") as f:
        json.dump(output_payload, f, ensure_ascii=False, indent=2)

    report_payload = {
        "pdf_filename": PDF_PATH.name,
        "pdf_path": str(PDF_PATH.as_posix()),
        "file_size_bytes": PDF_PATH.stat().st_size,
        "total_pages": total_pages,
        "successfully_processed_pages": len(pages_data),
        "empty_pages": empty_pages,
        "short_pages": short_pages,
        "possible_scanned_pages": possible_scanned_pages,
        "extraction_errors": extraction_errors,
        "output_files": [
            str(PAGES_OUTPUT_PATH.as_posix()),
            str(REPORT_OUTPUT_PATH.as_posix()),
        ],
    }

    with REPORT_OUTPUT_PATH.open("w", encoding="utf-8") as f:
        json.dump(report_payload, f, ensure_ascii=False, indent=2)

    print(json.dumps(report_payload, indent=2))


if __name__ == "__main__":
    extract_pdf()
