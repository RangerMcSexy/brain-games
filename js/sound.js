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

export function hush() { current?.(); current = null; try { synth?.cancel(); } catch { /* fine */ } }

// Speak, replacing anything still being said. Resolves when finished or replaced.
export function say(text) {
  hush();
  return new Promise(resolve => {
    let timer, over = false;
    const done = () => { if (over) return; over = true; clearTimeout(timer); if (current === done) current = null; resolve(); };
    current = done;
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
  gift: () => [0, 1, 2, 3, 4, 5, 6, 7].forEach((n, i) => bell(SCALE[n], i * .06, .08)),
};
