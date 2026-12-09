import { sourceFingerprint } from '#engine-source';

export const engineIdentity = {
  engine: 'rntf-ts/0.3.0+sha256.' + sourceFingerprint,
  specification: 'bb5e68085009741599a336371fd663e6582e065e',
  preparation: 'rntf-scenario-v1/3',
  rng: 'philox4x32-10/rntf-streams-1',
  sampler: 'rntf-variates/1',
} as const;
