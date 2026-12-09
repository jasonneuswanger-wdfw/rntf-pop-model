import { projectPair, projectUnfished, initialState, outerInputs } from './projection.ts';
import { accumulateGearCatch, emptyGearCatch } from './fishing.ts';
import { prepareScenario } from './validation.ts';
import { engineIdentity } from './version.ts';
import { cacheRunSchedules } from './seasons.ts';
import { metricNames } from './types.ts';
import type {
  AnnualArm,
  BlockRecord,
  Distribution,
  Endpoints,
  Estimate,
  GearCatch,
  Metric,
  Pair,
  RunResult,
  Scenario,
  YearRecord,
} from './types.ts';

export interface RunHooks {
  onProgress?: (result: RunResult) => void;
  cancelled?: () => boolean;
  resume?: RunResult;
  yieldEvery?: number;
}
const pair = <T>(make: () => T): Pair<T> => [make(), make()];

class Values {
  count = 0;
  total = 0;
  private counts = new Map<number, number>();
  private continuous: number[] | null;
  constructor(isContinuous = false) {
    this.continuous = isContinuous ? [] : null;
  }
  add(v: number) {
    if (!Number.isFinite(v)) throw new Error('Nonfinite simulated outcome.');
    this.count++;
    this.total += v;
    if (this.continuous) this.continuous.push(v);
    else this.counts.set(v, (this.counts.get(v) ?? 0) + 1);
  }
  distribution(): Distribution | null {
    if (!this.count) return null;
    // Empirical inverse CDF. Each completed inner trajectory has the same weight.
    const ranks = [0.1, 0.5, 0.9].map((p) => Math.max(1, Math.ceil(p * this.count)));
    let values: number[];
    if (this.continuous) {
      const ordered = this.continuous.slice().sort((a, b) => a - b);
      values = ranks.map((rank) => ordered[rank - 1]);
    } else {
      const ordered = [...this.counts.entries()].sort((a, b) => a[0] - b[0]);
      let cursor = 0,
        cumulative = ordered[0][1];
      values = ranks.map((rank) => {
        while (cumulative < rank) cumulative += ordered[++cursor][1];
        return ordered[cursor][0];
      });
    }
    return { mean: this.total / this.count, p10: values[0], p50: values[1], p90: values[2] };
  }
}
function addVector(total: number[] | null, row: number[] | null) {
  if (row === null) return total;
  const out = total ?? Array(row.length).fill(0);
  row.forEach((v, i) => {
    out[i] += v;
  });
  return out;
}
/** Ratios of pooled counts and exposure across the same paths and year. */
function residentFishery(
  metrics: AnnualArm['metrics'],
  km: number,
  referencePerKm: number | null,
  deathsPer100Releases: number | null,
): NonNullable<AnnualArm['fishery']> {
  const catchablePerKm = metrics.large!.mean / km;
  const hours = metrics.actualHours?.mean ?? 0;
  const landed = metrics.landings?.mean;
  return {
    catchablePerKm,
    catchablePercent: referencePerKm ? (100 * catchablePerKm) / referencePerKm : null,
    expectedLandingsPerHour: hours > 0 ? metrics.expectedLandings!.mean / hours : null,
    landingsPerHour: hours > 0 && landed !== undefined ? landed / hours : null,
    deathsPer100Releases,
  };
}
class AnnualAccumulator {
  metrics = Object.fromEntries(
    metricNames.map((k) => [k, new Values(k === 'expectedLandings' || k === 'expectedDistinct')]),
  ) as Record<Metric, Values>;
  bands: number[] | null = null;
  ages: number[] | null = null;
  reaches: number[] | null = null;
  observations: number[] | null = null;
  catches: Pair<GearCatch[]> | null = null;
  crossed = 0;
  lost = 0;
  daypart: AnnualArm['dayparts'];
  add(row: YearRecord, crossed: boolean, firstLoss: boolean) {
    for (const k of metricNames) {
      const v = row[k];
      if (v != null) this.metrics[k].add(v);
    }
    this.bands = addVector(this.bands, row.byBand);
    this.ages = addVector(this.ages, row.byAge);
    this.reaches = addVector(this.reaches, row.byReach);
    this.observations = addVector(this.observations, row.observedByCategory);
    if (row.daypartHours && row.expectedReleasesByDaypart && row.expectedReleaseDeathsByDaypart) {
      this.daypart ??= { hours: [0, 0], expectedReleases: [0, 0], expectedReleaseDeaths: [0, 0] };
      for (const d of [0, 1] as const) {
        this.daypart.hours[d] += row.daypartHours[d];
        this.daypart.expectedReleases[d] += row.expectedReleasesByDaypart[d];
        this.daypart.expectedReleaseDeaths[d] += row.expectedReleaseDeathsByDaypart[d];
      }
    }
    if (!this.catches) this.catches = [[], []];
    row.gearCatches.forEach((window, w) =>
      window.forEach((gear, g) => {
        const out = this.catches![w];
        out[g] ??= emptyGearCatch(gear.name, row.byBand.length, gear.landings !== null);
        accumulateGearCatch(out[g], gear);
      }),
    );
    if (crossed) this.crossed++;
    if (firstLoss) this.lost++;
  }
  view(n: number, initiallyOccupied: number, km: number, referencePerKm: number | null): AnnualArm {
    const mean = (r: number[] | null) => r?.map((x) => x / n) ?? null;
    const metrics = Object.fromEntries(
      metricNames.map((k) => [k, this.metrics[k].distribution()]),
    ) as AnnualArm['metrics'];
    // Values.total pools the exact integer events before any averages are taken.
    const { landings, retained, releaseDeaths } = this.metrics;
    let releaseRate: number | null = null;
    if (landings.count > 0) {
      const releases = landings.total - retained.total;
      if (![landings.total, retained.total, releaseDeaths.total].every(Number.isSafeInteger) ||
          releaseDeaths.total > releases || releases < 0)
        throw new Error('Pooled release events must be exact counts with deaths no greater than releases.');
      if (releases > 0) releaseRate = (releaseDeaths.total / releases) * 100;
    }
    return {
      metrics,
      fishery: residentFishery(metrics, km, referencePerKm, releaseRate),
      ...(this.daypart
        ? {
            dayparts: {
              hours: mean(this.daypart.hours) as Pair<number>,
              expectedReleases: mean(this.daypart.expectedReleases) as Pair<number>,
              expectedReleaseDeaths: mean(this.daypart.expectedReleaseDeaths) as Pair<number>,
            },
          }
        : {}),
      cumulativeRisk: this.crossed / n,
      firstLossRisk: initiallyOccupied ? this.lost / initiallyOccupied : null,
      meanByBand: mean(this.bands)!,
      meanByAge: mean(this.ages),
      meanByReach: mean(this.reaches),
      meanObservedByCategory: mean(this.observations),
      meanCatchByWindow: this.catches
        ? (([0, 1] as const).map((w) =>
            this.catches![w].map((gear) => {
              const output = emptyGearCatch(gear.name, this.bands!.length, gear.landings !== null);
              accumulateGearCatch(output, gear, 1 / n);
              return output;
            }),
          ) as Pair<GearCatch[]>)
        : null,
    };
  }
}
class Moments {
  n = 0;
  mean = 0;
  deviations = 0;
  add(x: number) {
    this.n++;
    const d = x - this.mean;
    this.mean += d / this.n;
    this.deviations += d * (x - this.mean);
  }
  estimate(bounds?: [number, number]): Estimate {
    const n = this.n,
      variance = n > 1 ? Math.max(0, this.deviations / (n - 1)) : 0,
      se = n > 1 ? Math.sqrt(variance / n) : null;
    if (bounds) {
      // Two one-sided empirical Bernstein bounds at a single, prespecified sample size.
      const [min, max] = bounds,
        log = Math.log(2 / 0.025);
      const radius =
        n > 1 ? Math.sqrt((2 * variance * log) / n) + (7 * (max - min) * log) / (3 * (n - 1)) : Infinity;
      return {
        estimate: this.mean,
        se,
        low: Math.max(min, this.mean - radius),
        high: Math.min(max, this.mean + radius),
      };
    }
    return {
      estimate: this.mean,
      se,
      low: se === null ? null : this.mean - 1.96 * se,
      high: se === null ? null : this.mean + 1.96 * se,
    };
  }
}
function absoluteRisk(moment: Moments, successes: number, inner: number): Estimate {
  // A single trajectory in each independent block is a Bernoulli trial.
  // The Wilson score interval retains a positive upper endpoint after zero crossings.
  if (inner !== 1) return { ...moment.estimate([0, 1]), estimate: successes / (moment.n * inner) };
  const n = moment.n,
    p = successes / n,
    z = 1.959963984540054,
    denom = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / denom,
    rad = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / denom;
  return {
    estimate: p,
    se: n > 1 ? Math.sqrt((p * (1 - p)) / (n - 1)) : null,
    low: p === 0 ? 0 : Math.max(0, center - rad),
    high: p === 1 ? 1 : Math.min(1, center + rad),
  };
}

class Summary {
  private years: Pair<AnnualAccumulator[]>;
  private risks = pair(() => new Moments());
  private losses = pair(() => new Moments());
  private pairedLoss = new Moments();
  private lost = [0, 0];
  private terminalAbsence = [0, 0];
  private occupiedPairs = 0;
  private unfishedTotals: number[];
  private contrasts = Array.from({ length: 4 }, () => new Moments());
  private absence = [0, 0];
  private reoccupied = [0, 0];
  private events = [0, 0];
  blocks: BlockRecord[] = [];
  sample: RunResult['sample'] = [];
  constructor(private scenario: Scenario) {
    this.years = pair(() => Array.from({ length: scenario.run.years }, () => new AnnualAccumulator()));
    this.unfishedTotals = Array(scenario.run.years).fill(0);
  }
  addBlock(outer: number, pairs: Pair<YearRecord[]>[], referenceTotals: number[]) {
    const s = this.scenario,
      record: BlockRecord = { outer, events: [0, 0], currentOnly: 0, alternativeOnly: 0 };
    const diffs = [0, 0, 0, 0];
    const initiallyEmpty = initialState(s, outerInputs(s, outer)).every((v) => v === 0);
    const losses = [0, 0];
    referenceTotals.forEach((v, t) => {
      this.unfishedTotals[t] += v;
    });
    pairs.forEach((arms, inner) => {
      const crossed = [false, false];
      for (const arm of [0, 1] as const) {
        let absent = initiallyEmpty,
          reoccupied = false;
        arms[arm].forEach((row, t) => {
          crossed[arm] ||= row.spawners < s.run.threshold;
          if (absent && row.total > 0) reoccupied = true;
          if (row.total === 0) absent = true;
          this.years[arm][t].add(row, crossed[arm], !initiallyEmpty && absent);
        });
        if (crossed[arm]) (this.events[arm]++, record.events[arm]++);
        if (absent) this.absence[arm]++;
        if (absent && !initiallyEmpty) losses[arm]++;
        if (arms[arm].at(-1)!.total === 0) this.terminalAbsence[arm]++;
        if (reoccupied) this.reoccupied[arm]++;
      }
      if (crossed[0] && !crossed[1]) record.currentOnly++;
      if (crossed[1] && !crossed[0]) record.alternativeOnly++;
      const a = arms[0].at(-1)!,
        b = arms[1].at(-1)!;
      diffs[0] += Number(crossed[1]) - Number(crossed[0]);
      diffs[1] += b.spawners - a.spawners;
      diffs[2] += (b.total - a.total) / s.population.habitatKm;
      diffs[3] += b.large - a.large;
      if (outer < 16 && inner === 0) this.sample.push({ outer, inner, arms });
    });
    const n = pairs.length;
    if (!initiallyEmpty) {
      this.occupiedPairs += n;
      this.losses.forEach((m, i) => {
        m.add(losses[i] / n);
        this.lost[i] += losses[i];
      });
      this.pairedLoss.add((losses[1] - losses[0]) / n);
    }
    this.blocks.push(record);
    this.risks.forEach((m, i) => m.add(record.events[i] / n));
    this.contrasts.forEach((m, i) => m.add(diffs[i] / n));
  }
  result(status: RunResult['status']): RunResult {
    const s = this.scenario,
      n = this.blocks.length * s.run.inner;
    const endpoints: Endpoints | null = n
      ? {
          risks: [
            absoluteRisk(this.risks[0], this.events[0], s.run.inner),
            absoluteRisk(this.risks[1], this.events[1], s.run.inner),
          ],
          riskDifference: {
            ...this.contrasts[0].estimate([-1, 1]),
            estimate: (this.events[1] - this.events[0]) / n,
          },
          spawnersDifference: this.contrasts[1].estimate(),
          densityDifference: this.contrasts[2].estimate(),
          largeDifference: this.contrasts[3].estimate(),
          absenceRisk: [this.absence[0] / n, this.absence[1] / n],
          reoccupationRisk: [this.reoccupied[0] / n, this.reoccupied[1] / n],
          persistence: {
            occupiedPairs: this.occupiedPairs,
            occupiedBlocks: this.pairedLoss.n,
            firstLoss: this.occupiedPairs
              ? [
                  absoluteRisk(this.losses[0], this.lost[0], s.run.inner),
                  absoluteRisk(this.losses[1], this.lost[1], s.run.inner),
                ]
              : null,
            difference: this.occupiedPairs ? this.pairedLoss.estimate([-1, 1]) : null,
            absentAtHorizon: [this.terminalAbsence[0] / n, this.terminalAbsence[1] / n],
          },
        }
      : null;
    return {
      format: 'rntf-result-v1',
      scenario: s,
      identity: { ...engineIdentity },
      status,
      completedBlocks: this.blocks.length,
      completedPairs: n,
      endpoints,
      annual: n
        ? this.years[0].map((a, t) => {
            const ref = s.run.catchableReference;
            const referencePerKm =
              ref?.kind === 'capacity'
                ? ref.fishPerKm
                : ref?.kind === 'unfished'
                  ? this.unfishedTotals[t] / (n * s.population.habitatKm)
                  : null;
            return {
              year: t + 1,
              arms: [
                a.view(n, this.occupiedPairs, s.population.habitatKm, referencePerKm),
                this.years[1][t].view(n, this.occupiedPairs, s.population.habitatKm, referencePerKm),
              ],
              catchableReferencePerKm: referencePerKm,
            };
          })
        : [],
      blocks: this.blocks.slice(),
      sample: this.sample.slice(),
    };
  }
}
function verifyResume(s: Scenario, previous: RunResult) {
  if (
    Object.entries(engineIdentity).some(
      ([key, value]) => previous.identity[key as keyof typeof engineIdentity] !== value,
    )
  )
    throw new Error('Resume requires the same engine, model law and random-number streams.');
  const old = prepareScenario(previous.scenario);
  if (s.run.outer < old.run.outer)
    throw new Error('Resume requires the same or a larger number of outer blocks.');
  old.run.outer = s.run.outer;
  if (JSON.stringify(old) !== JSON.stringify(s))
    throw new Error('Resume requires the same scenario and seed. Start a new run after changing an input.');
  if (
    previous.completedBlocks > s.run.outer ||
    previous.completedPairs !== previous.completedBlocks * s.run.inner
  )
    throw new Error('Saved progress does not end at a complete outer block.');
}
export async function runScenario(input: Scenario, hooks: RunHooks = {}): Promise<RunResult> {
  const s = prepareScenario(input);
  cacheRunSchedules(s);
  const prior = hooks.resume;
  if (prior) verifyResume(s, prior);
  const prefix = prior?.completedBlocks ?? 0,
    summary = new Summary(s);
  let lastYield = performance.now(),
    lastReport = lastYield;
  const every = hooks.yieldEvery ?? 8;
  if (!Number.isSafeInteger(every) || every < 1) throw new Error('yieldEvery must be a positive integer.');
  const cooperative = Boolean(hooks.onProgress || hooks.cancelled);
  // Saved reports contain compact summaries. Replaying a prefix rebuilds exact quantiles.
  const cancelled = () =>
    summary.blocks.length < prefix && prior
      ? { ...prior, status: 'cancelled' as const }
      : summary.result('cancelled');
  for (let outer = 0; outer < s.run.outer; outer++) {
    const buffer: Pair<YearRecord[]>[] = [];
    const referenceTotals = Array<number>(s.run.years).fill(0);
    for (let inner = 0; inner < s.run.inner; inner++) {
      if (hooks.cancelled?.()) return cancelled();
      buffer.push(projectPair(s, outer, inner));
      if (s.run.catchableReference?.kind === 'unfished') {
        projectUnfished(s, outer, inner).forEach((row, t) => {
          referenceTotals[t] += row.large;
        });
      }
      if (cooperative && performance.now() - lastYield >= 30) {
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        lastYield = performance.now();
        if (hooks.cancelled?.()) return cancelled();
      }
    }
    summary.addBlock(outer, buffer, referenceTotals);
    if (prior && outer < prefix) {
      const actual = summary.blocks[outer],
        saved = prior.blocks[outer];
      if (
        !saved ||
        saved.outer !== actual.outer ||
        saved.events[0] !== actual.events[0] ||
        saved.events[1] !== actual.events[1] ||
        saved.currentOnly !== actual.currentOnly ||
        saved.alternativeOnly !== actual.alternativeOnly
      )
        throw new Error('Saved block ' + outer + ' disagrees with replay. Check the source revision.');
    }
    const done = outer + 1;
    if (cooperative && done >= prefix && done < s.run.outer && (done % every === 0 || done === 1)) {
      const now = performance.now();
      if (done === 1 || now - lastReport >= 350 || hooks.yieldEvery !== undefined) {
        hooks.onProgress?.(summary.result('progress'));
        lastReport = now;
      }
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      lastYield = performance.now();
    }
  }
  return summary.result('completed');
}
