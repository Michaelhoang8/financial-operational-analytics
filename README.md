# NYC Financial & Operational Analytics

Two reviews of public-sector money. One asks whether jobs of equal difficulty get equal pay. The other tracks whether New York City spends what it planned.

## Same difficulty, different pay

<p align="center"><img src="docs/screenshots/payequity.webp" alt="A chart of 495 jobs. The line for jobs held mostly by women sits below the line for men, then rises to meet it" width="100%"></p>

In 1986 a U.S. county scored how hard each of its 495 jobs was. Jobs with the same score should pay about the same. **Download the repo and open [`payequity/index.html`](payequity/index.html) in a browser**, or open the [Excel version](payequity/pay-equity-review.xlsx).

- **11% less.** At a difficulty score of 400, jobs held mostly by women topped out at $2,398 a month. Jobs held mostly by men reached $2,698.
- **What closing the gap takes.** 150 of the 183 women's job classes are owed a raise, at $501,309 a month in 1986 dollars. Nobody's pay goes down.
- **An Excel file someone can use.** 4,982 live formulas. Change one yellow cell, the share that makes a job “mostly women”, and every raise and total follows.

<details>
<summary>The method, how it is checked, and its limits</summary>

- It follows the equal line method in Canada's Pay Equity Act, in the version its regulations require when the two pay lines cross. After the raises, both lines are the same.
- The result matches two examples worked out by the Canadian Human Rights Commission, to within ten cents an hour (the published steps are rounded along the way). Python, the web page and the Excel file are tested against each other.
- `python -m payequity.build` rebuilds the page and `python -m payequity.workbook` the Excel file. The data is `salarygov` from Weisberg's *Applied Linear Regression*.
- Pay is the top of each class's range, not what each person earned. The scores are the county's own and can carry bias. This is for learning, not legal advice.
</details>

## New York City: plan against actual

**3,304 published observations across 66 reporting months.** A reproducible analysis of real public data from [NYC OMB Financial Plan Statements — Obligation](https://data.cityofnewyork.us/d/hjjq-k984). The default reports use observed records, with no synthetic financial or operational fields.

![Report preview](docs/screenshots/powerbi-monthly.png)

[Dashboard recording](docs/recordings/walkthrough.mp4) · [Screenshot gallery](docs/screenshots) · [Data provenance](docs/DATA_SOURCE.md)

## What the project demonstrates

Current-month obligations, plan-minus-actual variance, and a separate cumulative YTD snapshot. Latest-publication selection prevents revision double-counting. Fiscal years start in July.

## Run locally

Python 3.10+; standard library only. Compressed source snapshots are checked in, so analysis runs offline.

```sh
python scripts/verify_source.py
python src/build.py
python src/build_powerbi.py
python -m unittest discover -s tests -v
```

Open `reports/dashboard.html` in a browser. Generated SQLite databases are excluded from Git to keep the repository compact; running the pipeline recreates them from the full source. No sampled subset is substituted for the full extract.

## Open in Power BI

Open [NYC_Obligations.pbip](powerbi/native/NYC_Obligations.pbip) in Desktop and click **Refresh**. Sample observations are embedded in M partitions; no machine-specific path or credentials are required. Four tables, four relationships, ten DAX measures and three pages separate monthly facts from cumulative snapshots.

[Native DAX validation](reports/powerbi_validation_results.json) compares all 1,628 agency/month combinations to SQL and verifies that YTD grand totals use the latest selected period, not a sum of snapshots. Desktop validation is local; CI regenerates model files and tests Python/SQL, not the Desktop application.

![YTD report](docs/screenshots/powerbi-ytd.png)

![Historical report](docs/screenshots/powerbi-history.png)

## Analytical scope

No revenue, profit, inventory, delivery data or complete annual expense totals are claimed. June and other missing observations are not filled. Amounts are source-rounded USD millions.

## Reviewable files

- `data/source/`: compressed full source snapshot, source URL, retrieval timestamp and checksums.
- `src/` and `sql/`: transformations, reporting calculations and local rendering.
- `reports/`: computed summaries, validation results and source-quality evidence.
- `tests/`: edge-case tests for the actual source semantics.
- `docs/`: methodology, screenshots and an automated browser walkthrough.

The earlier synthetic demonstration remains in Git history. Current outputs and screenshots were rebuilt from these public sources; recordings demonstrate the reports, not a person's development session.
