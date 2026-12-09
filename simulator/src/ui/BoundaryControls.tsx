import { useState } from 'react';
import type { Scenario } from '../types';
import { docLink } from '../docs';
import { Cite } from './ManagementInputs';
import './boundary.css';

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const fmt = (v: number) => v.toLocaleString(undefined, { maximumSignificantDigits: 3 });
function range(values: number[], scale = 1) {
  const lo = Math.min(...values) * scale,
    hi = Math.max(...values) * scale;
  return lo === hi ? fmt(lo) : fmt(lo) + '–' + fmt(hi);
}
function meanArrivals(s: Scenario) {
  return s.model.structure === 'age' ? s.age.arrivals : s.biology.arrivals;
}
function stageLabels(s: Scenario, ages: boolean) {
  const labels = ages
    ? s.age.initialAgeLength.map((_, i, rows) => 'Age ' + i + (i === rows.length - 1 ? '+' : '') + ' years')
    : s.population.lengthEdges.map(
        (mm, i, edges) => mm + (i + 1 < edges.length ? '–<' + edges[i + 1] : '+') + ' mm fork length',
      );
  return labels.flatMap((label) => ['female', 'male'].map((sex) => label + ' · ' + sex));
}

export function MovementSummary({ scenario: s }: { scenario: Scenario }) {
  let inward: string, outward: string;
  if (s.population.boundary === 'closed') {
    inward = '0 resident fish per whole unit per year';
    outward = '0% chance of an external departure for each resident';
  } else if (s.reaches) {
    const windows = s.reaches.windows,
      outside = s.reaches.names.length;
    inward =
      fmt(sum(windows.flatMap((w) => w.arrivals.map(sum)))) +
      ' resident fish/year · specified counts across both windows';
    outward =
      range(
        windows.flatMap((w) => w.transition.flatMap((origin) => origin.map((row) => row[outside]))),
        100,
      ) + '% per fish at each exchange, by reach and length–sex class';
  } else {
    const affectedSource = s.policies.some(p => p.sourceArrivalFraction !== undefined) || s.population.sourceSharesPulse;
    inward = s.arrivalHistory
      ? range(s.arrivalHistory.map(sum)) + ' resident fish/year · specified annual counts'
      : fmt(sum(meanArrivals(s))) + ' resident fish/year expected across the whole focal unit';
    if (affectedSource) inward += ' before effects in the source habitat';
    outward =
      range(s.biology.emigration, 100) + '% per post-fishing survivor per year, by fork length and sex';
  }
  return (
    <dl className="movement-summary">
      <div>
        <dt>Resident immigration</dt>
        <dd>{inward}</dd>
      </div>
      <div>
        <dt>Live emigration</dt>
        <dd>{outward}</dd>
      </div>
      {s.population.boundary === 'open' && !s.reaches && (
        <div><dt>Autumn disturbance footprint</dt><dd>{s.population.sourceSharesPulse
          ? 'Focal residents and prospective immigrants in source habitat'
          : 'Focal residents before outside fish enter'}</dd></div>
      )}
      {s.reaches && (
        <div><dt>Spawning access</dt><dd>One mating population across {s.reaches.names.join(', ')}</dd></div>
      )}
    </dl>
  );
}

type Props = {
  scenario: Scenario;
  onChange: (s: Scenario) => void;
  onBoundary: (mode: 'open' | 'closed') => void;
  showInputs: () => void;
};

function ClassRates({
  values,
  labels,
  probability,
  onEdit,
  applyToAll,
}: {
  values: number[];
  labels: string[];
  probability?: boolean;
  onEdit: (i: number, n: number) => void;
  applyToAll?: (value: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const i = Math.min(index, values.length - 1);
  const factor = probability ? 100 : 1;
  const max = probability ? 100 : Math.max(10, Math.ceil(values[i] * factor));
  const measure = probability ? 'Emigration probability' : 'Mean immigrants';
  const unit = probability ? '% of post-fishing survivors/year' : 'fish/focal unit/year';
  const peak = Math.max(...values);
  return (
    <div className="exchange-class">
      <ul className="exchange-bars" aria-label={measure + ' by fish class'}>
        {values.map((value, k) => (
          <li key={k}>
            <button
              type="button"
              aria-pressed={i === k}
              onClick={() => setIndex(k)}
              title={labels[k] + ' · ' + fmt(value * factor) + ' ' + unit}
            >
              <span>{labels[k]}</span>
              <i aria-hidden="true">
                <b style={{ width: (peak ? (100 * value) / peak : 0) + '%' }} />
              </i>
              <strong>
                {fmt(value * factor)}
                {probability ? '%' : ''}
              </strong>
            </button>
          </li>
        ))}
      </ul>
      <label>
        {probability ? 'Departing fish class' : 'Arriving fish class'}
        <select value={i} onChange={(e) => setIndex(Number(e.target.value))}>
          {labels.map((label, k) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        {measure} · {unit}
        <output>
          {fmt(values[i] * factor)} {probability ? '%' : 'fish/year'}
        </output>
        <input
          type="range"
          aria-label={measure + ' for selected class'}
          min={0}
          max={max}
          step={probability ? 0.1 : 0.05}
          value={values[i] * factor}
          aria-valuetext={fmt(values[i] * factor) + ' ' + unit}
          onChange={(e) => onEdit(i, e.currentTarget.valueAsNumber / factor)}
        />
      </label>
      {applyToAll && (
        <button className="text-button" onClick={() => applyToAll(values[i])}>
          Use {fmt(values[i] * 100)}% for all departure classes
        </button>
      )}
    </div>
  );
}

export default function BoundaryControls({ scenario: s, onChange, onBoundary, showInputs }: Props) {
  const open = s.population.boundary === 'open';
  const byAge = s.model.structure === 'age';
  const arrivals = meanArrivals(s),
    total = sum(arrivals);
  function editRate(kind: 'arrivals' | 'emigration', i: number, value: number) {
    const next = structuredClone(s);
    const vector = kind === 'emigration' ? next.biology.emigration : meanArrivals(next);
    vector[i] = value;
    onChange(next);
  }
  function scaleArrivals(value: number) {
    if (total <= 0) return;
    const next = structuredClone(s);
    const vector = meanArrivals(next);
    for (let i = 0; i < vector.length; i++) vector[i] = (arrivals[i] / total) * value;
    onChange(next);
  }
  return (
    <section className="boundary-controls" aria-labelledby="boundary-controls-title">
      <div className="boundary-heading">
        <div>
          <h2 id="boundary-controls-title">Resident movement</h2>
          <p>
            Both fishing scenarios follow the same {fmt(s.population.habitatKm)} km of resident habitat.
            {s.reaches && ' All named reaches must share spawning access. Model barrier-separated breeding populations in separate runs.'}
          </p>
        </div>
        <label>
          Focal-unit boundary
          <select
            aria-label="Resident movement boundary"
            value={s.population.boundary}
            onChange={(e) => onBoundary(e.target.value as 'open' | 'closed')}
          >
            <option value="open">Open to resident movement</option>
            <option value="closed">Closed to resident movement</option>
          </select>
        </label>
      </div>
      {open ? (
        <>
          <p>
            Residents can enter from adjoining habitat or leave alive. A reach with zero fish in one autumn
            can be occupied again in a later autumn.
          </p>
          {s.reaches ? (
            <p>
              Named reaches have separate external arrivals and movements during both fishing windows.{' '}
              <button className="text-button" onClick={showInputs}>
                Edit the reach schedule in All inputs
              </button>
            </p>
          ) : (
            <><details className="exchange-assumptions">
              <summary>Adjust immigration and emigration</summary>
              <div className="exchange-grid">
                <section>
                  <h3>Resident immigrants</h3>
                  {s.arrivalHistory ? (
                    <p>
                      {range(s.arrivalHistory.map(sum))} fish per whole unit per year from a supplied count
                      history.{' '}
                      <button className="text-button" onClick={showInputs}>
                        Open detailed inputs
                      </button>
                    </p>
                  ) : (
                    <>
                      <label>
                        Mean annual arrivals · whole focal unit <output>{fmt(total)} fish/year</output>
                        <input
                          type="range"
                          aria-label="Annual mean resident immigrants"
                          min={0}
                          max={Math.max(20, Math.ceil(total))}
                          step={0.1}
                          value={total}
                          disabled={!total}
                          aria-valuetext={fmt(total) + ' resident immigrants per focal unit per year'}
                          onChange={(e) => scaleArrivals(e.currentTarget.valueAsNumber)}
                        />
                      </label>
                      <p>
                        {total
                          ? 'Moving the total slider keeps the current share in each class. Each year the actual count varies around this mean.'
                          : 'All arrival means are zero. Set a class below to add immigrants.'}
                      </p>
                      <ClassRates
                        values={arrivals}
                        labels={stageLabels(s, byAge)}
                        onEdit={(i, n) => editRate('arrivals', i, n)}
                      />
                    </>
                  )}
                </section>
                <section>
                  <h3>Live emigrants</h3>
                  <ClassRates
                    values={s.biology.emigration}
                    labels={stageLabels(s, false)}
                    probability
                    onEdit={(i, n) => editRate('emigration', i, n)}
                    applyToAll={(value) => {
                      const next = structuredClone(s);
                      next.biology.emigration.fill(value);
                      onChange(next);
                    }}
                  />
                  <p>
                    The probability applies once each year to older residents alive after the summer fishery,
                    before growth or age advancement. At Hinkle Creek, 37 fish left their watershed during the
                    study. Their length distribution did not differ detectably from that of the 1,688 fish
                    remaining. Only fish at least 100 mm fork length were tagged. Try equal rates across sizes
                    alongside a size gradient.
                    <Cite n={15} />
                  </p>
                </section>
              </div>
              <p>
                Immigrant composition is a scenario assumption. The length model accepts fork length and sex.
                The age model accepts age and sex and assigns length from the supplied age-specific distribution.
                Redband trout sampled in the Kootenai main stem left natal habitat at inferred ages 0–3 and lengths
                of 12–430 mm. Those fish survived to capture. Their sizes illustrate which classes can move.
                <Cite n={17} /> Summer trapping in Chamberlain Creek also found repeated movements in both
                directions. Each resident entering the model counts once at autumn entry.<Cite n={16} />{' '}
                <a href={docLink('evidence') + '#resident-movement-at-a-focal-reach'}>
                  Movement evidence and open questions
                </a>
              </p>
            </details>
            <details className="exchange-assumptions">
              <summary>Fishing and disturbance in the habitat supplying immigrants</summary>
              <p>The arrival counts above describe the potential outside supply before either rule.
                The source can send fish when the focal reach is empty. Set the share delivered under
                each policy using evidence or an explicit scenario assumption.</p>
              <div className="exchange-grid">
                {s.policies.map((p, arm) => {
                  const supplied = p.sourceArrivalFraction;
                  const update = (fraction?: number) => {
                    const next = structuredClone(s);
                    if (fraction === undefined) delete next.policies[arm].sourceArrivalFraction;
                    else next.policies[arm].sourceArrivalFraction = fraction;
                    onChange(next);
                  };
                  return <section key={arm}><h3>{p.name}</h3>
                    <label>Waters covered by the fishing rule
                      <select aria-label={p.name + ' fishing rule footprint'} value={supplied === undefined ? 'focal' : 'source'}
                        onChange={e => update(e.currentTarget.value === 'focal' ? undefined : 1)}>
                        <option value="focal">Focal waters only · shared outside supply</option>
                        <option value="source">Focal waters and the source of immigrants</option>
                      </select>
                    </label>
                    {supplied !== undefined && <label>Share of potential arrivals supplied under this rule
                      <output>{fmt(100 * supplied)}% per class per year</output>
                      <input type="range" min={0} max={100} step={1} value={100 * supplied}
                        aria-label={p.name + ' share of potential immigrants'} aria-valuetext={fmt(100 * supplied) + '%'}
                        onChange={e => update(e.currentTarget.valueAsNumber / 100)} />
                    </label>}
                  </section>;
                })}
              </div>
              <label>Where does an autumn disturbance act?
                <select aria-label="Autumn disturbance footprint" value={s.population.sourceSharesPulse ? 'source' : 'focal'}
                  onChange={e => {
                    const next = structuredClone(s);
                    next.population.sourceSharesPulse = e.currentTarget.value === 'source';
                    onChange(next);
                  }}>
                  <option value="focal">Focal residents, then outside fish enter</option>
                  <option value="source">Focal residents and the source before immigration</option>
                </select>
              </label>
              <p>With a shared disturbance, the same year's event and class survival probabilities also apply to prospective entrants.
                To compare improved delivery, set a pool large enough for both rules and reduce the fraction under the more restrictive source conditions. Only arrivals reaching the focal unit count as immigrants. The matched unfished comparison uses the reference policy's outside supply.</p>
            </details></>
          )}
        </>
      ) : (
        <p>
          Outside arrivals and departures are zero. Use closure for an isolated population or for a whole
          tributary whose outer boundary is effectively closed over the projection.
        </p>
      )}
      <a className="boundary-future" href={docLink('deferred')}>
        Planned work on connected reaches and donor populations
      </a>
    </section>
  );
}
