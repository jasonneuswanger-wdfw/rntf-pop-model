import type { Gear, Pair, Policy, Scenario, SeasonConfig } from './types.ts';

const dayMs = 86400000;
const dateCode = (date: Date) => date.toISOString().slice(5, 10);
const at = (year: number, md: string) => Date.parse(String(year) + '-' + md + 'T00:00:00Z');
const inSeason = (md: string, lo: string, hi: string) =>
  lo <= hi ? md >= lo && md <= hi : md >= lo || md <= hi;

export function standardOpening(year: number): string {
  const lastMay = new Date(Date.UTC(year, 4, 31));
  const sinceMonday = (lastMay.getUTCDay() + 6) % 7;
  lastMay.setUTCDate(31 - sinceMonday - 2);
  return dateCode(lastMay);
}
export function policyOpening(season: SeasonConfig, policy: Policy) {
  if (policy.opening) return policy.opening;
  if (policy.kind && policy.kind !== 'selective-gear') return policy.kind;
  return season.opening;
}
export function applyManagementPreset(policy: Policy, kind: NonNullable<Policy['kind']>): Policy {
  const names = {
    closed: 'Closed to fishing',
    'year-round': 'Year-round catch and release',
    'standard-wa-season': 'Standard-season catch and release',
    'selective-gear': 'Washington selective gear',
  };
  return {
    ...policy,
    kind,
    name: names[kind],
    opening:
      kind === 'selective-gear'
        ? policy.opening === 'year-round'
          ? 'year-round'
          : 'standard-wa-season'
        : kind,
    selectiveOnly: kind === 'selective-gear',
    releaseOnly: kind === 'selective-gear' ? (policy.releaseOnly ?? false) : kind !== 'closed',
  };
}
export interface CalendarWindow {
  days: number;
  openDays: number;
  warmOpenDays: number;
  spawnOpenDays: number;
  warmSpawnOpenDays: number;
}
const blankWindow = (): CalendarWindow => ({
  days: 0,
  openDays: 0,
  warmOpenDays: 0,
  spawnOpenDays: 0,
  warmSpawnOpenDays: 0,
});
/** Just after the starting annual boundary through the next boundary, inclusive.
 * Only the pre-reproduction window can disturb egg deposition in this brood. */
export function calendarWindows(s: Scenario, policy: Policy, yearIndex: number): Pair<CalendarWindow> {
  const p = s.population,
    season = p.season;
  if (!season) throw new Error('A calendar requires an initial year and spawning-season dates.');
  const year = season.initialAutumnYear + yearIndex,
    first = at(year, p.censusDate),
    last = at(year + 1, p.censusDate);
  const breed = at(year + (p.spawningDate <= p.censusDate ? 1 : 0), p.spawningDate);
  const opening = policyOpening(season, policy),
    may = [standardOpening(year), standardOpening(year + 1)];
  const windows: Pair<CalendarWindow> = [blankWindow(), blankWindow()];
  for (let t = first + dayMs; t <= last; t += dayMs) {
    const date = new Date(t),
      md = dateCode(date),
      pre = t <= breed,
      window = windows[pre ? 0 : 1];
    window.days++;
    const open =
      opening === 'year-round' ||
      (opening === 'standard-wa-season' && md >= may[date.getUTCFullYear() - year] && md <= '10-31');
    if (!open) continue;
    window.openDays++;
    const warm = inSeason(md, season.warmStart, season.warmEnd);
    if (warm) window.warmOpenDays++;
    if (pre && inSeason(md, season.spawningStart, season.spawningEnd)) {
      window.spawnOpenDays++;
      if (warm) window.warmSpawnOpenDays++;
    }
  }
  return windows;
}
export function thermalReleaseRisk(base: number, temp: number, reference: number, slope: number): number {
  if (base === 0 || base === 1 || slope === 0 || temp === reference) return base;
  const z = Math.log(base) - Math.log1p(-base) + slope * (temp - reference);
  return z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z));
}
function daypartHours(hours: number, temps: Pair<number>, policy: Policy): Pair<number> {
  const pm = hours * (policy.afternoonShare ?? 0.5),
    advice = policy.advisory;
  const displaced = advice && temps[1] >= advice.thresholdC ? pm * advice.adherence : 0;
  return [hours - pm + displaced * (advice?.shiftToMorning ?? 0), pm - displaced];
}
export interface FishingSchedule {
  policy: Policy;
  byDaypart: Pair<number>;
  warmHours: number;
  spawnByReach: number[];
}
const schedules = new WeakMap<Scenario, Map<Policy, Map<number, FishingSchedule>>>();
export function cacheRunSchedules(s: Scenario) {
  schedules.set(s, new Map());
}
/** A prepared run's calendar is fixed across paired demographic trajectories. */
export function fishingSchedule(s: Scenario, policy: Policy, t: number): FishingSchedule {
  const policies = schedules.get(s);
  let years = policies?.get(policy);
  if (policies && !years) {
    years = new Map();
    policies.set(policy, years);
  }
  const prior = years?.get(t);
  if (prior) return prior;
  const season = s.population.season;
  const dates = season ? calendarWindows(s, policy, t) : null;
  const result: FishingSchedule = {
    policy: { ...policy, windows: [[], []] },
    byDaypart: [0, 0],
    warmHours: 0,
    spawnByReach: Array(s.reaches?.names.length ?? 1).fill(0),
  };
  for (const w of [0, 1] as const)
    for (const input of policy.windows[w]) {
      const potential = input.annualHours?.[t] ?? input.hours;
      if (!season || !dates) {
        result.policy.windows[w].push(input.annualHours ? { ...input, hours: potential } : input);
        continue;
      }
      const cal = dates[w],
        perDay = policy.selectiveOnly && !input.selectiveCompliant ? 0 : potential / cal.days;
      const warm: Pair<number> = [season.dayparts![0].temperatureC, season.dayparts![1].temperatureC];
      const cool: Pair<number> = [season.coolTemperatureC, season.coolTemperatureC];
      const summer = daypartHours(perDay * cal.warmOpenDays, warm, policy);
      const other = daypartHours(perDay * (cal.openDays - cal.warmOpenDays), cool, policy);
      const spawnSummer = daypartHours(perDay * cal.warmSpawnOpenDays, warm, policy);
      const spawnOther = daypartHours(perDay * (cal.spawnOpenDays - cal.warmSpawnOpenDays), cool, policy);
      const parts: Pair<number> = [summer[0] + other[0], summer[1] + other[1]],
        hours = parts[0] + parts[1];
      for (const d of [0, 1] as const) result.byDaypart[d] += parts[d];
      result.warmHours += summer[0] + summer[1];
      result.spawnByReach[input.reach ?? 0] +=
        spawnSummer[0] + spawnSummer[1] + spawnOther[0] + spawnOther[1];
      const atTemp = (base: number, temp: number) =>
        thermalReleaseRisk(base, temp, season.releaseTemperatureReferenceC!, season.releaseTemperatureSlope!);
      const mortality = ([0, 1] as const).map((d) =>
        input.releaseMortality.map((base) =>
          parts[d] ? (summer[d] * atTemp(base, warm[d]) + other[d] * atTemp(base, cool[d])) / parts[d] : base,
        ),
      ) as Pair<number[]>;
      const gear: Gear = {
        ...input,
        hours,
        releaseMortality: input.releaseMortality.map((base, c) =>
          hours ? (parts[0] * mortality[0][c] + parts[1] * mortality[1][c]) / hours : base,
        ),
        sessions: { morningShare: hours ? parts[0] / hours : 0, mortality },
      };
      if (policy.releaseOnly) {
        gear.retainLegal = input.retainLegal.map(() => 0);
        gear.retainProtected = input.retainProtected.map(() => 0);
      }
      result.policy.windows[w].push(gear);
    }
  years?.set(t, result);
  return result;
}
