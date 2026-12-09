import { sourceFingerprint } from '#engine-source';

/** These writers used raw effort and retention for scenarios without a calendar. */
export const usedLegacyWindowRules = (preparation: string) =>
  preparation === 'unavailable' || /^rntf-scenario-v1\/[1-3]$/.test(preparation);

export const engineIdentity = {
  engine: 'rntf-ts/0.3.0+sha256.' + sourceFingerprint,
  specification: '76da46d8c9fc66e247027f129495298a8f180d7d',
  preparation: 'rntf-scenario-v1/4',
  rng: 'philox4x32-10/rntf-streams-1',
  sampler: 'rntf-variates/1',
} as const;
