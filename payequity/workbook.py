"""Write the same review as an Excel workbook. Change the yellow cell and every number follows.

    pip install openpyxl
    python -m payequity.workbook
"""

from __future__ import annotations

from openpyxl import Workbook
from openpyxl.chart import Reference, ScatterChart, Series
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

from .equity import HERE, jobs

HEAD = ["Job class", "Women", "People", "Difficulty score", "Top monthly pay", "Share of women", "Group", "Men's line at this score",
        "Gap", "Owed", "Owed / men's line", "Factor", "Raise per month", "Pay after", "Monthly cost"]  # fmt: skip


def build() -> Workbook:
    rows = jobs()
    book = Workbook()
    s, w = book.active, book.create_sheet("Job classes")
    s.title = "Summary"
    last = len(rows) + 1
    col = {n: f"'Job classes'!${get_column_letter(i)}$2:${get_column_letter(i)}${last}" for i, n in enumerate(HEAD, 1)}
    bold, white = Font(name="Arial", bold=True), Font(name="Arial", bold=True, color="FFFFFF")
    teal, pink, yellow = (PatternFill("solid", fgColor=c) for c in ("00737C", "FFD3E0", "FFFF00"))

    w.append(HEAD)
    for i, j in enumerate(rows, 2):
        w.append([
            j.name.replace("_", " "), j.women, j.people, j.score, j.pay, f"=B{i}/C{i}",
            f'=IF(F{i}>=Summary!$B$4-0.000000001,"Women",IF(1-F{i}>=Summary!$B$4-0.000000001,"Men","Mixed"))',
            f"=Summary!$C$8+Summary!$C$9*D{i}", f'=IF(G{i}="Women",H{i}-E{i},0)', f"=MAX(I{i},0)", f"=J{i}/H{i}",
            f"=IF(J{i}>0,Summary!$B$20+Summary!$B$21/H{i},0)", f"=J{i}*L{i}", f"=E{i}+M{i}", f"=M{i}*C{i}",
        ])  # fmt: skip
        for c, form in (("F", "0%"), ("H", "#,##0"), ("I", "#,##0"), ("J", "#,##0"), ("K", "0.000"), ("L", "0.000"), ("M", "#,##0"), ("N", "#,##0"), ("O", "#,##0"), ("E", "#,##0")):
            w[f"{c}{i}"].number_format = form
    for c in w[1]:
        c.font, c.fill, c.alignment = white, teal, Alignment(wrap_text=True, vertical="center")
    w.freeze_panes = "B2"
    w.auto_filter.ref = f"A1:O{last}"
    w.row_dimensions[1].height = 46
    for i, width in enumerate((42, 9, 9, 11, 12, 10, 10, 13, 10, 10, 12, 10, 12, 11, 12), 1):
        w.column_dimensions[get_column_letter(i)].width = width
    w.conditional_formatting.add(f"A2:O{last}", FormulaRule(formula=["$M2>0.005"], fill=pink))

    is_ = lambda who: f'({col["Group"]}="{who}")'  # noqa: E731
    x, y = col["Difficulty score"], col["Top monthly pay"]
    slope = lambda who, pay: (  # noqa: E731
        f"=(SUMPRODUCT({is_(who)}*1)*SUMPRODUCT({is_(who)}*{x}*{pay})-SUMPRODUCT({is_(who)}*{x})*SUMPRODUCT({is_(who)}*{pay}))"
        f"/(SUMPRODUCT({is_(who)}*1)*SUMPRODUCT({is_(who)}*{x}*{x})-SUMPRODUCT({is_(who)}*{x})^2)"
    )
    start = lambda who, pay, cell: f"=(SUMPRODUCT({is_(who)}*{pay})-{cell}*SUMPRODUCT({is_(who)}*{x}))/SUMPRODUCT({is_(who)}*1)"  # noqa: E731
    after = col["Pay after"]
    table = [
        ("Pay equity review", None, None, None),
        ("495 job classes in a U.S. county government, 1986. Yellow is the one cell to change.", None, None, None),
        (None, None, None, None),
        ("A group makes up at least this share of a class", 0.6, None, None),
        (None, None, None, None),
        ("Straight line of pay against difficulty", "Women's classes", "Men's classes", "Women's, after raises"),
        ("Job classes", f"=SUMPRODUCT({is_('Women')}*1)", f"=SUMPRODUCT({is_('Men')}*1)", "=B7"),
        ("Pay at a score of zero", start("Women", y, "B9"), start("Men", y, "C9"), start("Women", after, "D9")),
        ("Pay for each extra point", slope("Women", y), slope("Men", y), slope("Women", after)),
        ("Pay at a score of 400", "=B8+400*B9", "=C8+400*C9", "=D8+400*D9"),
        (None, None, None, None),
        ("Women's classes owed a raise", f"=COUNTIF({col['Raise per month']},\">0\")", None, None),
        ("People in those classes", f"=SUMIF({col['Raise per month']},\">0\",{col['People']})", None, None),
        ("Cost per month", f"=SUM({col['Monthly cost']})", None, None),
        ("Largest raise per month", f"=MAX({col['Raise per month']})", None, None),
        ("Do the lines now match?", '=IF(AND(ABS(D8-C8)<0.01,ABS(D9-C9)<0.0001),"Yes","No")', None, None),
        ("Does anyone lose pay?", f'=IF(MIN({col["Raise per month"]})<-0.005,"Yes, use another method","No")', None, None),
        (None, None, None, None),
        ("Factor = first number + second number / men's line", None, None, None),
        ("First number", "=(B23*C25-C23*B25)/(B24*C25-C24*B25)", None, None),
        ("Second number", "=(B24*C23-B25*B23)/(B24*C25-C24*B25)", None, None),
        ("Sums used to solve for them", "Plain", "Times score", None),
        ("Total gap", f"=SUM({col['Gap']})", f"=SUMPRODUCT({col['Gap']}*{x})", None),
        ("Owed", f"=SUM({col['Owed']})", f"=SUM({col[HEAD[10]]})", None),
        ("Owed, times score", f"=SUMPRODUCT({col['Owed']}*{x})", f"=SUMPRODUCT({col[HEAD[10]]}*{x})", None),
    ]
    for r in table:
        s.append(r)
    # Row 23: gap and gap-times-score. Rows 24 and 25: the two equations, one per row.
    s["B20"] = "=(B23-B21*C24)/B24"
    s["B21"] = "=(B24*C23-B25*B23)/(B24*C25-C24*B25)"
    s["B22"], s["C22"] = None, None
    s["A23"], s["A24"], s["A25"] = "Total gap (left), gap times score (right)", "Owed (left), owed / men's line (right)", "The same, times score"
    s["A1"].font = Font(name="Arial", bold=True, size=18)
    s["B4"].fill, s["B4"].number_format, s["B4"].font = yellow, "0%", Font(name="Arial", color="0000FF", bold=True)
    for c in s[6]:
        c.font, c.fill = white, teal
    for r, form in {8: "#,##0", 9: "0.000", 10: "#,##0", 12: "0", 13: "#,##0", 14: "$#,##0", 15: "$#,##0", 20: "0.0000", 21: "#,##0.00", 23: "#,##0", 24: "#,##0.00", 25: "#,##0"}.items():
        for c in "BCD":
            s[f"{c}{r}"].number_format = form
    for r in (12, 13, 14, 15, 16, 17):
        s[f"B{r}"].font = bold
    for sheet in (s, w):
        for row in sheet.iter_rows():
            for c in row:
                if c.font.name != "Arial":
                    c.font = Font(name="Arial")
    s.column_dimensions["A"].width = 50
    for c in "BCD":
        s.column_dimensions[c].width = 24
    s["A27"] = "Source: 'salarygov' data in Weisberg, Applied Linear Regression, 4th ed. (R package alr4). Pay is the top of each class's range, in 1986 dollars."
    s["A28"] = "Method: equal line comparison of Canada's Pay Equity Act, with the factor of its Regulations. For learning, not legal advice."
    for r in (2, 27, 28):
        s[f"A{r}"].font = Font(name="Arial", italic=True, color="555555")

    chart = ScatterChart()
    chart.title, chart.style, chart.height, chart.width = "Top monthly pay by difficulty score", 13, 11, 20
    chart.x_axis.title, chart.y_axis.title = "Difficulty score", "Dollars a month"
    p = book.create_sheet("Lines")
    p.append(["Score", "Women's classes", "Men's classes", "Women's, after raises"])
    for i, score in enumerate((100, 800), 2):
        p.append([score, f"=Summary!$B$8+Summary!$B$9*A{i}", f"=Summary!$C$8+Summary!$C$9*A{i}", f"=Summary!$D$8+Summary!$D$9*A{i}"])
        for c in "BCD":
            p[f"{c}{i}"].number_format = "#,##0"
    for c, colour, dash in ((2, "E8336D", None), (3, "00737C", None), (4, "E8336D", "dash")):
        series = Series(Reference(p, min_col=c, min_row=1, max_row=3), Reference(p, min_col=1, min_row=2, max_row=3), title_from_data=True)
        series.graphicalProperties.line.solidFill, series.graphicalProperties.line.width = colour, 28000
        series.graphicalProperties.line.dashStyle, series.marker.symbol = dash, "none"
        chart.series.append(series)
    chart.roundedCorners = False
    chart.x_axis.delete = chart.y_axis.delete = False
    chart.title.overlay = chart.legend.overlay = False
    s.add_chart(chart, "F4")
    s.sheet_view.showGridLines = False
    return book


if __name__ == "__main__":
    build().save(HERE / "pay-equity-review.xlsx")
