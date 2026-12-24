// Shop: serve animal customers the right number of things, press the number, count the coins.
import * as A from '../art.js';
import { h, tap, carry, fly, burst, animate, shuffle, pick, rand, near } from '../ui.js';
import { sfx } from '../sound.js';

const GOODS = { apple: ['apple', 'apples'], pear: ['pear', 'pears'], banana: ['banana', 'bananas'], tomato: ['tomato', 'tomatoes'], carrot: ['carrot', 'carrots'], cookie: ['cookie', 'cookies'], egg: ['egg', 'eggs'], bread: ['slice of bread', 'slices of bread'], flower: ['flower', 'flowers'], strawberry: ['strawberry', 'strawberries'] };
const WHO = { bear: 'Bear', bunny: 'Bunny', cat: 'Cat', fox: 'Fox', duck: 'Duck' };

export default async function shop(ctx) {
  const { stage, level } = ctx, customers = shuffle(Object.keys(WHO)).slice(0, 3);
  ctx.pips(6);
  stage.innerHTML = '<div class="scene store"><div class="awning"></div><div class="buyer"></div><div class="wish card"></div><div class="counter"><div class="goods"></div></div></div><div class="tray shelf"></div>';
  const [scene, tray] = stage.children, q = s => scene.querySelector(s), buyer = q('.buyer'), wish = q('.wish'), goods = q('.goods'), counter = q('.counter');
  let before = 0;
  for (const who of customers) {
    const kinds = shuffle(Object.keys(GOODS)), wanted = [];
    if (level < 3) { let n; do n = rand(1, level === 1 ? 3 : 5); while (n === before); before = n; wanted.push({ k: kinds[0], n }); }
    else { wanted.push({ k: kinds[0], n: rand(1, 3) }, { k: kinds[1], n: rand(1, 3) }); }
    const total = wanted.reduce((t, w) => t + w.n, 0), noun = w => `${w.n} ${GOODS[w.k][w.n > 1 ? 1 : 0]}`;
    buyer.innerHTML = A.art(who); buyer.className = 'buyer arrive'; goods.innerHTML = ''; tray.className = 'tray shelf';
    wish.innerHTML = wanted.map(w => `<span class="line"><b class="num">${w.n}</b>${A.art(w.k).repeat(w.n)}</span>`).join(''); animate(wish, 'enter');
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
      ctx.ask(level < 3 ? `How many ${GOODS[wanted[0].k][1]}? Press the number.` : 'How many things altogether? Press the number.');
    });
    sfx.till(); await ctx.say(`Yes, ${total}! That's ${total} ${total > 1 ? 'coins' : 'coin'}.`);
    const till = tray.querySelector('.till'), purse = h(`<span class="purse">${A.art('coin')}</span>`); scene.append(purse);
    for (let i = 1; i <= total; i++) { fly(purse, till, { size: 26, ms: 420 }); ctx.say(String(i)); await ctx.wait(430); sfx.count(i); animate(till, 'squash'); await ctx.wait(270); }
    purse.remove(); ctx.step(); wish.classList.remove('hide'); wish.innerHTML = A.art('heart'); wish.classList.add('thanks'); animate(wish, 'enter');
    goods.querySelectorAll('.bought').forEach(g => { fly(g, buyer, { ms: 500, size: 12 }); g.style.visibility = 'hidden'; });
    animate(buyer, 'hop');
    await ctx.say(`Thank you! Bye bye, ${WHO[who]}!`);
    buyer.className = 'buyer leave'; await ctx.wait(420); wish.classList.remove('thanks');
  }
}
