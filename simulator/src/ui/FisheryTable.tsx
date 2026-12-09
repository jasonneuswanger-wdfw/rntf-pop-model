import { useState } from 'react';
import type { RunResult } from '../types';

const display = (n: number | null | undefined) =>
  n == null ? '—' : n.toLocaleString('en-US', { maximumFractionDigits: 2 });
export default function FisheryTable({ result }: { result: RunResult }) {
  const [year, setYear] = useState<number | null>(null),
    [window, setWindow] = useState<0 | 1>(0);
  const t = Math.min(year ?? result.annual.length, result.annual.length),
    row = result.annual[t - 1];
  const { population, policies } = result.scenario,
    edges = population.lengthEdges;
  const bands = edges.map((v, i) => v + (i + 1 < edges.length ? '–<' + edges[i + 1] : '+') + ' mm');
  if (!row || row.arms.some((arm) => !arm.meanCatchByWindow))
    return (
      <p className="chart-caption">
        Gear and length summaries are unavailable in this saved result. Older saved runs predate daypart and
        catch-rate summaries.
      </p>
    );
  return (
    <div className="fishery-table">
      <div className="fishery-summary" aria-label="Fishing effort summary">
        {row.arms.map((arm, i) => (
          <div key={i} className="fishery-summary-card">
            <strong>{policies[i].name}</strong>
            <span>{display(arm.fishery?.catchablePerKm)} catchable fish/km</span>
            <span>{display(arm.fishery?.catchablePercent)}% of the selected reference</span>
            <span>
              {display(arm.fishery?.expectedLandingsPerHour)} expected landing events per realized angler-hour
            </span>
            <span>
              {display(arm.fishery?.landingsPerHour)} realized landing events per realized angler-hour
            </span>
            <span>
              {display(arm.fishery?.deathsPer100Releases)} fishing-attributable deaths per 100 release events
            </span>
            <span>{display(arm.metrics.releaseDeaths?.mean)} fishing-attributable release deaths (fish)</span>
          </div>
        ))}
      </div>
      <p className="chart-caption">
        These are annual means for the selected projection year. Angler-hours are realized hours after the
        policy calendar and advice schedule, pooled across the selected policy&apos;s gears and modeled
        habitat. Catchable fish are at or above the selected lower-inclusive fork-length threshold, counted
        across the whole modeled habitat boundary and divided by habitat kilometers.
      </p>
      {row.arms.some((arm) => arm.dayparts) && (
        <div className="table-scroll daypart-summary">
          <table>
            <caption>
              Angler exposure by daypart. Hours are realized angler-hours. Release counts are fishing events,
              and release deaths are fishing-attributable deaths after release.
            </caption>
            <thead>
              <tr>
                <th>Policy</th>
                <th>Morning angler-hours</th>
                <th>Afternoon angler-hours</th>
                <th>Expected releases (events), morning</th>
                <th>Expected releases (events), afternoon</th>
                <th>Expected release deaths (fish), morning</th>
                <th>Expected release deaths (fish), afternoon</th>
              </tr>
            </thead>
            <tbody>
              {row.arms.map((arm, i) => (
                <tr key={i}>
                  <th>{policies[i].name}</th>
                  <td>{display(arm.dayparts?.hours[0])}</td>
                  <td>{display(arm.dayparts?.hours[1])}</td>
                  <td>{display(arm.dayparts?.expectedReleases[0])}</td>
                  <td>{display(arm.dayparts?.expectedReleases[1])}</td>
                  <td>{display(arm.dayparts?.expectedReleaseDeaths[0])}</td>
                  <td>{display(arm.dayparts?.expectedReleaseDeaths[1])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="cell-grid">
        <label className="compact-label">
          Projection year
          <select aria-label="Projection year" value={t} onChange={(e) => setYear(Number(e.target.value))}>
            {result.annual.map((y) => (
              <option key={y.year} value={y.year}>
                {y.year}
              </option>
            ))}
          </select>
        </label>
        <label className="compact-label">
          Fishing window
          <select
            aria-label="Fishing window"
            value={window}
            onChange={(e) => setWindow(Number(e.target.value) as 0 | 1)}
          >
            <option value="0">Autumn to spawning</option>
            <option value="1">Spawning to autumn</option>
          </select>
        </label>
      </div>
      <div className="table-scroll">
        <table>
          <caption>
            Mean fishing events across all completed trajectories in the selected window for both policies.
            Expected landings include repeat captures. A dash means that the saved run did not record that
            quantity.
          </caption>
          <thead>
            <tr>
              {[
                'Policy',
                'Gear',
                'Fork length',
                'Expected landings (events)',
                'Realized landings (events)',
                'Retained (fish)',
                'Deaths after release (fish)',
              ].map((label) => (
                <th scope="col" key={label}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {row.arms.map((arm, i) => {
              const group = arm.meanCatchByWindow![window];
              if (!group.length)
                return (
                  <tr key={i}>
                    <th scope="row">{policies[i].name}</th>
                    <td colSpan={6}>No gear in this window</td>
                  </tr>
                );
              return group.flatMap((gear, g) =>
                bands.map((band, j) => (
                  <tr key={[i, g, j].join('/')}>
                    <th scope="row">{policies[i].name}</th>
                    <td>{gear.name}</td>
                    <td>{band}</td>
                    <td>{display(gear.byBand?.expectedLandings[j])}</td>
                    <td>{display(gear.byBand?.landings?.[j])}</td>
                    <td>{display(gear.byBand?.retained?.[j])}</td>
                    <td>{display(gear.byBand?.releaseDeaths?.[j])}</td>
                  </tr>
                )),
              );
            })}
          </tbody>
        </table>
      </div>
      {!result.scenario.run.drawLandings && (
        <p className="chart-caption">
          Enable Draw landing events in Run settings to see realized landings, retained fish and release
          deaths by gear and length.
        </p>
      )}
      <p className="chart-caption">
        Each gear&apos;s hours are applied to that gear&apos;s supplied fishing-footprint area when encounter
        intensity is calculated. The table is not a stream-wide census of angling activity.
      </p>
    </div>
  );
}
