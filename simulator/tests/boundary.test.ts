import assert from 'node:assert/strict';
import test from 'node:test';
import { runScenario } from '../src/run.ts';
import {
  exampleScenario,
  lengthLimitExample,
  prepareScenario,
  preset,
  withBoundary,
} from '../src/scenario.ts';

test('the opening example is an open connected resident focal reach', () => {
  const s = exampleScenario();
  assert.equal(s.population.boundary, 'open');
  assert.deepEqual(s.biology.arrivals, [1, 1, 0.35, 0.35, 0.15, 0.15]);
  assert.deepEqual(s.biology.emigration, [0.08, 0.08, 0.05, 0.05, 0.02, 0.02]);
});

test('isolated and historical headwater presets remain closed', () => {
  assert.equal(preset('isolated').population.boundary, 'closed');
  assert.equal(preset('headwater').population.boundary, 'closed');
  assert.deepEqual(preset('isolated').policies, exampleScenario().policies);
  for (const id of ['length-limit', 'refuge', 'dense', 'zero']) {
    const fixture = preset(id);
    assert.equal(fixture.population.boundary, 'closed');
    assert.doesNotThrow(() => prepareScenario(fixture));
  }
});

test('closing preserves within-unit transitions and moves only external mass home', () => {
  const s = preset('refuge');
  s.population.boundary = 'open';
  for (const window of s.reaches!.windows) {
    for (const origin of [0, 1]) {
      window.arrivals[origin].fill(1);
      for (const row of window.transition[origin]) {
        row[origin] -= 0.2;
        row[2] = 0.2;
      }
    }
  }
  const closed = withBoundary(s, 'closed');
  for (const window of closed.reaches!.windows) {
    for (const [origin, rows] of window.transition.entries())
      for (const row of rows)
        for (const [i, p] of (origin === 0 ? [0.8, 0.2, 0] : [0.3, 0.7, 0]).entries())
          assert.ok(Math.abs(row[i] - p) < 1e-12);
    assert.ok(window.arrivals.flat().every((v) => v === 0));
  }
  assert.notEqual(s.population.boundary, 'closed');
});

test('open conversion does not invent exchange for an unfamiliar closed scenario', () => {
  const s = lengthLimitExample();
  s.name = 'User supplied zero exchange';
  const open = withBoundary(s, 'open');
  assert.deepEqual(open.biology.arrivals, [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(open.biology.emigration, [0, 0, 0, 0, 0, 0]);
});

test('an initially empty reach has only its outside supply and both fishing policies share it', async () => {
  const scenario = exampleScenario();
  scenario.run.years = 1;
  scenario.run.inner = 1;
  scenario.run.outer = 1024;
  scenario.population.initial.fill(0);
  scenario.age.initialAgeLength.forEach((row) => row.fill(0));
  const connected = await runScenario(scenario);
  const isolated = await runScenario(withBoundary(scenario, 'closed'));
  const arrivals = scenario.biology.arrivals.reduce((a, b) => a + b, 0);
  const expectedOccupied = -Math.expm1(-arrivals);
  const simulationSe = Math.sqrt((expectedOccupied * (1 - expectedOccupied)) / scenario.run.outer);
  assert.ok(connected.endpoints && isolated.endpoints);
  const recovered = connected.endpoints.reoccupationRisk;
  assert.ok(Math.abs(recovered[0] - expectedOccupied) < 4 * simulationSe);
  assert.equal(recovered[0], recovered[1]);
  assert.equal(connected.endpoints.persistence!.occupiedPairs, 0);
  assert.equal(connected.endpoints.persistence!.absentAtHorizon[0], 1 - recovered[0]);
  assert.deepEqual(isolated.endpoints.reoccupationRisk, [0, 0]);
  assert.deepEqual(isolated.endpoints.persistence!.absentAtHorizon, [1, 1]);
});
