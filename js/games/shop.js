// Shop: choose a shop to run, serve animal customers the right number of things, press the number, put the coins in the till.
import * as A from '../art.js';
import { h, tap, carry, fly, burst, animate, shuffle, pick, rand, near, choose } from '../ui.js';
import { sfx } from '../sound.js';
import { emit } from '../fx.js';

const GOODS = { apple: ['apple', 'apples'], pear: ['pear', 'pears'], banana: ['banana', 'bananas'], tomato: ['tomato', 'tomatoes'], carrot: ['carrot', 'carrots'], cookie: ['cookie', 'cookies'], egg: ['egg', 'eggs'], bread: ['slice of bread', 'slices of bread'], flower: ['flower', 'flowers'], strawberry: ['strawberry', 'strawberries'],
  ball: ['ball', 'balls'], kite: ['kite', 'kites'], drum: ['drum', 'drums'], train: ['train', 'trains'], star: ['toy star', 'toy stars'], teapot: ['teapot', 'teapots'],
  cupcake: ['cupcake', 'cupcakes'], cake: ['cake', 'cakes'], cup: ['hot chocolate', 'hot chocolates'], pizza: ['pizza', 'pizzas'], cheese: ['piece of cheese', 'pieces of cheese'], milk: ['carton of milk', 'cartons of milk'] };
const SHOPS = {
  food: { name: 'the fruit and veg shop', art: 'apple', stock: ['apple', 'pear', 'banana', 'tomato', 'carrot', 'strawberry'] },
  toys: { name: 'the toy shop', art: 'train', stock: ['ball', 'kite', 'drum', 'train', 'star', 'teapot'] },
  cafe: { name: 'the café', art: 'cupcake', stock: ['cupcake', 'cake', 'cup', 'cookie', 'pizza', 'bread'] },
};
const WHO = { bear: 'Bear', bunny: 'Bunny', cat: 'Cat', fox: 'Fox', duck: 'Duck', owl: 'Owl', frog: 'Frog' };

export default async function shop(ctx) {
  const { stage, level } = ctx, customers = shuffle(Object.keys(WHO)).slice(0, 3);
  ctx.pips(6);
  const type = await choose(ctx, 'Which shop shall we open today?', shuffle(Object.keys(SHOPS)).map(id => ({ id, name: SHOPS[id].name, art: `<span class="shopfront ${id}">${A.art(SHOPS[id].art)}</span>` }))), stock = SHOPS[type].stock;
  stage.innerHTML = `<div class="scene store ${type}"><div class="awning"></div><div class="wall">${stock.slice(0, 5).map(k => A.art(k)).join('')}</div><div class="buyer"></div><div class="wish card"></div><div class="counter"><div class="goods"></div></div></div><div class="tray shelf"></div>`;
  const [scene, tray] = stage.children, q = s => scene.querySelector(s), buyer = q('.buyer'), wish = q('.wish'), goods = q('.goods'), counter = q('.counter');
  tap(buyer, () => { animate(buyer, 'hop'); sfx.giggle(); });
  let before = 0;
  for (const who of customers) {
    const kinds = shuffle(stock), wanted = [];
    if (level < 3) { let n; do n = level === 1 ? rand(2, 5) : rand(4, 9); while (n === before); before = n; wanted.push({ k: kinds[0], n }); }
    else { wanted.push({ k: kinds[0], n: rand(2, 5) }, { k: kinds[1], n: rand(1, 5) }); }
    const total = wanted.reduce((t, w) => t + w.n, 0), noun = w => `${w.n} ${GOODS[w.k][w.n > 1 ? 1 : 0]}`;
    buyer.innerHTML = A.critter(who, 'wave'); buyer.className = 'buyer arrive'; goods.innerHTML = ''; goods.classList.toggle('lots', total > 5); tray.className = 'tray shelf';
    wish.innerHTML = wanted.map(w => `<span class="line ${w.n > 4 || (level === 3 && w.n > 3) ? 'lots' : ''}"><b class="num">${w.n}</b>${A.art(w.k).repeat(w.n)}</span>`).join(''); animate(wish, 'enter');
    const got = {}; let full;
    const served = new Promise(r => { full = r; });
    tray.innerHTML = '';
    const buttons = {};
    const need = () => wanted.filter(w => (got[w.k] || 0) < w.n).map(w => buttons[w.k]);
    for (const k of shuffle([...wanted.map(w => w.k), ...kinds.slice(2, level === 1 ? 4 : 6 - wanted.length)])) {
      const b = buttons[k] = h(`<button class="item" aria-label="${GOODS[k][0]}">${A.art(k)}</button>`);
      const sell = async (dropped) => {
        const w = wanted.find(x => x.k === k);
        if (!w) return ctx.miss(b, `${WHO[who]} wants ${wanted.map(noun).join(' and ')}.`);
        if ((got[k] || 0) >= w.n) { if (need().length) ctx.miss(b, `That's enough. Now ${wanted.filter(x => (got[x.k] || 0) < x.n).map(noun).join(' and ')}.`); return; }
        const c = got[k] = (got[k] || 0) + 1, t = Object.values(got).reduce((a, x) => a + x, 0);
        ctx.good(); ctx.say(String(c)); ctx.next(need());
        const spot = h(`<span class="bought">${A.art(k)}</span>`); spot.style.visibility = 'hidden'; goods.append(spot);
        if (!dropped) await fly(b, spot);
        if (!ctx.alive) return;
        spot.style.visibility = ''; animate(spot, 'pop'); sfx.count(c);
        wish.querySelectorAll('.line')[wanted.indexOf(w)]?.querySelectorAll('svg')[c - 1]?.classList.add('ticked');
        if (t === total) full();
      };
      carry(b, { onTap: () => sell(), onDrop: p => { if (!near(p, counter, 1.1) && !near(p, buyer, 1.2)) return false; sell(true); return wanted.some(x => x.k === k); } });
      tray.append(b);
    }
    ctx.ask(`Hello! ${WHO[who]} would like ${wanted.map(noun).join(' and ')}, please.`); ctx.next(need());
    await served;
    ctx.next([]); ctx.step(); await ctx.wait(700);

    // How many altogether? Press the numeral.
    wish.classList.add('hide');
    const opts = new Set([total]); while (opts.size < (level === 1 ? 2 : 3)) opts.add(Math.max(1, total + pick([-2, -1, 1, 2])));
    tray.className = 'tray tills'; tray.innerHTML = `<div class="till">${A.art('till')}</div>`;
    const row = h('<div class="keys"></div>'); tray.append(row);
    await new Promise(r => {
      let ok = false;
      for (const n of [...opts].sort((a, b) => a - b)) {
        const b = tap(h(`<button class="key num" aria-label="${n}">${n}</button>`), () => {
          if (ok) return;
          if (n !== total) return ctx.miss(b, `That's ${n}. Let's count them: ${Array.from({ length: total }, (_, i) => i + 1).join(', ')}.`);
          ok = true; ctx.good(); ctx.next([]); b.classList.add('yes'); burst(b); r();
        });
        row.append(b); if (n === total) ctx.next([b]);
      }
      ctx.ask(level < 3 ? `How many ${GOODS[wanted[0].k][1]}? Press the number.` : `${wanted[0].n} and ${wanted[1].n}. How many things altogether? Press the number.`);
    });
    sfx.till(); await ctx.say(`Yes, ${total}! That's ${total} ${total > 1 ? 'coins' : 'coin'}.`);
    // She takes the money: one coin at a time into the till.
    const till = tray.querySelector('.till'); row.className = `keys coins ${total > 6 ? 'many' : ''}`; till.classList.toggle('little', total > 6); row.innerHTML = '';
    const coins = Array.from({ length: total }, () => h(`<button class="coin" aria-label="coin">${A.art('coin')}</button>`)); row.append(...coins);
    ctx.ask('Put the coins in the till!'); ctx.next([coins[0]]);
    await new Promise(r => {
      let paid = 0;
      for (const c of coins) {
        const pay = async dropped => {
          if (c.classList.contains('gone')) return;
          const i = ++paid; ctx.good(); ctx.say(String(i)); const f = dropped ? null : fly(c, till, { size: 26, ms: 380 }); c.classList.add('gone');
          ctx.next(coins.filter(x => !x.classList.contains('gone')).slice(0, 1)); await f; if (!ctx.alive) return;
          sfx.count(i); animate(till, 'squash'); { const t = till.getBoundingClientRect(); emit(t.left + t.width / 2, t.top + t.height * .2, { n: 8, colours: ['#f0ce8a', '#fbe9c0'], shape: 'star', up: 1.2, size: 2, life: .6 }); } if (i === total) r();
        };
        carry(c, { onTap: () => pay(), onDrop: p => { if (!near(p, till, 1.4)) return false; pay(true); return true; } });
      }
    });
    sfx.till(); ctx.step(); wish.classList.remove('hide'); wish.innerHTML = A.art('heart'); wish.classList.add('thanks'); animate(wish, 'enter');
    goods.querySelectorAll('.bought').forEach(g => { fly(g, buyer, { ms: 500, size: 12 }); g.style.visibility = 'hidden'; });
    animate(buyer, 'hop'); burst(wish, ['#f4b0c4', '#ec93a9', '#fff'], 14);
    await ctx.say(`Thank you! Bye bye, ${WHO[who]}!`);
    buyer.className = 'buyer leave'; await ctx.wait(420); wish.classList.remove('thanks');
  }
}
