"""Check the built site: every internal link (with its #section) and image resolves, every linked CSV exists, and no
notebook link (?file=...) or stray None output is left in a page."""
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "_site"
PREFIX = "/IC-MAGE-HCA-calibration-docs/"
BLOB = "https://github.com/IC-MAGE/IC-MAGE-HCA-calibration-docs/blob/main/"
errors = []
for page in SITE.rglob("*.html"):
    text = page.read_text(encoding="utf-8")
    if "](?file=" in text or re.search(r'href="\?file=', text):
        errors.append(f"{page.relative_to(SITE)}: notebook link (?file=...) left in the page")
    if "<span>None</span>" in text:
        errors.append(f"{page.relative_to(SITE)}: stray None output in the page")
    for ref, anchor in re.findall(r'(?:href|src)="([^"#]*)(?:#([^"]*))?"', text):
        if not ref:
            target = page
        elif ref.startswith(BLOB):
            target = ROOT / unquote(ref[len(BLOB):])
        elif urlsplit(ref).scheme or ref.startswith("mailto:"):
            continue
        elif ref.startswith(PREFIX):
            target = SITE / unquote(ref[len(PREFIX):])
        else:
            target = page.parent / unquote(ref)
        if target.is_dir():
            target = target / "index.html"
        if not target.exists():
            errors.append(f"{page.relative_to(SITE)}: {ref}")
        elif anchor and target.suffix == ".html" and f'id="{anchor}"' not in target.read_text(encoding="utf-8"):
            errors.append(f"{page.relative_to(SITE)}: {ref}#{anchor} (no such section)")
print("\n".join(errors) or "All links resolve.")
sys.exit(1 if errors else 0)
