import type { Gear, Policy, Scenario } from './types.ts';
import { engineIdentity } from './version.ts';
export { prepareScenario } from './validation.ts';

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
  return { name, windows: [[gear(40, legal)], [gear(100, legal)]] };
}

/** A new, independent copy of the same artificial reference every time. */
export function exampleScenario(): Scenario {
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
    model: { structure: 'length', feedback: 'recruitment', exposure: 'proportional' },
    policies: [
      policy('Current rule', [false, true, true]),
      policy('Catch and release', [false, false, false]),
    ],
    survey: null,
    run: {
      years: 20,
      threshold: 5,
      largeBand: 2,
      outer: 128,
      inner: 1,
      seed: '0000000000002026',
      drawLandings: false,
    },
  };
}
