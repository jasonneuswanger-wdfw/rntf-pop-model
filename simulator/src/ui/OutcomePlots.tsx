import { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-basic-dist-min';
import type { AnnualArm, RunResult, Scenario } from '../types';

const panels = [
  {
    title: 'Resident abundance',
    axis: 'Resident fish',
    caption: 'Mean whole-population count at each autumn boundary.',
    value: (a: AnnualArm) => a.metrics.total?.mean,
  },
  {
    title: 'Catchable trout',
    axis: 'Catchable fish / habitat km',
    caption: 'Mean autumn density at or above the fork-length threshold, including empty populations.',
    value: (a: AnnualArm, s: Scenario) =>
      a.fishery?.catchablePerKm ?? (a.metrics.large ? a.metrics.large.mean / s.population.habitatKm : null),
  },
  {
    title: 'Landings per angler-hour',
    axis: 'Landing events / angler-hour',
    caption:
      'Expected landings, including repeat catches, divided by realized hours pooled across the same year and trajectories. Zero hours gives no rate.',
    value: (a: AnnualArm) => a.fishery?.expectedLandingsPerHour,
  },
  {
    title: 'Deaths attributable to release',
    axis: 'Fish / population / year',
    caption:
      'Mean number of resident fish dying as a result of catch and release across the whole modeled population during each year.',
    value: (a: AnnualArm) => a.metrics.releaseDeaths?.mean,
  },
] as const;
type Series = { name: string; y: (number | null)[]; color: string; dash: 'solid' | 'dash' | 'dot' };
function TimePlot({
  title,
  axis,
  caption,
  years,
  series,
}: {
  title: string;
  axis: string;
  caption: string;
  years: number[];
  series: Series[];
}) {
  const target = useRef<HTMLDivElement>(null);
  const present = series.some((line) => line.y.some((v) => v != null));
  useEffect(() => {
    const el = target.current;
    if (!el || !present) return;
    void Plotly.react(
      el,
      series.map((line) => ({
        type: 'scatter',
        x: years,
        y: line.y,
        mode: years.length < 16 ? 'lines+markers' : 'lines',
        name: line.name,
        connectgaps: false,
        line: { color: line.color, width: 2.5, dash: line.dash },
        marker: { size: 4.5 },
        hovertemplate: 'Year %{x} · %{y:.3~g} ' + axis + '<extra>%{fullData.name}</extra>',
      })),
      {
        height: 209,
        autosize: true,
        margin: { l: 46, r: 12, t: 9, b: 43 },
        paper_bgcolor: '#fff',
        plot_bgcolor: '#fff',
        font: { family: 'DM Sans Variable, Arial, sans-serif', size: 11, color: '#475b52' },
        showlegend: false,
        hovermode: 'closest',
        xaxis: {
          title: { text: 'Projection year', standoff: 4 },
          tickformat: 'd',
          dtick: years.length <= 10 ? 1 : undefined,
          range: years.length === 1 ? [0.5, 1.5] : undefined,
          automargin: true,
          gridcolor: '#edf0eb',
        },
        yaxis: { rangemode: 'tozero', automargin: true, nticks: 5, gridcolor: '#e2e8e0' },
      },
      { displayModeBar: false, responsive: true },
    );
  }, [years, series, present, axis]);
  useEffect(() => {
    const el = target.current;
    if (!el || !present) return;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth && el.classList.contains('js-plotly-plot')) void Plotly.Plots.resize(el);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      Plotly.purge(el);
    };
  }, [present]);
  return (
    <figure className="outcome-series">
      <h3>{title}</h3>
      <p className="axis-unit">{axis}</p>
      {present ? (
        <div ref={target} role="img" aria-label={title + ' over projection years'} />
      ) : (
        <div className="no-series">Unavailable in these years · {axis}</div>
      )}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export default function OutcomePlots({ result }: { result: RunResult }) {
  const s = result.scenario,
    years = result.annual.map((r) => r.year);
  const refKind = s.run.catchableReference?.kind;
  const hasReference = Boolean(refKind && result.annual.some((y) => y.catchableReferencePerKm != null));
  const refName = refKind === 'capacity' ? 'Supplied catchable density' : 'Same population, unfished';
  return (
    <div className="fishery-series">
      <div className="series-legend">
        {s.policies.map((p, i) => (
          <span key={i} className={'series-key arm-' + i}>
            {p.name} <small>{i ? 'Alternative' : 'Reference'}</small>
          </span>
        ))}
        {hasReference && (
          <span className="series-key baseline">
            {refName} <small>Catchable density only</small>
          </span>
        )}
      </div>
      <div className="outcome-plots">
        {panels.map((panel, i) => {
          const series: Series[] = s.policies.map((p, arm) => ({
            name: p.name,
            y: result.annual.map((r) => panel.value(r.arms[arm], s) ?? null),
            color: arm ? '#ad5635' : '#176253',
            dash: arm ? 'dash' : 'solid',
          }));
          if (i === 1 && hasReference)
            series.push({
              name: refName,
              y: result.annual.map((r) => r.catchableReferencePerKm ?? null),
              color: '#677168',
              dash: 'dot',
            });
          return <TimePlot key={panel.title} {...panel} years={years} series={series} />;
        })}
      </div>
    </div>
  );
}
