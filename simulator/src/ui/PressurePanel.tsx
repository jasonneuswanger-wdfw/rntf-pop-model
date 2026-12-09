import { useState } from 'react';
import { accessAllocation, defaultAccess } from '../fishing';
import { fishingSchedule } from '../seasons';
import type { Scenario } from '../types';
import { Cite } from './ManagementInputs';
import './pressure-panel.css';

type Props = { scenario: Scenario; onChange: (s: Scenario) => void };
const fmt = (v: number) => v.toLocaleString(undefined, { maximumSignificantDigits: 4 });
const pct = (v: number) => fmt(100 * v) + '%';

function FractionSlider({
  label,
  value,
  onChange,
  interior = false,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  interior?: boolean;
}) {
  return (
    <label className="pressure-slider">
      <span>{label}</span>
      <strong>{pct(value)}</strong>
      <input
        type="range"
        min={interior ? Math.min(0.01, value) : 0}
        max={interior ? Math.max(0.99, value) : 1}
        step="0.01"
        value={value}
        aria-label={label}
        aria-valuetext={pct(value)}
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
      />
    </label>
  );
}

function AllocationCurve({ fraction, shares }: { fraction: number; shares: number[] }) {
  const x = (u: number) => 47 + 285 * u,
    y = (u: number) => 138 - 117 * u;
  const describe = (v: number) => 'M47 138 L' + x(fraction) + ' ' + y(v) + ' L332 21';
  return (
    <figure className="pressure-figure">
      <figcaption>Share of fishing hours (%)</figcaption>
      <svg
        viewBox="0 0 354 161"
        role="img"
        aria-label={
          'Cumulative effort. The busiest ' +
          pct(fraction) +
          ' of fished water receives ' +
          pct(shares[0]) +
          ' under the current policy and ' +
          pct(shares[1]) +
          ' under the alternative.'
        }
      >
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <g key={v}>
            <path className="grid" d={'M47 ' + y(v) + ' H332'} />
            <text x="39" y={y(v) + 3} textAnchor="end">
              {100 * v}
            </text>
            <text x={x(v)} y="156" textAnchor="middle">
              {100 * v}
            </text>
          </g>
        ))}
        <path d="M47 21 V138 H332" className="axis" />
        <path d="M47 138 L332 21" className="uniform-line" />
        {shares.map((v, i) => (
          <g key={i}>
            <path d={describe(v)} className={'scenario-line arm-' + i} />
            <circle cx={x(fraction)} cy={y(v)} r={i ? 3.3 : 5} fill={i ? '#a95232' : '#175848'} />
          </g>
        ))}
      </svg>
      <span>Share of each gear’s fished length, busiest water first (%)</span>
      <div className="allocation-legend">
        <b>Current</b>
        <b>Alternative</b>
        <b>Uniform</b>
      </div>
    </figure>
  );
}

export function PressurePanel({ scenario: s, onChange }: Props) {
  const [yearIndex, setYear] = useState(0);
  const [bankIndex, setBank] = useState(0);
  const year = Math.min(yearIndex, s.run.years - 1);
  const bank = s.outerBank[Math.min(bankIndex, s.outerBank.length - 1)];
  const access = s.model.access ?? defaultAccess;
  const allocations = s.policies.map((p) => accessAllocation(access.highUseFraction, p.concentration ?? 0));
  const setAccess = (key: keyof typeof access, value: number) =>
    onChange({ ...s, model: { ...s.model, access: { ...access, [key]: value } } });
  const setConcentration = (arm: number, value: number) => {
    const next = structuredClone(s);
    next.policies[arm].concentration = value;
    onChange(next);
  };
  const pop = s.population;
  return (
    <section id="pressure" className="pressure-panel" aria-labelledby="pressure-heading">
      <h2 id="pressure-heading">Where anglers fish</h2>
      <p>
        Each gear supplies one total of would-be angler-hours for its fished length in each annual window. One
        angler fishing for two hours contributes two angler-hours. The opening calendar and advice determine
        how many are actually fished.
      </p>
      <div className="allocation-layout">
        <div className="allocation-controls">
          <FractionSlider
            label="Higher-use share of each gear’s fished length"
            value={access.highUseFraction}
            interior
            onChange={(v) => setAccess('highUseFraction', v)}
          />
          <p>
            The same share of initial fish, recruits and immigrants starts in higher-use water. That assumes
            equal fish density at entry.
          </p>
          {s.policies.map((p, arm) => (
            <div key={arm} className={'policy-concentration arm-' + arm}>
              <FractionSlider
                label={(arm ? 'Alternative' : 'Reference') + ' policy concentration'}
                value={p.concentration ?? 0}
                onChange={(v) => setConcentration(arm, v)}
              />
              <p>
                {p.name} · {pct(allocations[arm].highHoursShare)} of its hours in{' '}
                {pct(access.highUseFraction)} of its fished water.
              </p>
            </div>
          ))}
          <p>
            At 0%, fishing hours follow length uniformly. At 100%, all fishing takes place in the higher-use
            water. Both settings conserve total hours.
          </p>
          <FractionSlider
            label="Annual fidelity to fishing-access class"
            value={access.fidelity}
            onChange={(v) => setAccess('fidelity', v)}
          />
          <p>
            Residents keep their exposure class through spawning and summer. At the annual boundary{' '}
            {pct(access.fidelity)} retain it by assumption. The remainder draw a class again.
          </p>
        </div>
        <AllocationCurve
          fraction={access.highUseFraction}
          shares={allocations.map((a) => a.highHoursShare)}
        />
      </div>
      <h3>Hours over the fishing footprint</h3>
      <div className="pressure-schedule-controls">
        <label>
          Projection year{' '}
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {Array.from({ length: s.run.years }, (_, t) => (
              <option key={t} value={t}>
                {t + 1}
                {pop.season
                  ? ' · ' + (pop.season.initialAutumnYear + t) + '–' + (pop.season.initialAutumnYear + t + 1)
                  : ''}
              </option>
            ))}
          </select>
        </label>
        <label>
          Effort assumptions{' '}
          <select value={s.outerBank.indexOf(bank)} onChange={(e) => setBank(Number(e.target.value))}>
            {s.outerBank.map((d, i) => (
              <option key={i} value={i}>
                {d.label} · {fmt(d.effortMultiplier)}× hours
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="pressure-caption">
        The {fmt(pop.habitatKm)} km resident population supplies the fish. Each row divides hours once by that
        gear’s fished kilometres. Gear footprints can overlap.
      </p>
      <div className="pressure-arms">
        {s.policies.map((policy, arm) => {
          const scheduled = fishingSchedule(s, policy, year).policy;
          return (
            <section key={arm} className={'pressure-arm arm-' + arm}>
              <h4>
                {policy.name} <small>{arm ? 'Alternative scenario' : 'Reference scenario'}</small>
              </h4>
              {scheduled.windows.map((gears, w) => (
                <div className="pressure-window" key={w}>
                  <h5>
                    {w ? 'After' : 'Before'} spawning ·{' '}
                    {w
                      ? pop.spawningDate + ' → ' + pop.censusDate
                      : pop.censusDate + ' → ' + pop.spawningDate}{' '}
                    <small>(month–day)</small>
                  </h5>
                  {gears.length === 0 && <p>No gear scheduled in this window.</p>}
                  {gears.map((g, i) => {
                    const declared = policy.windows[w][i];
                    const would = declared.annualHours?.[year] ?? declared.hours;
                    const total = g.hours * bank.effortMultiplier;
                    const high = total * allocations[arm].highHoursShare;
                    const highKm = g.fishedKm * access.highUseFraction;
                    const rows = [
                      ['Higher use', highKm, high],
                      ['Lower use', g.fishedKm * (1 - access.highUseFraction), total - high],
                    ] as const;
                    return (
                      <div key={i} className="pressure-gear">
                        <strong>
                          {g.name}
                          {s.reaches && g.reach !== undefined ? ' · ' + s.reaches.names[g.reach] : ''}
                        </strong>
                        <p>
                          {fmt(would)} would-be angler-hours before the effort multiplier ·{' '}
                          <b>{fmt(total)} realized angler-hours</b> over {fmt(g.fishedKm)} fished km
                        </p>
                        <table>
                          <caption className="sr-only">
                            Allocation by use class for this gear and window
                          </caption>
                          <thead>
                            <tr>
                              <th>Water</th>
                              <th>Fished km</th>
                              <th>Angler-hours</th>
                              <th>Angler-hours/km</th>
                            </tr>
                          </thead>
                          <tbody>
                            {rows.map(([name, km, hours]) => (
                              <tr key={name}>
                                <th scope="row">{name}</th>
                                <td>{fmt(km)}</td>
                                <td>{fmt(hours)}</td>
                                <td>{km > 0 ? fmt(hours / km) : 'Undefined'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  })}
                </div>
              ))}
            </section>
          );
        })}
      </div>
      <p className="pressure-caveat">
        A low-use canyon can shelter fish across years when fidelity is high. Fish from both access classes
        share one breeding population. Identifying a demographic source or sink requires local production,
        deaths and net movement. The Peace River survey assigned 37%, 20% and 43% of yearly hours to three
        sections, with the fished lengths unresolved. Tagged Oregon cutthroat showed both short and long
        movements. Neither study estimates the annual fidelity of fish to fishing pressure.
        <Cite n={11} />
        <Cite n={12} />
      </p>
    </section>
  );
}
