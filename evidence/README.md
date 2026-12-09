# Evidence, provenance and Zotero

The review should establish defensible ranges, observations a projection should reproduce, and documented mechanisms worth evaluating. Search adaptively. The discovery history records what was actually done. Short entries are enough to reconstruct where a work came from and why it entered the review.

## File a work once, in all applicable collections

Use the Zotero **group library `WDFW Resident Trout`**. Inspect its live collection tree and existing records before creating collections or importing items. Use the existing top-level `Population Model` collection if present, otherwise create it there. Use the following subject collections beneath it. A work may belong directly to the parent or to several children.

| Within Population Model | Scope |
| --- | --- |
| Life history and vital rates | Survival, age, growth, maturation, reproduction, longevity, length at age |
| Recruitment and density dependence | Spawner–recruit relationships, compensation through growth or survival, habitat capacity and bottlenecks |
| Stream environment and disturbance | Stream types, habitat amount, hydrology, temperature, across-year and among-stream variability |
| Movement and population connectivity | Resident movements, population boundaries, barriers, rescue, recolonization, external fish contributions |
| Fishing exposure and fish responses | Effort, access, gear and selectivity, recapture, harvest, release, lethal and sublethal effects |
| Population patterns and field methods | Density, age and size series, regulation histories, disturbance responses, detectability, aging and population denominators |
| Projection models and inference methods | Projection precedents, pattern-oriented modeling, prior elicitation, uncertainty and sensitivity methods |

For **every relevant work found**, check for an existing group item by DOI or other identifier, then title/authors/year or report series. Add the same group item to `Population Model` or its applicable children **and to every other relevant existing collection anywhere in this group library**. Review existing placements and preserve memberships. Use collection membership for cross-filing. Verify memberships after writing, including for papers that were in the group before this project. Record the actual group item key in the evidence records when available. Use authorized tools on the local machine. Log a discoverable work even if import, full-text access or extraction is pending. Save the bibliographic route and source locator. PDF download URLs are optional.

## Keep the discovery trail

Append actual search actions to [discovery.md](discovery.md), including repeated discovery through independent routes. Use short summaries for exploratory searching. Record actual query and database, LLM recommendation context, citation direction and seed, librarian or colleague lead, existing bibliography, ResearchRabbit seed, or other route as appropriate. Identify outputs via a DOI, report ID, group item key or unambiguous citation. Correct a past entry with a new linked entry. Earlier planning entries have retrospective precision only. A search result, checked full text, filed Zotero item and extracted estimate are different milestones.

## Record findings and their interpretation

Use tab-separated UTF-8 text with one record per line. Keep stable IDs and put related IDs in a single field separated by a vertical bar. Use `unknown`, `not reported` or `pending` to distinguish missing information from zero. Link each source observation or pattern back to a search event, and each synthesis back to its contributing observations. Narrative memos may live alongside these tables when a relationship cannot be usefully compressed.

| File | Unit and field conventions |
| --- | --- |
| [Model questions](../coordination/questions.tsv) | One stable ID per model-facing question. The context specifies a candidate estimand or pattern, its scale, and the decision it could inform. The model thread owns the index. |
| [Observations](observations.tsv) | One extracted claim, estimate, pattern or mechanism in a specified study context per row. Use `OBS-...` IDs. `work_ref` is DOI, report ID or citation. `study_population` identifies shared sites, cohorts, or data. `source_locator` is a page, table, figure, appendix or section. `reported_result` preserves the source claim or value. Keep original units, denominator, sample design and kind of uncertainty explicit. `evidence_use` records intended use, e.g., candidate mechanism, parameter input, calibration or independent check. An unassigned use can be marked pending. |
| [Synthesis](synthesis.tsv) | One context-specific interpretation per question, which may have several strata or competing forms. Use `SYN-...` IDs. Specify units and conditions for every numeric range, the meaning of its endpoints, source OBS IDs, borrowing rationale, unresolved disagreement and implications. Record `insufficient for a range` when appropriate. A qualitative pattern or mechanistic alternative is a legitimate synthesis. |

For each observation assess transfer for **this quantity** using target versus source taxon or life history, habitat, climate/hydrology, gear or fishery, and measurement scale as relevant. Distinguish true variability among fish, sites or years from sampling uncertainty, observation error, and a researcher's chosen projection assumption. Label apparent survival, effort denominators, density units, lengths, census interval and transformations. Record numeric conversions and their assumptions explicitly. Identify overlap among papers, reused estimates, and outputs derived from one another. Preserve enough detail to decide later which observations can independently challenge a model.

For a synthesis, explain which measured values anchor it and what extends beyond them. Cases of special interest include well-observed analogous streams, unmeasured covariate combinations, disagreement between taxa, and ceiling or floor effects. A source's observed extrema, confidence limits, among-stream quantiles and an expert's plausible endpoints have different meanings. Leave prior family, statewide weights and distribution tails open until warranted. Keep a dated summary in the [literature handoff](../coordination/literature.md).
