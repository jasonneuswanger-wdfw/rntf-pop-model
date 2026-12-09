import { fishingSchedule, policyOpening, selectiveGearOnly } from '../seasons';
import { defaultAccess, accessAllocation } from '../fishing';
import type { Policy, RunResult, Scenario } from '../types';
import { MovementSummary } from './BoundaryControls';
import { usedLegacyWindowRules } from '../version';

const sum = (values: readonly number[]) => values.reduce((a, v) => a + v, 0);
const fmt = (v: number) => v.toLocaleString(undefined, { maximumFractionDigits: 2 });
function span(values: number[]) {
  const lo = Math.min(...values),
    hi = Math.max(...values);
  return lo === hi ? fmt(lo) : fmt(lo) + '–' + fmt(hi);
}
function rules(s: Scenario, p: Policy, legacyNoCalendar = false) {
  const opening = legacyNoCalendar ? undefined : policyOpening(s.population.season, p);
  if (opening === 'closed') return 'Closed to fishing';
  const season =
    opening === 'standard-wa-season'
      ? 'Saturday before Memorial Day–October 31'
      : opening === 'year-round'
        ? 'Open year-round'
        : 'Supplied pre- and post-spawn windows';
  const releaseAll = (!legacyNoCalendar && p.releaseOnly) || p.windows.flat().every(g =>
    g.retainLegal.every((v, c) => (g.legal[c >> 1] ? v : g.retainProtected[c]) === 0));
  const retention = releaseAll ? 'catch and release' : 'retention by fork length and gear';
  return [season, !legacyNoCalendar && selectiveGearOnly(p) ? 'Washington selective gear' : '', retention,
    legacyNoCalendar ? 'archived two-window rules' : ''].filter(Boolean).join(' · ');
}
export default function ScenarioOverview({
  scenario: s,
  result,
}: {
  scenario: Scenario;
  result: RunResult | null;
}) {
  const p = s.population,
    b = s.biology,
    bank = s.outerBank.filter((d) => d.weight > 0);
  const starts = bank.map((d) => d.initial ?? p.initial);
  const sizes = starts.map((row) => sum(row));
  const cutoff = p.lengthEdges[s.run.largeBand];
  const catchable = starts.map((counts) => sum(counts.slice(2 * s.run.largeBand)));
  const fraction = (s.model.access ?? defaultAccess).highUseFraction;
  const legacy = Boolean(result && usedLegacyWindowRules(result.identity.preparation));
  const legacyNoCalendar = !p.season && legacy;
  return (
    <section className="scenario-overview" aria-labelledby="population-summary-title">
      <div className="population-heading">
        <div>
          <h2 id="population-summary-title">{p.taxon}</h2>
          <p>
            {s.name} · {s.run.years}-year projection ·{' '}
            {p.boundary === 'closed' ? 'isolated resident comparison' : 'connected resident unit with exchange'}
          </p>
        </div>
        <span className="population-total">
          <b>{span(sizes)}</b>
          <span>resident fish at the start</span>
        </span>
      </div>
      <div className="population-facts">
        <div>
          <strong>{fmt(p.habitatKm)} km</strong>
          <span>
            Resident habitat{s.reaches ? ' · ' + s.reaches.names.length + ' connected reaches' : ''}
          </span>
        </div>
        <div>
          <strong>{span(sizes.map((n) => n / p.habitatKm))} fish/km</strong>
          <span>Starting density, all lengths</span>
        </div>
        <div>
          <strong>{span(catchable)} fish</strong>
          <span>Initially catchable · ≥{cutoff} mm fork length</span>
        </div>
        {s.model.feedback === 'recruitment' ? (
          <div title="Maximum conditional mean of a single new cohort under the selected recruitment law. Older survivors and multiple cohorts can live together.">
            <strong>{span(bank.map((d) => b.capacityPerKm * d.capacityMultiplier))} recruits/km</strong>
            <span>Maximum mean first-autumn cohort per year</span>
          </div>
        ) : (
          <div>
            <strong>{s.model.feedback === 'growth' ? 'Juvenile growth' : 'Juvenile survival'}</strong>
            <span>Stage where crowding changes the population</span>
          </div>
        )}
      </div>
      {sizes.some((v) => v !== sizes[0]) && (
        <p className="population-note">
          Starting counts span the supplied population scenarios with positive weight.
        </p>
      )}
      <MovementSummary scenario={s} />
      <div className="comparison-policies">
        {s.policies.map((policy, arm) => {
          const interpreted = legacy && p.season ? { ...policy, selectiveOnly: policy.selectiveOnly ?? false } : policy;
          const schedule = legacyNoCalendar ? policy : fishingSchedule(s, interpreted, 0).policy;
          const would = policy.windows.flat().reduce((v, g) => v + (g.annualHours?.[0] ?? g.hours), 0);
          const fished = legacyNoCalendar ? would : sum(schedule.windows.flat().map(g => g.hours));
          const gears = policy.windows.flat();
          const kms = gears.map((g) => g.fishedKm);
          const names = [
            ...new Set(
              gears.map(
                (g) => g.name + (s.reaches && g.reach !== undefined ? ' in ' + s.reaches.names[g.reach] : ''),
              ),
            ),
          ];
          const forecasts =
            result?.annual.flatMap((y) => {
              const value = y.arms[arm].metrics.total?.mean;
              return value == null ? [] : [value / p.habitatKm];
            }) ?? [];
          const concentration = policy.concentration ?? 0;
          return (
            <article className={'policy-summary arm-' + arm} key={arm}>
              <h3>{policy.name}</h3>
              <span className="policy-role">{arm ? 'Alternative scenario' : 'Reference scenario'}</span>
              <dl>
                <dt>Fishing rules</dt>
                <dd>{rules(s, interpreted, legacyNoCalendar)}</dd>
                {p.boundary === 'open' && !s.reaches && <>
                  <dt>Rule footprint and outside supply</dt>
                  <dd>{policy.sourceArrivalFraction === undefined ? 'Focal waters only · shared external supply'
                    : 'Includes contributing waters · ' + fmt(100 * policy.sourceArrivalFraction) + '% of potential immigrants supplied'}</dd>
                </>}
                <dt>Year 1 effort</dt>
                <dd>
                  {legacyNoCalendar
                    ? <b>{fmt(fished)} angler-hours per year</b>
                    : <>{fmt(would)} would-be angler-hours across all fishing windows before scaling ·{' '}
                      <b>{span(bank.map((d) => fished * d.effortMultiplier))} angler-hours fished</b> after
                      openings and advice</>}
                </dd>
                <dt>Gear footprint</dt>
                <dd>
                  {kms.length
                    ? span(kms) + ' fished km per gear and window · ' + names.join(', ')
                    : 'No gear scheduled'}
                </dd>
                <dt>Pressure within footprint</dt>
                <dd>
                  {concentration === 0
                    ? 'Uniform hours per fished kilometre'
                    : fmt(100 * accessAllocation(fraction, concentration).highHoursShare) +
                      '% of hours in ' +
                      fmt(100 * fraction) +
                      '% of water'}
                </dd>
                {forecasts.length > 0 && (
                  <>
                    <dt>Peak projected density</dt>
                    <dd>
                      {fmt(Math.max(...forecasts))} fish/km · highest autumn mean across years 1–{s.run.years}
                    </dd>
                  </>
                )}
              </dl>
            </article>
          );
        })}
      </div>
      <p className="population-note">
        The model sets a cohort recruitment scale. Total resident abundance also includes survivors from
        earlier cohorts.
      </p>
    </section>
  );
}
