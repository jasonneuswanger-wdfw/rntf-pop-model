import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exampleScenario, lengthLimitExample, prepareScenario } from '../src/scenario.ts';
import { projectPair } from '../src/projection.ts';
import { runScenario } from '../src/run.ts';
import { stream, philox4x32 } from '../src/rng.ts';
import { sweepPoints } from '../src/comparisons.ts';
import { parseSweep } from '../src/files.ts';

test('mean catches by gear, window and fork length reconcile across all pairs', async () => {
  const s = exampleScenario();
  s.run.years = 2;
  s.run.outer = 32;
  s.run.drawLandings = true;
  const second = structuredClone(s.policies[1].windows[1][0]);
  second.name = 'Large fish only';
  second.vulnerability = [0, 0, 0, 0, 1, 1];
  s.policies[1].windows[1].push(second);
  const result = await runScenario(s);
  const keys = ['expectedLandings', 'landings', 'retained', 'releaseDeaths'] as const;
  for (const year of result.annual)
    for (const arm of year.arms) {
      const gears = arm.meanCatchByWindow!.flat();
      for (const key of keys) {
        const total = gears.reduce((n, g) => n + g[key]!, 0);
        assert.ok(Math.abs(total - arm.metrics[key]!.mean) < 1e-12);
        for (const g of gears)
          assert.ok(Math.abs(g[key]! - g.byBand![key]!.reduce((n, v) => n + v, 0)) < 1e-12);
      }
    }
  const size = result.annual[1].arms[1].meanCatchByWindow![1][1].byBand!;
  assert.deepEqual(size.expectedLandings.slice(0, 2), [0, 0]);
  assert.ok(size.expectedLandings[2] > 0);
});

test('one female exposed to lethal releases and an unexposed mate give the hand-derived contrast', async () => {
  const s = lengthLimitExample();
  s.population.initial = [0, 0, 0, 0, 1, 1];
  s.run.years = 1;
  s.run.outer = 2048;
  s.run.threshold = 1;
  s.biology.backgroundHazard = [Array(6).fill(0), Array(6).fill(0)];
  s.biology.participation = Array(6).fill(1);
  s.biology.fecundity.fill(0);
  s.environment.history = [[0]];
  s.policies.forEach((p) =>
    p.windows.forEach((w) =>
      w.forEach((g) => {
        g.hours = 0;
        g.legal.fill(false);
        g.retainProtected.fill(0);
        g.releaseMortality.fill(0.5);
      }),
    ),
  );
  const g = s.policies[0].windows[0][0];
  g.fishedKm = 1;
  g.hours = 1;
  g.catchability = 2 * Math.LN2;
  g.overlap = [0, 0, 0, 0, 1, 0];
  g.vulnerability.fill(1);
  const result = await runScenario(s);
  const e = result.endpoints!;
  assert.equal(e.risks[1].estimate, 0);
  assert.equal(result.annual[0].arms[1].metrics.spawners?.mean, 1);
  assert.ok(Math.abs(e.spawnersDifference.estimate - 0.5) < 0.045);
  assert.ok(Math.abs(e.riskDifference.estimate + 0.5) < 0.045);
  assert.ok(Math.abs(e.riskDifference.estimate + e.spawnersDifference.estimate) < 1e-12);
  assert.ok(e.riskDifference.low! < -0.5 && e.riskDifference.high! > -0.5);
  s.policies[0].windows.reverse();
  assert.equal((await runScenario(s)).endpoints?.riskDifference.estimate, 0);
});
test('one-step recruitment mean integrates over Poisson egg counts before density feedback', () => {
  const s = exampleScenario();
  s.population.initial = [0, 0, 0, 0, 2, 1];
  s.run.years = 1;
  s.biology.participation.fill(1);
  s.biology.fecundity = [0, 0, 2];
  s.biology.eggSurvival = 0.75;
  s.biology.capacityPerKm = 2 / s.population.habitatKm;
  s.biology.backgroundHazard = [Array(6).fill(0), Array(6).fill(0)];
  s.environment.history = [[0]];
  s.policies.forEach((p) =>
    p.windows.forEach((w) =>
      w.forEach((g) => {
        g.hours = 0;
      }),
    ),
  );
  const prepared = prepareScenario(s),
    muEgg = 4;
  let prob = Math.exp(-muEgg),
    expected = 0,
    secondMoment = 0;
  for (let n = 0; n < 65; n++) {
    const p = 0.75 / (1 + (0.75 * n) / 2),
      mu = n * p;
    expected += prob * mu;
    secondMoment += prob * (n * p * (1 - p) + mu ** 2);
    prob *= muEgg / (n + 1);
  }
  const reps = 3072;
  let total = 0;
  for (let k = 0; k < reps; k++) total += projectPair(prepared, k, 0)[0][0].recruits;
  assert.ok(Math.abs(total / reps - expected) < 5 * Math.sqrt((secondMoment - expected ** 2) / reps));
});
test('Philox counter field order and local increment match independent BigInt packing', () => {
  const seed = '34567890fedcba98',
    coords = [3, 122, 0, 57, 19, 4, 22, 6, 44, 0, 0],
    bits = [3, 24, 10, 16, 12, 8, 8, 10, 10, 5, 22];
  let packed = 0n;
  coords.forEach((v, i) => {
    packed = (packed << BigInt(bits[i])) + BigInt(v);
  });
  const rng = stream(seed, 122, 57, 19, 4, 22, 6, 44, 3);
  for (let i = 0; i < 3; i++) {
    const counter = [0, 1, 2, 3].map((w) => Number(((packed + BigInt(i)) >> BigInt(w * 32)) & 0xffffffffn));
    assert.deepEqual(
      Array.from({ length: 4 }, () => rng.uint32()),
      philox4x32(counter, [0xfedcba98, 0x34567890]),
    );
  }
});
test('a sweep preserves effort timing and reopens as complete point results', async () => {
  const s = exampleScenario();
  s.run.years = 2;
  s.run.outer = 3;
  s.policies[0].windows[0][0].annualHours = [20, 40];
  const pts = sweepPoints(s, 'effort', [0, 1, 2]);
  assert.deepEqual(pts[2].scenario.policies[0].windows[0][0].annualHours, [40, 80]);
  const points = await Promise.all(
    pts.map(async (p) => ({ label: p.label, result: await runScenario(p.scenario) })),
  );
  const saved = parseSweep({ format: 'rntf-sweep-v1', scenario: s, axis: 'effort', points });
  assert.equal(saved.points[0].result.endpoints?.riskDifference.estimate, 0);
  assert.deepEqual(saved.points, points);
});
