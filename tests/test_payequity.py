import json
import shutil
import subprocess
import unittest
from pathlib import Path

from payequity import build
from payequity.equity import HERE, Job, equal_line, jobs, line, split, works

# Worked examples published by the Canadian Human Rights Commission, "Comparing compensation" No. 2 and No. 3.
LINES_APART = {
    "men": [(50, 23), (100, 20), (125, 24), (150, 31), (200, 27), (225, 33), (250, 31), (300, 35), (350, 44), (400, 45), (450, 46), (500, 56)],
    "women": [(50, 15), (70, 17), (85, 15), (115, 21), (145, 18), (160, 30), (180, 35), (275, 31), (305, 37), (360, 47), (415, 45), (525, 46)],
    "raises": [3.10, 2.66, 4.81, 2.09, 5.57, 0, 0, 3.07, 0.65, 0, 0.69, 4.93],
}
LINES_CROSS = {
    "men": [(145, 45), (290, 45), (355, 48), (599, 53), (720, 55), (800, 62)],
    "women": [(140, 36), (250, 36), (350, 52), (590, 45), (700, 55), (810, 64)],
    "raises": [7.76, 8.34, 0, 2.20, 0.14, 0],
}


def people(points):
    return [Job(str(i), 1, 1, float(x), float(y)) for i, (x, y) in enumerate(points)]


class PayEquity(unittest.TestCase):
    def test_published_examples(self):
        for case, crossed in ((LINES_APART, False), (LINES_CROSS, True)):
            women, men = people(case["women"]), people(case["men"])
            got = equal_line(women, men)
            self.assertEqual(got.crossed, crossed)
            for mine, theirs in zip(got.raises, case["raises"], strict=True):
                self.assertAlmostEqual(mine, theirs, delta=0.10)
            after = line([(j.score, j.pay + r) for j, r in zip(women, got.raises, strict=True)])
            for a, b in zip(after, got.men_line, strict=True):
                self.assertAlmostEqual(a, b, places=9)

    def test_who_counts(self):
        women, men = split([Job("a", 3, 5, 1, 1), Job("b", 2, 5, 1, 1), Job("c", 1, 2, 1, 1), Job("d", 59, 100, 1, 1), Job("e", 0, 1, 1, 1)])
        self.assertEqual([j.name for j in women], ["a"])
        self.assertEqual([j.name for j in men], ["b", "e"])

    def test_the_county(self):
        everyone = jobs()
        women, men = split(everyone)
        got = equal_line(women, men)
        self.assertEqual((len(everyone), len(women), len(men), got.crossed), (495, 183, 281, True))
        self.assertTrue(works(got))
        self.assertEqual(sum(r > 0 for r in got.raises), 150)
        self.assertEqual(round(sum(r * j.people for r, j in zip(got.raises, women, strict=True))), 501309)
        for score, w, m in ((400, 2398, 2698),):
            self.assertEqual([round(a + b * score) for a, b in (got.women_line, got.men_line)], [w, m])

    @unittest.skipUnless(shutil.which("node"), "needs Node")
    def test_the_page_agrees(self):
        script = """
          import { readFileSync } from "node:fs";
          const { split, equalLine } = await import(process.argv[1]);
          const jobs = JSON.parse(readFileSync(0, "utf8"));
          console.log(JSON.stringify([0.55, 0.6, 0.75, 0.9].map((s) => equalLine(...split(jobs, s)).raises)));
        """
        sent = json.dumps([j.__dict__ for j in jobs()])
        module = (HERE / "page/equity.js").resolve().as_uri()
        out = subprocess.run(["node", "--input-type=module", "-e", script, module], input=sent, capture_output=True, text=True, check=True)
        for share, theirs in zip((0.55, 0.6, 0.75, 0.9), json.loads(out.stdout), strict=True):
            mine = equal_line(*split(jobs(), share)).raises
            self.assertEqual(len(mine), len(theirs))
            self.assertLess(max(abs(a - b) for a, b in zip(mine, theirs, strict=True)), 1e-6)

    def test_the_workbook_agrees(self):
        try:
            from openpyxl import load_workbook
        except ImportError:
            self.skipTest("needs openpyxl")
        book = load_workbook(HERE / "pay-equity-review.xlsx", data_only=True)
        women, men = split(jobs())
        raises = {j.name.replace("_", " "): r for j, r in zip(women, equal_line(women, men).raises, strict=True)}
        rows = list(book["Job classes"].iter_rows(min_row=2, values_only=True))
        self.assertEqual(len(rows), 495)
        for r in rows:
            self.assertAlmostEqual(r[12], raises.get(r[0], 0), places=4)
        self.assertEqual((book["Summary"]["B16"].value, book["Summary"]["B17"].value), ("Yes", "No"))
        self.assertAlmostEqual(book["Summary"]["B14"].value, 501308.7265, places=3)

    def test_the_committed_page_is_current(self):
        self.assertEqual(Path(HERE / "index.html").read_text(encoding="utf-8"), build.build())


if __name__ == "__main__":
    unittest.main()
