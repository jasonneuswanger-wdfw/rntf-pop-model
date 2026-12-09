import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exampleScenario, prepareScenario, preset } from '../src/scenario.ts';
import { projectPair } from '../src/projection.ts';
import { stream } from '../src/rng.ts';
import type { Feedback } from '../src/types.ts';

function juvenileCohort(feedback: Feedback, femaleFish: number) {
  const s = preset('isolated');
  s.run.years = 1;
  s.population.habitatKm = 1;
  s.population.initial = [femaleFish, 0, 0, 0, 0, 0];
  s.environment.history = [[0]];
  s.model.feedback = feedback;
  s.policies.forEach((p) =>
    p.windows.forEach((w) =>
      w.forEach((g) => {
        g.hours = 0;
        g.fishedKm = 1;
      }),
    ),
  );
  s.biology.backgroundHazard.forEach((row) => row.fill(0));
  s.biology.referenceDensity = 10;
  return s;
}

test('pre-spawn survival matches 0.80 at ten juveniles/km and 0.64 at twenty', () => {
  for (const density of [5, 10, 20]) {
    const s = juvenileCohort('juvenile-survival', density);
    s.biology.backgroundHazard[0][0] = -Math.log(0.8);
    s.biology.survivalSlope = Math.LN2 / 10;
    const trial = prepareScenario(s);
    const p = 0.8 ** (2 ** ((density - 10) / 10)),
      n = 1024;
    let survived = 0;
    for (let k = 0; k < n; k++) survived += projectPair(trial, k, 0)[0][0].total;
    assert.ok(Math.abs(survived / (n * density) - p) < 5 * Math.sqrt((p * (1 - p)) / (n * density)));
  }
});
test('post-spawn density changes upward growth odds at matched reference growth', () => {
  for (const density of [5, 10, 20]) {
    const s = juvenileCohort('growth', density);
    s.biology.growth[0] = [0.5, 0.5, 0];
    s.biology.growthSlope = 0.1;
    const trial = prepareScenario(s);
    const odds = 2 / (1 + 0.1 * density),
      p = odds / (1 + odds),
      n = 1024;
    let advanced = 0;
    for (let k = 0; k < n; k++) advanced += projectPair(trial, k, 0)[0][0].byBand[1];
    assert.ok(Math.abs(advanced / (n * density) - p) < 5 * Math.sqrt((p * (1 - p)) / (n * density)));
  }
});
test('stationary correlated environmental histories reproduce conditioning on the same realized years', () => {
  const s = exampleScenario();
  s.run.years = 5;
  s.environment = {
    phi: 0.6,
    covariance: [
      [4, 1],
      [1, 2.5],
    ],
    hazardLoading: [0.2, 0.1],
    fecundityLoading: [0.15, -0.2],
    earlySurvivalLoading: [0.3, 0],
    history: null,
  };
  const random = prepareScenario(s);
  for (const outer of [0, 1, 7, 35]) {
    let previous = [0, 0];
    const history = Array.from({ length: s.run.years }, (_, t) => {
      const rng = stream(s.run.seed, outer, 0, t, 0, 2, 0, 0, 2);
      const a = rng.normal(),
        b = rng.normal(),
        innovation = [2 * a, 0.5 * a + 1.5 * b];
      previous = t === 0 ? innovation : innovation.map((v, i) => 0.6 * previous[i] + 0.8 * v);
      return previous;
    });
    const conditioned = structuredClone(random);
    conditioned.environment.history = history;
    assert.deepEqual(projectPair(random, outer, 0), projectPair(prepareScenario(conditioned), outer, 0));
  }
});
