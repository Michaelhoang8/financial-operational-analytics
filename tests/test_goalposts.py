"""Works out the same totals again in SQL, straight from the city's file."""

import csv
import gzip
import json
import sqlite3
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from build import normalize  # noqa: E402

QUERY = """
WITH season AS (
  SELECT Agency, FiscalYear FROM facts WHERE Basis = 'Current' GROUP BY 1, 2 HAVING COUNT(*) = 11
), finish AS (
  SELECT y.Agency, y.FiscalYear, y.Actual, y.Plan,
         (SELECT SUM(m.Plan) FROM facts m WHERE m.Basis = 'Current' AND m.Agency = y.Agency AND m.FiscalYear = y.FiscalYear) AS First
  FROM facts y JOIN season USING (Agency, FiscalYear)
  WHERE y.Basis = 'Year-to-Date' AND y.Period LIKE '%-05'
)
SELECT SUM(Actual), SUM(Actual - Plan), SUM(Actual - First) FROM finish WHERE Agency = ?
"""


class Goalposts(unittest.TestCase):
    def test_totals_match_sql(self):
        with gzip.open(ROOT / "data/source/nyc_obligations.csv.gz", "rt", encoding="utf-8-sig", newline="") as f:
            rows, _ = normalize(list(csv.DictReader(f)))
        db = sqlite3.connect(":memory:")
        db.execute("CREATE TABLE facts(Publication, FiscalYear INTEGER, Period, Basis, Agency, Actual REAL, Plan REAL)")
        db.executemany("INSERT INTO facts VALUES(?,?,?,?,?,?,?)", rows)
        kept = {t["name"]: t for t in json.loads((ROOT / "goalposts/results.json").read_text())["table"]}
        for name in ("Fire", "Police", "Education", "Sanitation", "Correction"):
            spent, over, really = db.execute(QUERY, (name,)).fetchone()
            self.assertEqual((spent, over, really), (kept[name]["spent"], kept[name]["over"], kept[name]["really"]), name)
        db.close()


if __name__ == "__main__":
    unittest.main()
