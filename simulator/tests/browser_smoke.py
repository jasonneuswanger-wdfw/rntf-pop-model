"""Compare a running explorer with the local Node engine using the same scenario."""

import argparse
import json
import math
import re
import subprocess
import tempfile
from pathlib import Path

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


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8771/")
    parser.add_argument("--browser", help="Installed Chromium or Microsoft Edge executable")
    parser.add_argument("--node", default="node")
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
        advice = page.get_by_label("Affected afternoon hours following advice slider")
        if advice.count():
            advice.fill("0.75")
            expect(page.locator(".stale")).to_be_visible()
        before = len(workers)
        page.locator("input[type=file]").set_input_files(work / "browser.json")
        expect(page.get_by_text("Opened the saved result.", exact=True)).to_be_visible()
        assert len(workers) == before
        page.get_by_label("Result view").select_option("table")
        assert page.locator(".chart-card tbody tr").count() == baseline["scenario"]["run"]["years"]
        assert not errors, errors
        print(f"Browser {browser.version}: paired outputs, policy edit, result reopen and annual table passed.")
        browser.close()


if __name__ == "__main__":
    main()
