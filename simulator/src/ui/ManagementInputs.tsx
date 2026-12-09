import { useState, type ReactNode } from 'react';
import {
  applyManagementPreset,
  calendarWindows,
  daypartHours,
  selectiveGearOnly,
  warmRecoveryRisk,
  policyOpening,
  standardOpening,
  thermalReleaseRisk,
} from '../seasons';
import type { Policy, Scenario } from '../types';
import { docLink } from '../docs';
import './management.css';

type Props = { scenario: Scenario; onChange: (s: Scenario) => void };
const sources = [
  [
    'Washington Administrative Code 220-310-080 · Statewide freshwater seasons',
    'https://app.leg.wa.gov/WAC/default.aspx?cite=220-310-080',
  ],
  [
    'Washington Administrative Code 220-300-160(27) · Selective gear rules',
    'https://app.leg.wa.gov/WAC/default.aspx?cite=220-300-160',
  ],
  [
    'Boyd and colleagues · Temperature and 72-hour release mortality in Montana rivers',
    'https://doi.org/10.1577/M09-107.1',
  ],
  [
    'Young and Hayes · Behavioral responses of trout to angling disturbance',
    'https://doi.org/10.1577/M03-177.1',
  ],
  [
    'Roberts and White · Wading on embryos in simulated trout redds',
    'https://doi.org/10.1577/1548-8675%281992%29012%3C0450%3AEOAWOS%3E2.3.CO%3B2',
  ],
  ['Dieterman and colleagues · Counts of anglers by time of day', 'https://doi.org/10.3996/JFWM-24-027'],
  [
    'Vore · Rattlesnake Creek cutthroat abundance, Table 7',
    'https://scholarworks.montana.edu/bitstreams/60a65cb8-1844-4c53-9049-67d80ccb43fe/download',
  ],
  [
    'Foster and colleagues · Coastal cutthroat after western Washington debris flows',
    'https://doi.org/10.1002/ece3.5919',
  ],
  [
    'Downs and colleagues · Female size and fecundity in headwater cutthroat',
    'https://www.fs.usda.gov/rm/pubs_exp_for/tenderfoot/exp_for_tenderfoot_1997_downs.pdf',
  ],
  ['RNTF literature synthesis · Site-specific measurements and remaining gaps', docLink('evidence')],
  [
    'Robichaud and colleagues · Peace River creel survey, seasonal angler-hours by section',
    'https://www.sitecproject.com/sites/default/files/Mon-2-Task-2c-Peace-River-Recreational-Angling-Creel-Survey-2023-Annual-Report.pdf',
  ],
  [
    'Gresswell and Hendricks · Movement of resident coastal cutthroat trout in Oregon',
    'https://doi.org/10.1577/T05-196.1',
  ],
  [
    'Matte, Fraser and Grant · Field experiment on juvenile brook trout density and survival',
    'https://doi.org/10.1111/jfb.15748',
  ],
  [
    'Sweka and Wagner · Density dependence in Pennsylvania brook trout recruitment',
    'https://doi.org/10.1002/tafs.10347',
  ],
  ['Berger and Gresswell · Coastal cutthroat movements within and out of Hinkle Creek', 'https://doi.org/10.1139/F09-029'],
  ['Schmetterling and Adams · Summer movements in Chamberlain Creek', 'https://doi.org/10.1577/M03-025.1'],
  ['Ghere and colleagues · Natal movement of Kootenai redband trout', 'https://pubs.usgs.gov/publication/70273972'],
];
export function Cite({ n }: { n: number }) {
  return (
    <sup>
      <a href={'#reference-' + n} aria-label={'Reference ' + n}>
        {n}
      </a>
    </sup>
  );
}
export function ParameterReferences() {
  return (
    <section className="param-refs" id="parameter-references">
      <h2>References for model inputs</h2>
      <p>
        <a href={docLink('evidence') + '#which-references-have-been-assessed'}>
          Which studies have been evaluated for this model?
        </a>
      </p>
      <ol>
        {sources.map(([name, url], i) => (
          <li key={url} id={'reference-' + (i + 1)}>
            <a href={url} target="_blank" rel="noreferrer">
              {name}
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
const explanations: Record<string, string> = {
  'Thermal change in log odds':
    'A one-degree Celsius increase multiplies the odds of a release death by exp(slope). At zero, capture temperature does not change this probability.',
  'Reference death probability per release':
    'Probability that release causes the death of this gear and size-sex class at the stated reference temperature.',
  'Affected afternoon hours following advice':
    'Fraction of would-be afternoon hours that anglers move or cancel after water reaches the advisory temperature.',
  'Displaced hours moved to morning':
    'Fraction of avoided afternoon hours that anglers fish in the same reach that morning. Remaining displaced hours are forgone.',
  'Egg-to-autumn survival at low density':
    'Probability a fertilized egg enters the first autumn population when density dependence is negligible.',
};
function Slider({
  label,
  value,
  change,
  min = 0,
  max = 1,
  step = 0.01,
  unit = '%',
  factor = 100,
}: {
  label: string;
  value: number;
  change: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  factor?: number;
}) {
  return (
    <div className="parameter-slider" title={explanations[label]}>
      <label>
        <span>{label}</span>
        <strong>
          {Number((value * factor).toFixed(3))} {unit}
        </strong>
        <input
          aria-label={label + ' slider'}
          aria-description={explanations[label]}
          aria-valuetext={Number((value * factor).toFixed(3)) + ' ' + unit}
          type="range"
          min={min}
          max={Math.max(max, value)}
          step={step}
          value={value}
          onChange={(e) => change(e.currentTarget.valueAsNumber)}
        />
      </label>
      <label className="exact">
        <span className="sr-only">
          Exact {label} ({unit})
        </span>
        <input
          type="number"
          aria-label={label + ' exact value in ' + unit}
          value={Number((value * factor).toFixed(5))}
          step={Number((step * factor).toPrecision(8))}
          min={min * factor}
          max={max * factor}
          onChange={(e) => {
            const v = e.currentTarget.valueAsNumber / factor;
            if (Number.isFinite(v) && v >= min && v <= max) change(v);
          }}
        />
      </label>
    </div>
  );
}
const kinds = [
  ['closed', 'Closed to fishing'],
  ['selective-gear', 'Washington selective gear'],
  ['standard-wa-season', 'Catch and release · standard WA season'],
  ['year-round', 'Catch and release · year-round'],
] as const;
function WindowPolicyControls({scenario: s, onChange}: Props) {
  function edit(arm: number, change: (policy: Policy) => void) {
    const next = structuredClone(s);
    change(next.policies[arm]);
    onChange(next);
  }
  return <>{s.policies.map((p, arm) => {
    const closed = policyOpening(undefined, p) === 'closed';
    return <fieldset key={arm} className="parameter-card">
      <legend>{p.name} · {arm ? 'alternative' : 'reference'}</legend>
      <label><input type="checkbox" checked={closed} onChange={e => edit(arm, rule => {
        if (e.target.checked) rule.opening = 'closed';
        else {
          delete rule.opening;
          if (rule.kind === 'closed') { delete rule.kind; rule.name = 'Supplied fishing windows'; }
        }
      })} /> Closed to fishing</label>
      <label><input type="checkbox" checked={p.releaseOnly ?? false}
        onChange={e => edit(arm, rule => { rule.releaseOnly = e.target.checked; })} /> Release every landed fish</label>
      <label><input type="checkbox" checked={selectiveGearOnly(p)}
        onChange={e => edit(arm, rule => { rule.selectiveOnly = e.target.checked; })} /> Washington selective gear only</label>
      {selectiveGearOnly(p) && !closed && p.windows.map((gears, w) => gears.map((g, i) =>
        <label key={w + '-' + i}>{g.name} · {w ? 'after' : 'before'} spawning
          <select aria-label={g.name + ' eligibility in window ' + (w + 1)}
            value={g.selectiveCompliant === undefined ? '' : String(g.selectiveCompliant)}
            onChange={e => edit(arm, rule => {
              const gear = rule.windows[w][i];
              if (e.target.value === '') delete gear.selectiveCompliant;
              else gear.selectiveCompliant = e.target.value === 'true';
            })}>
            <option value="">Choose gear eligibility</option><option value="true">Meets selective gear rules</option>
            <option value="false">Excluded under selective gear rules</option>
          </select>
        </label>))}
    </fieldset>;
  })}<p>These rules apply to both supplied fishing windows in each projection year.</p></>;
}
export function PolicyQuickControls({ scenario: s, onChange }: Props) {
  const edit = (fn: (n: Scenario) => void) => {
    const n = structuredClone(s);
    fn(n);
    onChange(n);
  };
  return (
    <div className="policy-pickers">
      <h3>Fishing policies</h3>
      {s.population.season ? (
        s.policies.map((p, i) => (
          <label key={i}>
            <span className={'policy-indicator arm-' + i}>
              {i ? 'Alternative policy' : 'Reference policy'}
            </span>
            <select
              aria-label={i ? 'Alternative policy preset' : 'Reference policy preset'}
              value={p.kind ?? ''}
              onChange={(e) =>
                edit((n) => {
                  n.policies[i] = applyManagementPreset(
                    n.policies[i],
                    e.target.value as NonNullable<Policy['kind']>,
                  );
                })
              }
            >
              <option value="" disabled>
                Custom settings
              </option>
              {kinds.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        ))
      ) : (
        <WindowPolicyControls scenario={s} onChange={onChange} />
      )}
      <Slider
        label="Projection horizon"
        min={1}
        max={100}
        step={1}
        unit="years"
        factor={1}
        value={s.run.years}
        change={(years) =>
          edit((n) => {
            n.run.years = years;
          })
        }
      />
    </div>
  );
}
function Figure({ title, children, caption }: { title: string; children: ReactNode; caption: string }) {
  return (
    <figure className="input-figure">
      <figcaption>{title}</figcaption>
      {children}
      <small>{caption}</small>
    </figure>
  );
}
function Bars({ items, unit }: { items: { label: string; value: number }[]; unit: string }) {
  const max = Math.max(0, ...items.map((x) => x.value));
  return (
    <div className="mini-bars">
      {items.map((v, i) => (
        <div key={i}>
          <span>{v.label}</span>
          <span className="bar-rail">
            <i style={{ width: (max ? (v.value / max) * 100 : 0) + '%' }} />
          </span>
          <b>
            {Number(v.value.toFixed(2))}
            {unit}
          </b>
        </div>
      ))}
    </div>
  );
}
function Curve({
  label,
  fn,
  maxX,
  minX = 0,
  xUnits,
  upper = 100,
}: {
  label: string;
  fn: (v: number) => number;
  maxX: number;
  minX?: number;
  xUnits: string;
  upper?: number;
}) {
  const vertices = Array.from({ length: 51 }, (_, i) => {
    const x = minX + ((maxX - minX) * i) / 50;
    return 32 + (204 * i) / 50 + ',' + (76 - (65 * fn(x)) / upper);
  }).join(' ');
  return (
    <svg viewBox="0 0 255 102" role="img" aria-label={label}>
      <title>{label}</title>
      <path d="M32 10V76H236" fill="none" stroke="#8b9b91" />
      <text x="0" y="15">
        {Number(upper.toFixed(1))}%
      </text>
      <text x="7" y="78">
        0%
      </text>
      <polyline points={vertices} fill="none" stroke="#226653" strokeWidth="3" />
      <text x="31" y="96">
        {minX}
        {xUnits}
      </text>
      <text x="236" y="96" textAnchor="end">
        {maxX}
        {xUnits}
      </text>
    </svg>
  );
}

function CalendarStrip({ s, p }: { s: Scenario; p: Policy }) {
  const season = s.population.season!;
  const year = season.initialAutumnYear + (s.population.spawningDate <= s.population.censusDate ? 1 : 0);
  const opening = policyOpening(season, p),
    begin = standardOpening(year);
  const within = (md: string, lo: string, hi: string) =>
    lo <= hi ? md >= lo && md <= hi : md >= lo || md <= hi;
  const months = Array.from({ length: 12 }, (_, i) =>
    Array.from(
      { length: new Date(Date.UTC(year, i + 1, 0)).getUTCDate() },
      (_, n) => String(i + 1).padStart(2, '0') + '-' + String(n + 1).padStart(2, '0'),
    ),
  );
  const rows = [
    {
      name: 'Fishing',
      color: '#236752',
      active: (md: string) =>
        opening === 'year-round' || (opening === 'standard-wa-season' && within(md, begin, '10-31')),
    },
    {
      name: 'Spawning',
      color: '#b66a40',
      active: (md: string) => within(md, season.spawningStart, season.spawningEnd),
    },
    {
      name: 'Warm period',
      color: '#bd9c42',
      active: (md: string) => within(md, season.warmStart, season.warmEnd),
    },
  ];
  const windows = calendarWindows(s, p, 0);
  return (
    <Figure
      title={year + ' season calendar'}
      caption={
        'First projection interval · ' +
        windows[0].spawnOpenDays +
        ' open fishing days overlapping spawning. Each strip spans January–December of the spawning year.'
      }
    >
      <div className="season-strips">
        {rows.map((row) => (
          <div key={row.name}>
            <span>{row.name}</span>
            <div className="months">
              {months.map((days, i) => (
                <span
                  key={i}
                  title={
                    days[0].slice(0, 2) +
                    ': ' +
                    days.filter(row.active).length +
                    ' of ' +
                    days.length +
                    ' days'
                  }
                  style={{
                    background:
                      'linear-gradient(to right, ' +
                      row.color +
                      ' ' +
                      (days.filter(row.active).length / days.length) * 100 +
                      '%, #e4e7df 0)',
                  }}
                />
              ))}
            </div>
          </div>
        ))}
        <small>
          Jan <span>Jun</span> Dec
        </small>
      </div>
    </Figure>
  );
}
export function ManagementInputs({ scenario: s, onChange }: Props) {
  const [arm, setArm] = useState<0 | 1>(1);
  const p = s.policies[arm],
    season = s.population.season;
  const edit = (fn: (n: Scenario) => void) => {
    const n = structuredClone(s);
    fn(n);
    onChange(n);
  };
  const policyEdit = (fn: (q: Policy) => void) =>
    edit((n) => {
      fn(n.policies[arm]);
      delete n.policies[arm].kind;
      n.policies[arm].name = arm ? 'Custom alternative' : 'Custom reference';
    });
  if (!season)
    return (
      <section className="management-inputs" aria-label="Legacy fishing policy controls">
        <div className="policy-pickers">
          <h3>Fishing policies</h3>
          <WindowPolicyControls scenario={s} onChange={onChange} />
        </div>
      </section>
    );
  const gear = p.windows.flat()[0],
    base = gear?.releaseMortality[s.run.largeBand * 2] ?? 0;
  const temps = season.dayparts,
    advice = p.advisory ?? { thresholdC: 20, adherence: 0, shiftToMorning: 0 };
  const slope = season.releaseTemperatureSlope ?? 0,
    ref = season.releaseTemperatureReferenceC ?? 15;
  const refLabel = 'first gear, female in the catchable size class';
  const setSeason = (
    key:
      | 'releaseTemperatureSlope'
      | 'releaseTemperatureReferenceC'
      | 'coolTemperatureC'
      | 'recoveryTemperatureC'
      | 'recoveryTemperatureSlope'
      | 'spawningExposureRate'
      | 'depositionLossPerExposure',
    value: number,
  ) =>
    edit((n) => {
      n.population.season![key] = value;
    });
  const weights = new Map<number, number>();
  for (const draw of s.outerBank)
    weights.set(draw.effortMultiplier, (weights.get(draw.effortMultiplier) ?? 0) + draw.weight);
  const initial = s.population.initial;
  const bandItems = s.population.lengthEdges.map((lo, i) => ({
    label:
      lo +
      (s.population.lengthEdges[i + 1] !== undefined ? '–<' + s.population.lengthEdges[i + 1] : '+') +
      ' mm',
    value: initial[i * 2] + initial[i * 2 + 1],
  }));
  const loss = season.depositionLossPerExposure ?? 0;
  const firstWindows = calendarWindows(s, p, 0);
  const warmWindow = firstWindows[1].warmOpenDays > 0 ? 1 : 0;
  const window = firstWindows[warmWindow];
  const warmGear = p.windows[warmWindow].find(g => !selectiveGearOnly(p) || g.selectiveCompliant);
  const dayHours = warmGear && window.warmOpenDays > 0
    ? (warmGear.annualHours?.[0] ?? warmGear.hours) / window.days : 0;
  const [morning, afternoon] = daypartHours(dayHours, [temps[0].temperatureC, temps[1].temperatureC], p);
  const [morningRate, afternoonRate] = warmGear?.daypartCatchability ?? [1, 1];
  const weightedMorning = morning * morningRate, weightedAfternoon = afternoon * afternoonRate;
  const hasEncounters = warmGear && warmGear.catchability > 0 && weightedMorning + weightedAfternoon > 0;
  const morningRisk = thermalReleaseRisk(base, temps[0].temperatureC, ref, slope);
  const pressureRows = ([0, 1] as const).flatMap((w) =>
    p.windows[w].map((g, j) => {
      const hours = g.annualHours?.[0] ?? g.hours;
      const days = firstWindows[w].days;
      const openDays = firstWindows[w].openDays;
      const density = g.fishedKm > 0 ? hours / g.fishedKm : null;
      const reachName =
        s.reaches && g.reach !== undefined ? s.reaches.names[g.reach] : 'the modeled fishing footprint';
      return { w, j, g, hours, days, openDays, density, reachName };
    }),
  );
  return (
    <section className="management-inputs" aria-label="Graphical model inputs">
      <div className="arm-switch" role="group" aria-label="Policy to edit">
        {s.policies.map((q, i) => (
          <button key={i} type="button" aria-pressed={i === arm} onClick={() => setArm(i as 0 | 1)}>
            {i ? 'Alternative' : 'Reference'} · {q.name}
          </button>
        ))}
      </div>
      <div className="parameter-grid">
        <section className="parameter-card">
          <h3>Fishing season and gear</h3>
          <CalendarStrip s={s} p={p} />
          <label>
            Open season
            <select
              value={policyOpening(season, p)}
              onChange={(e) =>
                policyEdit((q) => {
                  q.opening = e.target.value as Policy['opening'];
                })
              }
            >
              <option value="closed">Closed to fishing</option>
              <option value="standard-wa-season">Standard Washington stream season</option>
              <option value="year-round">Year-round</option>
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={p.releaseOnly ?? false}
              onChange={(e) =>
                policyEdit((q) => {
                  q.releaseOnly = e.target.checked;
                })
              }
            />
            Release every landed fish
          </label>
          <label>
            <input
              type="checkbox"
              checked={p.selectiveOnly ?? false}
              onChange={(e) =>
                policyEdit((q) => {
                  q.selectiveOnly = e.target.checked;
                })
              }
            />
            Washington selective gear only
          </label>
          <p>
            The general stream season runs from the Saturday before Memorial Day through October 31. Check
            local exceptions. Selective gear requires artificial flies or lures, single-point barbless hooks,
            at most three hooks, no bait and a knotless landing net if used. Ineligible gear hours are
            removed. Eligible effort and retention remain separate inputs.
            <Cite n={1} />
            <Cite n={2} />
          </p>
        </section>
        <section className="parameter-card">
          <h3>Warm afternoons and release deaths</h3>
          <Figure
            title="Death probability per release"
            caption={
              'Water temperature at capture · ' + refLabel + '. The curve uses the scenario coefficients.'
            }
          >
            <Curve
              label="Probability a released trout dies versus water temperature"
              fn={(t) => 100 * thermalReleaseRisk(base, t, ref, slope)}
              minX={0}
              maxX={30}
              xUnits="°C"
              upper={Math.max(
                5,
                Math.ceil(
                  (Math.max(
                    thermalReleaseRisk(base, 0, ref, slope),
                    thermalReleaseRisk(base, 30, ref, slope),
                  ) *
                    100) /
                    5,
                ) * 5,
              )}
            />
          </Figure>
          <Figure
            title="Warm morning capture and recovery"
            caption={"Deaths attributable to fishing per 100 releases · " + refLabel + ". Both bars describe the eventual risk per release."}
          >
            <Bars
              items={[
                {
                  label: 'Capture temperature only',
                  value: 100 * morningRisk,
                },
                {
                  label: 'Including recovery warming',
                  value: 100 * warmRecoveryRisk(
                    morningRisk,
                    temps[0].temperatureC,
                    season.recoveryTemperatureC ?? temps[0].temperatureC,
                    season.recoveryTemperatureSlope ?? 0,
                  ),
                },
              ]}
              unit="%"
            />
          </Figure>
          {gear && (
            <Slider
              label="Reference death probability per release"
              value={base}
              change={(v) =>
                edit((n) => {
                  const g = n.policies[arm].windows.flat()[0];
                  g.releaseMortality[n.run.largeBand * 2] = v;
                })
              }
            />
          )}
          <Slider
            label="Thermal change in log odds"
            value={slope}
            min={-0.5}
            max={1}
            factor={1}
            unit="per °C"
            step={0.01}
            change={(v) => setSeason('releaseTemperatureSlope', v)}
          />
          <Slider
            label="Reference water temperature"
            value={ref}
            min={0}
            max={32}
            factor={1}
            unit="°C"
            step={0.5}
            change={(v) => setSeason('releaseTemperatureReferenceC', v)}
          />
          <p>
            On the Gallatin, zero of 48 fly-caught rainbow trout died over 72 hours on days below a 20°C
            maximum. Four of 25 died on days reaching at least 23°C. All were angled. The study does not
            identify the excess risk attributable to release at a given capture temperature. A zero slope
            starts the comparison.
            <Cite n={3} />
          </p>
          <Figure title="Who fishes in the morning, and when are fish caught?"
            caption={warmGear
              ? warmGear.name + ' · one open warm day in the first ' + (warmWindow ? 'post-spawning' : 'pre-spawning') +
                ' window, at the reference effort multiplier and constant vulnerable density.'
              : 'The policy supplies no eligible gear in this window.'}>
            {morning + afternoon > 0 ? <>
              <Bars items={[
                { label: 'Morning share of angler-hours', value: 100 * morning / (morning + afternoon) },
                ...(hasEncounters ? [{label: 'Morning share of expected encounters',
                  value: 100 * weightedMorning / (weightedMorning + weightedAfternoon)}] : []),
              ]} unit="%" />
              <p>{morning.toFixed(2)} morning and {afternoon.toFixed(2)} afternoon angler-hours per open warm day.
                {!hasEncounters && ' This gear produces zero expected encounters.'}</p>
            </> : <p>No hours fished on warm dates in this window.</p>}
          </Figure>
        </section>
        <section className="parameter-card">
          <h3>Afternoon fishing advice</h3>
          <Slider
            label="Hours normally fished in afternoon"
            value={p.afternoonShare ?? 0.5}
            change={(v) =>
              policyEdit((q) => {
                q.afternoonShare = v;
              })
            }
          />
          {temps.map((t, i) => (
            <Slider
              key={i}
              label={'Warm-season ' + (i ? 'afternoon' : 'morning') + ' temperature'}
              value={t.temperatureC}
              min={0}
              max={32}
              factor={1}
              unit="°C"
              step={0.5}
              change={(v) =>
                edit((n) => {
                  n.population.season!.dayparts[i].temperatureC = v;
                })
              }
            />
          ))}
          <Slider
            label="Cool-season water temperature"
            value={season.coolTemperatureC}
            min={0}
            max={32}
            factor={1}
            unit="°C"
            step={0.5}
            change={(v) => setSeason('coolTemperatureC', v)}
          />
          <Slider label="Recovery water after a warm-morning release · both policies"
            value={season.recoveryTemperatureC ?? temps[0].temperatureC} min={0} max={38} factor={1}
            unit="°C" step={0.5} change={v => setSeason('recoveryTemperatureC', v)} />
          <Slider label="Additional log odds of death per degree of warming after morning capture"
            value={season.recoveryTemperatureSlope ?? 0} min={0} max={1} factor={1} unit="per °C"
            step={0.01} change={v => edit(n => {
              n.population.season!.recoveryTemperatureC ??= temps[0].temperatureC;
              n.population.season!.recoveryTemperatureSlope = v;
            })} />
          <p>Only morning releases during the warm dates receive this extra exposure. Zero slope gives
            the capture-temperature result. A recovery temperature at or below capture adds no heat.</p>
          <Slider
            label="Advise stopping at or above"
            value={advice.thresholdC}
            min={0}
            max={32}
            unit="°C"
            factor={1}
            step={0.5}
            change={(v) =>
              policyEdit((q) => {
                q.advisory = { ...advice, thresholdC: v };
              })
            }
          />
          <Slider
            label="Affected afternoon hours following advice"
            value={advice.adherence}
            change={(v) =>
              policyEdit((q) => {
                q.advisory = { ...advice, adherence: v };
              })
            }
          />
          <Slider
            label="Displaced hours moved to morning"
            value={advice.shiftToMorning}
            change={(v) =>
              policyEdit((q) => {
                q.advisory = { ...advice, shiftToMorning: v };
              })
            }
          />
          <p>
            Remaining displaced hours are forgone. One access camera recorded 284 morning and 637 afternoon
            observations. It measured visits under its sampling schedule, not compliance. The sliders explore
            behavior from no response to full adherence. Temperature, effort and transfer to the morning are
            explicit assumptions.
            <Cite n={6} />
            <Cite n={10} />
          </p>
        </section>
        <section className="parameter-card">
          <h3>Spawning disturbance and fecundity</h3>
          <Figure
            title="Seasonal egg deposition"
            caption="Percent of undisturbed eggs as the fraction of breeding females exposed rises. Equal undisturbed fecundity within each size class."
          >
            <Curve
              label="Eggs deposited as a percentage of undisturbed fecundity versus female exposure"
              fn={(pct) => 100 - loss * pct}
              maxX={100}
              xUnits="%"
            />
          </Figure>
          <Slider
            label="Seasonal egg loss per exposed female"
            value={loss}
            change={(v) => setSeason('depositionLossPerExposure', v)}
          />
          <Slider
            label="Disturbance rate per female"
            unit="per overlapping angler-hour"
            factor={1}
            value={season.spawningExposureRate ?? 0}
            max={1}
            step={0.005}
            change={(v) => setSeason('spawningExposureRate', v)}
          />
          <p>
            Only effort overlapping the breeding window enters this pathway. A female may resume laying after
            an interruption. The literature search found behavioral responses and injury to eggs already laid,
            but no full-season deposition contrast in matched resident females. Zero loss represents complete
            compensation. A positive loss is a hypothesis; adult survival uses its usual rule.
            <Cite n={4} />
            <Cite n={5} />
            <Cite n={10} />
          </p>
          <div className="date-row">
            {(['spawningStart', 'spawningEnd', 'warmStart', 'warmEnd'] as const).map((k, i) => (
              <label key={k}>
                {['Spawning starts', 'Spawning ends', 'Warm period starts', 'Warm period ends'][i]} (MM-DD)
                <input
                  value={season[k]}
                  onChange={(e) =>
                    edit((n) => {
                      n.population.season![k] = e.target.value;
                      if (k === 'spawningEnd') n.population.spawningDate = e.target.value;
                    })
                  }
                />
              </label>
            ))}
          </div>
        </section>

        <section className="parameter-card">
          <h3>Catchable size and reference</h3>
          <Figure
            title="Starting fish by fork length"
            caption="Named starting population, before applying a sampled starting-state override."
          >
            <Bars items={bandItems} unit=" fish" />
          </Figure>
          <label>
            Minimum catchable fork length
            <select
              value={s.run.largeBand}
              onChange={(e) =>
                edit((n) => {
                  n.run.largeBand = Number(e.target.value);
                })
              }
            >
              {s.population.lengthEdges.map((edge, i) => (
                <option key={edge} value={i}>
                  {edge} mm
                </option>
              ))}
            </select>
          </label>
          <label>
            Catchable abundance denominator
            <select
              value={s.run.catchableReference?.kind ?? 'none'}
              onChange={(e) =>
                edit((n) => {
                  if (e.target.value === 'capacity')
                    n.run.catchableReference = { kind: 'capacity', fishPerKm: 0, source: '' };
                  else if (e.target.value === 'unfished') n.run.catchableReference = { kind: 'unfished' };
                  else delete n.run.catchableReference;
                })
              }
            >
              <option value="unfished">Mean unfished density in the same year</option>
              <option value="capacity">Supplied habitat capacity</option>
              <option value="none">No reference</option>
            </select>
          </label>
          {s.run.catchableReference?.kind === 'capacity' && (
            <>
              <label>
                Catchable capacity (fish/km)
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={s.run.catchableReference.fishPerKm || ''}
                  placeholder="Positive density"
                  onChange={(e) =>
                    edit((n) => {
                      if (n.run.catchableReference?.kind === 'capacity')
                        n.run.catchableReference.fishPerKm = Number(e.target.value);
                    })
                  }
                />
              </label>
              <label>
                Source, reach, threshold and season
                <input
                  value={s.run.catchableReference.source}
                  onChange={(e) =>
                    edit((n) => {
                      if (n.run.catchableReference?.kind === 'capacity')
                        n.run.catchableReference.source = e.target.value;
                    })
                  }
                />
              </label>
            </>
          )}
          <p>
            Four estimates from two long-closed Montana reaches spanned 133–157 fish/km at 200 mm total
            length. This model uses fork length. Use a comparable surveyed capacity only when the population,
            length threshold and season match. The unfished option projects the same starting population with
            fishing removed.
            <Cite n={7} />
          </p>
        </section>
        <section className="parameter-card">
          <h3>Eggs and the next generation</h3>
          <Figure
            title="Expected fertilized eggs per spawning female"
            caption={
              s.age.fecundity && s.model.structure === 'age'
                ? 'Length-based reference. This age scenario uses its supplied age-specific fecundities instead.'
                : 'Undisturbed contribution by fork-length band, before environmental or population multipliers.'
            }
          >
            <Bars
              items={bandItems.map((band, i) => ({ label: band.label, value: s.biology.fecundity[i] }))}
              unit=" eggs"
            />
          </Figure>
          {(!s.age.fecundity || s.model.structure !== 'age') &&
            bandItems.map((band, i) => (
              <Slider
                key={band.label}
                label={'Eggs per spawning female · ' + band.label}
                value={s.biology.fecundity[i]}
                factor={1}
                unit="eggs"
                min={0}
                max={Math.max(1000, s.biology.fecundity[i])}
                step={1}
                change={(v) =>
                  edit((n) => {
                    n.biology.fecundity[i] = v;
                  })
                }
              />
            ))}
          <Slider
            label="Egg-to-autumn survival at low density"
            value={s.biology.eggSurvival}
            step={0.001}
            change={(v) =>
              edit((n) => {
                n.biology.eggSurvival = v;
              })
            }
          />
          <p>
            Montana headwater cutthroat provide measurements of fork length and eggs carried by females. Eggs
            carried, fertilized eggs deposited, and young surviving to autumn are different observations.
            Supply comparable size, spawning and cohort data to estimate those transitions. Larger egg counts
            can yield progressively fewer additional recruits as a stream fills.
            <Cite n={9} />
            <Cite n={10} />
          </p>
        </section>
        <section className="parameter-card">
          <h3>Fishing effort and its variation</h3>
          <Figure
            title={
              weights.size === 1
                ? 'Fixed effort multiplier · relative weight 100%'
                : 'Effort multiplier across persistent input draws (relative weight %)'
            }
            caption="Probability mass in the supplied joint population draws. The multiplier scales both policies."
          >
            <Bars
              items={Array.from(weights)
                .sort((a, b) => a[0] - b[0])
                .map(([v, wt]) => ({ label: v + ' × supplied hours', value: 100 * wt }))}
              unit="%"
            />
          </Figure>
          {p.windows.map((window, w) =>
            window.map((g, j) => (
              <div key={w + '-' + j}>
                {g.annualHours ? (
                  <p>{g.name} has an explicit year-by-year schedule in the detailed inputs.</p>
                ) : (
                  <Slider
                    label={
                      g.name +
                      ' · would-be hours each year ' +
                      (w ? 'after' : 'before') +
                      ' spawning over ' +
                      g.fishedKm +
                      ' fished km' +
                      (s.reaches && g.reach !== undefined ? ' in ' + s.reaches.names[g.reach] : '')
                    }
                    value={g.hours}
                    min={0}
                    max={Math.max(400, g.hours)}
                    factor={1}
                    step={1}
                    unit="angler-hours"
                    change={(v) =>
                      edit((n) => {
                        n.policies[arm].windows[w][j].hours = v;
                      })
                    }
                  />
                )}
                <div className="daypart-catchability">
                  <small>Warm-day landings per available fish per angler-hour, relative to this gear's cool-date rate.
                    One gives equal catchability. Fishing hours are recorded in actual angler-hours.</small>
                  {(['morning', 'afternoon'] as const).map((label, d) => (
                    <Slider key={label} label={g.name + ' · ' + label + ' warm-day catchability'} value={(g.daypartCatchability ?? [1, 1])[d]} min={0} max={Math.max(6, ...(g.daypartCatchability ?? [1, 1]))} factor={1} unit="× cool-date rate" step={0.05}
                      change={(v) => edit((n) => { const q = n.policies[arm].windows[w][j]; q.daypartCatchability = [...(q.daypartCatchability ?? [1, 1])] as [number, number]; q.daypartCatchability[d] = v; })} />
                  ))}
                </div>
                <label>
                  <input
                    type="checkbox"
                    checked={g.selectiveCompliant === true}
                    onChange={(e) =>
                      edit((n) => {
                        n.policies[arm].windows[w][j].selectiveCompliant = e.target.checked;
                      })
                    }
                  />
                  This {w ? 'post-spawn' : 'pre-spawn'} gear meets Washington selective gear rules
                </label>
              </div>
            )),
          )}
          <p>
            These are would-be hours if all dates were open. Each fishing window spreads its hours over its
            annual calendar days, then applies open dates and voluntary advice. Adjust hours directly when
            anglers would fish more often on remaining dates. Measured visits, hours fished and repeated
            landings have different denominators.
            <Cite n={1} />
            <Cite n={6} />
          </p>
        </section>
        <section className="parameter-card pressure-scope-card">
          <h3>Where and when fishing pressure applies</h3>
          <p className="scope-lede">
            Hours are angler-hours per gear over one annual pre- or post-spawning interval, assigned to the
            listed fishing footprint. The resident population occupies {s.population.habitatKm} habitat km.
            Each gear has its own fished length. Its overlap with the fish depends on their size and sex.
          </p>
          <div className="pressure-scope">
            {pressureRows.map((row) => (
              <div className="pressure-row" key={row.w + '-' + row.j}>
                <div className="pressure-row-heading">
                  <strong>{row.g.name}</strong>
                  <span>{row.w ? 'Post-spawning interval' : 'Pre-spawning interval'}</span>
                </div>
                <div className="pressure-row-details">
                  <span>
                    {Number(row.hours.toFixed(1))} would-be angler-hours in this window ·{' '}
                    {row.density == null
                      ? 'undefined at zero km'
                      : Number(row.density.toFixed(1)) + ' angler-hours per fished km'}
                  </span>
                  <span>
                    footprint {row.g.fishedKm} km · {row.reachName} · {row.openDays} of {row.days} calendar
                    days open
                  </span>
                  <span>
                    {row.g.annualHours
                      ? 'Year-specific schedule; first-year value shown above.'
                      : 'Same would-be hours in this window each year.'}
                  </span>
                </div>
                <span className="pressure-bar" aria-label={row.g.name + ' annual effort density'}>
                  <i
                    style={{
                      width:
                        Math.min(
                          100,
                          ((row.density ?? 0) / Math.max(1, ...pressureRows.map((x) => x.density ?? 0))) *
                            100,
                        ) + '%',
                    }}
                  />
                </span>
              </div>
            ))}
          </div>
          <p className="scope-caveat">
            Open-day counts describe the date interval before behavior and temperature advice alter actual
            hours. The effort multiplier is drawn once per input set and applies throughout a trajectory.
            <a href="#pressure"> See realized hours and redistribute them within the footprint.</a>
          </p>
        </section>
      </div>
    </section>
  );
}
