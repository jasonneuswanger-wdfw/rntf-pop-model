import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exampleScenario, prepareScenario, preset } from '../src/scenario.ts';
import { projectPair } from '../src/projection.ts';
import { sweepPoints } from '../src/comparisons.ts';
import { parseRunResult } from '../src/files.ts';
import { runScenario } from '../src/run.ts';

function noCaptureSpawningScenario(loss: number) {
  const s = preset('isolated');
  s.population.initial = [0, 0, 0, 0, 1, 1];
  s.run.outer = 1;
  s.run.inner = 1;
  s.run.years = 1;
  s.biology.backgroundHazard = [Array(6).fill(0), Array(6).fill(0)];
  s.biology.participation = Array(6).fill(1);
  s.biology.fecundity = [100, 100, 100];
  s.biology.eggSurvival = 1;
  s.biology.capacityPerKm = 1e9;
  s.environment.history = [[0]];
  s.population.spawningDate = '04-15';
  s.population.season!.spawningExposureRate = 1;
  s.population.season!.depositionLossPerExposure = loss;
  for (const policy of s.policies)
    for (const gear of policy.windows.flat()) {
      gear.hours = 100;
      gear.catchability = 0;
      gear.releaseMortality.fill(0);
      gear.retainLegal.fill(0);
      gear.retainProtected.fill(0);
    }
  return s;
}

test('spawning disturbance reduces eggs while zero captures leave mortality unchanged', () => {
  const none = noCaptureSpawningScenario(0);
  const disturbed = noCaptureSpawningScenario(1);
  const [nonePath] = projectPair(none, 0, 0);
  const [, disturbedPath] = projectPair(disturbed, 0, 0);
  const a = nonePath[0];
  const b = disturbedPath[0];
  assert.equal(a.releaseDeaths, 0);
  assert.equal(b.releaseDeaths, 0);
  assert.equal(a.backgroundDeaths, b.backgroundDeaths);
  assert.ok(
    a.fertilizedEggs !== undefined && b.fertilizedEggs !== undefined && a.fertilizedEggs > b.fertilizedEggs,
  );
  assert.equal(a.spawners, b.spawners);
  const [closed, open] = projectPair(none, 0, 0);
  assert.equal(closed[0].fertilizedEggs, open[0].fertilizedEggs);
  assert.ok(open[0].spawningWindowHours! > 0);
});

test('closed standard season has no spawning overlap while year-round exposes it', () => {
  const s = noCaptureSpawningScenario(1);
  const [standardPath, yearRoundPath] = projectPair(s, 0, 0);
  const standard = standardPath[0];
  const yearRound = yearRoundPath[0];
  assert.equal(standard.spawningWindowHours, 0);
  assert.ok((yearRound.spawningWindowHours ?? 0) > 0);
  assert.equal(standard.depositionLoss, 0);
  assert.ok((yearRound.depositionLoss ?? 0) > 0);
});

test('projection horizons include 1, 10, 50 and 100 years', async () => {
  for (const years of [1, 10, 50, 100]) {
    const s = exampleScenario();
    s.run.years = years;
    s.run.outer = 1;
    s.run.inner = 1;
    const result = await runScenario(s);
    assert.equal(result.annual.length, years);
    assert.equal(result.annual.at(-1)?.year, years);
  }
});

test('a locally born cohort spawns after all founding adults have died', async () => {
  const s = noCaptureSpawningScenario(0);
  s.model.structure = 'age';
  s.run.years = 3;
  s.environment.history = [[0], [0], [0]];
  const last = s.age.initialAgeLength.length - 1;
  s.age.initialAgeLength = s.age.initialAgeLength.map((row, a) =>
    a === last ? [...s.population.initial] : row.map(() => 0),
  );
  s.age.participation = s.age.initialAgeLength.map((row, a) => row.map(() => (a === 0 ? 0 : 1)));
  const hazards = (post: boolean) =>
    s.age.initialAgeLength.map((row, a) => row.map(() => (post && a === last ? 1000 : 0)));
  s.age.backgroundHazard = [hazards(false), hazards(true)];
  const [path] = projectPair(prepareScenario(s), 0, 0);
  assert.equal(path[0].backgroundDeaths, 2);
  assert.equal(
    path[0].byAge!.slice(1).reduce((a, b) => a + b, 0),
    0,
  );
  assert.ok(path[0].recruits > 0);
  assert.equal(path[1].spawners, 0);
  assert.ok(path[2].spawners > 0);
  assert.ok(path[2].fertilizedEggs !== undefined && path[2].fertilizedEggs > 0);
});

test('first loss, terminal absence and reoccupation have distinct denominators', async () => {
  const s = noCaptureSpawningScenario(0);
  s.population.boundary = 'open';
  s.run.years = 2;
  s.environment.history = [[0], [0]];
  s.biology.disturbanceProbability = 1;
  s.biology.disturbanceSurvival.fill(0);
  s.arrivalHistory = [Array(6).fill(0), [1, 0, 0, 0, 0, 0]];
  const run = await runScenario(s);
  assert.equal(run.endpoints!.persistence!.firstLoss![0].estimate, 1);
  assert.deepEqual(run.endpoints!.persistence!.absentAtHorizon, [0, 0]);
  assert.deepEqual(run.endpoints!.reoccupationRisk, [1, 1]);
  s.population.initial.fill(0);
  const empty = await runScenario(s);
  assert.equal(empty.endpoints!.persistence!.firstLoss, null);
  assert.equal(empty.annual[0].arms[0].metrics.depositionLoss, null);
  assert.doesNotThrow(() => parseRunResult(empty));
  const bad = structuredClone(run);
  bad.endpoints!.persistence!.occupiedPairs++;
  assert.throws(() => parseRunResult(bad), /first-loss denominator/);
  assert.equal(empty.annual[0].catchableReferencePerKm, 0);
  assert.equal(empty.annual[0].arms[0].fishery!.catchablePercent, null);
});
test('fecundity and advice sweeps use physical fractions and preserve their paired exposure assumptions', () => {
  const s = exampleScenario();
  assert.deepEqual(
    sweepPoints(s, 'deposition', [0, 0.2, 1]).map(
      (p) => p.scenario.population.season!.depositionLossPerExposure,
    ),
    [0, 0.2, 1],
  );
  const [high] = sweepPoints(s, 'adherence', [1]);
  assert.equal(high.scenario.policies[0].advisory!.adherence, 0);
  assert.equal(high.scenario.policies[1].advisory!.adherence, 1);
  assert.throws(() => sweepPoints(s, 'adherence', [-0.1]));
  for (const years of [0, 101]) {
    s.run.years = years;
    assert.throws(() => prepareScenario(s));
  }
});

test('zero effort leaves per-hour fishery outcomes unavailable', async () => {
  const s = exampleScenario();
  s.run.years = 1;
  s.run.outer = 1;
  s.run.inner = 1;
  for (const policy of s.policies) for (const gear of policy.windows.flat()) gear.hours = 0;
  const result = await runScenario(s);
  assert.equal(result.annual[0].arms[0].fishery?.landingsPerHour, null);
  assert.equal(result.annual[0].arms[0].fishery?.expectedLandingsPerHour, null);
});

test('redd and donor sensitivity points record the exact requested input and scope', () => {
  const s = exampleScenario();
  assert.deepEqual(sweepPoints(s, 'redd-correlation', [0,0.1,1]).map(p => p.scenario.model.reddCorrelation), [0,0.1,1]);
  const points = sweepPoints(s, 'arrival-source', [0,0.5,1]);
  assert.deepEqual(points.map(p => p.scenario.policies[1].sourceArrivalFraction), [0,0.5,1]);
  assert.ok(points.every(p => p.scenario.policies[0].sourceArrivalFraction === undefined));
  assert.deepEqual(sweepPoints(s, 'source-pulse').map(p => p.scenario.population.sourceSharesPulse), [false,true]);
  assert.throws(() => sweepPoints(preset('isolated'), 'arrival-source'), /open reach/);
  assert.throws(() => sweepPoints(s, 'redd-correlation', [NaN]), /between zero and one/);
});

test('pooled release-rate rounding remains importable at the 100 percent boundary', async () => {
  const s = preset('length-limit');
  s.run = { ...s.run, years: 1, outer: 3, inner: 1, drawLandings: true };
  for (const policy of s.policies) for (const gear of policy.windows.flat()) gear.releaseMortality.fill(1);
  const result = await runScenario(prepareScenario(s));
  assert.equal(result.annual[0].arms[0].fishery?.deathsPer100Releases, 100);
  assert.doesNotThrow(() => parseRunResult(JSON.parse(JSON.stringify(result))));
});
