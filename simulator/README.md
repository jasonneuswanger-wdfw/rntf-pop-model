# Resident Trout Population Simulator

The simulator projects the residents of a stream reach or an entire isolated population under two fishing policies. It pairs the starting fish, biological assumptions and environmental conditions across policies. You supply fishing effort, timing, gear, legal sizes and retention behavior for each policy. The opening example follows 144 fish in a connected 2.4 km reach. The example rates of immigration and live emigration are adjustable assumptions.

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

1. Open **Projection**. The connected-reach example compares catch and release in the standard Washington stream season with catch and release year-round. Read the ten-year probability of a first empty autumn, the chance the reach ends empty and the chance residents return after absence. In **Resident movement**, adjust whole-reach arrivals per year and annual live departure by fork length. The **Isolated population** example gives local extinction risk when outside exchange is zero. Change the horizon to any whole number from one through 100.
2. Under **Fishing policies**, give the alternative the same season as the reference and run the projection. If all other settings match, the paired difference is zero. Choose **Closed to fishing** to see the effect of removing angling.
3. Open **All inputs** to change fishing hours, warm-water advice or seasonal egg deposition. The egg-deposition control starts at zero loss. Increasing it allows disturbed spawning females to deposit fewer eggs even when they survive. The graphs and numbered references describe the measurements behind these inputs.
4. Open **Detailed trajectories and annual tables** and choose **Annual table** or **Size structure** to inspect outcomes by year. Catchable abundance uses the selected fork-length threshold and denominator. Landings per hour uses hours actually fished. The annual distribution band, where shown, covers the 10th through 90th percentiles of trajectories. The 95% Monte Carlo intervals on risk estimates measure numerical uncertainty at the chosen run size.
5. In **Sensitivity**, select an input or structure and run a sweep. Each row retains its absolute policy outcomes and paired contrast. Use the detailed inputs or **Edit JSON** for annual effort schedules, age-specific parameters, reach movement or optional survey detection.

To compare a creel survey with a fishing window, open **Detailed trajectories and annual tables** and choose **Catch by gear and size**. Select the year and the pre- or post-spawn window. Expected landings include repeat catches. **Draw landing events** in Run settings also gives mean realized landings, fish retained and deaths after release for each gear and fork-length band.

The Projection page opens with the population and two named scenarios used for the displayed run. Starting residents include every fork-length class. The recruitment ceiling describes the maximum mean new cohort per habitat kilometre, not an upper bound on all living residents. Peak projected density is the largest annual autumn mean in the displayed simulation. Separate year-by-year graphs show abundance, catchable density, catch rate and fishing-attributable deaths after release. Catch rate divides expected landing events, including repeats, by realized angler-hours pooled over the same trajectories and year. It is undefined at zero hours. Release deaths count fish across the modeled population over each year. The catchable density plot includes the matched unfished or supplied density when available.

In **Sensitivity**, select a quantity to vary and an outcome to inspect. Changing the outcome reuses the saved trajectories’ summaries. First local loss uses trajectories that start occupied. Low-spawner risk counts a crossing of the selected spring threshold anywhere in the horizon. Catch rates and catchable density use the final projection year. Probability differences use percentage points. Other differences retain the outcome units. The interval on a risk contrast describes Monte Carlo error at the saved number of independent input draws.

**Fishing pressure** shows each gear's would-be hours and the hours actually fished in the selected year and input set. Open this view to compare uniform pressure with a higher-use and a lower-use part of the same fishing footprint. At fixed effort, changing concentration shifts hours between the two. Annual fidelity controls whether a sheltered fish stays sheltered. The curves and tables use fished kilometres. The population and catchable-fish densities use resident habitat kilometres.

**Biology** shows where crowding acts in the annual cycle. Switch between Beverton–Holt and Ricker to compare a plateau with a high-density decline in recruits from eggs. Move the inspection slider to read both curves at the same egg density. In the length-stage model you can also move feedback to juvenile growth or juvenile survival. The redd correlation slider changes how often eggs of the same female survive or fail together. For length stages with recruitment feedback, switch on older-fish growth competition and set the affected bands, competitors and their weights. Its slope starts at zero. Run the projection to see the effects on later generations.

For warm-water advice, set each gear's warm morning and afternoon catchability relative to its cool-hour rate. Set the recovery temperature and warming slope to test whether a morning release also experiences a warmer recovery period. In an open annual reach, **Resident movement** lets each rule reach the supplying waters and lets the annual disturbance affect prospective immigrants. Compare otherwise identical runs when isolating each effect.

**Starting examples.** The open tributary receives immigrants and can be recolonized. The low-effort, high-density example lets you compare proportional with catch-limited fishing. The no-angling example switches off effort in the alternative. The fished reach and refuge example starts with fish in two connected reaches and moves survivors within each fishing window. It treats them as one spawning population. The annual-age comparison uses an initial age-by-length-by-sex counts and a terminal plus group. It uses recruitment compensation and one population-wide fishing area.

## Save a comparison

**Save scenario** downloads editable inputs. **Save result** includes those inputs, both policies, their numerical results, the random seed, completed blocks, a sample of paired trajectories and the engine, specification and evidence identities. **Save sweep** stores results for every saved design point. **Open file** reads all three formats. Opening a result displays the saved numbers immediately. Use **Run details and assumptions** beneath the plot to inspect the version and evidence behind them.

You can cancel an ongoing run and save the last complete block. **Resume saved run** replays those blocks to reconstruct the exact outcome quantiles and continues the same sequence. Resuming checks the engine and inputs. The browser and Node use the same random streams. Compare integer outcomes directly and allow for roundoff in floating-point catch expectations across runtimes.

## Run the same comparison in Node

From this directory, create an example, edit it, and run the commands below. Each command writes a new output file. The browser can open each output. Use `--overwrite` to replace an existing output deliberately.

```sh
npm run simulate -- example --out resident-reach.json
npm run simulate -- run resident-reach.json --out result.json
npm run simulate -- sweep resident-reach.json --axis effort --levels 0,0.5,1,2 --out effort.json
npm run simulate -- sweep resident-reach.json --axis structure --out age-and-length.json
npm run simulate -- run resident-reach.json --resume partial.json --out resumed.json
```

The axes are `effort`, `release`, `deposition`, `adherence`, `compensation`, `exposure`, `structure`. Effort and release mortality take multipliers. Seasonal deposition loss and advisory adherence take fractions between zero and one. For a fresh run, `run.outer` gives the number of independent draws and `run.inner` the number of paired trajectories per draw. To extend a saved run in Node, increase only `run.outer` in the scenario. Use the result file from the original run with `--resume`. Run `npm test` for the numerical reference cases and file and command checks.

To check a changed interface against the Node engine, serve the current build, then run `python tests/browser_smoke.py` from this directory using a Python environment with Playwright and Chromium. Use `--browser PATH` for an installed Microsoft Edge executable and `--url ADDRESS` for a different local port. This check compares saved fields, edits policy sliders and reopens a result without recomputing it. For a build containing the scientific reader, add `--reader` to exercise hover, keyboard and touch on the mathematical notation and check the immutable code links.

See [Deferred model expansions](../design/deferred-expansions.md) for movement among successive stream segments and questions about donor populations and life histories.

## Using field evidence

Fork lengths are in millimetres. Count arrays run from the smallest length band to the largest, female then male at each band. Calendar scenarios supply would-be angler-hours per window and the footprint is kilometres actually fished. Each supplied annual schedule replaces the gear's constant hours. A background hazard covers its specified window. A population-wide survey count also depends on coverage, detection and size classification. An unvisited year has no survey observation.

The example parameters and numerical precision tell you what follows from the assumptions. To assess a real population, supply measured or explicitly assumed inputs and reserve independent field observations for testing. The field evidence pages identify useful starting values, their study boundaries, and the remaining gaps in encounters per fish, release mortality, spawning participation, recruitment and density-dependent growth or survival. [Parameter evidence](../design/parameter-evidence.md) · [Biological intent](../design/biological-intent.md) · [Projection law](../design/projection-specification.tex) · [Implementation and laptop benchmark](../design/implementation-guidelines.md)

Cutthroat trout illustration by Timothy Knepp, U.S. Fish and Wildlife Service, public domain. [Original illustration](https://www.fws.gov/media/trout-cutthroat)
