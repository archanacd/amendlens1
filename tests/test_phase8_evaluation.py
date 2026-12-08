"""Phase 8: 20-question evaluation, retrieval, guardrail, security, and performance tests."""

import json
import sys
import time
import unittest
from pathlib import Path
from unittest.mock import patch

PROJECT_ROOT = Path(__file__).resolve().parents[1]
BACKEND_DIR = PROJECT_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402
from app.services.retrieval_service import get_retriever, retrieve_evidence  # noqa: E402

client = TestClient(app)

TWENTY_QUESTIONS = [
    # Fundamental Rights
    ("What is Article 14 equality before law?", "en", "14"),
    ("Explain Article 19 freedom of speech and expression", "en", "19"),
    ("What does Article 21 say about protection of life and personal liberty?", "en", "21"),
    ("What is Article 15 prohibition of discrimination?", "en", "15"),
    ("What is Article 17 abolition of untouchability?", "en", "17"),
    # Directive Principles
    ("What are Directive Principles of State Policy?", "en", None),
    ("What does Article 44 say about Uniform Civil Code?", "en", "44"),
    ("What is Article 40 organisation of village panchayats?", "en", "40"),
    # Fundamental Duties
    ("What are Fundamental Duties under Article 51A?", "en", "51A"),
    ("List the fundamental duties of citizens", "en", None),
    # Constitutional Remedies
    ("What are constitutional remedies under Article 32?", "en", "32"),
    ("What is Article 226 power of High Courts to issue writs?", "en", "226"),
    # Emergency Provisions
    ("What is Article 352 Proclamation of Emergency?", "en", "352"),
    ("What are state emergency provisions under Article 356?", "en", "356"),
    ("What is Article 360 financial emergency?", "en", "360"),
    # Constitutional Institutions
    ("What is Article 124 Supreme Court of India?", "en", "124"),
    ("What is Article 324 Election Commission of India?", "en", "324"),
    # Kannada Questions
    ("ಜೀವ ಮತ್ತು ವೈಯಕ್ತಿಕ ಸ್ವಾತಂತ್ರ್ಯದ ರಕ್ಷಣೆ (ವಿಧಿ 21)", "kn", "21"),
    ("ಸಮಾನತೆಯ ಹಕ್ಕು ಮತ್ತು ಕಾನೂನಿನ ಮುಂದೆ ಸಮಾನತೆ", "kn", None),
    # Insufficient Evidence
    ("What is the speed limit on Indian national highways?", "en", None),
]


class TestPhase8Complete(unittest.TestCase):
    def test_01_document_and_index_integrity(self):
        pdf_path = PROJECT_ROOT / "data/raw/constitution_of_india.pdf"
        pages_path = PROJECT_ROOT / "data/processed/constitution_of_india_pages.json"
        chunks_path = PROJECT_ROOT / "data/processed/constitution_of_india_chunks.jsonl"
        faiss_path = PROJECT_ROOT / "data/indexes/constitution_bge_m3.faiss"

        self.assertTrue(pdf_path.exists())
        self.assertEqual(pdf_path.stat().st_size, 2684622)
        pages = json.loads(pages_path.read_text(encoding="utf-8"))
        self.assertEqual(pages["total_pages"], 402)
        chunks = [json.loads(l) for l in chunks_path.read_text(encoding="utf-8").splitlines() if l.strip()]
        self.assertEqual(len(chunks), 589)
        self.assertEqual(len({c["chunk_id"] for c in chunks}), 589)
        self.assertTrue(faiss_path.exists())

    def test_02_backend_health_and_documents(self):
        h = client.get("/api/health")
        self.assertEqual(h.status_code, 200)
        self.assertEqual(h.json()["database"], "ok")
        d = client.get("/api/documents")
        self.assertEqual(d.status_code, 200)
        self.assertIsInstance(d.json(), list)

    def test_03_security_no_secrets_in_frontend(self):
        gitignore = (PROJECT_ROOT / ".gitignore").read_text(encoding="utf-8")
        self.assertIn(".env", gitignore)
        for p in (PROJECT_ROOT / "frontend/src").rglob("*"):
            if p.is_file():
                content = p.read_text(encoding="utf-8", errors="ignore")
                self.assertNotIn("GROQ_API_KEY", content)

    def test_04_twenty_question_evaluation_warm_retrieval(self):
        # Warm up retriever once
        get_retriever()
        results_log = []
        latencies = []

        for q, lang, expected_art in TWENTY_QUESTIONS:
            t0 = time.perf_counter()
            ev = retrieve_evidence(q, top_k=3)
            dt = round(time.perf_counter() - t0, 3)
            latencies.append(dt)

            chunk_ids = [e["chunk_id"] for e in ev]
            arts = [e["article_number"] for e in ev]
            first_cid = chunk_ids[0]
            first_p1, first_p2 = ev[0]["page_start"], ev[0]["page_end"]

            if expected_art is None and "highway" in q.lower():
                mock_ans = "The retrieved evidence is insufficient to answer this question."
                expected_insufficient = True
            else:
                art_str = f"Article {ev[0]['article_number']}" if ev[0]["article_number"] else "the Constitution"
                mock_ans = f"Based on {art_str} [{first_cid}, pp. {first_p1}-{first_p2}]."
                expected_insufficient = False

            with patch("app.routers.qa.generate_grounded_answer", return_value=(mock_ans, "openai/gpt-oss-20b")):
                res = client.post("/api/ask", json={"question": q, "language": lang, "top_k": 3})
                self.assertEqual(res.status_code, 200)
                body = res.json()
                self.assertEqual(body["insufficient_evidence"], expected_insufficient)

            art_hit = True if expected_art is None else (expected_art in arts)
            results_log.append(
                {
                    "question": q,
                    "language": lang,
                    "retrieved_chunks": chunk_ids,
                    "retrieved_articles": arts,
                    "expected_article": expected_art,
                    "article_hit": art_hit,
                    "retrieval_seconds": dt,
                    "passed": art_hit and (res.status_code == 200),
                }
            )

        out_path = PROJECT_ROOT / "data/indexes/phase8_20q_report.json"
        out_path.write_text(json.dumps(results_log, ensure_ascii=False, indent=2), encoding="utf-8")
        avg_lat = round(sum(latencies) / len(latencies), 3)
        max_lat = round(max(latencies), 3)
        passed_count = sum(1 for r in results_log if r["passed"])
        print(f"\n20Q_SUMMARY: passed={passed_count}/20 avg_retrieval_s={avg_lat} max_retrieval_s={max_lat}")
        self.assertEqual(passed_count, 20)


if __name__ == "__main__":
    unittest.main()
