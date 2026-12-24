// Puddles: listen for words that start with the same sound, and jump in.
import * as A from '../art.js';
import { h, tap, burst, animate, shuffle, pick, centre, calm } from '../ui.js';
import { sfx } from '../sound.js';
import { splashAt } from '../fx.js';

// Whole words are spoken rather than lone letter sounds, which device voices get wrong.
const WORDS = {
  b: ['ball', 'banana', 'bee', 'bear', 'butter'], c: ['cat', 'carrot', 'cake', 'cup', 'cookie'], s: ['sun', 'sock', 'star'],
  m: ['milk', 'moon', 'mushroom'], f: ['fish', 'fox'], h: ['hat', 'heart', 'house'], t: ['tomato', 'teapot'],
};
export default async function puddle(ctx) {
  const { stage, level } = ctx, n = 3, letters = shuffle(Object.keys(WORDS)).slice(0, [3, 4, 5][level - 1]);
  ctx.pips(letters.length + 1);
  stage.innerHTML = `<div class="scene rain">${Array.from({ length: 12 }, (_, i) => `<i class="drop" style="left:${i * 8.3 + 2}%;animation-delay:${-(i * 37 % 100) / 70}s"></i>`).join('')}<div class="sign card"></div><button class="duckling" aria-label="Duckling">${A.duckling()}</button></div><div class="tray puddles"></div>`;
  const [scene, tray] = stage.children, sign = scene.querySelector('.sign'), duck = scene.querySelector('.duckling');
  tap(duck, () => { sfx.pop(); animate(duck, 'hop'); });
  for (const [i, l] of letters.entries()) {
    const [model, answer] = shuffle(WORDS[l]);
    const others = shuffle(Object.keys(WORDS).filter(x => x !== l)).slice(0, n - 1).map(x => pick(WORDS[x]));
    // From level 2 the letter leads; the picture is always there to help.
    sign.innerHTML = `<b class="num">${l}</b>${A.art(model)}`; sign.classList.toggle('big', level > 1); animate(sign, 'enter');
    tray.innerHTML = '';
    const spots = shuffle([answer, ...others]).map(w => { const b = h(`<button class="spot" aria-label="${w}" data-w="${w}">${A.art(w)}<span>${A.puddle()}</span></button>`); tray.append(b); return b; });
    let ok = false;
    const chosen = new Promise(done => {
      for (const b of spots) tap(b, async () => {
        if (ok) return;
        const w = b.dataset.w; animate(b, 'hop');
        if (w !== answer) return ctx.miss(b, `${w}. ${w} doesn't start like ${model}.`);
        ok = true; ctx.good(); ctx.next([]);
        const d = centre(duck), p = centre(b.querySelector('span')), y = p.y - d.y - d.h * .42;
        ctx.say(`${model}, ${answer}!`);
        await duck.animate([{ transform: 'none', easing: 'ease-out' }, { transform: `translate(${(p.x - d.x) / 2}px,${Math.min(0, y) - d.h * .35}px) rotate(8deg)`, easing: 'ease-in' }, { transform: `translate(${p.x - d.x}px,${y}px)` }], { duration: calm.matches ? 200 : 780, fill: 'forwards' }).finished.catch(() => {});
        if (!ctx.alive) return;
        sfx.splash(); const s = h(`<div class="splash">${A.splash()}</div>`); b.append(s); animate(s, 'splashing'); splashAt(p.x, p.y); burst(b, ['#afd7e7', '#9bc6d9', '#fff'], 14);
        await ctx.wait(900); s.remove(); done();
      });
    });
    ctx.next(spots.filter(b => b.dataset.w === answer));
    const question = `Which one starts like ${model}?`;
    ctx.ask(question, `${i ? '' : 'Help Duckling jump in the right puddle! '}${question} ${spots.map(b => b.dataset.w).join(', or ')}?`);
    await chosen; ctx.step();
    await ctx.say(`Splash! ${model} and ${answer} both start with ${l.toUpperCase()}.`);
    duck.getAnimations().forEach(a => a.cancel()); animate(duck, 'pop');
  }

  // A magic rainbow puddle: giant jumps, a new colour every time, counting to five, ten, then on to twenty.
  tray.innerHTML = ''; sign.remove(); stage.classList.add('solo');
  const tints = Object.values(A.COLOURS), pool = h(`<div class="mud">${A.puddle(tints[0])}</div>`);
  scene.classList.add('bigmud'); scene.insertBefore(pool, duck);
  const me = duck.cloneNode(true); duck.replaceWith(me);
  ctx.ask(['Oh wow, a magic rainbow puddle! Tap to jump, five times!', 'Oh wow, a magic rainbow puddle! Can you jump ten times?', 'Oh wow, a magic rainbow puddle! We already did ten jumps. Count on to twenty!'][level - 1]); ctx.next([me]);
  await new Promise(r => {
    const jumps = level === 1 ? 5 : 10, from = level === 3 ? 10 : 0; let n = 0, up = false;
    const jump = async () => {
      if (up || n >= jumps) return;
      up = true; const i = ++n; ctx.good(); ctx.say(String(from + i));
      await me.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: `translateY(-${calm.matches ? 6 : 18 + Math.min(i, 6) * 7}%) rotate(${i % 2 ? 9 : -9}deg)`, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: 'none' }], { duration: 560 }).finished.catch(() => {});
      if (!ctx.alive) return;
      sfx.splash(); sfx.count(i); { const r = pool.getBoundingClientRect(); splashAt(r.left + r.width / 2, r.top + r.height * .5, [tints[(i - 1) % 6], tints[i % 6], '#fff'], 1.3 + Math.min(i, 5) * .15); } animate(me, 'squash'); pool.innerHTML = A.puddle(tints[i % 6]);
      const s = h(`<div class="splash">${A.splash()}</div>`); scene.append(s); animate(s, 'splashing'); setTimeout(() => s.remove(), 800);
      for (let k = 0; k < 4; k++) scene.append(h(`<i class="splat" style="left:${Math.random() * 92}%;top:${Math.random() * 78}%;--z:${5 + Math.random() * 9};--c:${tints[(i - 1) % 6]}"></i>`));
      up = false; if (n === jumps) { ctx.next([]); r(); }
    };
    tap(scene, jump); tap(me, jump);
  });
  ctx.step(); sfx.giggle(); await ctx.say('Splash, splash, splash! Rainbows everywhere!');
}
