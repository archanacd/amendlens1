"""Phase 5 tests for /api/ask using real hybrid retrieval and mocked Groq responses."""

import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

PROJECT_ROOT = Path(__file__).resolve().parents[1]
BACKEND_DIR = PROJECT_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402
from app.services.groq_service import GroqGenerationError  # noqa: E402

client = TestClient(app)


class TestPhase5GroqQA(unittest.TestCase):
    @patch("app.routers.qa.generate_grounded_answer")
    def test_1_english_article_21(self, mock_gen):
        mock_gen.return_value = (
            "Article 21 protects life and personal liberty [coi_00059, pp. 42-42].",
            "llama-3.1-8b-instant",
        )
        res = client.post("/api/ask", json={"question": "What is Article 21?", "language": "en"})
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertFalse(data["insufficient_evidence"])
        self.assertTrue(any(c["article_number"] == "21" for c in data["citations"]))

    @patch("app.routers.qa.generate_grounded_answer")
    def test_2_english_article_14(self, mock_gen):
        mock_gen.return_value = (
            "Article 14 guarantees equality before law [coi_00050, pp. 37-39].",
            "llama-3.1-8b-instant",
        )
        res = client.post(
            "/api/ask", json={"question": "Explain Article 14 equality before law", "language": "en"}
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(any(c["article_number"] == "14" for c in data["citations"]))

    @patch("app.routers.qa.generate_grounded_answer")
    def test_3_english_article_19(self, mock_gen):
        mock_gen.return_value = (
            "Article 19 protects freedom of speech and expression [coi_00056, pp. 40-42].",
            "llama-3.1-8b-instant",
        )
        res = client.post(
            "/api/ask", json={"question": "Freedom of speech and expression under Article 19", "language": "en"}
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(any(c["article_number"] == "19" for c in data["citations"]))

    @patch("app.routers.qa.generate_grounded_answer")
    def test_4_english_article_32(self, mock_gen):
        mock_gen.return_value = (
            "Article 32 provides constitutional remedies [coi_00071, pp. 50-51].",
            "llama-3.1-8b-instant",
        )
        res = client.post(
            "/api/ask", json={"question": "Constitutional remedies under Article 32", "language": "en"}
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(any(c["article_number"] == "32" for c in data["citations"]))

    @patch("app.routers.qa.generate_grounded_answer")
    def test_5_kannada_article_21(self, mock_gen):
        mock_gen.return_value = (
            "ಸಂವಿಧಾನದ 21ನೇ ವಿಧಿಯು ಜೀವ ಮತ್ತು ವೈಯಕ್ತಿಕ ಸ್ವಾತಂತ್ರ್ಯವನ್ನು ರಕ್ಷಿಸುತ್ತದೆ [coi_00059, pp. 42-42].",
            "llama-3.1-8b-instant",
        )
        res = client.post(
            "/api/ask",
            json={"question": "ಜೀವ ಮತ್ತು ವೈಯಕ್ತಿಕ ಸ್ವಾತಂತ್ರ್ಯದ ರಕ್ಷಣೆ", "language": "kn"},
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["language"], "kn")
        self.assertTrue(any(c["article_number"] == "21" for c in data["citations"]))

    @patch("app.routers.qa.generate_grounded_answer")
    def test_6_insufficient_evidence(self, mock_gen):
        mock_gen.return_value = (
            "The retrieved constitutional evidence is insufficient to answer this question.",
            "llama-3.1-8b-instant",
        )
        res = client.post(
            "/api/ask", json={"question": "What is the speed limit on Indian highways?", "language": "en"}
        )
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.json()["insufficient_evidence"])

    def test_7_missing_groq_api_key(self):
        with patch.dict(os.environ, {"GROQ_API_KEY": ""}, clear=False):
            res = client.post("/api/ask", json={"question": "What is Article 21?", "language": "en"})
            self.assertEqual(res.status_code, 503)
            self.assertIn("GROQ_API_KEY", res.json()["detail"])

    @patch("app.routers.qa.generate_grounded_answer")
    def test_8_groq_api_failure_or_timeout(self, mock_gen):
        mock_gen.side_effect = GroqGenerationError("Groq API request timed out.")
        res = client.post("/api/ask", json={"question": "What is Article 21?", "language": "en"})
        self.assertEqual(res.status_code, 502)
        self.assertIn("timed out", res.json()["detail"])


if __name__ == "__main__":
    unittest.main()
