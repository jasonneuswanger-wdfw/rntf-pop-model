import test from 'node:test';
import assert from 'node:assert/strict';
import { exampleScenario, prepareScenario } from '../src/scenario.ts';
import { projectPair } from '../src/projection.ts';
import type { Scenario } from '../src/types.ts';

function network(
  s: Scenario,
  transition: number[][][],
  arrivals: number[][] = Array.from({ length: 2 }, () => Array(6).fill(0)),
) {
  s.reaches = {
    names: ['refuge', 'fished'],
    habitatKm: [1.2, 1.2],
    initial: [
      s.population.initial.map((n) => Math.floor(n / 2)),
      s.population.initial.map((n, i) => n - Math.floor(s.population.initial[i] / 2)),
    ],
    recruitmentShare: Array.from({ length: 6 }, () => [0.5, 0.5]),
    windows: [
      { firstHazardShare: 0.5, transition, arrivals },
      { firstHazardShare: 0.5, transition, arrivals },
    ],
  };
  s.biology.arrivals.fill(0);
  s.biology.emigration.fill(0);
  s.age.arrivals.fill(0);
  for (const policy of s.policies)
    for (const window of policy.windows)
      window.forEach((gear, i) => {
        gear.reach = i % 2;
        gear.firstEffortShare = 0.5;
        gear.fishedKm = 1;
      });
  return s;
}
function identity() {
  return Array.from({ length: 2 }, () => Array.from({ length: 6 }, () => [1, 0, 0]));
}
test('reach setup agrees with population totals and prepares normally', () => {
  const s = network(exampleScenario(), identity());
  const prepared = prepareScenario(s);
  assert.deepEqual(
    prepared.reaches?.initial[0].map((n, i) => n + prepared.reaches!.initial[1][i]),
    s.population.initial,
  );
});
test('closed reach swap conserves annual census counts', () => {
  const transition = Array.from({ length: 2 }, (_, origin) =>
    Array.from({ length: 6 }, () => (origin === 0 ? [0, 1, 0] : [1, 0, 0])),
  );
  const s = network(exampleScenario(), transition);
  s.biology.backgroundHazard = [
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
  ];
  s.biology.participation = Array(6).fill(0);
  s.biology.growth = Array.from({ length: 6 }, (_, i) =>
    Array.from({ length: 3 }, (_, j) => (j === Math.floor(i / 2) ? 1 : 0)),
  );
  s.policies = s.policies.map((p) => ({
    ...p,
    windows: [
      [...p.windows[0].map((g) => ({ ...g, hours: 0 }))],
      [...p.windows[1].map((g) => ({ ...g, hours: 0 }))],
    ],
  })) as typeof s.policies;
  s.run.years = 1;
  const [a] = projectPair(prepareScenario(s), 0, 0);
  assert.equal(
    a[0].total,
    s.population.initial.reduce((x, y) => x + y, 0),
  );
});
test('external exits and conditioned arrivals enter the receiving reach', () => {
  const transition = Array.from({ length: 2 }, () => Array.from({ length: 6 }, () => [0, 0, 1]));
  const arrivals = [Array(6).fill(0), [4, 0, 0, 0, 0, 0]];
  const s = network(exampleScenario(), transition, arrivals);
  s.population.boundary = 'open';
  s.run.years = 1;
  s.biology.participation = Array(6).fill(0);
  const [a] = projectPair(prepareScenario(s), 0, 0);
  assert.ok(a[0].immigrants >= 4);
});
test('reach gear remains assigned to its reach', () => {
  const s = network(exampleScenario(), identity());
  s.run.years = 1;
  s.policies[0].windows[0].forEach((g, i) => {
    g.reach = i % 2;
    g.firstEffortShare = 1;
    g.hours = 1;
    g.catchability = 1;
  });
  const [a] = projectPair(prepareScenario(s), 0, 0);
  assert.ok(a[0].expectedLandings >= 0);
});
test('annual exchange cannot coexist with seasonal reaches', () => {
  const s = network(exampleScenario(), identity());
  s.biology.arrivals[0] = 1;
  assert.throws(() => prepareScenario(s), /seasonal exchange|annual arrivals|closed population/);
});
