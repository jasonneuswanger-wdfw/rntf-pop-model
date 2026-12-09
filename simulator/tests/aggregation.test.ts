import test from 'node:test';
import assert from 'node:assert/strict';
import { exampleScenario, preset } from '../src/scenario';
import { prepareScenario } from '../src/validation';
import { runScenario } from '../src/run';
import { parseRunResult, parseSweep } from '../src/files';

function fixture() {
  const s = structuredClone(exampleScenario());
  s.run.years = 3;
  s.run.outer = 4;
  s.run.inner = 1;
  s.run.threshold = 5;
  s.run.seed = '0000000000000042';
  return prepareScenario(s);
}

test('shared run is parseable and has complete ordered blocks', async () => {
  const result = await runScenario(fixture());
  assert.equal(result.status, 'completed');
  assert.equal(result.completedBlocks, 4);
  assert.equal(result.completedPairs, 4);
  assert.deepEqual(
    result.blocks.map((b) => b.outer),
    [0, 1, 2, 3],
  );
  assert.deepEqual(parseRunResult(JSON.parse(JSON.stringify(result))), result);
  const historical = JSON.parse(JSON.stringify(result));
  delete historical.identity;
  delete historical.scenario.evidence.revision;
  const reopened = parseRunResult(historical);
  assert.equal(reopened.identity.engine, 'unavailable');
  assert.equal(reopened.scenario.evidence.revision, 'unavailable');
  assert.deepEqual(reopened.endpoints, result.endpoints);
  assert.equal(result.annual.length, 3);
});

test('archived selective-gear labels retain the historical fishing hours and can reopen', async () => {
  const s = fixture();
  const run = await runScenario(s);
  const archived = JSON.parse(JSON.stringify(run));
  archived.identity.preparation = 'rntf-scenario-v1/3';
  archived.scenario.policies[0].kind = 'selective-gear';
  delete archived.scenario.policies[0].selectiveOnly;
  for (const g of archived.scenario.policies[0].windows.flat()) delete g.selectiveCompliant;
  assert.deepEqual(parseRunResult(archived).annual, run.annual);
  archived.identity.preparation = run.identity.preparation;
  assert.throws(() => parseRunResult(archived), /classified/);
});

test('archived ulp-above-100 release rates repair from saved event counts', async () => {
  const s = preset('length-limit');
  s.run = { ...s.run, years: 1, outer: 3, inner: 1, drawLandings: true };
  for (const policy of s.policies) for (const gear of policy.windows.flat()) gear.releaseMortality.fill(1);
  const result = await runScenario(prepareScenario(s));
  const saved = JSON.parse(JSON.stringify(result));
  const fishery = saved.annual[0].arms[0].fishery;
  fishery.deathsPer100Releases = 100.00000000000003;
  assert.throws(() => parseRunResult(saved), /legacy all-releases-died count/);
  saved.identity.preparation = 'rntf-scenario-v1/3';
  const reopened = parseRunResult(saved);
  assert.equal(reopened.annual[0].arms[0].fishery?.deathsPer100Releases, 100);
  const sweep = parseSweep({
    format: 'rntf-sweep-v1',
    scenario: saved.scenario,
    axis: 'effort',
    points: [{ label: 'reference', result: saved }],
  });
  assert.equal(sweep.points[0].result.annual[0].arms[0].fishery?.deathsPer100Releases, 100);
  const incompatibleCounts = structuredClone(saved);
  incompatibleCounts.annual[0].arms[0].metrics.releaseDeaths.mean -= 1 / saved.completedPairs;
  assert.throws(() => parseRunResult(incompatibleCounts), /all-releases-died count/);
  saved.annual[0].arms[0].fishery.deathsPer100Releases = 100.0001;
  assert.throws(() => parseRunResult(saved), /deathsPer100Releases|Result file/);
});

test('threshold crossing is strict and cumulative first passage cannot decrease', async () => {
  const s = fixture();
  s.run.threshold = 1;
  const result = await runScenario(s);
  for (const arm of [0, 1] as const) {
    const risk = result.annual.map((year) => year.arms[arm].cumulativeRisk);
    assert.ok(risk.every((v, i) => i === 0 || v >= risk[i - 1]));
  }
});

test('cancelled complete-block prefix resumes to the uninterrupted result', async () => {
  const s = fixture();
  let progress = false;
  const cancelled = await runScenario(s, {
    yieldEvery: 1,
    onProgress: () => {
      progress = true;
    },
    cancelled: () => progress,
  });
  assert.equal(cancelled.status, 'cancelled');
  assert.ok(cancelled.completedBlocks >= 1);
  const reopened = parseRunResult(JSON.parse(JSON.stringify(cancelled)));
  const resumed = await runScenario(s, { resume: reopened });
  const uninterrupted = await runScenario(s);
  assert.deepEqual(resumed, uninterrupted);
});

test('extending an exact prefix appends outer blocks without duplicate IDs', async () => {
  const short = fixture();
  short.run.outer = 2;
  const prefix = await runScenario(short);
  const extended = fixture();
  extended.run.outer = 4;
  const result = await runScenario(extended, { resume: prefix });
  assert.deepEqual(
    result.blocks.map((b) => b.outer),
    [0, 1, 2, 3],
  );
  assert.equal(result.completedPairs, 4);
  assert.ok((result.endpoints?.riskDifference.se ?? 0) >= 0);
});

test('resume rejects an incompatible archived identity', async () => {
  const prefix = await runScenario(fixture());
  const saved = JSON.parse(JSON.stringify(prefix));
  saved.identity.engine = 'rntf-ts/old';
  await assert.rejects(() => runScenario(fixture(), { resume: parseRunResult(saved) }), /same engine/);
});

test('equal paired policies have zero risk difference and positive zero-event interval', async () => {
  const s = fixture();
  s.policies[1] = structuredClone(s.policies[0]);
  const result = await runScenario(s);
  assert.equal(result.endpoints?.riskDifference.estimate, 0);
  assert.ok((result.endpoints?.riskDifference.high ?? 0) > 0);
  assert.ok((result.endpoints?.riskDifference.low ?? 0) < 0);
  assert.equal(result.endpoints?.spawnersDifference.estimate, 0);
});

test('survey toggles leave latent projection unchanged', async () => {
  const a = fixture();
  const b = structuredClone(a);
  b.survey = {
    coverage: Array(6).fill(1),
    detection: Array(6).fill(1),
    classification: Array.from({ length: 6 }, () => [1]),
    visits: Array(3).fill(true),
  };
  const [without, withSurvey] = await Promise.all([runScenario(a), runScenario(b)]);
  assert.deepEqual(
    without.annual.map((x) => x.arms.map((y) => y.metrics.total)),
    withSurvey.annual.map((x) => x.arms.map((y) => y.metrics.total)),
  );
});

test('full route rejects malformed input', () => {
  const s = fixture();
  s.population.habitatKm = 0;
  assert.throws(() => prepareScenario(s), /habitatKm/);
});
