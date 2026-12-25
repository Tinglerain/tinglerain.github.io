"""Validate local links and anchors in the GitHub Pages publish directory."""
import os
from functools import lru_cache
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references = set()
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if "id" in attributes:
            self.ids.add(attributes["id"])
        key = "href" if tag in ("a", "link") else "src" if tag in ("img", "script") else None
        if attributes.get("data-note-href"):
            self.references.add(attributes["data-note-href"])
        if key and attributes.get(key):
            self.references.add(attributes[key])


root = Path(__file__).resolve().parent.parent / "dist"
files = {str(file) for file in root.rglob("*") if file.is_file()}
pages = {}
for filename in files:
    if filename.endswith(".html"):
        page = Page()
        page.feed(Path(filename).read_text("utf8"))
        pages[filename] = page


@lru_cache(maxsize=None)
def target_path(parent, url):
    target = os.path.normpath(os.path.join(str(root), unquote(url).lstrip("/")) if url.startswith("/") else os.path.join(parent, unquote(url)))
    if target not in files:
        target = os.path.join(target, "index.html")
    return target


issues = set()
for filename, page in pages.items():
    for reference in page.references:
        url = urlsplit(reference)
        if url.scheme or url.netloc or not (url.path or url.fragment):
            continue
        target = target_path(os.path.dirname(filename), url.path) if url.path else filename
        if target not in files:
            issues.add((filename, reference, "missing file"))
        elif target in pages and url.fragment and unquote(url.fragment) not in pages[target].ids:
            issues.add((filename, reference, "missing anchor"))

for filename, reference, reason in sorted(issues)[:20]:
    print(Path(filename).relative_to(root), reference, reason)
print(f"{len(pages)} HTML pages, {len(issues)} invalid links")
raise SystemExit(bool(issues))
