// Cells are length-major, then sex: female followed by male in each band.
export type Pair<T> = [T, T];
export type Feedback = 'recruitment' | 'growth' | 'juvenile-survival';
export type RecruitmentShape = 'beverton-holt' | 'ricker';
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
  /** Warm-season morning and afternoon catchability relative to this gear on cool dates. */
  daypartCatchability?: Pair<number>;
  reach?: number;
  firstEffortShare?: number;
  annualHours?: number[]; // Conditioned yearly angler-hours in this window.
  /** Classification of the tackle as actually used, including hooks, bait and net. */
  selectiveCompliant?: boolean;
  /** Derived within a prepared run after applying the season and advice. */
  sessions?: { morningShare: number; mortality: Pair<number[]> }; // Morning share of encounters.
  voluntaryCompliance?: number;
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
  /** Present when the rule also covers contributing habitat. Fraction of potential annual entrants supplied. */
  sourceArrivalFraction?: number;
  concentration?: number; // Fraction of lower-use fishing hours redirected within each footprint.
  kind?: 'closed' | 'standard-wa-season' | 'year-round' | 'selective-gear';
  opening?: 'closed' | 'standard-wa-season' | 'year-round';
  selectiveOnly?: boolean;
  releaseOnly?: boolean;
  afternoonShare?: number;
  advisory?: { thresholdC: number; adherence: number; shiftToMorning: number };
  windows: Pair<Gear[]>;
}
export interface SeasonConfig {
  initialAutumnYear: number;
  warmStart: string;
  warmEnd: string;
  coolTemperatureC: number;
  opening: 'closed' | 'standard-wa-season' | 'year-round';
  standardStart: 'saturday-before-last-monday-may';
  standardEnd: 'october-31';
  spawningStart: string;
  spawningEnd: string;
  dayparts: { name: string; start: string; end: string; temperatureC: number }[];
  /** Temperature effects are supplied parameters; no slope is invented by the engine. */
  releaseTemperatureReferenceC?: number;
  releaseTemperatureSlope?: number;
  /** Warm-morning recovery water and change in log odds per °C above the temperature at capture. */
  recoveryTemperatureC?: number;
  recoveryTemperatureSlope?: number;
  /** Supplied angler-presence exposure and per-exposure deposition-loss parameters. */
  spawningExposureRate?: number;
  depositionLossPerExposure?: number;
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
    /** Whether the autumn disturbance also reaches outside fish before they enter the annual focal unit. */
    sourceSharesPulse?: boolean;
    censusDate: string;
    spawningDate: string; // Recurring MM-DD.
    lengthUnit: 'mm fork length';
    lengthEdges: number[];
    initial: number[];
    season?: SeasonConfig;
  };
  biology: Biology;
  age: AgeInputs;
  environment: Environment;
  outerBank: OuterDraw[];
  reaches?: ReachNetwork;
  arrivalHistory?: number[][]; // In the active state axis, one row per interval.
  model: {
    structure: Structure;
    feedback: Feedback;
    exposure: 'proportional' | 'saturating';
    /** Within-redd survival correlation strength, 0 independent and 1 maximal. */
    reddCorrelation?: number;
    /** Optional older-fish competition while retaining recruitment feedback. */
    olderGrowth?: {
      sourceBands: number[];
      competitorBands: number[];
      competitorWeights: number[];
      referenceDensity: number;
      slope: number;
    };
    recruitmentShape?: RecruitmentShape;
    access?: { highUseFraction: number; fidelity: number };
  };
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
    catchableReference?: { kind: 'unfished' } | { kind: 'capacity'; fishPerKm: number; source: string };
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
  actualHours?: number;
  spawningWindowHours?: number;
  warmHours?: number;
  daypartHours?: number[];
  expectedReleasesByDaypart?: Pair<number>;
  expectedReleaseDeathsByDaypart?: Pair<number>;
  expectedReleases?: number;
  fertilizedEggs?: number;
  exposedSpawningFemales?: number;
  depositionLoss?: number | null;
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
  'actualHours',
  'spawningWindowHours',
  'warmHours',
  'expectedReleases',
  'fertilizedEggs',
  'exposedSpawningFemales',
  'depositionLoss',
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
  /** First empty year among paths occupied at the start. Null when there were none. */
  firstLossRisk?: number | null;
  dayparts?: { hours: Pair<number>; expectedReleases: Pair<number>; expectedReleaseDeaths: Pair<number> };
  fishery?: {
    catchablePerKm: number;
    catchablePercent: number | null;
    expectedLandingsPerHour: number | null;
    landingsPerHour: number | null;
    deathsPer100Releases: number | null;
  };
}
export interface AnnualSummary {
  year: number;
  arms: Pair<AnnualArm>;
  /** Positive habitat capacity or mean same-year unfished catchable fish per km. */
  catchableReferencePerKm?: number | null;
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
  persistence?: {
    occupiedPairs: number;
    occupiedBlocks: number;
    firstLoss: Pair<Estimate> | null;
    difference: Estimate | null;
    absentAtHorizon: Pair<number>;
  };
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
