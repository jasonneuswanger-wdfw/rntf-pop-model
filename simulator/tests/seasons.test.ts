import test from 'node:test';
import assert from 'node:assert/strict';
import { exampleScenario, prepareScenario, preset } from '../src/scenario.ts';
import { runScenario } from '../src/run.ts';
import {
  applyManagementPreset,
  calendarWindows,
  fishingSchedule,
  standardOpening,
  thermalReleaseRisk,
} from '../src/seasons.ts';

test('supplied-window policies enforce closure, retention, and gear eligibility without a calendar', async () => {
  const s = preset('length-limit');
  s.run = { ...s.run, years: 1, outer: 3, inner: 1, drawLandings: true };
  s.policies[0].kind = 'closed';
  s.policies[1].releaseOnly = true;
  const closed = await runScenario(s);
  for (const field of ['actualHours','expectedLandings','retained','releaseDeaths'] as const)
    assert.equal(closed.annual[0].arms[0].metrics[field]?.mean, 0, field);
  assert.ok(closed.annual[0].arms[1].metrics.actualHours!.mean > 0);
  assert.equal(closed.annual[0].arms[1].metrics.retained?.mean, 0);
  s.policies[1].kind = 'selective-gear';
  const gears = s.policies[1].windows.flat();
  for (const g of gears) { g.selectiveCompliant = false; g.hours = 100; }
  gears[0].selectiveCompliant = true;
  const restricted = fishingSchedule(prepareScenario(s), s.policies[1], 0);
  assert.equal(restricted.policy.windows.flat().reduce((n,g) => n + g.hours, 0), 100);
  delete gears[0].selectiveCompliant;
  assert.throws(() => prepareScenario(s), /classified/);
  delete s.policies[1].kind;
  s.policies[1].opening = 'standard-wa-season';
  assert.throws(() => prepareScenario(s), /population.season/);
});

test('preparation records active access and time-allocation assumptions and preserves explicit zero', () => {
  const s = exampleScenario();
  delete s.model.access;
  s.policies[0].concentration = 0.5;
  delete s.policies[0].afternoonShare;
  s.policies[1].afternoonShare = 0;
  const prepared = prepareScenario(s);
  assert.deepEqual(prepared.model.access, { highUseFraction: 0.2, fidelity: 1 });
  assert.deepEqual(prepared.policies.map(p => p.afternoonShare), [0.5, 0]);
});

function seasonal() {
  const s = exampleScenario();
  s.population.season = {
    initialAutumnYear: 2025,
    warmStart: '07-01',
    warmEnd: '09-30',
    coolTemperatureC: 10,
    opening: 'standard-wa-season',
    standardStart: 'saturday-before-last-monday-may',
    standardEnd: 'october-31',
    spawningStart: '04-01',
    spawningEnd: '06-30',
    dayparts: [
      { name: 'morning', start: '06:00', end: '14:00', temperatureC: 15 },
      { name: 'afternoon', start: '14:00', end: '20:00', temperatureC: 23 },
    ],
    releaseTemperatureReferenceC: 18,
    releaseTemperatureSlope: 0.4,
  };
  return s;
}

test('standard opening uses the official movable Saturday and finite annual windows', () => {
  assert.equal(standardOpening(2026), '05-23');
  const s = seasonal();
  const standard = applyManagementPreset(s.policies[0], 'standard-wa-season');
  assert.equal(
    Object.values(calendarWindows(s, standard, 0)).reduce((a, w) => a + w.days, 0),
    365,
  );
  assert.equal(
    Object.values(calendarWindows(s, standard, 1)).reduce((a, w) => a + w.days, 0),
    365,
  );
});

test('closed and year-round schedules have exact open-day bounds', () => {
  const s = seasonal();
  const closed = calendarWindows(s, applyManagementPreset(s.policies[0], 'closed'), 0);
  const year = calendarWindows(s, applyManagementPreset(s.policies[0], 'year-round'), 0);
  assert.equal(closed[0].openDays + closed[1].openDays, 0);
  assert.equal(year[0].openDays + year[1].openDays, 365);
  assert.equal(closed[0].spawnOpenDays + closed[1].spawnOpenDays, 0);
  assert.ok(year[0].spawnOpenDays > 0);
});

test('thermal risk is anchored and nonlinear', () => {
  assert.equal(thermalReleaseRisk(0.2, 18, 18, 0.4), 0.2);
  const cold = thermalReleaseRisk(0.2, 10, 18, 0.4),
    hot = thermalReleaseRisk(0.2, 26, 18, 0.4);
  assert.ok(cold < 0.2 && hot > 0.2 && hot - 0.2 > 0.2 - cold);
  assert.ok(thermalReleaseRisk(0.2, 18, 18, 0.4) !== (cold + hot) / 2);
});

test('advice shifts or cancels warm-afternoon hours', () => {
  const s = seasonal(),
    p = applyManagementPreset(s.policies[0], 'year-round');
  p.afternoonShare = 0.5;
  p.advisory = { thresholdC: 20, adherence: 1, shiftToMorning: 1 };
  const shifted = fishingSchedule(s, p, 0);
  assert.ok(shifted.byDaypart[0] > shifted.byDaypart[1]);
  const cancelledPolicy = { ...p, advisory: { thresholdC: 20, adherence: 1, shiftToMorning: 0 } };
  const cancelled = fishingSchedule(s, cancelledPolicy, 0);
  assert.ok(cancelled.byDaypart[0] + cancelled.byDaypart[1] < shifted.byDaypart[0] + shifted.byDaypart[1]);
});

test('selective gear excludes noncompliant gear', () => {
  const s = seasonal(),
    p = applyManagementPreset(s.policies[0], 'selective-gear');
  p.windows.forEach((w) =>
    w.forEach((g) => {
      g.selectiveCompliant = false;
    }),
  );
  p.windows[0][0].selectiveCompliant = true;
  const schedule = fishingSchedule(s, p, 0);
  assert.ok(schedule.policy.windows[0][0].hours > 0);
  assert.equal(schedule.policy.windows[1][0].hours, 0);
});

test('daypart catchability is weighted by realized hours', () => {
  const s = seasonal(), p = applyManagementPreset(s.policies[0], 'year-round');
  p.afternoonShare = 0.5;
  p.windows[0][0].daypartCatchability = [0.5, 2];
  const schedule = fishingSchedule(s, p, 0), g = schedule.policy.windows[0][0];
  assert.ok(g.catchability > p.windows[0][0].catchability * 0.5);
  assert.ok(g.catchability < p.windows[0][0].catchability * 2);
});

test('morning recovery temperature is neutral when omitted and changes mortality when supplied', () => {
  const s = seasonal(), p = applyManagementPreset(s.policies[0], 'year-round');
  s.population.season!.warmStart = '01-01';
  s.population.season!.warmEnd = '12-31';
  const neutral = fishingSchedule(s, p, 0).policy.windows[0][0].sessions!.mortality[0][0];
  const warm = { ...s, population: { ...s.population, season: { ...s.population.season!, dayparts: s.population.season!.dayparts.map((d, i) => i === 0 ? { ...d, temperatureC: 20 } : d), recoveryTemperatureC: 26, recoveryTemperatureSlope: 0.4 } } };
  const changed = fishingSchedule(warm, p, 0).policy.windows[0][0].sessions!.mortality[0][0];
  assert.equal(neutral, fishingSchedule(s, { ...p }, 0).policy.windows[0][0].sessions!.mortality[0][0]);
  assert.ok(changed > neutral);
});

test('relative encounter rates use effective encounters while retaining actual hours', () => {
  const s = seasonal(), p = applyManagementPreset(s.policies[0], 'year-round');
  s.population.season!.warmStart = '01-01';
  s.population.season!.warmEnd = '12-31';
  p.afternoonShare = 0.5;
  const g0 = p.windows[0][0], base = g0.catchability;
  g0.daypartCatchability = [5.2, 1.2];
  const g = fishingSchedule(s, p, 0).policy.windows[0][0];
  assert.equal(g.hours, p.windows[0][0].hours);
  assert.ok(Math.abs(g.catchability / base - 3.2) < 1e-10);
});

test('recovery increment is max zero of recovery minus warm capture temperature', () => {
  const s = seasonal(), p = applyManagementPreset(s.policies[0], 'year-round');
  s.population.season!.warmStart = '01-01';
  s.population.season!.warmEnd = '12-31';
  s.population.season!.dayparts[0].temperatureC = 22;
  const noExcess = { ...s, population: { ...s.population, season: { ...s.population.season!, recoveryTemperatureC: 18, recoveryTemperatureSlope: 0.4 } } };
  const excess = { ...s, population: { ...s.population, season: { ...s.population.season!, recoveryTemperatureC: 28, recoveryTemperatureSlope: 0.4 } } };
  const a = fishingSchedule(noExcess, p, 0).policy.windows[0][0].sessions!.mortality[0][0];
  const b = fishingSchedule(excess, p, 0).policy.windows[0][0].sessions!.mortality[0][0];
  assert.equal(a, fishingSchedule(s, p, 0).policy.windows[0][0].sessions!.mortality[0][0]);
  assert.ok(b > a);
});
