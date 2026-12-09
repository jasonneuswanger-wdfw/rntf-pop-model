# Literature discovery log

Use this log to retrace how a source entered the project, what was actually inspected, and which lead to follow next. Record quantities and page-level evidence in [observations.tsv](observations.tsv). A paper can have several discovery routes, a later correction, and several observations.

## Appending an event

Append one entry per executed search, citation pass, collection inspection, or consequential correction. Use the next unused `DISC-###` as the heading. Preserve earlier entries and cite their IDs when adding a route, revising a decision, or reporting a correction. Keep future searches under “Next” until someone runs them.

```markdown
### DISC-###

- Date, question, route — Give YYYY-MM-DD, the question ID(s), and the service, collection, archive, or LLM-assisted lead.
- Search — Verbatim query and filters, or seed identifier plus backward/forward direction. For an LLM suggestion, distinguish the suggestion from any subsequent lookup.
- Screened — Scope actually reviewed (e.g., first 40 of 123 titles, references in §3, two full texts), stopping point, and access limitations.
- Outcome — Give a work ID, DOI/report number or persistent link for each retained lead, with the screening decision and reason. Record duplicates/earlier discovery IDs, corrections, and searches with no usable result.
- Next — Specific unresolved evidence, citation to chase, or Zotero reconciliation. Link resulting observation IDs when available.
```

When Zotero is available, record the verified group ID, full collection path, item key and memberships. Until then, identify the work by citation and persistent identifier and mark group filing pending. A second route can strengthen provenance without adding a second work or a second independent study.

## Retrospective planning entries

Entered for the December 9, 2026 kickoff, these entries summarize the preceding planning discussions. Topics prompted LLM-assisted searches, and selected citations were subsequently checked against primary papers, agency pages or model documentation. The entries distinguish those checks from suggestions and inherited bibliography records. Individual search dates, original discovery routes, query strings and screening counts are unrecorded unless given. Earlier leads have no inferred individual discovery dates. Systematic search coverage and Zotero group reconciliation remain open.

### DISC-001

**Multi-population projections and transfer to unobserved streams.** The feasibility discussion led to targeted lookups on Lahontan cutthroat trout. Wenger et al. (2017), Leasure et al. (2019), and Neville et al. (2020) form a related multi-population viability modeling lineage. The application is a seed for reconstructing the information available at monitored sites and the assumptions carrying predictions into unmonitored ones. Trace shared data and model ancestry before extracting evidence across papers. The status of predictive checks for density, age structure and extirpation must be assessed separately. [Neville et al., agency full text](https://www.fs.usda.gov/rm/pubs_journals/2020/rmrs_2020_neville_h001.pdf)

### DISC-002

**Cutthroat projection matrix and published correction.** Peterson et al. entered the project discussion as an LLM recommendation. A subsequent targeted lookup checked the title and DOI. The original discovery route behind the recommendation is unknown. Peterson, Fausch, Watmough & Cunjak (2008), *When Eradication Is Not an Option*, presents a cutthroat/brook trout projection model for evaluating suppression. Its 2021 erratum corrects the survival-function denominator on p. 1853. Link both works and use the correction when reconstructing the projection. Peterson et al.'s 2008 barrier decision paper is a separate publication. Follow the matrix paper’s references to distinguish measured vital rates from chosen model coefficients. [Matrix paper](https://doi.org/10.1577/M07-174.1) · [Erratum](https://doi.org/10.1002/nafm.10680) · [Barrier paper](https://doi.org/10.1139/F07-184)

### DISC-003

**Pattern-oriented modeling and empirical tests in trout.** The discussion led from Grimm and Railsback’s framework to the Gallagher et al. synthesis, then to trout model evaluations and release documentation. The 2002 cutthroat simulation was compared with several field patterns. Its age-specific interannual abundance variability disagreed with the field study. The current inSTREAM 7.4 manual, §3.2, identifies which historical tests used earlier model versions. Harvey et al. (2014) was also retained for follow-up. Extract the underlying field observations and identify which were used to construct or select the model. [Grimm & Railsback](https://doi.org/10.1098/rstb.2011.0180) · [Gallagher et al.](https://doi.org/10.1111/brv.12729) · [Railsback et al.](https://doi.org/10.1111/j.1939-7445.2002.tb00081.x) · [Harvey et al.](https://doi.org/10.1080/02755947.2013.860062) · [inSTREAM releases and manual](https://www.humboldt.edu/ecological-modeling/instream-and-insalmo/instream-7-and-insalmo-7)

### DISC-004

**Testing model structure and parameter combinations with sparse observations.** Targeted checks located Fordham et al.’s population-level `poems` implementation and Botterill-James et al.’s fallow-deer application. In the latter, observed abundance and distribution selected the final ensemble. Record that role if using the paper to design an independent test. An exact web query from the same methods pass was `"Parameter estimation for functional–structural plant models" 22 parameter sets validation seven patterns author Annals Botany 2020`. Wang et al.’s plant study retained 22 of 10,000 parameter sets after seven filters and evaluated additional patterns. These works were retained as methods precedents. [Fordham et al.](https://doi.org/10.1111/2041-210X.13720) · [Botterill-James et al.](https://doi.org/10.1111/1365-2664.14546) · [Wang et al.](https://doi.org/10.1093/aob/mcaa016)

### DISC-005

**Fishing exposure, capture and response to regulations.** A targeted web query was `inSTREAM trout angling size limit reversal harvest model resident trout field data density dependent compensation Railsback angling mode hook inSTREAM angler hours fishing mortality example`. The inSTREAM-Gen paper by Ayllón et al. (2018) describes how fishing effort, size-dependent capture, repeat capture and release mortality were connected in the model. The authors selected the hooking mortality assumption for the gear used in their modeled fishery. For empirical leads, planning identified Schill et al. (1986) on catch-and-release mortality in the Yellowstone River and Johnson & Bjornn (1978), an Idaho agency report on fishing regulations. Check gear, exposure, observation period, units and study design in the originals before assigning rates. A separate discovery route for the Ayllón citation is recorded in DISC-007. [Ayllón et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC6202708/) · [Johnson & Bjornn report](https://idahodocs.contentdm.oclc.org/digital/api/collection/p16293coll7/id/234540/download) · [Schill et al.](https://academic.oup.com/najfm/article-abstract/6/2/226/7882000)

### DISC-006

**Sensitivity analysis, calibration and uncertainty.** Malchow & Hartig (2026), *Calibration, Sensitivity and Uncertainty Analysis of Complex Ecological Models—A Review*, surfaced during planning and its bibliographic identity was checked. Retain it as a route to original methods for comparing structural assumptions, propagating uncertainty, and determining which quantities influence the management contrast. The first discovery route and search string are unavailable. [Malchow & Hartig](https://doi.org/10.1111/ele.70375)

### DISC-007

**Separate source of leads from the 1984 Washington trout strategy companion.** At handoff, the supplied companion bibliography and scope note were inspected locally. The bibliography contains 59 source records assembled to annotate the historical strategy. The strategy, the companion’s bibliography, and the primary works it cites have distinct provenance. The bibliography lists Downs, White & Shepard (1997) on age at maturity, fecundity, sex ratio and longevity in isolated Montana headwater cutthroat (`downs-1997`), Ayllón et al. (`ayllon-2018`, also DISC-005), and Gresswell & Hendricks (2007) on coastal cutthroat movement in an isolated stream network (`gresswell-hendricks-2007`). These are companion record IDs. Check each original and reconcile its Zotero group item and subject memberships before extraction. [Downs et al.](https://research.fs.usda.gov/treesearch/48760) · [Gresswell & Hendricks](https://doi.org/10.1577/T05-196.1)

### DISC-008

**Verification routes recovered from the planning searches.** These are examples of executed web queries from the discussion. The original route to a work can predate these lookups. No screening counts were recorded.

| Earlier event | Query as executed | Outcome |
| --- | --- | --- |
| DISC-002 | `Peterson Fausch Watmough Cunjak erratum 2021 10.1002/nafm.10680 corrected equation brook trout cutthroat PDF` | Located the published correction to the survival equation. |
| DISC-006 | `Malchow Hartig 2026 Calibration Sensitivity and Uncertainty Analysis of Complex Ecological Models open DOI 10.1111/ele.70375 forward analysis pdf` | Confirmed the open-access review, authors, DOI and relevant sections. |
| DISC-007 | `Downs White Shepard 1997 age at sexual maturity sex ratio fecundity longevity isolated headwater westslope cutthroat trout Montana length  population headwater populations 19` | The agency abstract distinguishes 19 populations surveyed from the 31 fish in two streams used for fecundity. Capture the relevant study-specific denominators at extraction. |

**Next at handoff.** Verify the WDFW Resident Trout group and its Population Model collection, deduplicate the seeds against the whole group, and record verified item keys. Prioritize isolated-headwater breeder demography and empirical effort-to-capture-to-mortality evidence. Washington coverage of both measurements in the same resident population remains an open search question.
