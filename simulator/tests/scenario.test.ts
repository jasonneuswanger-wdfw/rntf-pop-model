import test from 'node:test';
import assert from 'node:assert/strict';
import { exampleScenario } from '../src/scenario.ts';
import { prepareScenario, covarianceFactor } from '../src/validation.ts';
import { projectPair } from '../src/projection.ts';

test('length-sex dimensions and zero-based legal bands are validated', () => {
  const s = exampleScenario();
  s.policies[0].windows[0][0].legal = [false, true, true];
  assert.equal(prepareScenario(s).population.initial.length, 6);
  s.policies[0].windows[0][0].legal = [true, false];
  assert.throws(() => prepareScenario(s), /legal/);
});

test('positive semidefinite zero and singular covariance factors are accepted', () => {
  assert.deepEqual(covarianceFactor([[0]]), [[0]]);
  const factor = covarianceFactor([
    [1, 1],
    [1, 1],
  ]);
  assert.equal(factor[0][0], 1);
  assert.equal(factor[1][1], 0);
  const s = exampleScenario();
  s.environment.covariance = [[0]];
  assert.doesNotThrow(() => prepareScenario(s));
  s.environment.covariance = [
    [1, 2],
    [0, 1],
  ];
  s.environment.hazardLoading = [0, 0];
  s.environment.fecundityLoading = [0, 0];
  s.environment.earlySurvivalLoading = [0, 0];
  assert.throws(() => prepareScenario(s), /symmetric/);
});

test('invalid probability and active-effort inputs fail with field paths', () => {
  const probability = exampleScenario();
  probability.biology.participation[0] = 1.2;
  assert.throws(() => prepareScenario(probability), /participation/);
  const effort = exampleScenario();
  effort.policies[0].windows[0][0].hours = 1;
  effort.policies[0].windows[0][0].fishedKm = 0;
  assert.throws(() => prepareScenario(effort), /fishedKm/);
});

test('zero-weight initial draw is never selected and weighted initial counts are shared', () => {
  const s = exampleScenario();
  s.run.outer = 8;
  s.outerBank = [
    { ...s.outerBank[0], weight: 0, initial: [0, 0, 0, 0, 0, 0] },
    { ...s.outerBank[0], label: 'weighted resident state', weight: 1, initial: s.population.initial.slice() },
  ];
  const prepared = prepareScenario(s);
  assert.equal(prepared.outerBank[0].weight, 0);
  prepared.policies[1] = structuredClone(prepared.policies[0]);
  const [a, b] = projectPair(prepared, 0, 0);
  assert.ok(a[0].total > 0);
  assert.deepEqual(
    a.map((row) => row.total),
    b.map((row) => row.total),
  );
});

test('initially empty closed state remains empty and open arrivals can reoccupy it', () => {
  const s = exampleScenario();
  s.population.initial.fill(0);
  s.outerBank[0].initial = s.population.initial.slice();
  s.biology.arrivals = Array(6).fill(0);
  const [closed] = projectPair(prepareScenario(s), 0, 0);
  assert.ok(closed.every((row) => row.total === 0));
  const open = structuredClone(s);
  open.population.boundary = 'open';
  open.biology.arrivals = [3, 3, 0, 0, 0, 0];
  const [reoccupied] = projectPair(prepareScenario(open), 0, 0);
  assert.ok(reoccupied.some((row) => row.immigrants > 0 && row.total > 0));
});

test('annual effort schedule equal to a constant schedule produces the same trajectory', () => {
  const constant = exampleScenario();
  constant.run.years = 2;
  const scheduled = structuredClone(constant);
  for (const policy of scheduled.policies)
    for (const gears of policy.windows)
      for (const gear of gears) gear.annualHours = Array(2).fill(gear.hours);
  const [a] = projectPair(prepareScenario(constant), 0, 0);
  const [b] = projectPair(prepareScenario(scheduled), 0, 0);
  assert.deepEqual(a, b);
});

test('conditioned arrival history supplies arrivals instead of Poisson means', () => {
  const s = exampleScenario();
  s.run.years = 2;
  s.population.boundary = 'open';
  s.biology.arrivals = Array(6).fill(0);
  s.arrivalHistory = [
    [4, 4, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
  ];
  const [a] = projectPair(prepareScenario(s), 0, 0);
  assert.equal(a[0].immigrants, 8);
  assert.equal(a[1].immigrants, 0);
});
