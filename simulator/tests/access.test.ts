import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accessAllocation, fishWindow } from '../src/fishing.ts';
import { exampleScenario, lengthLimitExample, prepareScenario, preset } from '../src/scenario.ts';
import { eggSurvival, projectPair, projectUnfished } from '../src/projection.ts';
import { stream } from '../src/rng.ts';
import type { Scenario } from '../src/types.ts';

const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-10, [a, b].join(' vs '));
function resetRates(s: Scenario) {
  s.biology.backgroundHazard.forEach((row) => row.fill(0));
  s.biology.participation.fill(0);
  s.environment.history = Array.from({ length: s.run.years }, () => [0]);
  s.biology.growth = s.biology.growth.map((row, c) => row.map((_, b) => Number(b === c >> 1)));
  for (const p of s.policies)
    for (const g of p.windows.flat()) {
      g.hours = 0;
      g.catchability = 1;
      g.overlap.fill(1);
      g.vulnerability.fill(1);
      g.retainLegal.fill(0);
      g.retainProtected.fill(0);
      g.releaseMortality.fill(0);
    }
}

test('weighted exposure preserves the gear effort budget at every allocation', () => {
  for (const f of [0.01, 0.2, 0.53, 0.99])
    for (const c of [0, 0.37, 1]) {
      const a = accessAllocation(f, c);
      near(f * a.highIntensity + (1 - f) * a.lowIntensity, 1);
      near(f * a.highIntensity, a.highHoursShare);
      if (c === 0) assert.deepEqual([a.highIntensity, a.lowIntensity], [1, 1]);
      if (c === 1) near(a.lowIntensity, 0);
    }
  assert.throws(() => accessAllocation(0, 0.5));
  assert.throws(() => accessAllocation(0.2, Number.NaN));
});

test('100 expected harmless landings can involve 63 different fish or only 20 at unchanged effort', () => {
  const s = lengthLimitExample();
  resetRates(s);
  const p = s.policies[0],
    g = p.windows[0][0];
  g.hours = 20;
  g.fishedKm = 2;
  g.catchability = 0.1;
  g.halfSaturation = 50;
  const counts = [10, 0, 0, 0, 0, 0, 10, 0, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0, 40, 0, 0, 0, 0, 0]; // access × two ages × length-sex
  const rng = (process: number, cell: number, sub = 0) => stream(s.run.seed, 0, 0, 0, 0, process, cell, sub);
  const calculate = (c: number) =>
    fishWindow(
      s,
      p,
      0,
      counts,
      counts.map(() => 0),
      1,
      rng,
      accessAllocation(0.2, c),
    );
  const uniform = calculate(0),
    uneven = calculate(1);
  near(uniform.expectedLandings, 100);
  near(uneven.expectedLandings, 100);
  near(uniform.expectedDistinct, 100 * (1 - Math.exp(-1)));
  near(uneven.expectedDistinct, 20 * (1 - Math.exp(-5)));
  assert.deepEqual(uneven.survivors, counts);
  assert.equal(uneven.byGear[0].byBand!.expectedLandings.length, 3);
  s.model.exposure = 'saturating';
  near(calculate(1).expectedLandings, 50); // 100 eligible fish / 2 km, half-saturation = 50 fish/km
  s.model.exposure = 'proportional';
  g.releaseMortality.fill(0.04);
  near(calculate(0).expectedReleases * 0.04, 100 * (1 - Math.exp(-0.04)));
  near(calculate(1).expectedReleases * 0.04, 20 * (1 - Math.exp(-0.2)));
});

test('uniform pressure exactly preserves the historical projection for lengths, annual ages and reaches', () => {
  for (const s of [preset('isolated'), preset('refuge'), lengthLimitExample()]) {
    if (!s.population.season) s.model.structure = 'age';
    const a = projectPair(prepareScenario(s), 1, 0);
    s.model.access = { highUseFraction: 0.33, fidelity: 0.27 };
    s.policies.forEach((p) => (p.concentration = 0));
    assert.deepEqual(projectPair(prepareScenario(s), 1, 0), a);
  }
});

test('a completely sheltered class persists until annual redistribution', () => {
  const s = lengthLimitExample();
  s.run.years = 2;
  resetRates(s);
  s.population.initial = [1000, 0, 0, 0, 0, 0];
  s.model.access = { highUseFraction: 0.2, fidelity: 1 };
  s.policies[1] = structuredClone(s.policies[0]);
  for (const p of s.policies) {
    p.concentration = 1;
    const g = p.windows[0][0];
    g.hours = 2000;
    g.releaseMortality.fill(1);
  }
  const fixed = projectPair(prepareScenario(s), 0, 0);
  assert.deepEqual(fixed[0], fixed[1]);
  const high = stream(s.run.seed, 0, 0, 0, 32, 70, 0, 0, 3).binomial(1000, 0.2);
  assert.equal(fixed[0][0].releaseDeaths, high);
  assert.equal(fixed[0][0].total, 1000 - high);
  assert.equal(fixed[0][1].total, 1000 - high);
  s.model.access.fidelity = 0;
  const mixing = projectPair(prepareScenario(s), 0, 0)[0];
  const transferred = stream(s.run.seed, 0, 0, 0, 2, 76, 0, 0, 3).binomial(1000 - high, 0.2);
  assert.ok(transferred > 0);
  assert.equal(mixing[1].total, 1000 - high - transferred);
});

test('grouped named reaches and ages receive arrivals once and preserve their aggregate state axes', () => {
  for (const age of [false, true]) {
    const s = age ? preset('open') : preset('refuge');
    s.run.years = 3;
    resetRates(s);
    s.population.boundary = 'open';
    s.model.access = { highUseFraction: 0.19, fidelity: 0.43 };
    s.policies[1] = structuredClone(s.policies[0]);
    s.policies[1].concentration = 1;
    if (age) {
      s.model.structure = 'age';
      s.biology.emigration.fill(0);
      s.age.arrivals.fill(0);
      s.arrivalHistory = Array.from({ length: 3 }, () => s.age.arrivals.map((_, i) => (i === 0 ? 7 : 0)));
    } else {
      s.reaches!.windows[0].arrivals[1][2] = 4;
      s.reaches!.windows[1].arrivals[0][3] = 3;
    }
    const trial = prepareScenario(s);
    const [one, two] = projectPair(trial, 2, 0);
    assert.deepEqual(one, two);
    assert.deepEqual(projectUnfished(trial, 2, 0), one);
    for (const [t, r] of one.entries()) {
      assert.equal(r.immigrants, 7);
      assert.equal(r.total, sum(s.population.initial) + (t + 1) * 7);
      assert.equal(sum((age ? r.byAge : r.byReach)!), r.total);
    }
  }
});

test('disturbance exposure follows individual access among surviving female breeders', () => {
  const s = exampleScenario();
  s.run.years = 1;
  resetRates(s);
  s.population.initial = [200, 200, 0, 0, 0, 0];
  s.biology.participation.fill(1);
  s.population.season!.spawningExposureRate = 100;
  s.population.season!.depositionLossPerExposure = 1;
  s.model.access = { highUseFraction: 0.2, fidelity: 1 };
  s.policies[0] = structuredClone(s.policies[1]);
  s.policies.forEach((p) => {
    p.concentration = 1;
    p.windows[0][0].hours = 5000;
  });
  s.policies[0].windows[0][0].releaseMortality.fill(1);
  const [lethal, harmless] = projectPair(prepareScenario(s), 0, 0);
  assert.ok(lethal[0].releaseDeaths > 0);
  assert.ok(lethal[0].spawners > 0);
  assert.equal(lethal[0].exposedSpawningFemales, 0);
  assert.equal(lethal[0].depositionLoss, 0);
  assert.ok(harmless[0].exposedSpawningFemales! > 0);
  assert.equal(harmless[0].releaseDeaths, 0);
});

test('Ricker and Beverton–Holt have matched early slope and maximum, and only Ricker declines', () => {
  const a = 0.045,
    K = 38,
    peak = (Math.E * K) / a;
  for (const shape of ['beverton-holt', 'ricker'] as const) {
    near(eggSurvival(a, 0, K, shape), a);
    assert.equal(eggSurvival(0, 100, K, shape), 0);
  }
  const mean = (b: number, shape: 'beverton-holt' | 'ricker') => b * eggSurvival(a, b, K, shape);
  near(mean(peak, 'ricker'), K);
  assert.ok(mean(peak * 2, 'ricker') < K);
  assert.ok(mean(peak * 2, 'beverton-holt') > mean(peak, 'beverton-holt'));
  near(mean(1e18, 'beverton-holt'), K);
  const s = exampleScenario();
  s.run.years = 1;
  s.biology.referenceEggs = 4000;
  s.biology.eggSurvival = 0.45;
  const bh = prepareScenario(s);
  s.model.recruitmentShape = 'ricker';
  const r = prepareScenario(s);
  let conditional = 0,
    variance = 0,
    actual = 0,
    different = 0;
  for (let i = 0; i < 128; i++) {
    const draw = projectPair(r, i, 0)[0][0],
      ref = projectPair(bh, i, 0)[0][0];
    const eggs = draw.fertilizedEggs!;
    assert.equal(eggs, ref.fertilizedEggs);
    different += Number(draw.recruits !== ref.recruits);
  }
  assert.ok(different > 80);
  s.environment.history = [[0]];
  const fixed = prepareScenario(s);
  for (let i = 0; i < 256; i++) {
    const draw = projectPair(fixed, i, 0)[0][0],
      eggs = draw.fertilizedEggs!;
    const prob =
      0.45 * Math.exp((-0.45 * eggs) / (Math.E * s.population.habitatKm * s.biology.capacityPerKm));
    conditional += eggs * prob;
    variance += eggs * prob * (1 - prob);
    actual += draw.recruits;
  }
  assert.ok(Math.abs(actual - conditional) < 5 * Math.sqrt(variance));
  for (const feedback of ['growth', 'juvenile-survival'] as const) {
    s.model.feedback = feedback;
    s.model.recruitmentShape = 'ricker';
    const hidden = projectPair(prepareScenario(s), 0, 0);
    s.model.recruitmentShape = 'beverton-holt';
    assert.deepEqual(hidden, projectPair(prepareScenario(s), 0, 0));
  }
});
