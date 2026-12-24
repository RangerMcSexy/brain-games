// Picnic: a gentle memory game. Lift the lids and find two the same.
import * as A from '../art.js';
import { h, tap, burst, animate, shuffle } from '../ui.js';
import { sfx } from '../sound.js';

const FOOD = ['apple', 'banana', 'strawberry', 'carrot', 'pear', 'cookie', 'cheese', 'cupcake', 'milk', 'bread', 'cake', 'egg'];
export default async function picnic(ctx) {
  const { stage, level } = ctx, pairs = [3, 4, 6][level - 1];
  ctx.pips(pairs);
  stage.classList.add('solo');
  stage.innerHTML = `<div class="scene rug p${pairs}"></div>`;
  const rug = stage.firstChild, foods = shuffle(FOOD).slice(0, pairs);
  const cards = shuffle([...foods, ...foods]).map(f => { const b = h(`<button class="dish open" aria-label="covered dish" data-f="${f}">${A.plate()}<span class="food">${A.art(f)}</span><span class="lid">${A.cloche()}</span></button>`); rug.append(b); return b; });
  let first = null, busy = true, found = 0, over;
  const seen = new Set(), finished = new Promise(r => { over = r; });
  const lift = (b, up) => { b.classList.toggle('open', up); b.setAttribute('aria-label', up ? b.dataset.f : 'covered dish'); };
  for (const b of cards) tap(b, async () => {
    if (busy || b.classList.contains('open')) return;
    lift(b, true); sfx.pop(); ctx.good();
    const f = b.dataset.f, twin = cards.find(c => c !== b && c.dataset.f === f);
    if (!first) { first = b; ctx.say(f); if (level === 1) ctx.next([twin]); else ctx.next([]); if (ctx.stuck > 1) ctx.next([twin]); seen.add(b); return; }
    busy = true; const a = first; first = null; ctx.next([]);
    if (a.dataset.f === f) {
      ctx.stuck = 0; ctx.step(); await ctx.wait(260); sfx.yes(); burst(a); burst(b); animate(a, 'hop'); animate(b, 'hop'); a.classList.add('done'); b.classList.add('done');
      await ctx.say(`${f} and ${f}. A pair!`);
      if (++found === pairs) return over();
    } else {
      // Looking under a new lid is exploring, not a mistake. Only count it if she had seen the match.
      const known = seen.has(cards.find(c => c !== a && c.dataset.f === a.dataset.f));
      seen.add(b); if (known) ctx.miss(null); ctx.stuck++;
      ctx.say(`${f}. Not the same.`); await ctx.wait(1500); lift(a, false); lift(b, false); sfx.swish(); await ctx.wait(250);
    }
    busy = false;
  });
  await Promise.race([ctx.ask('Look carefully! Remember where everything is.'), ctx.wait(3800)]);
  await ctx.wait(level === 1 ? 1400 : 900);
  for (const c of cards) { lift(c, false); sfx.swish(); await ctx.wait(60); }
  busy = false; ctx.ask('Find two the same. Lift a lid!');
  await finished;
}
