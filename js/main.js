import * as A from './art.js';
import { state, save, reset, GAMES, STICKERS, STARS_PER_GIFT, FRIENDS, FRIEND_AT, owned, hasSticker, finishRound } from './state.js';
import { unlock, say, hush, sfx, canSpeak, music } from './sound.js';
import { h, tap, fly, animate, burst, confetti, pick } from './ui.js';
import { emit, ambient, wipe, watchFinger, guardSpeed, floatNumber } from './fx.js';
import bake from './games/bake.js';
import garden from './games/garden.js';
import shop from './games/shop.js';
import rainbow from './games/rainbow.js';
import puddle from './games/puddle.js';
import picnic from './games/picnic.js';
import train from './games/train.js';
import bees from './games/bees.js';

const PLAY = { bake, garden, shop, rainbow, puddle, picnic, train, bees };
const app = document.getElementById('app');
const never = new Promise(() => {});
let session = null; // the game being played, if any
let started = false;

// ---------- page plumbing ----------
document.addEventListener('pointerdown', unlock, true);
document.addEventListener('pointerup', unlock, true);
for (const t of ['contextmenu', 'gesturestart', 'dblclick', 'dragstart']) document.addEventListener(t, e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!e.target.closest?.('.scroll')) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); music(false); } else if (started) { awake(); music(true); } });
async function awake() { try { await navigator.wakeLock?.request('screen'); } catch { /* optional */ } }

const show = (el) => { document.querySelectorAll('.floaty,.confetti,.overlay').forEach(x => x.remove()); app.replaceChildren(el); el.querySelectorAll('.land').forEach(ambient); };
// Where the last touch landed, so effects can start from the finger.
let touch = [innerWidth / 2, innerHeight / 2];
for (const t of ['pointerdown', 'pointerup']) document.addEventListener(t, e => { touch = [e.clientX, e.clientY]; }, true);
const TINT = { bake: '#cfe5ee', garden: '#c6e2c0', shop: '#f6c4d2', rainbow: '#cdbde8', puddle: '#bfd9ea', picnic: '#f3dca4', train: '#f4b9b4', bees: '#f6dfa0' };
const round = (icon, label, cls = '') => h(`<button class="round ${cls}" aria-label="${label}">${A.art(icon)}</button>`);
function leave() { if (session) { session.alive = false; clearTimeout(session.idle); session = null; } hush(); }
// The phone's back gesture returns to the meadow instead of closing the game.
function open(screen, tint) { if (!history.state?.inside) { try { history.pushState({ inside: true }, ''); } catch { /* sandboxed */ } } leave(); wipe(screen, touch, tint); }
function goHome() { if (history.state?.inside) history.back(); else { leave(); wipe(home, touch); } }
addEventListener('popstate', () => { if (started) { leave(); wipe(home, touch); } });

// ---------- start ----------
let dark = (t => t >= 19 || t < 6)(new Date().getHours()); // evenings start with the moon out
const cloud = k => `<svg class="cloud ${k}" viewBox="0 0 100 50">${A.paint('<path d="M20 46C-2 46 0 22 20 24 24 2 56 2 60 20 82 12 100 24 92 38 90 46 80 46 76 46Z" fill="#ffffff"/>')}</svg>`;
const TREES = [[8, 61, 13, 0], [17, 62.5, 9, 1], [79, 53.5, 10, 1], [90, 55, 14, 0], [47, 58.5, 8, 0]];
const scenery = (kind = '') => `<div class="land ${kind} ${dark && !kind ? 'night' : ''}"><div class="glow"></div><div class="stars">${Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 61.8 + 9) % 97}%;top:${(i * 23 + 3) % 38}%;animation-delay:${-i * .4}s"></i>`).join('')}</div><svg class="peaks" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 100V58Q50 10 96 46 150 88 196 38 236 0 282 44 330 86 400 30V100Z"/></svg>${cloud('c1')}${cloud('c2')}${cloud('c3')}<svg class="hills" viewBox="0 0 400 400" preserveAspectRatio="none"><path class="h1" d="M0 60Q90 0 200 50T400 30V400H0Z"/><path class="h2" d="M0 100Q120 50 240 100T400 80V400H0Z"/></svg><div class="wood">${TREES.map(([x, y, w, pine]) => `<span style="left:${x}%;bottom:${y}%;--w:${w}">${pine ? A.treePine() : A.treeRound()}</span>`).join('')}</div><svg class="hills" viewBox="0 0 400 400" preserveAspectRatio="none"><path class="h3" d="M0 230Q140 180 260 225T400 200V400H0Z"/></svg></div>`;

function start() {
  const el = h(`<main class="screen start">${scenery()}<div class="faraway">${A.rider(state.worn)}</div><h1 aria-label="Marzipan's Meadow">${["Marzipan's", 'Meadow'].map((w, k) => `<span>${[...w].map((c, i) => `<i style="--i:${i + k * 8}">${c}</i>`).join('')}</span>`).join('')}</h1><div class="hero">${A.unicorn(state.worn)}</div></main>`);
  const go = round('play', 'Play', 'huge'); el.append(go);
  const begin = () => { if (started) return; started = true; unlock(); sfx.tada(); burst(go); awake(); music(true); home(true); };
  tap(go, begin); tap(el.querySelector('.hero'), begin);
  show(el);
}

// ---------- the meadow ----------
const giftBar = () => { const n = state.stars % STARS_PER_GIFT, all = owned().length >= A.WARDROBE.length; return `<div class="giftbar" aria-label="${state.stars} stars">${all ? `<b>${state.stars}</b><span class="on">${A.pip()}</span>` : `${Array.from({ length: STARS_PER_GIFT }, (_, i) => `<span class="${i < n ? 'on' : ''}">${A.pip()}</span>`).join('')}<span class="box">${A.art('gift')}</span>`}</div>`; };

function home(first) {
  const el = h(`<main class="screen home">${scenery()}<div class="blooms"></div>
    <header><button class="me" aria-label="Dress up Marzipan">${A.unicorn(state.worn)}</button><div class="side">${giftBar()}<div class="row"></div></div></header><nav class="places"></nav></main>`);
  // Every star earned plants a flower in the meadow.
  const blooms = el.querySelector('.blooms');
  for (let i = 0; i < Math.min(state.stars, 60); i++) {
    const x = (i * 61.8 + 7) % 96 + 1, y = (i * 38.2 + 11) % 66 + 31;
    blooms.append(h(`<i style="left:${x}%;top:${y}%;--c:${['#f3aec1', '#fff', '#f0ce8a', '#c4b5e6', '#f5a490'][i % 5]}"></i>`));
  }
  el.append(h('<div class="grass"></div>'));
  // Things to poke: the sun swaps with the moon, and clouds rain on the flowers.
  const sky = h('<button class="sky-ball" aria-label="Sun and moon"></button>'), land = el.querySelector('.land');
  const face = () => { sky.innerHTML = A.art(dark ? 'moon' : 'sun'); land.classList.toggle('night', dark); }; face(); el.append(sky);
  tap(sky, () => { dark = !dark; face(); animate(sky, 'pop'); sfx.gift(); say(dark ? 'Night night, sun!' : 'Good morning, sun!'); });
  for (const c of el.querySelectorAll('.cloud')) tap(c, () => {
    if (c.classList.contains('raining')) return;
    c.classList.add('raining'); sfx.water(); const r = c.getBoundingClientRect();
    const rain = h(`<div class="shower" style="left:${r.left}px;top:${r.bottom - 6}px;width:${r.width}px">${'<i></i>'.repeat(7)}</div>`); el.append(rain); blooms.classList.add('dancing');
    setTimeout(() => { rain.remove(); c.classList.remove('raining'); blooms.classList.remove('dancing'); }, 1800);
  });
  if (state.stars) blooms.append(h(`<span class="flutter">${A.art('butterfly')}</span>`), h(`<span class="flutter two">${A.art('bee')}</span>`));
  const me = el.querySelector('.me'), row = el.querySelector('.row');
  tap(me, () => { sfx.pop(); open(dressUp); });
  const book = round('book', 'Sticker book', 'big'); tap(book, () => { sfx.pop(); open(stickers); });
  const lock = round('lock', 'For grown-ups: hold to open', 'small'); holdToOpen(lock);
  row.append(book, lock);
  tap(el.querySelector('.giftbar'), () => { animate(el.querySelector('.giftbar'), 'hop'); sfx.yes(); const left = STARS_PER_GIFT - state.stars % STARS_PER_GIFT; say(owned().length >= A.WARDROBE.length ? `You have ${state.stars} stars!` : `${left} more ${left > 1 ? 'stars' : 'star'} until your next present!`); });
  const nav = el.querySelector('nav');
  for (const [i, g] of GAMES.entries()) {
    const b = h(`<button class="place" style="--i:${i}" aria-label="${g.name}">${state.games[g.id].rounds >= FRIEND_AT ? `<span class="friend">${A.critter(FRIENDS[g.id][0])}</span>` : ''}${A.place(g.id)}<span class="sign"><b>${g.name}</b></span><span class="won">${STICKERS.filter(s => s.game === g.id).map(s => `<i class="${hasSticker(s) ? 'on' : ''}">${A.pip()}</i>`).join('')}</span></button>`);
    tap(b, () => { sfx.pop(); open(() => play(g.id), TINT[g.id]); });
    nav.append(b);
  }
  show(el);
  if (first) say(`Hello${state.name ? ' ' + state.name : ''}! Welcome to Marzipan's Meadow. Where shall we go?`);
}

function holdToOpen(b) {
  let t;
  const stop = () => { clearTimeout(t); b.classList.remove('holding'); };
  b.addEventListener('pointerdown', () => { b.classList.add('holding'); t = setTimeout(() => { stop(); open(grownUps); }, 1500); });
  for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, stop);
  b.addEventListener('click', e => { if (e.detail === 0) open(grownUps); });
}

// ---------- playing ----------
const CHEERS = ['Well done', 'Amazing', 'Brilliant', 'Hooray', 'Super work'];
async function play(id) {
  const el = h(`<main class="screen game g-${id}"><div class="backdrop">${{ bake: A.kitchen() + A.kitchen(), puddle: scenery('rainy'), rainbow: scenery('clear'), picnic: scenery('clear'), garden: scenery('clear'), shop: scenery('clear'), train: scenery('clear'), bees: scenery('clear') }[id] || ''}</div><div class="stage"></div><div class="top"><div class="pips"></div></div></main>`);
  const back = round('home', 'Back to the meadow'), again = round('speak', 'Say it again');
  el.querySelector('.top').prepend(back); el.querySelector('.top').append(again);
  tap(back, () => { sfx.tap(); goHome(); });
  const pips = el.querySelector('.pips');
  let targets = [], question = '', slips = 0, reminders = 0, stepped = 0;
  const glow = on => targets.forEach(t => t.classList.toggle('glow', on));
  const ctx = session = {
    alive: true, stage: el.querySelector('.stage'), level: state.games[id].level, worn: state.worn, misses: 0, stuck: 0,
    say: async t => { if (!ctx.alive) return never; if (/^\d+$/.test(t)) floatNumber(t, ...touch); clearTimeout(ctx.idle); await say(t); if (!ctx.alive) return never; ctx.rest(); },
    wait: ms => new Promise(r => setTimeout(() => { if (ctx.alive) r(); }, ms)),
    // Ask a question: remembered for the speaker button, and repeated with a hint if she goes quiet.
    ask: (text, firstTime) => { question = text; reminders = 0; slips = 0; return ctx.say(firstTime || text); },
    // The right answers, so hints can glow.
    next: els => { glow(false); targets.forEach(t => t.removeAttribute('data-next')); targets = els.filter(Boolean); targets.forEach(t => t.setAttribute('data-next', '')); },
    rest: () => { clearTimeout(ctx.idle); ctx.idle = setTimeout(() => { if (!ctx.alive || document.hidden || !targets.length || reminders++ > 2) return; glow(true); ctx.say(question); }, 11000); },
    good: () => { glow(false); slips = 0; reminders = 0; ctx.rest(); },
    // Never "wrong": a wobble, a kind explanation, and a glow on the answer after two tries.
    miss: (b, text) => { ctx.misses++; if (b) { animate(b, 'wobble'); sfx.no(); } if (text) ctx.say(text); if (++slips >= 2) glow(true); },
    pips: n => { pips.innerHTML = Array.from({ length: n }, () => `<i>${A.pip()}</i>`).join(''); },
    step: () => {
      const p = pips.children[stepped++]; if (!p) return;
      // The star flies from her finger up to the progress bar.
      const r = p.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, s = h(`<span class="earned">${A.art('star')}</span>`);
      s.style.left = x + 'px'; s.style.top = y + 'px'; document.body.append(s);
      s.animate([{ transform: `translate(${touch[0] - x}px,${touch[1] - y}px) scale(.4)` }, { transform: `translate(${(touch[0] - x) * .6}px,${(touch[1] - y) * .75}px) scale(2.1) rotate(160deg)`, offset: .4 }, { transform: 'translate(0,0) scale(.9) rotate(360deg)' }], { duration: 640, easing: 'cubic-bezier(.4,0,.4,1)' }).finished.catch(() => {}).then(() => { s.remove(); if (p.isConnected) { p.classList.add('on'); animate(p, 'pop'); emit(x, y, { n: 8, shape: 'star', speed: .7, size: 1.8, life: .5 }); } });
    },
  };
  tap(again, () => { sfx.tap(); glow(true); reminders = 0; ctx.say(question); });
  el.addEventListener('pointerdown', () => ctx.rest(), true);
  show(el);
  await PLAY[id](ctx);
  if (!ctx.alive) return;
  leave();
  celebrate(id, finishRound(id, ctx.misses));
}

async function celebrate(id, won) {
  const el = h(`<main class="screen party">${scenery()}<div class="stagebox"><div class="rays"></div><div class="hero">${A.unicorn(state.worn)}</div><div class="prize star">${A.art('star')}</div></div><div class="foot"></div></main>`);
  const foot = el.querySelector('.foot'), prize = el.querySelector('.prize'), hero = el.querySelector('.hero');
  show(el);
  const here = () => el.isConnected;
  confetti(); sfx.tada(); animate(prize, 'arrive'); setTimeout(() => here() && burst(prize, undefined, 24), 420); hero.classList.add('dance');
  await say(`${pick(CHEERS)}${state.name ? ', ' + state.name : ''}! You won a star!`);
  if (!here()) return;
  // Show the star joining the bar that fills towards a present.
  const n = won.gift ? STARS_PER_GIFT : state.stars % STARS_PER_GIFT || STARS_PER_GIFT;
  const allOpen = owned().length >= A.WARDROBE.length && !won.gift;
  if (!allOpen) {
    foot.innerHTML = `<div class="giftbar">${Array.from({ length: STARS_PER_GIFT }, (_, i) => `<span class="${i < n - 1 ? 'on' : ''}">${A.pip()}</span>`).join('')}<span class="box">${A.art('gift')}</span></div>`;
    const slot = foot.querySelectorAll('.giftbar span')[n - 1];
    const f = fly(prize, slot, { ms: 650, spin: 360 }); prize.style.visibility = 'hidden'; await f;
    if (!here()) return;
    slot.classList.add('on'); animate(slot, 'pop'); sfx.count(n + 2);
    await new Promise(r => setTimeout(r, 450));
    if (!here()) return;
  }
  if (won.sticker) {
    prize.className = 'prize'; prize.style.visibility = ''; prize.innerHTML = badge(won.sticker, true); animate(prize, 'pop'); sfx.gift(); burst(prize);
    await say(`Wow, a new sticker! ${won.sticker.name}!`);
    await new Promise(r => setTimeout(r, 500));
    if (!here()) return;
  }
  if (won.friend) {
    const [f, name] = won.friend, where = GAMES.find(g => g.id === id).name;
    prize.className = 'prize'; prize.style.visibility = ''; prize.innerHTML = A.critter(f, 'wave'); animate(prize, 'pop'); sfx.giggle(); burst(prize);
    await say(`${name} loves it here! ${name} is moving in at the ${where}.`);
    await new Promise(r => setTimeout(r, 400));
    if (!here()) return;
  }
  if (won.gift) {
    prize.style.visibility = ''; prize.className = 'prize'; prize.innerHTML = '';
    const box = h(`<button class="present" aria-label="Open your present">${A.art('gift')}</button>`); prize.append(box); animate(prize, 'pop');
    say('A present for Marzipan! Tap to open it.');
    await new Promise(r => tap(box, r));
    if (!here()) return;
    box.classList.add('opened'); sfx.gift(); burst(prize, undefined, 34);
    await new Promise(r => setTimeout(r, 420));
    prize.innerHTML = `<div class="reward">${A.wardrobeIcon(won.gift)}</div>`; animate(prize, 'pop');
    state.worn = { ...state.worn, [won.gift.slot]: won.gift.id }; save();
    hero.innerHTML = A.unicorn(state.worn);
    await say(`It's ${won.gift.name}! Marzipan loves it!`);
    if (!here()) return;
  }
  if (!won.sticker && !won.gift) { prize.style.visibility = ''; animate(prize, 'pop'); }
  hero.classList.remove('dance');
  const a = round('again', 'Play again', 'huge'), m = round('home', 'Back to the meadow', 'huge alt');
  tap(a, () => { sfx.pop(); open(() => play(id), TINT[id]); }); tap(m, () => { sfx.pop(); goHome(); });
  foot.replaceChildren(m, a); animate(foot, 'enter');
  say('Shall we play again?');
}

// ---------- sticker book ----------
const badge = (s, on) => `<svg class="art badge ${on ? '' : 'locked'}" viewBox="-60 -60 120 120" aria-hidden="true"><g fill="${on ? { 1: '#f3aec1', 3: '#92c6d0', 6: '#f0ce8a' }[s.need] : '#ded4c2'}">${Array.from({ length: 14 }, (_, i) => `<circle cx="${Math.cos(i / 14 * 6.2832) * 45}" cy="${Math.sin(i / 14 * 6.2832) * 45}" r="12"/>`).join('')}<circle r="48"/></g><circle r="43" fill="${on ? '#e1f2f9' : '#e6decd'}"/><g transform="translate(-30 -30) scale(.6)">${A.art(s.art).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`;

function stickers() {
  const el = h(`<main class="screen book"><header><div class="count"><b>${STICKERS.filter(hasSticker).length}</b>${A.art('book')}</div></header><div class="grid"></div></main>`);
  const back = round('home', 'Back to the meadow'); tap(back, () => { sfx.tap(); goHome(); }); el.querySelector('header').prepend(back);
  const grid = el.querySelector('.grid');
  for (const s of STICKERS) {
    const on = hasSticker(s), b = h(`<button class="stick" aria-label="${s.name}${on ? '' : ', not won yet'}">${badge(s, on)}</button>`);
    tap(b, () => {
      if (on) { animate(b, 'hop'); sfx.yes(); burst(b); say(`${s.name}!`); return; }
      animate(b, 'wobble'); sfx.tap();
      const left = s.need - state.games[s.game].rounds, where = { bake: 'at the Bakery', garden: 'in the Garden', shop: 'at the Shop', rainbow: 'at the Rainbow', puddle: 'in the Puddles', picnic: 'at the Picnic', train: 'on the Train', bees: 'with the Bees' }[s.game];
      say(`Play ${where} ${left === 1 ? 'one more time' : `${left} more times`} to win this sticker.`);
    });
    grid.append(b);
  }
  show(el);
  const n = STICKERS.filter(hasSticker).length;
  say(n ? `Your sticker book! You have ${n} ${n > 1 ? 'stickers' : 'sticker'}.` : 'Your sticker book! Play the games to win stickers.');
}

// ---------- dressing up ----------
function dressUp() {
  const el = h(`<main class="screen dress">${scenery()}<div class="mirror"><div class="hero"></div></div><div class="closet"></div></main>`);
  const back = round('home', 'Back to the meadow', 'corner'); tap(back, () => { sfx.tap(); goHome(); }); el.append(back);
  const hero = el.querySelector('.hero'), closet = el.querySelector('.closet'), mine = owned();
  const draw = () => { hero.innerHTML = A.unicorn(state.worn); closet.querySelectorAll('.wear').forEach(b => b.classList.toggle('on', state.worn[b.dataset.slot] === b.dataset.id)); };
  A.WARDROBE.forEach((w, i) => {
    const has = i < mine.length, b = h(`<button class="wear ${has ? '' : 'shut'} ${i === mine.length ? 'soon' : ''}" data-id="${w.id}" data-slot="${w.slot}" aria-label="${has ? w.name : 'A present, not open yet'}">${has ? A.wardrobeIcon(w) : A.art('gift')}</button>`);
    tap(b, () => {
      if (!has) { animate(b, 'wobble'); sfx.tap(); const left = (i + 1) * STARS_PER_GIFT - state.stars; return say(`Win ${left} more ${left > 1 ? 'stars' : 'star'} to open this present.`); }
      const off = state.worn[w.slot] === w.id;
      state.worn = { ...state.worn }; if (off) delete state.worn[w.slot]; else state.worn[w.slot] = w.id;
      save(); draw(); sfx.pop(); animate(hero, 'squash'); if (!off) { burst(hero); say(w.name); }
    });
    closet.append(b);
  });
  tap(hero, () => { animate(hero, 'hop'); sfx.yes(); });
  draw(); show(el);
  say(mine.length ? 'What shall Marzipan wear today?' : 'Hello! I am Marzipan. Win stars to open my presents!');
}

// ---------- grown-ups ----------
function grownUps() {
  const el = h(`<main class="screen adults scroll"><div class="sheet"><header><h2>For grown-ups</h2></header>
    <label class="field">Child's name <span>Spoken when she wins. Saved only on this device.</span><input id="name" maxlength="20" autocomplete="off" autocapitalize="words"></label>
    <div class="switches"></div>
    <h3>How she's getting on</h3><p>Games get harder by themselves after two confident rounds, and easier if she's struggling. You can also set the level here.</p>
    <div class="levels"></div>
    <h3>Good to know</h3><ul><li>Everything can be tapped or dragged.</li><li>The speaker button repeats the question and shows a hint.</li><li>On an iPhone, turn off silent mode if there is no sound.</li><li>To stop her leaving the game: Guided Access on iPhone and iPad, or App pinning on Android.</li><li>Use “Add to Home Screen” in the browser's menu to play full screen.</li></ul>
    <p class="voice"></p><button class="wipe">Start again from the beginning</button></div></main>`);
  const back = round('home', 'Back to the meadow'); tap(back, () => goHome()); el.querySelector('header').prepend(back);
  const name = el.querySelector('#name'); name.value = state.name; name.addEventListener('input', () => { state.name = name.value.trim(); save(); });
  for (const [k, label] of [['voice', 'Spoken voice'], ['sound', 'Sound effects'], ['music', 'Music']]) {
    const b = h(`<button class="switch" role="switch" aria-checked="${state[k]}">${label}<i></i></button>`);
    b.addEventListener('click', () => { state[k] = !state[k]; b.setAttribute('aria-checked', state[k]); save(); if (k === 'voice') { hush(); say('Hello!'); } else if (k === 'music') music(true); else sfx.yes(); });
    el.querySelector('.switches').append(b);
  }
  for (const g of GAMES) {
    const s = state.games[g.id], r = h(`<div class="lv"><div><b>${g.name}</b><span>${g.teaches}. Played ${s.rounds} ${s.rounds === 1 ? 'time' : 'times'}</span></div><div class="seg" role="group" aria-label="${g.name} level">${[1, 2, 3].map(n => `<button aria-pressed="${n === s.level}">${n}</button>`).join('')}</div></div>`);
    r.querySelectorAll('.seg button').forEach((b, i, all) => b.addEventListener('click', () => { s.level = i + 1; s.streak = 0; save(); all.forEach((x, j) => x.setAttribute('aria-pressed', j === i)); }));
    el.querySelector('.levels').append(r);
  }
  if (!canSpeak() && state.voice) el.querySelector('.voice').textContent = 'This browser has no English voice installed, so the games will play with pictures and sound effects only. Safari and Chrome usually have one.';
  const wipe = el.querySelector('.wipe'); let sure = false;
  wipe.addEventListener('click', () => { if (!sure) { sure = true; wipe.textContent = 'Tap again to clear all stars, stickers and presents'; setTimeout(() => { sure = false; if (wipe.isConnected) wipe.textContent = 'Start again from the beginning'; }, 4000); return; } reset(); goHome(); });
  show(el);
}

try { history.replaceState(null, ''); } catch { /* sandboxed */ }
watchFinger(); guardSpeed();
start();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
