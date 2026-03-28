import { useState, useEffect, useRef } from "react";

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0a0e14;
    --surface: #111820;
    --surface2: #162030;
    --border: #1e2d40;
    --accent: #00d4ff;
    --accent2: #ff4757;
    --accent3: #2ed573;
    --warn: #ffa502;
    --text: #c8d6e5;
    --text-dim: #5a7a9a;
    --mono: 'IBM Plex Mono', monospace;
    --sans: 'IBM Plex Sans', sans-serif;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--sans); }

  .app { min-height: 100vh; display: flex; flex-direction: column; }

  .header {
    border-bottom: 1px solid var(--border);
    padding: 20px 40px;
    display: flex;
    align-items: center;
    gap: 16px;
    background: var(--surface);
  }

  .header-logo {
    width: 36px; height: 36px;
    background: var(--accent);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
  }

  .header h1 {
    font-family: var(--mono);
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--accent);
  }

  .header p { font-size: 12px; color: var(--text-dim); font-family: var(--mono); margin-top: 2px; }

  .header-badge {
    margin-left: auto;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--text-dim);
    border: 1px solid var(--border);
    padding: 4px 10px;
    border-radius: 4px;
  }

  .main {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0;
    height: calc(100vh - 77px);
  }

  .panel { padding: 32px; overflow-y: auto; border-right: 1px solid var(--border); }
  .panel:last-child { border-right: none; }

  .panel-label {
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.15em;
    color: var(--text-dim);
    text-transform: uppercase;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .panel-label::after { content: ''; flex: 1; height: 1px; background: var(--border); }

  textarea {
    width: 100%;
    height: 280px;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 8px;
    color: var(--text);
    font-family: var(--mono);
    font-size: 12px;
    line-height: 1.7;
    padding: 16px;
    resize: none;
    outline: none;
    transition: border-color 0.2s;
  }

  textarea:focus { border-color: var(--accent); }
  textarea::placeholder { color: var(--text-dim); }

  .samples { margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap; }

  .sample-btn {
    font-family: var(--mono);
    font-size: 10px;
    padding: 5px 10px;
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 4px;
    color: var(--text-dim);
    cursor: pointer;
    transition: all 0.15s;
    letter-spacing: 0.05em;
  }

  .sample-btn:hover { border-color: var(--accent); color: var(--accent); }

  .analyze-btn {
    margin-top: 20px;
    width: 100%;
    padding: 14px;
    background: var(--accent);
    color: var(--bg);
    border: none;
    border-radius: 8px;
    font-family: var(--mono);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.08em;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .analyze-btn:hover:not(:disabled) { background: #00b8e0; transform: translateY(-1px); }
  .analyze-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

  .spinner {
    width: 14px; height: 14px;
    border: 2px solid rgba(0,0,0,0.2);
    border-top-color: var(--bg);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  .empty-state {
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; height: 100%; gap: 12px; color: var(--text-dim);
  }

  .empty-icon { font-size: 48px; opacity: 0.3; }
  .empty-state p { font-family: var(--mono); font-size: 12px; text-align: center; line-height: 1.8; }

  .result-card {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 10px;
    overflow: hidden;
    margin-bottom: 16px;
    animation: fadeUp 0.3s ease;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .threat-header {
    padding: 16px 20px;
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid var(--border);
  }

  .threat-score { font-family: var(--mono); font-size: 28px; font-weight: 600; line-height: 1; }
  .threat-label { font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; margin-top: 3px; }

  .threat-verdict {
    margin-left: auto;
    font-family: var(--mono);
    font-size: 11px;
    padding: 5px 12px;
    border-radius: 4px;
    font-weight: 600;
    letter-spacing: 0.08em;
  }

  .verdict-danger { background: rgba(255,71,87,0.15); color: var(--accent2); border: 1px solid rgba(255,71,87,0.3); }
  .verdict-warn { background: rgba(255,165,2,0.15); color: var(--warn); border: 1px solid rgba(255,165,2,0.3); }
  .verdict-safe { background: rgba(46,213,115,0.15); color: var(--accent3); border: 1px solid rgba(46,213,115,0.3); }

  .flags-list { padding: 16px 20px; display: flex; flex-direction: column; gap: 10px; }

  .flag-item { display: flex; gap: 10px; align-items: flex-start; }

  .flag-icon {
    width: 20px; height: 20px; border-radius: 4px;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; flex-shrink: 0; margin-top: 1px;
  }

  .flag-high { background: rgba(255,71,87,0.2); }
  .flag-med { background: rgba(255,165,2,0.2); }
  .flag-low { background: rgba(46,213,115,0.2); }

  .flag-text { font-size: 13px; line-height: 1.5; color: var(--text); }
  .flag-category { font-family: var(--mono); font-size: 10px; color: var(--text-dim); margin-top: 2px; }

  .training-section { margin-top: 8px; border-top: 1px solid var(--border); }

  .training-toggle {
    width: 100%; padding: 14px 20px;
    background: transparent; border: none;
    color: var(--accent); font-family: var(--mono);
    font-size: 12px; letter-spacing: 0.08em;
    cursor: pointer; text-align: left;
    display: flex; align-items: center; gap: 8px;
    transition: background 0.15s;
  }

  .training-toggle:hover { background: rgba(0,212,255,0.05); }

  .training-content { padding: 0 20px 20px; display: flex; flex-direction: column; gap: 14px; }

  .training-module { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; overflow: hidden; }

  .module-header {
    padding: 10px 14px;
    background: rgba(0,212,255,0.05);
    border-bottom: 1px solid var(--border);
    font-family: var(--mono); font-size: 11px;
    color: var(--accent); letter-spacing: 0.08em;
    display: flex; align-items: center; gap: 6px;
  }

  .module-body { padding: 12px 14px; font-size: 13px; line-height: 1.7; color: var(--text); }

  .module-tip {
    margin-top: 8px; padding: 8px 12px;
    background: rgba(46,213,115,0.08);
    border-left: 2px solid var(--accent3);
    border-radius: 0 4px 4px 0;
    font-size: 12px; color: var(--accent3);
    font-family: var(--mono);
  }

  .streaming-text { white-space: pre-wrap; font-size: 13px; line-height: 1.7; }

  .cursor {
    display: inline-block; width: 8px; height: 14px;
    background: var(--accent);
    animation: blink 1s step-end infinite;
    vertical-align: text-bottom; margin-left: 2px;
  }

  @keyframes blink { 50% { opacity: 0; } }

  .score-bar { height: 4px; background: var(--border); border-radius: 2px; margin-top: 8px; overflow: hidden; }
  .score-fill { height: 100%; border-radius: 2px; transition: width 1s ease; }

  .char-count { font-family: var(--mono); font-size: 10px; color: var(--text-dim); text-align: right; margin-top: 6px; }

  .error-msg {
    background: rgba(255,71,87,0.1); border: 1px solid rgba(255,71,87,0.3);
    border-radius: 8px; padding: 14px 16px;
    font-family: var(--mono); font-size: 12px; color: var(--accent2); margin-bottom: 16px;
  }
`;

const SAMPLES = {
  phishing: `From: security-alert@paypa1-secure.com
Subject: URGENT: Your account has been suspended

Dear Valued Customer,

We have detected suspicious activity on your PayPal account. Your account has been temporarily suspended to protect you.

Click here IMMEDIATELY to verify your identity and restore access:
http://paypal-account-verify.xyz/login?ref=urgent

You must act within 24 hours or your account will be permanently closed and funds will be frozen.

Do not ignore this message. This is your final warning.

PayPal Security Team`,

  legitimate: `From: no-reply@github.com
To: arshia.sandhu@gmail.com
Subject: [GitHub] Your pull request was merged

Hi arshiaaaa,

Great news — your pull request #142 has been merged into main.

Repository: arshiaaaa/portfolio-site
PR Title: Add dark mode toggle and update nav styles
Merged by: reviewer-jane
Branch: feature/dark-mode → main
Commits: 3 commits, +214 −47 lines

You can view the full diff and discussion at:
https://github.com/arshiaaaa/portfolio-site/pull/142

What's next?
• Your changes are now live on the main branch
• A deployment to GitHub Pages has been triggered automatically
• You can delete your feature branch if you're done with it

Thanks for contributing,
The GitHub Team

---
You're receiving this because you authored this pull request.
Manage your notification settings at github.com/settings/notifications
GitHub, Inc. · 88 Colin P Kelly Jr Street, San Francisco, CA 94107`,

  spear: `From: james.wilson@companysupport-hr.net
Subject: Urgent: Updated Direct Deposit Form Required

Hi Sarah,

Following our recent payroll system migration, all employees must resubmit their direct deposit information by end of day Friday.

Please complete the attached form and return it with your:
- Bank account number
- Routing number
- SSN (last 4 digits)

Failure to submit will result in delayed payment this cycle.

James Wilson
HR Department`
};

export default function App() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [trainingOpen, setTrainingOpen] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState(null);

  const scoreColor = (score) => {
    if (score >= 70) return "var(--accent2)";
    if (score >= 35) return "var(--warn)";
    return "var(--accent3)";
  };

  const verdict = (score) => {
    if (score >= 70) return { label: "HIGH RISK", cls: "verdict-danger" };
    if (score >= 35) return { label: "SUSPICIOUS", cls: "verdict-warn" };
    return { label: "LIKELY SAFE", cls: "verdict-safe" };
  };

  const flagIcon = (severity) => {
    if (severity === "high") return { icon: "⚠", cls: "flag-high" };
    if (severity === "medium") return { icon: "◆", cls: "flag-med" };
    return { icon: "○", cls: "flag-low" };
  };

  const analyze = async () => {
    if (!email.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);
    setTrainingOpen(false);
    setStreamText("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Analysis failed. Please try again.");
        setLoading(false);
        return;
      }

      setResult(data);

      // Stream the summary text
      setStreaming(true);
      const summary = data.summary;
      for (let i = 0; i <= summary.length; i++) {
        await new Promise(r => setTimeout(r, 18));
        setStreamText(summary.slice(0, i));
      }
      setStreaming(false);

    } catch (e) {
      setError("Connection error. Please try again.");
    }

    setLoading(false);
  };

  return (
    <>
      <style>{STYLES}</style>
      <div className="app">
        <header className="header">
          <div className="header-logo">🛡</div>
          <div>
            <h1>PHISHGUARD ANALYZER</h1>
            <p>Security Awareness Training Platform</p>
          </div>
          <div className="header-badge">v1.0 · AI-POWERED</div>
        </header>

        <div className="main">
          {/* LEFT: Input */}
          <div className="panel">
            <div className="panel-label">Email Input</div>

            <textarea
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder={`Paste a suspicious email here...\n\nInclude:\n- From / Subject headers\n- Full body text\n- Any links or attachments mentioned`}
            />
            <div className="char-count">{email.length} characters</div>

            <div className="samples">
              <span style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--text-dim)", alignSelf: "center" }}>Try sample:</span>
              {Object.entries({ "🎣 Phishing": "phishing", "✅ Legit": "legitimate", "🎯 Spear": "spear" }).map(([label, key]) => (
                <button key={key} className="sample-btn" onClick={() => setEmail(SAMPLES[key])}>{label}</button>
              ))}
            </div>

            <button className="analyze-btn" onClick={analyze} disabled={loading || !email.trim()}>
              {loading ? <><div className="spinner" /> ANALYZING...</> : <>⚡ ANALYZE EMAIL</>}
            </button>

            <div style={{ marginTop: 28 }}>
              <div className="panel-label">How It Works</div>
              {[
                ["01", "Paste", "Paste any email content including headers and body"],
                ["02", "Analyze", "AI scans for phishing indicators, spoofed domains, urgency tactics"],
                ["03", "Learn", "Get a threat score, flagged indicators, and targeted training modules"],
              ].map(([num, title, desc]) => (
                <div key={num} style={{ display: "flex", gap: 14, marginBottom: 14, alignItems: "flex-start" }}>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--accent)", opacity: 0.6, paddingTop: 2, flexShrink: 0 }}>{num}</div>
                  <div>
                    <div style={{ fontFamily: "var(--mono)", fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{title}</div>
                    <div style={{ fontSize: 12, color: "var(--text-dim)", lineHeight: 1.6 }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Results */}
          <div className="panel">
            <div className="panel-label">Analysis Results</div>

            {error && <div className="error-msg">⚠ {error}</div>}

            {!result && !loading && !error && (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <p>Paste an email on the left<br />and click Analyze to begin.<br /><br />Results will appear here.</p>
              </div>
            )}

            {loading && (
              <div className="empty-state">
                <div style={{ fontSize: 36, animation: "spin 1.5s linear infinite", display: "inline-block" }}>⚙</div>
                <p style={{ marginTop: 12 }}>Scanning for threats...<br />Checking sender, links, language patterns...</p>
              </div>
            )}

            {result && (
              <div className="result-card">
                <div className="threat-header">
                  <div>
                    <div className="threat-score" style={{ color: scoreColor(result.threat_score) }}>
                      {result.threat_score}
                      <span style={{ fontSize: 14, fontFamily: "var(--mono)", color: "var(--text-dim)" }}>/100</span>
                    </div>
                    <div className="threat-label" style={{ color: scoreColor(result.threat_score) }}>THREAT SCORE</div>
                    <div className="score-bar">
                      <div className="score-fill" style={{ width: `${result.threat_score}%`, background: scoreColor(result.threat_score) }} />
                    </div>
                  </div>
                  <div className={`threat-verdict ${verdict(result.threat_score).cls}`}>
                    {verdict(result.threat_score).label}
                  </div>
                </div>

                <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)" }}>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--text-dim)", letterSpacing: "0.1em", marginBottom: 8 }}>VERDICT</div>
                  <div className="streaming-text">
                    {streamText || result.summary}
                    {streaming && <span className="cursor" />}
                  </div>
                </div>

                <div className="flags-list">
                  <div style={{ fontFamily: "var(--mono)", fontSize: 10, color: "var(--text-dim)", letterSpacing: "0.1em", marginBottom: 4 }}>INDICATORS FOUND</div>
                  {result.flags?.map((flag, i) => {
                    const { icon, cls } = flagIcon(flag.severity);
                    return (
                      <div key={i} className="flag-item">
                        <div className={`flag-icon ${cls}`}>{icon}</div>
                        <div>
                          <div className="flag-category">{flag.category}</div>
                          <div className="flag-text">{flag.description}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="training-section">
                  <button className="training-toggle" onClick={() => setTrainingOpen(o => !o)}>
                    📚 {trainingOpen ? "HIDE" : "VIEW"} SECURITY AWARENESS TRAINING
                    <span style={{ marginLeft: "auto" }}>{trainingOpen ? "▲" : "▼"}</span>
                  </button>

                  {trainingOpen && (
                    <div className="training-content">
                      <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text-dim)", letterSpacing: "0.08em" }}>
                        TRAINING MODULES · Based on this email's threat profile
                      </div>
                      {result.training_modules?.map((mod, i) => (
                        <div key={i} className="training-module">
                          <div className="module-header">
                            <span style={{ opacity: 0.5 }}>MODULE {String(i + 1).padStart(2, "0")}</span>
                            <span style={{ marginLeft: 6 }}>{mod.title}</span>
                          </div>
                          <div className="module-body">
                            {mod.explanation}
                            <div className="module-tip">💡 {mod.tip}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
