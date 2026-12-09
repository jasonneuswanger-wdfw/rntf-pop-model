import test from 'node:test';
import assert from 'node:assert/strict';
import { exampleScenario } from '../src/scenario';
import { prepareScenario } from '../src/validation';
import { runScenario } from '../src/run';
import { parseRunResult } from '../src/files';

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
