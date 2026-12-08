# AmendLens Development Plan

This document outlines the 12-phase development plan for AmendLens.

1. **Project initialization**
   Set up the workspace folder structure, verify initial source documents, and establish project documentation.
2. **Frontend design and navigation**
   Design and build the core user interface, navigation flows, and responsive layouts.
3. **FastAPI backend**
   Implement the FastAPI service architecture, API endpoints, and request/response schemas.
4. **Constitution PDF text extraction using PyMuPDF**
   Extract, clean, and structure text from `data/raw/constitution_of_india.pdf` into `data/processed/`.
5. **Constitution Article search**
   Implement fast, accurate search across extracted Constitution articles.
6. **Additional official legal documents**
   Incorporate and register additional official Indian legal documents into `data/raw/` and `data/processed/`.
7. **XLM-RoBERTa legal classification model**
   Integrate an XLM-RoBERTa model for legal topic/intent classification.
8. **Hybrid RAG using BM25, BGE-M3 and FAISS**
   Build a hybrid retrieval pipeline combining lexical search (BM25) and dense vector search (BGE-M3 + FAISS) stored in `data/indexes/`.
9. **Evidence-grounded AI answers with claim-level citations**
   Generate answers strictly grounded in retrieved official sources with claim-level citations.
10. **English and Kannada support**
    Add full bilingual support for English and Kannada across the UI, search, and responses.
11. **Integration and testing**
    Perform end-to-end integration and automated testing in `tests/`.
12. **Android APK generation using Capacitor**
    Package the frontend application as an Android APK using Capacitor.
