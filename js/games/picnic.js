// Picnic: a gentle memory game. Lift the lids to find pairs, then hand the food out to the guests.
import * as A from '../art.js';
import { h, tap, carry, fly, near, burst, animate, shuffle, pick, rand } from '../ui.js';
import { sfx, canSpeak } from '../sound.js';

const FOOD = ['apple', 'banana', 'strawberry', 'carrot', 'pear', 'cookie', 'cheese', 'cupcake', 'milk', 'bread', 'cake', 'egg'];
const MANY = { apple: 'apples', banana: 'bananas', strawberry: 'strawberries', carrot: 'carrots', pear: 'pears', cookie: 'cookies', cheese: 'pieces of cheese', cupcake: 'cupcakes', milk: 'cartons of milk', bread: 'slices of bread', cake: 'cakes', egg: 'eggs' };
const GUESTS = { bear: 'Bear', bunny: 'Bunny', cat: 'Cat', fox: 'Fox', duck: 'Duck', owl: 'Owl', frog: 'Frog' };
const NAME = { apple: 'an apple', banana: 'a banana', strawberry: 'a strawberry', carrot: 'a carrot', pear: 'a pear', cookie: 'a cookie', cheese: 'some cheese', cupcake: 'a cupcake', milk: 'some milk', bread: 'some bread', cake: 'some cake', egg: 'an egg' };
export default async function picnic(ctx) {
  const { stage, level } = ctx, pairs = [4, 6, 6][level - 1];
  ctx.pips(pairs + 3);
  stage.classList.add('solo');
  stage.innerHTML = `<div class="scene rug p${pairs}"></div>`;
  const rug = stage.firstChild, foods = shuffle(FOOD).slice(0, pairs);
  const cards = shuffle([...foods, ...foods]).map((f, n) => { const b = h(`<button class="dish open" aria-label="covered dish" data-f="${f}" style="--i:${n}">${A.plate()}<span class="food">${A.art(f)}</span><span class="lid">${A.cloche()}</span></button>`); rug.append(b); return b; });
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
  ctx.next([]);

  // The guests arrive, and each one asks for something she found.
  const guests = shuffle(Object.keys(GUESTS)).slice(0, 3), offer = foods.slice(0, 4), wants = shuffle(offer).slice(0, 3);
  stage.classList.remove('solo');
  stage.innerHTML = `<div class="scene guests"><div class="wish card"></div><div class="blanket"></div><div class="party-row">${guests.map(g => `<div class="guest">${A.critter(g, 'wave')}</div>`).join('')}</div></div><div class="tray shelf"></div>`;
  const [room, tray] = stage.children, wish = room.querySelector('.wish'), faces = [...room.querySelectorAll('.guest')];
  faces.forEach(f => tap(f, () => { animate(f, 'hop'); sfx.giggle(); }));
  sfx.giggle(); await ctx.say('Hooray, here come our friends for the picnic!');
  for (const [i, g] of guests.entries()) {
    const want = wants[i], me = faces[i], n = [1, rand(2, 3), rand(2, 5)][level - 1], some = n > 1 ? `${n} ${MANY[want]}` : NAME[want], show = () => { wish.innerHTML = (n > 1 ? `<b class="num">${n}</b>` : '') + A.art(want); wish.classList.remove('hide'); };
    faces.forEach(f => f.classList.toggle('asking', f === me)); wish.style.setProperty('--at', i);
    if (level === 1 || !canSpeak()) show(); else { wish.innerHTML = '<b class="num">?</b>'; }
    animate(wish, 'enter'); tray.innerHTML = '';
    await new Promise(r => {
      let given = 0, eaten = 0;
      for (const f of shuffle(offer)) {
        const b = h(`<button class="item" aria-label="${f}">${A.art(f)}</button>`);
        const give = async dropped => {
          if (given >= n) return;
          if (f !== want) { show(); return ctx.miss(b, `That's ${NAME[f]}. ${GUESTS[g]} wants ${some}.`); }
          const c = ++given; ctx.good(); if (n > 1) ctx.say(String(c)); if (c === n) ctx.next([]);
          if (!dropped) await fly(b, me, { size: 30 }); if (c === n) b.classList.add('gone'); if (!ctx.alive) return;
          sfx.crunch(); animate(me, 'chomp'); burst(me, ['#efd9b7', '#f2b6c7', '#efdea4'], 9); if (++eaten === n) r();
        };
        carry(b, { onTap: () => give(), onDrop: p => { if (!near(p, me, 1.3)) return false; give(true); return f === want; } });
        tray.append(b); if (f === want) ctx.next([b]);
      }
      ctx.ask(`${GUESTS[g]} would like ${some}, please.`);
    });
    ctx.step(); wish.innerHTML = A.art('heart');
    await ctx.say(`${pick(['Yum yum!', 'Delicious!', 'Munch munch!'])} Thank you, says ${GUESTS[g]}.`);
  }
  faces.forEach(f => { f.classList.remove('asking'); animate(f, 'hop'); }); wish.classList.add('hide'); sfx.giggle();
  await ctx.say('What a lovely picnic!');
}
