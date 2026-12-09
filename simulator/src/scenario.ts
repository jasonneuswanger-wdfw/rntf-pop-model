import type { Gear, Policy, Scenario } from './types.ts';
import { defaultAccess } from './fishing.ts';
import { engineIdentity } from './version.ts';
import { applyManagementPreset } from './seasons.ts';
export { prepareScenario } from './validation.ts';

/** Closing the outer boundary retains internal transfers and keeps would-be emigrants in their origin. */
export function withBoundary(s: Scenario, boundary: 'closed' | 'open'): Scenario {
  const n = structuredClone(s);
  n.population.boundary = boundary;
  if (boundary === 'closed') {
    delete n.population.sourceSharesPulse;
    for (const p of n.policies) delete p.sourceArrivalFraction;
    n.biology.emigration = n.biology.emigration.map(() => 0);
    n.biology.arrivals = n.biology.arrivals.map(() => 0);
    n.age.arrivals = n.age.arrivals.map(() => 0);
    if (n.arrivalHistory) n.arrivalHistory = n.arrivalHistory.map((row) => row.map(() => 0));
    if (n.reaches) {
      const outside = n.reaches.names.length;
      for (const window of n.reaches.windows) {
        for (const [origin, cells] of window.transition.entries()) {
          for (const destinations of cells) {
            destinations[origin] += destinations[outside];
            destinations[outside] = 0;
          }
        }
        window.arrivals.forEach((cells) => cells.fill(0));
      }
    }
  }
  return n;
}

const paired = (values: number[]) => values.flatMap((value) => [value, value]);

function gear(hours: number, legal: boolean[]): Gear {
  return {
    name: 'Mixed recreational gear',
    hours,
    fishedKm: 1.6,
    catchability: 0.008,
    halfSaturation: 45,
    overlap: paired([0.5, 0.8, 0.85]),
    vulnerability: paired([0.1, 0.65, 1]),
    legal: [...legal],
    retainLegal: paired([0.45, 0.45, 0.45]),
    retainProtected: paired([0, 0, 0]),
    releaseMortality: paired([0.04, 0.04, 0.04]),
  };
}

function policy(name: string, legal: boolean[]): Policy {
  return { name, concentration: 0, windows: [[gear(40, legal)], [gear(100, legal)]] };
}

/** A new, independent copy of the same artificial reference every time. */
export function lengthLimitExample(): Scenario {
  return {
    format: 'rntf-scenario-v1',
    name: 'Headwater reference',
    assumptions:
      'Artificial inputs for exploring the model. Counts, rates, effort and fishing rules are illustrative. No stream or statewide calibration.',
    evidence: {
      revision: engineIdentity.specification,
      references: ['Q-01', 'Q-03', 'Q-05', 'Q-08', 'Q-09', 'Q-14', 'Q-15', 'Q-16'],
    },
    population: {
      taxon: 'Resident cutthroat trout',
      habitatKm: 2.4,
      boundary: 'closed',
      censusDate: '10-01',
      spawningDate: '04-15',
      lengthUnit: 'mm fork length',
      lengthEdges: [0, 120, 200],
      initial: [46, 46, 18, 18, 8, 8],
    },
    biology: {
      backgroundHazard: [paired([0.55, 0.23, 0.19]), paired([0.45, 0.2, 0.16])],
      participation: [0.01, 0.03, 0.42, 0.6, 0.88, 0.94],
      fecundity: [30, 160, 300],
      eggSurvival: 0.045,
      capacityPerKm: 38,
      entry: [0.5, 0.5, 0, 0, 0, 0],
      growth: [
        [0.4, 0.58, 0.02],
        [0.4, 0.58, 0.02],
        [0, 0.67, 0.33],
        [0, 0.67, 0.33],
        [0, 0, 1],
        [0, 0, 1],
      ],
      juvenileBands: [true, false, false],
      referenceEggs: 2800,
      referenceDensity: 38,
      growthSlope: 0.015,
      survivalSlope: 0.012,
      emigration: paired([0, 0, 0]),
      arrivals: paired([0, 0, 0]),
      disturbanceProbability: 0,
      disturbanceSurvival: paired([0.35, 0.62, 0.7]),
    },
    age: {
      initialAgeLength: [
        [40, 40, 0, 0, 0, 0],
        [6, 6, 9, 9, 0, 0],
        [0, 0, 7, 7, 3, 3],
        [0, 0, 2, 2, 5, 5],
      ],
      lengthAtAge: [
        [
          [1, 0, 0],
          [1, 0, 0],
        ],
        [
          [0.4, 0.6, 0],
          [0.4, 0.6, 0],
        ],
        [
          [0, 0.7, 0.3],
          [0, 0.7, 0.3],
        ],
        [
          [0, 0.25, 0.75],
          [0, 0.25, 0.75],
        ],
      ],
      arrivals: Array(8).fill(0),
      disturbanceSurvival: [0.35, 0.35, 0.52, 0.52, 0.62, 0.62, 0.7, 0.7],
      participation: null,
    },
    environment: {
      phi: 0.25,
      covariance: [[1]],
      hazardLoading: [0.12],
      fecundityLoading: [0],
      earlySurvivalLoading: [-0.22],
      history: null,
    },
    outerBank: [
      {
        label: 'Fixed reference biology',
        weight: 1,
        fecundityMultiplier: 1,
        hazardMultiplier: 1,
        capacityMultiplier: 1,
        effortMultiplier: 1,
      },
    ],
    model: {
      structure: 'length',
      feedback: 'recruitment',
      exposure: 'proportional',
      recruitmentShape: 'beverton-holt',
      access: { ...defaultAccess },
    },
    policies: [
      policy('Current rule', [false, true, true]),
      policy('Catch and release', [false, false, false]),
    ],
    survey: null,
    run: {
      years: 10,
      threshold: 5,
      largeBand: 2,
      outer: 128,
      inner: 1,
      seed: '0000000000002026',
      drawLandings: false,
    },
  };
}

function seasonalExample(): Scenario {
  const s = lengthLimitExample();
  s.name = 'Headwater fishing seasons';
  s.assumptions =
    'Illustrative resident cutthroat stream. Spring disturbance starts at zero assumed egg loss. Temperatures, fishing effort and biological rates are editable scenarios.';
  s.evidence = {
    revision: '4497e26e768c7355f5ea8a22fe2dd050c212f3b9',
    references: [
      'SYN-011',
      'SYN-012',
      'SYN-013',
      'SYN-014',
      'SYN-015',
      'SYN-016',
      'SYN-017',
      'SYN-018',
      'SYN-027',
      'SYN-028',
      'OBS-087',
      'OBS-002',
      'OBS-013',
    ],
  };
  s.population.season = {
    initialAutumnYear: 2025,
    opening: 'standard-wa-season',
    standardStart: 'saturday-before-last-monday-may',
    standardEnd: 'october-31',
    spawningStart: '03-15',
    spawningEnd: s.population.spawningDate,
    warmStart: '07-01',
    warmEnd: '08-31',
    coolTemperatureC: 12,
    dayparts: [
      { name: 'Morning', start: '06:00', end: '14:00', temperatureC: 17 },
      { name: 'Afternoon', start: '14:00', end: '21:00', temperatureC: 23 },
    ],
    releaseTemperatureReferenceC: 15,
    releaseTemperatureSlope: 0,
    spawningExposureRate: 0.05,
    depositionLossPerExposure: 0,
  };
  s.policies = [
    applyManagementPreset(s.policies[0], 'standard-wa-season'),
    applyManagementPreset(s.policies[1], 'year-round'),
  ];
  for (const p of s.policies) {
    p.afternoonShare = 0.5;
    p.advisory = { thresholdC: 20, adherence: 0, shiftToMorning: 0 };
    for (const g of p.windows.flat()) {
      g.name = 'Barbless artificial lure';
      g.selectiveCompliant = true;
    }
  }
  s.run.catchableReference = { kind: 'unfished' };
  s.run.drawLandings = true;
  return s;
}

export function exampleScenario(): Scenario {
  const s = seasonalExample();
  s.name = 'Resident cutthroat study reach';
  s.assumptions = 'Illustrative resident exchange across the ends of a 2.4 km reach. Incoming fish, departure probabilities, fishing and reproduction are scenario inputs.';
  s.population.boundary = 'open';
  s.biology.emigration = paired([0.08, 0.05, 0.02]);
  s.biology.arrivals = [1, 1, 0.35, 0.35, 0.15, 0.15];
  s.age.arrivals = [1, 1, 0.25, 0.25, 0.15, 0.15, 0.1, 0.1];
  return s;
}

export function preset(which: string): Scenario {
  if (which === 'connected' || which === 'open') return exampleScenario();
  if (which === 'length-limit') return lengthLimitExample();
  const s = seasonalExample();
  if (which === 'isolated' || which === 'headwater') s.name = 'Isolated resident trout population';
  if (which === 'dense') {
    s.name = 'Low effort, high density';
    s.population.initial = s.population.initial.map((n) => n * 3);
    s.age.initialAgeLength = s.age.initialAgeLength.map((row) => row.map((n) => n * 3));
    s.policies.forEach((p) =>
      p.windows.forEach((w) =>
        w.forEach((g) => {
          g.hours *= 0.12;
        }),
      ),
    );
  } else if (which === 'refuge') {
    s.name = 'Fished reach and refuge';
    const first = s.population.initial.map((n) => Math.floor((2 * n) / 3)),
      second = s.population.initial.map((v, c) => v - first[c]);
    const w = () => ({
      firstHazardShare: 0.5,
      transition: [
        [0.8, 0.2, 0],
        [0.3, 0.7, 0],
      ].map((row) => s.population.initial.map(() => [...row])),
      arrivals: [first.map(() => 0), second.map(() => 0)],
    });
    s.reaches = {
      names: ['Fished reach', 'Unfished refuge'],
      habitatKm: [1.6, 0.8],
      initial: [first, second],
      recruitmentShare: first.map(() => [2 / 3, 1 / 3]),
      windows: [w(), w()],
    };
    s.policies.forEach((p) =>
      p.windows.forEach((w) =>
        w.forEach((g) => {
          g.reach = 0;
          g.firstEffortShare = 0.5;
        }),
      ),
    );
  } else if (which === 'zero') {
    s.name = 'No-angling comparison';
    s.policies[1].name = 'Zero effort';
    s.policies[1].windows.forEach((w) =>
      w.forEach((g) => {
        g.hours = 0;
      }),
    );
  }
  return s;
}
