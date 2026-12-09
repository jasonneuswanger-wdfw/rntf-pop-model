import test from 'node:test';
import assert from 'node:assert/strict';
import { exampleScenario } from '../src/scenario.ts';
import { projectPair } from '../src/projection.ts';
import { fishWindow } from '../src/fishing.ts';
import { stream } from '../src/rng.ts';
import type { Policy } from '../src/types.ts';

test('paired identical policies give identical trajectories', () => {
  const s = exampleScenario();
  s.policies = [s.policies[0], { ...s.policies[0], name: 'same law, different label' }];
  const [a, b] = projectPair(s, 0, 0);
  assert.deepEqual(a, b);
});

test('no males means zero spawners and zero recruits', () => {
  const s = exampleScenario();
  s.population.initial = [50, 0, 0, 0, 0, 0];
  s.run.years = 1;
  const [a] = projectPair(s, 0, 0);
  assert.equal(a[0].spawners, 0);
  assert.equal(a[0].recruits, 0);
});

test('100 harmless expected landings yield 63.212 expected distinct fish', () => {
  const s = exampleScenario();
  const p: Policy = {
    ...s.policies[0],
    windows: [
      [
        {
          name: 'unit',
          hours: 1,
          fishedKm: 1,
          catchability: 1,
          halfSaturation: 0,
          overlap: [1, 1, 1, 1, 1, 1],
          vulnerability: [1, 1, 1, 1, 1, 1],
          legal: [true, true, true],
          retainLegal: [0, 0, 0, 0, 0, 0],
          retainProtected: [0, 0, 0, 0, 0, 0],
          releaseMortality: [0, 0, 0, 0, 0, 0],
        },
      ],
      [
        {
          name: 'off',
          hours: 0,
          fishedKm: 1,
          catchability: 0,
          halfSaturation: 0,
          overlap: [1, 1, 1, 1, 1, 1],
          vulnerability: [1, 1, 1, 1, 1, 1],
          legal: [true, true, true],
          retainLegal: [0, 0, 0, 0, 0, 0],
          retainProtected: [0, 0, 0, 0, 0, 0],
          releaseMortality: [0, 0, 0, 0, 0, 0],
        },
      ],
    ],
  };
  s.population.initial = [100, 0, 0, 0, 0, 0];
  s.population.lengthEdges = [0, 120, 200];
  const r = fishWindow(s, p, 0, s.population.initial, [0, 0, 0, 0, 0, 0], 1, (process, cell, sub = 0) =>
    stream(s.run.seed, 0, 0, 0, 0, process, cell, sub, 0),
  );
  assert.equal(r.expectedLandings, 100);
  assert.ok(Math.abs(r.expectedDistinct - 63.2120558829) < 1e-9);
});

test('age structure returns age summaries and terminal length assignment', () => {
  const s = exampleScenario();
  s.model.structure = 'age';
  s.run.years = 2;
  const [a] = projectPair(s, 0, 0);
  assert.equal(a.length, 2);
  assert.ok(a.every((row) => row.byAge !== null));
  assert.ok(a.every((row) => row.byBand.length === 3));
});

test('complete disturbance removes fish before open arrivals', () => {
  const s = exampleScenario();
  s.population.boundary = 'open';
  s.run.years = 1;
  s.biology.disturbanceProbability = 1;
  s.biology.disturbanceSurvival = Array(6).fill(0);
  s.biology.arrivals = [4, 4, 0, 0, 0, 0];
  s.age.arrivals = Array(6).fill(0);
  const [a] = projectPair(s, 0, 0);
  assert.equal(a[0].pulseDeaths > 0, true);
  assert.ok(a[0].immigrants >= 0);
});

test('survey and landing toggles do not change latent totals', () => {
  const a = exampleScenario(),
    b = exampleScenario();
  a.run.drawLandings = false;
  b.run.drawLandings = true;
  a.survey = null;
  b.survey = {
    coverage: Array(6).fill(1),
    detection: Array(6).fill(1),
    classification: Array.from({ length: 6 }, () => [1]),
    visits: [true],
  };
  const [x] = projectPair(a, 0, 0),
    [y] = projectPair(b, 0, 0);
  assert.deepEqual(
    x.map((r) => r.total),
    y.map((r) => r.total),
  );
  assert.deepEqual(
    x.map((r) => r.spawners),
    y.map((r) => r.spawners),
  );
});
