import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  generateKeyPair,
  encryptBlock,
  decryptBlock,
  encryptText,
  decryptText,
  parseIntStrict as n,
  parseCipher,
  stringifyCipher,
  type Step,
} from './core/elgamal.ts';
import {
  runVectors,
  runExperiments,
  type Metric,
  type Vector,
  type Experiment,
} from './core/experiments.ts';
import './style.css';

const pages = [
  'Key Generation',
  'Encryption',
  'Decryption',
  'Test Vectors',
  'Security Lab',
];

const descriptions = [
  'Bentuk pasangan kunci publik dan privat, lalu telusuri setiap operasi modular.',
  'Ubah pesan menjadi pasangan ciphertext. Amati bagaimana k membentuk shared secret.',
  'Pulihkan pesan dengan private key dan invers modular.',
  'Bandingkan keluaran aktual dengan nilai referensi latihan.',
  'Uji karakteristik dan batas keamanan textbook ElGamal.',
];

function toLatex(expr: string): string {
  let s = expr
    .replace(/⁻¹/g, '^{-1}')
    .replace(/ˣ/g, '^{x}')
    .replace(/₁/g, '_1')
    .replace(/₂/g, '_2')
    .replace(/ₐ/g, '_a')
    .replace(/ᵦ/g, '_b')
    .replace(/−/g, '-')
    .replace(/×/g, ' \\times ')
    .replace(/≠/g, ' \\neq ')
    .replace(/≤/g, ' \\le ')
    .replace(/≥/g, ' \\ge ')
    .replace(/→/g, ' \\to ')
    .replace(/≡/g, ' \\equiv ')
    .replace(/′/g, "'");

  // Convert ^(expr) or ^token to ^{...}
  s = s.replace(/\^\(([^()]+(?:\([^()]*\)[^()]*)*)\)/g, '^{$1}');
  s = s.replace(/\^([a-zA-Z0-9]+)/g, '^{$1}');

  // Format (mod p) and mod
  s = s.replace(/\(mod\s+([^)]+)\)/g, '\\pmod{$1}');
  s = s.replace(/\bmod\b/g, '\\bmod');

  // Wrap Indonesian prose notes in \text{...}
  s = s.replace(/\((prima|kandidat pertama)\)/g, '\\text{($1)}');
  s = s.replace(/\bPublic key\b/g, '\\text{Public key}');
  s = s.replace(/\bprivate key\b/g, '\\text{private key}');

  return s;
}

function MathFormula({ text }: { text: string }) {
  try {
    const html = katex.renderToString(toLatex(text), {
      throwOnError: false,
      displayMode: false,
    });
    return (
      <span
        className="math-formula"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  } catch {
    return <span>{text}</span>;
  }
}

const field = (label: string, value: string, change: (v: string) => void) => (
  <label>
    {label}
    <input
      value={value}
      onChange={(e) => change(e.target.value)}
      spellCheck={false}
    />
  </label>
);

function Diagram() {
  return (
    <svg
      className="diagram"
      viewBox="0 0 280 132"
      aria-label="Diagram hubungan parameter dan ciphertext"
      role="img"
      fill="none"
      stroke="currentColor"
    >
      <ellipse cx="140" cy="66" rx="125" ry="47" strokeOpacity=".35" />
      <ellipse
        cx="140"
        cy="66"
        rx="90"
        ry="30"
        transform="rotate(-25 140 66)"
        strokeOpacity=".35"
      />
      <path
        d="M0 66H280M140 0V132"
        strokeDasharray="2 5"
        strokeOpacity=".35"
      />
      <path d="M20 14h12m-6-6v12M248 118h12m-6-6v12" />
      <circle cx="27" cy="46" r="4" className="blue" />
      <circle cx="226" cy="101" r="4" className="blue" />
      <text x="15" y="36" stroke="none">
        p, g
      </text>
      <text x="230" y="91" stroke="none">
        c₁, c₂
      </text>
      <rect
        x="81"
        y="48"
        width="118"
        height="36"
        fill="var(--bg)"
        stroke="var(--line-strong)"
      />
      <text x="140" y="70" className="formula" textAnchor="middle" stroke="none">
        gˣ mod p
      </text>
      <text x="8" y="126" stroke="none">
        FIG. 01 / ELGAMAL
      </text>
    </svg>
  );
}

function Trace({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLDivElement>(null);

  const toggle = (open: boolean) => {
    ref.current?.querySelectorAll('details').forEach((d) => {
      d.open = open;
    });
  };

  return (
    <div ref={ref}>
      {!steps.length ? (
        <div className="empty">
          Jalankan operasi untuk melihat perhitungan aktual.
        </div>
      ) : (
        <>
          <div className="trace-tools">
            <button onClick={() => toggle(true)}>Expand all</button>
            <button onClick={() => toggle(false)}>Collapse all</button>
          </div>
          {steps.map((s, i) => (
            <article className="step" key={i}>
              <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{s.title}</h3>
                {s.explanation && <p>{s.explanation}</p>}
                {s.symbolic && (
                  <div className="symbolic">
                    <MathFormula text={s.symbolic} />
                  </div>
                )}
                <code>
                  <MathFormula text={s.formula} />
                </code>
                {(s.detail.length > 0 || !!s.tables?.length) && (
                  <details open>
                    <summary>Rincian perhitungan</summary>
                    {s.detail.map((v, j) => (
                      <pre key={j}>{v}</pre>
                    ))}
                    {s.tables?.map((t, j) => (
                      <div className="table-wrap trace-table" key={j}>
                        <table>
                          <caption>{t.caption}</caption>
                          <thead>
                            <tr>
                              {t.columns.map((c) => (
                                <th key={c}>{c}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {t.rows.map((row, r) => (
                              <tr key={r}>
                                {row.map((v, c) => (
                                  <td key={c}>{v}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ))}
                  </details>
                )}
              </div>
            </article>
          ))}
        </>
      )}
    </div>
  );
}

function Metrics({ items }: { items: Metric[] }) {
  return (
    <div className="metric-grid">
      {items.map((m, i) => (
        <div
          key={i}
          className={'metric ' + (m.highlight ? 'metric-highlight' : '')}
        >
          <span className="metric-label">{m.label}</span>
          <strong>{m.value}</strong>
          {m.note && <span className="metric-note">{m.note}</span>}
        </div>
      ))}
    </div>
  );
}

function VectorResults({ rows }: { rows: Vector[] }) {
  const ref = useRef<HTMLDivElement>(null);

  const toggleAll = (open: boolean) => {
    ref.current
      ?.querySelectorAll<HTMLDetailsElement>('.vector-detail')
      .forEach((d) => {
        d.open = open;
      });
  };

  return (
    <div ref={ref} className="analysis-results">
      <div className="analysis-summary" role="status">
        <div>
          <span className="metric-label">VERIFICATION RESULT</span>
          <strong>
            {rows.filter((v) => v.pass).length}/{rows.length}{' '}
            <span>passed</span>
          </strong>
        </div>
        <p>Expected output dibandingkan dengan hasil aktual dari core ElGamal.</p>
      </div>

      <div className="trace-tools">
        <button onClick={() => toggleAll(true)}>Expand all tests</button>
        <button onClick={() => toggleAll(false)}>Collapse all tests</button>
      </div>

      {rows.map((v, i) => (
        <details key={v.name} className="vector-detail">
          <summary>
            <span className="analysis-index">0{i + 1}</span>
            <span className="vector-name">
              {v.name}
              <span className="vector-preview">
                {v.expected} → {v.actual}
              </span>
            </span>
            <span className={'status-chip ' + (v.pass ? 'pass' : 'error')}>
              {v.pass ? 'PASS' : 'FAIL'}
            </span>
          </summary>

          <div className="vector-body">
            <h3>Input parameters</h3>
            <Metrics items={v.inputs} />
            <div className="formula-strip">
              <MathFormula text={v.formula} />
            </div>

            <h3>Output comparison</h3>
            <Metrics
              items={[
                { label: 'Expected output', value: v.expected },
                {
                  label: 'Actual output',
                  value: v.actual,
                  highlight: true,
                  note: v.pass
                    ? 'Identik dengan expected'
                    : 'Tidak cocok dengan expected',
                },
              ]}
            />

            {v.expectedRaw !== v.expected && (
              <details className="raw-output">
                <summary>Raw JSON / exact comparison</summary>
                <pre>
                  Expected: {v.expectedRaw}
                  {'\n'}Actual:   {v.actualRaw}
                </pre>
              </details>
            )}

            <h3 className="trace-heading">Step-by-step trace</h3>
            <Trace steps={v.trace} />
          </div>
        </details>
      ))}
    </div>
  );
}

function ExperimentResults({ rows }: { rows: Experiment[] }) {
  return (
    <div className="analysis-results">
      <div className="analysis-summary">
        <div>
          <span className="metric-label">EXPERIMENTS EXECUTED</span>
          <strong>{String(rows.length).padStart(2, '0')}</strong>
        </div>
        <p>Parameter tetap: p = 23, g = 5, x = 6, y = 8. Semua data dummy.</p>
      </div>

      {rows.map((e, i) => (
        <article className="experiment experiment-sheet" key={e.title}>
          <div className="experiment-head">
            <span className="analysis-index">0{i + 1}</span>
            <h3>{e.title}</h3>
            <span className="status-chip">{e.category}</span>
          </div>
          <p>{e.context}</p>
          <Metrics items={e.metrics} />
          <div className="formula-strip">
            <MathFormula text={e.formula} />
          </div>
          <div className="finding">
            <span className="metric-label">TEMUAN</span>
            <strong>{e.finding}</strong>
            <p>{e.lesson}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

function Ruler() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      setProgress(max > 0 ? Math.round((scrollY / max) * 100) : 0);
    };

    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);

    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    update();

    return () => {
      removeEventListener('scroll', update);
      removeEventListener('resize', update);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="ruler" aria-hidden="true">
      {Array.from({ length: 21 }, (_, i) => (
        <div
          key={i}
          className={'ruler-tick ' + (i % 2 === 0 ? 'major' : '')}
          style={{ top: `${i * 5}%` }}
        >
          {i % 2 === 0 ? i * 5 : ''}
        </div>
      ))}
      <div className="ruler-marker" style={{ top: `${progress}%` }}>
        {String(progress).padStart(3, '0')}%
      </div>
    </div>
  );
}

function App() {
  const [theme, setTheme] = useState(() => {
    try {
      const v = localStorage.getItem('elgamal-theme');
      if (v === 'dark' || v === 'light') return v;
    } catch {}
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('elgamal-theme', theme);
    } catch {}
  }, [theme]);

  const [page, setPage] = useState(pages[0]);
  const [p, setP] = useState('23');
  const [g, setG] = useState('5');
  const [x, setX] = useState('6');
  const [y, setY] = useState('8');
  const [k, setK] = useState('3');
  const [m, setM] = useState('13');
  const [text, setText] = useState('Halo 👋');
  const [cipher, setCipher] = useState('[["10","9"]]');
  const [mode, setMode] = useState('integer');
  const [autoX, setAutoX] = useState(false);
  const [autoK, setAutoK] = useState(true);
  const [output, setOutput] = useState('');
  const [trace, setTrace] = useState<Step[]>([]);
  const [error, setError] = useState('');
  const [vectors, setVectors] = useState<ReturnType<typeof runVectors>>([]);
  const [experiments, setExperiments] = useState<
    ReturnType<typeof runExperiments>
  >([]);

  const clear = () => {
    setOutput('');
    setTrace([]);
    setError('');
  };

  const go = (next: string) => {
    setPage(next);
    clear();
    window.scrollTo(0, 0);
  };

  function perform() {
    clear();
    try {
      if (page === pages[0]) {
        const r = generateKeyPair(n(p), n(g), autoX ? undefined : n(x));
        setY(String(r.output.publicKey.y));
        setX(String(r.output.privateKey.x));
        setOutput(
          `Public key (p,g,y): (${p}, ${g}, ${r.output.publicKey.y})\nPrivate key x: ${r.output.privateKey.x}`
        );
        setTrace(r.trace);
      } else if (page === pages[1]) {
        const key = { p: n(p), g: n(g), y: n(y) };
        if (mode === 'integer') {
          const r = encryptBlock(n(m), key, autoK ? undefined : n(k));
          const c = stringifyCipher([r.output]);
          setCipher(c);
          setOutput(c);
          setTrace(r.trace);
        } else {
          const r = encryptText(text, key);
          const c = stringifyCipher(r.output);
          setCipher(c);
          setOutput(c);
          setTrace(r.trace);
        }
      } else if (page === pages[2]) {
        const blocks = parseCipher(cipher);
        const key = { p: n(p), x: n(x) };
        if (mode === 'integer') {
          if (blocks.length !== 1) {
            throw new Error('Mode integer memerlukan tepat satu blok.');
          }
          const r = decryptBlock(blocks[0], key);
          setOutput(String(r.output));
          setTrace(r.trace);
        } else {
          const r = decryptText(blocks, key);
          setOutput(r.output);
          setTrace(r.trace);
        }
      } else if (page === pages[3]) {
        setVectors(runVectors());
      } else {
        setExperiments(runExperiments());
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  function preset(textMode: boolean) {
    setP(textMode ? '257' : '23');
    setG(textMode ? '3' : '5');
    setX('6');
    setY(
      String(
        generateKeyPair(textMode ? 257n : 23n, textMode ? 3n : 5n, 6n).output
          .publicKey.y
      )
    );
    setMode(textMode ? 'text' : 'integer');
    setM('13');
    setK('3');
    setAutoX(false);
    setAutoK(textMode);
    setCipher(textMode ? '' : '[["10","9"]]');
    clear();
  }

  const change = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    clear();
  };

  return (
    <>
      <div className="shell">
        <nav className="topbar">
          <div className="brand">
            <span className="logo">∑</span>ElGamal Lab
          </div>
          <div className="navs">
            {pages.map((v, i) => (
              <button
                aria-current={page === v ? 'page' : undefined}
                className={'nav ' + (page === v ? 'active' : '')}
                key={v}
                onClick={() => go(v)}
              >
                <span>0{i + 1}</span>
                {v}
              </button>
            ))}
          </div>
          <span className="edition">LAB / 03</span>
          <button
            className="theme"
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? '☀' : '◐'}
          </button>
        </nav>

        <main>
          <div className="eyebrow">
            <strong>
              0{pages.indexOf(page) + 1} / {page}
            </strong>
            <span>PUBLIC-KEY CRYPTOGRAPHY · WORKBENCH</span>
          </div>

          <header className="hero">
            <div>
              <div className="hero-meta">PRAKTIKUM KRIPTOGRAFI / 2026</div>
              <h1>{page[0] + page.slice(1).toLowerCase()}</h1>
              <p>{descriptions[pages.indexOf(page)]}</p>
            </div>
            <Diagram />
          </header>

          <div className="toolbar">
            <span className="toolbar-label">Load preset</span>
            <button onClick={() => preset(false)}>Integer / p23</button>
            <button onClick={() => preset(true)}>UTF-8 / p257</button>
          </div>

          {page === pages[3] ? (
            <section className="panel">
              <h2>Test vector latihan</h2>
              <p>Belum merupakan test vector resmi Panduan Project.</p>
              <button className="primary" onClick={perform}>
                Run tests
              </button>
              {vectors.length > 0 && <VectorResults rows={vectors} />}
            </section>
          ) : page === pages[4] ? (
            <section className="panel">
              <h2>Security experiments</h2>
              <p>Empat eksperimen dengan parameter dan pesan dummy.</p>
              <button className="primary" onClick={perform}>
                Run experiments
              </button>
              {experiments.length > 0 && (
                <ExperimentResults rows={experiments} />
              )}
            </section>
          ) : (
            <div className="workspace">
              <section className="panel">
                <div className="panel-kicker">01 / Parameters</div>
                <h2>Input parameters</h2>

                <div className="fields">
                  {field('Prime p', p, change(setP))}
                  {page !== pages[2] && field('Generator g', g, change(setG))}
                  {page === pages[1] && field('Public key y', y, change(setY))}
                  {(page === pages[0] || page === pages[2]) &&
                    !(page === pages[0] && autoX) &&
                    field('Private key x', x, change(setX))}
                </div>

                {page === pages[0] ? (
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={autoX}
                      onChange={(e) => {
                        setAutoX(e.target.checked);
                        clear();
                      }}
                    />{' '}
                    Generate x secara acak (CSPRNG)
                  </label>
                ) : (
                  <>
                    <label>
                      Plaintext mode
                      <select
                        value={mode}
                        onChange={(e) => change(setMode)(e.target.value)}
                      >
                        <option value="integer">Integer</option>
                        <option value="text">UTF-8 text</option>
                      </select>
                    </label>

                    {page === pages[1] ? (
                      mode === 'integer' ? (
                        <>
                          {field('Plaintext m', m, change(setM))}
                          <label className="check">
                            <input
                              type="checkbox"
                              checked={autoK}
                              onChange={(e) => {
                                setAutoK(e.target.checked);
                                clear();
                              }}
                            />{' '}
                            Generate k secara acak (CSPRNG)
                          </label>
                          {!autoK &&
                            field('Ephemeral key k (manual)', k, change(setK))}
                        </>
                      ) : (
                        <label>
                          Plaintext
                          <textarea
                            value={text}
                            onChange={(e) => change(setText)(e.target.value)}
                          />
                          <small>
                            p ≥ 257 · k acak per byte · m = byte + 1
                          </small>
                        </label>
                      )
                    ) : (
                      <label>
                        Ciphertext JSON
                        <textarea
                          value={cipher}
                          onChange={(e) => change(setCipher)(e.target.value)}
                        />
                        <small>Format: [["c1","c2"]]</small>
                      </label>
                    )}
                  </>
                )}

                <button className="primary" onClick={perform}>
                  {page === pages[0]
                    ? 'Generate key pair'
                    : page === pages[1]
                      ? 'Encrypt message'
                      : 'Decrypt message'}
                </button>

                {error && (
                  <p role="alert" className="error">
                    {error}
                  </p>
                )}

                {output !== '' && (
                  <div className="result">
                    <small>OPERATION RESULT</small>
                    <pre>{output}</pre>
                    {page !== pages[2] && (
                      <button
                        onClick={() =>
                          go(page === pages[0] ? pages[1] : pages[2])
                        }
                      >
                        {page === pages[0]
                          ? 'Continue to encryption'
                          : 'Continue to decryption'}{' '}
                        →
                      </button>
                    )}
                  </div>
                )}
              </section>

              <section className="panel">
                <div className="panel-kicker">02 / Calculation log</div>
                <h2>Step-by-step trace</h2>
                <p className="muted">
                  {page === pages[0]
                    ? 'Key generation'
                    : 'Rincian blok pertama'}
                </p>
                <Trace steps={trace} />
              </section>
            </div>
          )}

          <footer>
            <span>LOCAL PROCESSING · BIGINT · FROM SCRATCH</span>
            <span>ELGAMAL LAB / V0.3</span>
          </footer>
        </main>
      </div>
      <Ruler />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
