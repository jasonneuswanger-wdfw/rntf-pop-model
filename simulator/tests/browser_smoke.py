"""Compare a running explorer with the local Node engine using the same scenario."""

import argparse
import json
import math
import re
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright


def compare(browser, node, path="result"):
    if isinstance(browser, dict):
        assert browser.keys() == node.keys(), path
        for key, value in browser.items():
            compare(value, node[key], f"{path}.{key}")
    elif isinstance(browser, list):
        assert len(browser) == len(node), path
        for index, (left, right) in enumerate(zip(browser, node)):
            compare(left, right, f"{path}[{index}]")
    elif isinstance(browser, float) or isinstance(node, float):
        assert math.isclose(browser, node, abs_tol=1e-12, rel_tol=1e-13), path
    else:
        assert browser == node, path


def download(page, button, destination):
    with page.expect_download() as event:
        page.get_by_role("button", name=button, exact=True).click()
    event.value.save_as(destination)
    return json.loads(destination.read_text(encoding="utf-8"))


def check_reader(browser, page, base):
    page.goto(urljoin(base, "model-docs/docs/projection-law.html"))
    blocks = page.locator(".scientific-document .math-display")
    expect(blocks.first).to_be_visible()
    count = blocks.count()
    assert count > 0
    revision = page.locator("article.scientific-document").get_attribute("data-revision")
    pattern = re.compile(r"/blob/" + re.escape(revision) + r"/simulator/(?:src|tests)/.+#L(\d+)-L(\d+)$")
    links, glyphs = 0, 0
    tip = page.get_by_role("dialog", name="Symbol definition")
    for i in range(count):
        block = blocks.nth(i)
        label = block.get_attribute("data-equation")
        targets = block.locator("mjx-container .symbol-note[data-definition]")
        assert targets.count(), label
        glyphs += targets.count()
        hrefs = block.locator(".equation-links a").evaluate_all("(links) => links.map(a => a.href)")
        assert any(pattern.search(href) for href in hrefs), (label, hrefs)
        links += sum(bool(pattern.search(href)) for href in hrefs)
        target = targets.first
        target.scroll_into_view_if_needed()
        glyph = target.locator("mjx-c").first
        glyph.hover() if glyph.count() else target.hover()
        expect(tip).to_be_visible()
        expect(tip.locator("strong").first).to_have_text(target.get_attribute("aria-label").removeprefix("Definition: "))
        page.keyboard.press("Escape")
    target = page.locator('[data-equation="eq:realized-fecundity"] [aria-label="Definition: Loss of seasonal fecundity"]')
    target.focus()
    expect(tip).to_be_visible()
    target.press("Enter")
    expect(tip).to_contain_text("Pinned")
    target.press("Escape")
    expect(tip).to_be_hidden()
    for definition in ("Population index", "Loss of seasonal fecundity", "Elapsed fraction of the fishing window"):
        inline = page.locator(f'.math-inline [aria-label="Definition: {definition}"]').first
        inline.focus()
        expect(tip.locator("strong").first).to_have_text(definition)
        inline.press("Escape")
    mobile = browser.new_context(has_touch=True, is_mobile=True, viewport={"width": 390, "height": 844})
    touch = mobile.new_page()
    touch.goto(page.url + "#eq:realized-fecundity")
    touch.locator('[data-equation="eq:realized-fecundity"] [aria-label="Definition: Loss of seasonal fecundity"]').tap()
    expect(touch.get_by_role("dialog", name="Symbol definition")).to_contain_text("season")
    mobile.close()
    page.goto(urljoin(base, "stage-plan/"))
    expect(page.locator("article")).to_contain_text("Field measurement to management outcome")
    print(f"Reader: live glyph hover on {count} displays, {glyphs} annotated glyph groups, {links} pinned code links, keyboard, touch, and plan route passed.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8771/")
    parser.add_argument("--browser", help="Installed Chromium or Microsoft Edge executable")
    parser.add_argument("--node", default="node")
    parser.add_argument("--reader", action="store_true", help="Also verify the bundled scientific reader")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as driver:
        work = Path(tmp)
        browser = driver.chromium.launch(executable_path=args.browser)
        page = browser.new_page(accept_downloads=True)
        errors, workers = [], []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("worker", lambda worker: workers.append(worker.url))
        page.goto(args.url)
        receipt = page.locator(".receipt")
        expect(receipt).to_contain_text("128 completed pairs", timeout=30000)
        scenario = work / "scenario.json"
        download(page, "Save scenario", scenario)
        baseline = download(page, "Save result", work / "browser.json")
        out = work / "node.json"
        subprocess.run(
            [args.node, "--import", "tsx", "src/cli.ts", "run", str(scenario), "--out", str(out)],
            cwd=Path(__file__).resolve().parents[1], check=True,
        )
        compare(baseline, json.loads(out.read_text(encoding="utf-8")))
        # Match both named policy presets, then confirm the paired result is unchanged.
        page.get_by_label("Alternative policy preset").select_option(
            page.get_by_label("Reference policy preset").input_value()
        )
        expect(page.locator(".stale")).to_be_visible()
        page.get_by_role("button", name=re.compile("^Run projection")).click()
        expect(page.get_by_role("button", name=re.compile("^Run projection"))).to_be_enabled(timeout=30000)
        equal = download(page, "Save result", work / "equal.json")
        assert equal["endpoints"]["riskDifference"]["estimate"] == 0
        assert all(pair["arms"][0] == pair["arms"][1] for pair in equal["sample"])
        assert page.get_by_text(re.compile("Local extinction risk|First local absence")).count() > 0
        assert page.get_by_text(re.compile("catchable|angler-hour", re.I)).count() > 0
        page.get_by_role("navigation", name="Workspace views").get_by_role("button", name="All inputs").click()
        advice = page.get_by_label("Affected afternoon hours following advice slider")
        advice.focus()
        advice.press("Home")
        advice.press("ArrowRight")
        loss = page.get_by_label("Seasonal egg loss per exposed female slider", exact=True)
        loss.focus()
        loss.press("End")
        changed = download(page, "Save scenario", work / "inputs.json")
        assert changed["population"]["season"]["depositionLossPerExposure"] == 1
        assert 0 < changed["policies"][1]["advisory"]["adherence"] < 1
        assert page.locator("#parameter-references li").count() >= 9
        page.locator("sup a").first.click()
        assert page.url.split("#")[-1].startswith("reference-")
        before = len(workers)
        page.locator("input[type=file]").set_input_files(work / "browser.json")
        expect(page.get_by_text("Opened the saved result.", exact=True)).to_be_visible()
        assert len(workers) == before
        page.get_by_label("Result view").select_option("table")
        assert page.locator(".chart-card tbody tr").count() == baseline["scenario"]["run"]["years"]
        page.get_by_label("Result metric").select_option("landingsPerHour")
        expect(page.locator(".chart-card caption")).to_contain_text("pooled")
        page.get_by_label("Result view").select_option("size")
        page.get_by_label("Composition year").select_option("3")
        page.get_by_label("Percent of resident fish").check()
        expect(page.locator(".chart-heading h2")).to_contain_text("year 3")
        page.wait_for_function("document.querySelector('.js-plotly-plot')?.layout.yaxis.title.text === 'Percent of resident fish'")
        values = page.locator(".js-plotly-plot").evaluate("(plot) => plot.data[0].y")
        assert math.isclose(sum(values), 100)
        assert not errors, errors
        print(f"Browser {browser.version}: browser/Node parity, policy edits, sliders, footnotes, saved results, annual rates and size composition passed.")
        if args.reader:
            check_reader(browser, page, args.url)
            assert not errors, errors
        browser.close()


if __name__ == "__main__":
    main()
