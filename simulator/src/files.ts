import { z } from 'zod';
import { metricNames } from './types.ts';
import type { RunResult } from './types.ts';
import { sweepAxes } from './comparisons.ts';
import { prepareScenario } from './validation.ts';
import { usedLegacyWindowRules } from './version.ts';

const number = z.number().finite(),
  count = number.int().nonnegative(),
  prob = number.min(0).max(1);
const vec = z.array(number);
const estimate = z.object({
  estimate: number,
  se: number.nonnegative().nullable(),
  low: number.nullable(),
  high: number.nullable(),
});
const risk = estimate.extend({ estimate: prob, low: prob, high: prob });
const diff = estimate.extend({
  estimate: number.min(-1).max(1),
  low: number.min(-1).max(1),
  high: number.min(-1).max(1),
});
const distribution = z.object({ mean: number, p10: number, p50: number, p90: number });
function gearCatches(scalar: z.ZodNumber) {
  const expected = number.nonnegative();
  return z.array(
    z.object({
      name: z.string(),
      expectedLandings: expected,
      retained: scalar.nullable(),
      releaseDeaths: scalar.nullable(),
      landings: scalar.nullable(),
      byBand: z
        .object({
          expectedLandings: z.array(expected),
          retained: z.array(scalar).nullable(),
          releaseDeaths: z.array(scalar).nullable(),
          landings: z.array(scalar).nullable(),
        })
        .optional(),
    }),
  );
}
const catches = gearCatches(count),
  means = gearCatches(number.nonnegative());
const annualArm = z.object({
  metrics: z.partialRecord(z.enum(metricNames), distribution.nullable()).transform((saved, ctx) => {
    const historical = metricNames.slice(0, metricNames.indexOf('observed') + 1);
    for (const key of historical)
      if (!(key in saved)) ctx.addIssue({ code: 'custom', message: 'Missing saved metric ' + key });
    return Object.fromEntries(
      metricNames.map((k) => [k, saved[k] ?? null]),
    ) as RunResult['annual'][number]['arms'][number]['metrics'];
  }),
  meanByBand: vec,
  meanByAge: vec.nullable(),
  meanByReach: vec.nullable().default(null),
  meanObservedByCategory: vec.nullable(),
  meanCatchByWindow: z.tuple([means, means]).nullable().optional(),
  cumulativeRisk: prob,
  firstLossRisk: prob.nullable().optional(),
  dayparts: z
    .object({
      hours: z.tuple([number, number]),
      expectedReleases: z.tuple([number, number]),
      expectedReleaseDeaths: z.tuple([number, number]),
    })
    .optional(),
  fishery: z
    .object({
      catchablePerKm: number.nonnegative(),
      catchablePercent: number.nonnegative().nullable(),
      expectedLandingsPerHour: number.nonnegative().nullable(),
      landingsPerHour: number.nonnegative().nullable(),
      deathsPer100Releases: number.min(0).max(100 + 8 * Number.EPSILON * 100).nullable(),
    })
    .optional(),
});
const record = z.object({
  year: count,
  gearCatches: z.tuple([catches, catches]),
  spawners: count,
  total: count,
  large: count,
  recruits: count,
  retained: count,
  releaseDeaths: count,
  backgroundDeaths: count,
  immigrants: count,
  emigrants: count,
  pulseDeaths: count,
  expectedLandings: number.nonnegative(),
  expectedDistinct: number.nonnegative(),
  landings: count.nullable(),
  observed: count.nullable(),
  observedByCategory: z.array(count).nullable(),
  byBand: z.array(count),
  byAge: z.array(count).nullable(),
  byReach: z.array(count).nullable().default(null),
  actualHours: number.nonnegative().optional(),
  spawningWindowHours: number.nonnegative().optional(),
  warmHours: number.nonnegative().optional(),
  daypartHours: z.array(number.nonnegative()).optional(),
  expectedReleasesByDaypart: z.tuple([number, number]).optional(),
  expectedReleaseDeathsByDaypart: z.tuple([number, number]).optional(),
  expectedReleases: number.nonnegative().optional(),
  fertilizedEggs: count.optional(),
  exposedSpawningFemales: number.nonnegative().optional(),
  depositionLoss: prob.nullable().optional(),
});
const missingIdentity = z
  .string()
  .min(1)
  .optional()
  .transform((v) => v ?? 'unavailable');
const identity = z.object({
  engine: missingIdentity,
  specification: missingIdentity,
  preparation: missingIdentity,
  rng: missingIdentity,
  sampler: missingIdentity,
});
const resultShape = z.object({
  format: z.literal('rntf-result-v1'),
  scenario: z.unknown(),
  identity: identity.default({
    engine: 'unavailable',
    specification: 'unavailable',
    preparation: 'unavailable',
    rng: 'unavailable',
    sampler: 'unavailable',
  }),
  status: z.enum(['completed', 'cancelled', 'progress']),
  completedBlocks: count,
  completedPairs: count,
  endpoints: z
    .object({
      risks: z.tuple([risk, risk]),
      riskDifference: diff,
      spawnersDifference: estimate,
      densityDifference: estimate,
      largeDifference: estimate,
      absenceRisk: z.tuple([prob, prob]),
      reoccupationRisk: z.tuple([prob, prob]),
      persistence: z
        .object({
          occupiedPairs: count,
          occupiedBlocks: count,
          firstLoss: z.tuple([risk, risk]).nullable(),
          difference: diff.nullable(),
          absentAtHorizon: z.tuple([prob, prob]),
        })
        .optional(),
    })
    .nullable(),
  annual: z.array(
    z.object({
      year: count,
      arms: z.tuple([annualArm, annualArm]),
      catchableReferencePerKm: number.nonnegative().nullable().optional(),
    }),
  ),
  blocks: z.array(
    z.object({ outer: count, events: z.tuple([count, count]), alternativeOnly: count, currentOnly: count }),
  ),
  sample: z
    .array(z.object({ outer: count, inner: count, arms: z.tuple([z.array(record), z.array(record)]) }))
    .max(16),
});
export function parseRunResult(input: unknown): RunResult {
  const checked = resultShape.safeParse(input);
  if (!checked.success)
    throw new Error(
      'Result file: ' +
        checked.error.issues
          .slice(0, 3)
          .map((i) => i.path.join('.') + ' ' + i.message)
          .join('; '),
    );
  const result = checked.data;
  for (const year of result.annual) for (const arm of year.arms) {
    if (!arm.fishery || (arm.fishery.deathsPer100Releases ?? 0) <= 100) continue;
    // Early writers divided separately rounded means. The population metrics
    // and completed-pair count allow recovery of their whole event counts.
    const totals = [arm.metrics.landings, arm.metrics.retained, arm.metrics.releaseDeaths].map(metric => {
      if (!metric) return NaN;
      const value = metric.mean * result.completedPairs, nearest = Math.round(value);
      const tolerance = Math.min(0.25, 4 * Number.EPSILON * Math.max(1, value));
      return Number.isSafeInteger(nearest) && nearest >= 0 && Math.abs(value - nearest) <= tolerance ? nearest : NaN;
    });
    const [landed, retained, deaths] = totals;
    if (!usedLegacyWindowRules(result.identity.preparation) ||
        deaths <= 0 || !Number.isFinite(deaths) || landed - retained !== deaths)
      throw new Error('Result file: deathsPer100Releases above 100 without a supported legacy all-releases-died count.');
    arm.fishery.deathsPer100Releases = 100;
  }
  // Preserve missing historical evidence identities when viewing a saved analysis.
  const envelope = z
    .object({
      evidence: z
        .object({ revision: missingIdentity, references: z.array(z.string()).default([]) })
        .default({ revision: 'unavailable', references: [] }),
    })
    .passthrough()
    .parse(result.scenario);
  const scenario = prepareScenario(envelope, { savedResult: true, legacyFishingRules: usedLegacyWindowRules(result.identity.preparation) }),
    { outer, inner, years } = scenario.run;
  const complete = result.completedBlocks;
  if (
    complete > outer ||
    result.completedPairs !== complete * inner ||
    result.blocks.length !== complete ||
    (result.status === 'completed' && complete !== outer)
  )
    throw new Error('Result file: completed counts must match the saved outer and inner blocks.');
  result.blocks.forEach((b, i) => {
    if (
      b.outer !== i ||
      b.events.some((n) => n > inner) ||
      b.currentOnly + b.alternativeOnly > inner ||
      b.events[0] - b.currentOnly !== b.events[1] - b.alternativeOnly ||
      b.currentOnly > b.events[0] ||
      b.alternativeOnly > b.events[1] ||
      b.events[0] + b.alternativeOnly > inner
    )
      throw new Error('Result file: inconsistent paired event counts at outer block ' + i + '.');
  });
  if (Boolean(complete) !== Boolean(result.endpoints) || result.annual.length !== (complete ? years : 0))
    throw new Error('Result file: the annual summaries and endpoints must cover the completed pairs.');
  const persistence = result.endpoints?.persistence;
  if (persistence) {
    const occupied = persistence.occupiedPairs > 0;
    if (
      persistence.occupiedBlocks > complete ||
      persistence.occupiedPairs !== inner * persistence.occupiedBlocks ||
      occupied !== Boolean(persistence.firstLoss) ||
      occupied !== Boolean(persistence.difference)
    ) {
      throw new Error(
        'Result file: the first-loss denominator must match the initially occupied complete blocks.',
      );
    }
    for (const arm of [0, 1] as const) {
      let prior = 0;
      for (const row of result.annual) {
        const risk = row.arms[arm].firstLossRisk;
        if (occupied ? risk == null || risk < prior : risk !== null)
          throw new Error('Result file: invalid cumulative first-loss probability in year ' + row.year);
        prior = risk ?? 0;
      }
      if (occupied && Math.abs(prior - persistence.firstLoss![arm].estimate) > 1e-10)
        throw new Error('Result file: annual first-loss risks must reproduce the endpoint.');
    }
    if (
      occupied &&
      Math.abs(
        persistence.firstLoss![1].estimate -
          persistence.firstLoss![0].estimate -
          persistence.difference!.estimate,
      ) > 1e-10
    )
      throw new Error('Result file: the first-loss difference must be alternative minus reference.');
  }
  const totals = [0, 0];
  result.blocks.forEach((b) => {
    totals[0] += b.events[0];
    totals[1] += b.events[1];
  });
  result.annual.forEach((y, t) => {
    if (y.year !== t + 1) throw new Error('Result file: years must be in order starting at spring 1.');
    y.arms.forEach((a, i) => {
      a.meanCatchByWindow?.forEach((gears, w) => {
        const expected = scenario.policies[i].windows[w];
        if (
          gears.length !== expected.length ||
          gears.some(
            (g, j) =>
              g.name !== expected[j].name ||
              (g.byBand &&
                Object.values(g.byBand).some(
                  (v) => v !== null && v.length !== scenario.population.lengthEdges.length,
                )),
          )
        )
          throw new Error(
            'Result file: gear and fork-length summaries do not match the policy in year ' + y.year + '.',
          );
      });
      if (
        a.meanByBand.length !== scenario.population.lengthEdges.length ||
        (t > 0 && a.cumulativeRisk < result.annual[t - 1].arms[i].cumulativeRisk)
      )
        throw new Error('Result file: invalid length bands or cumulative risk in year ' + y.year + '.');
      if (t === years - 1 && Math.abs(a.cumulativeRisk - totals[i] / result.completedPairs) > 1e-10)
        throw new Error('Result file: final cumulative risk disagrees with the block counts.');
    });
  });
  if (result.endpoints) {
    for (const i of [0, 1])
      if (Math.abs(result.endpoints.risks[i].estimate - totals[i] / result.completedPairs) > 1e-10)
        throw new Error('Result file: absolute risk disagrees with saved events.');
    if (
      Math.abs(result.endpoints.riskDifference.estimate - (totals[1] - totals[0]) / result.completedPairs) >
      1e-10
    )
      throw new Error('Result file: the paired difference disagrees with saved events.');
  }
  for (const [i, tr] of result.sample.entries())
    if (tr.outer !== i || tr.outer >= complete || tr.inner !== 0 || tr.arms.some((a) => a.length !== years))
      throw new Error(
        'Result file: sampled trajectories must use the first inner pair in each saved outer block.',
      );
  return { ...result, scenario };
}

export interface SavedSweep {
  format: 'rntf-sweep-v1';
  axis: import('./comparisons').SweepAxis;
  scenario: import('./types').Scenario;
  points: { label: string; result: RunResult }[];
}
export function parseSweep(input: unknown): SavedSweep {
  const payload = z
    .object({
      format: z.literal('rntf-sweep-v1'),
      axis: z.enum(sweepAxes),
      scenario: z.unknown(),
      points: z.array(z.object({ label: z.string().min(1), result: z.unknown() })),
    })
    .parse(input);
  if (new Set(payload.points.map((p) => p.label)).size !== payload.points.length)
    throw new Error('Sweep file: design-point labels must be unique.');
  const points = payload.points.map(p => ({ label: p.label, result: parseRunResult(p.result) }));
  return {
    ...payload,
    scenario: prepareScenario(payload.scenario, { savedResult: true,
      legacyFishingRules: points.every(p => usedLegacyWindowRules(p.result.identity.preparation)) }),
    points,
  };
}
