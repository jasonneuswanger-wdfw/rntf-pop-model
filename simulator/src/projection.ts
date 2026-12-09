import { accessAllocation, defaultAccess, fishWindow } from './fishing.ts';
import { reachWindow } from './reaches.ts';
import { stream } from './rng.ts';
import { covarianceFactor } from './validation.ts';
import { cacheRunSchedules, fishingSchedule } from './seasons.ts';
import type {
  Environment,
  OuterDraw,
  Pair,
  Policy,
  RecruitmentShape,
  Scenario,
  YearRecord,
} from './types.ts';

const sum = (row: readonly number[]) => row.reduce((a, b) => a + b, 0);
const zeros = (n: number) => Array<number>(n).fill(0);
function count(n: number, process: string) {
  if (!Number.isSafeInteger(n) || n < 0)
    throw new Error(process + ' produced a count outside the exact integer range: ' + n);
  return n;
}
function finite(value: number, process: string) {
  if (!Number.isFinite(value))
    throw new Error(
      process + ' exceeds the supported numerical range. Inspect the scenario rates and density feedback.',
    );
  return value;
}
function dot(x: number[], y: number[]) {
  return x.reduce((v, a, i) => v + a * y[i], 0);
}
/** Females sharing the same expected egg contribution and disturbance class. */
interface SpawningGroup {
  females: number;
  eggsPerFemale: number;
  cell: number;
  exposed: number;
}

/** Conditional egg survival after averaging the independent maternal effects over egg allocations. */
export function reddSurvivalProbability(
  groups: SpawningGroup[], p: number, correlation: number, drawGood: (g: SpawningGroup) => number,
) {
  if (correlation === 0 || p === 0 || p === 1) return p;
  let goodEggWeight = 0, totalEggWeight = 0;
  for (const group of groups) {
    totalEggWeight += group.eggsPerFemale * group.females;
    goodEggWeight += group.eggsPerFemale * drawGood(group);
  }
  if (!(totalEggWeight > 0)) throw new Error('Positive egg count requires a contributing female.');
  const strength = Math.sqrt(correlation);
  return (1 - strength) * p + strength * (goodEggWeight / totalEggWeight);
}
function shiftProbability(p: number, offset: number) {
  if (p === 0 || p === 1) return p;
  const z = Math.log(p) - Math.log1p(-p) + offset;
  return z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z));
}
export function eggSurvival(
  alpha: number,
  eggs: number,
  capacity: number,
  shape: RecruitmentShape = 'beverton-holt',
) {
  if (alpha === 0 || eggs === 0) return alpha;
  if (shape === 'ricker') return alpha * Math.exp(-((alpha * eggs) / capacity) / Math.E);
  return alpha / (1 + alpha * (eggs / capacity));
}
export function juvenileHazard(base: number, density: number, reference: number, slope: number) {
  if (base === 0) return 0;
  return finite(base * Math.exp(slope * (density - reference)), 'Background hazard');
}
function rateMultiplier(loadings: number[], z: number[]) {
  return finite(Math.exp(dot(loadings, z)), 'Environmental response');
}

const factors = new WeakMap<Environment, number[][]>();
export function outerInputs(s: Scenario, outer: number): OuterDraw {
  if (s.outerBank.length === 1) return s.outerBank[0];
  const u = stream(s.run.seed, outer, 0, 0, 0, 1, 0, 0, 1).uniform();
  let mass = 0,
    choice = s.outerBank[0];
  for (const item of s.outerBank) {
    if (item.weight > 0) choice = item;
    mass += item.weight;
    if (u < mass) break;
  }
  return choice;
}
function forcing(s: Scenario, outer: number, inner: number) {
  const { environment: e } = s;
  let factor = factors.get(e);
  if (!factor) {
    factor = covarianceFactor(e.covariance);
    factors.set(e, factor);
  }
  const choice = outerInputs(s, outer);
  let previous = zeros(factor.length);
  return Array.from({ length: s.run.years }, (_, t) => {
    let z: number[];
    if (e.history) z = e.history[t];
    else {
      const noise = stream(s.run.seed, outer, inner, t, 0, 2, 0, 0, 2);
      const independent = factor!.map(() => noise.normal());
      z = factor!.map((row, i) => {
        const innovation = dot(row, independent);
        return t === 0 ? innovation : e.phi * previous[i] + Math.sqrt(1 - e.phi ** 2) * innovation;
      });
    }
    previous = z;
    const q = s.biology.disturbanceProbability;
    const event = q === 1 || (q > 0 && stream(s.run.seed, outer, inner, t, 0, 3, 0, 0, 2).uniform() < q);
    const arrivals = s.model.structure === 'age' ? s.age.arrivals : s.biology.arrivals;
    const incoming =
      s.arrivalHistory?.[t] ??
      arrivals.map((v, c) => (v === 0 ? 0 : stream(s.run.seed, outer, inner, t, 0, 4, c, 0, 2).poisson(v)));
    return { z, choice, event, incoming };
  });
}
interface AnnualForcing {
  z: number[];
  choice: OuterDraw;
  event: boolean;
  incoming: number[];
}
type RngAt = (process: number, cell?: number, sub?: number) => ReturnType<typeof stream>;

function lengthsFromAge(ageSex: number[], s: Scenario, rng: RngAt): number[] {
  const cells = s.population.initial.length;
  const out = zeros((ageSex.length / 2) * cells);
  for (let a = 0; a < ageSex.length / 2; a++)
    for (let x = 0; x < 2; x++) {
      const n = ageSex[a * 2 + x];
      if (n === 0) continue;
      const lengths = rng(41, a * 2 + x).multinomial(n, s.age.lengthAtAge[a][x]);
      lengths.forEach((v, i) => {
        out[a * cells + 2 * i + x] = v;
      });
    }
  return out;
}
function collapse(state: number[], cells: number): number[] {
  const r = zeros(cells);
  state.forEach((n, c) => {
    r[c % cells] += n;
  });
  return r;
}
function countsByBand(cells: number[]): number[] {
  return cells.filter((_, i) => i % 2 === 0).map((n, b) => n + cells[b * 2 + 1]);
}
export function adjustedGrowth(row: number[], sourceBand: number, s: Scenario, density: number) {
  const b = s.biology;
  const older = s.model.olderGrowth;
  const applies = older ? older.sourceBands.includes(sourceBand)
    : s.model.feedback === 'growth' && b.juvenileBands[sourceBand];
  if (!applies) return row;
  const slope = older?.slope ?? b.growthSlope;
  const reference = older?.referenceDensity ?? b.referenceDensity;
  if (slope === 0 || density === reference) return row;
  const factor = finite(
    (1 + slope * reference) / (1 + slope * density),
    'Density-dependent growth',
  );
  const weights = row.map((v, k) => (k > sourceBand ? v * factor : v));
  const total = sum(weights);
  if (!(total > 0)) throw new Error('Density-adjusted growth row has no supported destination.');
  return weights.map((v) => v / total);
}

export function initialState(s: Scenario, draw: OuterDraw): number[] {
  const cells = s.population.initial.length;
  return s.model.structure === 'age'
    ? (draw.initialAgeLength ?? s.age.initialAgeLength).flat()
    : s.reaches
      ? (draw.initialByReach ?? s.reaches.initial).flat()
      : (draw.initial ?? s.population.initial).slice();
}

/** The split is shared by both policies and the unfished reference in a paired experiment. */
function usesAccessClasses(s: Scenario) {
  return s.policies.some((p) => (p.concentration ?? 0) > 0);
}
function allocateAccess(counts: number[], fraction: number, rng: RngAt, process: number) {
  const high = counts.map((n, c) => rng(process, c).binomial(n, fraction));
  return high.concat(counts.map((n, c) => n - high[c]));
}
function mixAccess(older: number[], width: number, fraction: number, fidelity: number, rng: RngAt) {
  if (fidelity === 1) return older;
  const mixed = older.slice();
  for (let c = 0; c < width; c++) {
    const leaveHigh = rng(75, c).binomial(older[c], (1 - fidelity) * (1 - fraction));
    const leaveLow = rng(76, c).binomial(older[width + c], (1 - fidelity) * fraction);
    mixed[c] += leaveLow - leaveHigh;
    mixed[width + c] += leaveHigh - leaveLow;
  }
  return mixed;
}

function one(
  s: Scenario,
  arm: 0 | 1,
  outer: number,
  inner: number,
  years: AnnualForcing[],
  grouped = usesAccessClasses(s),
): YearRecord[] {
  const p = s.population,
    b = s.biology,
    cells = p.initial.length;
  const ageModel = s.model.structure === 'age',
    network = s.reaches,
    schedule = s.policies[arm];
  const draw = years[0].choice;
  const initial = initialState(s, draw),
    width = initial.length,
    groups = grouped ? 2 : 1;
  const { highUseFraction, fidelity } = s.model.access ?? defaultAccess;
  const access = grouped ? accessAllocation(highUseFraction, schedule.concentration ?? 0) : undefined;
  const initialRng: RngAt = (process, cell = 0) =>
    stream(s.run.seed, outer, inner, 0, 32, process, cell, 0, 3);
  let state = grouped ? allocateAccess(initial, highUseFraction, initialRng, 70) : initial;
  const records: YearRecord[] = [];
  for (let t = 0; t < s.run.years; t++) {
    const f = years[t];
    const addressed =
      (w: number, axisWidth = width): RngAt =>
      (process, cell = 0, sub = 0) =>
        stream(
          s.run.seed,
          outer,
          inner,
          t,
          w + 16 * Math.floor(cell / axisWidth),
          process,
          cell % axisWidth,
          sub,
          3,
        );
    const annualRng = addressed(2);
    const fishing = fishingSchedule(s, schedule, t);
    const policy = fishing.policy;
    const starting = collapse(state, cells);
    const smallDensity = (values: number[]) =>
      sum(values.filter((_, c) => b.juvenileBands[Math.floor((c % cells) / 2)])) / p.habitatKm;
    const density = smallDensity(starting);
    const backgroundScale = f.choice.hazardMultiplier * rateMultiplier(s.environment.hazardLoading, f.z);
    const hazards = (w: 0 | 1) =>
      state.map((_, c) => {
        const cell = c % cells;
        const hazard =
          ageModel && s.age.backgroundHazard
            ? s.age.backgroundHazard[w][Math.floor((c % width) / cells)][cell]
            : b.backgroundHazard[w][cell];
        const base = hazard * backgroundScale;
        const slope =
          s.model.feedback === 'juvenile-survival' && w === 0 && b.juvenileBands[cell >> 1]
            ? b.survivalSlope
            : 0;
        return juvenileHazard(base, density, b.referenceDensity, slope);
      });
    const fish = (window: 0 | 1, startingState: number[]) => {
      if (network)
        return reachWindow(
          s,
          policy,
          window,
          startingState,
          hazards(window),
          f.choice.effortMultiplier,
          (segment, process, cell, sub = 0) => addressed(3 + window * 3 + segment)(process, cell, sub),
          access,
          highUseFraction,
        );
      return {
        ...fishWindow(
          s,
          policy,
          window,
          startingState,
          hazards(window),
          f.choice.effortMultiplier,
          addressed(window),
          access,
        ),
        immigrants: 0,
        emigrants: 0,
      };
    };
    const pre = fish(0, state);
    const actualHours =
      policy.windows.flat().reduce((total, gear) => total + gear.hours, 0) * f.choice.effortMultiplier;
    const spawnHours = fishing.spawnByReach.map((hours) => hours * f.choice.effortMultiplier);
    const season = p.season,
      loss = season?.depositionLossPerExposure ?? 0;
    let males = 0,
      females = 0,
      eggMean = 0,
      undisturbedEggMean = 0,
      exposedFemales = 0;
    const correlation = s.model.reddCorrelation ?? 0;
    const reddGroups: SpawningGroup[] = [];
    pre.survivors.forEach((n, c) => {
      if (n === 0) return;
      const cell = c % cells,
        band = cell >> 1,
        age = Math.floor((c % width) / cells);
      const m = ageModel && s.age.participation ? s.age.participation[age][cell] : b.participation[cell];
      const spawning = annualRng(20, c).binomial(n, m);
      if (cell % 2 === 1) {
        males += spawning;
        return;
      }
      females += spawning;
      const contribution = ageModel && s.age.fecundity ? s.age.fecundity[age][band] : b.fecundity[band];
      const overlapHours =
        spawnHours[network ? Math.floor((c % width) / cells) : 0] *
        (access ? (c < width ? access.highIntensity : access.lowIntensity) : 1);
      const exposure = -Math.expm1(-(season?.spawningExposureRate ?? 0) * overlapHours);
      const exposed = exposure > 0 ? annualRng(211, c).binomial(spawning, exposure) : 0;
      exposedFemales += exposed;
      undisturbedEggMean += spawning * contribution;
      eggMean += (spawning - exposed + exposed * (1 - loss)) * contribution;
      if (correlation > 0 && contribution > 0 && spawning > 0) {
        const unaffected = loss === 0 ? spawning : spawning - exposed;
        if (unaffected > 0) reddGroups.push({ females: unaffected, eggsPerFemale: contribution, cell: c, exposed: 0 });
        if (loss > 0 && loss < 1 && exposed > 0)
          reddGroups.push({ females: exposed, eggsPerFemale: contribution * (1 - loss), cell: c, exposed: 1 });
      }
    });
    const spawners = males > 0 ? females : 0;
    const eggs =
      spawners === 0
        ? 0
        : annualRng(21).poisson(
            finite(
              eggMean * f.choice.fecundityMultiplier * rateMultiplier(s.environment.fecundityLoading, f.z),
              'Egg production',
            ),
          );
    const depositionLoss =
      spawners && undisturbedEggMean ? (undisturbedEggMean - eggMean) / undisturbedEggMean : null;
    const alpha = shiftProbability(b.eggSurvival, dot(s.environment.earlySurvivalLoading, f.z));
    const capacity = finite(
      b.capacityPerKm * f.choice.capacityMultiplier * p.habitatKm,
      'Recruitment capacity',
    );
    if (!(capacity > 0))
      throw new Error('Recruitment capacity must be positive at the selected design point.');
    const recruitmentP = eggSurvival(
      alpha,
      s.model.feedback === 'recruitment' ? eggs : b.referenceEggs,
      capacity,
      s.model.feedback === 'recruitment' ? s.model.recruitmentShape : 'beverton-holt',
    );
    const broodSurvival = eggs > 0 && correlation > 0
      ? reddSurvivalProbability(reddGroups, recruitmentP, correlation,
          g => annualRng(212, g.cell, g.exposed).binomial(g.females, recruitmentP))
      : recruitmentP;
    const recruits = annualRng(22).binomial(eggs, broodSurvival);
    const post = fish(1, pre.survivors);
    const older = s.model.olderGrowth;
    const postByBand = older ? countsByBand(collapse(post.survivors, cells)) : [];
    const postDensity = older
      ? older.competitorBands.reduce((total, band, i) =>
          total + older.competitorWeights[i] * postByBand[band], 0) / p.habitatKm
      : smallDensity(post.survivors);
    const ages = s.age.initialAgeLength.length;
    const nextWidth = ageModel ? ages * 2 : width;
    const nextRng = addressed(2, nextWidth);
    let next = zeros(nextWidth * groups);
    let emigrants = pre.emigrants + post.emigrants,
      pulseDeaths = 0;
    post.survivors.forEach((n, c) => {
      if (n === 0) return;
      const cell = c % cells,
        x = cell % 2,
        band = cell >> 1;
      const departing = annualRng(30, c).binomial(n, b.emigration[cell]);
      emigrants += departing;
      if (ageModel) {
        const dest = Math.min(Math.floor((c % width) / cells) + 1, ages - 1);
        next[Math.floor(c / width) * nextWidth + 2 * dest + x] += n - departing;
      } else {
        const destinations = annualRng(31, c).multinomial(
          n - departing,
          adjustedGrowth(b.growth[cell], band, s, postDensity),
        );
        destinations.forEach((v, k) => {
          next[c - cell + 2 * k + x] += v;
        });
      }
    });
    if (grouped) next = mixAccess(next, nextWidth, highUseFraction, fidelity, nextRng);
    if (recruits > 0) {
      const entrants = zeros(nextWidth);
      if (ageModel) {
        const nFemale = annualRng(23).binomial(recruits, sum(b.entry.filter((_, c) => c % 2 === 0)));
        entrants[0] = nFemale;
        entrants[1] = recruits - nFemale;
      } else {
        const entry = annualRng(23).multinomial(recruits, b.entry);
        entry.forEach((v, c) => {
          if (network)
            annualRng(24, c)
              .multinomial(v, network.recruitmentShare[c])
              .forEach((n, r) => {
                entrants[r * cells + c] = n;
              });
          else entrants[c] = v;
        });
      }
      const local = grouped ? allocateAccess(entrants, highUseFraction, nextRng, 71) : entrants;
      local.forEach((n, c) => {
        next[c] += n;
      });
    }
    const pulse = ageModel ? s.age.disturbanceSurvival : b.disturbanceSurvival;
    const supply = schedule.sourceArrivalFraction ?? 1;
    // The common outside pool exists even when no fish remain inside the focal reach.
    const immigrants = !network && (supply !== 1 || (p.sourceSharesPulse && f.event))
      ? f.incoming.map((n, c) => {
          const delivery = supply * (p.sourceSharesPulse && f.event ? pulse[c] : 1);
          return stream(s.run.seed, outer, inner, t, 0, 5, c, 0, 2).binomial(n, delivery);
        })
      : f.incoming;
    const arrivals = network
      ? null
      : grouped
        ? allocateAccess(immigrants, highUseFraction, nextRng, 72)
        : immigrants;
    next = next.map((n, c) => {
      count(n, 'Local autumn transition');
      const survivors = f.event ? nextRng(40, c).binomial(n, pulse[network ? c % cells : c % nextWidth]) : n;
      pulseDeaths += n - survivors;
      return count(survivors + (arrivals?.[c] ?? 0), 'Autumn resident population');
    });
    const byAge = ageModel ? countsByBand(collapse(next, nextWidth)) : null;
    state = ageModel
      ? Array.from({ length: groups }, (_, group) =>
          lengthsFromAge(
            next.slice(group * nextWidth, (group + 1) * nextWidth),
            s,
            addressed(2 + group * 16),
          ),
        ).flat()
      : next;
    const endCells = collapse(state, cells),
      byBand = countsByBand(endCells);
    const reachState = network && grouped ? collapse(state, width) : state;
    const byReach = network
      ? network.names.map((_, r) => sum(reachState.slice(r * cells, (r + 1) * cells)))
      : null;
    const total = count(sum(byBand), 'Autumn population');
    let observed: number | null = null;
    let observedByCategory: number[] | null = null;
    const survey = s.survey;
    if (survey?.visits[t]) {
      observed = 0;
      const categories = zeros(survey.classification[0].length);
      endCells.forEach((n, c) => {
        const seen = annualRng(50, c).binomial(n, survey.coverage[c] * survey.detection[c]);
        annualRng(51, c)
          .multinomial(seen, survey.classification[c])
          .forEach((v, k) => {
            categories[k] += v;
          });
      });
      observed = sum(categories);
      observedByCategory = categories;
    }
    records.push({
      year: t + 1,
      spawners,
      total,
      large: sum(byBand.slice(s.run.largeBand)),
      recruits,
      byBand,
      byAge,
      byReach,
      gearCatches: [pre.byGear, post.byGear],
      retained: pre.retained + post.retained,
      releaseDeaths: pre.releaseDeaths + post.releaseDeaths,
      backgroundDeaths: pre.backgroundDeaths + post.backgroundDeaths,
      immigrants: sum(immigrants) + pre.immigrants + post.immigrants,
      emigrants,
      pulseDeaths,
      expectedLandings: pre.expectedLandings + post.expectedLandings,
      expectedDistinct: pre.expectedDistinct + post.expectedDistinct,
      landings: pre.landings !== null && post.landings !== null ? pre.landings + post.landings : null,
      observed,
      observedByCategory,
      actualHours,
      fertilizedEggs: eggs,
      expectedReleases: pre.expectedReleases + post.expectedReleases,
      ...(season
        ? {
            spawningWindowHours: sum(spawnHours),
            warmHours: fishing.warmHours * f.choice.effortMultiplier,
            daypartHours: fishing.byDaypart.map((h) => h * f.choice.effortMultiplier),
            expectedReleasesByDaypart: [
              pre.releasesByDaypart[0] + post.releasesByDaypart[0],
              pre.releasesByDaypart[1] + post.releasesByDaypart[1],
            ],
            expectedReleaseDeathsByDaypart: [
              pre.deathsByDaypart[0] + post.deathsByDaypart[0],
              pre.deathsByDaypart[1] + post.deathsByDaypart[1],
            ],
            exposedSpawningFemales: spawners ? exposedFemales : 0,
            depositionLoss,
          }
        : {}),
    });
  }
  return records;
}

/** Paired policies share starting fish, potential outside supply, environment and indexed draws. */
export function projectPair(scenario: Scenario, outerIndex: number, innerIndex: number): Pair<YearRecord[]> {
  const history = forcing(scenario, outerIndex, innerIndex);
  return [
    one(scenario, 0, outerIndex, innerIndex, history),
    one(scenario, 1, outerIndex, innerIndex, history),
  ];
}

const unfished = new WeakMap<Scenario, Scenario>();
/** Same biology and forcing, with the fishery removed throughout the projection. */
export function projectUnfished(s: Scenario, outer: number, inner: number): YearRecord[] {
  let reference = unfished.get(s);
  if (!reference) {
    const p = s.policies[0];
    const closed: Policy = {
      ...p,
      opening: 'closed',
      windows: p.windows.map((w) =>
        w.map((g) => ({ ...g, hours: 0, annualHours: undefined })),
      ) as Policy['windows'],
    };
    reference = { ...s, policies: [closed, closed] };
    cacheRunSchedules(reference);
    unfished.set(s, reference);
  }
  return one(reference, 0, outer, inner, forcing(s, outer, inner), usesAccessClasses(s));
}
