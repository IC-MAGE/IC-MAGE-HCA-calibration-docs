"""Check the built site: every internal link and image resolves, and every linked CSV exists."""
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
    for ref in re.findall(r'(?:href|src)="([^"#]+)', text):
        if ref.startswith(BLOB):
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
print("\n".join(errors) or "All links resolve.")
sys.exit(1 if errors else 0)
