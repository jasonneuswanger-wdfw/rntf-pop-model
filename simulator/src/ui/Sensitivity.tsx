import { useEffect, useRef, useState } from 'react';
import type { RunResult, Scenario } from '../types';
import { numericSweepAxes, sweepPoints, unavailableSweep } from '../comparisons';
import { save } from './download';
import type { SavedSweep } from '../files';
import type { SweepAxis } from '../comparisons';
import Plotly from 'plotly.js-basic-dist-min';
import './sensitivity.css';

const labels: Record<SweepAxis, string> = {
  deposition: 'Seasonal egg loss per exposed female',
  adherence: 'Adherence to afternoon advice',
  effort: 'Annual angler-hours multiplier',
  release: 'After-release mortality multiplier',
  compensation: 'Location of compensation',
  exposure: 'Fishing exposure law',
  structure: 'Age or length stages',
  concentration: 'Alternative fishing concentration',
  fidelity: 'Annual fidelity to fishing-access class',
  'recruitment-shape': 'Egg-to-autumn recruitment law',
  'redd-correlation': 'Correlation among eggs from one redd',
  'arrival-source': 'Alternative policy · outside fish delivered (%)',
  'source-pulse': 'Area affected by the annual disturbance',
};
const desc: Record<SweepAxis, string> = {
  deposition:
    'Vary seasonal loss among disturbed surviving females from 0% through 100%. These levels are hypotheses.',
  adherence:
    'Vary the alternative policy’s fraction of affected afternoon hours following advice. The reference keeps its selected behavior.',
  effort:
    "Multiply supplied would-be angler-hours in both rules and every fishing window. Hours are allocated to each gear's supplied fishing footprint.",
  release:
    'Multiply the supplied probability of fishing-attributable mortality after release for every gear, length and sex.',
  compensation:
    'Compare compensation before the first autumn, during growth, or in juvenile survival at the supplied reference values.',
  exposure: 'Compare proportional catchability with catch limited by fishing time.',
  concentration:
    'Transfer 0–100% of would-be lower-use hours to higher-use water in the alternative, with total effort fixed.',
  fidelity:
    'Vary the chance that a returning fish keeps its exposure class. This changes fishing exposure when a policy concentrates effort.',
  'recruitment-shape':
    'Hold low-density egg survival and maximum mean recruits per habitat kilometre fixed while comparing Beverton–Holt and Ricker.',
  structure:
    'Compare a length-stage projection with an annual-age projection initialized from the same fish.',
  'redd-correlation': 'Vary the survival correlation between eggs from the same female. Both policies keep the selected mean egg-to-autumn relationship.',
  'arrival-source': 'Vary the fraction of prospective annual immigrants that enter under the alternative policy. Both arms draw from the same outside supply.',
  'source-pulse': 'Compare a disturbance confined to the reach with the same disturbance affecting outside candidates before immigration.',
};
const pct = (n: number) => Number(n * 100).toFixed(1);
type ResponseMetric = 'loss' | 'thresholdRisk' | 'catchable' | 'catchRate' | 'releaseDeaths';
const responseLabels: Record<ResponseMetric, string> = {
  loss: 'Local extinction or first local loss by the horizon',
  thresholdRisk: 'Low-spawner threshold risk by the horizon',
  catchable: 'Final autumn catchable fish per habitat km',
  catchRate: 'Final-year landings per angler-hour',
  releaseDeaths: 'Final-year fishing-attributable release deaths (fish)',
};
const responseUnits: Record<ResponseMetric, string> = {
  loss: '%',
  thresholdRisk: '%',
  catchable: 'fish/km',
  catchRate: 'landing events/angler-hour',
  releaseDeaths: 'fish',
};
const formatValue = (value: number, metric: ResponseMetric) =>
  metric === 'loss' || metric === 'thresholdRisk'
    ? pct(value)
    : value.toLocaleString('en-US', {
        maximumSignificantDigits: 4,
        minimumSignificantDigits: value !== 0 && Math.abs(value) < 0.01 ? 2 : undefined,
      });
function responseValue(result: RunResult, arm: 0 | 1, metric: ResponseMetric): number | null {
  const annual = result.annual.at(-1)?.arms[arm];
  if (!annual) return null;
  if (metric === 'catchable') return annual.fishery?.catchablePerKm ?? null;
  if (metric === 'catchRate') return annual.fishery?.expectedLandingsPerHour ?? null;
  if (metric === 'releaseDeaths') return annual.metrics.releaseDeaths?.mean ?? null;
  if (metric === 'thresholdRisk') return result.endpoints?.risks[arm]?.estimate ?? null;
  return result.endpoints?.persistence?.firstLoss?.[arm]?.estimate ?? null;
}
type SweepRow = { label: string; result: RunResult };
function SweepPlot({
  rows,
  axis,
  metric,
  metricName,
}: {
  rows: SweepRow[];
  axis: SweepAxis;
  metric: ResponseMetric;
  metricName: string;
}) {
  const node = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = node.current;
    if (!el) return;
    const numeric =
      numericSweepAxes.includes(axis) && rows.every((r) => /^\d+(\.\d+)?(?:%|×)$/.test(r.label));
    const points = numeric ? [...rows].sort((a, b) => parseFloat(a.label) - parseFloat(b.label)) : rows;
    const x = points.map((r) => (numeric ? parseFloat(r.label) : r.label));
    const units = responseUnits[metric],
      scale = metric === 'loss' || metric === 'thresholdRisk' ? 100 : 1;
    const data = ([0, 1] as const).map((arm) => ({
      name: rows[0].result.scenario.policies[arm].name + ' · ' + (arm ? 'alternative' : 'reference'),
      x,
      y: points.map((r) => {
        const v = responseValue(r.result, arm, metric);
        return v == null ? null : v * scale;
      }),
      type: numeric ? 'scatter' : 'bar',
      mode: 'lines+markers',
      connectgaps: false,
      line: { color: arm ? '#ad5635' : '#176253', width: 2.5, dash: arm ? 'dash' : 'solid' },
      marker: { color: arm ? '#ad5635' : '#176253', size: 6 },
      hovertemplate: '%{y:.3~g} ' + units + '<extra>%{fullData.name}</extra>',
    }));
    void Plotly.react(
      el,
      data,
      {
        height: 260,
        autosize: true,
        hovermode: 'closest',
        showlegend: false,
        barmode: 'group',
        margin: { l: 60, r: 12, t: 10, b: 50 },
        font: { family: 'DM Sans Variable, Arial, sans-serif', size: 11 },
        xaxis: {
          title: { text: labels[axis] },
          type: numeric ? 'linear' : 'category',
          tickmode: 'array',
          tickvals: x,
          ticktext: points.map((r) => r.label),
          automargin: true,
        },
        yaxis: { title: { text: units }, rangemode: 'tozero', automargin: true, gridcolor: '#e0e7df' },
      },
      { responsive: true, displayModeBar: false },
    );
  }, [rows, axis, metric]);
  useEffect(() => {
    const el = node.current;
    if (!el) return;
    const resize = new ResizeObserver(() => {
      if (el.clientWidth && el.classList.contains('js-plotly-plot')) void Plotly.Plots.resize(el);
    });
    resize.observe(el);
    return () => {
      resize.disconnect();
      Plotly.purge(el);
    };
  }, []);
  return (
    <figure className="sweep-figure">
      <figcaption>{metricName}</figcaption>
      <div className="series-legend">
        {rows[0].result.scenario.policies.map((p, i) => (
          <span key={i} className={'series-key arm-' + i}>
            {p.name} <small>{i ? 'Alternative' : 'Reference'}</small>
          </span>
        ))}
      </div>
      <div ref={node} role="img" aria-label={metricName + ' versus ' + labels[axis]} />
    </figure>
  );
}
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
  const [metric, setMetric] = useState<ResponseMetric>('loss');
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
  const reportScenario = rows[0]?.result.scenario ?? scenario;
  const blocked = unavailableSweep(scenario, axis);
  const metricName =
    metric === 'thresholdRisk' ? 'At least one spring below ' + reportScenario.run.threshold + ' breeding females in ' + reportScenario.run.years + ' years' : metric === 'loss'
      ? (reportScenario.population.boundary === 'closed' ? 'Local extinction' : 'First local loss') +
        ' by year ' +
        reportScenario.run.years
      : responseLabels[metric];
  return (
    <section className="card sweep-results" aria-labelledby="sensitivity-title">
      <div className="card-heading">
        <h3 id="sensitivity-title">Sensitivity analysis</h3>
        <button type="button" disabled={!running && Boolean(blocked)} title={blocked} onClick={running ? stop : launch}>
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
            <option key={value} value={value} disabled={Boolean(unavailableSweep(scenario, value as SweepAxis))}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="sweep-select">
        Response metric
        <select
          aria-label="Sensitivity response metric"
          value={metric}
          onChange={(e) => setMetric(e.target.value as ResponseMetric)}
        >
          {Object.entries(responseLabels).map(([value, label]) => (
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
        {blocked ?? status}
      </p>
      {rows.length > 0 && source !== JSON.stringify(scenario) && (
        <p className="stale">The sweep used the previous inputs.</p>
      )}
      {rows.length > 0 && (
        <>
          <SweepPlot rows={rows} axis={axis} metric={metric} metricName={metricName} />
          <div className="table-wrap">
            <table>
              <caption>
                {metricName} · {reportScenario.population.taxon} across {reportScenario.population.habitatKm}{' '}
                habitat km.
                {metric === 'thresholdRisk' ? ' Counts all paired paths with at least one spring below the selected threshold.' : metric === 'loss'
                  ? ' First loss counts the first empty annual population among initially occupied trajectories, including those recolonized later.'
                  : metric === 'catchRate'
                    ? ' Expected landing events, including repeats, divided by realized angler-hours pooled across the final year.'
                    : ' Values are means across completed trajectories in the final projection year.'}
              </caption>
              <thead>
                <tr>
                  <th>{labels[axis]}</th>
                  <th>
                    {reportScenario.policies[0].name}
                    <small>Reference · {responseUnits[metric]}</small>
                  </th>
                  <th>
                    {reportScenario.policies[1].name}
                    <small>Alternative · {responseUnits[metric]}</small>
                  </th>
                  <th>
                    Alternative − reference ({metric === 'loss' || metric === 'thresholdRisk' ? 'percentage points' : responseUnits[metric]}
                    )
                  </th>
                  {(metric === 'loss' || metric === 'thresholdRisk') && <th>95% simulation-error interval on difference</th>}
                  <th>Paired trajectories</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ label, result }) => {
                  const a = responseValue(result, 0, metric),
                    b = responseValue(result, 1, metric);
                  const d = a != null && b != null ? b - a : null;
                  const interval = metric === 'thresholdRisk' ? result.endpoints?.riskDifference : result.endpoints?.persistence?.difference;
                  return (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      <td>
                        {a == null ? 'unavailable' : formatValue(a, metric) + (metric === 'loss' || metric === 'thresholdRisk' ? '%' : '')}
                      </td>
                      <td>
                        {b == null ? 'unavailable' : formatValue(b, metric) + (metric === 'loss' || metric === 'thresholdRisk' ? '%' : '')}
                      </td>
                      <td>
                        {d == null
                          ? 'unavailable'
                          : formatValue(d, metric) +
                            (metric === 'loss' || metric === 'thresholdRisk' ? ' percentage points' : ' ' + responseUnits[metric])}
                      </td>
                      {(metric === 'loss' || metric === 'thresholdRisk') && (
                        <td>
                          {interval && interval.low !== null && interval.high !== null
                            ? pct(interval.low) + ' to ' + pct(interval.high) + ' percentage points'
                            : '—'}
                        </td>
                      )}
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
        </>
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
      {rows.length > 0 && (metric === 'loss' || metric === 'thresholdRisk') && (
        <p className="chart-caption">
          Probabilities and differences are means over paired Monte Carlo trajectories. The interval shown is
          the uncertainty from using a finite number of paired simulations.
        </p>
      )}
    </section>
  );
}
