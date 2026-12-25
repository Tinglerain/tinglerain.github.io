"""Detect formula markup lost during MkDocs processing, including SVG paths."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
DIST = ROOT / "dist"


def count_markup(text):
    return (
        len(re.findall(r'<span class="katex">', text)),
        len(re.findall(r'<span class="katex-display">', text)),
        len(re.findall(r'<svg\b', text)),
        len(re.findall(r'<path\b', text)),
    )


errors = []
total = 0
formulas = 0
for source in (DOCS / "courses").rglob("*.md"):
    if source.name == "index.md":
        continue
    original = source.read_text("utf8")
    target = (DIST / source.relative_to(DOCS)).with_suffix(".html")
    html = target.read_text("utf8")
    article = re.search(r'<article\b[^>]*>(.*?)</article>', html, re.S)
    assert article, target
    rendered = article[1]
    expected = count_markup(original)
    actual = count_markup(rendered)
    total += 1
    formulas += expected[0]
    if expected != actual:
        errors.append((source.name, expected, actual))
    if "katex-error" in rendered or re.search(r'\{#section-[a-f0-9]+\}', rendered):
        errors.append((source.name, "rendering artifact"))

for issue in errors[:20]:
    print(issue)
print(f"{total} notes, {formulas} formulas, {len(errors)} rendering issues")
raise SystemExit(bool(errors))
