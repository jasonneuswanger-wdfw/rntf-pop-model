import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Both runtime receipts use these source bytes and the locked dependency versions.
const names = [
  'types.ts',
  'validation.ts',
  'rng.ts',
  'fishing.ts',
  'seasons.ts',
  'reaches.ts',
  'projection.ts',
  'run.ts',
  'comparisons.ts',
  'scenario.ts',
  'files.ts',
  'version.ts',
  '../package-lock.json',
];
export const engineFiles = names.map((name) => fileURLToPath(new URL(name, import.meta.url)));
const digest = createHash('sha256');
for (const [i, path] of engineFiles.entries()) {
  digest.update(names[i] + '\0' + readFileSync(path, 'utf8').replace(/\r\n/g, '\n') + '\0');
}
export const sourceFingerprint = digest.digest('hex');
