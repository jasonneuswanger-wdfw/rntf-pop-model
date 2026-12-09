import { runScenario } from './run.ts';
import { parseRunResult } from './files.ts';
import type { Scenario, RunResult } from './types.ts';

type Id = number | string;
type Command = { type: 'run'; id: Id; scenario: Scenario; resume?: RunResult } | { type: 'cancel'; id: Id };
const ctx = self as unknown as DedicatedWorkerGlobalScope;
let active: { id: Id; cancelled: boolean } | null = null;
ctx.onmessage = async ({ data }: { data: Command }) => {
  if (data.type === 'cancel') {
    if (active && active.id === data.id) active.cancelled = true;
    return;
  }
  if (data.type !== 'run') return;
  if (active) {
    ctx.postMessage({ type: 'error', id: data.id, message: 'Wait for the active run or cancel it first.' });
    return;
  }
  const request = { id: data.id, cancelled: false };
  active = request;
  try {
    const result = await runScenario(data.scenario, {
      cancelled: () => request.cancelled,
      resume: data.resume ? parseRunResult(data.resume) : undefined,
      onProgress: (result) => ctx.postMessage({ type: 'progress', id: request.id, result }),
    });
    active = null;
    ctx.postMessage({ type: 'result', id: request.id, result });
  } catch (error) {
    active = null;
    ctx.postMessage({
      type: 'error',
      id: request.id,
      message: error instanceof Error ? error.message : String(error),
    });
  }
};
