import { useEffect, useRef, useState } from 'react';
import type { RunResult, Scenario } from '../types';
import { sweepPoints } from '../comparisons';
import { save } from './download';
import type { SavedSweep } from '../files';
import type { SweepAxis } from '../comparisons';

const labels: Record<SweepAxis, string> = {
  deposition: 'Seasonal egg loss per exposed female',
  adherence: 'Adherence to afternoon advice',
  effort: 'Angler-hours',
  release: 'Mortality per release',
  compensation: 'Location of compensation',
  exposure: 'Fishing exposure law',
  structure: 'Age or length stages',
};
const desc: Record<SweepAxis, string> = {
  deposition:
    'Vary seasonal loss among disturbed surviving females from 0% through 100%. These levels are hypotheses.',
  adherence:
    'Vary the alternative policy’s fraction of affected afternoon hours following advice. The reference keeps its selected behavior.',
  effort: 'Multiply the supplied hours in both rules and every fishing window.',
  release: 'Multiply the supplied mortality probability after release for every gear, length and sex.',
  compensation:
    'Compare compensation before the first autumn, during growth, or in juvenile survival at the supplied reference values.',
  exposure: 'Compare proportional catchability with catch limited by fishing time.',
  structure:
    'Compare a length-stage projection with an annual-age projection initialized from the same fish.',
};
const pct = (n: number) => Number(n * 100).toFixed(1);
export default function Sensitivity({
  scenario,
  opened,
  inspect,
}: {
  scenario: Scenario;
  opened: SavedSweep | null;
  inspect: (result: RunResult) => void;
}) {
  const [axis, setAxis] = useState<SweepAxis>('effort'),
    [rows, setRows] = useState<{ label: string; result: RunResult }[]>([]);
  const [running, setRunning] = useState(false),
    [status, setStatus] = useState(''),
    [source, setSource] = useState('');
  const worker = useRef<Worker | null>(null),
    generation = useRef(0),
    cancelled = useRef(false);
  useEffect(
    () => () => {
      generation.current++;
      worker.current?.terminate();
    },
    [],
  );
  const sweepSource = useRef<Scenario>(scenario);
  useEffect(() => {
    if (!opened) return;
    generation.current++;
    worker.current?.terminate();
    setAxis(opened.axis);
    setRows(opened.points);
    setRunning(false);
    sweepSource.current = opened.scenario;
    setSource(JSON.stringify(opened.scenario));
    setStatus('Saved sweep.');
  }, [opened]);
  function stop() {
    cancelled.current = true;
    worker.current?.postMessage({ type: 'cancel', id: generation.current });
    setStatus('Cancelling the current point…');
  }
  async function launch() {
    const id = ++generation.current;
    sweepSource.current = scenario;
    cancelled.current = false;
    setRows([]);
    setRunning(true);
    setSource(JSON.stringify(scenario));
    setStatus('Preparing design points…');
    let w: Worker | null = null;
    try {
      const points = sweepPoints(scenario, axis);
      w = new Worker(new URL('../worker.ts', import.meta.url), { type: 'module' });
      worker.current = w;
      for (const [i, p] of points.entries()) {
        if (id !== generation.current || cancelled.current) break;
        const result = await new Promise<RunResult>((resolve, reject) => {
          const live = w!;
          live.onerror = (e) => reject(new Error(e.message || 'The sensitivity worker stopped.'));
          live.onmessage = (e) => {
            if (e.data.id !== id) return;
            if (e.data.type === 'error') reject(new Error(e.data.message));
            if (e.data.type === 'result') resolve(e.data.result);
            if (e.data.type === 'progress')
              setStatus(
                'Point ' +
                  (i + 1) +
                  ' of ' +
                  points.length +
                  ' · ' +
                  e.data.result.completedPairs +
                  ' completed pairs',
              );
          };
          live.postMessage({ type: 'run', id, scenario: p.scenario });
        });
        if (id !== generation.current) break;
        if (result.completedPairs) setRows((old) => [...old, { label: p.label, result }]);
        if (result.status === 'cancelled') break;
      }
      if (id === generation.current)
        setStatus(
          cancelled.current ? 'Sweep cancelled. The table retains completed pairs.' : 'Sweep complete.',
        );
    } catch (e) {
      if (id === generation.current) setStatus((e as Error).message);
    } finally {
      w?.terminate();
      if (id === generation.current) {
        setRunning(false);
        worker.current = null;
      }
    }
  }
  return (
    <section className="card" aria-labelledby="sensitivity-title">
      <div className="card-heading">
        <h3 id="sensitivity-title">Sensitivity analysis</h3>
        <button type="button" onClick={running ? stop : launch}>
          {running ? 'Cancel sweep' : 'Run sweep'}
        </button>
      </div>
      <label className="sweep-select">
        Vary
        <select
          aria-label="Sensitivity axis"
          value={axis}
          disabled={running}
          onChange={(e) => {
            setAxis(e.target.value as SweepAxis);
            setRows([]);
            setStatus('');
          }}
        >
          {Object.entries(labels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <p title="Each design point reruns both policies on paired environmental histories.">{desc[axis]}</p>
      <p className="message">
        {scenario.run.outer * scenario.run.inner} paired trajectories per point. Each row is a separate
        conditional estimate.
      </p>
      <p role="status" className="message">
        {status}
      </p>
      {rows.length > 0 && source !== JSON.stringify(scenario) && (
        <p className="stale">The sweep used the previous inputs.</p>
      )}
      {rows.length > 0 && (
        <div className="table-wrap">
          <table>
            <caption>
              {rows[0].result.endpoints?.persistence
                ? rows[0].result.scenario.population.boundary === 'closed'
                  ? 'Local extinction probability among initially occupied streams'
                  : 'First local absence probability among initially occupied streams'
                : 'Probability of crossing the low-spawner threshold'}{' '}
              by the end of the projection. Differences are alternative minus reference, in percentage points.
            </caption>
            <thead>
              <tr>
                <th>{labels[axis]}</th>
                <th>Current probability</th>
                <th>Alternative probability</th>
                <th>Difference (percentage points)</th>
                <th>95% simulation-error interval</th>
                <th>Pairs</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ label, result }) => {
                const e = result.endpoints!,
                  d = e.persistence ? e.persistence.difference : e.riskDifference,
                  risks = e.persistence ? e.persistence.firstLoss : e.risks;
                return (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{risks ? pct(risks[0].estimate) + '%' : '—'}</td>
                    <td>{risks ? pct(risks[1].estimate) + '%' : '—'}</td>
                    <td>{d ? pct(d.estimate) : '—'}</td>
                    <td>
                      {d && d.low !== null && d.high !== null
                        ? pct(d.low) + ' to ' + pct(d.high) + ' percentage points'
                        : '—'}
                    </td>
                    <td>{result.completedPairs}</td>
                    <td>
                      <button className="row-action" onClick={() => inspect(result)}>
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > 0 && !running && (
        <button
          className="sweep-save"
          onClick={() =>
            save(
              { format: 'rntf-sweep-v1', axis, scenario: sweepSource.current, points: rows },
              'trout-sensitivity.json',
            )
          }
        >
          Save sweep
        </button>
      )}
    </section>
  );
}
