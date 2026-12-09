import { useState } from 'react';
import { adjustedGrowth, eggSurvival, juvenileHazard } from '../projection';
import type { Feedback, RecruitmentShape, Scenario } from '../types';
import { Cite } from './ManagementInputs';
import './biology-panel.css';

type Props = { scenario: Scenario; onChange: (s: Scenario) => void };
const fmt = (x: number) => x.toLocaleString(undefined, { maximumSignificantDigits: 4 });
const shapes = { 'beverton-holt': 'Beverton–Holt', ricker: 'Ricker' };
const bandName = (edges: number[], i: number) =>
  edges[i + 1] === undefined ? edges[i] + '+ mm' : edges[i] + '–<' + edges[i + 1] + ' mm';
type Curve = { name: string; at: (x: number) => number };
function Profile({
  curves,
  xMax,
  xLabel,
  yLabel,
  height,
  markerLabel,
}: {
  curves: Curve[];
  xMax: number;
  xLabel: string;
  yLabel: string;
  height?: number;
  markerLabel: string;
}) {
  const [index, setIndex] = useState(25);
  const x = (index * xMax) / 100;
  const ticks = [0, 0.25, 0.5, 0.75, 1],
    samples = Array.from({ length: 101 }, (_, i) => xMax * (i / 100));
  const data = curves.map((c) => samples.map(c.at));
  if (!Number.isFinite(xMax) || data.some((ys) => ys.some((v) => !Number.isFinite(v))))
    return <p>The supplied scale exceeds the range this figure can display.</p>;
  const ymax = height ?? Math.max(1, ...data.flat());
  const px = (v: number) => 48 + 335 * (v / xMax),
    py = (v: number) => 145 - 126 * (v / ymax);
  return (
    <figure className="bio-profile">
      <figcaption>{yLabel}</figcaption>
      <svg viewBox="0 0 402 170" role="img" aria-label={yLabel + ' versus ' + xLabel}>
        {ticks.map((t) => (
          <g key={t}>
            <path className="grid" d={'M48 ' + py(t * ymax) + ' H383'} />
            <text x="42" y={py(t * ymax) + 3} textAnchor="end">
              {fmt(t * ymax)}
            </text>
            <text x={px(t * xMax)} y="162" textAnchor="middle">
              {fmt(t * xMax)}
            </text>
          </g>
        ))}
        <path d="M48 19V145H383" className="axis" />
        {data.map((values, k) => (
          <path
            key={k}
            className={'bio-line series-' + k}
            d={values.map((v, i) => (i ? 'L' : 'M') + px(samples[i]) + ' ' + py(v)).join(' ')}
          />
        ))}
        <path className="probe" d={'M' + px(x) + ' 19 V145'} />
        {curves.map((c, k) => (
          <circle key={k} className={'bio-dot series-' + k} cx={px(x)} cy={py(c.at(x))} r={3.7} />
        ))}
      </svg>
      <div className="axis-caption">{xLabel}</div>
      <label className="profile-probe">
        {markerLabel} <strong>{fmt(x)}</strong>
        <input
          aria-label={markerLabel}
          aria-valuetext={fmt(x) + ' · ' + xLabel}
          type="range"
          min="0"
          max="100"
          step="1"
          value={index}
          onChange={(e) => setIndex(e.currentTarget.valueAsNumber)}
        />
      </label>
      <div className="profile-values">
        {curves.map((c, k) => (
          <span key={c.name} className={'series-' + k}>
            {c.name} <b>{fmt(c.at(x))}</b>
          </span>
        ))}
      </div>
    </figure>
  );
}

export function LifeCycle({ s }: { s: Scenario }) {
  const early = s.model.feedback === 'recruitment';
  const steps = [
    [
      'Autumn residents',
      s.model.structure === 'age' ? 'Annual ages and lengths' : 'Fork-length bands and sex',
    ],
    [
      'Survive to spring',
      s.model.feedback === 'juvenile-survival'
        ? 'Juvenile survival · density feedback'
        : 'Background and fishing deaths',
    ],
    ['Spring spawning', 'Surviving breeders deposit eggs'],
    [
      'First autumn',
      early
        ? shapes[s.model.recruitmentShape ?? 'beverton-holt'] + ' egg-to-recruit feedback'
        : 'Egg survival fixed at reference',
    ],
    [
      'Returning residents',
      s.model.feedback === 'growth'
        ? 'Juvenile growth · density feedback'
        : s.model.structure === 'age'
          ? 'Advance age and draw length'
          : 'Stasis or growth of older fish',
    ],
  ];
  const chosen = early ? 3 : s.model.feedback === 'growth' ? 4 : 1;
  return (
    <div className="life-cycle" aria-label="Annual biological sequence">
      {steps.map(([title, detail], i) => (
        <div key={title} className={i === chosen ? 'life-active' : ''}>
          <strong>{title}</strong>
          <span>{detail}</span>
        </div>
      ))}
    </div>
  );
}

export default function BiologyPanel({ scenario: s, onChange }: Props) {
  const b = s.biology,
    p = s.population,
    edges = p.lengthEdges;
  const [source, setSource] = useState(0),
    [sex, setSex] = useState(0),
    [age, setAge] = useState(0);
  const band = Math.min(source, edges.length - 1),
    ageIndex = Math.min(age, s.age.initialAgeLength.length - 1),
    cell = band * 2 + sex;
  const ageModel = s.model.structure === 'age',
    active = s.model.feedback,
    shape = s.model.recruitmentShape ?? 'beverton-holt';
  const other: RecruitmentShape = shape === 'ricker' ? 'beverton-holt' : 'ricker';
  const alpha = b.eggSurvival,
    capacity = b.capacityPerKm,
    referenceEggs = b.referenceEggs / p.habitatKm;
  const peak = alpha > 0 ? Math.E * (capacity / alpha) : null;
  const xMax = Math.max(1, referenceEggs * 2, (peak ?? 0) * 2);
  const y = (which: RecruitmentShape) => (eggs: number) => eggs * eggSurvival(alpha, eggs, capacity, which);
  const fixedP = eggSurvival(alpha, referenceEggs, capacity);
  const curves: Curve[] =
    active === 'recruitment'
      ? [
          { name: shapes[shape] + ' · active', at: y(shape) },
          { name: shapes[other] + ' · comparison', at: y(other) },
        ]
      : [
          { name: 'Fixed early survival · active', at: (eggs) => eggs * fixedP },
          { name: 'Beverton–Holt · comparison', at: y('beverton-holt') },
        ];
  const patch = (fields: Partial<Scenario['model']>) => onChange({ ...s, model: { ...s.model, ...fields } });
  const denMax = Math.max(
    1,
    2 * b.referenceDensity,
    (2 * p.initial.reduce((n, v, i) => n + (b.juvenileBands[i >> 1] ? v : 0), 0)) / p.habitatKm,
  );
  const row = b.growth[cell],
    base =
      ageModel && s.age.backgroundHazard
        ? s.age.backgroundHazard[0][ageIndex][cell]
        : b.backgroundHazard[0][cell];
  const growthAt = (density: number) =>
    100 *
    adjustedGrowth(row, band, s, density)
      .slice(band + 1)
      .reduce((a, v) => a + v, 0);
  const survivalAt = (density: number) =>
    100 *
    Math.exp(
      -juvenileHazard(
        base,
        density,
        b.referenceDensity,
        active === 'juvenile-survival' && b.juvenileBands[band] ? b.survivalSlope : 0,
      ),
    );
  const participation = ageModel && s.age.participation ? s.age.participation[ageIndex] : b.participation;
  const eggsByBand = ageModel && s.age.fecundity ? s.age.fecundity[ageIndex] : b.fecundity;
  return (
    <section id="biology" className="biology-panel" aria-labelledby="biology-heading">
      <h2 id="biology-heading">Biology through the next generation</h2>
      <p>
        Returning residents and locally born fish join the next autumn population. The highlighted step is
        where density changes the fate of this brood or its older neighbours.
      </p>
      <LifeCycle s={s} />
      <div className="bio-selectors">
        <label>
          Stage with density feedback{' '}
          <select
            value={active}
            disabled={ageModel}
            onChange={(e) => patch({ feedback: e.target.value as Feedback })}
          >
            <option value="recruitment">Fertilized eggs to first autumn</option>
            <option value="growth">Growth of surviving juveniles</option>
            <option value="juvenile-survival">Juvenile survival to spawning</option>
          </select>
        </label>
        {active === 'recruitment' && (
          <label>
            Recruitment law{' '}
            <select
              value={shape}
              onChange={(e) => patch({ recruitmentShape: e.target.value as RecruitmentShape })}
            >
              <option value="beverton-holt">Beverton–Holt</option>
              <option value="ricker">Ricker</option>
            </select>
          </label>
        )}
      </div>
      <p className="bio-conditions">
        Curves use one brood, the full {fmt(p.habitatKm)} km of resident habitat, the reference environment
        and rate multipliers of one.
        {ageModel ? ' The annual-age alternative places density feedback at recruitment.' : ''}
      </p>
      <article className="bio-card recruit-card">
        <div>
          <h3>Fertilized eggs to autumn recruits</h3>
          <p>
            {active === 'recruitment'
              ? 'Beverton–Holt approaches a ceiling. Ricker reaches a peak and then declines. Both start with the same survival per egg and maximum expected cohort.'
              : 'Early survival is fixed at ' +
                fmt(100 * fixedP) +
                '% per egg, the Beverton–Holt value at ' +
                fmt(referenceEggs) +
                ' eggs/km. The active line follows this constant survival.'}
          </p>
          <dl className="bio-reference">
            <dt>Low-density survival</dt>
            <dd>{fmt(alpha * 100)}% per fertilized egg</dd>
            <dt>Maximum mean under the two recruitment curves</dt>
            <dd>{fmt(capacity)} autumn recruits/km per brood</dd>
            <dt>Ricker peak</dt>
            <dd>
              {peak === null ? 'Undefined at zero egg survival' : fmt(peak) + ' fertilized eggs/km per brood'}
            </dd>
          </dl>
          <label className="bio-adjust">
            Low-density egg survival (%) <strong>{fmt(100 * alpha)}%</strong>
            <input
              aria-label="Low-density egg survival (%)"
              type="range"
              min="0"
              max="1"
              step="0.001"
              value={alpha}
              onChange={(e) =>
                onChange({ ...s, biology: { ...b, eggSurvival: e.currentTarget.valueAsNumber } })
              }
            />
          </label>
          <label className="bio-adjust">
            Cohort ceiling (recruits/habitat km) <strong>{fmt(capacity)}</strong>
            <input
              aria-label="Cohort ceiling (recruits/habitat km)"
              type="range"
              min={Math.min(capacity, 0.1)}
              max={Math.max(150, capacity)}
              step="any"
              value={capacity}
              onChange={(e) =>
                onChange({ ...s, biology: { ...b, capacityPerKm: e.currentTarget.valueAsNumber } })
              }
            />
          </label>
          <p className="bio-evidence">
            Brook trout stocked at 0.3–7 juveniles/m² showed a saturating response over 9–37 days after
            stocking. The Washington egg-to-autumn peak remains unknown.
            <Cite n={13} />
            <Cite n={14} />
          </p>
        </div>
        <Profile
          curves={curves}
          xMax={xMax}
          xLabel="Fertilized eggs per habitat km per brood"
          yLabel="Expected local autumn recruits per habitat km per brood"
          markerLabel="Inspect egg density (eggs/km)"
        />
      </article>
      <div className="bio-selectors class-selectors">
        <label>
          Starting fork-length band{' '}
          <select value={band} onChange={(e) => setSource(Number(e.target.value))}>
            {edges.map((lo, i) => (
              <option key={lo} value={i}>
                {bandName(edges, i)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Sex{' '}
          <select value={sex} onChange={(e) => setSex(Number(e.target.value))}>
            <option value="0">Female</option>
            <option value="1">Male</option>
          </select>
        </label>
        {ageModel && (
          <label>
            Starting age (years){' '}
            <select value={ageIndex} onChange={(e) => setAge(Number(e.target.value))}>
              {s.age.initialAgeLength.map((_, i) => (
                <option key={i} value={i}>
                  {i}
                  {i === s.age.initialAgeLength.length - 1 ? '+' : ''}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="biology-grid">
        <article className="bio-card">
          <h3>Survival from autumn to spawning</h3>
          <p>
            Background survival for the selected fish.{' '}
            {active === 'juvenile-survival' && b.juvenileBands[band]
              ? 'Crowding at the starting autumn changes its background death hazard.'
              : 'Background survival is constant across juvenile densities in this class and scenario.'}{' '}
            Fishing mortality acts separately.
          </p>
          <Profile
            curves={[{ name: 'Active background survival (%)', at: survivalAt }]}
            height={100}
            xMax={denMax}
            xLabel="Starting autumn juveniles per habitat km"
            yLabel="Residents surviving background causes to spawning (%)"
            markerLabel="Inspect starting density (juveniles/km)"
          />
        </article>
        <article className="bio-card">
          <h3>{ageModel ? 'Age advancement and autumn length' : 'Growth after the summer fishery'}</h3>
          {ageModel ? (
            <>
              <p>
                Survivors advance to age {Math.min(ageIndex + 1, s.age.initialAgeLength.length - 1)}
                {ageIndex + 1 >= s.age.initialAgeLength.length - 1 ? '+' : ''} years. Length at the next
                autumn is drawn conditional on that age and sex.
              </p>
              <div className="band-distribution">
                {s.age.lengthAtAge[Math.min(ageIndex + 1, s.age.initialAgeLength.length - 1)][sex].map(
                  (v, i) => (
                    <div key={i}>
                      <span>{bandName(edges, i)}</span>
                      <i>
                        <b style={{ width: 100 * v + '%' }} />
                      </i>
                      <strong>{fmt(100 * v)}%</strong>
                    </div>
                  ),
                )}
              </div>
            </>
          ) : (
            <>
              <p>
                Probability a surviving resident in the selected band enters any larger fork-length band by
                next autumn.{' '}
                {active === 'growth' && b.juvenileBands[band]
                  ? 'Post-fishing juvenile density changes its upward transition odds.'
                  : 'This scenario keeps the transition row fixed across densities for this band.'}
              </p>
              <Profile
                curves={[{ name: 'Survivors moving up (%)', at: growthAt }]}
                xMax={denMax}
                height={100}
                xLabel="Surviving juveniles per habitat km after summer fishing"
                yLabel="Surviving fish reaching a larger band by autumn (%)"
                markerLabel="Inspect post-fishing density (juveniles/km)"
              />
            </>
          )}
        </article>
      </div>
      <article className="bio-card breeder-card">
        <div>
          <h3>Spring breeding by fork length</h3>
          <p>
            Participation is conditional on fish of the selected sex surviving to spring. Eggs are expected
            fertilized eggs per participating female with a mate, before any loss from spawning disturbance.
            {ageModel ? ' Both columns use the selected age.' : ''}
          </p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Fork length</th>
              <th>{sex === 0 ? 'Female' : 'Male'} participation</th>
              <th>Fertilized eggs/female this brood</th>
            </tr>
          </thead>
          <tbody>
            {edges.map((lo, i) => (
              <tr key={lo}>
                <th>{bandName(edges, i)}</th>
                <td>
                  <span className="bar-value">
                    <i>
                      <b style={{ width: 100 * participation[2 * i + sex] + '%' }} />
                    </i>
                    {fmt(100 * participation[2 * i + sex])}%
                  </span>
                </td>
                <td>
                  <span className="bar-value">
                    <i>
                      <b style={{ width: (100 * eggsByBand[i]) / Math.max(1, ...eggsByBand) + '%' }} />
                    </i>
                    {fmt(eggsByBand[i])}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </section>
  );
}
