import { useEffect, useMemo, useRef, useState } from 'react';
import Plotly from 'plotly.js-basic-dist-min';
import FisheryTable from './FisheryTable';
import { metricNames } from '../types';
import type { AnnualArm, Metric, RunResult, Estimate } from '../types';
import './results.css';

const green = '#176253',
  rust = '#b25836';
const options: Record<Metric | string, [string, string]> = {
  spawners: ['Spawning females', 'fish'],
  risk: ['Cumulative risk', '%'],
  density: ['Autumn density', 'fish/km'],
  total: ['Autumn population', 'fish'],
  large: ['Large autumn fish', 'fish'],
  recruits: ['Locally produced recruits', 'fish'],
  retained: ['Fish retained', 'fish'],
  releaseDeaths: ['Deaths after release', 'fish'],
  backgroundDeaths: ['Background deaths', 'fish'],
  immigrants: ['External arrivals', 'fish'],
  emigrants: ['Emigrants', 'fish'],
  pulseDeaths: ['Disturbance deaths', 'fish'],
  expectedLandings: ['Expected landings', 'events'],
  expectedDistinct: ['Fish landed at least once, summed over windows', 'fish-windows'],
  landings: ['Realized landings', 'events'],
  observed: ['Survey count', 'fish'],
};
const fmt = (x: number | null | undefined, d = 1) =>
  x == null ? '—' : x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const signed = (x: number, d = 1) => (x > 0 ? '+' : '') + fmt(x, d);
function ci(e: Estimate, scale = 1) {
  return e.low !== null && e.high !== null
    ? fmt(e.low * scale) + ' to ' + fmt(e.high * scale)
    : 'Unavailable for one independent block';
}
const bandLabels = (edges: number[]) =>
  edges.map((lo, i) => (edges[i + 1] === undefined ? lo + '+ mm' : lo + '–<' + edges[i + 1] + ' mm'));
type View = 'trajectory' | 'table' | 'size' | 'age' | 'reach' | 'fishery';
export default function Results({ result }: { result: RunResult | null }) {
  const [metric, setMetric] = useState('spawners'),
    [view, setView] = useState<View>('trajectory'),
    [showRange, setRange] = useState(true),
    [visible, setVisible] = useState([true, true]);
  const node = useRef<HTMLDivElement>(null);
  const currentView =
    (view === 'age' && result?.scenario.model.structure !== 'age') ||
    (view === 'reach' && !result?.scenario.reaches)
      ? 'size'
      : view;
  const config = useMemo(() => {
    if (!result || !result.endpoints) return null;
    const { scenario, annual } = result,
      composition = ['size', 'age', 'reach'].includes(currentView);
    const selector = metric === 'density' ? 'total' : metric;
    const scale = metric === 'risk' ? 100 : metric === 'density' ? 1 / scenario.population.habitatKm : 1;
    const series = (arm: AnnualArm) => {
      if (metric === 'risk') return { mean: 100 * arm.cumulativeRisk, low: null, high: null };
      const d = arm.metrics[selector as Metric];
      return d
        ? { mean: d.mean * scale, low: d.p10 * scale, high: d.p90 * scale }
        : { mean: null, low: null, high: null };
    };
    const dates = annual.map((row) => row.year);
    const data: object[] = [];
    for (const arm of [0, 1] as const) {
      if (!visible[arm]) continue;
      const name = scenario.policies[arm].name,
        color = arm ? rust : green;
      if (composition) {
        const terminal = annual.at(-1)!.arms[arm];
        const values =
          currentView === 'size'
            ? terminal.meanByBand
            : currentView === 'reach'
              ? (terminal.meanByReach ?? [])
              : (terminal.meanByAge ?? []);
        const labels =
          currentView === 'size'
            ? bandLabels(scenario.population.lengthEdges)
            : currentView === 'reach'
              ? scenario.reaches!.names
              : values.map((_, i) => (i === values.length - 1 ? i + '+' : String(i)));
        data.push({
          type: 'bar',
          name,
          x: labels,
          y: values,
          marker: { color },
          hovertemplate: '%{x}<br>%{y:.1f} fish<extra>%{fullData.name}</extra>',
        });
      } else {
        const values = annual.map((row) => series(row.arms[arm]));
        if (showRange && metric !== 'risk') {
          data.push({
            x: dates,
            y: values.map((v) => v.low),
            mode: 'lines',
            line: { width: 0 },
            showlegend: false,
            hoverinfo: 'skip',
            legendgroup: String(arm),
            name,
          });
          data.push({
            x: dates,
            y: values.map((v) => v.high),
            mode: 'lines',
            line: { width: 0 },
            fill: 'tonexty',
            fillcolor: arm ? 'rgba(178,88,54,.13)' : 'rgba(23,98,83,.15)',
            showlegend: false,
            hoverinfo: 'skip',
            legendgroup: String(arm),
            name,
          });
        }
        data.push({
          x: dates,
          y: values.map((v) => v.mean),
          mode: 'lines+markers',
          marker: { size: 4 },
          name,
          legendgroup: String(arm),
          line: { color, width: 2.8 },
          hovertemplate: '%{y:.2f} ' + options[metric][1] + '<extra>%{fullData.name}</extra>',
          connectgaps: false,
        });
      }
    }
    const xTitle = composition
      ? currentView === 'age'
        ? 'Autumn age (years)'
        : currentView === 'reach'
          ? 'Reach'
          : 'Fork length (mm)'
      : metric === 'risk' || metric === 'spawners'
        ? 'Spring'
        : 'Projection year';
    const layout = {
      autosize: true,
      height: 305,
      margin: { l: 55, r: 15, t: 12, b: 50 },
      showlegend: false,
      barmode: 'group',
      bargap: 0.35,
      paper_bgcolor: '#ffffff',
      plot_bgcolor: '#ffffff',
      hovermode: composition ? 'closest' : 'x unified',
      font: { family: 'DM Sans Variable, Arial, sans-serif', size: 12, color: '#475b52' },
      xaxis: {
        title: { text: xTitle, font: { size: 11 } },
        ...(composition
          ? { type: 'category' }
          : {
              range: dates.length > 1 ? [1, dates.length] : [0.5, 1.5],
              dtick: dates.length <= 25 ? Math.max(1, Math.ceil(dates.length / 10)) : undefined,
            }),
        showgrid: false,
        zeroline: false,
        linecolor: '#c9d6cd',
        fixedrange: false,
        automargin: true,
      },
      yaxis: {
        title: { text: composition ? 'Fish' : options[metric][1], font: { size: 11 } },
        rangemode: 'tozero',
        gridcolor: '#e8eee9',
        zerolinecolor: '#bbc9bf',
        automargin: true,
      },
      shapes:
        !composition && metric === 'spawners'
          ? [
              {
                type: 'line',
                xref: 'paper',
                x0: 0,
                x1: 1,
                y0: scenario.run.threshold,
                y1: scenario.run.threshold,
                line: { color: '#757971', width: 1.3, dash: 'dot' },
              },
            ]
          : [],
      uirevision: [currentView, metric, scenario.run.years].join('/'),
    };
    return { data, layout, series };
  }, [result, currentView, metric, showRange, visible]);
  const chartVisible = Boolean(config) && currentView !== 'table' && currentView !== 'fishery';
  useEffect(() => {
    const el = node.current;
    if (!el || !config || !chartVisible) return;
    void Plotly.react(el, config.data, config.layout, {
      responsive: true,
      displaylogo: false,
      displayModeBar: 'hover',
      modeBarButtonsToRemove: ['select2d', 'lasso2d'],
    });
  }, [config, chartVisible]);
  useEffect(() => {
    const el = node.current;
    if (!el || !chartVisible) return;
    let mounted = true;
    const observer = new ResizeObserver(() => {
      if (mounted && el.clientWidth > 0) void Plotly.Plots.resize(el);
    });
    observer.observe(el);
    return () => {
      mounted = false;
      observer.disconnect();
      Plotly.purge(el);
    };
  }, [chartVisible]);
  if (!result?.endpoints || !config)
    return (
      <div className="loading-panel" role="status">
        <span className="loading-line" />
        <h2>{result?.status === 'cancelled' ? 'No completed pairs' : 'Projecting the first pairs'}</h2>
        <p>
          {result?.status === 'cancelled'
            ? 'The run stopped before its first complete block. Resume to collect results.'
            : 'Results appear after a complete simulation block.'}
        </p>
      </div>
    );
  const { scenario, endpoints: e } = result,
    policies = scenario.policies,
    composition = ['size', 'age', 'reach'].includes(currentView);
  const metricKeys = ['spawners', 'risk', 'density', ...metricNames.filter((k) => k !== 'spawners')];
  return (
    <div className="result-stack">
      <div className="section-intro">
        <div>
          <h2>Risk of a small spawning run</h2>
          <p>
            Fewer than {scenario.run.threshold} spawning females in any of {scenario.run.years} springs.
          </p>
        </div>
      </div>
      <p className="mobile-assumption">
        {scenario.assumptions} <a href="#policy-inputs">Edit fishing policies ↓</a>
      </p>
      <div className="risk-row">
        {([0, 1] as const).map((i) => (
          <article key={i} className={'risk-card arm-' + i}>
            <span className="kicker">
              <i className="dot" />
              {i === 0 ? 'Current rule' : 'Alternative'}
            </span>
            <strong>
              {fmt(e.risks[i].estimate * 100)}
              <small>%</small>
            </strong>
            <span className="risk-ci">95% MC interval · {ci(e.risks[i], 100)}%</span>
          </article>
        ))}
        <article className="risk-card contrast">
          <span className="kicker">Paired difference</span>
          <strong>
            {signed(e.riskDifference.estimate * 100)}
            <small> pp</small>
          </strong>
          <span className="risk-ci">Alternative − current · {ci(e.riskDifference, 100)} pp</span>
        </article>
      </div>
      <section className="chart-card">
        <div className="chart-heading">
          <div>
            <div className="kicker">Population projection</div>
            <h2>
              {currentView === 'fishery'
                ? 'Landings by gear and fork length'
                : composition
                  ? currentView === 'age'
                    ? 'Final autumn age structure'
                    : currentView === 'reach'
                      ? 'Final autumn by reach'
                      : 'Final autumn size structure'
                  : options[metric][0]}
            </h2>
          </div>
          <label className="compact-label">
            View
            <select
              aria-label="Result view"
              value={currentView}
              onChange={(e) => setView(e.target.value as View)}
            >
              <option value="trajectory">Trajectory</option>
              <option value="table">Annual table</option>
              <option value="fishery">Catch by gear and size</option>
              <option value="size">Size structure</option>
              {scenario.model.structure === 'age' && <option value="age">Age structure</option>}
              {scenario.reaches && <option value="reach">Reach distribution</option>}
            </select>
          </label>
        </div>
        {currentView === 'fishery' ? (
          <FisheryTable result={result} />
        ) : (
          <>
            <div className="chart-toolbar">
              {!composition && (
                <select aria-label="Result metric" value={metric} onChange={(e) => setMetric(e.target.value)}>
                  {metricKeys.map((k) => (
                    <option key={k} value={k}>
                      {options[k][0]}
                    </option>
                  ))}
                </select>
              )}
              {currentView === 'trajectory' && metric !== 'risk' && (
                <label className="inline-check">
                  <input type="checkbox" checked={showRange} onChange={(e) => setRange(e.target.checked)} />
                  10th–90th percentiles
                </label>
              )}
            </div>
            <div className="line-key">
              {policies.map((policy, arm) =>
                currentView === 'table' ? (
                  <span key={arm}>
                    <i />
                    {policy.name}
                  </span>
                ) : (
                  <button
                    key={arm}
                    aria-pressed={visible[arm]}
                    onClick={() => setVisible((old) => old.map((shown, i) => (i === arm ? !shown : shown)))}
                  >
                    <i />
                    {policy.name}
                  </button>
                ),
              )}
              {metric === 'spawners' && !composition && (
                <span>
                  <i />
                  Threshold ({scenario.run.threshold})
                </span>
              )}
            </div>
            {currentView === 'table' ? (
              <div className="table-scroll">
                <table>
                  <caption>
                    {metric === 'risk'
                      ? 'Cumulative risks (%) and paired difference (percentage points) by spring'
                      : 'Mean by year and 10th–90th percentiles across trajectories (' +
                        options[metric][1] +
                        ')'}
                  </caption>
                  <thead>
                    <tr>
                      <th>Year</th>
                      <th>Current</th>
                      <th>Alternative</th>
                      <th>Difference</th>
                      {metric !== 'risk' && (
                        <>
                          <th>Current range</th>
                          <th>Alternative range</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {result.annual.map((row) => {
                      const [a, b] = row.arms.map(config.series);
                      return (
                        <tr key={row.year}>
                          <th>{row.year}</th>
                          <td>{fmt(a.mean)}</td>
                          <td>{fmt(b.mean)}</td>
                          <td>{a.mean === null || b.mean === null ? '—' : signed(b.mean - a.mean)}</td>
                          {metric !== 'risk' &&
                            [a, b].map((v, i) => (
                              <td key={i}>{v.low === null ? '—' : fmt(v.low) + '–' + fmt(v.high)}</td>
                            ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div
                ref={node}
                className="plot"
                role="img"
                aria-label={
                  composition ? 'Paired autumn composition' : options[metric][0] + ' for the two policies'
                }
              />
            )}
            <p className="chart-caption">
              {composition
                ? 'Mean fish per class at the final autumn census.'
                : metric === 'risk'
                  ? 'Percentage of trajectories that have crossed the threshold at least once through each spring.'
                  : metric === 'expectedDistinct'
                    ? 'Values sum expectations over fishing intervals. A fish can count again in a later interval, including after movement between reaches.'
                    : metric === 'observed'
                      ? 'Unvisited surveys have no count. A survey can miss fish that are present.'
                      : metric === 'landings'
                        ? 'Realized landing events require “Draw landing events” in the run settings.'
                        : 'Lines show the mean across trajectories. Shading shows the middle 80% of outcomes when enabled.'}
            </p>
          </>
        )}
      </section>
      <section className="endpoint-panel">
        <div className="section-intro">
          <div>
            <h2>Final-year effects</h2>
            <p>Alternative minus current, averaged over complete pairs.</p>
          </div>
        </div>
        <div className="effects">
          {(
            [
              ['Spring spawners', e.spawnersDifference, 'fish'],
              ['Autumn density', e.densityDifference, 'fish/km'],
              ['Large autumn fish', e.largeDifference, 'fish'],
            ] as const
          ).map(([name, m, unit]) => (
            <div key={name}>
              <span>{name}</span>
              <strong>
                {signed(m.estimate)} <small>{unit}</small>
              </strong>
            </div>
          ))}
        </div>
        <details>
          <summary>Local absence and numerical precision</summary>
          <p>
            A female counts as a spawner when she participates and at least one male participates in the same
            spawning unit that spring.
          </p>
          <p>
            Chance of an empty autumn census, including the starting census: {fmt(e.absenceRisk[0] * 100)}%
            current and {fmt(e.absenceRisk[1] * 100)}% alternative. Chance of a later positive census after
            absence: {fmt(e.reoccupationRisk[0] * 100)}% and {fmt(e.reoccupationRisk[1] * 100)}%,
            respectively.
          </p>
          <p>
            Monte Carlo (MC) intervals describe sampling error at a fixed number of independent outer blocks.
            The paired interval uses an empirical Bernstein bound. Compare it with the spread of individual
            trajectories in the plot.
          </p>
        </details>
      </section>
    </div>
  );
}
