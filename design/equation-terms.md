# Equation terms

Each group follows one displayed equation of the [projection law](projection-specification.tex). The last group covers additional symbols introduced in the text. A letter can have different meanings in different parts of the law.

## Correlated survival of eggs in the same redd {#terms-redd-survival}

- $A_{j}$ — **Favorable redd count.** Number of females in the group that draw a favorable redd effect in this brood.
- $n_{j}$ — **Contributing females.** Number in this group with a male present and a positive mean contribution after any egg-deposition loss.
- $p$ — **Mean egg survival.** Probability that a fertilized egg reaches first autumn conditional on the egg count and environment, before drawing redd effects.
- $\tilde{p}$ — **Brood survival probability after redd effects.** Fecundity-weighted chance of surviving for an egg from this realized set of redds.
- $\rho$ — **Within-redd survival correlation.** Correlation of two egg-survival indicators from the same effective redd, conditional on the brood and its environment.
- $w_{j}$ — **Egg weight per female.** Expected fertilized eggs per contributing female in the group after seasonal deposition loss.
- $R$ — **Local recruits.** Number of fertilized eggs that survive to the autumn population.
- $b$ — **Realized egg count.** Total fertilized eggs in this brood.
- $j$ — **Group of females.** Index of females with the same egg contribution and spawning-disturbance status.
- $\operatorname{Binomial}$ — **Binomial draw.** Number of successes in the stated number of conditionally independent trials at the supplied probability.

## Outside supply under a policy {#terms-donor-supply}

- $J_{k x}$ — **Prospective immigrants.** Outside fish of this destination class per modeled reach and autumn under the supplied reference source conditions.
- $\nu_{k x}$ — **Mean prospective supply.** Expected outside candidates in this class per whole modeled unit and year.
- $I_{k x}^{c}$ — **Delivered immigrants.** Fish entering the modeled unit in this policy and destination class after outside survival and delivery.
- $s_{c}$ — **Policy delivery fraction.** Fraction of prospective immigrants that would enter under this policy in the absence of a shared source pulse.
- $\gamma_{k x}^{D}$ — **External pulse survival.** Chance a potential entrant of this class survives the disturbance in supplying habitat, equal to one for a focal-only pulse.
- $\operatorname{Poisson}$ — **Poisson draw.** Nonnegative integer candidate count with the stated conditional mean.
- $\operatorname{Binomial}$ — **Binomial delivery.** Number of candidates entering, with each conditionally retained at the stated probability.

## Environmental history {#terms-environment}

- $Z_{0}$ — **Initial environmental state.** Vector of shared stream conditions at the beginning of a replicate.
- $\mathcal{N}$ — **Multivariate normal distribution.** Distribution of the environmental vector with the stated mean and covariance.
- $\Sigma$ — **Environmental covariance.** Matrix describing joint variation among the supplied environmental dimensions.
- $Z_{t}$, $Z_{t - 1}$ — **Annual environmental state.** Shared stream conditions in the indicated year, including dependence on the previous year.
- $\phi$, $\phi^{2}$ — **Environmental persistence.** Lag-one correlation; its square sets the variance available for new annual innovations.
- $\eta_{t}$ — **Annual environmental innovation.** A new random vector of environmental variation shared across policies.
- $\overset{\mathrm{i} \mathrm{i} \mathrm{d}}{\sim}$ — **Independent annual draws.** Innovations in different years are independently drawn from the same stated distribution.
- $t$ — **Projection year.** This index counts years from the starting population.

## Fishing hours after advice {#terms-season-effort}

- $h_{a}^{\ast}$, $h_{m}^{\ast}$ — **Hours actually fished.** Afternoon or morning angler-hours remaining after the advisory and any same-reach morning transfer.
- $h_{a}$, $h_{m}$ — **Hours on open dates.** Would-be hours assigned to this daypart after applying the open season and before voluntary advice.
- $u$ — **Adherence.** Fraction of affected afternoon hours whose anglers follow the advice.
- $I_{A}$ — **Advice trigger.** One when afternoon water temperature meets or exceeds the user-specified threshold, otherwise zero.
- $v$ — **Shift to morning.** Fraction of displaced hours that anglers move to the morning in the same fishing area.
- $h_{\mathrm{f} \mathrm{o} \mathrm{r} \mathrm{g} \mathrm{o} \mathrm{n} \mathrm{e}}$ — **Foregone angler-hours.** Hours removed by advice that anglers do not reallocate to morning fishing.

## Release mortality and water temperature {#terms-thermal-release}

- $d$ — **Mortality after release.** Probability that this landing causes death conditional on release and the supplied capture conditions.
- $T_{w}$ — **Exposure temperature.** Water temperature in degrees Celsius assigned to this fishing daypart.
- $d_{0}$ — **Reference release mortality.** Fishing-attributable death probability per release for this gear and fish class at the reference temperature.
- $\beta_{T}$ — **Thermal slope.** Change in log odds of death per release for each one-degree Celsius change in water temperature.
- $T_{0}$ — **Reference temperature.** Water temperature in degrees Celsius at which the specified baseline release mortality applies.

- $\beta_{R}$ — **Recovery-warming slope.** Additional change in log odds of death per degree Celsius of warming after a morning release during the warm dates.
- $T_{R}$ — **Recovery temperature.** Scenario water temperature after a warm-morning release, set to capture temperature for other releases.

## Catchability and mortality across fishing hours {#terms-daypart-catch}

- $\bar{q}$ — **Effective gear catchability.** Landings per reference fish per unit of effort density (angler-hours per fished kilometre), averaged across actual fishing hours.
- $q_{0}$ — **Cool-hour catchability.** Reference gear landing rate per fish per unit of effort density in cool water.
- $h_{j}$ — **Daypart effort.** Angler-hours actually fished in this warm or cool morning or afternoon for the given gear and window.
- $k_{j}$ — **Relative catchability.** Multiplier on cool-hour gear catchability at the same vulnerable density.
- $d_{j}$ — **Daypart release mortality.** Fishing-attributable probability of death per release of a fish of this class under this exposure.
- $\bar{d}$ — **Encounter-weighted release mortality.** Mean probability of death per release, weighting by relative catchability times hours.
- $j$ — **Fishing daypart.** One warm or cool morning or afternoon stratum in the window.

## Landing intensity {#terms-encounter}

- $\lambda_{i x g}$ — **Landing intensity.** Expected landing events for one continuously available fish in this size, sex and gear class during the window, including repeat landings.
- $v_{i x g}$ — **Relative capture vulnerability.** Relative probability of landing an available fish compared with the reference class for this gear.
- $L_{g}^{f}$ — **Fished length.** Kilometres of stream fished by this gear within the population.

## Lethal fishing hazards {#terms-lethal}

- $r_{i x g}$ — **Retention probability.** The probability that a landed fish is retained under the supplied rule and behavior.
- $\ell_{i g}$ — **Legal retention indicator.** One when a fish of this size may legally be retained by this gear and zero when it is protected.
- $b_{i x g}^{L}$ — **Retention if legal.** Probability that an angler keeps a landed fish of this class when retention is legal.
- $b_{i x g}^{U}$ — **Retention if protected.** Probability of retaining a landed fish of this class despite legal protection.
- $H_{i x}^{K}$ — **Retention hazard.** Integrated hazard that a fish exits the population through retention during the window.
- $g$ — **Fishing gear.** This index selects a gear and fishing-area stratum in the window.
- $\lambda_{i x g}$ — **Landing intensity.** Expected landing events for one continuously available fish in this size, sex and gear class during the window, including repeat landings.
- $H_{i x}^{D}$ — **Release-death hazard.** Integrated hazard that a fish dies following a released landing during this window.

## Competing fates {#terms-fates}

- $U$ — **Fish surviving the window.** The fish in the starting cell that remain alive after fishing and background mortality.
- $K$ — **Retained fish.** Number of landings that remove a fish through harvest.
- $D$ — **Deaths following release.** Number of fish that die from a released landing in the indicated window or gear.
- $B$ — **Background deaths.** Number of fish dying from causes other than capture or retention in the fishing window.
- $n$ — **Fish initially at risk.** The number of living fish in the indexed cell at the beginning of this fishing window.
- $s$ — **Survival through a fishing window.** The probability a starting fish survives all fishing and background hazards in the indicated window.
- $H^{K}$ — **Retention hazard.** Integrated hazard that a fish exits the population through retention during the window.
- $\psi$ — **Mean time alive per fish.** At integrated hazard H, this factor is the expected fraction of the window lived by a starting fish.
- $H$ — **Total exit hazard.** Sum of the integrated hazards for harvest, release death and background death.
- $H^{D}$ — **Release-death hazard.** Integrated hazard that a fish dies following a released landing during this window.
- $H^{B}$ — **Background hazard.** The integrated hazard of death from causes other than fishing during the specified window.

## Expected landings {#terms-catch-mean}

- $\mathbb{E}$ — **Expected value.** Average the specified outcome over the random draws named in the conditioning expression.
- $C_{g}$ — **Landing events.** The number of landings by a gear, including repeated captures of the same fish.
- $n$ — **Fish initially at risk.** The number of living fish in the indexed cell at the beginning of this fishing window.
- $\lambda_{i x g}$ — **Landing intensity.** Expected landing events for one continuously available fish in this size, sex and gear class during the window, including repeat landings.
- $\psi$ — **Mean time alive per fish.** At integrated hazard H, this factor is the expected fraction of the window lived by a starting fish.
- $H$ — **Total exit hazard.** Sum of the competing hazards that end a fish’s exposure to fishing.

## Landing events {#terms-catch-events}

- $\mathcal{A}$ — **Total fish-time.** The time lived during this window summed over the starting fish, in fish-windows.
- $U$ — **Fish surviving the window.** The fish in the starting cell that remain alive after fishing and background mortality.
- $j$ — **Fish exiting the window.** This index identifies an individual whose life in the window ends before its close.
- $n$ — **Fish initially at risk.** The number of living fish in the indexed cell at the beginning of this fishing window.
- $T_{j}$ — **Time to exit.** Fraction of the fishing window lived before the death or retention of the indexed individual.
- $C_{g}^{0}$ — **Survived release events.** Landings by this gear after which the fish is released and survives the event.
- $\lambda_{g}$ — **Landing intensity.** Expected landing events for one continuously available fish in this size, sex and gear class during the window, including repeat landings.
- $r_{g}$ — **Retention probability.** The probability that a landed fish is retained under the supplied rule and behavior.
- $d_{g}$ — **Mortality conditional on release.** The probability that a released fish dies as a consequence of that release under the specified conditions.
- $C_{g}$ — **Landing events.** The number of landings by a gear, including repeated captures of the same fish.
- $K_{g}$ — **Retained fish.** Number of landings that remove a fish through harvest.
- $D_{g}$ — **Deaths following release.** Number of fish that die from a released landing in the indicated window or gear.

## Distinct fish landed {#terms-distinct-landings}

- $\Lambda_{i x}$ — **Total landing intensity.** The sum of the landing intensities over gears for a continuously available fish in this class.
- $g$ — **Fishing gear.** This index selects a gear and fishing-area stratum in the window.
- $\lambda_{i x g}$ — **Landing intensity.** Expected landing events for one continuously available fish in this size, sex and gear class during the window, including repeat landings.
- $\mathbb{E}$ — **Expected value.** Average the specified outcome over the random draws named in the conditioning expression.
- $C_{i x}^{\mathrm{d} \mathrm{i} \mathrm{s} \mathrm{t} \mathrm{i} \mathrm{n} \mathrm{c} \mathrm{t}}$ — **Distinct fish landed.** Number of different starting fish in this class landed at least once during this window.
- $n$ — **Fish initially at risk.** The number of living fish in the indexed cell at the beginning of this fishing window.
- $\mathrm{rates}$ — **Conditional rates.** Evaluate this calculation at the specified fishing and biological rates.
- $\psi$ — **Mean time alive per fish.** At integrated hazard H, this factor is the expected fraction of the window lived by a starting fish.
- $H_{i x}^{B}$ — **Background hazard.** The integrated hazard of death from causes other than fishing during the specified window.

## Breeding participation {#terms-spawn}

- $P_{i x}$, $P_{i F}$, $P_{j M}$ — **Participating fish.** Fish of the indicated size and sex that are alive and participate in the spring spawning season.
- $U_{i x}^{-}$ — **Surviving fish in a class.** Residents in the indicated size and sex class after the pre-spawn or post-spawn mortality window.
- $j$, $i$ — **Source size class.** The sum or product runs over the indicated starting size classes.

## Mean spawning females {#terms-spawner-mean}

- $\mathbb{E}$ — **Expected value.** Average the specified outcome over the random draws named in the conditioning expression.
- $S_{t}$ — **Spawning females.** Number of participating females with a participating male present in the indicated spring and management scenario.
- $N_{t}$, $N_{t i F}$, $N_{t i M}$ — **Starting resident abundance.** Number of living residents in the specified size, sex, population and year, summed over indices that are omitted.
- $\mathrm{rates}$ — **Conditional rates.** Evaluate this calculation at the specified fishing and biological rates.
- $i$ — **Source size class.** The sum or product runs over the indicated starting size classes.
- $s_{i F}^{-}$, $s_{i M}^{-}$ — **Survival through a fishing window.** The probability a starting fish survives all fishing and background hazards in the indicated window.
- $m_{i F}$, $m_{i M}$ — **Spring participation probability.** Probability a surviving fish of the indicated size and sex participates this spring, including maturity and skipped spawning.

## Eggs and recruitment {#terms-recruit}

- $B_{e}$ — **Fertilized eggs.** Number of fertilized eggs contributed by the local breeding females in the brood year after any disturbance effect.
- $S$ — **Breeding females.** Spawning counts by class on which the conditional egg-production law depends.
- $i$ — **Source size class.** The sum or product runs over the indicated starting size classes.
- $f_{i}$ — **Egg contribution per breeder.** Expected fertilized eggs from one participating female of the specified size when a mate is available and spawning is undisturbed.
- $S_{i}$ — **Breeding females in a class.** Number of females of the indicated size and location that participate while a mate is available.
- $p_{R}$ — **Egg-to-entry probability.** Chance a fertilized egg yields a local recruit at the specified egg abundance and habitat size.
- $b$ — **Realized egg count.** The particular nonnegative egg count at which the survival or recruitment function is evaluated.
- $\kappa$ — **Recruitment ceiling per kilometre.** Upper limit on mean entrants per cohort per habitat kilometre under the recruitment feedback law.
- $R$ — **Local recruits.** Locally produced fish surviving from fertilized eggs to entry into the annual resident population.
- $\mu_{R}$ — **Mean recruitment at an egg count.** Expected local recruits at the given number of fertilized eggs and the specified early survival and density feedback.
- $\mathbb{E}$ — **Expected value.** Average the specified outcome over the random draws named in the conditioning expression.

## Access pressure {#terms-access-pressure}

- $f$ — **Higher-use fraction of fished length.** Share of each gear footprint assigned to higher-use water, also the entry probability for each initial fish, new recruit or immigrant.
- $c$ — **Fishing concentration.** Fraction of hours that shifts from lower-use to higher-use water relative to uniform fishing over the footprint.
- $w$ — **Higher-use share of angler-hours.** Fraction of realized hours of this gear and fishing window allocated to higher-use water.
- $m_{\mathrm{H}}$ — **Higher-use intensity multiplier.** Landing or disturbance intensity per fish in higher-use water divided by its value under uniform fishing.
- $m_{\mathrm{L}}$ — **Lower-use intensity multiplier.** Landing or disturbance intensity per fish in lower-use water divided by its value under uniform fishing.

## Access-class fidelity {#terms-access-fidelity}

- $\rho$ — **Annual access fidelity.** Probability a returning resident keeps its prior class before the remaining residents draw a class again.
- $f$ — **Higher-use allocation probability.** Probability of higher-use water for a resident redistributing at the autumn boundary.
- $P_{\mathrm{HL}}$ — **Higher- to lower-use transition.** Probability a higher-use resident switches to lower-use water at the annual boundary.
- $P_{\mathrm{LH}}$ — **Lower- to higher-use transition.** Probability a lower-use resident switches to higher-use water at the annual boundary.

## Ricker recruitment {#terms-ricker}

- $p_{R}$ — **Ricker egg-to-entry probability.** Probability that one fertilized egg produces a resident recruit by its first autumn at the given egg density.
- $\alpha$ — **Low-density egg survival.** Egg-to-autumn survival probability in the limit as egg density approaches zero.
- $b$ — **Realized fertilized eggs.** Number of fertilized eggs in one brood across the whole resident habitat.
- $\kappa$ — **Peak recruitment density.** Maximum conditional mean autumn recruits per cohort per kilometre of resident habitat under the Ricker curve.
- $L_{p}$ — **Population habitat length.** Kilometres of habitat accessible to the resident population.
- $\mathrm{e}$ — **Euler's number.** Base of the natural logarithm, approximately 2.71828.

## Seasonal fecundity {#terms-realized-fecundity}

- $p_{r}$ — **Probability of disturbance.** Chance a breeding female in this reach experiences at least one angler disturbance over the season.
- $a_{D}$ — **Exposure per angler-hour.** Assumed rate of disturbance for a breeding female per angler-hour overlapping her spawning habitat.
- $H_{r}$ — **Spawning exposure hours.** Realized angler-hours in this reach that overlap the local spawning window of this brood.
- $X_{i r}$, $X$ — **Exposed breeding females.** Count of distinct breeding females exposed to angler activity; a capture is not required.
- $S_{i r}$ — **Breeding females in a class.** Number of females of the indicated size and location that participate while a mate is available.
- $\mathbb{E}$ — **Expected value.** Average the specified outcome over the random draws named in the conditioning expression.
- $B_{e}$ — **Fertilized eggs.** Number of fertilized eggs contributed by the local breeding females in the brood year after any disturbance effect.
- $S$ — **Breeding females.** Spawning counts by class on which the conditional egg-production law depends.
- $i$ — **Source size class.** The sum or product runs over the indicated starting size classes.
- $r$ — **Spawning reach.** This index locates the breeding females and the angler-hours they experience.
- $f_{i}$ — **Egg contribution per breeder.** Expected fertilized eggs from one participating female of the specified size when a mate is available and spawning is undisturbed.
- $\delta$ — **Loss of seasonal fecundity.** Fraction of the whole season’s egg contribution forgone by an exposed female after any later compensation.

## Recruit entry {#terms-entry}

- $R_{k x}$ — **Recruits in a class.** New local recruits allocated to the indicated entry size and sex.
- $k$ — **Destination size class.** This index identifies a fork-length band after recruitment or growth.
- $x$ — **Sex.** The model follows females and males separately through survival, growth and spawning.
- $R$ — **Local recruits.** Locally produced fish surviving from fertilized eggs to entry into the annual resident population.
- $\pi_{k x}$ — **Recruit class probability.** Probability that a newly entered fish belongs to the indicated joint fork-length and sex class.

## Growth and emigration {#terms-growth}

- $A_{i k x}$ — **Locally remaining older fish.** Older survivors of sex x that move from starting size i to destination size k inside the population.
- $k$ — **Destination size class.** This index identifies a fork-length band after recruitment or growth.
- $O_{i x}$ — **Live emigrants.** Older surviving fish from this starting size and sex that leave the resident unit.
- $U_{i x}^{+}$ — **Surviving fish in a class.** Residents in the indicated size and sex class after the pre-spawn or post-spawn mortality window.
- $e_{i x}$ — **Probability of emigration.** Annual probability that a resident of this length and sex, alive after the fisheries, leaves the focal unit alive and remains outside at autumn accounting.
- $G_{i k x}$ — **Growth transition probability.** Chance that a resident survivor moves from its starting length class to the indicated destination class.

## Next resident population {#terms-census}

- $V_{k x}$ — **Locally produced and surviving fish.** Fish present in this class after growth and recruitment and before the environmental disturbance.
- $i$ — **Source size class.** The sum or product runs over the indicated starting size classes.
- $A_{i k x}$ — **Locally remaining older fish.** Older survivors of sex x that move from starting size i to destination size k inside the population.
- $R_{k x}$ — **Recruits in a class.** New local recruits allocated to the indicated entry size and sex.
- $W_{k x}$ — **After-disturbance survivors.** Fish of this class surviving the population disturbance before external arrivals.
- $\gamma_{k x}$ — **Survival of a population disturbance.** Survival at the additional environmental disturbance, equal to one in years without that event.
- $N_{t + 1 , k x}$ — **Next resident abundance.** Number of fish in the indicated class after local survival, recruit entry, a possible disturbance and arrivals.
- $I_{k x}$ — **Arrivals.** Fish arriving from outside the population into this length and sex class.

## Expected next population {#terms-step-mean}

- $\mathbb{E}$ — **Expected value.** Average the specified outcome over the random draws named in the conditioning expression.
- $N_{t + 1 , k x}$ — **Next resident abundance.** Number of fish in the indicated class after local survival, recruit entry, a possible disturbance and arrivals.
- $N_{t}$, $N_{t i x}$ — **Starting resident abundance.** Number of living residents in the specified size, sex, population and year, summed over indices that are omitted.
- $\mathrm{rates}$ — **Conditional rates.** Evaluate this calculation at the specified fishing and biological rates.
- $\gamma$, $\gamma_{k x}$ — **Survival of a population disturbance.** Survival at the additional environmental disturbance, equal to one in years without that event.
- $i$ — **Source size class.** The sum or product runs over the indicated starting size classes.
- $s_{i x}^{-}$, $s_{i x}^{+}$ — **Survival through a fishing window.** The probability a starting fish survives all fishing and background hazards in the indicated window.
- $e_{i x}$ — **Probability of emigration.** Annual probability that a resident of this length and sex, alive after the fisheries, leaves the focal unit alive and remains outside at autumn accounting.
- $G_{i k x}$ — **Growth transition probability.** Chance that a resident survivor moves from its starting length class to the indicated destination class.
- $\pi_{k x}$ — **Recruit class probability.** Probability that a newly entered fish belongs to the indicated joint fork-length and sex class.
- $\mu_{R}$ — **Mean recruitment at an egg count.** Expected local recruits at the given number of fertilized eggs and the specified early survival and density feedback.
- $B_{e}$ — **Fertilized eggs.** Number of fertilized eggs contributed by the local breeding females in the brood year after any disturbance effect.
- $\nu_{k x}$ — **Mean external arrivals.** Expected number of outside-origin residents in this class entering at autumn, in fish per whole focal unit per year.

## Age comparator {#terms-age}

- $n_{a i x}$ — **Temporary age and size counts.** Fish of the indicated age, length and sex assigned for fishing and spawning.
- $i$ — **Source size class.** The sum or product runs over the indicated starting size classes.
- $N_{t a x}$ — **Resident count at age.** Number of fish of the specified age and sex at the annual boundary.
- $K_{i \mid a x}$ — **Length conditional on age.** Probability of a length band for fish of the indicated age and sex.
- $a_{\mathrm{d} \mathrm{e} \mathrm{s} \mathrm{t}}$ — **Destination age.** Age assigned to an older survivor at the next boundary, with the terminal age class pooled.
- $a$ — **Age class.** Age of the surviving resident before annual advancement.
- $A$ — **Terminal age class.** Highest age class, which also holds older survivors.

## Catch-limited exposure {#terms-saturated}

- $V_{g}^{f}$ — **Available fish density.** Availability- and vulnerability-weighted fish per fished kilometre.
- $i$ — **Source size class.** The sum or product runs over the indicated starting size classes.
- $x$ — **Sex.** The model follows females and males separately through survival, growth and spawning.
- $v_{i x g}$ — **Relative capture vulnerability.** Relative probability of landing an available fish compared with the reference class for this gear.
- $n_{i x}$ — **Starting fish in a class.** Number of living fish at the beginning of this fishing window by size and sex.
- $L_{g}^{f}$ — **Fished length.** Kilometres of stream fished by this gear within the population.
- $\lambda_{i x g}^{\mathrm{s} \mathrm{a} \mathrm{t}}$ — **Catch-limited intensity.** Landing intensity after reducing catchability at high available fish density.
- $\lambda_{i x g}$ — **Landing intensity.** Expected landing events for one continuously available fish in this size, sex and gear class during the window, including repeat landings.
- $K_{g}^{f}$ — **Half-saturation density.** Available fish per fished kilometre at which encounter intensity is half its proportional value.

## Density and growth {#terms-growth-density}

- $G_{i k x}^{\ast}$ — **Adjusted growth probability.** Probability of this size transition after adjusting its odds for the designated competitor density and normalizing the row.
- $G_{i k x}^{0}$, $G_{i h x}^{0}$ — **Baseline growth weight.** Reference transition weight used before density-dependent upward growth is applied.
- $\beta$ — **Growth sensitivity to density.** Coefficient in kilometres per weighted competing fish controlling the effect of crowding on upward transition odds.
- $W_{i k}$, $W_{i h}$ — **Growth weight multiplier.** Factor applied to a supported destination from this source band, equal to one for stasis and for unaffected source bands.
- $i$ — **Source size class.** The sum or product runs over the indicated starting size classes.
- $\mathcal{J}$ — **Juvenile size classes.** The fork-length bands whose upward transitions respond to competitor density.
- $k$ — **Destination size class.** This index identifies a fork-length band after recruitment or growth.
- $h$ — **Possible destination size.** Summation index covering every size destination in the growth row.

- $F$ — **Upward-growth odds multiplier.** Ratio of upward versus stasis weights at the supplied density relative to their reference odds.
- $D$ — **Post-fishing competitor density.** Juvenile fish or the weighted sum of designated competitor classes surviving summer fishing, per kilometre of resident habitat.
- $D_{\mathrm{r} \mathrm{e} \mathrm{f}}$ — **Reference competitor density.** Density in the same weighted fish per habitat kilometre at which the supplied transition row applies.

## Density and juvenile survival {#terms-survival-density}

- $D_{t}^{c}$ — **Starting juvenile density.** Number in the designated juvenile classes per habitat kilometre for this scenario and year.
- $j$ — **Source size class.** The sum or product runs over the indicated starting size classes.
- $\mathcal{J}$ — **Juvenile size classes.** The set of fork-length bands defined as juveniles for survival feedback.
- $x$ — **Sex.** The model follows females and males separately through survival, growth and spawning.
- $N_{p t j x}^{c}$ — **Starting resident abundance.** Number of living residents in the specified size, sex, population and year, summed over indices that are omitted.
- $H_{i x}^{B , -}$ — **Pre-spawn background hazard.** Background death hazard after adjusting for the scenario’s juvenile density.
- $H_{i x , \mathrm{r} \mathrm{e} \mathrm{f}}^{B , -}$ — **Reference background hazard.** Pre-spawn background death hazard at the stated reference density.
- $D_{\mathrm{r} \mathrm{e} \mathrm{f}}$ — **Reference juvenile density.** Juveniles per habitat kilometre at which the baseline survival hazard applies.

## Movement between reaches {#terms-reach-exchange}

- $M_{r h , i x}$ — **Movement counts.** Survivors from origin reach r allocated to destination h for the indicated size and sex.
- $h$ — **Destination reach.** A receiving reach or, where allowed, the external exit.
- $n_{r i x}$ — **Fish before movement.** Residents in this reach and class immediately before the movement event.
- $P_{r h , i x}$ — **Movement probability.** Probability of destination h for an occupant of reach r in this class.
- $n'_{hix}$ — **Fish after movement.** Fish present in the destination reach and class following redistribution and external arrivals.
- $r$ — **Origin reach.** Reach from which the resident moves at this exchange event.
- $I_{h i x}^{\mathrm{e} \mathrm{x} \mathrm{t}}$ — **Outside arrivals to a reach.** Specified fish entering a receiving reach from beyond the modeled boundary.
- $\partial$ — **External exit.** Destination for a fish leaving the modeled network.

## Resident outcomes {#terms-resident-outcomes}

- $P_{T}$ — **Risk by the horizon.** Chance an initially occupied population first becomes empty by the chosen year. The event is extinction only in a closed population.
- $\mathbb{P}$ — **Probability.** The chance of the specified event under the supplied population, policy and model assumptions.
- $t$ — **Projection year.** This index counts years from the starting population.
- $T$ — **Projection horizon.** The number of projected years in this comparison.
- $N_{t}$, $N_{0}$ — **Whole population abundance.** All resident fish after recruitment in a year, including the starting year when the index is zero.
- $F_{t}$ — **Percentage of catchable reference.** Mean catchable density as a percentage of the supplied capacity or finite-year unfished reference.
- $\mathbb{E}$ — **Expected value.** Average the specified outcome over the random draws named in the conditioning expression.
- $C_{t}$ — **Catchable fish.** Number of residents with fork length at or above the selected class boundary.
- $K_{t}$ — **Catchable reference density.** A positive supplied capacity or the mean same-year catchable fish per kilometre in the matched no-fishing projection.
- $U_{t}$ — **Landings per angler-hour.** Total landing events divided by total realized fishing hours for the same water, time and simulation paths.
- $A_{t}$ — **Annual landings.** All landing events during the stated year, including released fish and repeat captures.
- $H_{t}$ — **Realized fishing effort.** Total angler-hours actually fished during the stated year after rules and behavior are applied.

## Field observations {#terms-observation}

- $Y_{i x , l}$ — **Detected and classified fish.** Fish from the source size and sex class recorded in the stated survey category.
- $l$ — **Survey category.** Category assigned by the observation protocol.
- $Y_{i x , \mathrm{u} \mathrm{n} \mathrm{s} \mathrm{e} \mathrm{e} \mathrm{n}}$ — **Unobserved residents.** Members of the true class that the survey does not record.
- $N_{t i x}$ — **Starting resident abundance.** Number of living residents in the specified size, sex, population and year, summed over indices that are omitted.
- $h_{i x}$ — **Footprint coverage.** Chance a fish of this class occupies the footprint sampled by the survey.
- $p_{i x}$ — **Detection given presence.** Chance of observing a fish that is in the sampled footprint.
- $M_{i x , l}$ — **Survey classification.** Probability of recording an observed fish from the true class in the indicated survey category.
- $Y_{l}$ — **Recorded count.** Observed fish in a survey category, summed over their true size and sex.
- $i$ — **Source size class.** The sum or product runs over the indicated starting size classes.
- $x$ — **Sex.** The model follows females and males separately through survival, growth and spawning.

## Low-spawner threshold {#terms-contrast}

- $\tau^{c}$ — **First low-spawner spring.** First projected spring with fewer than the specified number of spawning females under this scenario.
- $t$ — **Projection year.** This index counts years from the starting population.
- $T$ — **Projection horizon.** The number of projected years in this comparison.
- $S_{t}^{c}$, $S_{T - 1}^{1}$, $S_{T - 1}^{0}$ — **Spawning females.** Number of participating females with a participating male present in the indicated spring and management scenario.
- $r_{T}^{c}$, $r_{T}$, $r_{T}^{1}$, $r_{T}^{0}$ — **Low-spawner risk.** Probability of crossing the specified female-spawner threshold at least once by the horizon in the indicated policy.
- $\mathbb{P}$ — **Probability.** The chance of the specified event under the supplied population, policy and model assumptions.
- $\Delta$ — **Paired difference.** Alternative minus reference for the quantity that follows.
- $S$ — **Last-spring spawner contrast operand.** The spawner quantity in the difference of mean female spawner counts between policies.
- $\mathbb{E}$ — **Expected value.** Average the specified outcome over the random draws named in the conditioning expression.

## Terms introduced in the text {#context-quantities}

- $p$ — **Population index.** The resident stream population or demographic unit being projected.
- $c$ — **Policy index.** The fishing policy applied to this member of the paired comparison.
- $F$ — **Female.** The female sex class carried through recruitment, growth and reproduction.
- $M$ — **Male.** The male sex class carried through recruitment, growth and reproduction.
- $J$ — **Number of length classes.** Number of fork-length bands in this population model. The largest band has no upper edge.
- $N_{ptix}^{c}$ — **Resident state for a policy.** Number of living residents of a given sex and fork-length class in a population, at an annual boundary under a specified policy.
- $\theta$ — **Shared biological parameters.** Set of biological coefficients held in common between policies for an outer draw.
- $u_p$ — **Persistent population traits.** Traits of the named stream population shared between policies and retained across projected years.
- $N_{p0}$ — **Starting population.** The entire starting array of resident counts in this stream. Both policies receive the same draw.
- $h_p$ — **Population archetype.** The supplied stream setting used to condition the distribution of persistent population traits.
- $v_0$ — **Baseline positive rate.** Rate under the reference environmental conditions, before applying the annual environmental multiplier.
- $b^\top$ — **Environmental response coefficients.** Row of coefficients multiplying the shared environmental state to give a change in log rate or log odds.
- $b_k^\top$ — **Environmental response of a growth destination.** Row of coefficients determining how the annual environment changes the relative weight of growth destination k.
- $u$ — **Elapsed fraction of the fishing window.** Fraction of the fishing window elapsed when evaluating the distribution of exit time.
- $e^{-Hu}$ — **Survival to the specified time.** Probability of remaining alive through the given fraction of a window with constant competing hazards.
- $e^{-H}$ — **Survival through the entire window.** Probability of escaping all competing causes of death over the complete fishing window.
- $c_{kx}$ — **Survival during a population disturbance.** Probability that a locally surviving or newly recruited fish in this destination class lives through an environmental mortality event.
- $\alpha_\ast$ — **Reference egg survival in a juvenile alternative.** Egg-to-entry probability obtained at the reference egg count when compensation is assigned to later juvenile growth or survival.
- $D_{J}$ — **Juvenile density after fishing.** Post-spawn survivors in the designated juvenile bands per kilometre of accessible habitat.
- $G^0$ — **Growth matrix at reference density.** Conditional growth probabilities among supported length destinations at the supplied reference density.
- $\mathbb R$ — **Real-valued coefficient support.** All finite real values are admissible for the juvenile-density coefficient of the log mortality hazard.
- $b_{\rm ref}$ — **Reference egg count.** Fixed egg count at which early survival is evaluated in the alternative that places density feedback after recruitment.
- $M$ — **Survey classification matrix.** For each true size and sex, a row gives the probabilities of recording a detected fish in the possible survey categories.
- $\varnothing$ — **Empty set of crossings.** No projected spring has yet met the defined crossing condition.
- $\infty$ — **No finite crossing time.** A trajectory that never crosses the threshold in the projected years has no finite first crossing.
