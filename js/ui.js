// Small DOM and touch helpers tuned for little hands.
import { sfx } from './sound.js';
import { burst } from './fx.js';
export { burst };

export const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const mid = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
export const centre = mid;

function keys(el, fn) {
  // Keyboard and switch/screen-reader users arrive here as detail-0 clicks.
  el.addEventListener('click', e => { if (e.detail === 0) fn(e); });
}
// A forgiving tap: any finger counts (toddlers rest a palm on the screen) and small slides are fine.
export function tap(el, fn) {
  el.addEventListener('pointerdown', e => {
    if (e.button) return;
    el.classList.add('down');
    const id = e.pointerId;
    try { el.setPointerCapture(id); } catch { /* pointer already gone */ }
    const end = ev => {
      if (ev.pointerId !== id) return;
      el.classList.remove('down');
      el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end);
      if (ev.type !== 'pointerup' || !el.isConnected) return;
      const r = el.getBoundingClientRect(), s = 24;
      if (ev.clientX > r.left - s && ev.clientX < r.right + s && ev.clientY > r.top - s && ev.clientY < r.bottom + s) fn(ev);
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  });
  keys(el, fn);
  return el;
}

// Pick up and carry, or simply tap: both always work.
//   onDrop(point) -> true if accepted; onTap() for a tap.
export function carry(el, { onDrop, onTap, onMove, back = true }) {
  el.addEventListener('pointerdown', e => {
    if (e.button || el.classList.contains('gone') || el.classList.contains('lifted')) return;
    e.preventDefault();
    const id = e.pointerId, r = el.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    let ghost, last = e;
    try { el.setPointerCapture(id); } catch { /* pointer already gone */ }
    el.classList.add('down');
    const move = ev => {
      if (ev.pointerId !== id) return;
      last = ev;
      if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 12) {
        ghost = float(el, r); ghost.classList.add('held'); el.classList.add('lifted'); sfx.swish();
      }
      if (ghost) { ghost.style.transform = `translate(${ev.clientX - sx}px,${ev.clientY - sy}px)`; onMove?.({ x: ev.clientX, y: ev.clientY }, ghost); }
    };
    const end = async ev => {
      if (ev.pointerId !== id) return;
      for (const t of ['pointermove', 'pointerup', 'pointercancel']) el.removeEventListener(t, t === 'pointermove' ? move : end);
      el.classList.remove('down');
      if (!ghost) { if (ev.type === 'pointerup') onTap?.(); return; }
      const ok = ev.type === 'pointerup' && el.isConnected && onDrop?.({ x: ev.clientX, y: ev.clientY });
      if (!ok && back) await ghost.animate([{ transform: ghost.style.transform }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }).finished.catch(() => {});
      ghost.remove(); el.classList.remove('lifted');
    };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  });
  if (onTap) keys(el, onTap);
  return el;
}
export const near = (p, el, slack = 1.25) => { const c = mid(el); return Math.hypot(p.x - c.x, p.y - c.y) < Math.max(c.w, c.h) / 2 * slack; };

// A fixed-position copy of an element's artwork, for flying about.
function float(el, r = el.getBoundingClientRect()) {
  const art = (el.querySelector('svg') || el).cloneNode(true), g = document.createElement('div');
  g.className = 'floaty';
  g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  g.append(art); document.body.append(g);
  return g;
}
export async function fly(from, to, { ms = 480, size, arc = .22, spin = 0, start } = {}) {
  const g = float(from), a = start ? { ...mid(from), ...start } : mid(from), b = mid(to), base = mid(from);
  const k = (size ?? Math.min(b.w, b.h)) / Math.max(base.w, base.h);
  const at = (x, y, s, rot) => `translate(${x - base.x}px,${y - base.y}px) scale(${s}) rotate(${rot}deg)`;
  const lift = Math.min(160, Math.hypot(b.x - a.x, b.y - a.y) * arc + 20);
  await g.animate([
    { transform: at(a.x, a.y, 1, 0), easing: 'ease-out' },
    { transform: at((a.x + b.x) / 2, Math.min(a.y, b.y) - lift, (1 + k) / 2, spin / 2), easing: 'ease-in' },
    { transform: at(b.x, b.y, k, spin) },
  ], { duration: calm.matches ? 150 : ms }).finished.catch(() => {});
  g.remove();
}
export const animate = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); el.addEventListener('animationend', () => el.classList.remove(name), { once: true }); };

export function confetti() {
  if (calm.matches) return;
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), k = Math.min(2, devicePixelRatio || 1);
  cv.className = 'confetti'; cv.width = innerWidth * k; cv.height = innerHeight * k; document.body.append(cv);
  const cols = ['#ea8a99', '#f0ce8a', '#8dbd8a', '#80b8e0', '#b493d7', '#f4ad7e'];
  const bits = Array.from({ length: 110 }, () => ({ x: Math.random() * cv.width, y: -Math.random() * cv.height * .7, v: (2.5 + Math.random() * 3) * k, w: (7 + Math.random() * 7) * k, s: Math.random() * 6, c: pick(cols), round: Math.random() < .4 }));
  const t0 = performance.now(); let was = t0;
  (function frame(t) {
    const dt = Math.min(3, (t - was) / 16.7); was = t;
    g.clearRect(0, 0, cv.width, cv.height);
    for (const b of bits) {
      b.y += b.v * dt; b.s += .07 * dt;
      g.save(); g.translate(b.x + Math.sin(b.s) * 14 * k, b.y); g.rotate(b.s); g.scale(1, Math.cos(b.s * 1.7)); g.fillStyle = b.c;
      if (b.round) { g.beginPath(); g.arc(0, 0, b.w / 2, 0, 7); g.fill(); } else g.fillRect(-b.w / 2, -b.w / 3, b.w, b.w / 1.5);
      g.restore();
    }
    if (t - t0 < 4200) requestAnimationFrame(frame); else cv.remove();
  })(t0);
}

// A number question: big numerals to press, with believable wrong answers close to the right one.
export function press(ctx, tray, { answer, low = 1, high = 20, n = ctx.level === 1 ? 2 : 3, ask, wrong }) {
  const near = shuffle([-2, -1, 1, 2].map(d => answer + d).filter(x => x >= low && x <= high));
  tray.className = 'tray numbers'; tray.innerHTML = '<div class="keys"></div>';
  return new Promise(done => {
    let ok = false;
    for (const v of [answer, ...near.slice(0, n - 1)].sort((a, b) => a - b)) {
      const b = tap(h(`<button class="key num" aria-label="${v}">${v}</button>`), () => {
        if (ok) return;
        if (v !== answer) return ctx.miss(b, wrong(v));
        ok = true; ctx.good(); ctx.next([]); sfx.yes(); b.classList.add('yes'); burst(b); done();
      });
      tray.firstChild.append(b); if (v === answer) ctx.next([b]);
    }
    ctx.ask(ask);
  });
}

// "Which one shall we do?" Any answer is right.
export function choose(ctx, question, options) {
  ctx.stage.classList.add('solo');
  ctx.stage.innerHTML = '<div class="scene picks"></div>';
  const scene = ctx.stage.firstChild;
  ctx.ask(question);
  return new Promise(done => {
    let chosen = false;
    options.forEach(({ id, art, name }, i) => {
      const b = h(`<button class="choice" aria-label="${name}" style="--i:${i}">${art}</button>`);
      tap(b, async () => {
        if (chosen) return;
        chosen = true; ctx.good(); ctx.next([]); sfx.yes(); burst(b); scene.classList.add('picked'); b.classList.add('mine');
        await ctx.say(`${name[0].toUpperCase() + name.slice(1)}!`);
        ctx.stage.classList.remove('solo'); done(id);
      });
      scene.append(b); if (!i) ctx.next([b]);
    });
  });
}
