import { z } from 'zod';
import { policyOpening, selectiveGearOnly } from './seasons.ts';
import type { Scenario } from './types.ts';
import { defaultAccess } from './fishing.ts';

const text = z.string().trim().min(1);
const value = z.number().finite();
const nonnegative = value.nonnegative();
const probability = value.min(0).max(1);
const integer = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const positiveInteger = integer.min(1);
const nonnegativeRow = z.array(nonnegative);
const probabilityRow = z.array(probability);
const rec = z.strictObject;
const gear = rec({
  name: text,
  hours: nonnegative,
  fishedKm: nonnegative,
  catchability: nonnegative,
  halfSaturation: value.positive(),
  overlap: probabilityRow,
  vulnerability: probabilityRow,
  reach: integer.optional(),
  firstEffortShare: probability.optional(),
  annualHours: nonnegativeRow.optional(),
  selectiveCompliant: z.boolean().optional(),
  legal: z.array(z.boolean()),
  retainLegal: probabilityRow,
  retainProtected: probabilityRow,
  releaseMortality: probabilityRow,
  daypartCatchability: z.tuple([nonnegative, nonnegative]).optional(),
});
const reachWindow = rec({
  firstHazardShare: probability,
  transition: z.array(z.array(probabilityRow)),
  arrivals: z.array(z.array(integer)),
});
const reaches = rec({
  names: z.array(text).min(2),
  habitatKm: z.array(value.positive()),
  initial: z.array(z.array(integer)),
  recruitmentShare: z.array(probabilityRow),
  windows: z.tuple([reachWindow, reachWindow]),
});
const policy = rec({
  name: text,
  sourceArrivalFraction: probability.optional(),
  concentration: probability.optional(),
  kind: z.enum(['closed', 'standard-wa-season', 'year-round', 'selective-gear']).optional(),
  opening: z.enum(['closed', 'standard-wa-season', 'year-round']).optional(),
  selectiveOnly: z.boolean().optional(),
  releaseOnly: z.boolean().optional(),
  afternoonShare: probability.optional(),
  advisory: rec({ thresholdC: value, adherence: probability, shiftToMorning: probability }).optional(),
  windows: z.tuple([z.array(gear), z.array(gear)]),
});
const calendarDay = z
  .string()
  .regex(/^\d{2}-\d{2}$/, 'use a recurring calendar date as MM-DD')
  .refine((s) => {
    const [month, day] = s.split('-').map(Number);
    const date = new Date(Date.UTC(2001, month - 1, day));
    return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }, 'supply a date that exists every year');
const shape = rec({
  format: z.literal('rntf-scenario-v1'),
  name: text,
  assumptions: text,
  evidence: rec({ revision: text, references: z.array(text) }),
  population: rec({
    taxon: text,
    habitatKm: value.positive(),
    boundary: z.enum(['open', 'closed']),
    sourceSharesPulse: z.boolean().optional(),
    censusDate: calendarDay,
    spawningDate: calendarDay,
    lengthUnit: z.literal('mm fork length'),
    lengthEdges: z.array(nonnegative).min(1).max(32),
    initial: z.array(integer),
    season: rec({
      initialAutumnYear: integer.min(1000).max(9800),
      warmStart: calendarDay,
      warmEnd: calendarDay,
      coolTemperatureC: value,
      opening: z.enum(['closed', 'standard-wa-season', 'year-round']),
      standardStart: z.literal('saturday-before-last-monday-may'),
      standardEnd: z.literal('october-31'),
      spawningStart: calendarDay,
      spawningEnd: calendarDay,
      dayparts: z
        .array(
          rec({
            name: text,
            start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
            end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
            temperatureC: value,
          }),
        )
        .length(2),
      releaseTemperatureReferenceC: value,
      releaseTemperatureSlope: value,
      recoveryTemperatureC: value.optional(),
      recoveryTemperatureSlope: nonnegative.optional(),
      spawningExposureRate: nonnegative.optional(),
      depositionLossPerExposure: probability.optional(),
    }).optional(),
  }),
  biology: rec({
    backgroundHazard: z.tuple([nonnegativeRow, nonnegativeRow]),
    participation: probabilityRow,
    fecundity: nonnegativeRow,
    eggSurvival: probability,
    capacityPerKm: value.positive(),
    entry: probabilityRow,
    growth: z.array(probabilityRow),
    juvenileBands: z.array(z.boolean()),
    referenceEggs: value.positive(),
    referenceDensity: nonnegative,
    growthSlope: nonnegative,
    survivalSlope: value,
    emigration: probabilityRow,
    arrivals: nonnegativeRow,
    disturbanceProbability: probability,
    disturbanceSurvival: probabilityRow,
  }),
  age: rec({
    fecundity: z.array(nonnegativeRow).optional(),
    backgroundHazard: z.tuple([z.array(nonnegativeRow), z.array(nonnegativeRow)]).optional(),
    initialAgeLength: z.array(z.array(integer)),
    lengthAtAge: z.array(z.array(probabilityRow)),
    arrivals: nonnegativeRow,
    disturbanceSurvival: probabilityRow,
    participation: z.array(probabilityRow).nullable(),
  }),
  environment: rec({
    phi: value.gt(-1).lt(1),
    covariance: z.array(z.array(value)).min(1).max(12),
    hazardLoading: z.array(value),
    fecundityLoading: z.array(value),
    earlySurvivalLoading: z.array(value),
    history: z.array(z.array(value)).nullable(),
  }),
  outerBank: z
    .array(
      rec({
        initial: z.array(integer).optional(),
        initialAgeLength: z.array(z.array(integer)).optional(),
        initialByReach: z.array(z.array(integer)).optional(),
        label: text,
        weight: probability,
        fecundityMultiplier: nonnegative,
        hazardMultiplier: nonnegative,
        capacityMultiplier: value.positive(),
        effortMultiplier: nonnegative,
      }),
    )
    .min(1),
  reaches: reaches.optional(),
  arrivalHistory: z.array(z.array(integer)).optional(),
  model: rec({
    structure: z.enum(['length', 'age']),
    feedback: z.enum(['recruitment', 'growth', 'juvenile-survival']),
    exposure: z.enum(['proportional', 'saturating']),
    reddCorrelation: probability.optional(),
    olderGrowth: rec({
      sourceBands: z.array(integer).min(1),
      competitorBands: z.array(integer).min(1),
      competitorWeights: z.array(nonnegative).min(1),
      referenceDensity: nonnegative,
      slope: nonnegative,
    }).optional(),
    recruitmentShape: z.enum(['beverton-holt', 'ricker']).optional(),
    access: rec({ highUseFraction: value.gt(0).lt(1), fidelity: probability }).optional(),
  }),
  policies: z.tuple([policy, policy]),
  survey: rec({
    coverage: probabilityRow,
    detection: probabilityRow,
    classification: z.array(probabilityRow),
    visits: z.array(z.boolean()),
  }).nullable(),
  run: rec({
    years: positiveInteger.max(4095),
    threshold: positiveInteger,
    largeBand: integer,
    outer: positiveInteger.max(2 ** 24),
    inner: positiveInteger.max(2 ** 16),
    seed: z.string().regex(/^[\da-fA-F]{16}$/, 'supply exactly 16 hexadecimal digits'),
    drawLandings: z.boolean(),
    catchableReference: z
      .union([
        rec({ kind: z.literal('unfished') }),
        rec({ kind: z.literal('capacity'), fishPerKm: value.positive(), source: text }),
      ])
      .optional(),
  }),
});

function fail(path: string, expected: string, actual: unknown): never {
  throw new Error(path + ': expected ' + expected + ', found ' + String(actual) + '.');
}
function length(row: readonly unknown[], n: number, path: string) {
  if (row.length !== n) fail(path, 'an array of length ' + n, row.length);
}
function unitMass(row: readonly number[], path: string) {
  const total = row.reduce((a, b) => a + b, 0);
  if (Math.abs(total - 1) > 1e-12) fail(path, 'probabilities summing to one', total);
}

/** Positive-semidefinite Cholesky. Zero pivots are valid for structural zero variance and perfect correlations. */
export function covarianceFactor(matrix: number[][]): number[][] {
  const n = matrix.length;
  const factor = Array.from({ length: n }, () => Array<number>(n).fill(0));
  matrix.forEach((row, i) => length(row, n, 'environment.covariance[' + i + ']'));
  matrix.forEach((row, i) => {
    if (row[i] < 0) fail('environment.covariance[' + i + '][' + i + ']', 'a nonnegative variance', row[i]);
    for (let j = 0; j <= i; j++) {
      const scale = Math.max(Number.MIN_VALUE, Math.abs(row[j]), Math.sqrt(row[i]) * Math.sqrt(matrix[j][j]));
      const tolerance = 32 * Number.EPSILON * scale * n;
      if (Math.abs(row[j] - matrix[j][i]) > tolerance)
        fail('environment.covariance', 'a symmetric matrix', 'different entries at ' + i + ',' + j);
      let residual = row[j];
      for (let k = 0; k < j; k++) residual -= factor[i][k] * factor[j][k];
      if (i === j) {
        if (residual < -tolerance)
          fail(
            'environment.covariance',
            'a positive semidefinite matrix',
            'negative pivot at dimension ' + i,
          );
        factor[i][j] = Math.sqrt(Math.max(0, residual));
      } else if (factor[j][j] === 0) {
        if (Math.abs(residual) > tolerance)
          fail('environment.covariance', 'zero residual covariance at a zero pivot', residual);
      } else {
        factor[i][j] = residual / factor[j][j];
      }
    }
  });
  return factor;
}

export function prepareScenario(input: unknown, options?: { savedResult?: boolean; legacyFishingRules?: boolean }): Scenario {
  const parsed = shape.safeParse(input);
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues
        .slice(0, 6)
        .map((issue) => (issue.path.join('.') || 'scenario') + ': ' + issue.message)
        .join('\n'),
    );
  }
  const s: Scenario = parsed.data;
  if (!options?.savedResult) {
    if (!s.model.access) s.model.access = { ...defaultAccess };
    if (s.population.season)
      for (const policy of s.policies) policy.afternoonShare ??= 0.5;
  }
  if (s.run.years > 100 && !options?.savedResult)
    fail('run.years', 'an integer from 1 through 100 for a new simulation', s.run.years);
  const { population: p, biology: b, age, environment: e, run } = s;
  if (p.season) {
    const season = p.season,
      [am, pm] = season.dayparts;
    if (season.spawningEnd !== p.spawningDate)
      fail(
        'population.season.spawningEnd',
        'the brood deposition date ' + p.spawningDate,
        season.spawningEnd,
      );
    const cycle = (md: string) => (md <= p.censusDate ? '1' : '0') + md;
    if (cycle(season.spawningStart) > cycle(p.spawningDate) || season.spawningStart === p.censusDate)
      fail(
        'population.season.spawningStart',
        'inside the interval ending at brood deposition',
        season.spawningStart,
      );
    if (!(am.start < am.end && am.end <= pm.start && pm.start < pm.end))
      fail(
        'population.season.dayparts',
        'two disjoint ordered fishing periods on the same local day',
        am.start + '–' + am.end + ' and ' + pm.start + '–' + pm.end,
      );
    if ((season.recoveryTemperatureSlope ?? 0) > 0 && season.recoveryTemperatureC === undefined)
      fail('population.season.recoveryTemperatureC', 'recovery water temperature in °C for a positive recovery slope', 'missing');
  }
  s.policies.forEach((pol, i) => {
    const path = 'policies[' + i + ']';
    const gears = pol.windows.flat();
    if (options?.legacyFishingRules && !p.season) return; // These archives used the supplied windows directly.
    const selective = options?.legacyFishingRules ? pol.selectiveOnly : selectiveGearOnly(pol);
    if (selective && policyOpening(p.season, pol) !== 'closed'
        && gears.some(g => g.selectiveCompliant === undefined && (g.annualHours ?? [g.hours]).some(h => h > 0)))
      fail(path + '.windows', 'each gear classified for selective-gear compliance', 'an unclassified gear');
    if (p.season) return;
    const opening = policyOpening(undefined, pol);
    if (opening && opening !== 'closed') fail(path + '.opening', 'population.season for dated fishing rules', opening);
    if (pol.advisory || pol.afternoonShare !== undefined || gears.some(g => g.daypartCatchability !== undefined))
      fail(path, 'population.season for advice, daypart effort or warm-day catchability', 'daypart or advisory inputs');
  });
  const bands = p.lengthEdges.length,
    cells = bands * 2;
  if (p.lengthEdges[0] !== 0 || p.lengthEdges.some((edge, i) => i > 0 && edge <= p.lengthEdges[i - 1])) {
    fail(
      'population.lengthEdges',
      'strictly increasing lower bounds starting at zero, in mm fork length',
      p.lengthEdges,
    );
  }
  if (p.censusDate === p.spawningDate)
    fail('population.spawningDate', 'a date distinct from the autumn census', p.spawningDate);
  if (run.largeBand >= bands)
    fail('run.largeBand', 'a zero-based length-band index below ' + bands, run.largeBand);
  length(p.initial, cells, 'population.initial');
  if (!Number.isSafeInteger(p.initial.reduce((a, b) => a + b, 0)))
    fail('population.initial', 'a safe integer total', p.initial);
  length(b.fecundity, bands, 'biology.fecundity');
  length(b.juvenileBands, bands, 'biology.juvenileBands');
  for (const k of ['participation', 'entry', 'emigration', 'arrivals', 'disturbanceSurvival'] as const)
    length(b[k], cells, 'biology.' + k);
  b.backgroundHazard.forEach((row, i) => length(row, cells, 'biology.backgroundHazard[' + i + ']'));
  unitMass(b.entry, 'biology.entry');
  length(b.growth, cells, 'biology.growth');
  b.growth.forEach((row, c) => {
    const path = 'biology.growth[' + c + ']',
      from = Math.floor(c / 2);
    length(row, bands, path);
    unitMass(row, path);
    if (row.slice(0, from).some((x) => x !== 0))
      fail(path, 'zero transition probability to smaller lengths', row);
    if (s.model.feedback === 'growth' && b.juvenileBands[from] && row[from] === 0)
      fail(path, 'positive stasis in a density-sensitive growth band', row);
  });
  if (s.model.feedback !== 'recruitment' && !b.juvenileBands.some(Boolean))
    fail('biology.juvenileBands', 'at least one juvenile band for this alternative', b.juvenileBands);
  const older = s.model.olderGrowth;
  if (older) {
    if (s.model.structure !== 'length')
      fail('model.olderGrowth', 'unset for annual-age structure', older);
    if (older.competitorBands.length !== older.competitorWeights.length)
      fail('model.olderGrowth', 'competitorBands and competitorWeights with equal lengths', older);
    if (s.model.feedback !== 'recruitment')
      fail('model.olderGrowth', 'recruitment feedback for the older-growth comparator', s.model.feedback);
    older.sourceBands.forEach((band, i) => {
      if (band >= bands) fail('model.olderGrowth.sourceBands[' + i + ']', 'a length-band index below ' + bands, band);
    });
    older.competitorBands.forEach((band, i) => {
      if (band >= bands) fail('model.olderGrowth.competitorBands[' + i + ']', 'a length-band index below ' + bands, band);
    });
    if (new Set(older.sourceBands).size !== older.sourceBands.length)
      fail('model.olderGrowth.sourceBands', 'unique affected length bands', older.sourceBands);
    if (new Set(older.competitorBands).size !== older.competitorBands.length)
      fail('model.olderGrowth.competitorBands', 'unique competitor band indices', older.competitorBands);
    if (older.competitorWeights.every((weight) => weight === 0))
      fail('model.olderGrowth.competitorWeights', 'at least one positive competitor weight', older.competitorWeights);
    older.sourceBands.forEach((band, i) => {
      const rows = b.growth.slice(2 * band, 2 * band + 2);
      if (!rows.some(row => row[band] > 0 && row.slice(band + 1).some(x => x > 0)))
        fail('model.olderGrowth.sourceBands[' + i + ']', 'an affected class with positive stasis and upward growth for at least one sex', band);
    });
  }
  if (p.boundary === 'closed' && [...b.emigration, ...b.arrivals].some((x) => x !== 0))
    fail('biology.emigration / arrivals', 'all zero for a closed population', 'positive exchange');
  if (s.model.structure === 'age') {
    if (s.model.feedback !== 'recruitment')
      fail('model.feedback', 'recruitment for the annual-age comparator', s.model.feedback);
    const ages = age.initialAgeLength.length;
    if (ages < 2 || ages * cells > 1024)
      fail('age.initialAgeLength', 'at least two ages and at most 1024 age-length-sex cells', ages + ' ages');
    age.initialAgeLength.forEach((row, a) => length(row, cells, 'age.initialAgeLength[' + a + ']'));
    p.initial.forEach((n, c) => {
      const total = age.initialAgeLength.reduce((sum, row) => sum + row[c], 0);
      if (n !== total)
        fail(
          'age.initialAgeLength / population.initial',
          'matching initial counts in cell ' + c,
          total + ' and ' + n,
        );
    });
    length(age.lengthAtAge, ages, 'age.lengthAtAge');
    age.lengthAtAge.forEach((bySex, a) => {
      length(bySex, 2, 'age.lengthAtAge[' + a + ']');
      bySex.forEach((row, x) => {
        const path = 'age.lengthAtAge[' + a + '][' + x + ']';
        length(row, bands, path);
        unitMass(row, path);
        if (a !== 0) return;
        const share = b.entry.filter((_, c) => c % 2 === x).reduce((a, b) => a + b, 0);
        if (share > 0 && row.some((v, i) => Math.abs(v - b.entry[2 * i + x] / share) > 1e-12))
          fail(path, 'age-zero lengths consistent with local entry conditional on sex', row);
      });
    });
    length(age.arrivals, ages * 2, 'age.arrivals');
    length(age.disturbanceSurvival, ages * 2, 'age.disturbanceSurvival');
    if (p.boundary === 'closed' && age.arrivals.some((x) => x !== 0))
      fail('age.arrivals', 'zero for a closed population', age.arrivals);
    if (age.fecundity) {
      length(age.fecundity, ages, 'age.fecundity');
      age.fecundity.forEach((row, a) => length(row, bands, 'age.fecundity[' + a + ']'));
    }
    age.backgroundHazard?.forEach((window, w) => {
      length(window, ages, 'age.backgroundHazard[' + w + ']');
      window.forEach((row, a) => length(row, cells, 'age.backgroundHazard[' + w + '][' + a + ']'));
    });
    if (age.participation) {
      length(age.participation, ages, 'age.participation');
      age.participation.forEach((row, a) => length(row, cells, 'age.participation[' + a + ']'));
    }
  }
  for (const [arm, policy] of s.policies.entries()) {
    policy.windows.forEach((group, w) => {
      if (group.length > 32)
        fail('policies[' + arm + '].windows[' + w + ']', 'at most 32 gear strata', group.length);
      group.forEach((g, i) => {
        const path = 'policies[' + arm + '].windows[' + w + '][' + i + ']';
        if (g.annualHours) length(g.annualHours, run.years, path + '.annualHours');
        if (s.reaches) {
          if (g.reach === undefined || g.reach >= s.reaches.names.length)
            fail(path + '.reach', 'a zero-based reach index', g.reach);
          if (g.firstEffortShare === undefined)
            fail(path + '.firstEffortShare', 'the fraction of this gear effort before exchange', 'missing');
          if (g.fishedKm > s.reaches.habitatKm[g.reach])
            fail(path + '.fishedKm', 'fished km within the selected reach', g.fishedKm);
        } else if (g.reach !== undefined || g.firstEffortShare !== undefined)
          fail(path, 'reach fields only with a declared reach network', 'no reach network');
        const hasEffort = g.annualHours ? g.annualHours.some((v) => v > 0) : g.hours > 0;
        if (hasEffort && g.fishedKm <= 0)
          fail(path + '.fishedKm', 'positive fished kilometres for positive angler-hours', g.fishedKm);
        if (g.fishedKm > p.habitatKm)
          fail(path + '.fishedKm', 'a fished footprint within the population habitat', g.fishedKm);
        length(g.legal, bands, path + '.legal');
        for (const k of [
          'overlap',
          'vulnerability',
          'retainLegal',
          'retainProtected',
          'releaseMortality',
        ] as const)
          length(g[k], cells, path + '.' + k);
        if (!g.vulnerability.includes(1))
          fail(path + '.vulnerability', 'a reference cell with vulnerability one', g.vulnerability);
      });
    });
  }
  if (s.arrivalHistory) {
    length(s.arrivalHistory, run.years, 'arrivalHistory');
    const means = s.model.structure === 'age' ? age.arrivals : b.arrivals;
    if (means.some((v) => v !== 0))
      fail('arrivalHistory', 'zero Poisson means when external arrivals are conditioned on a history', means);
    s.arrivalHistory.forEach((row, t) => {
      length(row, means.length, 'arrivalHistory[' + t + ']');
      if (p.boundary === 'closed' && row.some((v) => v !== 0))
        fail('arrivalHistory', 'no arrivals in a closed population', row);
    });
  }
  if (p.boundary === 'closed' || s.reaches) {
    const boundary = s.reaches ? 'named reaches with supplied seasonal arrivals' : 'closed population';
    if (p.sourceSharesPulse)
      fail('population.sourceSharesPulse', 'an open single unit with annual external supply', boundary);
    s.policies.forEach((pol, i) => {
      if (pol.sourceArrivalFraction !== undefined)
        fail('policies[' + i + '].sourceArrivalFraction', 'an open single unit with annual external supply', boundary);
    });
  }
  if (s.reaches) {
    const network = s.reaches,
      R = network.names.length;
    if (s.model.structure !== 'length')
      fail('reaches', 'the length-stage structure for seasonal exchange', s.model.structure);
    if (R * cells > 1024) fail('reaches', 'at most 1024 reach-length-sex cells', R * cells);
    if (new Set(network.names).size !== R) fail('reaches.names', 'distinct reach names', network.names);
    if (b.emigration.some((v) => v !== 0) || b.arrivals.some((v) => v !== 0) || s.arrivalHistory)
      fail(
        'reaches',
        'seasonal exchange as the sole movement model',
        'annual arrivals or emigration also supplied',
      );
    length(network.habitatKm, R, 'reaches.habitatKm');
    const km = network.habitatKm.reduce((x, y) => x + y, 0);
    if (Math.abs(km - p.habitatKm) > 1e-12 * Math.max(km, p.habitatKm))
      fail('reaches.habitatKm', 'disjoint reaches summing to population habitat km', km);
    length(network.initial, R, 'reaches.initial');
    network.initial.forEach((row, i) => length(row, cells, 'reaches.initial[' + i + ']'));
    for (let c = 0; c < cells; c++)
      if (network.initial.reduce((v, row) => v + row[c], 0) !== p.initial[c])
        fail('reaches.initial', 'agreement with population.initial in cell ' + c, 'different total');
    length(network.recruitmentShare, cells, 'reaches.recruitmentShare');
    network.recruitmentShare.forEach((row, c) => {
      length(row, R, 'reaches.recruitmentShare[' + c + ']');
      unitMass(row, 'reaches.recruitmentShare[' + c + ']');
    });
    network.windows.forEach((w, t) => {
      const path = 'reaches.windows[' + t + ']';
      length(w.transition, R, path + '.transition');
      length(w.arrivals, R, path + '.arrivals');
      w.transition.forEach((byCell, i) => {
        length(byCell, cells, path + '.transition[' + i + ']');
        byCell.forEach((row, c) => {
          length(row, R + 1, path + '.transition[' + i + '][' + c + ']');
          unitMass(row, path + '.transition');
          if (p.boundary === 'closed' && row[R] !== 0)
            fail(path + '.transition', 'zero external exit from a closed unit', row[R]);
        });
      });
      w.arrivals.forEach((row, i) => {
        length(row, cells, path + '.arrivals[' + i + ']');
        if (p.boundary === 'closed' && row.some((v) => v !== 0))
          fail(path + '.arrivals', 'zero arrivals into a closed unit', row);
      });
    });
  }
  s.outerBank.forEach((draw, i) => {
    const path = 'outerBank[' + i + ']',
      initial = draw.initial;
    if (!initial) {
      if (draw.initialAgeLength || draw.initialByReach)
        fail(path + '.initial', 'total length-sex counts alongside a joint census', 'missing');
      return;
    }
    length(initial, cells, path + '.initial');
    if (!Number.isSafeInteger(initial.reduce((v, n) => v + n, 0)))
      fail(path + '.initial', 'a safe integer total', initial);
    const joint = s.reaches
      ? draw.initialByReach
      : s.model.structure === 'age'
        ? draw.initialAgeLength
        : null;
    const rows = s.reaches
      ? s.reaches.names.length
      : s.model.structure === 'age'
        ? age.initialAgeLength.length
        : 0;
    if (rows) {
      if (!joint)
        fail(path, 'a matching joint initial census for the active age or reach structure', 'missing');
      length(joint, rows, path + ' joint census');
      joint.forEach((row, j) => length(row, cells, path + ' joint row ' + j));
      initial.forEach((v, c) => {
        if (joint.reduce((total, row) => total + row[c], 0) !== v)
          fail(
            path,
            'joint counts agreeing with the length-sex initial census at cell ' + c,
            'different sum',
          );
      });
    }
  });
  unitMass(
    s.outerBank.map((d) => d.weight),
    'outerBank weights',
  );
  const n = e.covariance.length;
  covarianceFactor(e.covariance);
  for (const k of ['hazardLoading', 'fecundityLoading', 'earlySurvivalLoading'] as const)
    length(e[k], n, 'environment.' + k);
  if (e.history) {
    length(e.history, run.years, 'environment.history');
    e.history.forEach((row, t) => length(row, n, 'environment.history[' + t + ']'));
  }
  if (s.survey) {
    length(s.survey.visits, run.years, 'survey.visits');
    length(s.survey.coverage, cells, 'survey.coverage');
    length(s.survey.detection, cells, 'survey.detection');
    length(s.survey.classification, cells, 'survey.classification');
    const categories = s.survey.classification[0].length;
    if (categories < 1 || categories > 1023)
      fail('survey.classification', 'one to 1023 observation categories', categories);
    s.survey.classification.forEach((row, c) => {
      length(row, categories, 'survey.classification[' + c + ']');
      unitMass(row, 'survey.classification[' + c + ']');
    });
  }
  return s;
}
