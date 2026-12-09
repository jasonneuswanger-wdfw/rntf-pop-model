import { prepareScenario } from './validation.ts';
import type { Feedback, Scenario } from './types.ts';
export type SweepAxis = 'effort' | 'release' | 'compensation' | 'exposure' | 'structure';
export function sweepPoints(base: Scenario, axis: SweepAxis, levels = [0, 0.5, 1, 2]) {
  const make = (label: string, edit: (s: Scenario) => void) => {
    const s = structuredClone(base);
    edit(s);
    return { label, scenario: prepareScenario(s) };
  };
  if (axis === 'effort' || axis === 'release') {
    return levels.map((f) => {
      if (!Number.isFinite(f) || f < 0)
        throw new Error('Sweep multipliers must be finite nonnegative numbers.');
      return make(f + '×', (s) =>
        s.policies.forEach((p) =>
          p.windows.forEach((w) =>
            w.forEach((g) => {
              if (axis === 'effort') {
                g.hours *= f;
                if (g.annualHours) g.annualHours = g.annualHours.map((n) => n * f);
              } else g.releaseMortality = g.releaseMortality.map((n) => n * f);
            }),
          ),
        ),
      );
    });
  }
  if (axis === 'compensation') {
    const options: [Feedback, string][] = [
      ['recruitment', 'Egg to autumn'],
      ['growth', 'Juvenile growth'],
      ['juvenile-survival', 'Juvenile survival'],
    ];
    return options.map(([key, label]) =>
      make(label, (s) => {
        s.model.feedback = key;
      }),
    );
  }
  if (axis === 'exposure')
    return (['proportional', 'saturating'] as const).map((key) =>
      make(key === 'proportional' ? 'Proportional' : 'Catch-limited', (s) => {
        s.model.exposure = key;
      }),
    );
  return (['length', 'age'] as const).map((key) =>
    make(key === 'length' ? 'Length stages' : 'Annual ages', (s) => {
      s.model.structure = key;
    }),
  );
}
