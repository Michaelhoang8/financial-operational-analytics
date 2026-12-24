"""Compare what jobs held mostly by women pay with jobs of the same difficulty held mostly by men.

These are the steps of Canada's Pay Equity Act for the equal line method, and of the Pay Equity
Regulations for the case where the two lines cross:

1. A job class is "mostly women" or "mostly men" when at least 60% of the people in it are.
2. Fit one straight line of pay against difficulty to each group.
3. A women's class below the men's line is owed a raise. The raise is its gap times a factor, and the
   factors are set so that afterwards the two lines are the same.
"""

from __future__ import annotations

import csv
from dataclasses import dataclass
from pathlib import Path

HERE = Path(__file__).parent


@dataclass(frozen=True)
class Job:
    name: str
    women: int
    people: int
    score: float
    pay: float

    @property
    def share(self) -> float:
        return self.women / self.people


def jobs(path: Path = HERE / "source/job_classes.csv") -> list[Job]:
    with path.open(encoding="utf-8", newline="") as f:
        return [
            Job(r["job_class"], int(r["women"]), int(r["employees"]), float(r["difficulty_score"]), float(r["max_monthly_salary"]))
            for r in csv.DictReader(f)
        ]


def split(everyone: list[Job], share: float = 0.6) -> tuple[list[Job], list[Job]]:
    # Whole-number comparison, so 3 women in 5 counts as exactly 60%.
    women = [j for j in everyone if j.women >= share * j.people - 1e-9]
    men = [j for j in everyone if j.people - j.women >= share * j.people - 1e-9]
    return women, men


def line(points: list[tuple[float, float]]) -> tuple[float, float]:
    """Least-squares (start, slope)."""
    n = len(points)
    mx, my = sum(x for x, _ in points) / n, sum(y for _, y in points) / n
    slope = sum((x - mx) * (y - my) for x, y in points) / sum((x - mx) ** 2 for x, _ in points)
    return my - slope * mx, slope


@dataclass(frozen=True)
class Result:
    women_line: tuple[float, float]
    men_line: tuple[float, float]
    crossed: bool  # inside the range of scores that women's classes have
    factors: list[float]
    raises: list[float]


def equal_line(women: list[Job], men: list[Job]) -> Result:
    """Raises that bring the women's line onto the men's line.

    The regulation's factor has the shape u + v / (men's pay at that score). Two unknowns, and two
    things to satisfy: after the raises, the women's line needs the men's start and the men's slope.
    """
    men_line, women_line = line([(j.score, j.pay) for j in men]), line([(j.score, j.pay) for j in women])
    target = [men_line[0] + men_line[1] * j.score for j in women]
    gap = [t - j.pay for t, j in zip(target, women, strict=True)]
    owed = [max(g, 0.0) for g in gap]
    a, b = sum(owed), sum(o / t for o, t in zip(owed, target, strict=True))
    c, d = (
        sum(j.score * o for j, o in zip(women, owed, strict=True)),
        sum(j.score * o / t for j, o, t in zip(women, owed, target, strict=True)),
    )
    need, need_x = sum(gap), sum(j.score * g for j, g in zip(women, gap, strict=True))
    det = a * d - b * c
    u, v = ((need * d - b * need_x) / det, (a * need_x - c * need) / det) if abs(det) > 1e-9 else (0.0, 0.0)
    factors = [u + v / t if o > 0 else 0.0 for o, t in zip(owed, target, strict=True)]
    low, high = min(j.score for j in women), max(j.score for j in women)
    ends = [(men_line[0] - women_line[0]) + (men_line[1] - women_line[1]) * x for x in (low, high)]
    return Result(women_line, men_line, min(ends) < 0 < max(ends), factors, [f * o for f, o in zip(factors, owed, strict=True)])


def works(result: Result) -> bool:
    """A method only counts if nobody's pay goes down."""
    return min(result.raises) >= -1e-9
