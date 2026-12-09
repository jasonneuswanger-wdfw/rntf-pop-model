"""Refresh reviewed equation-to-source excerpts at an explicit trout commit."""
import hashlib
import json
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
# Each pair of unique landmarks delimits the reviewed implementation or analytic check.
SITES = {
    "environment": ("projection", "const noise = stream", "previous = z;", "Draw the paired environmental history."),
    "season-effort": ("seasons", "function daypartHours", "pm - displaced]", "Shift or remove afternoon hours when the advice is triggered."),
    "daypart-catch": ("seasons", "const relative = input.daypartCatchability", "sessions: { morningShare: totalExposure", "Weight encounters by gear, daypart and actual effort; pool mortality over those encounters."),
    "thermal-release": ("seasons", "export function thermalReleaseRisk", "Math.exp(z) / (1 + Math.exp(z))", "Evaluate release mortality for one temperature and preserve structural endpoints."),
    "encounter": ("fishing", "const rates = gears.map", "/ cap;", "Integrate gear catchability and angler-hours per kilometre with available fish."),
    "lethal": ("fishing", "const perGear = gears.map", "const h = hk + hd + bg", "Separate retained fish and deaths following a release."),
    "fates": ("fishing", "const survive = random", "result.backgroundDeaths += exit", "Draw survivors and exclusive causes of death."),
    "catch-mean": ("fishing", "const meanTime =", "result.expectedLandings +=", "Integrate expected landings over live fish time."),
    "catch-events": ("fishing", "let time = survive", "const events = retained", "Simulate repeated harmless landings and count the final lethal event."),
    "distinct-landings": ("fishing", "result.expectedDistinct += n", "result.expectedDistinct += n", "Compute the number of distinct fish expected to be landed in one window."),
    "spawn": ("projection", "const spawning = annualRng(20", "const spawners = males > 0", "Draw participants among survivors and require a male in the spawning population."),
    "spawner-mean": ("tests/biology", "two-fish spawner mean agrees", "total / 2500", "Compare the simulated spawner mean with the two-fish analytic probability."),
    "recruit": ("projection", "const recruitmentP = eggSurvival", "const recruits = annualRng(22)", "Draw living recruits from the realized egg count and its density-dependent survival."),
    "access-pressure": ("fishing", "function accessAllocation", "lowIntensity: 1 - concentration", "Redistribute fishing pressure between high-use and lower-use footprint classes."),
    "access-fidelity": ("projection", "const leaveHigh =", "mixed[width + c]", "Carry access-use class membership across the annual transition."),
    "ricker": ("projection", "if (shape === 'ricker')", "if (shape === 'ricker')", "Calculate Ricker egg survival at the realized brood density."),
    "realized-fecundity": ("projection", "const overlapHours =", "const depositionLoss =", "Draw exposed females, sum their seasonal contributions, and draw fertilized eggs."),
    "redd-survival": ("projection", "export function reddSurvivalProbability", "strength * (goodEggWeight / totalEggWeight)", "Mix independent maternal outcomes by egg contribution at the specified within-redd correlation."),
    "donor-supply": ("projection", "const supply = schedule.sourceArrivalFraction", ": f.incoming;", "Condition actual entrants on the shared outside candidates, management footprint and source disturbance."),
    "entry": ("projection", "const entry = annualRng(23)", "const local = grouped ? allocateAccess", "Allocate recruits to their entry classes and reaches."),
    "growth": ("projection", "const departing = annualRng(30", "next[c - cell + 2 * k + x]", "Draw departure and growth among surviving fish."),
    "census": ("projection", "const pulse = ageModel", "const endCells = collapse(state, cells)", "Apply environmental losses and permitted immigration, then carry the state into the next year."),
    "step-mean": ("tests/reference", "let prob = Math.exp(-muEgg)", "Math.abs(total / reps - expected)", "Compare a simulation with the independently enumerated one-step expectation."),
    "age": ("projection", "const dest = Math.min(Math.floor((c % width)", "2 * dest + x] += n - departing", "Advance surviving residents in age and retain the terminal plus group."),
    "saturated": ("fishing", "const available = live.reduce", "/ cap;", "Use the susceptible population density to limit catchability."),
    "growth-density": ("projection", "function adjustedGrowth", "return weights.map", "Adjust and renormalize growth among supported length classes."),
    "survival-density": ("projection", "export function juvenileHazard", "return finite(base * Math.exp(slope", "Apply juvenile density feedback to the pre-spawning background hazard."),
    "reach-exchange": ("reaches", "const before = segment(state", "result.survivors = segment(after", "Move residents between reaches and apply exchange between fishing periods."),
    "resident-outcomes": ("run", "function residentFishery", "deathsPer100Releases,", "Calculate catchable density, relative abundance and pooled catch rates."),
    "observation": ("projection", "if (survey?.visits[t])", "observedByCategory = categories", "Apply sampling coverage, detection and observed categories on a visited date."),
    "contrast": ("run", "diffs[0] += Number(crossed", "diffs[3] += b.large - a.large", "Form paired, signed differences for the same population and input history."),
}
EXTRA_SITES = {
    "thermal-release": ("seasons", "const atCapture = thermalReleaseRisk", ": atCapture;", "Combine capture temperature and subsequent warming."),
    "redd-survival": ("projection", "const broodSurvival =", "const recruits = annualRng(22)", "Draw redd effects and surviving recruits."),
    "growth-density": ("projection", "const postDensity = older", ": smallDensity(post.survivors)", "Measure density of the specified competing fish after the fishery."),
    "resident-outcomes": ("run", "const initiallyEmpty = initialState", "if (absent && !initiallyEmpty) losses[arm]++", "First local loss"),
    "recruit": ("projection", "export function eggSurvival", "alpha / (1 +", "Egg-to-autumn survival"),
    "age": ("projection", "function lengthsFromAge", "out[a * cells + 2 * i + x] = v", "Conditional length at age"),
    "realized-fecundity": ("seasons", "const spawnSummer = daypartHours", "result.spawnByReach[input.reach", "Fishing hours during spawning"),
}


def unique_span(lines, first, last):
    def locate(fragment):
        matches = [i for i, line in enumerate(lines, 1) if fragment in line]
        if len(matches) != 1:
            raise ValueError(f"Expected a unique source landmark {fragment!r}, found {len(matches)}")
        return matches[0]

    start, end = locate(first), locate(last)
    if end < start:
        raise ValueError(f"Out-of-order source landmarks {first!r}, {last!r}")
    return [start, end]


def expressions(ast):
    if isinstance(ast, dict):
        if ast.get("t") == "Math" and ast["c"][0]["t"] == "DisplayMath":
            yield ast["c"][1]
        else:
            yield from expressions(list(ast.values()))
    elif isinstance(ast, list):
        for child in ast:
            yield from expressions(child)


def refresh(manifest, revision, pandoc):
    revision = subprocess.check_output(["git", "rev-parse", "--verify", revision + "^{commit}"], cwd=ROOT, text=True).strip()

    def committed(name):
        return subprocess.check_output(["git", "show", revision + ":" + name], cwd=ROOT).replace(b"\r\n", b"\n")

    law = next(d for d in manifest["documents"] if d["id"] == "projection-law")
    data = committed(law["path"])
    tex_lines = data.decode().splitlines()
    ast = json.loads(subprocess.check_output([pandoc, "-f", "latex", "-t", "json"], input=data))
    equations = {re.search(r"\\label\{eq:([^}]+)\}", tex)[1]: tex for tex in expressions(ast)}
    if equations.keys() != SITES.keys():
        raise ValueError(f"Equation/source review differs for {SITES.keys() ^ equations.keys()}")

    def link(key, site):
        module, first, last, note = site
        is_test = module.startswith("tests/")
        path = "simulator/" + (module + ".test.ts" if is_test else "src/" + module + ".ts")
        lines = committed(path).splitlines(keepends=True)
        start, end = unique_span([line.decode() for line in lines], first, last)
        marker = unique_span(tex_lines, r"\label{eq:" + key + "}", r"\label{eq:" + key + "}")[0] - 1
        low = next(i for i in range(marker, -1, -1) if re.search(r"\\begin\{(?:equation|align|gather)\*?\}", tex_lines[i]))
        high = next(i for i in range(marker, len(tex_lines)) if re.search(r"\\end\{(?:equation|align|gather)\*?\}", tex_lines[i]))
        return {"kind": "validation" if is_test else "implementation", "path": path, "lines": [start, end],
                "excerpt_sha256": hashlib.sha256(b"".join(lines[start-1:end])).hexdigest(),
                "tex_sha256": hashlib.sha256(equations[key].encode()).hexdigest(),
                "source_lines": [low + 1, high + 1], "note": note}

    law["equation_links"] = {"eq:" + k: link(k, site) for k, site in SITES.items()}
    law["additional_equation_links"] = {"eq:" + k: link(k, site) for k, site in EXTRA_SITES.items()}
    manifest.update(revision=revision, source_revision=revision)
    for view in manifest["views"]:
        view["revision"] = revision
    return manifest


# These operands have the same meaning throughout their prose section. Short
# letters with competing meanings (e.g. u for adherence or a time fraction)
# keep the narrower binding on the displayed equation.
INLINE_FORMS = {
    "daypart-catch": ("sec:fishing", {r"h_{j}", r"k_{j}", r"d_{j}"}),
    "redd-survival": ("sec:spawn", {r"n_{j}", r"w_{j}", r"\rho"}),
    "donor-supply": ("sec:transition", {r"s_{c}", r"\gamma_{k x}^{D}"}),
    "season-effort": ("sec:fishing", {r"h_{a}", r"h_{m}", r"I_{A}"}),
    "thermal-release": ("sec:fishing", {r"d_{0}", r"T_{0}", r"\beta_{T}", r"T_{w}"}),
    "realized-fecundity": ("sec:spawn", {r"a_{D}", r"H_{r}", r"X_{i r}", r"\delta", r"B_{e}", r"f_{i}"}),
    "resident-outcomes": ("sec:outputs", {r"N_{t}", r"C_{t}", r"K_{t}", r"A_{t}", r"H_{t}", r"P_{T}", r"F_{t}"}),
}


def term_catalog(manifest):
    catalog = json.loads((HERE / "definitions.json").read_text(encoding="utf8"))
    terms_page = next(d for d in manifest["documents"] if d["id"] == "equation-terms")
    inline_meanings = catalog.pop("inline_terms_by_scope")
    records = {("source/" + e["label"]): e for e in catalog["entries"]}
    seen = set()
    key = None
    for line in (ROOT / terms_page["path"]).read_text(encoding="utf8").splitlines():
        heading = re.fullmatch(r"## .+ \{#terms-([a-z0-9-]+)\}", line)
        if heading:
            key = heading[1]
            seen.add(key)
            index = 0
        elif line.endswith("{#context-quantities}"):
            key = "prose"
            index = 0
        elif line.startswith("- "):
            match = re.fullmatch(r"- (.+?) — \*\*(.+?)\.\*\* (.+)", line)
            if not match or key is None:
                raise ValueError(f"Expected a symbol, label and source wording in {line!r}")
            forms = re.findall(r"\$([^$]+)\$", match[1])
            if not forms:
                raise ValueError(f"Missing symbol forms in {line!r}")
            index += 1
            section_id = "context-quantities" if key == "prose" else "terms-" + key
            bindings = []
            if key != "prose":
                scope = {"document": "projection-law", "equation": "eq:" + key}
                bindings = [{"tex": tex, "scope": scope} for tex in forms]
            if key in INLINE_FORMS:
                section, shared_forms = INLINE_FORMS[key]
                bindings.extend({"tex": tex, "scope": {"document": "projection-law", "section": section}}
                                for tex in forms if tex in shared_forms)
            entry = {
                "id": f"notation-{key}-{index}", "label": match[2], "kind": "quantity",
                "source": {"document": "equation-terms", "revision": manifest["source_revision"],
                           "section": section_id, "quote": match[3]}, "bindings": bindings,
            }
            catalog["entries"].append(entry)
            records[key + "/" + match[2]] = entry
    if seen != SITES.keys():
        raise ValueError("Every displayed equation needs a source-owned notation section")
    for scope_id, forms in inline_meanings.items():
        selector = "equation" if scope_id.startswith("math-") else "section"
        for tex, reference in forms.items():
            records[reference]["bindings"].append({
                "tex": tex, "scope": {"document": "projection-law", selector: scope_id}
            })
    return catalog
