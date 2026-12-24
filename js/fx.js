// Particles, floating scenery and scene changes. Everything here is decoration:
// it never takes taps, and it all switches off for "reduce motion".
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const TAU = Math.PI * 2, ratio = () => Math.min(2, devicePixelRatio || 1);
const unit = () => Math.min(innerWidth, innerHeight) / 100;

// ---------- one shared canvas for bursts and splashes ----------
let cv, g, bits = [], running = false, was = 0;
const SHAPE = {
  dot: (c, s) => { c.beginPath(); c.arc(0, 0, s / 2, 0, TAU); c.fill(); },
  star: (c, s) => { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .27 : s * .6, a = i / 10 * TAU - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); },
  heart: (c, s) => { c.beginPath(); c.moveTo(0, s * .45); c.bezierCurveTo(-s * .8, -s * .1, -s * .35, -s * .65, 0, -s * .2); c.bezierCurveTo(s * .35, -s * .65, s * .8, -s * .1, 0, s * .45); c.fill(); },
  petal: (c, s) => { c.beginPath(); c.moveTo(0, -s * .55); c.quadraticCurveTo(s * .55, -s * .1, 0, s * .55); c.quadraticCurveTo(-s * .55, -s * .1, 0, -s * .55); c.fill(); },
  drop: (c, s) => { c.beginPath(); c.moveTo(0, -s * .7); c.quadraticCurveTo(s * .5, s * .05, 0, s * .4); c.quadraticCurveTo(-s * .5, s * .05, 0, -s * .7); c.fill(); },
  puff: (c, s) => { c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill(); },
};
function size() { const k = ratio(); cv.width = innerWidth * k; cv.height = innerHeight * k; }
function loop(t) {
  const dt = Math.min(2.5, (t - was) / 16.7), k = ratio(); was = t;
  g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter(b => (b.age += dt / 60) < b.life);
  for (const b of bits) {
    if (b.age < 0) continue;
    b.vy += b.gravity * dt; b.vx *= 1 - b.drag * dt; b.vy *= 1 - b.drag * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
    const p = b.age / b.life, s = b.shape === 'puff' ? b.size * (.4 + p) : b.size * Math.min(1, p * 8) * (1 - p * p * .75);
    g.save(); g.translate(b.x, b.y); g.rotate(b.shape === 'drop' ? Math.atan2(b.vy, b.vx) - Math.PI / 2 + Math.PI : b.r);
    g.globalAlpha = (p > .65 ? (1 - p) / .35 : 1) * b.alpha; g.fillStyle = b.colour; SHAPE[b.shape](g, s); g.restore();
  }
  if (bits.length) requestAnimationFrame(loop); else running = false;
}
const any = a => Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a;

// Throw particles from a point. Sizes and speeds are in hundredths of the short screen edge.
export function emit(x, y, { n = 12, colours = ['#f0ce8a', '#f4b0c4', '#aed7e6', '#fff'], shape = ['dot', 'star'], speed = 1.1, up = 0, gravity = .035, drag = .02, size: sz = 3, life = .9, spread = 0, alpha = 1, delay = 0 } = {}) {
  if (calm.matches) return;
  if (!cv) { cv = document.createElement('canvas'); cv.className = 'fx'; g = cv.getContext('2d'); document.body.append(cv); size(); addEventListener('resize', size); }
  const u = unit();
  for (let i = 0; i < n && bits.length < 320; i++) {
    const a = i / n * TAU + Math.random() * .7, v = speed * u * (.45 + Math.random() * .75) * .6;
    bits.push({ x: x + (Math.random() - .5) * spread, y: y + (Math.random() - .5) * spread * .4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up * u * .6 * (.6 + Math.random() * .6), gravity: gravity * u, drag, r: Math.random() * TAU, vr: (Math.random() - .5) * .22, size: sz * u * (.55 + Math.random() * .8), life: life * (.7 + Math.random() * .5), age: -delay * Math.random(), colour: any(colours), shape: any(shape), alpha });
  }
  if (!running) { running = true; was = performance.now(); requestAnimationFrame(loop); }
}
const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; };
export function burst(el, colours, n = 14) { const [x, y, w] = mid(el); emit(x, y, { n: n + 4, colours, shape: ['dot', 'star', 'star', 'heart'], speed: .9 + w / unit() / 34, spread: w * .3 }); }
export const puffAt = (el, colours = ['#fff'], n = 9) => { const [x, y, w] = mid(el); emit(x, y, { n, colours, shape: 'puff', speed: .6, gravity: -.004, size: 3.2, life: .7, spread: w * .4, alpha: .55 }); };
export function splashAt(x, y, colours = ['#aed7e6', '#93c2dc', '#fff'], power = 1) {
  emit(x, y, { n: Math.round(20 * power), colours, shape: ['drop', 'drop', 'dot'], speed: .9 * power, up: 1.7 * power, gravity: .085, drag: .006, size: 3.6, life: 1.1, spread: unit() * 16 });
}

// ---------- petals by day, fireflies by night ----------
export function ambient(land) {
  if (calm.matches) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.className = 'air'; land.append(c);
  let w = 0, h = 0, last = 0, t0 = performance.now();
  const things = Array.from({ length: 16 }, () => ({ x: Math.random(), y: Math.random(), v: .4 + Math.random() * .7, p: Math.random() * TAU, s: .6 + Math.random() * .7, c: any(['#f6c4d2', '#fbe3b4', '#fff', '#d6c8ee']) }));
  (function frame(t) {
    if (!land.isConnected) return;
    requestAnimationFrame(frame);
    if (t - last < 30 || document.hidden) return; // 30 frames a second is plenty for drifting
    const dt = Math.min(80, t - last) / 1000; last = t;
    if (c.clientWidth !== w || c.clientHeight !== h) { w = c.clientWidth; h = c.clientHeight; c.width = w; c.height = h; }
    x.clearRect(0, 0, w, h);
    const night = land.classList.contains('night'), u = unit(), s = (t - t0) / 1000;
    for (const b of things) {
      if (night) {
        const px = (b.x + Math.sin(s * .3 * b.v + b.p) * .06) * w, py = (.4 + b.y * .55 + Math.cos(s * .4 * b.v + b.p) * .04) * h, glow = .35 + .65 * Math.max(0, Math.sin(s * 1.6 * b.v + b.p));
        const r = u * 2.6 * b.s, grad = x.createRadialGradient(px, py, 0, px, py, r);
        grad.addColorStop(0, `rgba(255,240,170,${glow})`); grad.addColorStop(.3, `rgba(255,232,150,${glow * .4})`); grad.addColorStop(1, 'rgba(255,232,150,0)');
        x.fillStyle = grad; x.fillRect(px - r, py - r, r * 2, r * 2);
      } else {
        b.y += dt * .05 * b.v; b.x += dt * (.025 * b.v + Math.sin(s * b.v + b.p) * .02);
        if (b.y > 1.05) { b.y = -.05; b.x = Math.random(); } if (b.x > 1.05) b.x = -.05;
        x.save(); x.translate(b.x * w, b.y * h); x.rotate(s * b.v + b.p); x.scale(1, .55 + .45 * Math.sin(s * 1.7 * b.v + b.p)); x.globalAlpha = .85; x.fillStyle = b.c; SHAPE.petal(x, u * 2.7 * b.s); x.restore();
      }
    }
  })(t0);
}

// ---------- scene change: rings of colour bloom out from the finger ----------
let waiting = null;
export function wipe(next, at, tint = '#f6c4d2') {
  if (calm.matches) return next();
  if (waiting) { waiting = next; return; }
  waiting = next;
  const el = document.createElement('div'), [x, y] = at || [innerWidth / 2, innerHeight / 2];
  el.className = 'iris'; el.innerHTML = '<i></i><i></i><i></i>'; document.body.append(el);
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
  [...el.children].forEach((ring, i) => {
    ring.style.background = ['#fdf3e2', '#cfe5ee', tint][i];
    ring.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], { duration: 330, delay: i * 70, easing: 'cubic-bezier(.45,0,.6,1)', fill: 'both' });
  });
  setTimeout(() => {
    const go = waiting; waiting = null; go();
    const app = document.getElementById('app');
    app.animate([{ transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.3,1)' });
    [...el.children].slice(0, 2).forEach(r => r.remove());
    el.firstChild.getAnimations().forEach(a => a.cancel());
    el.style.pointerEvents = 'none';
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, easing: 'ease-out', fill: 'both' }).finished.catch(() => {}).then(() => el.remove());
  }, 480);
}

// ---------- keep it smooth on older tablets ----------
// If frames keep arriving late, switch off background movement and keep the play itself quick.
export function guardSpeed() {
  let slow = 0, times = [], prev = 0;
  requestAnimationFrame(function frame(t) {
    if (prev && !document.hidden && t - prev < 400) times.push(t - prev);
    prev = t;
    if (times.length >= 100) {
      slow = times.sort((a, b) => a - b)[60] > 30 ? slow + 1 : 0; times = [];
      if (slow >= 2) { document.documentElement.classList.add('lite'); return; }
    }
    requestAnimationFrame(frame);
  });
}

// ---------- eyes follow the finger ----------
let looking = false, rest;
export function watchFinger() {
  if (calm.matches) return;
  const root = document.documentElement.style, look = (x, y) => { root.setProperty('--ex', x.toFixed(2)); root.setProperty('--ey', y.toFixed(2)); };
  const see = e => {
    if (looking) return;
    looking = true; clearTimeout(rest);
    requestAnimationFrame(() => { looking = false; look((e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .45) * 2); });
    rest = setTimeout(() => look(0, 0), 1800);
  };
  addEventListener('pointermove', see, { passive: true }); addEventListener('pointerdown', see, { passive: true });
}

// A big friendly numeral floats up whenever something is counted.
export function floatNumber(n, x, y) {
  const el = document.createElement('b'); el.className = 'tally'; el.textContent = n; el.style.left = x + 'px'; el.style.top = y + 'px'; document.body.append(el);
  el.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-130%) scale(1.15)', opacity: 1, offset: .3 }, { transform: 'translate(-50%,-150%) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-210%) scale(.9)', opacity: 0 }], { duration: calm.matches ? 500 : 1000, easing: 'ease-out' }).finished.catch(() => {}).then(() => el.remove());
}
