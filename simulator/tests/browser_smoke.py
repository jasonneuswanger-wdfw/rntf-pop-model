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
    page.goto(urljoin(base, "model-docs/docs/deferred-expansions.html"))
    expect(page.locator("article")).to_contain_text("Successive stream segments")
    page.goto(urljoin(base, "model-docs/docs/parameter-evidence.html#resident-movement-at-a-focal-reach"))
    expect(page.locator("#resident-movement-at-a-focal-reach")).to_be_attached()
    page.goto(urljoin(base, "stage-plan/"))
    expect(page.locator("article")).to_contain_text("Field measurement to management outcome")
    print(f"Reader: live glyph hover on {count} displays, {glyphs} annotated glyph groups, {links} pinned code links, keyboard, touch, and plan route passed.")


def switch(page, tab):
    page.get_by_role("navigation", name="Workspace views").get_by_role("button", name=tab, exact=True).click()


def check_outcomes(page, result):
    annual, scenario = result["annual"], result["scenario"]
    overview = page.locator(".scenario-overview")
    expect(overview.get_by_role("heading", name=scenario["population"]["taxon"], exact=True)).to_be_visible()
    expect(overview.locator(".population-total")).to_contain_text(str(sum(scenario["population"]["initial"])))
    for i, policy in enumerate(scenario["policies"]):
        for selector in (".policy-summary", ".risk-card"):
            card = page.locator(f"{selector}.arm-{i}")
            expect(card.get_by_role("heading")).to_have_text(policy["name"])
            expect(card).to_contain_text(("Reference", "Alternative")[i] + " scenario")
    cards = page.locator(".endpoint-overview .outcome-series")
    expect(cards).to_have_count(4)
    expect(cards.nth(2).locator("figcaption")).to_contain_text("Expected landings")
    for k, name in enumerate(("Resident abundance", "Catchable trout", "Landings per angler-hour",
                              "Deaths attributable to release")):
        expect(cards.nth(k).get_by_role("heading")).to_have_text(name)
        arrays = []
        for arm in range(2):
            values = [y["arms"][arm] for y in annual]
            arrays.append([a["metrics"]["total"]["mean"] if k == 0 else
                           a["fishery"]["catchablePerKm"] if k == 1 else
                           a["fishery"]["expectedLandingsPerHour"] if k == 2 else
                           a["metrics"]["releaseDeaths"]["mean"] for a in values])
        if k == 1 and any(y.get("catchableReferencePerKm") is not None for y in annual):
            arrays.append([y.get("catchableReferencePerKm") for y in annual])
        if all(v is None for arr in arrays for v in arr):
            expect(cards.nth(k)).to_contain_text("Unavailable")
            continue
        plot = cards.nth(k).locator(".js-plotly-plot")
        expect(plot).to_have_count(1)
        traces = plot.evaluate("(p) => p.data.map(t => ({x:t.x, y:t.y, gaps:t.connectgaps}))")
        assert len(traces) == len(arrays), name
        for i, trace in enumerate(traces):
            assert trace["x"] == [y["year"] for y in annual]
            assert trace["gaps"] is False
            compare(trace["y"], arrays[i], name)


def check_boundary(page, work, baseline):
    example = page.get_by_label("Starting example")
    example.select_option("connected")
    original = baseline["scenario"]
    assert original["population"]["boundary"] == "open" and original["population"]["habitatKm"] == 2.4
    movement = page.locator(".movement-summary")
    expect(movement).to_contain_text("3 resident fish/year expected across the whole focal unit")
    expect(movement).to_contain_text("2–8% per post-fishing survivor per year")
    expect(page.get_by_role("heading", name="First local absence risk")).to_be_visible()
    for card in page.locator(".occupancy-risks").all():
        expect(card).to_contain_text("Empty at year 10")
        expect(card).to_contain_text("Reoccupied after an empty autumn")
        expect(card).to_contain_text("all trajectories")
    controls = page.locator(".boundary-controls")
    controls.get_by_text("Adjust immigration and emigration", exact=True).click()
    arrivals = controls.get_by_label("Annual mean resident immigrants")
    arrivals.press("ArrowRight")
    profile = download(page, "Save scenario", work / "open.json")
    assert math.isclose(sum(profile["biology"]["arrivals"]), 3.1)
    expected = [v * 3.1 / 3 for v in original["biology"]["arrivals"]]
    compare(expected, profile["biology"]["arrivals"])
    expect(controls.locator(".exchange-bars").first.locator("button")).to_have_count(6)
    boundary = controls.get_by_label("Resident movement boundary")
    boundary.select_option("closed")
    closed = download(page, "Save scenario", work / "closed.json")
    assert closed["population"]["boundary"] == "closed"
    assert not any(closed["biology"]["arrivals"] + closed["biology"]["emigration"] + closed["age"]["arrivals"])
    # Open the same control in the detailed editor after editing unrelated biology.
    switch(page, "All inputs")
    page.get_by_text("Biology and structure", exact=True).click()
    survival = page.get_by_role("spinbutton", name="Low-density egg-to-autumn survival probability", exact=True)
    survival.fill("0.07")
    page.get_by_text("Population and outcomes", exact=True).click()
    page.get_by_label("Resident movement boundary (shared focal unit)").select_option("open")
    reopened = download(page, "Save scenario", work / "reopened.json")
    assert reopened["biology"]["eggSurvival"] == 0.07
    assert reopened["biology"]["arrivals"] == profile["biology"]["arrivals"]
    assert reopened["biology"]["emigration"] == profile["biology"]["emigration"]
    # An isolated preset retains zero rates until the user supplies them.
    switch(page, "Projection")
    if not controls.locator("details").filter(has=page.get_by_text("Adjust immigration and emigration", exact=True)).evaluate("(d) => d.open"):
        controls.get_by_text("Adjust immigration and emigration", exact=True).click()
    controls.get_by_role("button", name="Use 8% for all departure classes").click()
    homogeneous = download(page, "Save scenario", work / "flat-emigration.json")
    assert homogeneous["biology"]["emigration"] == [0.08] * 6
    boundary.select_option("closed")
    example.select_option("isolated")
    page.get_by_role("button", name=re.compile("^Run projection")).click()
    expect(page.get_by_role("heading", name="Local extinction risk")).to_be_visible(timeout=30000)
    expect(page.locator(".occupancy-risks")).to_have_count(0)
    boundary.select_option("open")
    controls.get_by_text("Adjust immigration and emigration", exact=True).click()
    expect(controls.get_by_label("Annual mean resident immigrants")).to_be_disabled()
    controls.get_by_label("Mean immigrants for selected class").press("ArrowRight")
    fresh = download(page, "Save scenario", work / "isolated-reopened.json")
    assert fresh["biology"]["arrivals"] == [0.05, 0, 0, 0, 0, 0]
    assert not any(fresh["biology"]["emigration"])
    # Immigration in the age comparator follows age and sex; departure uses fork length and sex.
    custom = {**original, "model": {**original["model"], "structure": "age"}}
    target = work / "age-boundary.json"
    target.write_text(json.dumps(custom), encoding="utf-8")
    page.locator("input[type=file]").set_input_files(target)
    expect(page.get_by_text("Scenario opened. Run it to update the results.")).to_be_visible()
    if not controls.locator("details").filter(has=page.get_by_text("Adjust immigration and emigration", exact=True)).evaluate("(d) => d.open"):
        controls.get_by_text("Adjust immigration and emigration", exact=True).click()
    controls.get_by_label("Arriving fish class").select_option("7")
    controls.get_by_label("Mean immigrants for selected class").press("ArrowRight")
    age = download(page, "Save scenario", work / "age-edited.json")
    assert age["biology"]["arrivals"] == original["biology"]["arrivals"]
    assert age["age"]["arrivals"][:7] == original["age"]["arrivals"][:7]
    assert age["age"]["arrivals"][7] > original["age"]["arrivals"][7]
    example.select_option("connected")


def check_mechanisms(page, work):
    switch(page, "Biology")
    expect(page.locator(".bio-profile svg").first).to_be_visible()
    law = page.get_by_label("Recruitment law")
    law.select_option("ricker")
    expect(page.locator(".life-active")).to_contain_text("Ricker")
    probe = page.get_by_label("Inspect egg density (eggs/km)")
    probe.press("End")
    assert probe.input_value() == "100"
    stage = page.get_by_label("Stage with density feedback")
    stage.select_option("juvenile-survival")
    expect(page.locator(".life-active")).to_contain_text("Juvenile survival")
    expect(page.locator(".recruit-card")).to_contain_text("Early survival is fixed")
    stage.select_option("recruitment")
    competition = page.get_by_label("Enable older-fish growth competition")
    competition.check()
    expect(stage.locator("option[value=growth]")).to_have_js_property("disabled", True)
    page.get_by_label("Growth competition slope").press("ArrowRight")
    expect(page.get_by_label("Inspect competitor density (weighted fish/km)", exact=True)).to_be_visible()
    assert download(page, "Save scenario", work / "joint-growth.json")["model"]["olderGrowth"]["slope"] > 0
    competition.uncheck()
    stage.select_option("growth")
    expect(page.locator(".life-active")).to_contain_text("Juvenile growth")
    stage.select_option("recruitment")
    switch(page, "Fishing pressure")
    expect(page.locator(".pressure-figure svg")).to_be_visible()
    share = page.get_by_label("Higher-use share of each gear’s fished length")
    share.press("ArrowRight")
    initial = download(page, "Save scenario", work / "share.json")
    assert math.isclose(initial["model"]["access"]["highUseFraction"], float(share.input_value()))
    high = page.get_by_label("Alternative policy concentration")
    high.press("End")
    low_hours = page.locator(".pressure-arm.arm-1 .pressure-gear tbody tr:nth-child(2) td:nth-child(3)")
    assert low_hours.count() > 0
    assert all(float(n.replace(",", "")) == 0 for n in low_hours.all_text_contents())
    page.get_by_label("Annual fidelity to fishing-access class").press("End")
    modified = download(page, "Save scenario", work / "modified.json")
    assert modified["model"]["recruitmentShape"] == "ricker"
    assert modified["model"]["access"]["fidelity"] == modified["policies"][1]["concentration"] == 1
    assert modified["policies"][0].get("concentration", 0) == 0


def check_sensitivity(page, work, workers):
    switch(page, "Sensitivity")
    axis, response = page.get_by_label("Sensitivity axis"), page.get_by_label("Sensitivity response metric")
    axis.select_option("recruitment-shape")
    expect(page.locator("#sensitivity-title").locator("..").locator("..")).to_contain_text("Beverton")
    axis.select_option("effort")
    response.select_option("catchRate")
    page.get_by_role("button", name="Run sweep").click()
    expect(page.get_by_text("Sweep complete.", exact=True)).to_be_visible(timeout=60000)
    saved = download(page, "Save sweep", work / "sweep.json")
    assert saved["axis"] == "effort" and len(saved["points"]) > 1
    before = len(workers)
    plot = page.locator(".sweep-figure .js-plotly-plot")
    for metric in ("catchRate", "loss", "thresholdRisk", "releaseDeaths", "catchable"):
        response.select_option(metric)
        for arm in (0, 1):
            ys = []
            for p in saved["points"]:
                r = p["result"]
                last = r["annual"][-1]["arms"][arm]
                if metric == "loss":
                    ys.append(100 * r["endpoints"]["persistence"]["firstLoss"][arm]["estimate"])
                elif metric == "thresholdRisk":
                    ys.append(100 * r["endpoints"]["risks"][arm]["estimate"])
                elif metric == "releaseDeaths":
                    ys.append(last["metrics"]["releaseDeaths"]["mean"])
                else:
                    ys.append(last["fishery"]["expectedLandingsPerHour" if metric == "catchRate" else "catchablePerKm"])
            page.wait_for_function(
                "([i, values]) => JSON.stringify(document.querySelector('.sweep-figure .js-plotly-plot')?.data?.[i]?.y) === JSON.stringify(values)",
                arg=[arm, ys],
            )
            compare(plot.evaluate("(p, i) => p.data[i].y", arm), ys)
    assert len(workers) == before, "Changing the response started another sweep"


def check_supplied_windows(page, work):
    switch(page, "Projection")
    page.get_by_label("Starting example").select_option("length-limit")
    arm = page.locator(".policy-pickers fieldset").first
    arm.get_by_label("Closed to fishing", exact=True).check()
    page.get_by_role("button", name=re.compile("^Run projection")).click()
    expect(page.get_by_role("button", name=re.compile("^Run projection"))).to_be_enabled(timeout=30000)
    result = download(page, "Save result", work / "closed-windows.json")
    for year in result["annual"]:
        assert year["arms"][0]["metrics"]["actualHours"]["mean"] == 0
        assert year["arms"][0]["metrics"]["expectedLandings"]["mean"] == 0
    arm.get_by_label("Closed to fishing", exact=True).uncheck()
    arm.get_by_label("Release every landed fish").check()
    reopened = download(page, "Save scenario", work / "open-windows.json")
    assert reopened["policies"][0]["releaseOnly"] and not reopened["policies"][0].get("opening")
    assert sum(g["hours"] for w in reopened["policies"][0]["windows"] for g in w) > 0


def check_time_bounds(page, work, original):
    s = json.loads(json.dumps(original))
    s["run"].update(outer=4, inner=1)
    for p in s["policies"]:
        for gear in (g for window in p["windows"] for g in window):
            gear["hours"] = 0
            gear.pop("annualHours", None)
    for years in (1, 100):
        s["run"]["years"] = years
        path = work / f"zero-effort-{years}.json"
        path.write_text(json.dumps(s), encoding="utf-8")
        page.locator("input[type=file]").set_input_files(path)
        expect(page.get_by_text("Scenario opened. Run it to update the results.", exact=True)).to_be_visible()
        run = page.get_by_role("button", name=re.compile("^Run projection"))
        run.click()
        expect(page.locator(".receipt")).to_contain_text("4 completed pairs", timeout=30000)
        expect(run).to_be_enabled()
        result = download(page, "Save result", work / "zero.json")
        assert len(result["annual"]) == years
        check_outcomes(page, result)


def check_small_screen(browser, base):
    mobile = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    errors = []
    mobile.on("pageerror", lambda e: errors.append(str(e)))
    for tab, selector in (("projection", ".outcome-series"), ("pressure", ".pressure-figure"),
                          ("biology", ".bio-profile"), ("sensitivity", "#sensitivity-title")):
        mobile.goto(urljoin(base, "#" + tab))
        expect(mobile.locator(selector).first).to_be_visible()
        assert mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), tab
        if tab == "projection":
            expect(mobile.get_by_role("heading", level=1)).to_have_text("Resident Trout Population Simulator")
            expect(mobile.locator(".risk-card.arm-0 .kicker")).to_be_visible()
    assert not errors, errors
    mobile.close()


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
        expect(page).to_have_title("Resident Trout Population Simulator")
        expect(page.get_by_role("heading", level=1)).to_have_text("Resident Trout Population Simulator")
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
        check_boundary(page, work, baseline)
        switch(page, "All inputs")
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
        check_outcomes(page, baseline)
        page.get_by_text("Detailed trajectories and annual tables", exact=True).click()
        # Advanced annual table remains available through the existing result view.
        page.get_by_label("Result view").select_option("table")
        assert page.locator(".chart-card tbody tr").count() == baseline["scenario"]["run"]["years"]
        page.get_by_label("Result metric").select_option("landingsPerHour")
        expect(page.locator(".chart-card caption")).to_contain_text("pooled")
        page.get_by_label("Result view").select_option("size")
        page.get_by_label("Composition year").select_option("3")
        page.get_by_label("Percent of resident fish").check()
        expect(page.locator(".chart-heading h2")).to_contain_text("year 3")
        page.wait_for_function("document.querySelector('.chart-card .js-plotly-plot')?.layout?.yaxis?.title?.text === 'Percent of resident fish'")
        values = page.locator(".chart-card .js-plotly-plot").evaluate("(plot) => plot.data[0].y")
        assert math.isclose(sum(values), 100)
        check_mechanisms(page, work)
        check_sensitivity(page, work, workers)
        check_supplied_windows(page, work)
        check_time_bounds(page, work, baseline["scenario"])
        check_small_screen(browser, args.url)
        assert not errors, errors
        print(f"Browser {browser.version}: browser/Node parity, policy edits, sliders, footnotes, saved results, annual rates and size composition passed.")
        if args.reader:
            check_reader(browser, page, args.url)
            assert not errors, errors
        browser.close()


if __name__ == "__main__":
    main()
