# NYC Financial & Operational Analytics

A department is 15% over budget in October and right on plan by May. Did it stop spending, or did someone change the plan? This project finds out, using New York City’s real books.

<p align="center"><img src="goalposts/film.webp" alt="A football pitch. The ball is far past the goal in October. By May the goal has slid along to meet it" width="100%"></p>

**Download the repo and open [`goalposts/index.html`](goalposts/index.html) in a browser.** Nothing to install.

| Try this | What it does |
| --- | --- |
| **You’re the referee** | Real departments, well over plan in the fall and fine by spring. Call it: did they slow down, or did the posts move? |
| **Fire looks fine on paper** | Over five years the Fire Department finished $148 million over the plan in the report, and $1,061 million over the plan as it stood each month. |
| **It only happens three times a year** | The plan for months already over changes in November, in January or February, and in April. Never in between. |
| **Check your own budget** | Paste your months and it finds when the plan moved, and by how much. |

There’s more in here: [a pay equity review](#same-difficulty-different-pay) and [a Power BI report](#month-by-month).

<details>
<summary>How it works, and its limits</summary>

- Every month the city publishes two plans: one for that month and one for the year so far. If the year so far grows by more than the month’s own plan, the plan for earlier months was rewritten. [`goalposts/goal.js`](goalposts/goal.js) looks for exactly that.
- “The plan as it stood” adds up each month’s own plan as published that month. It covers 16 departments over the five years that have all eleven months, 2022 to 2026. June isn’t in the data.
- 27 times a department was more than 5% over in October. 21 of those were reported as back on plan by May, and 15 of the 21 were still over the plan as it stood.
- `node goalposts/build.mjs` works it all out again. A test checks the totals in SQL, straight from the city’s file.
- Changing a plan is allowed and often sensible. A raise gets settled or a grant arrives. This shows that it happened, not that anyone did wrong.
</details>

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

## Month by month

<p align="center"><img src="docs/screenshots/powerbi-monthly.png" alt="A Power BI report with spending, plan, and the gap for each city department in July 2026" width="100%"></p>

The same data as a **Power BI** report: 66 months, 25 budget lines, four tables and ten measures. Open [NYC_Obligations.pbip](powerbi/native/NYC_Obligations.pbip) in Power BI Desktop and click **Refresh**. The data is inside, so there’s nothing to connect.

No Power BI? Open [`reports/dashboard.html`](reports/dashboard.html) in a browser.

<details>
<summary>How it is checked, and its limits</summary>

- `python src/build.py` cleans the city’s file and builds the tables with SQL. `python src/build_powerbi.py` writes the Power BI files. Both need only Python.
- Power BI’s own answers for all 1,628 department months were saved and compared with SQL. [They match](reports/powerbi_validation_results.json).
- When the city publishes a month twice, the newer one is used. If two versions from the same day disagree, the build stops.
- The year so far is never added up across months, which would count the same money again and again.
- These are what the city promised to pay, not cash that left the bank.
</details>

## Where the data comes from

New York City Office of Management and Budget, [Financial Plan Statements](https://data.cityofnewyork.us/d/hjjq-k984), copied November 24, 2026. [`data/source/manifest.json`](data/source/manifest.json) has the fingerprint. The city doesn’t endorse this project.

Fonts: Squada One and Titillium Web, SIL Open Font License.
