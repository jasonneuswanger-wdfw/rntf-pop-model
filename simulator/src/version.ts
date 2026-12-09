import { sourceFingerprint } from '#engine-source';

export const engineIdentity = {
  engine: 'rntf-ts/0.1.0+sha256.' + sourceFingerprint,
  specification: 'ef50784c56b7288b43c4abc67e6920521ef82d16',
  preparation: 'rntf-scenario-v1/1',
  rng: 'philox4x32-10/rntf-streams-1',
  sampler: 'rntf-variates/1',
} as const;
