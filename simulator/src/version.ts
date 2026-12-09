import { sourceFingerprint } from '#engine-source';

/** These writers used raw effort and retention for scenarios without a calendar. */
export const usedLegacyWindowRules = (preparation: string) =>
  preparation === 'unavailable' || /^rntf-scenario-v1\/[1-3]$/.test(preparation);

export const engineIdentity = {
  engine: 'rntf-ts/0.3.0+sha256.' + sourceFingerprint,
  specification: '236a4d377018978d42de534b73891d3206061363',
  preparation: 'rntf-scenario-v1/4',
  rng: 'philox4x32-10/rntf-streams-1',
  sampler: 'rntf-variates/1',
} as const;
