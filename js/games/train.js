// Train: lay the track in number order, find missing numbers, then add passengers.
import * as A from '../art.js';
import { h, tap, carry, fly, burst, animate, shuffle, pick, rand, near, press, calm } from '../ui.js';
import { sfx } from '../sound.js';
import { emit } from '../fx.js';

const HUES = ['#ed948f', '#f0ce8a', '#91c48a', '#7fabdb', '#b9a5dc'];
export default async function train(ctx) {
  const { stage, level } = ctx, first = [1, 6, 11][level - 1];
  ctx.pips(6);

  // Lay ten pieces of track, in order: 1 to 10, then 6 to 15, then 11 to 20.
  const run = Array.from({ length: 10 }, (_, i) => first + i);
  stage.innerHTML = `<div class="scene yard"><div class="loco">${A.art('train')}</div><div class="track">${run.map(n => `<i>${n}</i>`).join('')}</div></div><div class="tray tiles">${shuffle(run).map(n => `<button class="key num tile" aria-label="${n}" data-n="${n}">${n}</button>`).join('')}</div>`;
  const [scene, tray] = stage.children, loco = scene.querySelector('.loco'), laid = scene.querySelectorAll('.track i'), tiles = [...tray.children], tile = n => tiles.find(t => +t.dataset.n === n);
  let at = 0;
  ctx.next([tile(first)]);
  ctx.ask(`Let's build the track! Tap the numbers in order. Start at ${first}.`);
  await new Promise(done => {
    for (const t of tiles) tap(t, () => {
      const n = +t.dataset.n;
      if (at > 9 || t.classList.contains('gone')) return;
      if (n !== run[at]) return ctx.miss(t, at ? `That's ${n}. What comes after ${run[at - 1]}?` : `That's ${n}. Find ${first}.`);
      ctx.good(); ctx.say(String(n)); sfx.count(at + 1); burst(t, undefined, 6); t.classList.add('gone');
      laid[at].classList.add('on'); animate(laid[at], 'pop'); at++; loco.style.setProperty('--at', at);
      ctx.next([tile(run[at])]); if (at === 10) done();
    });
  });
  ctx.step(); sfx.toot(); await ctx.wait(700); await ctx.say(`You counted from ${first} to ${first + 9}! Choo choo!`);

  // One carriage has lost its number.
  for (let round = 0; round < 2; round++) {
    const down = round === 1 && level > 1; // later on, count backwards too
    const top = [10, 15, 20][level - 1], low = [1, 4, 9][level - 1], s = rand(low, top - 3), gap = rand(1, 3);
    const nums = [s, s + 1, s + 2, s + 3]; if (down) nums.reverse();
    const answer = nums[gap];
    scene.innerHTML = `<div class="rail"><div class="cars"><div class="engine">${A.art('train')}</div>${nums.map((n, i) => `<div class="car">${A.wagon(HUES[(i + round) % 5])}<b class="num">${i === gap ? '?' : n}</b></div>`).join('')}</div></div>`;
    const cars = scene.querySelector('.cars'), lost = cars.querySelectorAll('.car')[gap]; lost.classList.add('lost'); animate(cars, 'pullin'); sfx.toot();
    const heard = nums.map((n, i) => i === gap ? 'something' : n).join(', ');
    await press(ctx, tray, { answer, low: 1, high: 20, ask: `${down ? "We're counting backwards! " : ''}A number is missing. ${heard}. Which number is it?`, wrong: n => `That's ${n}. ${down ? 'Counting backwards, what' : 'What'} comes after ${nums[gap - 1]}?` });
    lost.classList.remove('lost'); lost.querySelector('.num').textContent = answer; animate(lost, 'hop'); burst(lost); ctx.step();
    await ctx.say(`Yes, ${answer}! ${nums.join(', ')}.`);
  }

  // Passengers: some are aboard, more climb on. How many altogether?
  let before = 0;
  for (let round = 0; round < 2; round++) {
    let a, b; do { b = [rand(1, 3), rand(2, 4), rand(2, 5)][level - 1]; a = [rand(2, 4), rand(3, 10 - b), rand(6, 14 - b)][level - 1]; } while (a + b === before);
    const total = before = a + b, who = () => A.art(pick(A.folk));
    scene.innerHTML = `<div class="card sum"><b class="num">${a}</b><b class="num">+</b><b class="num">${b}</b><b class="num">=</b><b class="num ans">?</b></div><div class="rail"><div class="coach"><div class="riders ${total > 7 ? 'many' : ''}">${Array.from({ length: a }, () => `<span>${who()}</span>`).join('')}</div>${A.coach(HUES[round + 2])}</div></div>`;
    const coach = scene.querySelector('.coach'), riders = coach.querySelector('.riders'), sum = scene.querySelector('.ans');
    tray.className = 'tray platform'; tray.innerHTML = ''; animate(coach, 'pullin');
    const queue = Array.from({ length: b }, () => h(`<button class="item" aria-label="passenger">${who()}</button>`)); tray.append(...queue);
    ctx.next([queue[0]]); ctx.ask(`${a} friends are on the train. ${b > 1 ? `${b} more want to come. Help them on!` : '1 more wants to come. Help them on!'}`);
    await new Promise(done => {
      let on = 0, seated = 0;
      for (const q of queue) {
        const board = async dropped => {
          if (q.classList.contains('gone')) return;
          const n = a + ++on, seat = h(`<span style="visibility:hidden">${q.innerHTML}</span>`); riders.append(seat);
          // Beginners hear the counting on; later she works it out for herself.
          ctx.good(); if (level === 1) ctx.say(String(n)); else ctx.say(pick(['All aboard!', 'Hop on!', 'Up you go!']));
          const f = dropped ? null : fly(q, seat, { ms: 420 }); q.classList.add('gone'); ctx.next(queue.filter(x => !x.classList.contains('gone')).slice(0, 1));
          await f; if (!ctx.alive) return;
          seat.style.visibility = ''; animate(seat, 'pop'); sfx.count(on); if (++seated === b) done();
        };
        carry(q, { onTap: () => board(), onDrop: p => { if (!near(p, coach, 1.1)) return false; board(true); return true; } });
      }
    });
    await ctx.wait(600);
    await press(ctx, tray, { answer: total, low: 1, high: 20, ask: `${a} and ${b} more. How many friends altogether?`, wrong: n => `That's ${n}. Start at ${a}, and count ${b} more.` });
    sum.textContent = total; animate(sum, 'pop'); burst(sum); ctx.step();
    await ctx.say(`Yes! ${a} and ${b} make ${total}!`);
  }

  // All aboard!
  tray.innerHTML = ''; stage.classList.add('solo'); scene.querySelector('.sum').remove();
  const coach = scene.querySelector('.coach'), go = h(`<button class="engine go-train" aria-label="Start the train">${A.art('train')}</button>`), rail = scene.querySelector('.rail');
  const cars = h('<div class="cars leaving"></div>'); coach.replaceWith(cars); cars.append(go, coach); animate(cars, 'pullin');
  ctx.ask('All aboard! Tap the engine to go!'); ctx.next([go]);
  await new Promise(r => { let gone = false; tap(go, () => { if (!gone) { gone = true; r(); } }); });
  ctx.good(); ctx.next([]); ctx.step(); sfx.toot(); ctx.say('Choo choo! Bye bye!');
  if (!calm.matches) {
    const steam = setInterval(() => { if (!go.isConnected) return; const r = go.getBoundingClientRect(); emit(r.left + r.width * .26, r.top + r.height * .15, { n: 3, colours: ['#fff', '#f1ecf6'], shape: 'puff', speed: .4, up: .8, gravity: -.01, size: 3, life: 1, alpha: .7 }); }, 110);
    const chuff = setInterval(() => ctx.alive && sfx.puff(), 380);
    await cars.animate([{ transform: 'none' }, { transform: `translateX(-${rail.clientWidth * 1.4}px)` }], { duration: 3000, easing: 'cubic-bezier(.6,0,.8,.6)', fill: 'forwards' }).finished.catch(() => {});
    clearInterval(steam); clearInterval(chuff);
  } else await ctx.wait(900);
}
