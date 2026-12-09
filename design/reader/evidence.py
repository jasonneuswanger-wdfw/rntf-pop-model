"""Render the trout evidence tables and link citations in the portable reader."""

import csv
import html
import io
import re
import subprocess
from pathlib import Path
from urllib.parse import quote, urlsplit


# Each heading names a field in the source table.
TABLES = (
    (
        "questions",
        "coordination/questions.tsv",
        "Model questions",
        "question_id",
        "quantity_or_pattern",
    ),
    (
        "observations",
        "evidence/observations.tsv",
        "Evidence observations",
        "obs_id",
        "estimand_or_pattern",
    ),
    (
        "syntheses",
        "evidence/synthesis.tsv",
        "Evidence syntheses",
        "synthesis_id",
        "estimand_and_units",
    ),
)
REFERENCE = re.compile(r"\b(?:Q|LQ|OBS|SYN|DISC)-\d+\b")
CSS = """
:root { color-scheme: dark; --bg: #101722; --fg: #e2e8f1; --link: #a9c8ff; --muted: #acbbce; --line: #344359; --card: #192331; }
:root[data-theme="light"] { color-scheme: light; --bg: #f4f7fa; --fg: #1a2735; --link: #18558b; --muted: #495c70; --line: #bdcbd9; --card: white; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--fg); font: 16px/1.55 system-ui,sans-serif; }
main { max-width: 68rem; margin: auto; padding: 1.5rem clamp(1rem,4vw,3rem) 4rem; }
nav { display: flex; gap: .5rem 1.5rem; flex-wrap: wrap; padding: .5rem 0 1.2rem; border-bottom: 1px solid var(--line); }
a { color: var(--link); text-underline-offset: .15em; } h1 { font-size: clamp(1.8rem,4vw,2.7rem); margin-bottom: .25rem; }
h2 { font-size: 1.2rem; margin: 0 0 1rem; } .source, .muted { color: var(--muted); }
.record { border: 1px solid var(--line); background: var(--card); border-radius: .35rem; padding: 1.3rem; margin: 1.2rem 0; }
.record:target, a:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }
dl { display: grid; grid-template-columns: minmax(10rem, 23%) 1fr; gap: .6rem 1rem; margin: 0; }
dt { font-weight: 600; } dd { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
@media (max-width: 650px) { dl { display: block; } dt { margin-top: .8rem; } }
"""
THEME = """try { if (localStorage.getItem('starlight-theme') === 'light') document.documentElement.dataset.theme = 'light' } catch {}"""


def read_table(project, relative, revision, key, heading):
    data = (project / relative).read_bytes()
    committed = subprocess.check_output(
        ["git", "-C", str(project), "show", f"{revision}:{relative}"]
    )
    if data.replace(b"\r\n", b"\n") != committed.replace(b"\r\n", b"\n"):
        raise ValueError(f"{relative} differs from trout revision {revision}")

    stream = io.StringIO(data.decode("utf-8-sig"), newline="")
    reader = csv.DictReader(stream, delimiter="\t")
    headers = reader.fieldnames or []
    if headers[:1] != [key] or heading not in headers:
        raise ValueError(f"{relative} must start with {key} and include {heading}")
    rows = list(reader)
    if any(None in row or None in row.values() for row in rows):
        raise ValueError(f"Unexpected field count in {relative}")
    identifiers = [row[key] for row in rows]
    if any(not REFERENCE.fullmatch(item) for item in identifiers) or len(
        set(identifiers)
    ) != len(rows):
        raise ValueError(f"Invalid or duplicate record ID in {relative}")
    return data, rows


def render_field(value, links, name):
    if not value:
        return '<span class="muted">Blank in source</span>'
    if name == "work_ref":
        url = None
        if re.fullmatch(r"10\.\d{4,9}/\S+", value):
            url = "https://doi.org/" + quote(value, safe="/")
        elif urlsplit(value).scheme in {"http", "https"}:
            url = value
        if url:
            return f'<a href="{html.escape(url)}">{html.escape(value)}</a>'

    def reference(match):
        identifier = match.group()
        target = links.get(identifier)
        return f'<a href="{target}">{identifier}</a>' if target else identifier

    return REFERENCE.sub(reference, html.escape(value))


def evidence_page(title, body):
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)} · Washington resident native trout</title>
<style>{CSS}</style><script>{THEME}</script></head><body><main>
<nav aria-label="Model documentation"><a href="../index.html">Population model</a>
<a href="design-review.html">Design review</a><a href="parameter-evidence.html">Parameter evidence</a>
<a href="evidence-review.html">Field evidence</a>
<a href="evidence.html">Evidence index</a></nav>
<h1>{html.escape(title)}</h1>{body}</main></body></html>"""


def render_records(title, rows, key, heading, filename, revision, links):
    records = []
    for row in rows:
        identifier = html.escape(row[key])
        fields = []
        for name, value in row.items():
            if name in {key, heading}:
                continue
            label = html.escape(name.replace("_", " ").capitalize())
            fields.append(
                f"<dt>{label}</dt><dd>{render_field(value, links, name)}</dd>"
            )
        records.append(
            f'<article class="record" id="{identifier.lower()}">'
            f"<h2>{identifier} · {html.escape(row[heading])}</h2><dl>{''.join(fields)}</dl></article>"
        )
    source = (
        f'<p class="source">{len(rows)} records · Trout revision {revision[:7]} · '
        f'<a download href="../downloads/evidence/{filename}">Download source table</a></p>'
    )
    return evidence_page(title, source + "".join(records))


def link_citations(reader, base, links):
    # Repoint anchors for these three pinned tables only. Preserve the citation label.
    sources = {f"{base}/{relative}": f"{page}.html" for page, relative, *_ in TABLES}
    alternatives = "|".join(re.escape(url) for url in sources)
    pattern = re.compile(
        rf'(<a\b[^>]*?\shref=")({alternatives})(#[^"]*)?("[^>]*>)(.*?)(</a>)',
        re.IGNORECASE | re.DOTALL,
    )
    for page in [reader / "index.html", *(reader / "docs").glob("*.html")]:
        prefix = "docs/" if page.parent == reader else ""

        def replace(match):
            label = html.unescape(re.sub(r"<[^>]+>", "", match[5]))
            first_id = REFERENCE.search(label)
            fragment = (match[3] or "").lstrip("#")
            identifier = fragment.upper() or (first_id.group() if first_id else "")
            target = links.get(identifier, sources[match[2]])
            return f"{match[1]}{prefix}{target}{match[4]}{match[5]}{match[6]}"

        content = page.read_text(encoding="utf-8")
        updated = pattern.sub(replace, content)
        if updated != content:
            page.write_text(updated, encoding="utf-8")


def add_evidence(project, reader, manifest):
    revision = manifest["source_revision"]
    docs = reader / "docs"
    downloads = reader / "downloads/evidence"
    downloads.mkdir(parents=True, exist_ok=True)
    records = {}
    links = {}

    for page, relative, _, key, heading in TABLES:
        source, rows = read_table(project, relative, revision, key, heading)
        (downloads / Path(relative).name).write_bytes(source)
        records[page] = rows
        for row in rows:
            links[row[key]] = f"{page}.html#{row[key].lower()}"

    discovery = (docs / "discovery.html").read_text(encoding="utf-8")
    for anchor in re.findall(r'\bid="(disc-\d+)"', discovery):
        links[anchor.upper()] = f"discovery.html#{anchor}"

    index = []
    for page, relative, title, key, heading in TABLES:
        rows = records[page]
        filename = Path(relative).name
        content = render_records(title, rows, key, heading, filename, revision, links)
        (docs / f"{page}.html").write_text(content, encoding="utf-8")
        index.append(
            f'<li><a href="{page}.html">{html.escape(title)}</a> · {len(rows)} records · '
            f'<a download href="../downloads/evidence/{filename}">Download source table</a></li>'
        )
    (docs / "evidence.html").write_text(
        evidence_page("Evidence index", f"<ul>{''.join(index)}</ul>"), encoding="utf-8"
    )
    link_citations(
        reader, f"{manifest['repository_url'].rstrip('/')}/blob/{revision}", links
    )
