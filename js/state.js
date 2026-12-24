// Progress lives only in this browser (localStorage). Nothing is sent anywhere.
import { WARDROBE } from './art.js';
const KEY = 'marzipan-meadow-v1';
export const GAMES = [
  { id: 'bake', name: 'Bakery', teaches: 'Counting to 10, following steps' },
  { id: 'garden', name: 'Garden', teaches: 'Shapes and counting' },
  { id: 'shop', name: 'Shop', teaches: 'Numbers to 10, adding' },
  { id: 'rainbow', name: 'Rainbow', teaches: 'Colours, mixing and patterns' },
  { id: 'puddle', name: 'Puddles', teaches: 'First sounds, counting to 20' },
  { id: 'picnic', name: 'Picnic', teaches: 'Memory, listening, how many' },
  { id: 'train', name: 'Train', teaches: 'Number order to 20, adding' },
  { id: 'bees', name: 'Bees', teaches: 'More or fewer, taking away, making 10' },
];
const ROUNDS = [1, 3, 6]; // finished rounds needed for each game's three stickers
const row = (game, list) => list.map(([art, name], i) => ({ id: game + i, game, art, name, need: ROUNDS[i] }));
export const STICKERS = [
  ...row('bake', [['cupcake', 'First Bake'], ['chefhat', 'Busy Baker'], ['cake', 'Super Chef']]),
  ...row('garden', [['flower', 'First Flower'], ['can', 'Green Fingers'], ['tree', 'Super Gardener']]),
  ...row('shop', [['coin', 'First Customer'], ['basket', 'Busy Shopkeeper'], ['till', 'Super Shop']]),
  ...row('rainbow', [['sun', 'First Rainbow'], ['star', 'Colour Star'], ['rainbow', 'Super Painter']]),
  ...row('puddle', [['sock', 'First Splash'], ['boots', 'Puddle Jumper'], ['duck', 'Super Splasher']]),
  ...row('picnic', [['cookie', 'First Picnic'], ['teapot', 'Tea Party'], ['bear', 'Super Memory']]),
  ...row('train', [['train', 'First Journey'], ['drum', 'Busy Driver'], ['kite', 'Super Adder']]),
  ...row('bees', [['bee', 'First Buzz'], ['honey', 'Honey Maker'], ['butterfly', 'Super Counter']]),
];
// After three rounds an animal friend moves in at that place.
export const FRIENDS = { bake: ['bear', 'Bear'], garden: ['bunny', 'Bunny'], shop: ['cat', 'Cat'], rainbow: ['owl', 'Owl'], puddle: ['frog', 'Frog'], picnic: ['fox', 'Fox'], train: ['duck', 'Duck'], bees: ['panda', 'Panda'] };
export const FRIEND_AT = 3;
export const STARS_PER_GIFT = 3;

const fresh = () => ({ name: '', stars: 0, voice: true, sound: true, music: true, worn: {}, games: Object.fromEntries(GAMES.map(g => [g.id, { level: 1, rounds: 0, streak: 0 }])) });
export let state = fresh();
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved) {
    const clean = fresh();
    state = { ...clean, ...saved, games: Object.fromEntries(GAMES.map(g => [g.id, { ...clean.games[g.id], ...saved.games?.[g.id] }])) };
  }
} catch { /* private browsing: play without saving */ }
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ditto */ } };
export const reset = () => { const { name, voice, sound, music } = state; state = { ...fresh(), name, voice, sound, music }; save(); };

export const giftsOpened = () => Math.min(WARDROBE.length, Math.floor(state.stars / STARS_PER_GIFT));
export const owned = () => WARDROBE.slice(0, giftsOpened());
export const hasSticker = s => state.games[s.game].rounds >= s.need;

// Record a finished round; reports anything newly earned.
export function finishRound(id, misses) {
  const g = state.games[id], giftsBefore = giftsOpened();
  g.rounds++; state.stars++;
  // Two confident rounds move up a level; a real struggle eases back down.
  if (misses <= 1) { if (++g.streak >= 2 && g.level < 3) { g.level++; g.streak = 0; } }
  else { g.streak = 0; if (misses >= 6 && g.level > 1) g.level--; }
  save();
  return {
    sticker: STICKERS.find(s => s.game === id && s.need === g.rounds),
    friend: g.rounds === FRIEND_AT ? FRIENDS[id] : null,
    gift: giftsOpened() > giftsBefore ? WARDROBE[giftsOpened() - 1] : null,
  };
}
