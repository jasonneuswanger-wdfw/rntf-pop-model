import { defaultAccess } from './fishing.ts';
import { prepareScenario } from './validation.ts';
import type { Feedback, Scenario } from './types.ts';
export const sweepAxes = [
  'effort','release','compensation','exposure','structure','deposition','adherence',
  'concentration','fidelity','recruitment-shape','redd-correlation','arrival-source','source-pulse',
] as const;
export type SweepAxis = typeof sweepAxes[number];
export const numericSweepAxes: readonly string[] = ['effort','release','deposition','adherence','concentration','fidelity','redd-correlation','arrival-source'];
export function unavailableSweep(s: Scenario, axis: SweepAxis): string | undefined {
  if ((axis === 'structure' || axis === 'compensation') && s.model.olderGrowth)
    return 'Switch off older-fish growth competition to compare age structure or move all density feedback to another stage.';
  if ((axis === 'arrival-source' || axis === 'source-pulse') && (s.population.boundary !== 'open' || s.reaches))
    return 'Outside delivery and a source pulse require an open reach with annual external exchange.';
  if (axis === 'structure' && (s.reaches || s.model.feedback !== 'recruitment'))
    return 'Comparing length stages with annual ages requires one population and recruitment feedback.';
  if (axis === 'compensation' && s.model.structure === 'age')
    return 'Comparing the location of density feedback requires length stages.';
  if (axis === 'recruitment-shape' && s.model.feedback !== 'recruitment')
    return 'Select density feedback at egg-to-autumn recruitment to compare its two shapes.';
  if ((axis === 'adherence' || axis === 'deposition') && !s.population.season)
    return 'This sweep requires a scenario with a fishing calendar.';
}
export function sweepPoints(base: Scenario, axis: SweepAxis, levels?: number[]) {
  const unavailable = unavailableSweep(base, axis);
  if (unavailable) throw new Error(unavailable);
  const make = (label: string, edit: (s: Scenario) => void) => {
    const s = structuredClone(base);
    edit(s);
    return { label, scenario: prepareScenario(s) };
  };
  if (axis === 'recruitment-shape') {
    return (['beverton-holt','ricker'] as const).map(shape => make(shape === 'ricker' ? 'Ricker' : 'Beverton–Holt', s => {s.model.recruitmentShape=shape;}));
  }
  if (axis === 'source-pulse') return [false, true].map(shared =>
    make(shared ? 'Focal reach and source' : 'Focal reach only', s => { s.population.sourceSharesPulse = shared; }));
  if (axis === 'redd-correlation' || axis === 'arrival-source') {
    const points = levels ?? (axis === 'redd-correlation' ? [0, 0.1, 0.5, 1] : [0, 0.5, 1]);
    return points.map(fraction => {
      if (!(fraction >= 0 && fraction <= 1)) throw new Error('Supply fractions between zero and one.');
      return make(100 * fraction + '%', s => {
        if (axis === 'redd-correlation') s.model.reddCorrelation = fraction;
        else s.policies[1].sourceArrivalFraction = fraction;
      });
    });
  }
  if (axis === 'concentration' || axis === 'fidelity') {
    return (levels ?? [0,.25,.5,1]).map(fraction=>{
      if (!(fraction>=0 && fraction<=1)) throw new Error('Supply pressure or annual fidelity fractions from zero through one.');
      return make(100*fraction+'%', s=>{
        if(axis==='concentration') s.policies[1].concentration=fraction;
        else s.model.access={...(s.model.access??defaultAccess),fidelity:fraction};
      });
    });
  }
  if (axis === 'deposition' || axis === 'adherence') {
    return (levels ?? [0, 0.25, 0.5, 1]).map((fraction) => {
      if (!Number.isFinite(fraction) || fraction < 0 || fraction > 1)
        throw new Error('Supply fractions from zero through one for deposition loss or advice adherence.');
      return make(100 * fraction + '%', (s) => {
        if (axis === 'deposition') s.population.season!.depositionLossPerExposure = fraction;
        else {
          const p = s.policies[1];
          if (!p.advisory)
            throw new Error(
              'Configure the alternative advice trigger and morning transfer before sweeping adherence.',
            );
          p.advisory.adherence = fraction;
        }
      });
    });
  }
  if (axis === 'effort' || axis === 'release') {
    return (levels ?? [0, 0.5, 1, 2]).map((f) => {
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
