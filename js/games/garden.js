// Garden: match shape seeds to holes, water them, find flowers by name, then count the ladybirds.
import * as A from '../art.js';
import { h, tap, carry, fly, burst, animate, shuffle, near, centre } from '../ui.js';
import { sfx } from '../sound.js';
import { emit, puffAt } from '../fx.js';

export default async function garden(ctx) {
  const { stage, level } = ctx, n = [4, 5, 5][level - 1], quiz = 2;
  const pool = level === 1 ? A.shapeNames.slice(0, 5) : A.shapeNames;
  const shapes = shuffle(pool).slice(0, n);
  ctx.pips(n + 2 + quiz);
  stage.innerHTML = `<div class="scene soil n${n}"></div><div class="tray seeds"></div>`;
  const [scene, tray] = stage.children;
  const holes = shuffle(shapes).map(s => {
    const el = h(`<button class="hole" aria-label="${s} hole" data-s="${s}">${A.shape(s, 'hole')}</button>`); scene.append(el); return el;
  });
  const seeds = shuffle(shapes).map(s => h(`<button class="item seed" aria-label="${s} seed" data-s="${s}">${A.shape(s)}</button>`));
  tray.append(...seeds);

  // A cheeky worm lives in the soil: tap anywhere bare to meet it.
  let worms = 0;
  scene.addEventListener('pointerdown', e => {
    const r = scene.getBoundingClientRect();
    if (e.target !== scene || e.clientY < r.top + r.height * .3 || worms > 2) return;
    const w = h(`<div class="worm" style="left:${e.clientX - r.left}px;top:${e.clientY - r.top}px"><div>${A.art('worm')}</div></div>`);
    worms++; scene.append(w); sfx.giggle(); setTimeout(() => { w.remove(); worms--; }, 1500);
  });

  // Plant. Drag a seed to its hole, or tap a seed and then tap a hole.
  let left = n, chosen = null, planted;
  const allPlanted = new Promise(r => { planted = r; });
  const select = b => { chosen?.classList.remove('chosen'); chosen = b; b?.classList.add('chosen'); ctx.next(b ? holes.filter(o => o.dataset.s === b.dataset.s) : seeds.filter(x => !x.classList.contains('gone')).slice(0, 1)); };
  const plant = (seed, hole, dropped) => {
    if (hole.classList.contains('full')) return false;
    if (seed.dataset.s !== hole.dataset.s) { ctx.miss(hole, `That hole is a ${hole.dataset.s}. Where does the ${seed.dataset.s} go?`); return false; }
    hole.classList.add('full'); ctx.good(); ctx.step(); select(null);
    (async () => {
      if (!dropped) { const f = fly(seed, hole, { ms: 380 }); seed.classList.add('gone'); await f; } else seed.classList.add('gone');
      if (!ctx.alive) return;
      select(null);
      hole.innerHTML = A.shape(hole.dataset.s); animate(hole, 'squash'); sfx.pop(); puffAt(hole, ['#c9ab95', '#e2cdbb'], 9); burst(hole);
      await ctx.say(`${hole.dataset.s[0].toUpperCase() + hole.dataset.s.slice(1)}!`);
      if (--left === 0) planted();
    })();
    return true;
  };
  for (const b of seeds) carry(b, {
    onTap: () => { sfx.tap(); select(b); ctx.good(); ctx.say(b.dataset.s); },
    onDrop: p => {
      const hole = holes.filter(o => near(p, o, 1.3)).sort((x, y) => { const d = o => { const c = centre(o); return Math.hypot(c.x - p.x, c.y - p.y); }; return d(x) - d(y); })[0];
      return hole ? plant(b, hole, true) : false;
    },
  });
  for (const o of holes) tap(o, () => { if (left && chosen) plant(chosen, o); else if (left && !o.classList.contains('full')) { sfx.tap(); ctx.say(`This hole is a ${o.dataset.s}.`); } });
  select(null);
  ctx.ask('Plant the seeds! Put each shape in the hole that matches.');
  await allPlanted;

  // Water: carry the can over the seeds, or just tap them.
  for (const o of holes) { o.innerHTML = A.sprout(); o.classList.add('sprout'); animate(o, 'grow'); }
  sfx.grow(); tray.innerHTML = '';
  const can = h(`<button class="item can" aria-label="watering can">${A.art('can')}</button>`); tray.append(can);
  let wet = 0, watered;
  const allWet = new Promise(r => { watered = r; });
  const water = o => {
    if (!o || o.classList.contains('bloom')) return;
    o.classList.add('bloom'); ctx.good(); sfx.water(); ctx.next([can]);
    const drops = h('<span class="drops"><i></i><i></i><i></i><i></i></span>'); o.append(drops);
    setTimeout(() => {
      if (!ctx.alive) return;
      o.innerHTML = A.shapeFlower(o.dataset.s); sfx.grow(); setTimeout(() => { o.classList.add('grown'); if (o.isConnected) { const r = o.getBoundingClientRect(); emit(r.left + r.width / 2, r.top, { n: 12, colours: ['#fff', '#f6c4d2', '#fbe3b4'], shape: ['petal', 'star'], speed: .9, up: .5, gravity: .02, size: 3, life: 1.2 }); } }, 950);
      if (++wet === n) watered();
    }, 520);
  };
  const dry = () => holes.find(o => !o.classList.contains('bloom'));
  carry(can, { onTap: () => { const o = dry(); if (o) { fly(can, o, { ms: 420 }); setTimeout(() => ctx.alive && water(o), 300); } }, onMove: (p, ghost) => {
    // Tip the can to pour whenever it is over the bed.
    const r = scene.getBoundingClientRect(), over = p.x > r.left && p.x < r.right && p.y > r.top && p.y < r.bottom; ghost.classList.toggle('pour', over);
    if (over) { const u = ghost.getBoundingClientRect(); emit(u.left + u.width * .08, u.top + u.height * .5, { n: 2, colours: ['#93c2dc', '#aed7e6', '#d5ebf3'], shape: 'drop', speed: .3, gravity: .12, size: 2.6, life: .7, spread: 12 }); }
    holes.forEach(o => { if (near(p, o, 1.1)) water(o); });
  } });
  for (const o of holes) tap(o, () => { if (wet < n) water(o); });
  await ctx.wait(200);
  ctx.ask('They are thirsty! Water every little plant.'); ctx.next([can]);
  await allWet;
  ctx.next([]); ctx.step(); await ctx.wait(900); await ctx.say('Look, they are flowers!');

  // Find flowers by name: hearing the word and spotting the shape.
  stage.classList.add('solo');
  const CLUE = { triangle: 'three corners', star: 'five points' }, clue = s => level > 1 && CLUE[s];
  for (const s of shuffle(shapes).sort((a, b) => !!clue(b) - !!clue(a)).slice(0, quiz)) {
    const want = clue(s) ? `flower with ${clue(s)}` : `${s} flower`;
    const fresh = holes.map(o => { const c = o.cloneNode(true); o.replaceWith(c); return c; }); holes.splice(0, n, ...fresh);
    ctx.ask(`Can you find the ${want}?`); ctx.next(holes.filter(o => o.dataset.s === s));
    await new Promise(r => { let ok = false; for (const o of holes) tap(o, () => { if (ok) return; if (o.dataset.s !== s) return ctx.miss(o, `That one is a ${o.dataset.s}. Find the ${want}.`); ok = true; ctx.good(); sfx.yes(); burst(o); animate(o, 'hop'); r(); }); });
    ctx.next([]); ctx.step(); await ctx.say(clue(s) ? `Yes! A ${s} has ${clue(s)}!` : `Yes! The ${s}!`);
  }

  // Visitors! Count each ladybird as it flies away.
  const m = [6, 8, 10][level - 1], bugs = [];
  for (let i = 0; i < m; i++) {
    const b = h(`<button class="bug" aria-label="ladybird" style="left:${2 + (i + .1 + Math.random() * .5) * 80 / m}%;top:${i % 2 ? 78 + Math.random() * 6 : 27 + Math.random() * 6}%;--r:${Math.random() * 50 - 25}deg">${A.art('ladybird')}</button>`);
    scene.append(b); bugs.push(b);
  }
  sfx.gift(); ctx.ask('Ladybirds have come to visit! Tap them all and count.'); ctx.next([bugs[0]]);
  await new Promise(r => {
    let got = 0;
    for (const b of bugs) tap(b, () => {
      if (b.classList.contains('away')) return;
      b.classList.add('away'); ctx.good(); sfx.count(++got); ctx.say(String(got)); ctx.next(bugs.filter(x => !x.classList.contains('away')).slice(0, 1)); if (got === m) r();
    });
  });
  ctx.step(); await ctx.wait(700); await ctx.say(`${m} ladybirds! Bye bye!`);
}
