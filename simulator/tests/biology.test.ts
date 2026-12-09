import test from 'node:test';
import assert from 'node:assert/strict';
import { projectPair } from '../src/projection.ts';
import { exampleScenario } from '../src/scenario.ts';
import type { Scenario } from '../src/types.ts';

function base(): Scenario {
  const s = exampleScenario();
  s.run.years = 1;
  s.run.outer = 1;
  s.run.inner = 1;
  s.population.initial = [0, 0, 0, 0, 0, 0];
  s.policies.forEach((policy) =>
    policy.windows.forEach((window) =>
      window.forEach((gear) => {
        gear.hours = 0;
      }),
    ),
  );
  s.biology.backgroundHazard = [
    s.biology.backgroundHazard[0].map(() => 0),
    s.biology.backgroundHazard[1].map(() => 0),
  ];
  s.biology.growth = s.biology.growth.map((row, cell) =>
    row.map((_, to) => (to === Math.floor(cell / 2) ? 1 : 0)),
  );
  s.biology.emigration = s.biology.emigration.map(() => 0);
  s.biology.arrivals = s.biology.arrivals.map(() => 0);
  s.biology.disturbanceProbability = 0;
  s.biology.disturbanceSurvival = s.biology.disturbanceSurvival.map(() => 1);
  s.environment.history = [[0]];
  return s;
}

test('two-fish spawner mean agrees with 2500 paired reference paths', () => {
  const s = base();
  s.population.initial[4] = 1;
  s.population.initial[5] = 1;
  s.biology.participation = s.biology.participation.map((_, cell) =>
    cell >= 4 ? (cell % 2 ? 0.75 : 0.65) : 0,
  );
  const expected = 0.65 * (1 - Math.pow(1 - 0.75, 1));
  let total = 0;
  for (let i = 0; i < 2500; i++) total += projectPair(s, i, 0)[0][0].spawners;
  assert.ok(Math.abs(total / 2500 - expected) < 0.035, 'mean differs from expected reference');
});

test('small Poisson egg mean gives the expected recruitment scale', () => {
  const s = base();
  s.population.initial[4] = 1;
  s.population.initial[5] = 1;
  s.biology.participation = s.biology.participation.map((_, cell) => (cell >= 4 ? 1 : 0));
  s.biology.fecundity = [0, 0, 0.001];
  s.biology.eggSurvival = 1;
  s.biology.capacityPerKm = 1e9;
  s.biology.entry = [1, 0, 0, 0, 0, 0];
  let recruits = 0;
  for (let i = 0; i < 5000; i++) recruits += projectPair(s, i, 0)[0][0].recruits;
  assert.ok(Math.abs(recruits / 5000 - 0.001) < 0.001, 'recruitment mean differs from Poisson expectation');
});

test('emigration and disturbance occur before the next autumn census', () => {
  const s = base();
  s.population.initial[4] = 3;
  s.population.initial[5] = 2;
  s.biology.emigration = s.biology.emigration.map((_, cell) => (cell >= 4 ? 1 : 0));
  s.biology.disturbanceProbability = 1;
  s.biology.disturbanceSurvival = s.biology.disturbanceSurvival.map(() => 0);
  const record = projectPair(s, 0, 0)[0][0];
  assert.equal(record.emigrants, 5);
  assert.equal(record.total, 0);
});

test('missing and unvisited surveys remain null', () => {
  const absent = base();
  assert.equal(projectPair(absent, 0, 0)[0][0].observed, null);
  const unvisited = base();
  unvisited.survey = {
    coverage: Array(6).fill(1),
    detection: Array(6).fill(1),
    classification: Array(6)
      .fill(0)
      .map(() => [1]),
    visits: [false],
  };
  assert.equal(projectPair(unvisited, 0, 0)[0][0].observed, null);
});

test('zero effort conserves a closed population with large-class stasis', () => {
  const s = base();
  s.population.initial[4] = 3;
  s.population.initial[5] = 2;
  s.biology.participation = s.biology.participation.map(() => 0);
  const record = projectPair(s, 0, 0)[0][0];
  assert.equal(record.total, 5);
  assert.deepEqual(record.byBand, [0, 0, 5]);
  assert.equal(record.large, 5);
});
