// Rainbow: find the colour you hear, then what two colours mix to make, then what comes next in a pattern.
import * as A from '../art.js';
import { h, tap, burst, animate, shuffle, calm } from '../ui.js';
import { sfx, canSpeak } from '../sound.js';
import { emit } from '../fx.js';

const ALL = Object.keys(A.COLOURS), MIXES = { orange: ['red', 'yellow'], green: ['yellow', 'blue'], purple: ['red', 'blue'] };
const blob = c => `<i class="blob" style="--c:${A.COLOURS[c]}"></i>`;

export default async function rainbow(ctx) {
  const { stage, level } = ctx;
  const order = ALL, show = 4;
  ctx.pips(order.length + 1);
  const step = 36 / (order.length - 1), width = step * 1.06;
  stage.innerHTML = `<div class="scene sky"><div class="card hintcard"></div><svg class="art arc" viewBox="0 0 200 106">${order.map((c, i) => { const r = 88 - i * step * 1.15; return `<path d="M${100 - r} 104A${r} ${r} 0 0 1 ${100 + r} 104" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="${width * 1.15}"/><path class="band" d="M${100 - r} 104A${r} ${r} 0 0 1 ${100 + r} 104" fill="none" stroke="${A.COLOURS[c]}" stroke-width="${width * 1.17}" pathLength="1"/>`; }).join('')}</svg><div class="pal">${A.unicorn(ctx.worn)}</div></div><div class="tray balloons"></div>`;
  const [scene, tray] = stage.children, card = scene.querySelector('.hintcard'), bands = scene.querySelectorAll('.band'), pal = scene.querySelector('.pal');
  for (const [i, c] of order.entries()) {
    const mix = level > 1 && MIXES[c];
    // Patterns: red blue red blue, or red blue blue red blue blue. The next one is always c.
    const other = level === 3 && !mix && shuffle(ALL.filter(x => x !== c))[0], row = other && (i % 2 ? [c, other, c, other] : [c, other, other, c, other, other]);
    // Anyone playing without a voice sees the colour instead of hearing it.
    const picture = row ? `${row.map(blob).join('')}<b>?</b>` : mix ? `${blob(mix[0])}<b>+</b>${blob(mix[1])}` : !canSpeak() ? blob(c) : '';
    card.innerHTML = picture; card.classList.toggle('hide', !picture); card.classList.toggle('pattern', !!row); if (picture) animate(card, 'enter');
    const others = ALL.filter(x => x !== c && x !== other);
    tray.innerHTML = '';
    await new Promise(done => {
      let ok = false;
      for (const [j, k] of shuffle([c, ...(other ? [other] : []), ...shuffle(others)].slice(0, show)).entries()) {
        const b = h(`<button class="item balloon" aria-label="${k}" style="--d:${j * -.7}s">${A.balloon(A.COLOURS[k])}</button>`);
        tap(b, async () => {
          if (ok) return;
          if (k !== c) return ctx.miss(b, row ? `That's ${k}. Listen. ${row.join(', ')}. What comes next?` : mix ? `That's ${k}. ${mix[0]} and ${mix[1]} make ${c}. Find ${c}.` : `That's ${k}. Can you find ${c}?`);
          ok = true; ctx.good(); ctx.next([]); sfx.pop(); burst(b, [A.COLOURS[c], '#fff']);
          b.classList.add('gone'); bands[i].classList.add('on'); { const r = b.getBoundingClientRect(), t = scene.querySelector('.arc').getBoundingClientRect(); emit(r.left + r.width / 2, r.top + r.height / 2, { n: 18, colours: [A.COLOURS[c], '#fff'], shape: ['drop', 'dot'], speed: 1.5, gravity: .05, size: 3.4 }); for (let q = 0; q < 9; q++) setTimeout(() => { const a = Math.PI * (1 - q / 8); emit(t.left + t.width / 2 + Math.cos(a) * t.width * .42, t.bottom - Math.sin(a) * t.height * .82, { n: 3, colours: [A.COLOURS[c], '#fff'], shape: 'star', speed: .4, size: 2.4, life: .7 }); }, q * 95); } sfx.grow(); animate(pal, 'hop'); ctx.step();
          await ctx.say(row ? `Yes, ${c}! You found the pattern!` : mix ? `Yes! ${mix[0]} and ${mix[1]} make ${c}!` : `${c}! ${['Lovely!', 'Hooray!', 'You found it!'][i % 3]}`);
          await ctx.wait(150); done();
        });
        tray.append(b); if (k === c) ctx.next([b]);
      }
      ctx.ask(row ? `${row.join(', ')}. What comes next?` : mix ? `What do ${mix[0]} and ${mix[1]} make?` : `Pop the ${c} balloon!`);
    });
  }
  tray.innerHTML = ''; card.classList.add('hide'); burst(scene, Object.values(A.COLOURS), 24); sfx.gift();
  await ctx.say('You painted a rainbow!');

  // Marzipan gallops up and over, trailing colour.
  if (!calm.matches) {
    const run = h(`<div class="runner">${A.rider(ctx.worn)}</div>`); pal.classList.add('off'); scene.append(run);
    const arc = scene.querySelector('.arc').getBoundingClientRect(), me = run.getBoundingClientRect(), R = arc.width * .455, sky = scene.getBoundingClientRect();
    const spot = (x, y, a) => `translate(${x - me.left - me.width / 2}px,${y - me.bottom}px) rotate(${a}deg)`, cx = arc.left + arc.width / 2, frames = [{ transform: spot(sky.left - me.width, arc.bottom, 0) }];
    for (let i = 0; i <= 22; i++) { const a = Math.PI * (1 - i / 22); frames.push({ transform: spot(cx + Math.cos(a) * R, arc.bottom - Math.sin(a) * arc.height * .88, (i / 22 - .5) * 110) }); }
    frames.push({ transform: spot(sky.right + me.width, arc.bottom, 0) });
    sfx.gallop(); ctx.say('Giddy up, Marzipan!');
    const cols = Object.values(A.COLOURS), hoofs = setInterval(() => ctx.alive && sfx.gallop(), 860);
    const trail = setInterval(() => { if (!run.isConnected) return; const r = run.getBoundingClientRect(); emit(r.left + r.width * .2, r.top + r.height * .6, { n: 4, colours: cols, shape: ['star', 'heart', 'dot'], speed: .35, gravity: .01, size: 3.2, life: 1.1, spread: 16 }); }, 45);
    await run.animate(frames, { duration: 3400, easing: 'linear', fill: 'both' }).finished.catch(() => {});
    clearInterval(hoofs); clearInterval(trail); run.remove(); if (!ctx.alive) return; pal.classList.remove('off'); animate(pal, 'pop');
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
