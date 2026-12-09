import { accessAllocation, accumulateGearCatch, emptyGearCatch, fishWindow } from './fishing.ts';
import type { FishingResult } from './fishing.ts';
import type { CounterStream } from './rng.ts';
import type { Policy, Scenario } from './types.ts';

/** Fish, redistribute survivors simultaneously, then fish the receiving reaches. */
export function reachWindow(
  s: Scenario,
  policy: Policy,
  window: 0 | 1,
  state: number[],
  background: number[],
  effort: number,
  random: (segment: number, process: number, cell: number, sub?: number) => CounterStream,
  access?: ReturnType<typeof accessAllocation>,
  highUseFraction?: number,
): FishingResult & { immigrants: number; emigrants: number } {
  const network = s.reaches;
  if (!network) throw new Error('A reach window requires reach-specific inputs.');
  const reaches = network.names.length,
    cells = s.population.initial.length,
    w = network.windows[window],
    gears = policy.windows[window];
  const groups = access ? 2 : 1;
  if (state.length !== groups * reaches * cells || background.length !== state.length)
    throw new Error('Reach-major states and hazards must have equal lengths.');
  const draw = s.run.drawLandings;
  const byGear = gears.map((g) => emptyGearCatch(g.name, cells / 2, draw));
  const result = {
    survivors: [] as number[],
    retained: 0,
    releaseDeaths: 0,
    backgroundDeaths: 0,
    expectedLandings: 0,
    expectedReleases: 0,
    releasesByDaypart: [0, 0] as [number, number],
    deathsByDaypart: [0, 0] as [number, number],
    expectedDistinct: 0,
    landings: draw ? (0 as number | null) : null,
    immigrants: 0,
    emigrants: 0,
    byGear,
  };
  function segment(n: number[], second: boolean) {
    const output: number[] = [],
      share = second ? 1 - w.firstHazardShare : w.firstHazardShare;
    for (let r = 0; r < reaches; r++) {
      const offset = r * cells,
        indices = gears.flatMap((g, i) => (g.reach === r ? [i] : []));
      const local: Policy = { name: policy.name, windows: [[], []] };
      local.windows[window] = indices.map((i) => {
        const g = gears[i];
        if (g.firstEffortShare === undefined)
          throw new Error('A reach gear needs its effort split at the exchange boundary.');
        const share = second ? 1 - g.firstEffortShare : g.firstEffortShare;
        return { ...g, hours: g.hours * share };
      });
      const localCounts = access
        ? n
            .slice(r * cells, (r + 1) * cells)
            .concat(n.slice(reaches * cells + r * cells, reaches * cells + (r + 1) * cells))
        : n.slice(offset, offset + cells);
      const localBackground = access
        ? background
            .slice(r * cells, (r + 1) * cells)
            .concat(background.slice(reaches * cells + r * cells, reaches * cells + (r + 1) * cells))
        : background.slice(offset, offset + cells).map((h) => h * share);
      const fate = fishWindow(
        s,
        local,
        window,
        localCounts,
        access ? localBackground.map((h) => h * share) : localBackground,
        effort,
        (p, c, sub) => {
          const group = access ? Math.floor(c / cells) : 0;
          const cell = c % cells;
          return random(second ? 2 : 0, p, group * reaches * cells + r * cells + cell, sub);
        },
        access,
      );
      if (access) {
        for (let c = 0; c < cells; c++) output[r * cells + c] = fate.survivors[c];
        for (let c = 0; c < cells; c++) output[reaches * cells + r * cells + c] = fate.survivors[cells + c];
      } else output.push(...fate.survivors);
      result.expectedReleases += fate.expectedReleases;
      for (const d of [0, 1] as const) {
        result.releasesByDaypart[d] += fate.releasesByDaypart[d];
        result.deathsByDaypart[d] += fate.deathsByDaypart[d];
      }
      for (const k of [
        'retained',
        'releaseDeaths',
        'backgroundDeaths',
        'expectedLandings',
        'expectedDistinct',
      ] as const)
        result[k] += fate[k];
      if (draw) result.landings! += fate.landings!;
      fate.byGear.forEach((localCatch, i) => {
        accumulateGearCatch(byGear[indices[i]], localCatch);
      });
    }
    return output;
  }
  const before = segment(state, false),
    after = Array<number>(state.length).fill(0);
  before.forEach((n, source) => {
    if (!n) return;
    const c = source % cells,
      group = access ? Math.floor(source / (reaches * cells)) : 0,
      r = access ? Math.floor((source % (reaches * cells)) / cells) : Math.floor(source / cells);
    const allocated = random(1, 60, source).multinomial(n, w.transition[r][c]);
    for (let h = 0; h < reaches; h++) after[group * reaches * cells + h * cells + c] += allocated[h];
    result.emigrants += allocated[reaches];
  });
  w.arrivals.forEach((row, r) =>
    row.forEach((v, c) => {
      if (access) {
        if (!(highUseFraction !== undefined && highUseFraction >= 0 && highUseFraction <= 1))
          throw new Error('Grouped reach arrivals require highUseFraction in [0, 1].');
        const high = random(1, 73, r * cells + c).binomial(v, highUseFraction);
        after[r * cells + c] += high;
        after[reaches * cells + r * cells + c] += v - high;
      } else after[r * cells + c] += v;
      result.immigrants += v;
    }),
  );
  result.survivors = segment(after, true);
  return result;
}
