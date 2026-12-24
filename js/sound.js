// Voice uses the device's own speech; effects are synthesised, so there are no audio files.
import { state } from './state.js';
let ac, voice, current;

export function unlock() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC && !ac) ac = new AC();
  if (ac && ac.state !== 'running') ac.resume().catch(() => {});
}
const synth = window.speechSynthesis;
function pickVoice() {
  const all = synth ? synth.getVoices().filter(v => /^en/i.test(v.lang)) : [];
  const score = v => (/en[-_]GB/i.test(v.lang) ? 10 : 0) + (/premium|enhanced|natural|neural/i.test(v.name) ? 6 : 0)
    + (/female|kate|serena|martha|stephanie|sonia|libby|samantha|ava|karen|moira/i.test(v.name) ? 4 : 0) + (v.localService ? 1 : 0)
    - (/daniel|arthur|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|bubbles|jester|organ|whisper|zarvox|albert|fred|male/i.test(v.name.replace(/female/i, '')) ? 8 : 0);
  voice = all.sort((a, b) => score(b) - score(a))[0];
}
if (synth) { pickVoice(); synth.addEventListener?.('voiceschanged', pickVoice); }
export const canSpeak = () => !!(synth && voice && state.voice);

// ---------- a soft music box, made up as it goes along ----------
let box, clock, bar = 0, nextBar = 0, tune = [];
const CHORDS = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]];
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
const hush1 = v => { if (box) box.gain.setTargetAtTime(v, ac.currentTime, .25); };
function note(f, at, d, vol) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .02); g.gain.exponentialRampToValueAtTime(.0005, at + d);
  o.connect(g).connect(box); o.start(at); o.stop(at + d + .05);
}
function compose() { // one bar of melody: a gentle wander over five safe notes
  let i = 1 + Math.floor(Math.random() * 4);
  return Array.from({ length: 4 }, (_, b) => { i = Math.max(0, Math.min(5, i + Math.floor(Math.random() * 3) - 1)); return b && Math.random() < .3 ? null : NOTES[i]; });
}
function tick() {
  if (!ac || ac.state !== 'running') return;
  if (nextBar < ac.currentTime) nextBar = ac.currentTime + .1;
  while (nextBar < ac.currentTime + 1.2) {
    const beat = .62, chord = CHORDS[bar % 4], phrase = bar % 32;
    if (phrase === 0) tune = [compose(), compose(), compose(), compose()];
    if (phrase === 16) { const keep = tune; tune = [compose(), keep[1], compose(), keep[3]]; }
    for (let b = 0; b < 4; b++) note(chord[[0, 1, 2, 1][b]], nextBar + b * beat, 1.3, .1);
    if (phrase % 16 < 12) tune[bar % 4].forEach((f, b) => f && note(f, nextBar + b * beat, 1.1, .085));
    nextBar += beat * 4; bar++;
  }
}
export function music(on) {
  clearInterval(clock); clock = null;
  if (!ac) return;
  if (!box) { box = ac.createGain(); box.gain.value = 0; box.connect(ac.destination); }
  if (!on || !state.music) { hush1(0); return; }
  hush1(.5); tick(); clock = setInterval(tick, 400);
}

export function hush() { current?.(); current = null; try { synth?.cancel(); } catch { /* fine */ } }

// Speak, replacing anything still being said. Resolves when finished or replaced.
export function say(text) {
  hush();
  return new Promise(resolve => {
    let timer, over = false;
    const done = () => { if (over) return; over = true; clearTimeout(timer); if (current === done) { current = null; if (clock) hush1(.5); } resolve(); };
    current = done;
    if (clock) hush1(.18); // the music dips while someone is talking
    if (!canSpeak()) { timer = setTimeout(done, Math.min(1600, 350 + text.length * 25)); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.rate = .88; u.pitch = 1.12;
    u.onend = u.onerror = done;
    say.keep = u; // some browsers drop the end event if the utterance is garbage collected
    timer = setTimeout(done, 1500 + text.length * 120);
    setTimeout(() => { if (!over) try { synth.resume(); synth.speak(u); } catch { done(); } }, 30);
  });
}

function tone(f, t = 0, d = .25, { type = 'sine', vol = .16, to } = {}) {
  if (!ac || !state.sound) return;
  const at = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + d);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .012); g.gain.exponentialRampToValueAtTime(.0008, at + d);
  o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d + .02);
}
function noise(t, d, f0, f1, vol = .2) {
  if (!ac || !state.sound) return;
  const at = ac.currentTime + t, b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + d);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + d);
  s.connect(f).connect(g).connect(ac.destination); s.start(at);
}
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
const bell = (f, t = 0, vol = .13) => { tone(f, t, .7, { vol }); tone(f * 2.01, t, .35, { vol: vol * .35 }); };
export const sfx = {
  tap: () => tone(420, 0, .09, { to: 620, vol: .12 }),
  pop: () => tone(300, 0, .12, { to: 900, vol: .18 }),
  count: n => bell(SCALE[(n - 1) % SCALE.length]),
  yes: () => { bell(783.99); bell(1046.5, .1); },
  no: () => { tone(300, 0, .16, { type: 'triangle', to: 230, vol: .14 }); tone(240, .15, .2, { type: 'triangle', to: 190, vol: .12 }); },
  splash: () => { noise(0, .5, 1800, 400, .35); tone(240, .02, .2, { to: 700, vol: .1 }); },
  water: () => noise(0, .35, 2600, 1800, .07),
  swish: () => noise(0, .16, 700, 1500, .07),
  ding: () => { bell(1318.5, 0, .2); bell(1318.5, .28, .16); },
  till: () => { noise(0, .06, 3000, 2500, .15); bell(1568, .06, .14); bell(2093, .14, .14); },
  grow: () => [0, 2, 4, 5].forEach((n, i) => tone(SCALE[n], i * .07, .22, { type: 'triangle', vol: .1 })),
  tada: () => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(f, i * .11)); [523.25, 659.25, 783.99, 1046.5].forEach(f => bell(f, .52, .09)); },
  crunch: () => [0, .09, .2].forEach(t => noise(t, .07, 1500, 700, .3)),
  puff: () => noise(0, .22, 900, 300, .16),
  giggle: () => [0, .1, .2, .32].forEach((t, i) => tone([620, 760, 680, 900][i], t, .09, { to: [760, 900, 820, 1100][i], vol: .1 })),
  gallop: () => [0, .12, .24, .5, .62, .74].forEach(t => tone(190, t, .06, { type: 'triangle', to: 120, vol: .16 })),
  toot: () => { for (const t of [0, .32]) for (const f of [523, 659, 784]) tone(f, t, t ? .55 : .22, { type: 'triangle', vol: .07 }); },
  buzz: () => [0, .16].forEach(t => tone(230, t, .2, { type: 'triangle', to: 290, vol: .09 })),
  gift: () => [0, 1, 2, 3, 4, 5, 6, 7].forEach((n, i) => bell(SCALE[n], i * .06, .08)),
};
