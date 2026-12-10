"""Bundle the static website into a standalone classroom handout."""

from base64 import b64encode
from pathlib import Path


root = Path(__file__).resolve().parent
site = root / "site"
html = (site / "index.html").read_text(encoding="utf-8")
pdf_root = "https://raw.githubusercontent.com/MIngjianZhang/moonshot-ap-cybersecurity-question-bank/main/site/pdfs/"
html = html.replace('data-pdf-root="pdfs/"', f'data-pdf-root="{pdf_root}"')
css = (site / "style.css").read_text(encoding="utf-8")
orbit = b64encode((site / "orbit.webp").read_bytes()).decode("ascii")
css = css.replace('url("orbit.webp")', f'url("data:image/webp;base64,{orbit}")')
html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}</style>")

scripts = []
for name in ("bank.js", "app.js"):
    html = html.replace(f'  <script defer src="{name}"></script>\n', "")
    source = (site / name).read_text(encoding="utf-8")
    if "</script" in source.lower():
        raise ValueError(f"{name} contains an HTML script end tag")
    scripts.append(f"<script>\n{source}</script>")
html = html.replace("</body>", "\n".join(scripts) + "\n</body>", 1)

mit_notice = (root / "LICENSE").read_text(encoding="utf-8").strip()
content_notice = (
    "Question wording, explanations and project artwork © 2026 Moonshot Academy "
    "AP Cybersecurity contributors. CC BY 4.0: https://creativecommons.org/licenses/by/4.0/"
)
html = html.replace(
    "<!doctype html>\n",
    f"<!doctype html>\n<!--\n{content_notice}\n\nWebsite code\n{mit_notice}\n-->\n",
    1,
)
(root / "Moonshot-AP-Cybersecurity-Question-Bank.html").write_text(html, encoding="utf-8")
