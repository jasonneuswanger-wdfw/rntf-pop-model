import type { CounterStream } from './rng.ts';
import type { GearCatch, Policy, Scenario } from './types.ts';

export interface FishingResult {
  survivors: number[];
  retained: number;
  releaseDeaths: number;
  backgroundDeaths: number;
  expectedLandings: number;
  expectedReleases: number;
  releasesByDaypart: [number, number];
  deathsByDaypart: [number, number];
  expectedDistinct: number;
  landings: number | null;
  byGear: GearCatch[];
}
const psi = (h: number) => (h === 0 ? 1 : -Math.expm1(-h) / h);
type RngAt = (process: number, cell: number, subdraw?: number) => CounterStream;

/** Effort density relative to uniform use of the same gear footprint. */
export function accessAllocation(highUseFraction: number, concentration: number) {
  if (
    !(highUseFraction > 0 && highUseFraction < 1) ||
    !Number.isFinite(concentration) ||
    concentration < 0 ||
    concentration > 1
  )
    throw new Error('Access allocation requires 0 < highUseFraction < 1 and 0 <= concentration <= 1.');
  return {
    highHoursShare: highUseFraction + (1 - highUseFraction) * concentration,
    highIntensity: 1 + (concentration * (1 - highUseFraction)) / highUseFraction,
    lowIntensity: 1 - concentration,
  };
}
export const defaultAccess = { highUseFraction: 0.2, fidelity: 1 } as const;

export function emptyGearCatch(name: string, bands: number, draw: boolean): GearCatch {
  const empty = () => Array<number>(bands).fill(0);
  return {
    name,
    expectedLandings: 0,
    landings: draw ? 0 : null,
    retained: draw ? 0 : null,
    releaseDeaths: draw ? 0 : null,
    byBand: {
      expectedLandings: empty(),
      landings: draw ? empty() : null,
      retained: draw ? empty() : null,
      releaseDeaths: draw ? empty() : null,
    },
  };
}
/** Same gear and length definitions, summed over reaches or over simulated paths. */
export function accumulateGearCatch(target: GearCatch, source: GearCatch, weight = 1) {
  for (const key of ['expectedLandings', 'landings', 'retained', 'releaseDeaths'] as const) {
    const amount = source[key],
      band = source.byBand?.[key],
      out = target.byBand?.[key];
    if (amount !== null) target[key]! += weight * amount;
    if (band && out) for (let i = 0; i < band.length; i++) out[i] += weight * band[i];
  }
}

export function fishWindow(
  s: Scenario,
  policy: Policy,
  window: 0 | 1,
  counts: number[],
  background: number[],
  effortMultiplier: number,
  random: RngAt,
  access?: ReturnType<typeof accessAllocation>,
): FishingResult {
  const cells = 2 * s.population.lengthEdges.length,
    groupWidth = access ? counts.length / 2 : counts.length,
    gears = policy.windows[window];
  if (!counts.length || !Number.isInteger(groupWidth / cells) || background.length !== counts.length)
    throw new Error('Fishing window counts and background hazards must share the complete length-sex axis.');
  const live = Array<number>(cells).fill(0);
  counts.forEach((n, c) => {
    if (!Number.isSafeInteger(n) || n < 0) throw new Error('Invalid window starting count.');
    live[c % cells] += n;
  });
  const rates = gears.map((g) => {
    if (g.hours === 0 || effortMultiplier === 0) return 0;
    if (g.fishedKm <= 0) throw new Error('Positive angler-hours require positive fished kilometres.');
    const available = live.reduce((v, n, c) => v + n * g.overlap[c] * g.vulnerability[c], 0);
    const cap = s.model.exposure === 'saturating' ? 1 + available / g.fishedKm / g.halfSaturation : 1;
    return (g.catchability * (g.hours / g.fishedKm) * effortMultiplier) / cap;
  });
  const realized = s.run.drawLandings;
  const byGear = gears.map((g) => emptyGearCatch(g.name, cells / 2, realized));
  const result: FishingResult = {
    survivors: counts.slice(),
    retained: 0,
    releaseDeaths: 0,
    backgroundDeaths: 0,
    expectedLandings: 0,
    expectedReleases: 0,
    releasesByDaypart: [0, 0],
    deathsByDaypart: [0, 0],
    expectedDistinct: 0,
    landings: realized ? 0 : null,
    byGear,
  };
  counts.forEach((n, source) => {
    if (!n) return;
    const group = Math.floor(source / groupWidth),
      c = source % cells,
      band = c >> 1,
      bg = background[source];
    let intensity = 0,
      hk = 0,
      hd = 0;
    const perGear = gears.map((gear, g) => {
      const lambda =
        rates[g] *
        gear.overlap[c] *
        gear.vulnerability[c] *
        (access ? (group === 0 ? access.highIntensity : access.lowIntensity) : 1);
      const retain = gear.legal[band] ? gear.retainLegal[c] : gear.retainProtected[c];
      const kept = lambda * retain,
        released = lambda * (1 - retain),
        dead = released * gear.releaseMortality[c];
      intensity += lambda;
      hk += kept;
      hd += dead;
      return { lambda, released, kept, dead, harmless: released * (1 - gear.releaseMortality[c]) };
    });
    const h = hk + hd + bg;
    if (bg < 0 || !Number.isFinite(h + intensity))
      throw new Error('Fishing or background intensity exceeds the supported finite range.');
    const survive = random(10, source).binomial(n, Math.exp(-h)),
      exit = n - survive;
    const kept = exit && hk > 0 ? random(10, source, 1).binomial(exit, hk / h) : 0;
    const dead = exit > kept && hd > 0 ? random(10, source, 2).binomial(exit - kept, hd / (hd + bg)) : 0;
    result.survivors[source] = survive;
    result.retained += kept;
    result.releaseDeaths += dead;
    result.backgroundDeaths += exit - kept - dead;
    const meanTime = n * psi(h);
    result.expectedLandings += meanTime * intensity;
    result.expectedDistinct += n * intensity * psi(intensity + bg);
    perGear.forEach((g, i) => {
      const expected = meanTime * g.lambda;
      const released = meanTime * g.released;
      result.expectedReleases += released;
      const parts = gears[i].sessions;
      if (parts)
        for (const d of [0, 1] as const) {
          const n = released * (d === 0 ? parts.morningShare : 1 - parts.morningShare);
          result.releasesByDaypart[d] += n;
          result.deathsByDaypart[d] += n * parts.mortality[d][c];
        }
      byGear[i].expectedLandings += expected;
      byGear[i].byBand!.expectedLandings[band] += expected;
    });
    if (!realized || !gears.length) return;
    const split = (a: number, total: number, values: number[], sub: number) =>
      a === 0
        ? values.map(() => 0)
        : random(13, source, sub).multinomial(
            a,
            values.map((v) => v / total),
          );
    const retained = split(
        kept,
        hk,
        perGear.map((g) => g.kept),
        0,
      ),
      deaths = split(
        dead,
        hd,
        perGear.map((g) => g.dead),
        1,
      );
    let time = survive;
    if (exit > 0 && perGear.some((g) => g.harmless > 0)) {
      const rng = random(11, source),
        end = -Math.expm1(-h);
      for (let k = 0; k < exit; k++) time += -Math.log1p(-rng.uniform() * end) / h;
    }
    perGear.forEach((g, i) => {
      const harmless = g.harmless > 0 ? random(12, source, i).poisson(g.harmless * time) : 0;
      const events = retained[i] + deaths[i] + harmless;
      byGear[i].retained! += retained[i];
      byGear[i].releaseDeaths! += deaths[i];
      byGear[i].landings! += events;
      const sizes = byGear[i].byBand!;
      sizes.retained![band] += retained[i];
      sizes.releaseDeaths![band] += deaths[i];
      sizes.landings![band] += events;
      result.landings! += events;
    });
  });
  if (
    !Number.isFinite(result.expectedLandings + result.expectedDistinct) ||
    (realized && !Number.isSafeInteger(result.landings))
  )
    throw new Error('Fishing counts exceed the supported range.');
  return result;
}
