import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exampleScenario } from '../src/scenario.ts';
import { runScenario } from '../src/run.ts';
import { reddSurvivalProbability } from '../src/projection.ts';

test('weighted redd mixture has exact conditional mean and variance', () => {
  const groups = [
    { females: 1, eggsPerFemale: 1, cell: 0, exposed: 0 },
    { females: 1, eggsPerFemale: 3, cell: 1, exposed: 0 },
  ];
  const p = 0.2, rho = 0.25, E = 100;
  let mean = 0, secondMoment = 0;
  for (const first of [0, 1]) for (const second of [0, 1]) {
    const weight = (first ? p : 1 - p) * (second ? p : 1 - p);
    const q = reddSurvivalProbability(groups, p, rho, g => g.cell === 0 ? first : second);
    mean += weight * E * q;
    secondMoment += weight * (E * q * (1 - q) + (E * q) ** 2);
  }
  assert.ok(Math.abs(mean - 20) < 1e-12);
  assert.ok(Math.abs(secondMoment - mean ** 2 - 263.5) < 1e-12);
});

test('rho zero and endpoints preserve the original egg law', () => {
  const groups = [{ females: 2, eggsPerFemale: 0, cell: 0, exposed: 0 }];
  assert.equal(reddSurvivalProbability(groups, 0.2, 0, () => 0), 0.2);
  assert.equal(reddSurvivalProbability(groups, 0, 1, () => 0), 0);
  assert.equal(reddSurvivalProbability(groups, 1, 1, () => 2), 1);
});

test('changing the shared redd effect preserves zero egg recruitment in the population run', async () => {
  const s = exampleScenario();
  s.run = { ...s.run, years: 1, outer: 12, inner: 1 };
  s.biology.eggSurvival = 0;
  s.model.reddCorrelation = 1;
  const result = await runScenario(s);
  for (const arm of result.annual[0].arms) assert.equal(arm.metrics.recruits?.mean, 0);
});

test('older-growth option retains recruitment feedback and is zero-slope equivalent', async () => {
  const base = exampleScenario();
  base.run.years = 2;
  base.run.outer = 4;
  base.run.inner = 1;
  const zero = structuredClone(base);
  zero.model.olderGrowth = {
    sourceBands: [0], competitorBands: [2], competitorWeights: [1], referenceDensity: 10, slope: 0,
  };
  const [a, b] = await Promise.all([runScenario(base), runScenario(zero)]);
  assert.deepEqual(a.annual.map((y) => y.arms[0].metrics.recruits), b.annual.map((y) => y.arms[0].metrics.recruits));
  assert.deepEqual(a.annual.map((y) => y.arms[0].meanByBand), b.annual.map((y) => y.arms[0].meanByBand));
});

test('older-growth scenario changes destination allocation while recruitment remains active', async () => {
  const base = exampleScenario();
  base.run.years = 2;
  base.run.outer = 32;
  base.run.inner = 1;
  base.biology.growthSlope = 0;
  const crowded = structuredClone(base);
  crowded.model.olderGrowth = {
    sourceBands: [0], competitorBands: [2], competitorWeights: [1], referenceDensity: 1, slope: 0.2,
  };
  const [a, b] = await Promise.all([runScenario(base), runScenario(crowded)]);
  assert.equal(crowded.model.feedback, 'recruitment');
  assert.notDeepEqual(a.annual[1].arms[0].meanByBand, b.annual[1].arms[0].meanByBand);
});
