import { useEffect, useMemo, useRef, useState } from 'react';
import Plotly from 'plotly.js-basic-dist-min';
import FisheryTable from './FisheryTable';
import { metricNames } from '../types';
import type { AnnualArm, Metric, RunResult, Estimate } from '../types';
import './results.css';
import OutcomePlots from './OutcomePlots';

const green = '#176253',
  rust = '#b25836';
const options: Record<Metric | string, [string, string]> = {
  catchablePerKm: ['Catchable fish per kilometre', 'fish/km'],
  catchablePercent: ['Catchable abundance relative to reference', '%'],
  expectedLandingsPerHour: ['Expected landing events per realized angler-hour', 'events/angler-hour'],
  landingsPerHour: ['Realized landing events per realized angler-hour', 'events/angler-hour'],
  deathsPer100Releases: ['Fishing-attributable deaths per 100 release events', 'deaths/100 releases'],
  spawners: ['Spawning females', 'fish'],
  risk: ['Low-spawner threshold probability', '%'],
  extinction: ['Local extinction or absence probability', '%'],
  density: ['Autumn density', 'fish/km'],
  total: ['Autumn population', 'fish'],
  large: ['Large autumn fish', 'fish'],
  recruits: ['Locally produced recruits', 'fish'],
  retained: ['Retained fish', 'fish'],
  releaseDeaths: ['Fishing-attributable deaths after release', 'fish'],
  backgroundDeaths: ['Background deaths', 'fish'],
  immigrants: ['External arrivals', 'fish'],
  emigrants: ['Emigrants', 'fish'],
  pulseDeaths: ['Disturbance deaths', 'fish'],
  expectedLandings: ['Expected landings', 'events'],
  expectedDistinct: [
    'Distinct fish landed in each fishing segment, summed over the year',
    'fish-segment encounters',
  ],
  landings: ['Realized landings', 'events'],
  observed: ['Survey count', 'fish'],
  actualHours: ['Realized fishing effort', 'angler-hours/year'],
  spawningWindowHours: ['Realized angler-hours overlapping spawning', 'angler-hours/year'],
  warmHours: ['Realized warm-window angler-hours', 'angler-hours/year'],
  expectedReleases: ['Expected released landing events', 'release events'],
  fertilizedEggs: ['Fertilized eggs', 'eggs'],
  exposedSpawningFemales: ['Spawning females exposed', 'fish'],
  depositionLoss: ['Seasonal egg loss among broods with a positive baseline', '%'],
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
  const [selectedMetric, setMetric] = useState<string | null>(null),
    [view, setView] = useState<View>('trajectory'),
    [showRange, setRange] = useState(true),
    [visible, setVisible] = useState([true, true]);
  const [yearChoice, setYear] = useState<number | null>(null);
  const [percentComposition, setPercentComposition] = useState(false);
  const year = Math.min(yearChoice ?? Infinity, result?.annual.length || 1);
  const fisheryKeys = [
    'catchablePerKm',
    'catchablePercent',
    'expectedLandingsPerHour',
    'landingsPerHour',
    'deathsPer100Releases',
  ];
  const hasFishery = Boolean(result?.annual[0]?.arms[0].fishery);
  const metric =
    (!result?.endpoints?.persistence && selectedMetric === 'extinction') ||
    (!hasFishery && fisheryKeys.includes(selectedMetric ?? ''))
      ? 'risk'
      : (selectedMetric ?? (result?.endpoints?.persistence ? 'extinction' : 'risk'));
  const aggregate = ['risk', 'extinction', ...fisheryKeys].includes(metric);

  const [detailsOpen, setDetailsOpen] = useState(false);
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
    const scale =
      metric === 'risk' || metric === 'extinction' || metric === 'depositionLoss'
        ? 100
        : metric === 'density'
          ? 1 / scenario.population.habitatKm
          : 1;
    const series = (arm: AnnualArm) => {
      if (metric === 'risk') return { mean: 100 * arm.cumulativeRisk, low: null, high: null };
      if (metric === 'extinction') {
        const value = arm.firstLossRisk;
        return value == null
          ? { mean: null, low: null, high: null }
          : { mean: 100 * value, low: null, high: null };
      }
      if (aggregate) {
        const value = arm.fishery?.[metric as keyof NonNullable<AnnualArm['fishery']>];
        return { mean: value ?? null, low: null, high: null };
      }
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
        const terminal = annual[year - 1].arms[arm];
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
        const sum = values.reduce((total, count) => total + count, 0);
        data.push({
          type: 'bar',
          name,
          x: labels,
          y: percentComposition ? values.map((n) => (sum > 0 ? (100 * n) / sum : null)) : values,
          marker: { color },
          hovertemplate:
            '%{x}<br>%{y:.1f} ' +
            (percentComposition ? '% of fish' : 'fish') +
            '<extra>%{fullData.name}</extra>',
        });
      } else {
        const values = annual.map((row) => series(row.arms[arm]));
        if (showRange && !aggregate) {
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
      : metric === 'spawners'
        ? 'Spring spawning season'
        : metric === 'risk'
          ? 'Projection year'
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
        title: {
          text: composition
            ? percentComposition
              ? 'Percent of resident fish'
              : 'Mean fish'
            : options[metric][1],
          font: { size: 11 },
        },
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
  }, [result, currentView, metric, showRange, visible, year, percentComposition, aggregate]);
  const chartVisible = detailsOpen && Boolean(config) && currentView !== 'table' && currentView !== 'fishery';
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
  const hasPersistence = e.persistence !== undefined;
  const hasOccupiedPairs = (e.persistence?.occupiedPairs ?? 0) > 0;
  const primaryRisk = hasPersistence ? (hasOccupiedPairs ? e.persistence!.firstLoss : null) : e.risks;
  const intervalMethod = scenario.run.inner === 1 ? 'Wilson score' : 'empirical Bernstein, independent outer blocks';
  const primaryDifference = hasPersistence
    ? hasOccupiedPairs
      ? e.persistence!.difference
      : null
    : e.riskDifference;
  const metricKeys = [
    'spawners',
    ...(hasPersistence ? ['extinction', 'risk'] : ['risk']),
    ...(hasFishery ? fisheryKeys : []),
    'density',
    ...metricNames.filter((k) => k !== 'spawners'),
  ];
  return (
    <div className="result-stack">
      <div className="section-intro">
        <div>
          <h2>
            {hasPersistence
              ? scenario.population.boundary === 'closed'
                ? 'Local extinction risk'
                : 'First local absence risk'
              : 'Low-spawner threshold risk'}
          </h2>
          <p>
            {hasPersistence && hasOccupiedPairs
              ? 'Probability that no resident fish remain at an autumn projection date by year ' +
                scenario.run.years +
                ', conditional on an occupied start. ' +
                (scenario.population.boundary === 'closed'
                  ? 'An empty reach stays empty under closure. This represents population extinction when the boundary encloses the whole resident population.'
                  : 'Outside arrivals can bring residents back in a later year.')
              : hasPersistence
                ? 'The first-loss probability is undefined because every trajectory started empty.'
                : 'Probability of fewer than ' +
                  scenario.run.threshold +
                  ' spawning females in any of ' +
                  scenario.run.years +
                  ' springs.'}
            <span
              className="term-help"
              tabIndex={0}
              title="A low spawning-female threshold is an early warning. Resident juveniles can still be present."
            >
              {' '}
              ⓘ
            </span>
          </p>
        </div>
      </div>
      <p className="mobile-assumption">
        {scenario.assumptions} <a href="#policy-inputs">Edit fishing policies ↓</a>
      </p>
      <div className="risk-row">
        {([0, 1] as const).map((i) => (
          <article key={i} className={'risk-card arm-' + i}>
            <h3 className="risk-policy-name">{policies[i].name}</h3>
            <span className="kicker">
              <i className="dot" />
              {i === 0 ? 'Reference scenario' : 'Alternative scenario'}
            </span>
            <strong>
              {fmt(primaryRisk ? primaryRisk[i].estimate * 100 : null)}
              <small>%</small>
            </strong>
            <span className="risk-ci">
              {!primaryRisk
                ? 'Unavailable: no initially occupied pairs'
                : '95% simulation-error interval · ' + ci(primaryRisk[i], 100) + '% (' + intervalMethod + ')'}
            </span>
            {scenario.population.boundary === 'open' && e.persistence && (
              <dl className="occupancy-risks" title="Both percentages use all trajectories, including those that started empty. A return requires an occupied autumn after an empty one.">
                <div><dt>Empty at year {scenario.run.years}</dt><dd>{fmt(100 * e.persistence.absentAtHorizon[i])}%</dd></div>
                <div><dt>Reoccupied after an empty autumn</dt><dd>{fmt(100 * e.reoccupationRisk[i])}%</dd></div>
                <small>Share of all trajectories</small>
              </dl>
            )}
          </article>
        ))}
        <article className="risk-card contrast">
          <h3 className="risk-policy-name">Difference in risk</h3>
          <span className="kicker">Alternative minus reference</span>
          <strong>
            {fmt(primaryDifference ? primaryDifference.estimate * 100 : null)}
            <small> percentage points</small>
          </strong>
          <span className="risk-ci">
            {!primaryDifference
              ? 'Unavailable: no initially occupied pairs'
              : '95% simulation-error interval · ' + ci(primaryDifference, 100) + ' percentage points (paired empirical Bernstein)'}
          </span>
        </article>
      </div>
      <section className="endpoint-panel endpoint-overview" aria-label="Resident fishery outcomes">
        <div className="section-intro">
          <div>
            <h2>Resident fishery outcomes</h2>
            <p>
              Catchable fish are at least {scenario.population.lengthEdges[scenario.run.largeBand]} mm fork
              length. The plots cover {scenario.population.habitatKm} km of resident habitat over all{' '}
              {scenario.run.years} projection years.
            </p>
          </div>
        </div>
        <OutcomePlots result={result} />
      </section>
      <details
        className="advanced-outcomes"
        open={detailsOpen}
        onToggle={(event) => setDetailsOpen(event.currentTarget.open)}
      >
        <summary>Detailed trajectories and annual tables</summary>
        <section className="chart-card">
          <div className="chart-heading">
            <div>
              <div className="kicker">Population projection</div>
              <h2>
                {currentView === 'fishery'
                  ? 'Landings by gear and fork length'
                  : composition
                    ? currentView === 'age'
                      ? 'Age structure · year ' + year
                      : currentView === 'reach'
                        ? 'Fish by reach · year ' + year
                        : 'Size structure · year ' + year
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
                {composition && (
                  <>
                    <label className="compact-label">
                      Projection year
                      <select
                        aria-label="Composition year"
                        value={year}
                        onChange={(e) => setYear(Number(e.target.value))}
                      >
                        {result!.annual.map((r) => (
                          <option key={r.year}>{r.year}</option>
                        ))}
                      </select>
                    </label>
                    <label className="inline-check">
                      <input
                        type="checkbox"
                        checked={percentComposition}
                        onChange={(e) => setPercentComposition(e.target.checked)}
                      />
                      Percent of resident fish
                    </label>
                  </>
                )}
                {!composition && (
                  <select
                    aria-label="Result metric"
                    value={metric}
                    onChange={(e) => setMetric(e.target.value)}
                  >
                    {metricKeys.map((k) => (
                      <option key={k} value={k}>
                        {options[k][0]}
                      </option>
                    ))}
                  </select>
                )}
                {currentView === 'trajectory' && !aggregate && (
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
                      {metric === 'risk' || metric === 'extinction'
                        ? 'Cumulative risks (%) and paired difference (percentage points) by projection year'
                        : aggregate
                          ? 'Annual pooled values and alternative-minus-reference difference (' +
                            options[metric][1] +
                            ')'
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
                        {!aggregate && (
                          <>
                            <th>Current range</th>
                            <th>Alternative range</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {result!.annual.map((row) => {
                        const [a, b] = row.arms.map(config.series);
                        return (
                          <tr key={row.year}>
                            <th>{row.year}</th>
                            <td>{fmt(a.mean)}</td>
                            <td>{fmt(b.mean)}</td>
                            <td>{a.mean === null || b.mean === null ? '—' : signed(b.mean - a.mean)}</td>
                            {!aggregate &&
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
                  ? percentComposition
                    ? 'Share of the pooled resident population in each class for the selected year. A population with no fish has no composition.'
                    : 'Mean resident fish in each class for the selected year.'
                  : metric === 'risk'
                    ? 'Percentage of paired trajectories that have crossed the low-spawner threshold at least once by each projection year. The threshold is evaluated at spring spawning states.'
                    : metric === 'extinction'
                      ? 'Percentage of initially occupied trajectories that have reached zero resident fish by each year.'
                      : fisheryKeys.includes(metric)
                        ? 'Annual pooled estimates. A gap marks an unavailable denominator or a quantity that this run did not record.'
                        : metric === 'expectedDistinct'
                          ? 'A fish counts once if landed in a fishing segment. It can count again after spawning or after a within-window exchange between reaches. Values sum these expected counts across the year.'
                          : metric === 'observed'
                            ? 'Unvisited surveys have no count. A survey can miss fish that are present.'
                            : metric === 'landings'
                              ? 'Realized landing events require “Draw landing events” in the run settings.'
                              : 'Lines show the mean across trajectories. Spawning metrics are spring states. Autumn abundance is a count at the annual boundary. Landings, deaths and hours accumulate over the year. Shading shows the middle 80% of outcomes when enabled.'}
              </p>
            </>
          )}
        </section>
        <section className="endpoint-panel">
          <div className="section-intro">
            <div>
              <h2>Final-year effects</h2>
              <p>Alternative minus reference, averaged over complete pairs.</p>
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
              {e.persistence && (
                <>
                  Among {e.persistence.occupiedPairs} initially occupied paired trajectories, first loss
                  counts the first annual state with zero residents. At the final year,{' '}
                  {fmt(100 * e.persistence.absentAtHorizon[0])}% of all reference and{' '}
                  {fmt(100 * e.persistence.absentAtHorizon[1])}% of all alternative trajectories are
                  empty.{' '}
                </>
              )}
              A female counts as a spawner when she participates and at least one male participates in the
              same spawning unit that spring.
            </p>
            <p>
              Counting initially empty trajectories, an empty autumn occurred at least once in{' '}
              {fmt(e.absenceRisk[0] * 100)}% of trajectories under {policies[0].name} and{' '}
              {fmt(e.absenceRisk[1] * 100)}% under {policies[1].name}.
            </p>
            <p>
              These 95% intervals describe simulation error at a fixed run size. With one trajectory per
              independent block, each policy's risk uses a two-sided Wilson score interval. With multiple
              trajectories in a block, risks use empirical Bernstein bounds on the independent block averages.
              The paired difference uses empirical Bernstein bounds in both cases. The trajectory bands show
              the spread across simulated populations.
            </p>
          </details>
        </section>
      </details>
    </div>
  );
}
