// Bakery: count ingredients into the bowl, stir, bake, then decorate freely.
import * as A from '../art.js';
import { h, tap, carry, fly, burst, animate, shuffle, pick, rand, near } from '../ui.js';
import { sfx } from '../sound.js';

const FOOD = {
  egg: ['egg', 'eggs'], strawberry: ['strawberry', 'strawberries'], banana: ['banana', 'bananas'], apple: ['apple', 'apples'],
  carrot: ['carrot', 'carrots'], cookie: ['cookie', 'cookies'], butter: ['pat of butter', 'pats of butter'], milk: ['carton of milk', 'cartons of milk'], flour: ['bag of flour', 'bags of flour'],
};
const MIX = { egg: '#ffdf8a', strawberry: '#ff9dbb', banana: '#ffe79a', apple: '#ffcf9e', carrot: '#ffb469', cookie: '#d9a066', butter: '#ffe27a', milk: '#fff3dc', flour: '#fff6e3' };
const ICING = [['#ff8fb1', 'pink'], ['#8fd6f0', 'blue'], ['#ffdc5e', 'yellow'], ['#b79ced', 'purple']];

export default async function bake(ctx) {
  const { stage, level } = ctx;
  const steps = level, max = [3, 4, 5][level - 1];
  const recipe = shuffle(Object.keys(FOOD)).slice(0, steps + 1).map((k, i) => {
    const single = ['butter', 'milk', 'flour'].includes(k);
    return { k, n: single ? rand(1, 2) : rand(i ? 1 : 2, max) };
  });
  ctx.pips(recipe.length + 3);
  stage.innerHTML = '<div class="scene kitchen"><div class="card count"></div><div class="bowl"><div class="layer"></div><div class="layer mix"></div><div class="layer peek"></div><div class="layer front"></div></div></div><div class="tray shelf"></div>';
  const [scene, tray] = stage.children, card = scene.querySelector('.count'), bowl = scene.querySelector('.bowl'), mix = scene.querySelector('.mix'), peek = scene.querySelector('.peek');
  bowl.children[0].innerHTML = A.bowlBack(); bowl.children[3].innerHTML = A.bowlFront();

  for (const { k, n } of recipe) {
    const [one, many] = FOOD[k], noun = n > 1 ? many : one;
    let count = 0, landed = 0, all;
    const finished = new Promise(r => { all = r; });
    card.innerHTML = `${A.art(k)}<b class="num">${n}</b><span class="dots">${'<i></i>'.repeat(n)}</span>`;
    animate(card, 'enter');
    const others = shuffle(Object.keys(FOOD).filter(x => !recipe.some(r => r.k === x))).slice(0, level === 1 ? 2 : 3);
    tray.innerHTML = '';
    for (const f of shuffle([k, ...others])) {
      const b = h(`<button class="item" aria-label="${FOOD[f][0]}">${A.art(f)}</button>`);
      const use = async (from) => {
        if (count >= n) return;
        if (f !== k) { ctx.miss(b, `That's the ${f}. We need the ${noun}.`); return; }
        const c = ++count;
        ctx.good(); ctx.say(String(c));
        if (c === n) ctx.next([]);
        if (!from) await fly(b, bowl, { size: 46, spin: 200 });
        if (!ctx.alive) return;
        sfx.count(c); card.querySelectorAll('.dots i')[c - 1]?.classList.add('on');
        animate(bowl, 'squash'); mix.innerHTML = A.batter(MIX[k]);
        peek.innerHTML = A.art(k) + (c > 1 ? A.art(k) : '') + (c > 2 ? A.art(k) : '');
        if (++landed === n) all();
      };
      carry(b, { onTap: () => use(), onDrop: p => { if (!near(p, bowl, 1.5)) return false; use(p); return f === k; } });
      tray.append(b);
      if (f === k) ctx.next([b]);
    }
    ctx.ask(`Put ${n} ${noun} in the bowl.`);
    await finished;
    await ctx.wait(420);
    ctx.step(); sfx.yes(); burst(bowl);
    await ctx.say(`${n} ${noun}! ${pick(['Well done!', 'Perfect!', 'Great counting!'])}`);
    peek.innerHTML = '';
  }

  // Stir
  card.classList.add('hide'); tray.innerHTML = ''; stage.classList.add('solo');
  mix.innerHTML = A.batter('#ffc1d4');
  const spoon = h(`<div class="spoon">${A.spoon()}</div>`), ring = h('<div class="ring"><i></i></div>');
  bowl.insertBefore(spoon, bowl.children[3]); scene.append(ring);
  ctx.ask('Now stir it all up! Round and round.'); ctx.next([bowl]);
  await new Promise(done => {
    let p = 0, over = false, last = {}, ang = 0;
    const add = v => {
      if (over) return;
      p += v; ang += v * 14; ctx.good();
      spoon.style.transform = `translateX(${Math.sin(ang) * 48}%) rotate(${Math.sin(ang) * 9}deg)`;
      mix.querySelector('.swirl').style.transform = `rotate(${Math.sin(ang) * 14}deg) scaleX(${Math.cos(ang) > 0 ? 1 : -1})`;
      ring.firstChild.style.width = Math.min(100, p * 100) + '%';
      if (p >= 1) { over = true; done(); }
    };
    scene.addEventListener('pointerdown', e => { last[e.pointerId] = [e.clientX, e.clientY]; if (!over) sfx.swish(); add(.07); });
    scene.addEventListener('pointermove', e => {
      const l = last[e.pointerId]; if (!l) return;
      const d = Math.hypot(e.clientX - l[0], e.clientY - l[1]);
      if (d > 14) { last[e.pointerId] = [e.clientX, e.clientY]; add(d / innerWidth / 5); if (Math.random() < .12) sfx.swish(); }
    });
    for (const t of ['pointerup', 'pointercancel']) scene.addEventListener(t, e => { delete last[e.pointerId]; });
    bowl.tabIndex = 0; bowl.setAttribute('role', 'button'); bowl.setAttribute('aria-label', 'stir');
    bowl.addEventListener('click', e => { if (!e.detail) add(.15); });
    bowl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') add(.15); });
  });
  ctx.next([]); ctx.step(); sfx.yes(); burst(bowl);
  await ctx.say('Lovely and smooth!');

  // Bake
  scene.innerHTML = `<button class="oven" aria-label="oven">${A.oven()}<b class="num"></b></button>`;
  const oven = scene.firstChild, num = oven.lastChild;
  animate(oven, 'enter'); ctx.ask('Tap the oven to bake the cakes.'); ctx.next([oven]);
  await new Promise(r => tap(oven, r));
  ctx.next([]); ctx.good(); oven.classList.add('hot'); sfx.pop();
  for (const [n, w] of [[3, 'Three'], [2, 'Two'], [1, 'One']]) { num.textContent = n; animate(num, 'pop'); sfx.count(n); ctx.say(w); await ctx.wait(1000); }
  num.textContent = ''; sfx.ding(); ctx.step(); animate(oven, 'squash');
  await ctx.say('Ding! The cakes are ready.');

  // Decorate
  stage.classList.remove('solo');
  scene.innerHTML = '<div class="cake"><div class="base"></div></div>';
  const cake = scene.firstChild, baseEl = cake.firstChild;
  const paint = c => { baseEl.innerHTML = A.plainCupcake(c); };
  paint('#fff0da'); animate(cake, 'enter');
  const ready = h(`<button class="round go" aria-label="finished">${A.art('tick')}</button>`);
  const SPOTS = [[50, 12], [31, 27], [69, 27], [22, 46], [78, 46], [50, 26], [38, 55], [62, 55]];
  let used = 0;
  const topping = (k, at) => {
    if (cake.querySelectorAll(".topping").length > 15) return;
    const [x, y] = at || SPOTS[used++ % SPOTS.length];
    const t = h(`<span class="topping" style="left:${x}%;top:${y}%">${A.art(k)}</span>`); cake.append(t); animate(t, 'pop'); sfx.pop(); ctx.good(); show();
  };
  const show = () => { if (!ready.isConnected) { stage.append(ready); animate(ready, 'enter'); } };
  tray.classList.add('decor');
  for (const [c, name] of ICING) tray.append(tap(h(`<button class="item icing" aria-label="${name} icing" style="--c:${c}"><i></i></button>`), () => { paint(c); animate(cake, 'squash'); sfx.pop(); ctx.good(); ctx.say(name); show(); }));
  for (const k of ['strawberry', 'star', 'heart', 'flower']) {
    const b = h(`<button class="item" aria-label="${k}">${A.art(k)}</button>`);
    carry(b, { onTap: () => topping(k), onDrop: p => {
      const r = cake.getBoundingClientRect(), x = (p.x - r.left) / r.width * 100, y = (p.y - r.top) / r.height * 100;
      if (x < 4 || x > 96 || y < 0 || y > 92) return false;
      topping(k, [x, y]); return true;
    } });
    tray.append(b);
  }
  ctx.ask('Decorate your cake any way you like! Press the tick when it is finished.');
  await new Promise(r => tap(ready, r));
  ready.remove(); ctx.step(); burst(cake, undefined, 16);
  await ctx.say('Yum! What a beautiful cake.');
}
