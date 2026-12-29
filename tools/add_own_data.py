"""Copy own-data/ into the built site. The workflow runs this after Jekyll and before check_site.py.
Jekyll leaves out files that start with "_", and the calibration pages have such files, so they cannot go into docs/.
The comment tool is added to the two pages while `comments: true` is set in docs/_config.yml."""
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "_site" / "own-data"
shutil.copytree(ROOT / "own-data", OUT, dirs_exist_ok=True)
config = dict(re.findall(r'^(comments|comments_url|version):\s*"?([^"\n]*?)"?\s*$', (ROOT / "docs/_config.yml").read_text(encoding="utf-8"), re.M))
if config.get("comments") == "true" and config.get("comments_url"):
    for name in ("sand", "clay"):
        page = OUT / f"{name}.html"
        text = page.read_text(encoding="utf-8")
        i = text.rindex("</body>")
        tag = (f'<script defer src="../comments.js" data-root="../" data-page="/own-data/{name}.html" data-url="{config["comments_url"]}" '
               f'data-version="{config.get("version", "")}"></script>\n')
        page.write_text(text[:i] + tag + text[i:], encoding="utf-8")
