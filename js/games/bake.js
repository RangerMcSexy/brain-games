// Bakery: choose a bake, count ingredients into the bowl, stir, bake, decorate, then share it with a friend.
import * as A from '../art.js';
import { h, tap, carry, fly, burst, animate, shuffle, pick, rand, near, choose } from '../ui.js';
import { sfx } from '../sound.js';
import { emit, puffAt } from '../fx.js';

const FOOD = {
  egg: ['egg', 'eggs'], strawberry: ['strawberry', 'strawberries'], banana: ['banana', 'bananas'], apple: ['apple', 'apples'],
  carrot: ['carrot', 'carrots'], cookie: ['cookie', 'cookies'], tomato: ['tomato', 'tomatoes'], mushroom: ['mushroom', 'mushrooms'], cheese: ['piece of cheese', 'pieces of cheese'], butter: ['pat of butter', 'pats of butter'], milk: ['carton of milk', 'cartons of milk'], flour: ['bag of flour', 'bags of flour'],
};
const MIX = { egg: '#efdcac', strawberry: '#f2b6c7', banana: '#efe1b5', apple: '#f0d3b6', carrot: '#f1c499', cookie: '#dab896', tomato: '#f3b5a1', mushroom: '#e8dacc', cheese: '#efdd9d', butter: '#efdea4', milk: '#fdf3e0', flour: '#fef6e6' };
const ICING = [['#f3aec1', 'pink icing'], ['#afd7e7', 'blue icing'], ['#efdb97', 'yellow icing'], ['#c4b5e6', 'purple icing']];
const SWEET = ['strawberry', 'star', 'heart', 'flower'];
const BAKES = {
  cupcake: { one: 'cupcake', name: 'cupcakes', food: ['egg', 'butter', 'milk', 'flour', 'strawberry', 'banana'], draw: A.plainCupcake, blank: '#fdf0de', paints: ICING, tops: SWEET, spots: [[50, 12], [31, 27], [69, 27], [22, 46], [78, 46], [50, 26], [38, 55], [62, 55]] },
  pizza: { one: 'pizza', name: 'pizza', food: ['flour', 'tomato', 'cheese', 'mushroom', 'milk'], draw: A.plainPizza, blank: '#efe2c5', paints: [['#e99080', 'tomato sauce'], ['#efdb9d', 'melted cheese'], ['#b4d49a', 'green pesto'], ['#fdf3e0', 'creamy sauce']], tops: ['tomato', 'mushroom', 'cheese', 'carrot'], spots: [[50, 24], [28, 35], [72, 35], [26, 60], [74, 60], [50, 72], [37, 70], [63, 70]] },
  cake: { one: 'birthday cake', name: 'a birthday cake', food: ['egg', 'butter', 'milk', 'flour', 'strawberry', 'carrot'], draw: A.plainCake, blank: '#fdf0de', paints: ICING, tops: SWEET, spots: [[34, 60], [66, 60], [18, 62], [82, 62], [50, 64], [30, 82], [70, 82], [50, 84]], candles: true },
};
const EATERS = { bear: 'Bear', bunny: 'Bunny', cat: 'Cat', fox: 'Fox', frog: 'Frog', owl: 'Owl' };

export default async function bake(ctx) {
  const { stage, level } = ctx;
  const steps = [1, 2, 2][level - 1], [min, max] = [[3, 5], [4, 7], [6, 10]][level - 1]; // the first ingredient is the big count
  const what = await choose(ctx, 'What shall we bake today?', shuffle(Object.keys(BAKES)).map(id => ({ id, name: BAKES[id].name, art: A.art(id) })));
  const bakeIt = BAKES[what];
  const recipe = shuffle(bakeIt.food).slice(0, steps + 1).map((k, i) => {
    const single = ['butter', 'milk', 'flour', 'cheese'].includes(k);
    return { k, n: i ? rand(1, single ? 3 : Math.min(5, max)) : rand(min, max) };
  });
  ctx.pips(recipe.length + 4);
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
        animate(bowl, 'squash'); mix.innerHTML = A.batter(MIX[k]); animate(mix, 'plop');
        { const r = bowl.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .28; k === 'flour' ? puffAt(peek, ['#fff', '#fdf3e2'], 14) : emit(x, y, { n: 12, colours: [MIX[k], '#fff'], shape: ['drop', 'dot'], up: 1.6, speed: .6, gravity: .08, size: 2.4 }); }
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
  mix.innerHTML = A.batter('#f0cad5');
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
      if (Math.random() < .3) { const r = bowl.getBoundingClientRect(); emit(r.left + r.width * (.5 + Math.sin(ang) * .25), r.top + r.height * .3, { n: 3, colours: ['#f7cdd8', '#fff'], up: 1, speed: .4, size: 1.8, gravity: .07 }); }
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
  scene.innerHTML = `<button class="oven" aria-label="oven">${A.oven(what)}<b class="num"></b></button>`;
  const oven = scene.firstChild, num = oven.lastChild;
  animate(oven, 'enter'); ctx.ask(`Tap the oven to bake the ${bakeIt.one}${what === 'cupcake' ? 's' : ''}.`); ctx.next([oven]);
  await new Promise(r => tap(oven, r));
  ctx.next([]); ctx.good(); oven.classList.add('hot'); sfx.pop();
  // Count down from five, or from ten once she is flying.
  for (let n = level === 3 ? 10 : 5; n; n--) { num.textContent = n; animate(num, 'pop'); sfx.count(n); ctx.say(`${n}.`); await ctx.wait(900); }
  num.textContent = ''; sfx.ding(); ctx.step(); oven.classList.add('done'); oven.append(h(A.steam())); puffAt(oven, ['#fff', '#f7e3d4'], 16); animate(oven, 'squash');
  await ctx.say(`Ding! ${what === 'cupcake' ? 'The cupcakes are' : `The ${bakeIt.one} is`} ready.`);

  // Decorate
  stage.classList.remove('solo');
  scene.innerHTML = '<div class="cake"><div class="base"></div></div>';
  const cake = scene.firstChild, baseEl = cake.firstChild;
  const paint = c => { baseEl.innerHTML = bakeIt.draw(c); };
  paint(bakeIt.blank); animate(cake, 'enter'); cake.append(h(A.steam()));
  const ready = h(`<button class="round go" aria-label="finished">${A.art('tick')}</button>`);
  const SPOTS = bakeIt.spots;
  let used = 0, served = false;
  const topping = (k, at) => {
    if (served || cake.querySelectorAll('.topping').length > 15) return;
    const [x, y] = at || SPOTS[used++ % SPOTS.length];
    const t = h(`<span class="topping" style="left:${x}%;top:${y}%">${A.art(k)}</span>`); cake.append(t); animate(t, 'land'); sfx.pop(); setTimeout(() => { if (t.isConnected) { animate(baseEl, 'squash'); burst(t, undefined, 4); } }, 160); ctx.good(); show();
  };
  const show = () => { if (!ready.isConnected) { stage.append(ready); animate(ready, 'enter'); } };
  tray.classList.add('decor');
  for (const [c, name] of bakeIt.paints) tray.append(tap(h(`<button class="item icing" aria-label="${name}" style="--c:${c}"><i></i></button>`), () => { if (served) return; paint(c); animate(cake, 'squash'); sfx.pop(); ctx.good(); ctx.say(name); show(); }));
  for (const k of bakeIt.tops) {
    const b = h(`<button class="item" aria-label="${k}">${A.art(k)}</button>`);
    carry(b, { onTap: () => topping(k), onDrop: p => {
      const r = cake.getBoundingClientRect(), x = (p.x - r.left) / r.width * 100, y = (p.y - r.top) / r.height * 100;
      if (x < 4 || x > 96 || y < 0 || y > 92) return false;
      topping(k, [x, y]); return true;
    } });
    tray.append(b);
  }
  cake.querySelector('.steam')?.classList.add('fade');
  ctx.ask(`Decorate your ${bakeIt.one} any way you like! Press the tick when it is finished.`);
  await new Promise(r => tap(ready, r));
  served = true; ready.remove(); ctx.step(); burst(cake, undefined, 16);
  await ctx.say(`Wow! What a beautiful ${bakeIt.one}.`);
  tray.innerHTML = ''; tray.classList.remove('decor'); stage.classList.add('solo');

  // Birthday cakes need candles: count them as they go out.
  if (bakeIt.candles) {
    const n = level + 3;
    const candles = Array.from({ length: n }, (_, i) => { const c = h(`<button class="candle" aria-label="candle" style="left:${50 + (i - (n - 1) / 2) * 13}%">${A.candle(ICING[i % 4][0])}</button>`); cake.append(c); animate(c, 'enter'); return c; });
    ctx.ask(`Happy birthday! Tap the candles to blow them out.`); ctx.next([candles[0]]);
    await new Promise(r => {
      let out = 0;
      for (const c of candles) tap(c, () => {
        if (c.classList.contains('out')) return;
        c.classList.add('out'); ctx.good(); sfx.puff(); const p = h(`<span class="puff">${A.art('puff')}</span>`); c.append(p); setTimeout(() => p.remove(), 700);
        ctx.say(String(++out)); ctx.next(candles.filter(x => !x.classList.contains('out')).slice(0, 1)); if (out === n) r();
      });
    });
    await ctx.wait(500); burst(cake, undefined, 18); sfx.tada(); await ctx.say(`${n} candles! Hooray!`);
    candles.forEach(c => c.remove());
  }

  // Share it: three big bites.
  const who = pick(Object.keys(EATERS)), eater = h(`<div class="eater">${A.critter(who, 'wave')}</div>`);
  scene.classList.add('sharing'); scene.append(eater); animate(eater, 'enter'); sfx.giggle();
  cake.setAttribute('role', 'button'); cake.tabIndex = 0; cake.setAttribute('aria-label', `feed ${EATERS[who]}`);
  ctx.ask(`${EATERS[who]} is hungry! Tap the ${bakeIt.one} to share it.`); ctx.next([cake]);
  await new Promise(r => {
    let bites = 0, last = 0;
    const bite = () => {
      if (bites > 2 || performance.now() - last < 350) return;
      last = performance.now(); cake.classList.replace(`bite${bites}`, `bite${bites + 1}`) || cake.classList.add('bite1'); bites++;
      ctx.good(); sfx.crunch(); animate(eater, 'chomp'); { const r = cake.getBoundingClientRect(); emit(r.right - r.width * .2, r.top + r.height * .45, { n: 14, colours: ['#edd8b8', '#f4b0c4', '#fff'], shape: 'dot', up: 1.1, speed: .7, gravity: .09, size: 2 }); } burst(eater, ['#efd9b7', '#dbb28a', '#f2b6c7'], 8);
      if (bites === 3) { ctx.next([]); r(); } else ctx.say(pick(['Yum!', 'Munch munch!', 'Mmm!', 'Nom nom!']));
    };
    tap(cake, bite); tap(eater, bite);
  });
  ctx.step(); await ctx.wait(350); animate(eater, 'hop'); sfx.giggle();
  await ctx.say(`Delicious! Thank you, says ${EATERS[who]}.`);
}
