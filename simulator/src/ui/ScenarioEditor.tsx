import { useEffect, useState } from 'react';
import type { Feedback, Gear, Scenario, Structure } from '../types';
import { ManagementInputs } from './ManagementInputs';

export type ScenarioControlProps = { scenario: Scenario; onChange: (scenario: Scenario) => void };
type Props = ScenarioControlProps & { onBoundary: (next: 'open' | 'closed') => void };
type FieldProps = {
  label: string;
  value: number;
  change: (n: number) => void;
  min?: number;
  max?: number;
  step?: string;
};
function Numeric({ label, value, change, min, max, step = 'any' }: FieldProps) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const hasRange = min !== undefined && max !== undefined;
  return (
    <label className={hasRange ? 'slider-field' : undefined}>
      <span className="field-label">{label}</span>
      {hasRange && (
        <span className="slider-track">
          <input
            aria-label={label + ' slider'}
            type="range"
            min={min}
            max={max}
            step={step === 'any' ? (max! - min!) / 100 : step}
            value={value}
            onChange={(e) => change(Number(e.target.value))}
          />
          <span className="slider-mark" style={{ left: `${((value - min!) / (max! - min!)) * 100}%` }} />
        </span>
      )}
      <input
        aria-label={label}
        type="number"
        value={draft}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          const raw = e.target.value;
          setDraft(raw);
          if (raw.trim() && Number.isFinite(Number(raw))) change(Number(raw));
        }}
        onBlur={() => setDraft(String(value))}
      />
    </label>
  );
}

function Vector({
  label,
  labels,
  values,
  change,
  max,
  step,
}: {
  label: string;
  labels: string[];
  values: number[];
  change: (i: number, v: number) => void;
  max?: number;
  step?: string;
}) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="cell-grid">
        {values.map((v, i) => (
          <Numeric
            key={i}
            label={labels[i]}
            value={v}
            change={(x) => change(i, x)}
            min={0}
            max={max}
            step={step}
          />
        ))}
      </div>
    </fieldset>
  );
}
export default function ScenarioEditor({ scenario: s, onChange, onBoundary }: Props) {
  const [arm, setArm] = useState<0 | 1>(0),
    [w, setWindow] = useState<0 | 1>(0),
    [gearIndex, setGearIndex] = useState(0);
  const [source, setSource] = useState(0);
  const b = s.biology,
    age = s.model.structure === 'age',
    network = s.reaches;
  const bands = s.population.lengthEdges.map(
    (edge, i, edges) => edge + (edges[i + 1] === undefined ? '+' : '–<' + edges[i + 1]) + ' mm',
  );
  const cells = bands.flatMap((label) => ['Female · ' + label, 'Male · ' + label]);
  const ageCells = s.age.initialAgeLength.flatMap((_, i, rows) =>
    ['Female', 'Male'].map((sex) => sex + ' · age ' + i + (i === rows.length - 1 ? '+' : '')),
  );
  const group = s.policies[arm].windows[w],
    k = Math.min(gearIndex, Math.max(0, group.length - 1)),
    gear = group[k];
  const from = Math.min(source, cells.length - 1);
  const change = (apply: (n: Scenario) => void) => {
    const n = structuredClone(s);
    apply(n);
    onChange(n);
  };
  const changeGear = (apply: (g: Gear) => void) => change((n) => apply(n.policies[arm].windows[w][k]));
  const gearFields = [
    ['overlap', 'Overlap with this gear footprint (fraction of resident fish-time, 0–1)'],
    ['vulnerability', 'Relative vulnerability by sex and fork-length band (unitless; reference = 1)'],
    ['retainLegal', 'Retention probability if legal (0–1 per landed fish)'],
    ['retainProtected', 'Retention probability if protected (0–1 per landed fish)'],
    ['releaseMortality', 'Fishing-attributable death probability per release at reference temperature (0–1)'],
  ] as const;
  const ageAxes = age && (
    <p className="editor-note">
      Use Edit JSON for the starting age and length counts, lengths at each age, and optional age-specific
      biological rates. Where supplied, age-specific rates override the corresponding length rates.
    </p>
  );
  return (
    <div className="scenario-editor">
      <ManagementInputs scenario={s} onChange={onChange} />
      <details>
        <summary>Detailed gear, retention and size-specific rates</summary>
        <div className="cell-grid">
          <label>
            Policy
            <select value={arm} onChange={(e) => setArm(Number(e.target.value) as 0 | 1)}>
              {s.policies.map((p, i) => (
                <option key={i} value={i}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Window
            <select value={w} onChange={(e) => setWindow(Number(e.target.value) as 0 | 1)}>
              <option value="0">Autumn to spawning</option>
              <option value="1">Spawning to autumn</option>
            </select>
          </label>
          <label>
            Gear
            <select value={k} onChange={(e) => setGearIndex(Number(e.target.value))}>
              {group.map((g, i) => (
                <option key={i} value={i}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {gear ? (
          <>
            <label>
              Gear name
              <input
                value={gear.name}
                onChange={(e) =>
                  changeGear((g) => {
                    g.name = e.target.value;
                  })
                }
              />
            </label>
            {gear.annualHours ? (
              <Vector
                label="Would-be angler-hours per gear in this annual window (hours/year; before closures or advice)"
                labels={gear.annualHours.map((_, i) => 'Year ' + (i + 1))}
                values={gear.annualHours}
                change={(i, v) =>
                  changeGear((g) => {
                    g.annualHours![i] = v;
                  })
                }
              />
            ) : (
              <Numeric
                label="Would-be angler-hours per gear in this annual window (hours/year; before closures or advice)"
                value={gear.hours}
                min={0}
                change={(v) =>
                  changeGear((g) => {
                    g.hours = v;
                  })
                }
              />
            )}
            <div className="cell-grid">
              <Numeric
                label="Fishing footprint length (km of stream/reach for this gear)"
                value={gear.fishedKm}
                min={0}
                change={(v) =>
                  changeGear((g) => {
                    g.fishedKm = v;
                  })
                }
              />
              <Numeric
                label="Catchability (landings per reference fish per angler-hour/km of fished water)"
                value={gear.catchability}
                min={0}
                change={(v) =>
                  changeGear((g) => {
                    g.catchability = v;
                  })
                }
              />
              {s.model.exposure === 'saturating' && (
                <Numeric
                  label="Half-saturation (vulnerable fish per fished km; density scale)"
                  value={gear.halfSaturation}
                  min={0}
                  change={(v) =>
                    changeGear((g) => {
                      g.halfSaturation = v;
                    })
                  }
                />
              )}
              {network && (
                <>
                  <label>
                    Fished reach receiving this gear&apos;s pressure (index)
                    <select
                      value={gear.reach}
                      onChange={(e) =>
                        changeGear((g) => {
                          g.reach = Number(e.target.value);
                        })
                      }
                    >
                      {network.names.map((name, i) => (
                        <option key={i} value={i}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <Numeric
                    label="Effort fraction in this reach before exchange (0–1)"
                    value={gear.firstEffortShare!}
                    min={0}
                    max={1}
                    change={(v) =>
                      changeGear((g) => {
                        g.firstEffortShare = v;
                      })
                    }
                  />
                </>
              )}
            </div>
            <fieldset>
              <legend>Legal to retain by fork length</legend>
              <div className="cell-grid">
                {gear.legal.map((v, i) => (
                  <label key={i}>
                    <input
                      type="checkbox"
                      checked={v}
                      onChange={(e) =>
                        changeGear((g) => {
                          g.legal[i] = e.target.checked;
                        })
                      }
                    />
                    {bands[i]}
                  </label>
                ))}
              </div>
            </fieldset>
            {gearFields.map(([key, label]) => (
              <Vector
                key={key}
                label={label}
                labels={cells}
                values={gear[key]}
                max={1}
                change={(i, v) =>
                  changeGear((g) => {
                    g[key][i] = v;
                  })
                }
              />
            ))}
          </>
        ) : (
          <p>This window has no fishing gear. Use Edit JSON to add a gear and its exposure.</p>
        )}
      </details>
      <details>
        <summary>Population and outcomes</summary>
        <label>
          Scenario name
          <input
            value={s.name}
            onChange={(e) =>
              change((n) => {
                n.name = e.target.value;
              })
            }
          />
        </label>
        <label>
          Taxon
          <input
            value={s.population.taxon}
            onChange={(e) =>
              change((n) => {
                n.population.taxon = e.target.value;
              })
            }
          />
        </label>
        <Numeric
          label="Accessible habitat (km)"
          value={s.population.habitatKm}
          min={0}
          change={(v) =>
            change((n) => {
              n.population.habitatKm = v;
            })
          }
        />
        <label>
          Resident movement boundary (shared focal unit)
          <select
            value={s.population.boundary}
            onChange={(e) => onBoundary(e.target.value as 'open' | 'closed')}
          >
            <option value="closed">Closed</option>
            <option value="open">Open</option>
          </select>
        </label>
        <Vector
          label="Fork length at lower band edge (mm)"
          values={s.population.lengthEdges}
          labels={bands.map((_, i) => 'Band ' + (i + 1))}
          change={(i, v) =>
            change((n) => {
              n.population.lengthEdges[i] = v;
            })
          }
        />
        <Vector
          label="Starting resident population (fish)"
          values={s.population.initial}
          labels={cells}
          step="1"
          change={(i, v) =>
            change((n) => {
              n.population.initial[i] = v;
            })
          }
        />
        {(age || network) && (
          <p className="editor-note">
            The joint starting counts in Edit JSON must sum to these length and sex counts.
          </p>
        )}
        <label>
          Assumptions and interpretation
          <textarea
            rows={3}
            value={s.assumptions}
            onChange={(e) =>
              change((n) => {
                n.assumptions = e.target.value;
              })
            }
          />
        </label>
      </details>
      <details>
        <summary>Biology and structure</summary>
        <label>
          State structure
          <select
            value={s.model.structure}
            onChange={(e) =>
              change((n) => {
                n.model.structure = e.target.value as Structure;
              })
            }
          >
            <option value="length">Length stages</option>
            <option value="age" disabled={Boolean(network) || Boolean(s.model.olderGrowth) || s.model.feedback !== 'recruitment'}>
              Annual ages
            </option>
          </select>
        </label>
        {ageAxes}
        <label>
          Compensation
          <select
            value={s.model.feedback}
            onChange={(e) =>
              change((n) => {
                n.model.feedback = e.target.value as Feedback;
              })
            }
          >
            <option value="recruitment">Egg-to-autumn recruitment</option>
            <option value="growth" disabled={age || Boolean(s.model.olderGrowth)}>
              Juvenile growth
            </option>
            <option value="juvenile-survival" disabled={age || Boolean(s.model.olderGrowth)}>
              Juvenile survival
            </option>
          </select>
        </label>
        <label>
          Fishing exposure
          <select
            value={s.model.exposure}
            onChange={(e) =>
              change((n) => {
                n.model.exposure = e.target.value as 'proportional' | 'saturating';
              })
            }
          >
            <option value="proportional">Proportional</option>
            <option value="saturating">Catch-limited</option>
          </select>
        </label>
        {(!age || !s.age.backgroundHazard) &&
          ([0, 1] as const).map((window) => (
            <Vector
              key={window}
              label={
                (window === 0 ? 'Pre-spawn' : 'Post-spawn') +
                ' background hazard (integrated cumulative hazard per fish over this window, H = −ln(background survival))'
              }
              values={b.backgroundHazard[window]}
              labels={cells}
              change={(i, v) =>
                change((n) => {
                  n.biology.backgroundHazard[window][i] = v;
                })
              }
            />
          ))}
        {(!age || !s.age.participation) && (
          <Vector
            label="Spawning participation probability (per individual in this annual spawning season)"
            labels={cells}
            values={b.participation}
            max={1}
            change={(i, v) =>
              change((n) => {
                n.biology.participation[i] = v;
              })
            }
          />
        )}
        {(!age || !s.age.fecundity) && (
          <Vector
            label="Fertilized eggs per participating female"
            labels={bands}
            values={b.fecundity}
            change={(i, v) =>
              change((n) => {
                n.biology.fecundity[i] = v;
              })
            }
          />
        )}
        <div className="cell-grid">
          <Numeric
            label="Low-density egg-to-autumn survival probability"
            value={b.eggSurvival}
            min={0}
            max={1}
            change={(v) =>
              change((n) => {
                n.biology.eggSurvival = v;
              })
            }
          />
          <Numeric
            label="Maximum mean autumn recruits per cohort per resident habitat km"
            value={b.capacityPerKm}
            min={0}
            change={(v) =>
              change((n) => {
                n.biology.capacityPerKm = v;
              })
            }
          />
        </div>
        {s.model.feedback !== 'recruitment' && (
          <div className="cell-grid">
            <Numeric
              label="Reference fertilized eggs per brood, whole resident population"
              value={b.referenceEggs}
              min={0}
              change={(v) =>
                change((n) => {
                  n.biology.referenceEggs = v;
                })
              }
            />
            <Numeric
              label="Reference juveniles in selected bands per resident habitat km"
              value={b.referenceDensity}
              min={0}
              change={(v) =>
                change((n) => {
                  n.biology.referenceDensity = v;
                })
              }
            />
            {s.model.feedback === 'growth' ? (
              <Numeric
                label="Growth crowding coefficient (habitat km/juvenile, at end of post-spawn window)"
                value={b.growthSlope}
                min={0}
                change={(v) =>
                  change((n) => {
                    n.biology.growthSlope = v;
                  })
                }
              />
            ) : (
              <Numeric
                label="Change in pre-spawn log background hazard per extra juvenile/starting habitat km"
                value={b.survivalSlope}
                change={(v) =>
                  change((n) => {
                    n.biology.survivalSlope = v;
                  })
                }
              />
            )}
          </div>
        )}
        {!age && (
          <>
            <label>
              Growth from length and sex
              <select value={from} onChange={(e) => setSource(Number(e.target.value))}>
                {cells.map((name, i) => (
                  <option key={i} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <Vector
              label="Probability of each destination length at next autumn (rows sum to 1)"
              labels={bands}
              values={b.growth[from]}
              max={1}
              change={(i, v) =>
                change((n) => {
                  n.biology.growth[from][i] = v;
                })
              }
            />
          </>
        )}
      </details>
      <details>
        <summary>Environment, disturbance and movement</summary>
        {s.environment.history ? (
          <p>The supplied year-by-year environment is active. Edit its values in Edit JSON.</p>
        ) : (
          <Numeric
            label="Environmental correlation between adjacent years (unitless, −1 to 1)"
            value={s.environment.phi}
            min={-1}
            max={1}
            change={(v) =>
              change((n) => {
                n.environment.phi = v;
              })
            }
          />
        )}
        <Numeric
          label="Annual disturbance probability (per projection year)"
          value={b.disturbanceProbability}
          min={0}
          max={1}
          change={(v) =>
            change((n) => {
              n.biology.disturbanceProbability = v;
            })
          }
        />
        <Vector
          label="Survival during a disturbance (probability, conditional on disturbance)"
          labels={age ? ageCells : cells}
          values={age ? s.age.disturbanceSurvival : b.disturbanceSurvival}
          max={1}
          change={(i, v) =>
            change((n) => {
              (age ? n.age : n.biology).disturbanceSurvival[i] = v;
            })
          }
        />
        {network ? (
          <p>
            Movement and arrivals occur within both fishing windows. Edit reach transfers, arrivals and
            nursery shares in Edit JSON.
          </p>
        ) : (
          s.population.boundary === 'open' && (
            <>
              <Vector
                label="Live emigration probability (per post-fishing survivor per year, by fork length and sex)"
                labels={cells}
                values={b.emigration}
                max={1}
                change={(i, v) =>
                  change((n) => {
                    n.biology.emigration[i] = v;
                  })
                }
              />
              {s.arrivalHistory ? (
                <p>The supplied arrival counts by year are active. Edit them in Edit JSON.</p>
              ) : (
                <Vector
                  label="Mean resident immigrants per autumn (fish per whole focal unit per year, by class)"
                  labels={age ? ageCells : cells}
                  values={age ? s.age.arrivals : b.arrivals}
                  change={(i, v) =>
                    change((n) => {
                      (age ? n.age : n.biology).arrivals[i] = v;
                    })
                  }
                />
              )}
            </>
          )
        )}
      </details>
      <details>
        <summary>Run settings</summary>
        <div className="cell-grid">
          {(
            [
              ['threshold', 'Spawner threshold (female spawners; fish)'],
              ['years', 'Projection years (1–100)'],
              ['outer', 'Outer draws'],
              ['inner', 'Inner trajectories per outer draw'],
            ] as const
          ).map(([key, label]) => (
            <Numeric
              key={key}
              label={label}
              min={1}
              value={s.run[key]}
              max={key === 'years' ? 100 : undefined}
              step="1"
              change={(v) =>
                change((n) => {
                  n.run[key] = v;
                })
              }
            />
          ))}
        </div>
        <label>
          Minimum catchable fork-length class
          <select
            value={s.run.largeBand}
            onChange={(e) =>
              change((n) => {
                n.run.largeBand = Number(e.target.value);
              })
            }
          >
            {bands.map((name, i) => (
              <option value={i} key={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Seed (16 hexadecimal digits)
          <input
            value={s.run.seed}
            onChange={(e) =>
              change((n) => {
                n.run.seed = e.target.value;
              })
            }
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={s.run.drawLandings}
            onChange={(e) =>
              change((n) => {
                n.run.drawLandings = e.target.checked;
              })
            }
          />
          Draw landing events
        </label>
      </details>
    </div>
  );
}
