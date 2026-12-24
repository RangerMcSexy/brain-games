// Rainbow: find the colour you hear. At level 3, work out what two colours mix to make.
import * as A from '../art.js';
import { h, tap, fly, burst, animate, shuffle } from '../ui.js';
import { sfx, canSpeak } from '../sound.js';

const ALL = Object.keys(A.COLOURS), MIXES = { orange: ['red', 'yellow'], green: ['yellow', 'blue'], purple: ['red', 'blue'] };
const blob = c => `<i class="blob" style="--c:${A.COLOURS[c]}"></i>`;

export default async function rainbow(ctx) {
  const { stage, level } = ctx;
  const order = level === 1 ? ['red', 'yellow', 'green', 'blue'] : ALL, show = level === 1 ? 3 : 4;
  ctx.pips(order.length);
  const step = 36 / (order.length - 1), width = step * 1.06;
  stage.innerHTML = `<div class="scene sky"><div class="card hintcard"></div><svg class="art arc" viewBox="0 0 200 106">${order.map((c, i) => { const r = 88 - i * step * 1.15; return `<path d="M${100 - r} 104A${r} ${r} 0 0 1 ${100 + r} 104" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="${width * 1.15}"/><path class="band" d="M${100 - r} 104A${r} ${r} 0 0 1 ${100 + r} 104" fill="none" stroke="${A.COLOURS[c]}" stroke-width="${width * 1.17}" pathLength="1"/>`; }).join('')}</svg><div class="pal">${A.unicorn(ctx.worn)}</div></div><div class="tray balloons"></div>`;
  const [scene, tray] = stage.children, card = scene.querySelector('.hintcard'), bands = scene.querySelectorAll('.band'), pal = scene.querySelector('.pal');
  for (const [i, c] of order.entries()) {
    const mix = level === 3 && MIXES[c];
    // Beginners see the colour as well as hear it; so does anyone playing without a voice.
    const picture = mix ? `${blob(mix[0])}<b>+</b>${blob(mix[1])}` : (level === 1 || !canSpeak()) ? blob(c) : '';
    card.innerHTML = picture; card.classList.toggle('hide', !picture); if (picture) animate(card, 'enter');
    let others = ALL.filter(x => x !== c); if (level === 1) others = others.filter(x => !['orange', 'purple'].includes(x) || c === 'green');
    tray.innerHTML = '';
    await new Promise(done => {
      let ok = false;
      for (const [j, k] of shuffle([c, ...shuffle(others).slice(0, show - 1)]).entries()) {
        const b = h(`<button class="item balloon" aria-label="${k}" style="--d:${j * -.7}s">${A.balloon(A.COLOURS[k])}</button>`);
        tap(b, async () => {
          if (ok) return;
          if (k !== c) return ctx.miss(b, mix ? `That's ${k}. ${mix[0]} and ${mix[1]} make ${c}. Find ${c}.` : `That's ${k}. Can you find ${c}?`);
          ok = true; ctx.good(); ctx.next([]); sfx.pop(); burst(b, [A.COLOURS[c], '#fff']);
          b.classList.add('gone'); bands[i].classList.add('on'); sfx.grow(); animate(pal, 'hop'); ctx.step();
          await ctx.say(mix ? `Yes! ${mix[0]} and ${mix[1]} make ${c}!` : `${c}! ${['Lovely!', 'Hooray!', 'You found it!'][i % 3]}`);
          await ctx.wait(150); done();
        });
        tray.append(b); if (k === c) ctx.next([b]);
      }
      ctx.ask(mix ? `What do ${mix[0]} and ${mix[1]} make?` : `Pop the ${c} balloon!`);
    });
  }
  tray.innerHTML = ''; card.classList.add('hide'); burst(scene, Object.values(A.COLOURS), 24); sfx.gift();
  await ctx.say('You painted a rainbow!');
}
