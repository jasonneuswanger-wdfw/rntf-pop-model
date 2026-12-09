# Scientific and implementation brief

The first design should show what can be inferred about resident native trout populations under specified fishing exposure when direct population observations are sparse or absent. The intended use is to identify effects and the conditions under which those effects become plausible. It should support both a scientific batch analysis and a manager exploring a scenario in a browser.

## Population, intervention and outcomes

The focal taxa are resident native rainbow/redband and cutthroat trout in Washington streams. Describe the inference unit, accessible habitat, census timing, and connectivity before attaching a density or extinction probability to it. Resident fish may move among reaches. Consider anadromous fish, introduced trout, or char when they affect resident dynamics or supply transferable evidence. A Washington observation can be a poor match for the life history or fishery in question, and an out-of-state headwater study can be a close one.

Angler response is a **scenario input**. Effort, reach choice, timing, gear, retention, compliance, and effort redistribution can vary across scenarios and carry uncertainty. The population model projects conditional effects on fish. Evidence from regulation changes can supply input ranges or test a response under documented effort.

Compare fishing scenarios to a defined baseline across hypothetical populations or stream settings. Candidate endpoints include density and age/size structure, abundance of large fish and mature spawners, recruitment, and first passage below a specified abundance threshold. Distinguish true local extinction from quasi-extinction and temporary reach vacancy. Where useful, calculate angler-facing outcomes such as catch or catchable size structure. State the horizon, denominator, threshold and weighting explicitly. The low-effort, high-density creek is a stress test of the fishing mechanism. Its expected outcome must remain free to emerge.

## Biological structure and uncertainty

Start with a compact age- or stage-structured projection and consider size where it changes growth, maturity, fecundity, or angling vulnerability. Describe timing and competing transitions at a census interval. Preserve the ability to project integer counts at low abundance. Efficient grouped draws can represent demographic stochasticity without following every individual. Compare alternate mechanisms of compensation, exposure and connectivity where they could change a management contrast.

Distinguish uncertainty about a persistent population trait from true differences among populations, temporal environmental variation, demographic variation, and observation error. Consider cross-stage covariance, spatial synchrony, disturbance, autocorrelation, and the distinction between density and the number of fish at risk. Use stream types and covariates to condition relevant processes. A groundwater-fed eastern Washington creek and a steep Cascade snowmelt stream can differ in thermal and flow regimes without necessarily differing in release mortality from the same gear. Include residual heterogeneity and uncertainty for extrapolation outside the source streams.

Use Monte Carlo forward projection. Priors and expert knowledge may dominate. MCMC and specific prior families are optional later choices. A design sweep or the subset that passes a plausibility screen supplies an ensemble of compatible outcomes. Probability statements require explicit weighting and conditioning assumptions. Design the first sensitivity analysis around the paired management contrast and alter each biological quantity coherently wherever it enters the projection. Explore plausible ranges first, then use the effect on decisions to prioritize formal elicitation.

## Patterns and literature

Survey documented mechanisms broadly. Record why each is explicit, aggregated, deferred, or tested as a structural alternative. Look for observations that distinguish candidates which agree at baseline. Examples include length-at-age and cohort recovery after density declines, synchrony in recruitment across reaches, or the joint response of size structure, catches, and effort after a regulation change. Reproduce the field sampling scale in simulated comparisons. Record whether a source suggested a structure, informed a parameter, was used to calibrate it, or was available for an independent test. A simulation paper can identify a mechanism even when its input values need to be traced to different primary studies.

## Scientific review and execution

Use plain-language intent, reviewable mathematical specifications, implementation guidelines, and ultimately code and executable checks linked to the relevant specification. Scientific reviewers should be able to judge census timing, assumptions, stochastic dependencies, evidence strength, and implications from the intent and math.

The chosen stack is a static React/Vite interface with Plotly, a framework-independent TypeScript projection engine in a browser Web Worker, and the same engine run by Node.js for batch analysis. R or Python can supply evidence analysis and independent numerical checks. Save and reopen portable, versioned scenario and result files. No shared manager catalog is needed. Benchmark ordinary comparisons and high-replication studies separately before optimizing kernels. The model thread's first assignment is a draft design, not a deployed application.
