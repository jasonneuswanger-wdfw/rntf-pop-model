import test from 'node:test';
import assert from 'node:assert/strict';
import { exampleScenario } from '../src/scenario.ts';
import {
  applyManagementPreset,
  calendarWindows,
  fishingSchedule,
  standardOpening,
  thermalReleaseRisk,
} from '../src/seasons.ts';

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
