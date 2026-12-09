import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { exampleScenario } from '../src/scenario.ts';

const node = process.execPath;
const simulatorDir = dirname(dirname(fileURLToPath(import.meta.url)));
const cli = join(simulatorDir, 'src/cli.ts');
const tsx = join(simulatorDir, 'node_modules/tsx/dist/cli.mjs');
function invoke(args: string[]) {
  return new Promise<{ code: number | null; stderr: string }>((resolve) => {
    const child = spawn(node, [tsx, cli, ...args], { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', (chunk) => {
      stderr += String(chunk);
    });
    child.on('close', (code) => resolve({ code, stderr }));
  });
}
test('CLI exports and reopens a completed run', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'rntf-cli-'));
  try {
    const scenario = join(dir, 'scenario.json'),
      result = join(dir, 'result.json');
    await writeFile(scenario, JSON.stringify(exampleScenario()));
    const example = join(dir, 'example.json');
    const exported = await invoke(['example', '--out', example]);
    assert.equal(exported.code, 0);
    const editable = JSON.parse(await readFile(example, 'utf8'));
    assert.equal(editable.format, 'rntf-scenario-v1');
    await writeFile(scenario, JSON.stringify(editable));
    const first = await invoke(['run', scenario, '--out', result]);
    assert.equal(first.code, 0);
    const saved = JSON.parse(await readFile(result, 'utf8'));
    assert.equal(saved.format, 'rntf-result-v1');
    const second = await invoke(['run', scenario, '--out', result]);
    assert.notEqual(second.code, 0);
    assert.match(second.stderr, /exists|EEXIST/i);
    const overwritten = await invoke(['run', scenario, '--out', result, '--overwrite']);
    assert.equal(overwritten.code, 0);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test('CLI rejects invalid scenario input', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'rntf-cli-'));
  try {
    const input = join(dir, 'bad.json'),
      output = join(dir, 'out.json');
    await writeFile(input, '{}');
    const result = await invoke(['run', input, '--out', output]);
    assert.notEqual(result.code, 0);
    assert.match(result.stderr, /population|scenario/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
