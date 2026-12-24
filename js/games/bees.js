// Bees: which has more, taking away, and filling a honeycomb up to ten or twenty.
import * as A from '../art.js';
import { h, tap, fly, burst, animate, shuffle, rand, press } from '../ui.js';
import { sfx } from '../sound.js';
import { emit } from '../fx.js';

const bees = n => n === 1 ? '1 bee' : `${n} bees`;
export default async function beehive(ctx) {
  const { stage, level } = ctx;
  ctx.pips(level === 1 ? 5 : 6);
  stage.innerHTML = '<div class="scene meadow"></div><div class="tray numbers"></div>';
  const [scene, tray] = stage.children;

  // More or fewer?
  for (let round = 0; round < 2; round++) {
    const fewer = round === 1 && level > 1, top = [7, 10, 10][level - 1], gap = [rand(2, 4), rand(2, 3), rand(1, 2)][level - 1];
    const small = rand(1, top - gap), big = small + gap, answer = fewer ? small : big, word = fewer ? 'fewer' : 'more';
    stage.classList.add('solo');
    scene.innerHTML = '<div class="patches"></div>';
    const patches = shuffle([small, big]).map(n => h(`<button class="patch" aria-label="${bees(n)}" data-n="${n}"><span class="swarm">${Array.from({ length: n }, (_, i) => `<i style="--i:${i}">${A.art('bee')}</i>`).join('')}</span><span class="bloomer">${A.art('flower')}</span><b class="num"></b></button>`));
    scene.firstChild.append(...patches); sfx.buzz();
    ctx.next(patches.filter(p => +p.dataset.n === answer)); ctx.ask(`Which flower has ${word} bees?`);
    await new Promise(done => {
      let ok = false;
      for (const p of patches) tap(p, () => {
        if (ok) return;
        const n = +p.dataset.n; p.querySelector('.num').textContent = n;
        if (n !== answer) return ctx.miss(p, `That one has ${n}. Count them both. Which has ${word}?`);
        ok = true; ctx.good(); ctx.next([]); sfx.yes(); burst(p); patches.forEach(x => { x.querySelector('.num').textContent = x.dataset.n; }); animate(p, 'hop'); done();
      });
    });
    ctx.step(); await ctx.say(`Yes! ${answer} is ${word} than ${fewer ? big : small}.`);
  }

  // Taking away: some bees fly home to the hive.
  stage.classList.remove('solo');
  let before = -1;
  for (let round = 0; round < 2; round++) {
    let a, b; do { a = [rand(3, 6), rand(5, 10), rand(8, 12)][level - 1]; b = [rand(1, 2), rand(1, 3), rand(2, 5)][level - 1]; } while (a - b === before);
    const left = before = a - b;
    scene.innerHTML = `<div class="card sum"><b class="num">${a}</b><b class="num">−</b><b class="num">${b}</b><b class="num">=</b><b class="num ans">?</b></div><div class="flight"><div class="hive">${A.hive()}</div><div class="cloudofbees ${a > 6 ? 'many' : ''}"></div></div>`;
    const hive = scene.querySelector('.hive'), out = scene.querySelector('.cloudofbees'), ans = scene.querySelector('.ans');
    const all = Array.from({ length: a }, (_, i) => h(`<button class="flyer" aria-label="bee" style="--i:${i}">${A.art('bee')}</button>`)); out.append(...all);
    tray.className = 'tray numbers'; tray.innerHTML = ''; sfx.buzz();
    ctx.next([all[0]]); ctx.ask(`${bees(a)} are playing. Tap ${b} to send ${b > 1 ? 'them' : 'it'} home.`);
    await new Promise(done => {
      let home = 0, inside = 0;
      for (const x of all) tap(x, async () => {
        if (home >= b || x.classList.contains('gone')) return;
        const n = ++home; ctx.good(); ctx.say(String(n)); sfx.buzz();
        const f = fly(x, hive, { ms: 620, size: 16 }); x.classList.add('gone'); ctx.next(home < b ? all.filter(y => !y.classList.contains('gone')).slice(0, 1) : []);
        await f; if (!ctx.alive) return;
        sfx.count(n); animate(hive, 'squash'); if (++inside === b) done();
      });
    });
    await ctx.wait(500);
    await press(ctx, tray, { answer: left, low: 0, high: 20, ask: `${bees(b)} went home. How many bees are left?`, wrong: n => `That's ${n}. Count the bees still playing.` });
    ans.textContent = left; animate(ans, 'pop'); burst(ans); ctx.step();
    await ctx.say(`Yes! ${a} take away ${b} leaves ${left}!`);
  }

  // Honeycomb: count on until it is full. Ten cells, or two tens for twenty.
  const goal = level === 3 ? 20 : 10, start = [rand(4, 6), rand(3, 7), rand(12, 16)][level - 1], more = goal - start;
  scene.innerHTML = `<div class="card sum"><b class="num">${start}</b><b class="num">+</b><b class="num ans">?</b><b class="num">=</b><b class="num">${goal}</b></div><div class="comb ${goal > 10 ? 'twenty' : ''}">${Array.from({ length: goal }, (_, i) => `<i class="${i < start ? 'on' : ''}"></i>`).join('')}</div>`;
  const cells = scene.querySelectorAll('.comb i'), ans = scene.querySelector('.ans');
  tray.className = 'tray numbers'; tray.innerHTML = '';
  const pot = h(`<button class="item pot" aria-label="honey pot">${A.art('honey')}</button>`); tray.append(pot);
  ctx.next([pot]); ctx.ask(`${start} are full of honey. Tap the pot to fill it up to ${goal}!`);
  await new Promise(done => {
    let n = start;
    tap(pot, () => {
      if (n >= goal) return;
      const c = cells[n++]; c.classList.add('on'); animate(c, 'pop'); animate(pot, 'squash'); ctx.good(); ctx.say(String(n)); sfx.count(n - start);
      const r = c.getBoundingClientRect(); emit(r.left + r.width / 2, r.top + r.height / 2, { n: 7, colours: ['#f0ce8a', '#fbe9c0', '#e8b765'], shape: ['drop', 'dot'], speed: .6, up: .6, gravity: .06, size: 2.2, life: .6 });
      if (n === goal) { ctx.next([]); done(); }
    });
  });
  ctx.step(); sfx.yes(); await ctx.wait(500);
  if (level > 1) {
    await ctx.say(`${goal}! It's full!`);
    cells.forEach((c, i) => c.classList.toggle('new', i >= start));
    await press(ctx, tray, { answer: more, low: 1, high: 10, ask: `There were ${start}. How many more did you need to make ${goal}?`, wrong: n => `That's ${n}. Count the bright new ones.` });
    ctx.step();
  }
  ans.textContent = more; animate(ans, 'pop'); burst(scene.querySelector('.comb'), ['#f0ce8a', '#fbe9c0', '#fff'], 22); sfx.tada();
  await ctx.say(`${start} and ${more} make ${goal}! Yummy honey!`);
}
