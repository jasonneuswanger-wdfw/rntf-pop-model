import { link, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { exampleScenario, prepareScenario } from './scenario.ts';
import { runScenario } from './run.ts';
import { parseRunResult } from './files.ts';
import { sweepPoints, type SweepAxis } from './comparisons.ts';

const usage =
  'simulate example --out scenario.json | run scenario.json --out result.json [--resume partial.json] | sweep scenario.json [--axis effort|release|compensation|exposure|structure|deposition|adherence] [--levels 0,0.5,1,2] --out sweep.json [--overwrite]';
let interrupted = false;
process.on('SIGINT', () => {
  interrupted = true;
});
async function readJSON(path: string) {
  return JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''));
}
async function writeJSON(target: string, value: unknown, overwrite: boolean) {
  const temporary = target + '.tmp-' + randomUUID();
  try {
    await writeFile(temporary, JSON.stringify(value, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' });
    if (overwrite) await rename(temporary, target);
    else await link(temporary, target);
  } finally {
    await unlink(temporary).catch((e: NodeJS.ErrnoException) => {
      if (e.code !== 'ENOENT') throw e;
    });
  }
}
async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    strict: true,
    options: {
      out: { type: 'string' },
      resume: { type: 'string' },
      axis: { type: 'string' },
      levels: { type: 'string' },
      effort: { type: 'string' },
      overwrite: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log(usage);
    return;
  }
  const [cmd, input] = positionals;
  if (
    !values.out ||
    !['example', 'run', 'sweep'].includes(cmd) ||
    positionals.length !== (cmd === 'example' ? 1 : 2)
  )
    throw new Error(usage);
  if (
    ([values.effort, values.axis, values.levels].some((v) => v !== undefined) && cmd !== 'sweep') ||
    (values.resume !== undefined && cmd !== 'run')
  )
    throw new Error('Check the options supported for ' + cmd + '. ' + usage);
  const target = resolve(values.out);
  if ([input, values.resume].some((x) => x && resolve(x).toLowerCase() === target.toLowerCase()))
    throw new Error('Choose an output path separate from the input and the saved resume file.');
  if (cmd === 'example') {
    await writeJSON(target, exampleScenario(), values.overwrite);
    return;
  }
  const scenario = prepareScenario(await readJSON(input));
  if (cmd === 'run') {
    const resume = values.resume ? parseRunResult(await readJSON(values.resume)) : undefined;
    const result = await runScenario(scenario, { resume, cancelled: () => interrupted });
    await writeJSON(target, result, values.overwrite);
    console.log(result.status + ' · ' + result.completedPairs + ' paired trajectories');
  } else {
    const axis = values.axis ?? 'effort';
    if (
      !['effort', 'release', 'compensation', 'exposure', 'structure', 'deposition', 'adherence'].includes(
        axis,
      )
    )
      throw new Error('Unknown sensitivity axis. ' + usage);
    if (values.effort !== undefined && (axis !== 'effort' || values.levels !== undefined))
      throw new Error('--effort supplies levels for the effort axis only.');
    const raw = values.levels ?? values.effort;
    if (raw !== undefined && !['effort', 'release', 'deposition', 'adherence'].includes(axis))
      throw new Error(
        'Numeric levels apply to effort, release mortality, seasonal deposition loss and advisory adherence.',
      );
    const parts = raw?.split(','),
      levels = parts?.map(Number);
    if (parts && (parts.some((v) => !v.trim()) || new Set(levels).size !== levels!.length))
      throw new Error('Specify distinct comma-separated nonnegative multipliers.');
    const points = [];
    for (const cell of sweepPoints(scenario, axis as SweepAxis, levels)) {
      if (interrupted) break;
      const result = await runScenario(cell.scenario, { cancelled: () => interrupted });
      if (result.completedPairs) points.push({ label: cell.label, result });
    }
    await writeJSON(target, { format: 'rntf-sweep-v1', axis, scenario, points }, values.overwrite);
    console.log(points.length + ' ' + axis + ' settings saved.');
  }
  if (interrupted) process.exitCode = 130;
}
main().catch((error: NodeJS.ErrnoException) => {
  console.error(
    error.code === 'EEXIST'
      ? 'Output exists. Choose a new path or explicitly request --overwrite.'
      : error.message,
  );
  process.exitCode = 1;
});
