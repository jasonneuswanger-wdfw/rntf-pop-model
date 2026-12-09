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


### DISC-009

- Date, question, route — 2026-12-08, Q-02/Q-03/Q-08/Q-09. Whole WDFW Resident Trout Zotero group (6693726).
- Search — Inspected the full collection tree and the contents of top-level Population Model (K9ZGIY7R, initially empty). Searched `Downs`, `Schill`, `Johnson`, `Thurow`, `Peterson`, `Ayll` and `Gresswell`. Matched group records against their DOI and bylines.
- Screened — Read targeted methods and results from the existing PDFs for Downs et al. (1997), Schill et al. (2007) and Schill et al. (2010). Checked identity and abstracts of the existing Gresswell & Hendricks and Ayllón et al. papers.
- Outcome — Confirmed group item keys and memberships by reading the records after filing. Below, subject collection names are paths under Population Model. The other names are existing top-level collections.

| Group item | Population Model subject collections | Other memberships |
| --- | --- | --- |
| [Downs et al. (1997), 63E3GT54](https://research.fs.usda.gov/treesearch/48760) | Life history and vital rates | Minimize Size for Retention, Age and Size Diversity, Life History Diversity |
| [Schill et al. (2010), A4IS7ZU2](https://doi.org/10.1577/M10-021.1) | Life history and vital rates | Minimize Size for Retention, Age and Size Diversity, Life History Diversity |
| [Schill et al. (2007), JXFWVW3F](https://doi.org/10.1577/M06-082.1) | Fishing exposure and fish responses | Abundance, Fishery Type |
| [Gresswell & Hendricks (2007), NN4NGBQF](https://doi.org/10.1577/T05-196.1) | Movement and population connectivity | Distribution, Seasonal Closure, Life History Diversity |
| [Ayllón et al. (2018), 8TZZAKFK](https://doi.org/10.1002/ece3.4270) | Fishing exposure and fish responses, Life history and vital rates, Recruitment and density dependence, Projection models and inference methods | Abundance, Minimize Size for Retention, Age and Size Diversity, Fishery Type, Genetic Diversity |

- Next — OBS-001–003 and OBS-006 use the existing PDFs. Extract movement methods and the angling encounter assumptions from the other two papers.

### DISC-010

- Date, question, route — 2026-12-08, Q-02/Q-05/Q-08/Q-10/Q-13. Web scholarly and grey-literature search.
- Search — `small Washington headwater coastal cutthroat trout density dependent recruitment growth mark recapture Washington stream resident trout adult survival breeder`; `Idaho Johnson Bjornn 1978 evaluation angling regulations cutthroat trout St Joe angler hours population catch rate Idaho PDF`; `resident coastal cutthroat trout stream density dependence recruitment survival growth mark recapture Washington Oregon Kaylor Gresswell density compensation`.
- Screened — Reviewed the Idaho Documents Johnson & Bjornn job completion report abstract and distinguished the 1975 annual report (F-59-R-6); screened the University of Idaho Thurow & Bjornn bulletin listing, the British Columbia survival abstract and the USDA Trout under drought chapter description (10.1007/978-3-031-44389-3_16). The Washington Department of Natural Resources progress excerpt pointed to a field study at the upper edge of fish distribution.
- Outcome — Retained [Johnson & Bjornn (1978), F-59-R-7 and F-59-R-8](https://idahodocs.contentdm.oclc.org/digital/api/collection/p16293coll7/id/234540/download) for a joint regulation, effort and size-structure series. Direct file retrieval returned HTTP 403; abstract and other indexed pages are accessible. See DISC-012 for Thurow and DISC-013 for Sheldon. Trout under drought is a chapter lead for testing density and flow effects on growth.
- Next — Obtain a complete Johnson report and verify the title page, then file it in Fishing exposure and fish responses, Population patterns and field methods, Abundance, Age and Size Diversity, Fishery Type, Minimize Size for Retention and Published Reports. Check support for further memberships against the report.

### DISC-011

- Date, question, route — 2026-12-08, Q-08/Q-09, field study follow-up from DISC-005.
- Search — `Schill Griffith Gresswell 1986 hooking mortality Yellowstone River 3 percent recapture 48 72 hours exploitation angler hours PDF`; `hooking mortality cutthroat trout wild stream 48 h control no mortality Schill 1996 bait Idaho stream 95% confidence mortality cutthroat Meyer`; Crossref bibliographic query with exact article title. Checked group by title and exact DOI.
- Screened — Read the seven printed pages of [Schill et al. (1986)](https://static1.squarespace.com/static/5566297de4b09e02d653ecf2/t/66884ce0c8923809f5d62a12/1720208608618/Schill%2Bet%2Bal.%2B.pdf) and matched the title, authors, volume and pages to Crossref. The publisher abstract page did not load in the browser tool. Identified bait and spinner comparisons through publisher abstracts.
- Outcome — [Schill et al. (1986), MPRNDTPV](https://www.zotero.org/groups/6693726/items/MPRNDTPV) verified in Fishing exposure and fish responses, Population patterns and field methods, Abundance, Fishery Type and Minimize Size for Retention. OBS-004–005 and SYN-002 trace the event denominator, study window and uncertainty. [Schill (1996)](https://academic.oup.com/najfm/article-abstract/16/2/348/7882253) and [DuBois & Dubielzig (2004), 10.1577/M02-171.1](https://doi.org/10.1577/M02-171.1) are leads for contrasting bait and artificial-gear experiments.
- Next — Find the same-window Yellowstone creel effort and extract bait and spinner control results. Pending Zotero reconciliation for both experiments in Fishing exposure and fish responses, Fishery Type and Gear Type, with further placement after source review.

### DISC-012

- Date, question, route — 2026-12-08, Q-05/Q-07/Q-08/Q-10/Q-11. University of Idaho Library Digital Collections, from DISC-010.
- Search — Opened `fwres160` and its Download PDF link; followed the study's own references from the Big Creek creel section to its methods, abundance tables and Figure 17.
- Screened — Checked the cover and archive citation for Bulletin 25. Read creel design and results and the closure study summary. Used the printed page numbers and result tables for extraction.
- Outcome — [Thurow & Bjornn (1978), GTR42T38](https://www.zotero.org/groups/6693726/items/GTR42T38) verified in Fishing exposure and fish responses, Movement and population connectivity, Population patterns and field methods, Abundance, Area Closure, Distribution, Fishery Type, Age and Size Diversity, and Published Reports. The university archive establishes public issuance. OBS-007–008.
- Next — Extract the paired section-by-year size counts, transect coverage and repeat surveys. Compare study overlap with the Johnson & Bjornn reports before treating them as independent evidence.

### DISC-013

- Date, question, route — 2026-12-08, Q-02/Q-04/Q-06/Q-13. British Columbia publisher and thesis archive follow-up plus a Washington agency search.
- Search — `"Season-specific survival rates and densities" coastal cutthroat trout 10.1111/eff.12616 authors thesis pdf`; `coastal cutthroat headwater fish upper extent distribution no relationship density July October 7.1 percent growth Washington DNR trout study author`.
- Screened — Publisher abstract and selected national thesis archive pages for methods, results and the backward reference to Gresswell & Hendricks (DISC-009). Checked the Washington agency's 2018 overall findings executive summary for the related field work. The [Washington report](https://dnr.wa.gov/sites/default/files/2025-06/bc_tfw_typenfindings_20180405.pdf) identifies uppermost fish habitat as the sampling footprint.
- Outcome — [Sheldon & Richardson, 6GGBRUZT](https://doi.org/10.1111/eff.12616) verified in Life history and vital rates, Stream environment and disturbance, Population patterns and field methods, Abundance, Distribution and Age and Size Diversity. OBS-009 uses the article abstract. [Sheldon's thesis](https://www.collectionscanada.ca/obj/thesescanada/vol2/BVAU/TC-BVAU-25573.pdf) documents related field work and may share the same data. Do not count these as independent. The Washington study supplies a local comparator for habitat and growth.
- Next — Extract permanent-emigration handling and uncertainty from the original study. Verify Washington report citation and study component. Pending group filing for the Washington report in Stream environment and disturbance, Population patterns and field methods, Published Reports, Abundance, Distribution and Age and Size Diversity, subject to full-text review.

### DISC-014

- Date, question, route — 2026-12-08, Q-05/Q-07/Q-12. Backward citation from Peterson et al. (2008), DOI 10.1577/M07-174.1 (DISC-002).
- Search — `Peterson Fausch 2008 when eradication not option references cutthroat trout recruitment density dependent 2004 field experiment`; `Peterson Fausch White 2004 population ecology invasion brook trout cutthroat full text DOI 2004`.
- Screened — Read the projection paper's field experiment description and density-dependence subsection, the 2004 publisher abstract, and the [associated thesis landing page](https://hdl.handle.net/10217/242866). The projection explicitly uses the experiment for early-stage survival and sets an age-0 cap as a modeling choice.
- Outcome — [Peterson et al. (2004), 3M9N2824](https://doi.org/10.1890/02-5395) verified in Recruitment and density dependence, Life history and vital rates, Movement and population connectivity, Abundance and Distribution. OBS-010 uses the field study. The thesis, paper and projection lineage require checking for shared sites and years before any independent evaluation.
- Next — File the [projection paper](https://doi.org/10.1577/M07-174.1) and [erratum](https://doi.org/10.1002/nafm.10680) as distinguishable group records and connect them. Extract the corrected survival law and keep chosen limits separate from field estimates.


### DISC-015

- Date, question, route — 2026-12-08, Q-08/Q-09/Q-10. OpenAlex forward citation search.
- Search — Located Schill et al. (2007) by DOI 10.1577/M06-082.1, then queried `filter=cites:W2094874792`, `search=angler exploitation`, `per-page=10`.
- Screened — Five returned titles. White sturgeon, Bear Lake and rainbow tagging physiology address different questions. The Nova Scotia brook trout item had no DOI in OpenAlex. The Pennsylvania catch-and-release evaluation directly matched the regulation question.
- Outcome — Retained [Evaluation of catch-and-release regulations on brook trout in Pennsylvania streams](https://doi.org/10.1080/02755947.2013.848251) as a counterexample candidate. The initial DOI open failed.
- Next — Check group identity, retrieve the publisher or agency copy, assess geographic and life-history transfer, and file the same record in Fishing exposure and fish responses and Population patterns and field methods. Review Abundance, Age and Size Diversity and Fishery Type against the full study.

### DISC-016

- Date, question, route — 2026-12-08, Q-01/Q-08/Q-09/Q-10/Q-11. Indexed Idaho Documents report, follow-up to DISC-010.
- Search — `creel survey angler hours total catch cutthroat trout population estimates St Joe River Johnson Bjornn Kelly Creek 1975 1978`; opened the page-indexed PDF text and searched `HOURS FISHED`, `creel rate` and `Kelly Forks to Moose Creek`.
- Screened — Verified the September 1978 cover, then read creel methods, Tables 14, 17, 45–46 and the comparison in the discussion. The September 1978 report and 1975 F-59-R-6 are separate works from the same research program. Direct file access remains unsuccessful, but the indexed text includes the report's tables.
- Outcome — [Johnson & Bjornn (1978), KR9VXX8K](https://www.zotero.org/groups/6693726/items/KR9VXX8K), filed in Fishing exposure and fish responses and Population patterns and field methods, plus Published Reports, Abundance, Age and Size Diversity, Fishery Type, Minimize Size for Retention and Supplementation. The report assesses changes in stocked rainbow trout and their participation in the fishery. OBS-012 and SYN-006 retain the historical comparison and the competing 1975 effort expansion.
- Next — Reconcile creel dates and extent with independent snorkeling and length samples. Search the sponsoring agency archive for a retrievable version and related full program reports before estimating a relation with vulnerable density.

### DISC-017

- Date, question, route — 2026-12-08, Q-02/Q-07/Q-11/Q-13. Publisher search and open-access download.
- Search — `resident trout population density dependence growth compensatory cutthroat Kaylor coastal cutthroat mark recapture experimental thinning trout`; opened Hanson et al. and searched the full text for `Abstract` and `density`.
- Screened — Reviewed methods, per-site sampling, individual growth models and recapture results, and checked the title, byline, publication citation and end page of the 12-page PDF. Full text carries the Creative Commons Attribution license.
- Outcome — [Hanson et al. (2026), 4D884X5K](https://www.zotero.org/groups/6693726/items/4D884X5K) filed in Life history and vital rates, Stream environment and disturbance, and Population patterns and field methods, plus Abundance, Life History Diversity and Age and Size Diversity. Full Text PDF KMWTRMVC was verified by matching the downloaded and synced-file SHA-256. See OBS-011 and SYN-005.
- Next — Seek resident-only tagged growth and maturity histories and determine whether this comparison provides an independent check.

### DISC-018

- Date, question, route — 2026-12-08, Q-08/Q-09. Gear-study verification from DISC-011.
- Search — `"10.1577/M02-171.1" authors spinner hook Dubois` and `site:research.fs.usda.gov "hooking mortality" stream trout spinner DuBois author pdf 609`. Matched both citations to publisher metadata and searched group by DOI.
- Screened — Reviewed the two publisher abstracts. The USDA query did not return a usable copy for the spinner paper.
- Outcome — [Schill (1996), BCF6725T](https://www.zotero.org/groups/6693726/items/BCF6725T) and [DuBois & Dubielzig (2004), NSCJB544](https://www.zotero.org/groups/6693726/items/NSCJB544) are filed in Fishing exposure and fish responses, Gear Type and Fishery Type. Schill is also in Minimize Size for Retention because it addresses bait-related compatibility with special size regulations. OBS-013–014 use abstract-supported quantities.
- Next — Retrieve full text for per-treatment counts, control conditions and outcome intervals. The library-access route remains available when needed.

### DISC-019

- Date, question, route — 2026-12-08, Q-04/Q-09. Zotero discovery and exact study follow-up.
- Search — Returned by the group query `Schill` in DISC-009. Follow-up search `McCarrick Roth Schill High Quist 2019 salmonids follow-up days electrofishing 161 fall creek recapture survival`.
- Screened — Checked agency abstract and primary paper methods and results for arm sizes, water temperature, tackle and recapture timing. The query also returned [Roth et al. (2018), 10.1002/nafm.10184](https://pubs.usgs.gov/publication/70198759), an earlier multistream handling comparison.
- Outcome — [McCarrick et al. (2019), WRB4X7QN](https://www.zotero.org/groups/6693726/items/WRB4X7QN) added in Fishing exposure and fish responses and Stream environment and disturbance, retaining Seasonal Closure and Fishery Type. Existing attachment retained. OBS-015 and SYN-007.
- Next — Reconcile Roth et al. with existing group item XBHPAF6N from DISC-009. Check the full text for overlap with thesis and related angling studies and cross-file it into the same applicable model collections.

### DISC-020

- Date, question, route — 2026-12-08, Q-08/Q-09/Q-10. Follow-up of the two earlier Ayllón et al. leads (DISC-005 and DISC-007).
- Search — `Ayllón Railsback 10.1002/ece3.4270 angler hours fish caught hooking mortality 0.05 equation`.
- Screened — Read the Wiley fishing module and scenario design. The open repository mirror confirmed the relevant pages after the PubMed Central link returned a browser challenge. The earlier technical appendix was retained as a provenance lead.
- Outcome — [Ayllón et al. (2018), 8TZZAKFK](https://doi.org/10.1002/ece3.4270), filed in DISC-009. OBS-016 gives the modeled encounter and outcome assumptions. The 20% release mortality was selected using bait studies and is a scenario input.
- Next — Follow Appendix S2/S3 and empirical inputs for the modeled fishery only if the capture or bioenergetic assumptions become consequential.

### DISC-021

- Date, question, route — 2026-12-08, Q-05/Q-07/Q-12. Published correction follow-up from DISC-014.
- Search — `"10.1002/nafm.10680" correction survival equation erratum Peterson`; compared the original p. 1853 and erratum p. 1225.
- Screened — Verified that the denominator is the sum of the weights, with the numerator unchanged. Verified that the original stage matrix describes the early recruitment ceiling as a modeling assumption. Checked the group by both DOIs before filing.
- Outcome — [Peterson et al. (2008), HRS9Z4T3](https://www.zotero.org/groups/6693726/items/HRS9Z4T3) and [erratum, UUHJ9WUC](https://www.zotero.org/groups/6693726/items/UUHJ9WUC) are separate, cross-referenced records. Both are in Recruitment and density dependence, Projection models and inference methods and Abundance. The original also belongs to Life history and vital rates and Distribution. See OBS-017.
- Next — If the model thread tests invader effects, reconstruct the original parameter table, mark empirical inputs reused from OBS-010 and locate data outside the fitted experiment.

### DISC-022

- Date, question, route — 2026-12-08, Q-02/Q-05/Q-08. Exploratory scholarly search.
- Search — `Meyer Schill angler exploitation redband trout eight Idaho desert streams effort harvest`; `coastal cutthroat trout mark recapture small stream Washington density growth survival recruitment headwater upstream extent`; `redband trout Idaho length sexual maturity Meyer Schill Downs headwater westslope citation`.
- Screened — The first scholarly-index results principally addressed other taxa, invasion modeling and general mark–recapture methodology. The Zotero lookup in DISC-009 supplied the relevant resident redband papers. A web query `Gresswell Hendricks 2007 population scale movement cited by population trout residency 2019 coastal cutthroat movement` independently re-found the Gresswell paper and the Sheldon thesis.
- Outcome — No additional parameter evidence used from this exploratory pass. The survival and movement leads are recorded in DISC-013.
- Next — Use exact citation seeds and constrain follow-up to resident populations, shared catch and abundance denominators, and paired cohort histories.


### DISC-023

- Date, question, route — 2026-12-08, Q-08/Q-10/Q-11. OpenAlex citing work followed to primary copy, from DISC-015.
- Search — `"Evaluation of Catch-and-Release Regulations on Brook Trout in Pennsylvania Streams" 10.1080/02755947.2013.848251 brook trout Pennsylvania authors density results`.
- Screened — Checked publisher and author-institution citation, then read the primary research-unit copy for design, Table 2, Figure 3 and discussion of effort and retention. The accessible copy includes a personal download wrapper and restrictive redistribution terms.
- Outcome — [Detar et al. (2014), 9SSITS77](https://www.zotero.org/groups/6693726/items/9SSITS77) filed in Fishing exposure and fish responses, Population patterns and field methods, Abundance, Age and Size Diversity, and Fishery Type. Citation filed with no PDF attachment from the reviewed copy. OBS-018 and SYN-008.
- Next — Trace the separate creel reports if using Pennsylvania effort and retention to construct a comparison scenario.

### DISC-024

- Date, question, route — 2026-12-08, Q-04/Q-09. Prior-study citation follow-up from the Fall Creek methods and DISC-019.
- Search — Reconciled DOI `10.1002/nafm.10184` against the group and checked the United States Geological Survey abstract for sites, dates and treatment denominators.
- Screened — Verified the existing journal record, reviewed the agency and publisher abstracts and compared its creek names and dates with the Fall Creek study.
- Outcome — [Roth et al. (2018), XBHPAF6N](https://www.zotero.org/groups/6693726/items/XBHPAF6N) added to Fishing exposure and fish responses, Stream environment and disturbance, and Seasonal Closure, retaining Fishery Type and the existing attachment. OBS-019.
- Next — Extract marked-fish outcomes and precise time at liberty. Keep the experimental contrast conditional on being angled and released.


### DISC-025

- Date, question, route — 2026-12-08, Q-01/Q-08/Q-10/Q-11. Backward citations from Schill et al. (2007), pp. 668–669, and Thurow & Bjornn (1978), discussion and references. Follow-up in Idaho Documents, university archive search and the Forest Service publication collection.
- Search — `Rankel 1971 An appraisal of the cutthroat trout fishery of the St Joe River thesis full text Idaho`, `site:lib.uidaho.edu Rankel appraisal cutthroat trout St Joe fishery`, `"An appraisal of the cutthroat trout fishery of the St. Joe River" Rankel catalog ProQuest 1971`, `"An appraisal of the cutthroat trout fishery of the St. Joe River" University Idaho Rankel WorldCat`, `"Resurrecting an Idaho Icon" Schill Rankel catch effort pdf DOI`, `"Resurrecting an Idaho Icon: How Research and Management Reversed Declines of Native Westslope Cutthroat Trout" pdf open access Schill 2022`, `"Rankel" "An appraisal" "St. Joe River" "1971" University of Idaho archive theses 65`.
- Screened — Read the two seed PDFs, archive search results and the St. Joe and Kelly Creek sections and reference list of [Mallet & Thurow (2022)](https://research.fs.usda.gov/treesearch/64938). Matched the Rankel citation across references and distinguished it from reports that cite the thesis. No downloadable thesis or stable thesis catalog record surfaced in the searches reviewed.
- Outcome — Priority title search for the sign-in pass is **G. L. Rankel (1971), An appraisal of the cutthroat trout fishery of the St. Joe River**, University of Idaho master's thesis. Look for creel dates, fished reach extent, all catches versus harvest, and independent abundance or size coverage. Compare original study waters and years with the Johnson and Thurow series before assigning an independent role. [Citation in the Idaho Documents bibliography](https://idahodocs.contentdm.oclc.org/digital/api/collection/p16293coll7/id/252486/download#page=163)
- Next — Try exact title plus author in the university catalog and ProQuest Dissertations & Theses, if available. The Mallet & Thurow article is a public route to additional original Idaho reports, including Ball's Kelly Creek baseline, Watkins et al.'s IDFG 18-101 monitoring and the later Hand et al. transect series. It is a synthesis with shared study ancestry. Pending Zotero reconciliation for the Rankel thesis and Mallet & Thurow in Fishing exposure and fish responses, Population patterns and field methods, Abundance, and Fishery Type, with remaining placements to be established from the works.

### DISC-026

- Date, question, route — 2026-12-08, Q-04/Q-08/Q-09. Backward from Schill et al. (1986), pp. 230–232, and the PDFs of Pauley & Thomas (1993), Roth et al. (2018) and McCarrick et al. (2019), then publisher and agency searches. Compared the pending full-text records from DISC-018 against the live Zotero group.
- Search — `Marnell Hunsaker 1970 hooking mortality lure-caught cutthroat trout water temperature fatigue reproductive maturity DOI PDF`, `Dotson 1982 Mortalities in trout caused by gear type and angler induced stress DOI PDF`, `Schill Badger Creek 1996 hooking mortality bait caught rainbow trout full PDF public Idaho`, `DuBois Dubielzig M02-171.1 full PDF Wisconsin 48 hour`, `"Effect of Hook Type on Mortality, Trauma, and Capture Efficiency of Wild Stream Trout Caught by Angling with Spinners" filetype:pdf DuBois`, `"Mongillo" 1984 hooking mortality trout Washington department game report pdf`, `"Effect of Hook Type on Mortality, Trauma, and Capture Efficiency of Wild, Stream-Resident Trout Caught by Active Baitfishing" DOI PDF DuBois Kuklinski`. Followed Wiley's full-text link on the spinner article and inspected agency result 235565 for the Schill bait-study query.
- Screened — Read cited titles and their context in the seed PDFs, the public publisher abstracts for the controlled gear studies, and opening or indexed pages from candidate PDF copies. The 235565 agency report is a later synthesis, separate from Schill's 1996 article. Wiley's spinner full-text link returned the abstract page. The active bait study has a promising author-posted full-text preview to check first.
- Outcome — Retrieve **Schill (1996)** ([publisher](https://academic.oup.com/najfm/article-abstract/16/2/348/7882253), Zotero BCF6725T) for the treatment and comparison counts underpinning the 29–34-day wild rainbow trout result, and **DuBois & Dubielzig (2004)** ([DOI](https://doi.org/10.1577/M02-171.1), NSCJB544) for the 48-hour spinner mortality, hooking versus landing, and any controls. Both group items had no PDF. [DuBois & Kuklinski's active baitfishing paper](https://doi.org/10.1577/M02-172.1), cited by Roth and McCarrick, is a separate work. [Marnell & Hunsaker (1970)](https://pau-moinester.squarespace.com/s/Marnell-and-Hunsaker-1970Trans-Am-Fish-Soc-October-1970-Marnell-Hooking-Mortality-of-LureE28090Caugh.pdf) and [Dotson (1982), DOI 10.1577/1548-8659(1982)2<60:MITCBG>2.0.CO;2](https://doi.org/10.1577/1548-8659%281982%292%3C60%3AMITCBG%3E2.0.CO%3B2) have public PDF leads.
- Next — Use library access for the two missing group PDFs. Check public versions for the additional gear papers before adding to the sign-in queue. Pending Zotero identity and placement review for the additional papers in Fishing exposure and fish responses, Gear Type and Fishery Type, with any reporting-period or temperature collections justified from their full text.

### DISC-027

- Date, question, route — 2026-12-08, Q-02/Q-03/Q-05/Q-07. Backward citations from Hanson et al. (2026), reference list, Downs et al. (1997), pp. 86–90, Schill et al. (2010), introduction and references, and Thurow & Bjornn (1978), discussion and references.
- Search — `Averett MacPhee 1971 Distribution and growth fluvial resident cutthroat St Joe River Northwest Science pdf`, `Johnson H E 1963 Observations on the life history and movement of cutthroat trout Flathead DOI PDF`, `Zydlewski Zydlewski Johnson 2009 patterns migration residency coastal cutthroat 10.1111/j.1095-8649.2009.02280.x PDF`, `McGrath Scott Rieman 2008 length variation age-0 cutthroat trout multiple spatial scales PDF DOI`, `"Distribution and growth of indigenous fluvial and adfluvial cutthroat trout" PDF 1971 Averett MacPhee Northwest Science`, `"Observations on the life history and movement of cutthroat trout" Johnson 1963 1963 PDF`, `"Patterns of migration and residency" "02280" filetype:pdf Zydlewski coastal cutthroat`, `"Length variation in age-0 westslope cutthroat trout" filetype:pdf McGrath`, `"Kunkel" 1976 redband trout maturity Oregon thesis Donner und Blitzen`, `"Patterns of migration and residency" Zydlewski Johnson full text Maine digitalcommons Forest Service PDF Oncorhynchus 2009`, `Averett 1962 1963 Studies of two races cutthroat trout northern Idaho thesis catalog resident westslope fecundity PDF`, `"Patterns of migration and residency in coastal cutthroat trout" 203 222 pdf Zydlewski Wiley OUP researchgate`, `"10.1111/j.1095-8649.2009.02280.x" Wiley full text coastal cutthroat migration fish length`.
- Screened — Compared citation lines with the USGS and PubMed records, the Montana State University archive's [Johnson (1963) PDF](https://scholarworks.montana.edu/bitstreams/2d10d014-0511-4386-bf88-bf1a73b2dc16/download), the [Behnke archive's Averett folder](https://n2t.net/ark:/75788/m4hx15v77), and the Forest Service's McGrath dissertation and journal citation. The search also found a Kunkel proceedings abstract with a different year, leaving the original Oregon source unresolved. The Zotero check found no matches for the Zydlewski and McGrath DOIs or the Averett and Rankel thesis titles.
- Outcome — **Zydlewski, Zydlewski & Johnson (2009)** ([DOI](https://doi.org/10.1111/j.1095-8649.2009.02280.x)) is a sign-in priority for follow-up and detection rules and growth by migrant or resident history in Abernathy Creek and the Chinook River, Washington. The [USGS abstract](https://www.usgs.gov/publications/patterns-migration-and-residency-coastal-cutthroat-trout-oncorhynchus-clarkii-clarkii) is public. **R. C. Averett (1963), Studies of two races of cutthroat trout in northern Idaho**, is a reserve thesis title search for separating St. Joe tributary residents from lake migrants. Downs cites a 1962 agency work with the same title for fecundity and Thurow cites the 1963 thesis for length at age. Check the archive and the two versions before pooling observations. [McGrath et al. (2008)](https://doi.org/10.1577/M07-120.1) has a [public dissertation precursor](https://www.fs.usda.gov/rm/boise/publications/misc/McGrathDissert.pdf); verify chapter overlap before requesting the article.
- Next — File Zydlewski et al. after resolving the full text in Movement and population connectivity, Life history and vital rates, Distribution, Life History Diversity and Age and Size Diversity, and screen Seasonal Closure for relevant phenology. For the Averett and McGrath leads, reconcile versions and full-text coverage before filing or using estimates.

### DISC-028

- Date, question, route — 2026-12-08, Q-01/Q-08. Backward from Schill et al. (1986), pp. 226–228 and bibliography, to the Yellowstone archives.
- Search — `Jones Gresswell Bigelow Valdez 1982 Fishery and aquatic management program in Yellowstone National Park technical report 1981 creel PDF`, `site:nps.gov 1981 Yellowstone fishery aquatic management Jones Gresswell Bigelow Valdez`. Searched the [National Park Service finding aid](https://www.nps.gov/yell/learn/historyculture/upload/RG01-FISH-updated26Jan24.pdf#page=87) for `1981 Annual` and `Fishery and Aquatic Management Program`.
- Screened — Compared the published citation and the archive inventory. Reviewed the separately cataloged 1986 report as a mismatch.
- Outcome — Jones et al. (1982), technical report for calendar year 1981, is an archive lead for July 15–August 25 effort, creel expansion and occupancy coverage in the Schill study. The finding aid inventories the 1981 and 1982 report years separately (folders 03.02 and 03.03 on PDF page 87), and the exact field-window tables remain unverified. The reviewed results yielded a finding aid without a download of the target report.
- Next — Pursue the 1981 report year through the archive or a government-documents catalog. This copy is a lower priority for subscription-journal sign-in. Pending group placement in Published Reports, Population patterns and field methods, Fishing exposure and fish responses and relevant existing topics after examining the report.


### DISC-029

- Date, question, route — 2026-12-08, Q-01/Q-02/Q-03/Q-04/Q-08. University of Georgia GIL-Find and signed-in ProQuest Dissertations & Theses Global after DISC-025.
- Search — `An appraisal of the cutthroat trout fishery of the St. Joe River` in GIL-Find. In ProQuest, `Rankel AND "St. Joe River"` and `"An appraisal of the cutthroat trout fishery of the St. Joe River"`.
- Screened — GIL-Find returned zero records. ProQuest returned five and three related records respectively, with no match for the Rankel thesis by title and author. The first query surfaced Daniel J. Schill's Idaho redband dissertation. Verified its title, author, institution, degree, UMI number 3358293, contents and readable PDF. The file has 193 PDF pages including front matter. Cross-checked publication year with the Washington redband report bibliography.
- Outcome — University access and a completed PDF download were verified through ProQuest. [Schill (2009), Population studies of desert redband trout](https://www.proquest.com/docview/304894715), was discovered in the ProQuest results and matched to [WDFW's bibliographic reference](https://wdfw.wa.gov/sites/default/files/publications/01711/wdfw01711.pdf#page=40). Group item `8FDM4CCK` belongs to Population Model / Life history and vital rates, Fishing exposure and fish responses, and Population patterns and field methods, plus Abundance, Age and Size Diversity, Fishery Type, Life History Diversity and Minimize Size for Retention. The subscription PDF stays local. Chapters I and III cover the same datasets as the 2007 exploitation and 2010 maturity papers in OBS-003 and OBS-006.
- Next — Extract age-reading comparisons from chapter II and the growth and mortality methods from chapter IV before using the thesis to inform state choice. For Rankel, check Idaho holdings and the underlying agency series. Record overlap before assigning independence.

### DISC-030

- Date, question, route — 2026-12-08, Q-04/Q-08/Q-09, signed-in UGA discovery and publisher routes for DISC-026.
- Search — UGA Multi-Search / EBSCO Discovery Service exact phrases `"Hooking mortality of bait-caught rainbow trout"` and `"capture efficiency of wild stream trout caught by angling with spinners"`. Followed each result's Access now action and tried the Oxford Academic PDF controls and UGA OpenAthens publisher links. Public follow-up used `DuBois Dubielzig 2004 609 616 Effect of hook type spinners Oxford Academic 10.1577/M02-171.1` and `"Badger Creek" Schill hooking mortality 1990 1991 Idaho fish game job report Tag`.
- Screened — UGA discovery showed an exact citation for each. For Schill (1996), the routes tested did not deliver a PDF or complete article. Read the spinner full text through the publisher and confirmed the study layout and Table 1 against the author-posted PDF. The author-posted PDF was readable in the web viewer. Browser download attempts through the publisher and author-posted link did not yield a saved PDF.
- Outcome — OBS-020 adds the species-specific denominators, a holding protocol and the timing of deaths to the earlier abstract interpretation in OBS-014. The mostly juvenile, anadromous rainbow trout are a transfer limitation for Washington resident breeders. [Spinner paper](https://doi.org/10.1577/M02-171.1) · [Author-posted full text](https://www.researchgate.net/publication/232889449_Effect_of_Hook_Type_on_Mortality_Trauma_and_Capture_Efficiency_of_Wild_Stream_Trout_Caught_by_Angling_with_Spinners)
- Next — Continue full-text retrieval for Schill (1996), group item BCF6725T. The [later Badger Creek agency study](https://idahodocs.contentdm.oclc.org/digital/api/collection/p16293coll7/id/283879/download#page=31) is a separate dataset and a useful public lead for longer gear follow-up.

### DISC-031

- Date, question, route — 2026-12-08, Q-02/Q-07. Signed-in UGA discovery and publisher route for Zydlewski et al., following DISC-027.
- Search — UGA Multi-Search / EBSCO Discovery Service exact phrase `"patterns of migration and residency in coastal cutthroat trout"` and publisher route through UGA OpenAthens. Public follow-up query `"Patterns of migration and residency" "02280.x" open access download accepted manuscript PDF coastal cutthroat Zydlewski`.
- Screened — Matched the article in discovery and checked the publisher link through the UGA access action. The Wiley browser check prevented full-text retrieval. The agency abstract was accessible.
- Outcome — [Zydlewski et al. (2009), DOI 10.1111/j.1095-8649.2009.02280.x](https://doi.org/10.1111/j.1095-8649.2009.02280.x) remains at the citation and abstract stage.
- Next — Try the publisher from the authenticated library link once the browser check can be completed, or pursue an institutional copy. Keep the intended placements recorded in DISC-027.


### DISC-032

- Date, question, route — 2026-12-08, Q-01/Q-08/Q-09/Q-10. Audited the Population Model collection and all seven subcollections in WDFW Resident Trout (6693726), counting unique parent records and registered PDF contents. Eleven of 19 records lacked a stored PDF.
- Search — Rechecked the prior local public downloads of Schill et al. (1986) and Thurow & Bjornn (1978) from DISC-011 and DISC-012. For Johnson & Bjornn (1978), used `"Evaluation of angling regulations in management of cutthroat trout" Johnson Bjornn 1978 download PDF IDFG 234540` and `"Evaluation of angling regulations in management of cutthroat trout" "September 1978" Johnson idfg alternate open filename 41 15`. Retried the exact Idaho Documents PDF in Edge after direct requests returned HTTP 403.
- Screened — Matched first and last article pages for Schill et al., the University of Idaho bulletin cover and references for Thurow & Bjornn, and the September 1978 cover and printed p. 153 for Johnson & Bjornn. The Idaho agency file includes front matter and archive pages outside its printed report pagination.
- Outcome — Registered Full Text PDF children `ESVH8D98` under `MPRNDTPV`, `RD6VEIR4` under `GTR42T38`, and `P385JB7Q` under `KR9VXX8K`. Stored bytes matched the source files. [Yellowstone paper](https://www.zotero.org/groups/6693726/items/MPRNDTPV) · [University of Idaho bulletin](https://objects.lib.uidaho.edu/fwres/fwres160.pdf) · [Idaho Documents report](https://idahodocs.contentdm.oclc.org/digital/api/collection/p16293coll7/id/234540/download)
- Next — Use the complete Idaho report to reconcile the creel windows and fished extent with independent snorkel counts.

### DISC-033

- Date, question, route — 2026-12-08, Q-04/Q-05/Q-08/Q-09. Followed publisher PDFs through the authorized Edge session. Retried PDFs whose browser viewer opened without starting a download.
- Search — `"10.1577/M07-174.1" filetype:pdf Peterson Fausch When eradication not option Colorado author USDA`, `"10.1002/nafm.10680" pdf Peterson erratum publisher`, `"Hooking mortality of bait-caught rainbow trout" Schill full text pdf researchgate unpaywall 348` and `"Effect of Hook Type on Mortality" "Dubielzig" "M02-171.1" pdf spinner`. Followed Oxford Academic PDF links and reacquired the two papers from the initial gear queue plus the 2008 projection and its correction.
- Screened — Verified bylines or correction identity, article pagination and the correct year. Removed only the personal download stamps from working copies and verified article text and rendered content outside the stamp margins. Kept the downloaded originals local.
- Outcome — All four files below were registered as Full Text PDF, and stored bytes matched the shared-copy checksums. The 2008 projection and the erratum remain on their own linked items.

| Work | Parent and PDF keys | Source SHA-256 | Shared copy SHA-256 |
| --- | --- | --- | --- |
| [Peterson et al. (2008)](https://doi.org/10.1577/M07-174.1) | HRS9Z4T3 / WD7WJ8FC | 68f83874a0c2d8f6f44fa04b25a3c1d949e425525fb07882593275481692ba57 | b30a6ea3f2a6c5a614933412bc10b115fa0149b56efee2338ef384f864382f9f |
| [DuBois & Dubielzig (2004)](https://doi.org/10.1577/M02-171.1) | NSCJB544 / D6CJ22TP | 4b14f7431dd4b1e757029526cc39e8da2783f3d2007dd78be692bcce1e59d669 | aee9912959bda1d0f29e31e25c51b4590d4b9c81f7092b6651ba0630b7218e73 |
| [2021 erratum](https://doi.org/10.1002/nafm.10680) | UUHJ9WUC / EWP22TTK | c8733cc4247e68c0f1a21387d1ca04732fc816fbdf299103683413b3c3a31c74 | 47d57c0f7da0a139a367465d98e32fe2711de920f9271499fa53bc3b7e86cd1c |
| [Schill (1996)](https://academic.oup.com/najfm/article-abstract/16/2/348/7882253) | BCF6725T / KEM9UAAM | bae75a5985e7f4567fce702cc8cc67bf883d9b5810d13f4b336e3e1fc1d1827c | e4ac3195ec2069d39668dc77a7880eae803763a5da19ac68ed81d7f761f9d848 |

- Next — Extract the Badger Creek treatment denominators and follow-up behind OBS-013 from the complete article. Read the correction alongside the original when reconstructing OBS-017.

### DISC-034

- Date, question, route — 2026-12-08, Q-02/Q-04/Q-05/Q-07/Q-10. Rechecked the remaining Population Model PDF gaps with public DOI, author and repository searches, OpenAlex full-text links, and institution-mediated publisher pages.
- Search — `"10.1890/02-5395" pdf Peterson Fausch White cutthroat author Colorado state`, `"Season-specific survival rates and densities" Sheldon Richardson 12616 pdf UBC manuscript`, `"10.1080/02755947.2013.848251" pdf Detar open author accepted manuscript` and `"Population studies of desert redband trout" "3358293" University of Idaho open repository Schill`. Retried the Wiley PDF controls through UGA access.
- Outcome — After byte verification, 15 of the 19 group parent records had stored PDFs. The four remaining records were:

| Parent item | Current full-text status |
| --- | --- |
| [Schill (2009) dissertation, 8FDM4CCK](https://www.proquest.com/docview/304894715) | Verified ProQuest PDF available locally. This reproduction carries terms restricting copying. No openly shareable edition was located. |
| [Detar et al. (2014), 9SSITS77](https://easternbrooktrout.org/science-data/science-publications/evaluation-of-catch-and-release-regulations-on-brook-trout-in-pennsylvania-streams) | Two public copies located. The reviewed files are subscription downloads with redistribution restrictions. The publisher route did not yield another copy. |
| [Sheldon & Richardson (2022), 6GGBRUZT](https://doi.org/10.1111/eff.12616) | Wiley returned a browser check through the available UGA route. The public thesis is a related work whose overlap requires checking. |
| [Peterson et al. (2004), 3M9N2824](https://doi.org/10.1890/02-5395) | Wiley returned a browser check through the available UGA route. An author dissertation and shared data are leads, with the journal PDF still unresolved. |

- Next — For the two publisher access gaps, try another authorized holdings route or interlibrary loan after user authorization. Look for shareable editions of the dissertation and Detar article. The [Zydlewski paper](#disc-031) and [Rankel thesis](#disc-025) remain separate retrieval leads outside this existing-record audit.


### DISC-035

- Date, question, route — 2026-12-08, Q-04/Q-05/Q-07. Resumed the two Wiley targets from DISC-034 after the user completed the publisher browser check in the signed-in Edge session.
- Search — Used each existing article's Download PDF control after the article landing pages loaded. Public cross-checks used `"Season-specific survival rates and densities of coastal cutthroat trout" "Sheldon" repository file archived 102 117 full text -Wiley -Researchgate -Academia`, `"Population Ecology of an Invasion: Effects of Brook Trout on Native Cutthroat Trout" author PDF 2004 repository -Wiley -ResearchGate` and `"Population Ecology of an Invasion: Effects of Brook Trout on Native Cutthroat Trout" JSTOR stable permalink DOI 02-5395`.
- Screened — Verified [Sheldon & Richardson (2022)](https://doi.org/10.1111/eff.12616), pp. 102–117, and [Peterson et al. (2004)](https://doi.org/10.1890/02-5395), pp. 754–772, against titles, author lists, publication locators and page counts. Removed the institutional download markings from working copies. Preserved the terms notices, body text and page renders outside the marked margins.
- Outcome — Both are now stored as Full Text PDF in the WDFW Resident Trout group (6693726). The stored files and registered checksums matched the verified working copies. Population Model and its subcollections now have stored PDFs on 17 of 19 parent records. The dissertation and Detar sharing holds in DISC-034 remain.

| Work | Parent and PDF keys | Source SHA-256 | Shared copy SHA-256 |
| --- | --- | --- | --- |
| Sheldon & Richardson (2022) | 6GGBRUZT / 432EWWHA | 23b04ae2ba00fa346a6f83d17ef48e11c3af4b094c45a1323eff113e7271b274 | e98c26cb07215f15497dbb5ca84bf4bd4c7d359c0ecd856d7fccfa3a35c8be07 |
| Peterson et al. (2004) | 3M9N2824 / 5D7JR5UJ | 7c9d87f4944cbf91dbf0aa05f0934b61ea6648f8ce16d6762bb8588d199f36e9 | fbad869cb640eb2d717091940640ca442f799eb58d2975ca4ae7bae94e539cb4 |

- Next — Read the survival observation model and uncertainty in Sheldon & Richardson for OBS-009, and the movement and treatment-specific stage estimates in Peterson et al. for OBS-010. The 2008 matrix analysis uses the Colorado field experiment as an input.

### DISC-036

- Date, question, route — 2026-12-08, Q-01/Q-08/Q-09/Q-10. In the WDFW Resident Trout project, searched ResearchRabbit for `stream trout angler catch rate effort catchability density abundance creel` and screened the first 10 results of 587. Ran Grow on Dieterman (2024) and Detar et al. (2014), then screened the two seeds and first 20 recommendations.
- Outcome — Filed [Dieterman (2024), UZARZQG5](https://www.zotero.org/groups/6693726/items/UZARZQG5), [DOI](https://doi.org/10.3996/JFWM-24-027), for a monitored brown trout stream with a sharp change in angler effort and a fish abundance series. Retrieve the full text to check matching dates, reach coverage, catch data and exclusion of other causes. Detar and Pauley & Thomas matched existing records. Carline et al. (1991), a Grow recommendation, is a follow-up if the distinct stocking and harvest changes can be matched to creel and fish series. General reviews, marine and warm-water studies, and release physiology without the needed field denominators were screened out. [Carline et al.](https://academic.oup.com/najfm/article-abstract/11/3/253/7882223)

### DISC-037

- Date, question, route — 2026-12-08, Q-02/Q-04/Q-05/Q-06/Q-07/Q-11/Q-13. Searched ResearchRabbit for `coastal cutthroat trout headwater stream growth survival movement Berger Gresswell`. Screened the first 10 of 37 results. Grew from Bateman et al. (2016) and Huntsman et al. (2023) and screened the two seeds and first 20 recommendations.
- Outcome — Filed [Bateman et al. (2016), 6B7PZFTV](https://www.zotero.org/groups/6693726/items/6B7PZFTV) from the lookup and [Berger & Gresswell (2009), WETDAKHS](https://www.zotero.org/groups/6693726/items/WETDAKHS) from Grow, corroborated by the U.S. Geological Survey. Bateman supplies reach-versus-catchment response contrasts. Berger supplies seasonal detection and survival design across spatial scales. A publisher copy hosted by Wild Salmon Center supplied Bateman's results and carries a personal-use restriction. An OpenAlex location lookup led to Canadian Science Publishing's public accepted manuscript in the University of Toronto repository. The repository record identifies the April 2016 revision and acceptance. Filed that version as Accepted Manuscript A785T4J8 and verified matching stored bytes, SHA-256 e9e62859d29de20483bed5ff1b3cf3e0204e7e8b0dee5b6048b1adfc65ebaba0. The Berger publisher PDF route returned HTML. Held Huntsman and broad forestry leads for later screening if the closer coastal cases leave a specific mechanism unresolved. [Bateman full text](https://www.wildsalmoncenter.org/wp-content/uploads/2023/03/2016_bateman-et-al._CJFAS_fishless-stream-adjacent-logging-effects-on-downstream-cutthroat.pdf) · [Bateman accepted manuscript](https://hdl.handle.net/1807/73478) · [Berger agency record](https://www.usgs.gov/publications/factors-influencing-coastal-cutthroat-trout-oncorhynchus-clarkii-clarkii-seasonal)

### DISC-038

- Date, question, route — 2026-12-08, Q-01/Q-04/Q-06/Q-07/Q-08/Q-09. A web follow-up for headwater effort and harvestable abundance surfaced Hartman et al. (2019). An exact-title lookup in the same ResearchRabbit project confirmed the work. Publisher full text, Tables 1–3 and methods, supports OBS-021. A web search on the Berger & Gresswell title surfaced a citing paper, Penaluna et al. (2021), through the U.S. Forest Service copy, p. 267 references. A ResearchRabbit lookup for 'Nowhere to hide The importance of instream cover for stream-living Coastal Cutthroat Trout during seasonal low flow' confirmed the match in the same project. Extracted the low-flow cover experiment from the agency full text.
- Outcome — Filed [Hartman et al., VFZX7RAU](https://www.zotero.org/groups/6693726/items/VFZX7RAU) and [Penaluna et al., A7JST77D](https://www.zotero.org/groups/6693726/items/A7JST77D). The rights statement in the complete Penaluna PDF identifies it as a U.S. government work in the public domain in the United States. Filed it as attachment 3HBE56SM and verified the stored bytes against the agency copy, SHA-256 eaca4f1e8794d47d25880567c32d1c20e0635625c372c3a7d32c0d487657f873. The Hartman publisher download route returned a browser validation page. The Dieterman publisher PDF route returned HTML and alternate public PDF routes failed. OpenAlex showed no open locations for Berger or Hartman and pointed to the same publisher file for Dieterman. The model collection now has stored PDFs on 19 of 24 records. The exact DOI check for Hanson et al. (2026) matched the item already filed at DISC-017, with its existing PDF. [Hartman full-text landing page](https://academic.oup.com/najfm/article/39/2/403/7817479?searchresult=1) · [Forest Service PDF](https://www.fs.usda.gov/pnw/pubs/journals/pnw_2021_penaluna002.pdf)

### DISC-039

- Date, question, route — 2026-12-08, Q-04/Q-07/Q-08/Q-09. Checked the three outstanding ResearchRabbit-pass citations in the signed-in University of Georgia library session. Used the UGA OpenURL service with DOI, journal, ISSN, year, volume, issue and first page, then followed its publisher routes. [UGA access guidance](https://guides.libs.uga.edu/myendnote/FFT)
- Outcome — Hartman et al. (2019), VFZX7RAU, downloaded through Oxford Academic via the university proxy. Verified all nine article pages, removed the downloader footer from a working copy, and confirmed the remaining article text. Full Text PDF attachment 44WMCJX3 matches the working copy. Source SHA-256 f92ced4a84d4e82aa10eb31bff5c23c5096ec5421e086cc1be859dbd677d6bce. Stored SHA-256 714390fe98612786587b1285f22dc266560bdc572dfa809ac87fa1827c462161. [Group item](https://www.zotero.org/groups/6693726/items/VFZX7RAU)
- Outcome — Berger & Gresswell (2009), WETDAKHS, downloaded as a verified 20-page journal PDF from Canadian Science Publishing through the university proxy. The PDF is marked for personal use and remains local. The survival methods on pp. 615 and 617–618 resolve two caveats in OBS-024. Survival is apparent survival, adjusted for tag retention, in the North and South Forks of Hinkle Creek. The September 2002–September 2005 sampling is part of the prelogging study window of the same forks in Bateman et al. (OBS-023). Treat the studies as dependent. [DOI](https://doi.org/10.1139/F09-029)
- Outcome — The UGA route for Dieterman (2024), UZARZQG5, led to the journal archive. Found the complete article through volume 15, issue 2. The archive download link returned HTML. The publisher article remains readable online. Population Model now has stored PDFs on 20 of 24 records. [Dieterman publisher full text](https://fwspubs.kglmeridian.com/view/journals/fwma/15/2/article-p519.xml)

### DISC-040

- Date, question, route — 2026-12-09, Q-01/Q-08/Q-09/Q-16. Followed the model thread's handoff and parameter review to Vore's Montana State University thesis, the Meyer et al. Idaho dry-fly study, and the existing Kelly Creek report.
- Outcome — Verified the complete 113-page repository PDF for [Vore (1993), FT5FXF99](https://www.zotero.org/groups/6693726/items/FT5FXF99), including the April 1993 title page and Tables 7, 9 and 10. The thesis requires the copyright holder's permission to reproduce it in full, so the PDF remains local. Filed the group citation and stable [repository download](https://scholarworks.montana.edu/bitstreams/60a65cb8-1844-4c53-9049-67d80ccb43fe/download). Cross-filed [Meyer et al. (2023), XS3PKE2Q](https://www.zotero.org/groups/6693726/items/XS3PKE2Q), preserving PDF ZFHS57HZ. Kelly Creek's [existing report](https://www.zotero.org/groups/6693726/items/KR9VXX8K) already has the survey PDF and OBS-012.

### DISC-041

- Date, question, route — 2026-12-09, Q-03/Q-05/Q-14. Followed the handoff's links for the Umtanum Creek emergence study and the Elwha redd and fry surveys. Confirmed Umtanum's citation in the Central Washington University repository and the Elwha DOI and issue in the publisher record. Trout Unlimited hosts the Elwha journal PDF.
- Outcome — [Murdoch et al. (2005), 6W5UQV6C](https://www.zotero.org/groups/6693726/items/6W5UQV6C) is filed as a citation. The [university record](https://digitalcommons.cwu.edu/cotsfac/344/) points to a readable author-posted copy. The download returned HTTP 403. The University of Georgia resolver showed print holdings for the 2005 volume. The journal association describes the digital archives as 1983–2003 and 2007 onward. [Author copy](https://www.researchgate.net/publication/286772252_Interactions_between_rainbow_trout_and_bridgelip_sucker_spawning_in_a_small_Washington_stream) · [Journal archive coverage](https://northwestscience.org/about_northwest_science)
- Outcome — [McMillan et al. (2015), WW7AJI85](https://www.zotero.org/groups/6693726/items/WW7AJI85) has Full Text PDF 5PJTWDJC. Removed the downloader cover and footer from a working copy and verified the text of all 15 article pages and the stored bytes. Source SHA-256 11e6414cbb73995a232d9cdb17fb47ea7c30bf0660bdeec4f44b98063ab4dc71. Stored SHA-256 a56472f22ebbe3dad1cb989d5c40d67b0b3b3e1710611e84c5aa9c098057504a. [Publisher DOI](https://doi.org/10.1080/02755947.2015.1074965) · [Trout Unlimited copy](https://www.tu.org/wp-content/uploads/2019/02/mcmillan-et-al.-2015-using-redd-attributes-fry-density-and-otoliths-to-distinguish-stlhd-and-rbt.pdf)

### DISC-042

- Date, question, route — 2026-12-09, Q-02/Q-04/Q-11/Q-15. Followed the design handoff to the Utah density experiment, Sultan River licensing report, and Sheldon and Richardson data deposit. Used Springer for the Utah PDF, the Public Utility District website for the Sultan report, and Borealis for original-format workbook retrieval.
- Outcome — [Pennock et al. (2022), R84J6H6A](https://www.zotero.org/groups/6693726/items/R84J6H6A) has verified Full Text PDF DHSFE3UI, SHA-256 6250cbe3bf131b864c0a36df32b8551acc0121e97eb18e21b1a15de5b55fd5e1. The [Colorado Peterson experiment](https://www.zotero.org/groups/6693726/items/3M9N2824) already has attachment 5D7JR5UJ.
- Outcome — [Normandeau and TRPA (2008), NTBR3XW3](https://www.zotero.org/groups/6693726/items/NTBR3XW3) has verified Full Text PDF JT55AZUW, SHA-256 61fb6f9bbd521a627b99cce1048435596128a68ab086595724f727234dc02fda. The report calls itself final in the page footers, includes responses to agency comments, and was posted by the utility. Its suggested citation retains the earlier draft label. [Snohomish Public Utility District report](https://www.snopud.com/wp-content/uploads/2021/08/SP2_CutthroatPop_Rpt.pdf)
- Outcome — Verified the original Sheldon and Richardson workbook from Borealis, version 1.1, including seven stream-specific sheets. SHA-256 9ad1d60ad4922b22217a622f0219a85b70c85f8ed7bd73fec0fdbc29b9a554d0. The tabular export represents one sheet. The Zotero attachment tool does not accept spreadsheets, so use the versioned [deposit](https://doi.org/10.5683/SP2/QMIRRT) or [original workbook download](https://borealisdata.ca/api/access/datafile/147970?format=original). Population Model now has stored PDFs for 24 of 30 references.

### DISC-043

- Date, question, route — 2026-12-09, Q-03/Q-05/Q-06/Q-07/Q-14. In the WDFW Resident Trout ResearchRabbit project, tried `stream resident trout stock recruitment spawning adult redd density autumn young of year cutthroat rainbow trout`. The lookup did not display results. Retried with `trout stream stock recruitment spawner density age-0 fry` and screened the first 10 of 2,016 results. Grow on Briggs and Mikheev returned zero additional records.
- Outcome — Filed [Briggs, FN3G6NKH](https://www.zotero.org/groups/6693726/items/FN3G6NKH) for October–December age-0 surveys and a separate chapter measuring female fecundity. Used the university's 2026 award date. ResearchRabbit displayed 2025. Downloaded the 224-page dissertation from the university repository. Kept the copyright-marked PDF locally and included the university link in Zotero. Filed [Mikheev et al., G3UUWFPN](https://www.zotero.org/groups/6693726/items/G3UUWFPN) for measured spawning investment, summer juveniles and movement in a New Zealand tributary. Verified publisher PDF 82UJBKNT, SHA-256 4e585703587309f6b9f47493a7b18e097f4efc2d4e652d74bca4a95c4baf6b83. Deferred habitat-only age-0 correlates and excluded lake trout. [Briggs dissertation](https://researchrepository.wvu.edu/etd/13445/) · [Mikheev et al.](https://doi.org/10.21638/spbu03.2022.306)

### DISC-044

- Date, question, route — 2026-12-09, Q-01/Q-08/Q-09/Q-11/Q-16. Searched ResearchRabbit for `stream trout angler catchability abundance creel electrofishing marked recapture`. Screened the first 10 of 166 results and the 10 recommendations returned by Grow on Barabe and Bridges. Most recommendations concerned passage or whitefish life history. The two seeds were the closest to the field denominators.
- Outcome — Filed [Bridges, J7E858ED](https://www.zotero.org/groups/6693726/items/J7E858ED). Used the Utah State University award date of May 1963. ResearchRabbit displayed 1962, the creel year. Verified repository PDF TIFT4VRX, SHA-256 4483715e770c5958883653c17debe3be7bd896547b6d2bce2224a689601cbdd1. Filed [Barabe, CMP87XJE](https://www.zotero.org/groups/6693726/items/CMP87XJE) for independent size-specific depletion estimates from Pauma Creek. The fish were wild and descended from hatchery fish. The study had no creel. Verified agency PDF FDUJ8XH5, SHA-256 6fa5a2394d2ade3aa1a5e3187312530d6060649b0d38e5c746fe179f7b81047e. [Bridges thesis](https://digitalcommons.usu.edu/etd/1644/) · [Barabe PDF](https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=192647)

### DISC-045

- Date, question, route — 2026-12-09, Q-03/Q-05/Q-06/Q-14. A publisher and repository follow-up on the two fishing seeds surfaced the federal Trout Creek report through a search result for Table 25. Read the U.S. Geological Survey PDF, including the animal population chapter and table.
- Outcome — Filed [Baima et al., 6PH2WJFC](https://www.zotero.org/groups/6693726/items/6PH2WJFC) with verified report PDF WASFV7P2, SHA-256 89ba59de08d882ddb63ffcf4fccfedeaba948de9d4b1ef328b8bfa82861b36da. The report's egg and potential fry columns are constructed denominators. The September fingerling estimates are the measured population endpoint. OBS-026. [Report and Table 25](https://pubs.usgs.gov/wri/1982/0023/report.pdf#page=69)

### DISC-046

- Date, question, route — 2026-12-09, Q-05/Q-06/Q-14. Briggs cited Schwinghamer's dissertation in the background section on stock and recruitment. Searched ResearchRabbit for `brook trout stock recruitment seasonal extreme flows Sweka Wagner Schwinghamer` and screened all three results. The lookup returned Briggs, Schwinghamer and Gallagher. Follow-up primary publisher searching confirmed the separate Sweka and Wagner study.
- Outcome — Filed [Schwinghamer, Q73IWMU3](https://www.zotero.org/groups/6693726/items/Q73IWMU3) for the Appalachian spawner–recruit analysis and kept the verified 154-page university PDF locally under the same copyright terms as Briggs. Treat the long-term West Virginia stream records in the two dissertations as potentially overlapping until sites, years and samples are matched. Filed [Sweka & Wagner, GMF37QCB](https://www.zotero.org/groups/6693726/items/GMF37QCB) for the Pennsylvania study of seasonal flow and recruitment. Publisher metadata and abstract were available. The library resolver remained in its redirect and the attempted publisher PDF retrieval did not return a file. Population Model now has stored PDFs for 28 of 37 references. [Schwinghamer dissertation](https://researchrepository.wvu.edu/etd/11228/) · [Sweka & Wagner](https://doi.org/10.1002/tafs.10347)

### DISC-047

- Date, question, route — 2026-12-09, Q-05/Q-06/Q-09/Q-10/Q-14. Audited all nine Population Model records without a stored PDF. Retried Sweka & Wagner and Detar through Oxford Academic using the signed-in University of Georgia OpenAthens route. Both publisher PDF links completed.
- Outcome — Verified and attached [Sweka & Wagner, GMF37QCB](https://www.zotero.org/groups/6693726/items/GMF37QCB) as DCTXXTZ2 and [Detar et al., 9SSITS77](https://www.zotero.org/groups/6693726/items/9SSITS77) as 3XGQ4A45. The Sweka & Wagner article explicitly identifies itself as a U.S. Government work in the U.S. public domain. The Oxford copy of Detar differs from the previously reviewed publisher downloads in DISC-034 and lacks their accompanying redistribution notice. Removed institutional download footers from working copies and verified the article text and stored bytes.

| PDF | Source SHA-256 | Stored SHA-256 |
| --- | --- | --- |
| Sweka & Wagner | a704316803a8f1a5b46c07dd895873b87c81812faa64b357df6dc96a814a68a5 | 04a04907e6f9ada4dde3eb6eaadfa22849e48816be930f30f68edd8b1384e323 |
| Detar et al. | 94737c10d53f5325eeae97991080bdb237d06cf06f6ac6250996adc49404c07e | 2c7ee64a8213696f297b04d069c1cff662e40eada71df2f19fbede4f53c2f5d6 |

- Outcome — Population Model now has stored PDFs for 30 of 37 references. Schill and Berger & Gresswell have local university-access copies. Vore, Briggs and Schwinghamer have verified local repository copies. Dieterman and Murdoch have readable online articles with unresolved PDF downloads. UGA lists Murdoch's volume in print. [Dieterman full text](https://fwspubs.kglmeridian.com/view/journals/fwma/15/2/article-p519.xml) · [Murdoch university record](https://digitalcommons.cwu.edu/cotsfac/344/)

### DISC-048

- Date, question, route — 2026-12-09, Q-03/Q-05/Q-08/Q-09/Q-10/Q-14. Jason supplied the two PDFs whose prior downloads were unresolved in DISC-047.
- Outcome — Matched both complete 11-page PDFs to their existing Zotero records and verified the stored bytes against the supplied originals. Population Model now has stored PDFs for 32 of its 37 references.

| Work | Parent and PDF keys | SHA-256 |
| --- | --- | --- |
| [Dieterman (2024)](https://www.zotero.org/groups/6693726/items/UZARZQG5) | UZARZQG5 / ANKA7Z4Z | f6046edeb38bbfdda16d8888b30fd6b1a69fb9423b97f2a6aee2a209628a5152 |
| [Murdoch et al. (2005)](https://www.zotero.org/groups/6693726/items/6W5UQV6C) | 6W5UQV6C / ZF3M64GK | 513dc2338bbaee241f56188bb8e0b1e739f9eebceb96be927f6b723a0746e0ba |

### DISC-049

- Date, question, route — 2026-12-09, Q-18/Q-20. Started from the model request in 7cb47a0, the existing SYN-007 and the Idaho dry-fly paper. Searched for `Boyd catching trout elevated water temperature catch and release mortality fly anglers 2010 23 25 control rainbow cutthroat paper Idaho Meyer McCarrick` and `warm water catch release mortality rainbow trout angling measured temperatures control treatments Boyd 2010 Schroeder`. Confirmed timing and thermal-stratum sizes against the Boyd journal article and checked the archived Meyer group PDF. Used the established Edge session for the research-unit PDF.
- Outcome — Filed [Boyd et al., CUVIHXD4](https://www.zotero.org/groups/6693726/items/CUVIHXD4) and verified PDF 9J5GSE4E, SHA-256 22a1f053caf025ebae70bd7f177038d396f414f16f02421ab9fd1a9bf07f1926. Verified the existing [Meyer et al., XS3PKE2Q](https://www.zotero.org/groups/6693726/items/XS3PKE2Q), attachment ZFHS57HZ. Retained zero cold exposed cells and the lack of a warm unangled control. Reviewed prior hook and handling contrasts in OBS-013, 015, 019 and 020. No matched unangled warm-water death comparison was verified in this pass. [Boyd source](https://www.mtcfru.org/wp-content/uploads/2021/03/Boyd-et-al_2010.pdf) · [Meyer source](https://doi.org/10.1111/fme.12605)

### DISC-050

- Date, question, route — 2026-12-09, Q-19. Searched `trout spawning fish wading anglers disruption courtship spawning disturbance without capture redd trampling Roberts White`, `wading anglers spawning adult trout disturbance uncaptured flight redd attendance experiment` and `angling disturbance uncaught brown trout behaviour New Zealand`. Followed the Roberts article's citation to the Nelson Spring Creek thesis and distinguished field angler tracks from laboratory egg exposure.
- Outcome — Reused [Roberts & White, MXWTCSG3](https://www.zotero.org/groups/6693726/items/MXWTCSG3) and its existing PDF EYII95UE. Filed [Roberts, M937V7MG](https://www.zotero.org/groups/6693726/items/M937V7MG) for the separate field survey from the repository copy. Filed [Young & Hayes, WQ9TPB86](https://www.zotero.org/groups/6693726/items/WQ9TPB86) and verified the publisher abstract. The Oxford institutional PDF attempt did not return a file. The abstract-supported evidence concerns sightings after disturbance. After the Q-19 clarification in 037b1ee, also searched `salmonid trout spawning female angling human disturbance no capture egg retention egg deposition season resumed later brown trout` and `egg retention cutthroat rainbow brown trout disturbance wading angler female retained eggs`. Results included studies of angling capture, flow disturbance and habitat. The bounded search found no seasonal egg deposition per surviving female, including zero deposition, with comparable uncaptured exposed and reference females followed through opportunities to spawn later or elsewhere. [Roberts and White article](https://doi.org/10.1577/1548-8675%281992%29012%3C0450%3AEOAWOS%3E2.3.CO%3B2) · [Roberts thesis](https://scholarworks.montana.edu/bitstreams/29735508-2faf-4280-8a79-003ce3164ab8/download) · [Young and Hayes](https://doi.org/10.1577/M03-177.1)

### DISC-051

- Date, question, route — 2026-12-09, Q-20. Searched `hoot owl restrictions warm water angler compliance fishing afternoon morning displacement creel Montana trout`, `recreational trout angler response temperature hoot owl fishing restrictions observed effort daypart`, and `Dieterman camera anglers day periods covid trout 2024 519`. Read agency rules, the Madison report, and the existing Garvin Brook PDF.
- Outcome — Filed [Skaar, A6ZM2DM4](https://www.zotero.org/groups/6693726/items/A6ZM2DM4), verified agency PDF 2BRINB9Z, SHA-256 3c7d2d07b7f413d97a4c3dfb4583adf71b5b097372eda6ed5852961daa534197. Verified Table 4 and Figure 3 in [Dieterman, UZARZQG5](https://www.zotero.org/groups/6693726/items/UZARZQG5), PDF ANKA7Z4Z. Montana's rule and survey establish restriction and survey timing, with no estimate of compliance or displaced effort. No matched observation of a voluntary warm-afternoon message and angler-hours repartitioned by time or reach was verified. [Madison report](https://fwp.mt.gov/binaries/content/assets/fwp/aboutfwp/councils--committees/madison-river-workgroup/madison-river-report-jan-2022-final.jan21.2022.pdf) · [Garvin Brook report](https://doi.org/10.3996/JFWM-24-027)

### DISC-052

- Date, question, route — 2026-12-09, Q-21. Searched `cutthroat trout population unfished closed streams abundance density size fish per km Vore native cutthroat reference fishable 200 mm Idaho St Joe closed`. Re-read the thesis and Idaho closure report already identified by the project. Used Tables 6–7 in Thurow and Bjornn as closure transect evidence and Vore Table 7 for a closed-reach absolute estimate.
- Outcome — Reused [Vore, FT5FXF99](https://www.zotero.org/groups/6693726/items/FT5FXF99), [Thurow & Bjornn, GTR42T38](https://www.zotero.org/groups/6693726/items/GTR42T38), and [Barabe, CMP87XJE](https://www.zotero.org/groups/6693726/items/CMP87XJE). The Vore PDF remains local under the recorded reproduction terms. Idaho's transect counts and the California hatchery-descended size-stratified estimate were retained as methodological comparisons. No matched Washington series of catchable-size absolute estimates in closed and angled reaches was verified. [Vore source](https://scholarworks.montana.edu/bitstreams/60a65cb8-1844-4c53-9049-67d80ccb43fe/download) · [Thurow and Bjornn source](https://objects.lib.uidaho.edu/fwres/fwres160.pdf) · [Barabe source](https://doi.org/10.51492/cfwj.107.2)

### DISC-053

- Date, question, route — 2026-12-09, Q-22. Searched `resident trout extinction recolonization headwater cutthroat long term marked fish drought turnover Letcher brook trout 58 year study detection` and `cutthroat trout extinction recolonization debris flow long term mark recapture coastal cutthroat Oregon`. Verified the Foster and Letcher protocols, then checked the publisher abstract for the 58-year Michigan series.
- Outcome — Filed [Foster et al., ARTFKPXP](https://www.zotero.org/groups/6693726/items/ARTFKPXP) with verified open PDF R99R36TW, SHA-256 c219f8bdce36650021280af0d6d95a73e1000e609a05cbd219a4c9dc604b685f, and [Letcher et al., Q355IG87](https://www.zotero.org/groups/6693726/items/Q355IG87) with verified public-domain PDF K9PIR4GA, SHA-256 6564864073724f188f152c252380eb8f09b55f6ead66029b62af986c5b515988. Filed [Zorn & Nuhfer, 99N7SXAE](https://www.zotero.org/groups/6693726/items/99N7SXAE) from the publisher abstract. The university route did not yield its PDF. No direct century-scale true extinction or recolonization series was verified. [Foster](https://doi.org/10.1002/ece3.5919) · [Letcher](https://doi.org/10.1371/journal.pone.0001139) · [Zorn and Nuhfer](https://doi.org/10.1093/tafafs/vnag023)

### DISC-054

- Date, question, route — 2026-12-09, Q-19. Retried targeted searches for `salmonid stream trout angler wading human presence spawner without capture female season egg retention spawning delay complete egg deposition observational controls`, `brown trout rainbow trout cutthroat trout retained eggs spawning disturbance repeated spawning female anglers fecundity field control`, and `salmonid spawning interruption females later egg deposition human presence field retained ova`. Checked the primary Atlantic salmon handling experiment against the specified no-capture exposure and full-season egg denominator. Also screened flow-disturbance studies and spawning-observation methods for evidence of later spawning or relocation.
- Outcome — The bounded search verified no treated versus undisturbed comparison of seasonal eggs deposited per surviving female following angler presence or wading without capture, and no null result or uncertainty interval for that endpoint. Filed [Papatheodoulou et al., TEA5BDD6](https://www.zotero.org/groups/6693726/items/TEA5BDD6) as a separate handling analogue. The Glasgow PDF is marked for personal use. Methods and Tables 1–2 and 6–7 describe simulated capture stress and hand-stripped ripe females. The study reports a null comparison for time to ripeness and a smaller size-adjusted stripped clutch in treatment groups. OBS-039 and SYN-016. [Publisher](https://doi.org/10.1139/cjfas-2021-0089) · [University copy](https://eprints.gla.ac.uk/248230/1/248230.pdf)

### DISC-055

- Date, question, route — 2026-12-09, Q-23. Followed the model handoff's `Peace River Mon-2 Task 2c creel survey angler pressure access area` lead to the BC Hydro project archive. Downloaded the May 2024 final report covering July 2022–June 2023 and read the site, expansion and comparison tables. Checked terminology against existing Kelly Creek and Rattlesnake Creek evidence.
- Outcome — Filed [Robichaud et al., TBAQH5GS](https://www.zotero.org/groups/6693726/items/TBAQH5GS), with verified PDF PF3U678X. SHA-256 92f38b325199063649243b06e2da496b1f0a6d54324fcfa1032bf543a3835890. Kept study reach length, unknown effective fished length, expanded zeros and observed zero flights distinct. The 2008–09 study has different spatial coverage and is a candidate temporal check only after matching the footprint. OBS-040. [Final report](https://www.sitecproject.com/sites/default/files/Mon-2-Task-2c-Peace-River-Recreational-Angling-Creel-Survey-2023-Annual-Report.pdf)

### DISC-056

- Date, question, route — 2026-12-09, Q-23. Followed the creel report's references to independent Peace River fish monitoring, checked the 2023 Task 2a indexing report and searched `Population-Scale Movement of Coastal Cutthroat Trout in a Naturally Isolated Stream Network` for a small-stream analogue.
- Outcome — Filed [WSP Canada Inc., UDC5VQVN](https://www.zotero.org/groups/6693726/items/UDC5VQVN). The official PDF contains a reproduction restriction and remains local. OBS-041 tracks which sites and dates were covered and which rainbow trout were recaptured. Reused and cross-filed [Gresswell & Hendricks, NN4NGBQF](https://www.zotero.org/groups/6693726/items/NN4NGBQF) with existing PDF 5QPJ64K3. OBS-042 tracks seasonal displacements at the scale of a prospective access footprint. No creek series was verified that jointly identifies complete fished lengths and hours, catchable-size densities, and persistence in sheltered versus exposed patches across seasons and years. [Task 2a report](https://www.sitecproject.com/sites/default/files/Mon-2%2C%20Task%202a%20Peace%20River%20Large%20Fish%20Indexing%20Survey%202023%20Annual%20Report.pdf) · [Gresswell and Hendricks](https://doi.org/10.1577/T05-196.1)

### DISC-057

- Date, question, route — 2026-12-09, Q-24. Opened the supplied DOI 10.1111/jfb.15748 and read publisher Methods, Results, Figs. 2 and 5 and Tables 1, 3 and 4. Followed the classic case citations and checked the [Elliott monograph locator](https://doi.org/10.1093/oso/9780198546788.001.0001).
- Outcome — Filed [Matte et al., TXT69GUN](https://www.zotero.org/groups/6693726/items/TXT69GUN). Used the full publisher HTML. Attempts at public and UGA Wiley PDF routes did not yield a file. The [data DOI](https://doi.org/10.5061/dryad.4qrfj6qj6) is reported by the authors. The same experiment supports earlier cited growth and survival papers. Treated the Black Brows Beck decline as an analogue reproduced by Matte from Elliott rather than a second extraction of the original field cells. OBS-043. [Matte paper](https://doi.org/10.1111/jfb.15748)

### DISC-058

- Date, question, route — 2026-12-09, Q-24. Searched `resident stream trout brown trout brook trout spawner recruit descending Ricker observed high spawning egg density recruitment` and `Dynamics and regulation of the southern brook trout`. Read the original Pennsylvania and Ball Creek articles and checked the existing Wisconsin Table 25. Used approximate published-package coordinates only for the range of points in Grossman's Fig. 5.
- Outcome — Verified and reused [Sweka & Wagner, GMF37QCB](https://www.zotero.org/groups/6693726/items/GMF37QCB), PDF DCTXXTZ2, and [Baima et al., 6PH2WJFC](https://www.zotero.org/groups/6693726/items/6PH2WJFC), PDF WASFV7P2. Filed [Grossman et al., H67JUISA](https://www.zotero.org/groups/6693726/items/H67JUISA) with verified agency-hosted PDF VF762A2S, SHA-256 b1a5d0db7e40a843977a1a137c471e04a2ca27472db7f56b3221a5292dbea3d5. No Washington resident brood series verified in this pass identified a descending egg-to-autumn limb with reliable origin, coverage, density and covariate information. OBS-044–046. [Sweka and Wagner](https://doi.org/10.1002/tafs.10347) · [Grossman](https://research.fs.usda.gov/download/treesearch/44602.pdf) · [Figure 5 approximation](https://fishr-core-team.github.io/FSAdata/reference/BrookTroutNC.html) · [Trout Creek Table 25](https://pubs.usgs.gov/wri/1982/0023/report.pdf#page=69)

### DISC-059

- Date, question, route — 2026-12-09, Q-25. Signed-in University of Georgia Libraries EBSCO Discovery Service search `"stream trout" AND (creel OR "angler survey") AND (Washington OR Yakima)` returned no results. In ResearchRabbit's WDFW Resident Trout project, screened the first 10 of 848 results for `stream trout creel angler release harvest`. Gard's Sagehen Creek, Borawa's delayed-harvest evaluation, Schill's noncompliance study, and Sanderson's Oatka Creek report are follow-up leads. Detar is already in the group. Excluded hatchery triploid dispersal and telemetry lacking angler observations from this screen.
- Outcome — A separate public search for `Washington WDFW statewide trout angler surveys 1994 2024 catch release streams resident native trout angler practices survey` and `Upper Yakima River Angler Survey 1998 1999 McMichael angler survey Yakima species interactions OSTI` led to WDFW's statewide survey series and a 1995 mainstem survey. Reused and cross-filed 2NCFKJS9. The 2022 participation survey needs question-level comparison, and the 1993 Tonseth report cited by McMichael is identified as internal. OBS-047–048. [Statewide baseline](https://wdfw.wa.gov/sites/default/files/publications/00206/wdfw00206.pdf#page=36) · [2022 survey](https://wdfw.wa.gov/publications/02475) · [1995 Yakima](https://docs.streamnetlibrary.org/BPA_Fish_and_Wildlife/64878-6.pdf#page=140)

### DISC-060

- Date, question, route — 2026-12-09, Q-26. In signed-in UGA EBSCO searched `"Effect of hook type on mortality, trauma, and capture efficiency"` (two unique results, DuBois and Dubielzig and DuBois and Kuklinski) and `"Influence of landing net mesh type"` (one unique result, Lizée et al.). ResearchRabbit DOI lookup `10.1577/M02-171.1` returned zero. Keyword lookup `effect hook type mortality trauma capture efficiency wild stream trout spinners` found the exact paper and the first 10 of 19 results were screened. `landing net mesh handling tissue damage brook trout` found Lizée and the first 10 of 140 were screened. The proceedings and fish culture hits do not directly isolate gear on resident stream trout. Followed the author's publicly readable copy of Lizée and the Washington rule itself.
- Outcome — Reused and cross-filed spinner study NSCJB544. Filed Lizée as QJFTIAVU and verified the first extraction from the author-hosted full text. DuBois and Kuklinski's active-bait study and the distinct Cowlitz study are follow-up leads. The journal's online posting date accounts for ResearchRabbit showing Lizée as 2017. OBS-049–050. [Lizée et al.](https://doi.org/10.1002/nafm.10033) · [Spinner study](https://doi.org/10.1577/M02-171.1) · [Washington gear definitions](https://app.leg.wa.gov/WAC/default.aspx?cite=220-300-160)
