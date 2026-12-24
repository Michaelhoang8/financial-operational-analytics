"""Join the page, its code, the data and the typefaces into one file: python -m payequity.build"""

import base64
import json
import re

from .equity import HERE, jobs


def build() -> str:
    page = (HERE / "page/source.html").read_text(encoding="utf-8")
    rows = [[j.name.replace("_", " "), j.women, j.people, j.score, j.pay] for j in jobs()]
    code = re.sub(r"^export ", "", (HERE / "page/equity.js").read_text(encoding="utf-8"), flags=re.MULTILINE)
    for mark, text in (("@@DATA@@", json.dumps(rows, separators=(",", ":"))), ("/*EQUITY*/", code)):
        page = page.replace(mark, text)
    for name in ("title", "text"):
        page = page.replace(f"@@{name.upper()}@@", base64.b64encode((HERE / f"page/{name}.woff2").read_bytes()).decode())
    return page


if __name__ == "__main__":
    (HERE / "index.html").write_text(build(), encoding="utf-8", newline="\n")
