import { sourceFingerprint } from '#engine-source';

export const engineIdentity = {
  engine: 'rntf-ts/0.2.0+sha256.' + sourceFingerprint,
  specification: 'e9ff1ec6b639e6ca6d476d6fcdd208bdc983f6ee',
  preparation: 'rntf-scenario-v1/2',
  rng: 'philox4x32-10/rntf-streams-1',
  sampler: 'rntf-variates/1',
} as const;
