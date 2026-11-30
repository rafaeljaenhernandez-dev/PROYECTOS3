/*! web3d.js — motor de scroll cinematográfico (versión AforoYa, sin vídeo).
    Capítulos con stage sticky, captions por rango (data-in / data-out), reveal de palabras,
    loader con tareas reales, rail de progreso y Lenis. La escena 3D se engancha con WEB3D.on('frame'). */
import Lenis from 'lenis';

const root = document.documentElement;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite = root.classList.contains('w3d-lite');

// ---------- Loader: cada tarea aporta su progreso (0..1) ----------
const loader = document.getElementById('w3dLoader');
const fill = document.getElementById('w3dLoaderFill');
const label = document.getElementById('w3dLoaderLabel');
const tasks = [];
const setLoader = () => {
  const p = tasks.length ? tasks.reduce((a, t) => a + t.p, 0) / tasks.length : 1;
  if (fill) fill.style.transform = `scaleX(${p.toFixed(3)})`;
  if (label) label.textContent = String(Math.round(p * 100)).padStart(2, '0') + '%';
};
/** Registra una tarea de carga. Devuelve { set(p), done() }. */
export function task() {
  const t = { p: 0 };
  tasks.push(t); setLoader();
  return { set: (p) => { t.p = clamp(p); setLoader(); }, done: () => { t.p = 1; setLoader(); } };
}

// ---------- Capítulos ----------
const tracks = [...document.querySelectorAll('[data-w3d]')].map((el, i) => ({
  el, i, p: 0, id: el.id || 'w3d-' + i,
  stage: el.querySelector('.w3d-stage'),
  lead: el.dataset.lead !== undefined ? +el.dataset.lead : 0,
  caps: [...el.querySelectorAll('.w3d-cap')].map((n) => ({ n, in: +n.dataset.in || 0, out: n.dataset.out ? +n.dataset.out : 1, blur: n.hasAttribute('data-blur'), shown: false }))
}));

const state = { progress: 0, story: 0, tracks };
const hooks = { frame: [], ready: [] };

function updateTrack(t, vh) {
  const r = t.el.getBoundingClientRect();
  const lead = t.lead * vh, span = t.el.offsetHeight - t.stage.offsetHeight;
  t.p = clamp((lead - r.top) / (span + lead));
  if (r.bottom < -vh || r.top > vh * 2) return;               // lejos: no tocar el DOM
  const p = t.p;
  for (const cp of t.caps) {
    const span2 = cp.out - cp.in, fade = Math.min(span2 * 0.3, 0.06);
    let o = 0;
    if (p >= cp.in && p <= cp.out) {
      const head = cp.in <= 0 ? 1 : (p - cp.in) / fade, tail = cp.out >= 1 ? 1 : (cp.out - p) / fade;
      o = clamp(Math.min(head, tail));
    }
    const local = span2 ? (p - cp.in) / span2 : 0;
    cp.n.style.opacity = o.toFixed(3);
    cp.n.style.visibility = o > 0.01 ? 'visible' : 'hidden';
    cp.n.style.transform = reduced ? 'none' : `translate3d(0,${((1 - local) * 14 - 7).toFixed(2)}px,0)`;
    if (cp.blur && !reduced) cp.n.style.filter = o < 1 ? `blur(${((1 - o) * 10).toFixed(1)}px)` : 'none';
    if (o > 0.01 && !cp.shown) { cp.shown = true; cp.n.querySelectorAll('[data-split]').forEach((s) => s.classList.add('is-in')); }
  }
}

// ---------- Rail de progreso ----------
const rail = document.querySelector('[data-w3d-rail]'), pct = document.querySelector('[data-w3d-pct]');
function updateRail() {
  const max = root.scrollHeight - innerHeight;
  state.progress = max > 0 ? clamp(scrollY / max) : 0;
  if (rail) rail.style.transform = `scaleY(${state.progress.toFixed(4)})`;
  if (pct) pct.textContent = String(Math.round(state.progress * 100)).padStart(2, '0');
}

// ---------- Reveal de palabras ----------
function splitWords(el) {
  el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
  let n = 0;
  (function walk(node) {
    [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
          const o = document.createElement('span'), i = document.createElement('span');
          o.className = 'w3d-w'; i.className = 'w3d-wi'; i.style.setProperty('--i', n++); i.textContent = w; i.setAttribute('aria-hidden', 'true');
          o.appendChild(i); frag.appendChild(o);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
  })(el);
}
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('[data-split]').forEach((el) => {
  splitWords(el);
  if (!el.closest('.w3d-cap')) io.observe(el);
});

// ---------- Lenis ----------
let lenis = null;
if (!lite && !reduced) {
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
  window.__lenis = lenis;
}
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const t = document.querySelector(a.getAttribute('href'));
  if (!t) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(t, { duration: 1.8 }); else t.scrollIntoView();
}));

// ---------- Bucle único ----------
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { last = now; return; }
  paso(now);
}
/** Un paso del bucle (también se puede llamar a mano: WEB3D.tick()). */
function paso(now) {
  const dt = Math.min((now - last) / 1000, 0.1); last = now;
  if (lenis) lenis.raf(now);
  const vh = innerHeight;
  let story = 0;
  for (const t of tracks) { updateTrack(t, vh); story += t.p; }
  state.story = story;
  updateRail();
  for (const fn of hooks.frame) fn(state, dt, now / 1000);
}

/** Arranca el bucle y espera a las tareas registradas (o al tiempo máximo) para quitar el loader. */
export function start(timeout = 9000) {
  requestAnimationFrame(frame);
  const finish = () => {
    setLoader(); if (label) label.textContent = 'LISTO';
    setTimeout(() => {
      if (loader) loader.classList.add('done');
      root.classList.remove('w3d-loading'); root.classList.add('w3d-ready');
      hooks.ready.forEach((f) => f(state));
    }, 380);
  };
  if (lite) { finish(); return; }
  const allDone = new Promise((ok) => { const chk = () => (tasks.every((t) => t.p >= 1) ? ok() : setTimeout(chk, 60)); chk(); });
  Promise.race([allDone, new Promise((ok) => setTimeout(ok, timeout))]).then(finish);
}

export const WEB3D = { state, tracks, clamp, smooth, lenis: () => lenis, task, start, tick: () => paso(performance.now()), on: (ev, fn) => { (hooks[ev] || (hooks[ev] = [])).push(fn); } };
window.WEB3D = WEB3D;
