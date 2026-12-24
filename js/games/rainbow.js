// Rainbow: find the colour you hear. At level 3, work out what two colours mix to make.
import * as A from '../art.js';
import { h, tap, burst, animate, shuffle, calm } from '../ui.js';
import { sfx, canSpeak } from '../sound.js';

const ALL = Object.keys(A.COLOURS), MIXES = { orange: ['red', 'yellow'], green: ['yellow', 'blue'], purple: ['red', 'blue'] };
const blob = c => `<i class="blob" style="--c:${A.COLOURS[c]}"></i>`;

export default async function rainbow(ctx) {
  const { stage, level } = ctx;
  const order = level === 1 ? ['red', 'yellow', 'green', 'blue'] : ALL, show = level === 1 ? 3 : 4;
  ctx.pips(order.length + 1);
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

  // Marzipan gallops up and over.
  const arc = scene.querySelector('.arc').getBoundingClientRect(), me = pal.getBoundingClientRect(), mx = me.left + me.width / 2, my = me.bottom;
  const at = t => { const a = Math.PI * (1 - t); return `translate(${arc.left + arc.width / 2 + Math.cos(a) * arc.width * .44 - mx}px,${arc.bottom - Math.sin(a) * arc.height * .87 - my + me.height * .08}px) rotate(${(t - .5) * 70}deg) scale(.8)`; };
  if (!calm.matches) {
    pal.classList.add('riding'); sfx.gallop(); ctx.say('Giddy up, Marzipan!');
    const hoofs = setInterval(() => ctx.alive && sfx.gallop(), 860);
    await pal.animate([{ transform: 'none' }, ...Array.from({ length: 15 }, (_, i) => ({ transform: at(i / 14), offset: .12 + i / 14 * .76 })), { transform: 'none' }], { duration: 2900, easing: 'linear' }).finished.catch(() => {});
    clearInterval(hoofs); if (!ctx.alive) return;
  }

  // Balloon party: nothing to get right, just popping.
  stage.classList.add('solo', 'balloonparty');
  const n = 14, cols = Object.values(A.COLOURS); let up = n, over;
  const popped = new Promise(r => { over = r; });
  ctx.ask('Balloon party! Pop, pop, pop!');
  for (let i = 0; i < n; i++) {
    const c = cols[i % 6], b = h(`<button class="riser" aria-label="balloon" style="left:${4 + (i * 37 % 74)}%">${A.balloon(c)}</button>`);
    scene.append(b);
    const H = scene.clientHeight + b.clientHeight * 1.1;
    const rise = b.animate([{ transform: 'none' }, { transform: `translate(14px,${-H * .5}px)` }, { transform: `translate(-6px,${-H}px)` }], { duration: calm.matches ? 9000 : 6000 + i % 4 * 700, delay: i * 420, fill: 'both' });
    let done = false; const gone = () => { if (done) return; done = true; b.remove(); if (--up === 0) over(); };
    rise.finished.then(gone, gone);
    b.addEventListener('pointerdown', () => { if (done) return; ctx.good(); sfx.pop(); sfx.count(i % 8 + 1); burst(b, [c, '#fff']); rise.cancel(); gone(); });
  }
  await popped; ctx.step(); await ctx.say('What a party!');
}
