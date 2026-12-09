import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { exampleScenario, prepareScenario } from '../scenario';
import { parseRunResult, parseSweep, type SavedSweep } from '../files';
import { save } from './download';
import type { RunResult, Scenario } from '../types';
import { docLink } from '../docs';
import Results from './Results';
import ScenarioEditor from './ScenarioEditor';
import Sensitivity from './Sensitivity';
import './styles.css';

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'trout';
function preset(which: string): Scenario {
  const s = exampleScenario();
  if (which === 'open') {
    s.name = 'Open tributary';
    s.population.boundary = 'open';
    s.biology.emigration = [0.08, 0.08, 0.05, 0.05, 0.02, 0.02];
    s.biology.arrivals = [1, 1, 0.35, 0.35, 0.15, 0.15];
    s.age.arrivals = [1, 1, 0.25, 0.25, 0.15, 0.15, 0.1, 0.1];
  } else if (which === 'dense') {
    s.name = 'Low effort, high density';
    s.population.initial = s.population.initial.map((n) => n * 3);
    s.age.initialAgeLength = s.age.initialAgeLength.map((row) => row.map((n) => n * 3));
    s.policies.forEach((p) =>
      p.windows.forEach((w) =>
        w.forEach((g) => {
          g.hours *= 0.12;
        }),
      ),
    );
  } else if (which === 'refuge') {
    s.name = 'Fished reach and refuge';
    const first = s.population.initial.map((n) => Math.floor((2 * n) / 3)),
      second = s.population.initial.map((v, c) => v - first[c]);
    const w = () => ({
      firstHazardShare: 0.5,
      transition: [
        [0.8, 0.2, 0],
        [0.3, 0.7, 0],
      ].map((row) => s.population.initial.map(() => [...row])),
      arrivals: [first.map(() => 0), second.map(() => 0)],
    });
    s.reaches = {
      names: ['Fished reach', 'Unfished refuge'],
      habitatKm: [1.6, 0.8],
      initial: [first, second],
      recruitmentShare: first.map(() => [2 / 3, 1 / 3]),
      windows: [w(), w()],
    };
    s.policies.forEach((p) =>
      p.windows.forEach((w) =>
        w.forEach((g) => {
          g.reach = 0;
          g.firstEffortShare = 0.5;
        }),
      ),
    );
  } else if (which === 'zero') {
    s.name = 'No-angling comparison';
    s.policies[1].name = 'Zero effort';
    s.policies[1].windows.forEach((w) =>
      w.forEach((g) => {
        g.hours = 0;
      }),
    );
  }
  return s;
}
type Tab = 'Projection' | 'Sensitivity' | 'All inputs';
const tabs: Tab[] = ['Projection', 'Sensitivity', 'All inputs'];
function NumberSetting({
  label,
  value,
  change,
}: {
  label: string;
  value: number;
  change: (n: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  return (
    <label>
      {label}
      <input
        type="number"
        min="0"
        step="any"
        value={draft}
        onChange={(e) => {
          const text = e.target.value;
          setDraft(text);
          if (text.trim() && Number.isFinite(Number(text))) change(Number(text));
        }}
        onBlur={() => setDraft(String(value))}
      />
    </label>
  );
}
function ruleOf(s: Scenario, i: number) {
  const gears = s.policies[i].windows.flat(),
    J = s.population.lengthEdges.length;
  if (!gears.length) return 'custom';
  for (const kind of ['release', 'large', 'above', 'all']) {
    const yes = (b: number) =>
      kind === 'all' || (kind === 'large' && b === J - 1) || (kind === 'above' && b > 0);
    if (gears.every((g) => g.legal.every((v, b) => v === yes(b)))) return kind;
  }
  return 'custom';
}
export default function App() {
  const [scenario, setScenario] = useState(exampleScenario),
    [tab, setTab] = useState<Tab>('Projection');
  const [openedSweep, setOpenedSweep] = useState<SavedSweep | null>(null),
    [sweepSeen, setSweepSeen] = useState(false);
  const [presetId, setPresetId] = useState('headwater'),
    [result, setResult] = useState<RunResult | null>(null);
  const [active, setActive] = useState(false),
    [cancelling, setCancelling] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState('');
  const [json, setJson] = useState(''),
    [jsonOpen, setJsonOpen] = useState(false);
  const sequence = useRef(0),
    worker = useRef<Worker | null>(null),
    input = useRef<HTMLInputElement>(null);
  const changed = (s: Scenario) => {
    setScenario(s);
    setPresetId('custom');
    setError('');
    setNotice('');
  };
  const scenarioKey = useMemo(() => {
    try {
      return JSON.stringify(prepareScenario(scenario));
    } catch {
      return null;
    }
  }, [scenario]);
  const stale = result !== null && JSON.stringify(result.scenario) !== scenarioKey;
  const stop = useCallback(() => {
    sequence.current++;
    worker.current?.terminate();
    worker.current = null;
    setActive(false);
    setCancelling(false);
  }, []);
  const start = useCallback(
    (candidate: Scenario, resume?: RunResult) => {
      let prepared: Scenario;
      try {
        prepared = prepareScenario(candidate);
      } catch (e) {
        setError(String((e as Error).message));
        return;
      }
      stop();
      setError('');
      setNotice('');
      setActive(true);
      setCancelling(false);
      const id = sequence.current;
      try {
        const w = new Worker(new URL('../worker.ts', import.meta.url), { type: 'module' });
        worker.current = w;
        const failed = (message: string) => {
          if (sequence.current === id) {
            setError(message);
            stop();
          }
        };
        w.onerror = (e) => failed(e.message || 'The browser worker stopped before returning a result.');
        w.onmessage = (e) => {
          const msg = e.data;
          if (sequence.current !== id || msg.id !== id) return;
          if (msg.type === 'error') return failed(msg.message);
          if (msg.type === 'progress' || msg.type === 'result') setResult(msg.result);
          if (msg.type === 'result') {
            setNotice(msg.result.status === 'cancelled' ? 'Cancelled at the last complete block.' : '');
            stop();
          }
        };
        w.postMessage({ type: 'run', id, scenario: prepared, resume });
      } catch (e) {
        stop();
        setError((e as Error).message);
      }
    },
    [stop],
  );
  useEffect(() => {
    start(exampleScenario());
    return () => {
      sequence.current++;
      worker.current?.terminate();
    };
  }, [start]);
  const cancel = () => {
    if (active) {
      setCancelling(true);
      worker.current?.postMessage({ type: 'cancel', id: sequence.current });
    }
  };
  const applyJson = () => {
    try {
      changed(prepareScenario(JSON.parse(json)));
      setJsonOpen(false);
      setNotice('Scenario applied. Run the projection to see its effects.');
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const runDisplayed = () => {
    try {
      const usingJson = tab === 'All inputs' && jsonOpen;
      const next = prepareScenario(usingJson ? JSON.parse(json) : scenario);
      if (usingJson) {
        changed(next);
        setJsonOpen(false);
      }
      setTab('Projection');
      start(next);
      if (window.matchMedia('(max-width:700px)').matches)
        document.getElementById('workspace')?.scrollIntoView();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const showSaved = (saved: RunResult) => {
    stop();
    setScenario(saved.scenario);
    setResult(saved);
    setTab('Projection');
    setPresetId('custom');
    setNotice('Opened the saved result.');
    setError('');
  };
  const open = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const data = JSON.parse((await f.text()).replace(/^\uFEFF/, ''));
      if (data?.format === 'rntf-sweep-v1') {
        const sweep = parseSweep(data);
        stop();
        setScenario(sweep.scenario);
        setOpenedSweep(sweep);
        setSweepSeen(true);
        setTab('Sensitivity');
        setNotice('Opened the saved sensitivity sweep.');
        setError('');
      } else if (data?.format === 'rntf-result-v1') {
        showSaved(parseRunResult(data));
      } else {
        const draft = prepareScenario(data);
        stop();
        setScenario(draft);
        setTab('Projection');
        setNotice('Scenario opened. Run it to update the results.');
        setError('');
      }
      setPresetId('custom');
      setJsonOpen(false);
    } catch (ex) {
      setError('Open file · ' + (ex as Error).message);
    }
  };
  const edit = (fn: (next: Scenario) => void) => {
    const n = structuredClone(scenario);
    fn(n);
    changed(n);
  };
  const canResume =
    !active && !stale && result !== null && result.completedBlocks < result.scenario.run.outer;
  const filename = slug(scenario.name);
  const names = ['Current rule', 'Alternative'];
  return (
    <div className="app-shell">
      <header className="masthead">
        <div className="mast-inner">
          <a className="brand" href="#workspace" aria-label="Resident trout workspace">
            <span className="brand-mark" aria-hidden="true">
              ≈
            </span>
            Resident trout
          </a>
          <span className="brand-context">Washington streams</span>
          <nav aria-label="Resources">
            <a href={docLink('intent')} target="_blank" rel="noreferrer">
              Model documentation <span aria-hidden="true">↗</span>
            </a>
            <button className="utility" onClick={() => input.current?.click()}>
              Open file
            </button>
            <input ref={input} type="file" accept=".json,application/json" hidden onChange={open} />
          </nav>
        </div>
      </header>
      <main id="workspace" className="workspace">
        <section className="page-heading">
          <div>
            <h1>Population explorer</h1>
            <p>Compare how two fishing rules shape a resident trout population.</p>
          </div>
          <div className="species-art" aria-hidden="true">
            {/* local illustration is installed with its source attribution */}
            <img
              src={import.meta.env.BASE_URL + 'cutthroat.png'}
              alt=""
              onError={(e) => {
                e.currentTarget.hidden = true;
              }}
            />
          </div>
        </section>
        <div className="workspace-line">
          <nav className="app-tabs" aria-label="Workspace views">
            {tabs.map((t) => (
              <button
                key={t}
                aria-current={tab === t ? 'page' : undefined}
                onClick={() => {
                  setTab(t);
                  if (t === 'Sensitivity') setSweepSeen(true);
                }}
              >
                {t}
              </button>
            ))}
          </nav>
          <div className="workspace-actions">
            <span className="run-count" role="status">
              <i className={active ? 'working' : ''} />
              {active
                ? cancelling
                  ? 'Cancelling'
                  : 'Running projection'
                : result?.status === 'cancelled'
                  ? 'Partial result'
                  : result
                    ? 'Result available'
                    : 'Ready'}
            </span>
            {canResume && (
              <button className="secondary" onClick={() => start(scenario, result)}>
                Resume saved run
              </button>
            )}
            <button
              className="primary"
              disabled={cancelling}
              onClick={() => (active ? cancel() : runDisplayed())}
            >
              {active ? (cancelling ? 'Cancelling…' : 'Cancel run') : 'Run projection'}
              <span aria-hidden="true">{active ? '■' : '→'}</span>
            </button>
          </div>
        </div>
        {error && (
          <div role="alert" className="alert">
            <strong>Check the input</strong>
            <span>{error}</span>
            <button aria-label="Dismiss error" onClick={() => setError('')}>
              ×
            </button>
          </div>
        )}
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
        <div className="work-grid">
          <aside id="policy-inputs" className="input-panel">
            <div className="rail-heading">
              <div className="kicker">Scenario</div>
              <h2>{scenario.name}</h2>
            </div>
            <label>
              Starting example
              <select
                aria-label="Starting example"
                value={presetId}
                onChange={(e) => {
                  const v = e.target.value;
                  setPresetId(v);
                  setScenario(preset(v));
                  setError('');
                  setJsonOpen(false);
                  setNotice('');
                }}
              >
                {presetId === 'custom' && <option value="custom">Edited scenario</option>}
                <option value="headwater">Headwater reference</option>
                <option value="open">Open tributary</option>
                <option value="dense">Low effort, high density</option>
                <option value="zero">No-angling comparison</option>
                <option value="refuge">Fished reach and refuge</option>
              </select>
            </label>
            <div className="context-line">
              <span>{scenario.population.habitatKm} km habitat</span>
              <span>{scenario.population.boundary} population</span>
            </div>
            <p className="assumption">{scenario.assumptions}</p>
            <h3 className="rail-subhead">Fishing policies</h3>
            {([0, 1] as const).map((i) => {
              const p = scenario.policies[i],
                oneGear = p.windows.every((w) => w.length === 1 && !w[0].annualHours);
              return (
                <fieldset className={'policy-box arm-' + i} key={i}>
                  <legend>
                    <i className="dot" />
                    {names[i]}
                  </legend>
                  <label>
                    Legal retention
                    <select
                      aria-label={names[i] + ' legal retention'}
                      value={ruleOf(scenario, i)}
                      onChange={(e) => {
                        const value = e.target.value;
                        edit((n) => {
                          const pol = n.policies[i];
                          pol.windows.forEach((w) =>
                            w.forEach((g) => {
                              g.legal = g.legal.map(
                                (_, b) =>
                                  value === 'all' ||
                                  (value === 'large' && b === g.legal.length - 1) ||
                                  (value === 'above' && b > 0),
                              );
                            }),
                          );
                          pol.name =
                            i === 0
                              ? 'Current rule'
                              : value === 'release'
                                ? 'Catch and release'
                                : value === 'large'
                                  ? 'Large-fish retention'
                                  : value === 'all'
                                    ? 'All sizes legal'
                                    : 'Alternative rule';
                        });
                      }}
                    >
                      <option value="release">Release all sizes</option>
                      {scenario.population.lengthEdges.length > 1 && (
                        <option value="above">
                          Above first band (≥{scenario.population.lengthEdges[1]} mm)
                        </option>
                      )}
                      <option value="large">
                        Largest band only (≥{scenario.population.lengthEdges.at(-1)} mm)
                      </option>
                      <option value="all">All sizes legal</option>
                      {ruleOf(scenario, i) === 'custom' && (
                        <option value="custom">Custom by band or window</option>
                      )}
                    </select>
                  </label>
                  {oneGear && (
                    <div className="hours-pair">
                      {([0, 1] as const).map((w) => (
                        <NumberSetting
                          key={w}
                          label={w === 0 ? 'Pre-spawn hours' : 'Post-spawn hours'}
                          value={p.windows[w][0].hours}
                          change={(v) =>
                            edit((n) => {
                              n.policies[i].windows[w][0].hours = v;
                            })
                          }
                        />
                      ))}
                    </div>
                  )}
                </fieldset>
              );
            })}
            <div className="rail-run">
              <div className="run-facts">
                <span>{scenario.run.years} years</span>
                <span>{(scenario.run.outer * scenario.run.inner).toLocaleString()} pairs</span>
              </div>

              <button className="text-button" onClick={() => setTab('All inputs')}>
                Edit all inputs <span aria-hidden="true">↗</span>
              </button>
            </div>
            <div className="rail-files">
              <button
                onClick={() => {
                  try {
                    save(prepareScenario(scenario), filename + '-scenario.json');
                    setError('');
                  } catch (e) {
                    setError((e as Error).message);
                  }
                }}
              >
                Save scenario
              </button>
              <button
                disabled={!result || result.status === 'progress'}
                onClick={() => result && save(result, slug(result.scenario.name) + '-result.json')}
              >
                Save result
              </button>
            </div>
          </aside>
          <div className="work-body">
            {stale && tab === 'Projection' && (
              <div className="stale" role="status">
                Inputs have changed. The displayed result uses the previous settings.
              </div>
            )}
            {tab === 'Projection' && (
              <>
                <Results result={result} />
                {result && (
                  <>
                    <div className="receipt">
                      <strong>{result.completedPairs.toLocaleString()} completed pairs</strong>
                      <span>
                        {result.completedBlocks.toLocaleString()} outer blocks · seed{' '}
                        {result.scenario.run.seed}
                      </span>
                      <span>
                        {result.scenario.model.structure === 'age' ? 'Annual ages' : 'Length stages'}
                      </span>
                    </div>
                    <details className="run-info">
                      <summary>Run details and assumptions</summary>
                      <p>{result.scenario.assumptions}</p>
                      <dl>
                        <dt>Model engine</dt>
                        <dd>{result.identity.engine}</dd>
                        <dt>Scientific specification</dt>
                        <dd>{result.identity.specification}</dd>
                        <dt>Scenario preparation</dt>
                        <dd>{result.identity.preparation}</dd>
                        <dt>Random number generator and sampler</dt>
                        <dd>
                          {result.identity.rng} · {result.identity.sampler}
                        </dd>
                        <dt>Evidence revision</dt>
                        <dd>{result.scenario.evidence.revision}</dd>
                        <dt>Evidence references</dt>
                        <dd>{result.scenario.evidence.references.join(', ') || 'None supplied'}</dd>
                      </dl>
                    </details>
                  </>
                )}
              </>
            )}
            {sweepSeen && (
              <div hidden={tab !== 'Sensitivity'}>
                <Sensitivity scenario={scenario} opened={openedSweep} inspect={showSaved} />
              </div>
            )}
            {tab === 'All inputs' && (
              <section className="all-inputs">
                <div className="section-intro">
                  <div>
                    <h2>Model inputs</h2>
                    <p>Biology, fishing exposure and simulation settings for this population.</p>
                  </div>
                  <button
                    className="utility"
                    onClick={() => {
                      setJsonOpen(!jsonOpen);
                      setJson(JSON.stringify(scenario, null, 2));
                      setError('');
                    }}
                  >
                    {jsonOpen ? 'Use form' : 'Edit JSON'}
                  </button>
                </div>
                {jsonOpen ? (
                  <div className="json-panel">
                    <label>
                      Versioned scenario JSON
                      <textarea spellCheck={false} value={json} onChange={(e) => setJson(e.target.value)} />
                    </label>
                    <button className="primary" onClick={applyJson}>
                      Apply JSON
                    </button>
                  </div>
                ) : (
                  <ScenarioEditor scenario={scenario} onChange={changed} />
                )}
                <div className="docs-row">
                  <a href={docLink('law')} target="_blank" rel="noreferrer">
                    Projection law ↗
                  </a>
                  <a href={docLink('evidence')} target="_blank" rel="noreferrer">
                    Parameter evidence ↗
                  </a>
                </div>
              </section>
            )}
          </div>
        </div>
      </main>
      <footer>
        <span>Washington resident native trout population model</span>
        <a href={docLink('guide')} target="_blank" rel="noreferrer">
          Using the explorer ↗
        </a>
        <a href={docLink('methods')} target="_blank" rel="noreferrer">
          Methods &amp; implementation ↗
        </a>
      </footer>
    </div>
  );
}
