import test from 'node:test';
import assert from 'node:assert/strict';
import { fishWindow } from '../src/fishing.ts';
import { CounterStream } from '../src/rng.ts';
import type { Policy, Scenario } from '../src/types.ts';

const gear = (x: Partial<Policy['windows'][0][number]> = {}) => ({
  name: 'test',
  hours: 0,
  fishedKm: 1,
  catchability: 1,
  halfSaturation: 0,
  overlap: [1, 1, 1, 1, 1, 1],
  vulnerability: [1, 1, 1, 1, 1, 1],
  legal: [true, true, true],
  retainLegal: [0, 0, 0, 0, 0, 0],
  retainProtected: [0, 0, 0, 0, 0, 0],
  releaseMortality: [0, 0, 0, 0, 0, 0],
  ...x,
});
const scenario = (): Scenario => ({
  format: 'rntf-scenario-v1',
  name: 'test',
  assumptions: '',
  evidence: { revision: 'test', references: [] },
  population: {
    taxon: 'cutthroat',
    habitatKm: 1,
    boundary: 'closed',
    censusDate: '10-01',
    spawningDate: '04-01',
    lengthUnit: 'mm fork length',
    lengthEdges: [0],
    initial: [10, 10],
  },
  biology: {
    backgroundHazard: [
      [0, 0],
      [0, 0],
    ],
    participation: [0, 0],
    fecundity: [0],
    eggSurvival: 0,
    capacityPerKm: 1,
    entry: [0.5, 0.5],
    growth: [
      [1, 0],
      [0, 1],
    ],
    juvenileBands: [true],
    referenceEggs: 1,
    referenceDensity: 1,
    growthSlope: 0,
    survivalSlope: 0,
    emigration: [0, 0],
    arrivals: [0, 0],
    disturbanceProbability: 0,
    disturbanceSurvival: [1, 1],
  },
  age: { initialAgeLength: [], lengthAtAge: [], arrivals: [], disturbanceSurvival: [], participation: null },
  environment: {
    phi: 0,
    covariance: [],
    hazardLoading: [],
    fecundityLoading: [],
    earlySurvivalLoading: [],
    history: null,
  },
  outerBank: [
    {
      weight: 1,
      label: 'test',
      fecundityMultiplier: 1,
      hazardMultiplier: 1,
      capacityMultiplier: 1,
      effortMultiplier: 1,
    },
  ],
  model: { structure: 'length', feedback: 'recruitment', exposure: 'proportional' },
  policies: [
    { name: 'current', windows: [[gear()], [gear()]] },
    { name: 'alternative', windows: [[gear()], [gear()]] },
  ],
  survey: null,
  run: { years: 1, threshold: 5, largeBand: 0, inner: 1, outer: 1, seed: '1234', drawLandings: false },
});
const run = (s: Scenario, p: Policy, counts = [10, 10]) =>
  fishWindow(s, p, 0, counts, [0, 0], 1, () => new CounterStream('0000000000001234', [0, 0, 0, 0]));

test('zero effort preserves counts', () => {
  const s = scenario(),
    r = run(s, s.policies[0]);
  assert.deepEqual(r.survivors, [10, 10]);
  assert.equal(r.expectedLandings, 0);
  assert.equal(r.expectedDistinct, 0);
});
test('complete retention has no release deaths', () => {
  const s = scenario();
  s.policies[0].windows[0] = [gear({ hours: 1, retainLegal: [1, 1] })];
  const r = run(s, s.policies[0]);
  assert.equal(r.releaseDeaths, 0);
  assert.ok(r.retained > 0);
});
test('availability-weighted saturation differs from proportional exposure', () => {
  const a = scenario(),
    b = scenario(),
    g = gear({ hours: 1, halfSaturation: 10, fishedKm: 2, overlap: [1, 0, 1, 0, 1, 0] }),
    h = gear({ hours: 1, fishedKm: 2, overlap: g.overlap });
  a.model.exposure = 'saturating';
  a.policies[0].windows[0] = [g];
  b.policies[0].windows[0] = [h];
  assert.ok(
    run(a, a.policies[0], [100, 1]).expectedLandings < run(b, b.policies[0], [100, 1]).expectedLandings,
  );
});
test('opposite-sex count conservation', () => {
  const s = scenario();
  s.run.drawLandings = true;
  s.policies[0].windows[0] = [gear({ hours: 1, overlap: [1, 0, 1, 0, 1, 0] })];
  const r = run(s, s.policies[0]);
  assert.equal(
    r.retained + r.releaseDeaths + r.backgroundDeaths + r.survivors.reduce((a, n) => a + n, 0),
    20,
  );
});
