// Puddles: listen for words that start with the same sound, and jump in.
import * as A from '../art.js';
import { h, tap, burst, animate, shuffle, pick, centre, calm } from '../ui.js';
import { sfx } from '../sound.js';

// Whole words are spoken rather than lone letter sounds, which device voices get wrong.
const WORDS = {
  b: ['ball', 'banana', 'bee', 'bear', 'butter'], c: ['cat', 'carrot', 'cake', 'cup', 'cookie'], s: ['sun', 'sock', 'star'],
  m: ['milk', 'moon', 'mushroom'], f: ['fish', 'fox'], h: ['hat', 'heart', 'house'], t: ['tomato', 'teapot'],
};
export default async function puddle(ctx) {
  const { stage, level } = ctx, n = level === 1 ? 2 : 3, letters = shuffle(Object.keys(WORDS)).slice(0, [3, 4, 5][level - 1]);
  ctx.pips(letters.length);
  stage.innerHTML = `<div class="scene rain"><div class="sign card"></div><button class="duckling" aria-label="Duckling">${A.duckling()}</button></div><div class="tray puddles"></div>`;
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
        sfx.splash(); const s = h(`<div class="splash">${A.splash()}</div>`); b.append(s); animate(s, 'splashing'); burst(b, ['#8fd6f0', '#6db9d8', '#fff'], 14);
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
}
