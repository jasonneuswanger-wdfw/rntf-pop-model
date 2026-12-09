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
