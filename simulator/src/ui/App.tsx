import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { exampleScenario, preset, prepareScenario, withBoundary } from '../scenario';
import { parseRunResult, parseSweep, type SavedSweep } from '../files';
import { save } from './download';
import type { RunResult, Scenario } from '../types';
import { docLink } from '../docs';
import Results from './Results';
import ScenarioOverview from './ScenarioOverview';
import BiologyPanel, { LifeCycle } from './BiologyPanel';
import { PressurePanel } from './PressurePanel';
import ScenarioEditor from './ScenarioEditor';
import BoundaryControls from './BoundaryControls';
import { PolicyQuickControls, ParameterReferences } from './ManagementInputs';
import Sensitivity from './Sensitivity';
import './styles.css';

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'trout';

const destinations = {
  Projection: 'projection',
  Biology: 'biology',
  'Fishing pressure': 'pressure',
  Sensitivity: 'sensitivity',
  'All inputs': 'inputs',
} as const;
type Tab = keyof typeof destinations;
const tabs = Object.keys(destinations) as Tab[];
const hashTab = () => tabs.find((t) => destinations[t] === window.location.hash.slice(1));
export default function App() {
  const [scenario, setScenario] = useState(exampleScenario),
    [tab, selectTab] = useState<Tab>(() => hashTab() ?? 'Projection');
  const setTab = (t: Tab) => {
    selectTab(t);
    if (t === 'Sensitivity') setSweepSeen(true);
    if (window.location.hash !== '#' + destinations[t])
      window.history.pushState(null, '', '#' + destinations[t]);
  };
  useEffect(() => {
    const update = () => {
      const target = hashTab();
      if (target) {
        selectTab(target);
        if (target === 'Sensitivity') setSweepSeen(true);
      }
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const [openedSweep, setOpenedSweep] = useState<SavedSweep | null>(null),
    [sweepSeen, setSweepSeen] = useState(tab === 'Sensitivity');
  const [presetId, setPresetId] = useState('connected'),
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
  const exchangeCache = useRef<Scenario | null>(null);
  const clearExchangeCache = () => {
    exchangeCache.current = null;
  };
  const changed = (s: Scenario) => {
    setScenario(s);
    setPresetId('custom');
    setError('');
    setNotice('');
  };
  const onBoundary = (next: 'open' | 'closed') => {
    if (next === 'closed') {
      // Editors replace each draft, so this snapshot keeps the original class definitions.
      exchangeCache.current = scenario;
      changed(withBoundary(scenario, 'closed'));
      return;
    }
    const restored = withBoundary(scenario, 'open');
    const cached = exchangeCache.current;
    const sameCells = cached &&
      JSON.stringify(cached.population.lengthEdges) === JSON.stringify(restored.population.lengthEdges);
    if (cached && sameCells) {
      restored.biology.emigration = [...cached.biology.emigration];
      if (!cached.reaches && !restored.reaches) {
        restored.population.sourceSharesPulse = cached.population.sourceSharesPulse;
        restored.policies.forEach((p, arm) => {
          p.sourceArrivalFraction = cached.policies[arm].sourceArrivalFraction;
        });
      }
      restored.biology.arrivals = [...cached.biology.arrivals];
      if (cached.age.arrivals.length === restored.age.arrivals.length)
        restored.age.arrivals = [...cached.age.arrivals];
      if (cached.model.structure === restored.model.structure && cached.arrivalHistory?.length === restored.run.years)
        restored.arrivalHistory = structuredClone(cached.arrivalHistory);
      if (restored.reaches && cached.reaches &&
          JSON.stringify(restored.reaches.names) === JSON.stringify(cached.reaches.names)) {
        restored.reaches.windows.forEach((window, w) => {
          const original = cached.reaches!.windows[w];
          window.arrivals = structuredClone(original.arrivals);
          window.transition = structuredClone(original.transition);
        });
      }
    }
    exchangeCache.current = null;
    changed(restored);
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
      const next = prepareScenario(JSON.parse(json));
      clearExchangeCache();
      changed(next);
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
        clearExchangeCache();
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
    clearExchangeCache();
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
        clearExchangeCache();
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
        clearExchangeCache();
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
  const canResume =
    !active && !stale && result !== null && result.completedBlocks < result.scenario.run.outer;
  const filename = slug(scenario.name);
  return (
    <div className="app-shell">
      <header className="masthead">
        <div className="mast-inner">
          <a className="brand" href="#workspace" aria-label="Resident Trout Population Simulator workspace">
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
            <h1>Resident Trout Population Simulator</h1>
            <p>Compare resident persistence, catchable trout and landings under two fishing policies.</p>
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
              <button key={t} aria-current={tab === t ? 'page' : undefined} onClick={() => setTab(t)}>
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
                  clearExchangeCache();
                  setScenario(preset(v));
                  setError('');
                  setJsonOpen(false);
                  setNotice('');
                }}
              >
                {presetId === 'custom' && <option value="custom">Edited scenario</option>}
                <option value="connected">Connected reach · fishing seasons</option>
                <option value="isolated">Isolated population · fishing seasons</option>
                <option value="length-limit">Length-limit comparison</option>
                <option value="dense">Low effort, high density</option>
                <option value="zero">No-angling comparison</option>
                <option value="refuge">Fished reach and refuge</option>
              </select>
            </label>
            <div className="context-line">
              <span>{scenario.population.habitatKm} km habitat</span>
              <span>{scenario.population.boundary === 'open' ? 'open to resident exchange' : 'closed resident boundary'}</span>
            </div>
            <p className="assumption">{scenario.assumptions}</p>
            <PolicyQuickControls scenario={scenario} onChange={changed} />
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
                <ScenarioOverview scenario={result?.scenario ?? scenario} result={result} />
                <BoundaryControls scenario={scenario} onChange={changed} onBoundary={onBoundary} showInputs={() => setTab('All inputs')} />
                <Results result={result} />
                <div className="mechanism-peek">
                  <div className="peek-head">
                    <h2>One generation to the next</h2>
                    <a
                      href="#biology"
                      onClick={(e) => {
                        e.preventDefault();
                        setTab('Biology');
                      }}
                    >
                      Explore biological curves →
                    </a>
                  </div>
                  <LifeCycle s={result?.scenario ?? scenario} />
                  <p>
                    Fishing hours apply to each gear’s fished length in one pre- or post-spawning window. The
                    resident population spans {(result?.scenario ?? scenario).population.habitatKm} km.{' '}
                    <a
                      href="#pressure"
                      onClick={(e) => {
                        e.preventDefault();
                        setTab('Fishing pressure');
                      }}
                    >
                      See and adjust the distribution of hours →
                    </a>
                  </p>
                </div>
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
            {(tab === 'Biology' || tab === 'Fishing pressure') &&
              (scenarioKey ? (
                tab === 'Biology' ? (
                  <BiologyPanel scenario={scenario} onChange={changed} />
                ) : (
                  <PressurePanel scenario={scenario} onChange={changed} />
                )
              ) : (
                <p role="status">
                  Complete the scenario inputs to display curves and effort densities.{' '}
                  <button className="text-button" onClick={() => setTab('All inputs')}>
                    Edit inputs
                  </button>
                </p>
              ))}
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
                  <ScenarioEditor scenario={scenario} onChange={changed} onBoundary={onBoundary} />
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
      <ParameterReferences />
      <footer>
        <span>Resident Trout Population Simulator</span>
        <a href={docLink('guide')} target="_blank" rel="noreferrer">
          Simulator guide ↗
        </a>
        <a href={docLink('plan')} target="_blank" rel="noreferrer">
          Stage plan and field checks
        </a>
        <a href={docLink('methods')} target="_blank" rel="noreferrer">
          Methods &amp; implementation ↗
        </a>
      </footer>
    </div>
  );
}
