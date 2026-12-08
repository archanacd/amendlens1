# AmendLens

AmendLens is an AI-powered Indian constitutional and legal awareness Android application designed to help users explore, search, and understand Indian constitutional provisions and official legal documents with evidence-grounded answers and claim-level citations.

## Language Support

- **English**
- **Kannada**

## Project Structure

- `frontend/` — Frontend application UI and navigation (packaged for Android via Capacitor).
- `backend/` — FastAPI backend service, search, and RAG API endpoints.
- `data/` — Data storage:
  - `data/raw/` — Original, unmodified source documents (e.g., `constitution_of_india.pdf`).
  - `data/processed/` — Extracted and structured text/chunks from raw documents.
  - `data/indexes/` — Search indexes (BM25 and FAISS vector indexes).
  - `data/docs/` — Additional document workspace.
- `ml/` — Machine learning models, training/evaluation scripts, and inference pipelines.
- `tests/` — Automated unit, integration, and end-to-end tests.
- `documentation/` — Project documentation, source register, and development plan.
- `scripts/` — Utility and data-processing scripts.

## Planned Technology Stack

- **Frontend / Mobile:** Web frontend packaged as an Android APK using **Capacitor**
- **Backend:** **FastAPI** (Python)
- **PDF Extraction:** **PyMuPDF**
- **Legal Classification Model:** **XLM-RoBERTa**
- **Hybrid RAG & Retrieval:** **BM25**, **BGE-M3** embeddings, and **FAISS**
- **Languages:** English and Kannada
