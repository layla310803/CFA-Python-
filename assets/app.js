// Python for CFA Candidates: shared page logic.
// Turns every <textarea class="py"> into a runnable Python editor (Python runs
// in the browser via Pyodide), builds the lesson menu, and tracks progress.

const PARTS = [
  { title: "Part 1: Python foundations", note: "Lessons 1–10 cover the basics, about the level of CFA's Python Programming Fundamentals module." },
  { title: "Part 2: Data science for Level II", note: "Lessons 11–16 cover the topics of CFA's Level II module Python, Data Science, and AI." },
];

const LESSONS = [
  { part: 0, slug: "01-hello-finance", title: "Hello, Finance", blurb: "print, variables, number types and formatting money." },
  { part: 0, slug: "02-math-returns", title: "Math & Returns", blurb: "Operators, holding period return, compounding, EAR." },
  { part: 0, slug: "03-decisions", title: "Making Decisions", blurb: "if / elif / else for NPV rules, margin calls and ratings." },
  { part: 0, slug: "04-loops", title: "Loops & Time Value", blurb: "Grow money year by year and build an amortization schedule." },
  { part: 0, slug: "05-lists-dicts", title: "Lists & Dictionaries", blurb: "Return series, arithmetic vs geometric mean, portfolio weights." },
  { part: 0, slug: "06-functions", title: "Functions: PV, FV, NPV, IRR", blurb: "Write your own financial calculator." },
  { part: 0, slug: "07-bonds", title: "Fixed Income", blurb: "Bond price, YTM, Macaulay and modified duration." },
  { part: 0, slug: "08-statistics", title: "Statistics & Risk", blurb: "Variance, standard deviation, correlation, Sharpe ratio." },
  { part: 0, slug: "09-numpy-pandas", title: "NumPy & pandas", blurb: "Arrays and DataFrames of prices." },
  { part: 0, slug: "10-capstone", title: "Capstone: Portfolio Report", blurb: "Annualized return, volatility, Sharpe and max drawdown." },
  { part: 1, slug: "11-data-preparation", title: "Loading & Cleaning Data", blurb: "Read CSV files, fix missing values, merge tables, resample time series." },
  { part: 1, slug: "12-charts", title: "Charts with matplotlib", blurb: "Line charts, histograms and scatter plots of financial data." },
  { part: 1, slug: "13-regression", title: "Regression with statsmodels", blurb: "Simple and multiple regression, t-tests, R², F-test, prediction." },
  { part: 1, slug: "14-machine-learning", title: "Machine Learning with scikit-learn", blurb: "Train/test split, logistic regression, metrics, cross-validation." },
  { part: 1, slug: "15-neural-networks", title: "Neural Networks", blurb: "Train a neural network to forecast EPS changes and classify outcomes." },
  { part: 1, slug: "16-text-sentiment", title: "Text & Sentiment Analysis", blurb: "Turn news headlines into features and classify sentiment." },
];
const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js";
const STORE_KEY = "pycfa-done";

// ---------- progress ----------
function getDone() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch { return []; }
}
function setDone(list) { localStorage.setItem(STORE_KEY, JSON.stringify(list)); }
function isDone(slug) { return getDone().includes(slug); }
function toggleDone(slug) {
  const d = getDone();
  setDone(d.includes(slug) ? d.filter(s => s !== slug) : [...d, slug]);
}

// ---------- Pyodide ----------
let pyPromise = null;
function loadPython() {
  if (!pyPromise) {
    pyPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = PYODIDE_URL;
      s.onload = async () => {
        try {
          const py = await loadPyodide();
          // Draw charts off-screen and keep plt.show() quiet.
          py.runPython(`
import os, warnings
os.environ["MPLBACKEND"] = "AGG"
warnings.filterwarnings("ignore", message=".*non-interactive.*")
warnings.filterwarnings("ignore", message=".*FigureCanvasAgg.*")
`);
          resolve(py);
        } catch (e) { reject(e); }
      };
      s.onerror = () => reject(new Error("Could not download Python. Check your internet connection and reload."));
      document.head.appendChild(s);
    });
  }
  return pyPromise;
}

// Charts: matplotlib draws off-screen; after each run any open figures are
// saved as PNG images and shown under the output.
const FIGURE_CODE = `
import sys
_imgs = []
if "matplotlib.pyplot" in sys.modules:
    import io, base64
    import matplotlib.pyplot as _plt
    for _n in _plt.get_fignums():
        _buf = io.BytesIO()
        _plt.figure(_n).savefig(_buf, format="png", dpi=110, bbox_inches="tight")
        _imgs.append(base64.b64encode(_buf.getvalue()).decode())
    _plt.close("all")
_imgs
`;
function collectFigures(py) {
  const res = py.runPython(FIGURE_CODE);
  const list = res ? res.toJs() : [];
  if (res && res.destroy) res.destroy();
  return list;
}

function cleanTraceback(msg) {
  // Hide Pyodide's internal frames; keep the learner's own lines and the error.
  const lines = msg.split("\n");
  const start = lines.findIndex(l => l.includes('File "<exec>"'));
  if (start === -1) return lines.filter(l => l.trim()).slice(-1).join("\n");
  return ["Traceback (most recent call last):", ...lines.slice(start)].join("\n").trim();
}

async function runCode(code, outEl, statusEl) {
  outEl.textContent = "";
  outEl.classList.add("show");
  statusEl.textContent = "Loading Python (the first run takes a few seconds)";
  let out = "";
  const write = s => { out += s + "\n"; outEl.textContent = out; };
  try {
    const py = await loadPython();
    statusEl.textContent = "Running";
    py.setStdout({ batched: write });
    py.setStderr({ batched: write });
    py.setStdin({ stdin: () => {
      const v = window.prompt("Your program is asking for input:");
      return v === null ? "" : v;
    }});
    const libs = [...new Set((code.match(/^\s*(?:import|from)\s+(numpy|pandas|matplotlib|statsmodels|sklearn|scipy)/gm) || [])
      .map(m => m.trim().split(/\s+/)[1]))];
    if (libs.length) {
      statusEl.textContent = `Loading ${libs.join(", ")} (first time can take 10–30 seconds)`;
      await py.loadPackagesFromImports(code);
      statusEl.textContent = "Running";
    }
    const globals = py.globals.get("dict")();
    await py.runPythonAsync(code, { globals });
    globals.destroy();
    const figures = collectFigures(py);
    figures.forEach(src => {
      const img = document.createElement("img");
      img.src = "data:image/png;base64," + src;
      img.alt = "Chart produced by the code above";
      outEl.appendChild(img);
    });
    if (!out && !figures.length) outEl.textContent = "(no output: nothing was printed)";
    statusEl.textContent = "Finished";
    return { ok: true, out };
  } catch (e) {
    const span = document.createElement("span");
    span.className = "err";
    span.textContent = cleanTraceback(String(e.message || e));
    outEl.appendChild(span);
    statusEl.textContent = "Error. The last line says what went wrong.";
    return { ok: false, out };
  }
}

function buildRunner(ta) {
  const original = ta.value.replace(/^\n/, "").replace(/\s+$/, "");
  ta.value = original;
  ta.spellcheck = false;
  ta.rows = Math.max(3, original.split("\n").length + 1);

  const wrap = document.createElement("div");
  wrap.className = "runner";
  ta.replaceWith(wrap);
  wrap.appendChild(ta);

  const bar = document.createElement("div");
  bar.className = "bar";
  const run = document.createElement("button");
  run.className = "run"; run.textContent = "Run";
  const reset = document.createElement("button");
  reset.className = "reset"; reset.textContent = "Reset";
  const status = document.createElement("span");
  status.className = "status"; status.textContent = "Ctrl+Enter also runs";
  bar.append(run, reset, status);

  const out = document.createElement("pre");
  out.className = "out";
  const verdict = document.createElement("div");
  verdict.className = "verdict";
  wrap.append(bar, out, verdict);

  const checks = ta.dataset.check ? ta.dataset.check.split("|") : null;

  const go = async () => {
    run.disabled = true;
    verdict.className = "verdict";
    const res = await runCode(ta.value, out, status);
    run.disabled = false;
    if (checks) {
      const missing = checks.filter(c => !res.out.includes(c));
      if (res.ok && missing.length === 0) {
        verdict.className = "verdict ok";
        verdict.textContent = "Correct.";
      } else {
        verdict.className = "verdict no";
        verdict.textContent = res.ok
          ? `Not yet. The output should include “${missing[0]}”.`
          : "There is an error to fix first.";
      }
    }
  };
  run.addEventListener("click", go);
  reset.addEventListener("click", () => {
    ta.value = original; out.classList.remove("show"); verdict.className = "verdict";
    status.textContent = "Code reset";
  });
  ta.addEventListener("keydown", e => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); return; }
    if (e.key === "Tab") {
      e.preventDefault();
      const { selectionStart: a, selectionEnd: b } = ta;
      ta.setRangeText("    ", a, b, "end");
    }
  });
}

// ---------- page chrome ----------
function header(prefix) {
  const done = getDone().length;
  const h = document.createElement("header");
  h.className = "site";
  h.innerHTML = `<div class="inner">
    <a class="brand" href="${prefix}index.html">Python for CFA Candidates</a>
    <div class="right">
      <span class="progress">${done} of ${LESSONS.length} completed</span>
      <button class="theme-toggle" type="button"></button>
    </div></div>`;
  document.body.prepend(h);
  setupThemeToggle(h.querySelector(".theme-toggle"));
}

// ---------- collapsible contents panel ----------
const TOC_KEY = "pycfa-toc";
function setupTocToggle(layout) {
  const btn = document.createElement("button");
  btn.className = "toc-toggle"; btn.type = "button";
  document.querySelector("header.site .right").prepend(btn);
  // Wide screens remember the choice; on narrower screens the panel is a
  // slide-over, so it always starts closed.
  const narrow = window.matchMedia("(max-width: 1560px)");
  let saved = null;
  try { saved = localStorage.getItem(TOC_KEY); } catch {}
  let hidden = narrow.matches ? true : saved === "hidden";
  const paint = () => {
    layout.classList.toggle("toc-hidden", hidden);
    btn.textContent = hidden ? "Show contents" : "Hide contents";
    btn.setAttribute("aria-expanded", String(!hidden));
  };
  // On narrower screens, a click on the lesson closes the slide-over.
  layout.querySelector("main").addEventListener("click", () => {
    if (narrow.matches && !hidden) { hidden = true; paint(); }
  });
  btn.addEventListener("click", () => {
    hidden = !hidden;
    if (!narrow.matches) try { localStorage.setItem(TOC_KEY, hidden ? "hidden" : "shown"); } catch {}
    paint();
  });
  paint();
}

// ---------- dark mode ----------
const THEME_KEY = "pycfa-theme";
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
function currentTheme() {
  return document.documentElement.dataset.theme || (systemDark.matches ? "dark" : "light");
}
function setupThemeToggle(btn) {
  const paint = () => {
    const dark = currentTheme() === "dark";
    btn.textContent = dark ? "Light" : "Dark";
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  };
  btn.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    paint();
  });
  systemDark.addEventListener("change", paint);   // follow the device until the visitor chooses
  paint();
}

function lessonPage(slug) {
  const i = LESSONS.findIndex(l => l.slug === slug);
  const main = document.querySelector("main");
  const layout = document.createElement("div");
  layout.className = "layout";
  main.replaceWith(layout);

  const nav = document.createElement("nav");
  nav.className = "toc";
  nav.innerHTML = PARTS.map((part, pi) => `<div class="toc-part">${part.title.split(":")[0]}</div><ol>` +
    LESSONS.map((l, j) => l.part !== pi ? "" :
      `<li><a href="${l.slug}.html" class="${j === i ? "current" : ""} ${isDone(l.slug) ? "done" : ""}">${j + 1}. ${l.title}</a></li>`
    ).join("") + "</ol>").join("");
  layout.append(nav, main);

  const pager = document.createElement("div");
  pager.className = "pager";
  const prev = i > 0 ? `<a href="${LESSONS[i - 1].slug}.html">← ${LESSONS[i - 1].title}</a>` : `<a href="../index.html">← All lessons</a>`;
  const next = i < LESSONS.length - 1 ? `<a href="${LESSONS[i + 1].slug}.html">${LESSONS[i + 1].title} →</a>` : `<a href="../index.html">Back to home →</a>`;
  const btn = document.createElement("button");
  btn.className = "complete";
  const paint = () => {
    btn.classList.toggle("is-done", isDone(slug));
    btn.textContent = isDone(slug) ? "Completed (undo)" : "Mark as complete";
  };
  paint();
  btn.addEventListener("click", () => { toggleDone(slug); paint(); location.reload(); });
  pager.innerHTML = prev;
  pager.append(btn);
  pager.insertAdjacentHTML("beforeend", next);
  main.append(pager);
  main.querySelectorAll(".exercise > h3").forEach((h, k) => {
    let title = h.textContent.replace(/^(Exercise|Final challenge):\s*/, "");
    title = title.charAt(0).toUpperCase() + title.slice(1);
    h.innerHTML = `<span class="ex-num">Exercise ${i + 1}.${k + 1}</span> ${title}`;
  });
  header("../");
  setupTocToggle(layout);
  document.title = `${i + 1}. ${LESSONS[i].title} · Python for CFA`;
}

function homePage() {
  header("");
  const box = document.querySelector(".contents-wrap");
  box.innerHTML = PARTS.map((part, pi) => `
    <h3 class="part">${part.title}</h3>
    <p class="part-note">${part.note}</p>
    <ol class="contents">${LESSONS.map((l, j) => l.part !== pi ? "" : `
      <li class="${isDone(l.slug) ? "done" : ""}">
        <span class="n">${j + 1}</span>
        <div><a href="lessons/${l.slug}.html">${l.title}</a><p>${l.blurb}</p></div>
      </li>`).join("")}</ol>`).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  const slug = document.body.dataset.lesson;
  if (slug) lessonPage(slug); else homePage();
  document.querySelectorAll("textarea.py").forEach(buildRunner);
});
