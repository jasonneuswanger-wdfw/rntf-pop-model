// Cells are length-major, then sex: female followed by male in each band.
export type Pair<T> = [T, T];
export type Feedback = 'recruitment' | 'growth' | 'juvenile-survival';
export type Structure = 'length' | 'age';
export interface Gear {
  name: string;
  hours: number;
  fishedKm: number;
  catchability: number;
  halfSaturation: number;
  overlap: number[];
  vulnerability: number[];
  legal: boolean[]; // One legal status per length band.
  retainLegal: number[];
  retainProtected: number[];
  releaseMortality: number[];
  reach?: number;
  firstEffortShare?: number;
  annualHours?: number[]; // Conditioned yearly angler-hours in this window.
}
export interface ReachNetwork {
  names: string[];
  habitatKm: number[];
  initial: number[][];
  recruitmentShare: number[][]; // By entry cell then destination nursery reach.
  windows: Pair<{ firstHazardShare: number; transition: number[][][]; arrivals: number[][] }>;
}
export interface Policy {
  name: string;
  windows: Pair<Gear[]>;
}
export interface Biology {
  backgroundHazard: Pair<number[]>; // Integrated across the actual pre/post window.
  participation: number[];
  fecundity: number[]; // Fertilized eggs per spawning female by length.
  eggSurvival: number;
  capacityPerKm: number;
  entry: number[]; // Joint length-sex probabilities.
  growth: number[][]; // Source length-sex cell to length destinations, same sex.
  juvenileBands: boolean[];
  referenceEggs: number;
  referenceDensity: number;
  growthSlope: number;
  survivalSlope: number;
  emigration: number[];
  arrivals: number[]; // Poisson means per autumn by length-sex.
  disturbanceProbability: number;
  disturbanceSurvival: number[];
}
export interface AgeInputs {
  fecundity?: number[][]; // [age][length band] fertilized eggs per female spawner.
  backgroundHazard?: Pair<number[][]>; // [window][age][length-sex cell].
  initialAgeLength: number[][]; // [age including plus group][length-sex cell].
  lengthAtAge: number[][][]; // [age][sex][length].
  arrivals: number[]; // Age-major, then sex.
  disturbanceSurvival: number[]; // By age-sex.
  participation: number[][] | null; // Optional [age][length-sex].
}
export interface Environment {
  phi: number;
  covariance: number[][];
  hazardLoading: number[];
  fecundityLoading: number[];
  earlySurvivalLoading: number[];
  history: number[][] | null;
}
export interface OuterDraw {
  initial?: number[];
  initialAgeLength?: number[][];
  initialByReach?: number[][];
  weight: number;
  label: string;
  fecundityMultiplier: number;
  hazardMultiplier: number;
  capacityMultiplier: number;
  effortMultiplier: number; // Shared scale on the two supplied schedules.
}
export interface Scenario {
  format: 'rntf-scenario-v1';
  name: string;
  assumptions: string;
  evidence: { revision: string; references: string[] };
  population: {
    taxon: string;
    habitatKm: number;
    boundary: 'closed' | 'open';
    censusDate: string;
    spawningDate: string; // Recurring MM-DD.
    lengthUnit: 'mm fork length';
    lengthEdges: number[];
    initial: number[];
  };
  biology: Biology;
  age: AgeInputs;
  environment: Environment;
  outerBank: OuterDraw[];
  reaches?: ReachNetwork;
  arrivalHistory?: number[][]; // In the active state axis, one row per interval.
  model: { structure: Structure; feedback: Feedback; exposure: 'proportional' | 'saturating' };
  policies: Pair<Policy>; // Current, alternative.
  survey: { coverage: number[]; detection: number[]; classification: number[][]; visits: boolean[] } | null;
  run: {
    years: number;
    threshold: number;
    largeBand: number;
    outer: number;
    inner: number;
    seed: string;
    drawLandings: boolean;
  };
}
export interface GearCatch {
  name: string;
  expectedLandings: number;
  retained: number | null;
  releaseDeaths: number | null;
  landings: number | null;
  byBand?: {
    expectedLandings: number[];
    landings: number[] | null;
    retained: number[] | null;
    releaseDeaths: number[] | null;
  };
}
export interface YearRecord {
  year: number; // Spring numbered 1..T; population fields at the following autumn.
  spawners: number;
  total: number;
  large: number;
  recruits: number;
  retained: number;
  releaseDeaths: number;
  backgroundDeaths: number;
  immigrants: number;
  emigrants: number;
  pulseDeaths: number;
  expectedLandings: number;
  expectedDistinct: number; // Sum of window-specific expectations; fish may recur between windows.
  landings: number | null;
  observed: number | null;
  observedByCategory: number[] | null;
  gearCatches: Pair<GearCatch[]>;
  byBand: number[];
  byAge: number[] | null;
  byReach: number[] | null;
}
export const metricNames = [
  'spawners',
  'total',
  'large',
  'recruits',
  'retained',
  'releaseDeaths',
  'backgroundDeaths',
  'immigrants',
  'emigrants',
  'pulseDeaths',
  'expectedLandings',
  'expectedDistinct',
  'landings',
  'observed',
] as const;
export type Metric = (typeof metricNames)[number];
export interface Distribution {
  mean: number;
  p10: number;
  p50: number;
  p90: number;
}
export interface AnnualArm {
  meanCatchByWindow?: Pair<GearCatch[]> | null;
  metrics: Record<Metric, Distribution | null>;
  meanByBand: number[];
  meanByAge: number[] | null;
  meanByReach: number[] | null;
  meanObservedByCategory: number[] | null;
  cumulativeRisk: number; // Fraction in [0,1] crossing at least once through this spring.
}
export interface AnnualSummary {
  year: number;
  arms: Pair<AnnualArm>;
}
export interface Estimate {
  estimate: number;
  se: number | null;
  low: number | null;
  high: number | null;
}
export interface Endpoints {
  risks: Pair<Estimate>;
  riskDifference: Estimate; // Fractions. Difference = alternative minus current.
  spawnersDifference: Estimate;
  densityDifference: Estimate;
  largeDifference: Estimate;
  absenceRisk: Pair<number>;
  reoccupationRisk: Pair<number>;
}
export interface BlockRecord {
  outer: number;
  events: Pair<number>;
  alternativeOnly: number;
  currentOnly: number;
}
export interface RunResult {
  format: 'rntf-result-v1';
  scenario: Scenario;
  identity: { engine: string; specification: string; preparation: string; rng: string; sampler: string };
  status: 'completed' | 'cancelled' | 'progress';
  completedBlocks: number;
  completedPairs: number;
  endpoints: Endpoints | null;
  annual: AnnualSummary[];
  blocks: BlockRecord[];
  sample: { outer: number; inner: number; arms: Pair<YearRecord[]> }[];
}
