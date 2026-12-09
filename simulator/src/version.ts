import { sourceFingerprint } from '#engine-source';

export const engineIdentity = {
  engine: 'rntf-ts/0.1.0+sha256.' + sourceFingerprint,
  specification: 'c02bbecfdd451569032d20a4f56555967cde2a6a',
  preparation: 'rntf-scenario-v1/1',
  rng: 'philox4x32-10/rntf-streams-1',
  sampler: 'rntf-variates/1',
} as const;
