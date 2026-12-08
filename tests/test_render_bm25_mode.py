"""Phase 9 Step 2 tests: verify RETRIEVAL_MODE=bm25 avoids heavy ML imports and works end-to-end."""

import os
import subprocess
import sys
import unittest
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))


class TestRenderBM25Mode(unittest.TestCase):
    def test_01_bm25_mode_does_not_import_heavy_ml(self):
        code = (
            "import os, sys; os.environ['RETRIEVAL_MODE']='bm25'; "
            "from scripts.hybrid_retriever import HybridRetriever; "
            "r = HybridRetriever(mode='bm25'); "
            "heavy = [m for m in ('torch', 'transformers', 'faiss', 'sentence_transformers') if m in sys.modules]; "
            "assert not heavy, f'Unexpected heavy imports: {heavy}'; "
            "res = r.search_hybrid('Protection of life and personal liberty', top_k=3); "
            "assert len(res) == 3 and res[0]['chunk_id'] == 'coi_00059'; "
            "print('BM25_ISOLATED_OK')"
        )
        proc = subprocess.run(
            [sys.executable, "-c", code],
            cwd=str(PROJECT_ROOT),
            capture_output=True,
            text=True,
            check=True,
        )
        self.assertIn("BM25_ISOLATED_OK", proc.stdout)

    def test_02_bm25_mode_kannada_and_citations(self):
        from scripts.hybrid_retriever import HybridRetriever

        r = HybridRetriever(mode="bm25")
        hits_en = r.search_hybrid("Article 21 protection of life", top_k=3)
        self.assertTrue(any(h["article_number"] == "21" for h in hits_en))
        self.assertTrue(all(h["page_start"] >= 1 for h in hits_en))

        # Kannada query with explicit Article number (ವಿಧಿ 21)
        hits_kn = r.search_hybrid("ಜೀವ ಮತ್ತು ವೈಯಕ್ತಿಕ ಸ್ವಾತಂತ್ರ್ಯದ ರಕ್ಷಣೆ ವಿಧಿ 21", top_k=3)
        self.assertTrue(any(h["article_number"] == "21" for h in hits_kn))

    def test_03_invalid_retrieval_mode_raises(self):
        from scripts.hybrid_retriever import HybridRetriever

        with self.assertRaises(ValueError):
            HybridRetriever(mode="invalid_mode")


if __name__ == "__main__":
    unittest.main()
