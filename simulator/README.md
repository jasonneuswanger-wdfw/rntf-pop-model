# Explore a resident trout population

The explorer projects one resident population under two fishing policies. It pairs the starting fish, biological assumptions and environmental conditions across policies. You supply fishing effort, timing, gear, legal sizes and retention behavior for each policy. The opening headwater example uses artificial values throughout. It illustrates a management comparison in a 2.4 km stream.

## Open the explorer

On a computer with a built copy, run `python open_explorer.py` from this directory. This opens the explorer in your browser. Keep the serving window open while you work. The address is on your own computer. [Open the local explorer](http://127.0.0.1:8771/)

For a fresh checkout, use Node.js 22.12 or newer. Run these commands from the repository root.

```sh
cd simulator
npm ci
npm run dev
```

Open the local address printed by Vite. It reloads the interface when you edit the source. To make a standalone build, run `npm run build` and serve `dist/` on a local web server. The optional Python launcher above serves that build. To include the scientific reader in an offline build, set `RNTF_READER_DIR` to the generated `reader/` directory before building. Without that folder, the documentation links open the pinned sources on GitHub. [Build the scientific reader](../design/reader/README.md)

## Try a fishing rule

1. Open **Projection**. The first run compares retention above the first length band with releasing fish of all sizes at the same pre- and post-spawn effort. Each risk card gives the fraction of trajectories with fewer than five spawning females at least once in twenty springs. A female counts when she participates and at least one male participates in that spawning unit.
2. Under **Alternative**, set **Legal retention** to **Above first band**, then choose **Run projection**. Both policies now apply the same rule at the same effort. The paired difference is zero. Change the alternative back to **Release all sizes** to restore the legal-size contrast. Edit its angler-hours to ask what happens if anglers also change their effort.
3. Choose a result metric or switch **View** to **Annual table** or **Size structure**. Click either policy name above the figure to hide or show its trace. The shaded band runs from the 10th to the 90th percentile of individual trajectories. The 95% Monte Carlo interval on the cards describes numerical uncertainty in the estimated probability or difference at the specified run size. A difference in percentage points is alternative minus current.
4. Choose **All inputs** to edit participation, fecundity, background mortality, growth, gear or the run size. The **Edit JSON** view includes annual effort schedules, conditional arrival histories, joint initial states, correlated environmental variation, seasonal reach exchange and optional survey detection. Choose **Run projection** to compute with the current inputs.
5. In **Sensitivity**, choose a quantity and select **Run sweep**. Compare supplied levels of angler-hours or release mortality, the three locations of density compensation, two fishing-exposure laws, or length stages and annual ages. **Inspect** opens the full result from any row. Each row is conditional on its inputs and retains its own absolute risks and paired difference.

To compare a creel survey with a fishing window, choose **Catch by gear and size**. Select the year and the pre- or post-spawn window. Expected landings include repeat catches. **Draw landing events** in Run settings also gives mean realized landings, fish retained and deaths after release for each gear and fork-length band.

**Starting examples.** The open tributary receives immigrants and can be recolonized. The low-effort, high-density example lets you compare proportional with catch-limited fishing. The no-angling example switches off effort in the alternative. The fished reach and refuge example starts with fish in two connected reaches and moves survivors within each fishing window. It treats them as one spawning population. The annual-age comparison uses an initial age-by-length-by-sex census and a terminal plus group. It uses recruitment compensation and one population-wide fishing area.

## Save a comparison

**Save scenario** downloads editable inputs. **Save result** includes those inputs, both policies, their numerical results, the random seed, completed blocks, a sample of paired trajectories and the engine, specification and evidence identities. **Save sweep** stores results for every saved design point. **Open file** reads all three formats. Opening a result displays the saved numbers immediately. Use **Run details and assumptions** beneath the plot to inspect the version and evidence behind them.

You can cancel an ongoing run and save the last complete block. **Resume saved run** replays those blocks to reconstruct the exact outcome quantiles and continues the same sequence. Resuming checks the engine and inputs. The browser and Node use the same random streams. Compare integer outcomes directly and allow for roundoff in floating-point catch expectations across runtimes.

## Run the same comparison in Node

From this directory, create an example, edit it, and run the commands below. Each command writes a new output file. The browser can open each output. Use `--overwrite` to replace an existing output deliberately.

```sh
npm run simulate -- example --out headwater.json
npm run simulate -- run headwater.json --out result.json
npm run simulate -- sweep headwater.json --axis effort --levels 0,0.5,1,2 --out effort.json
npm run simulate -- sweep headwater.json --axis structure --out age-and-length.json
npm run simulate -- run headwater.json --resume partial.json --out resumed.json
```

The axes are `effort`, `release`, `compensation`, `exposure` and `structure`. Only the first two take numeric multipliers. For a fresh run, `run.outer` gives the number of independent draws and `run.inner` the number of paired trajectories per draw. To extend a saved run in Node, increase only `run.outer` in the scenario. Use the result file from the original run with `--resume`. Run `npm test` for the numerical reference cases and file and command checks.

To check a changed interface against the Node engine, serve the current build, then run `python tests/browser_smoke.py` from this directory using a Python environment with Playwright and Chromium. Use `--browser PATH` for an installed Microsoft Edge executable and `--url ADDRESS` for a different local port. This check compares the saved fields, changes one rule, and reopens a saved result without recomputing it.

## Using field evidence

Fork lengths are in millimetres. Count arrays run from the smallest length band to the largest, female then male at each band. Gear effort is angler-hours per window and the footprint is kilometres actually fished. Each supplied annual schedule replaces the gear's constant hours. A background hazard covers its specified window. A population-wide survey count also depends on coverage, detection and size classification. An unvisited year has no survey observation.

The example parameters and numerical precision tell you what follows from the assumptions. To assess a real population, supply measured or explicitly assumed inputs and reserve independent field observations for testing. The field evidence pages identify useful starting values, their study boundaries, and the remaining gaps in encounters per fish, release mortality, spawning participation, recruitment and density-dependent growth or survival. [Parameter evidence](../design/parameter-evidence.md) · [Biological intent](../design/biological-intent.md) · [Projection law](../design/projection-specification.tex) · [Implementation and laptop benchmark](../design/implementation-guidelines.md)

Cutthroat trout illustration by Timothy Knepp, U.S. Fish and Wildlife Service, public domain. [Original illustration](https://www.fws.gov/media/trout-cutthroat)
