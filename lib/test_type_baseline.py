"""Type check against the committed baseline: a new type error fails, the old ones are in .basedpyright/baseline.json."""
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


@unittest.skipUnless(shutil.which("basedpyright"), "basedpyright not installed (pip install basedpyright==1.40.2)")
class TypeBaselineTests(unittest.TestCase):
    def test_no_new_type_errors(self):
        r = subprocess.run(["basedpyright"], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(
            r.returncode, 0,
            "basedpyright found a type error that is not in .basedpyright/baseline.json. Fix it; never rewrite "
            "the baseline to hide one.\n" + r.stdout[-1500:])


if __name__ == "__main__":
    unittest.main()
