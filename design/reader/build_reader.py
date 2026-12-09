"""Build the portable trout documentation from the revision in manifest.json."""

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

from evidence import add_evidence


HERE = Path(__file__).resolve().parent
PROJECT = HERE.parent.parent
EQUATION_REFERENCE = re.compile(r"<code>(eq:[a-z0-9-]+)</code>")
PARAMETER_TABLE_STYLE = """<style>
.scientific-document table td { vertical-align: top; }
.scientific-document table:first-of-type col:first-child { width: 23% !important; }
.scientific-document table:first-of-type col:not(:first-child) { width: 38.5% !important; }
@media (max-width: 700px) {
  .scientific-document table, .scientific-document tbody,
  .scientific-document tr, .scientific-document td { display: block; width: 100%; }
  .scientific-document colgroup { display: none; }
  .scientific-document thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .scientific-document tbody tr { margin-bottom: 1.4rem; }
  .scientific-document tbody td { border: 0; padding: .45rem .75rem; }
  .scientific-document tbody td:first-child { font-weight: 700; border-top: 1px solid currentColor; padding-top: .85rem; }
  .scientific-document td:not(:first-child)::before { content: attr(data-column); display: block; margin-bottom: .15rem; font-weight: 650; }
}
</style>"""
PARAMETER_TABLE_LABELS = """<script>
for (const table of document.querySelectorAll('.scientific-document table')) {
  const headings = Array.from(table.tHead.rows[0].cells, cell => cell.textContent.trim());
  for (const row of table.tBodies[0].rows) {
    for (const cell of row.cells) cell.dataset.column = headings[cell.cellIndex];
  }
}
</script>"""


def finish_pages(reader, manifest, toolkit):
    law = next(doc for doc in manifest["documents"] if doc["id"] == "projection-law")
    shutil.copyfile(toolkit / "site/favicon.svg", reader / "assets/favicon.svg")
    for page in [reader / "index.html", *(reader / "docs").glob("*.html")]:
        prefix = "docs/" if page.parent == reader else ""
        assets = "assets/" if page.parent == reader else "../assets/"

        def link(match):
            label = match.group(1)
            if label not in law["equation_roles"]:
                raise ValueError(f"Unknown equation reference {label} in {page.name}")
            return f'<a href="{prefix}projection-law.html#{label}">{match.group()}</a>'

        content = page.read_text(encoding="utf-8")
        updated = EQUATION_REFERENCE.sub(link, content)
        if page.name == "parameter-evidence.html":
            updated = updated.replace("</head>", PARAMETER_TABLE_STYLE + "</head>", 1)
            updated = updated.replace("</body>", PARAMETER_TABLE_LABELS + "</body>", 1)
        icon = f'<link rel="icon" type="image/svg+xml" href="{assets}favicon.svg">'
        page.write_text(
            updated.replace("</head>", icon + "</head>", 1), encoding="utf-8"
        )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="New or empty build directory")
    parser.add_argument(
        "--toolkit", type=Path, default=PROJECT.parent / "rntf-skills-design"
    )
    parser.add_argument("--node", help="Path to the Node.js executable")
    parser.add_argument("--pandoc", help="Path to the Pandoc executable")
    args = parser.parse_args()

    lock = PROJECT / ".agents/model-workflows/lock.json"
    required = json.loads(lock.read_text(encoding="utf-8"))["revision"]
    toolkit = args.toolkit.resolve()
    revision = subprocess.check_output(
        ["git", "-C", str(toolkit), "rev-parse", "HEAD"], text=True
    ).strip()
    if revision != required:
        parser.error(
            f"Expected toolkit revision {required} at {toolkit}, found {revision}"
        )

    manifest_path = HERE / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    output = args.output.resolve()
    command = [
        sys.executable,
        "-B",
        str(toolkit / "tools/build.py"),
        str(manifest_path),
        str(output),
        "--no-starlight",
    ]
    for option, value in [("--node", args.node), ("--pandoc", args.pandoc)]:
        if value:
            command.extend([option, value])
    subprocess.run(command, check=True)
    reader = output / "reader"
    add_evidence(PROJECT, reader, manifest)
    finish_pages(reader, manifest, toolkit)
    print(reader / "index.html")


if __name__ == "__main__":
    main()
