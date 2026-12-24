// All artwork is original, hand-written SVG. Every item is drawn in a 100x100 box.
const INK = '#4b2a4f';
export const COLOURS = {
  red: '#e5383b', orange: '#ff922b', yellow: '#ffd43b',
  green: '#51b749', blue: '#2f86eb', purple: '#8e4ec6',
};

const face = (x, y, s = 1, blush = true) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <circle class="eye" cx="-9" cy="0" r="3.4" fill="${INK}"/><circle class="eye" cx="9" cy="0" r="3.4" fill="${INK}"/>
    <circle cx="-7.9" cy="-1.2" r="1.2" fill="#fff"/><circle cx="10.1" cy="-1.2" r="1.2" fill="#fff"/>
    <path d="M-4.5 4.5Q0 9.5 4.5 4.5" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    ${blush ? '<ellipse cx="-16" cy="5" rx="4" ry="2.6" fill="#ff5f7e" opacity=".4"/><ellipse cx="16" cy="5" rx="4" ry="2.6" fill="#ff5f7e" opacity=".4"/>' : ''}
  </g>`;

const petals = (n, r, rx, ry, fill, cx = 50, cy = 50) => Array.from({ length: n }, (_, i) =>
  `<ellipse cx="${cx}" cy="${cy - r}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${i * 360 / n} ${cx} ${cy})"/>`).join('');

// Animal heads share one build so the shop customers look like a family.
const head = (fur, belly, ears, extra = '') => `
  ${ears}
  <path d="M50 20C76 20 89 37 89 57S72 90 50 90 11 77 11 57 24 20 50 20Z" fill="${fur}"/>
  ${belly}
  <circle class="eye" cx="33" cy="54" r="5" fill="${INK}"/><circle class="eye" cx="67" cy="54" r="5" fill="${INK}"/>
  <circle cx="34.8" cy="52" r="1.8" fill="#fff"/><circle cx="68.8" cy="52" r="1.8" fill="#fff"/>
  <ellipse cx="22" cy="65" rx="6" ry="4" fill="#ff5f7e" opacity=".38"/><ellipse cx="78" cy="65" rx="6" ry="4" fill="#ff5f7e" opacity=".38"/>
  ${extra}`;
const snout = (nose = INK) => `<ellipse cx="50" cy="62" rx="5.5" ry="4" fill="${nose}"/><path d="M42 69Q46 74 50 68Q54 74 58 69" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;

const SHAPES = {
  circle: '<circle cx="50" cy="50" r="38"/>',
  square: '<rect x="15" y="15" width="70" height="70" rx="7"/>',
  triangle: '<path d="M50 14 88 80Q89 84 85 84H15Q11 84 12 80Z" stroke-width="6" stroke-linejoin="round"/>',
  star: '<path d="M50 8 62 36 92 39 69 59 76 89 50 73 24 89 31 59 8 39 38 36Z" stroke-width="6" stroke-linejoin="round"/>',
  heart: '<path d="M50 88C8 58 8 42 10 34 15 13 40 12 50 31 60 12 85 13 90 34 92 42 92 58 50 88Z"/>',
  diamond: '<path d="M50 8 84 50 50 92 16 50Z" stroke-width="6" stroke-linejoin="round"/>',
  oval: '<ellipse cx="50" cy="50" rx="42" ry="27"/>',
};
export const SHAPE_COLOURS = { circle: '#ffc53d', square: '#2f9fe0', triangle: '#ff7a3d', star: '#e8476f', heart: '#e5383b', diamond: '#9a5fd0', oval: '#2fb5a0' };
export const shapeNames = Object.keys(SHAPES);

const wrap = (inner, vb = '0 0 100 100', cls = '') => `<svg class="art ${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;

export const shape = (n, kind = 'seed') => {
  const c = SHAPE_COLOURS[n];
  if (kind === 'hole') return wrap(`<g fill="#5d3320" stroke="#5d3320">${SHAPES[n]}</g><g fill="none" stroke="#fff3d6" stroke-width="3" stroke-dasharray="7 7" stroke-linecap="round" transform="translate(50 50) scale(.86) translate(-50 -50)">${SHAPES[n].replace(/stroke-width="6"/, '')}</g>`);
  return wrap(`<g fill="${c}" stroke="${c}">${SHAPES[n]}</g><ellipse cx="38" cy="33" rx="9" ry="5" fill="#fff" opacity=".45" transform="rotate(-28 38 33)"/>${face(50, 54, 1)}`);
};
export const shapeFlower = n => {
  const c = SHAPE_COLOURS[n];
  return wrap(`<path d="M50 160V80" stroke="#3f9447" stroke-width="7" stroke-linecap="round"/>
    <path d="M50 140Q22 140 18 114 46 112 50 140Z" fill="#5bb450"/><path d="M50 128Q78 128 82 102 54 100 50 128Z" fill="#4aa54a"/>
    <g transform="translate(50 50) scale(1.12) translate(-50 -50)" fill="#fff" stroke="#fff" opacity=".95">${SHAPES[n]}</g>
    <g fill="${c}" stroke="${c}" transform="translate(50 50) scale(.94) translate(-50 -50)">${SHAPES[n]}</g>${face(50, 52, 1.15)}`, '-8 -8 116 172');
};
export const sprout = () => wrap('<path d="M50 96V56" stroke="#3f9447" stroke-width="8" stroke-linecap="round"/><path d="M50 62Q18 62 14 30 46 30 50 62Z" fill="#6cc25a"/><path d="M50 58Q82 58 86 26 54 26 50 58Z" fill="#4aa54a"/>');

const items = {
  // ---- food ----
  apple: `<path d="M50 30C36 18 12 24 12 52 12 76 30 94 42 92 47 91 53 91 58 92 70 94 88 76 88 52 88 24 64 18 50 30Z" fill="#e8433f"/><path d="M70 26C84 34 84 70 62 92 76 88 88 72 88 52 88 36 80 28 70 26Z" fill="#c92f3a"/><path d="M50 32Q48 18 54 8" stroke="#7a4a2b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M54 20Q62 4 80 10 74 26 54 20Z" fill="#5bb450"/><ellipse cx="27" cy="42" rx="5" ry="9" fill="#fff" opacity=".45" transform="rotate(20 27 42)"/>${face(48, 60)}`,
  banana: `<path d="M20 14Q28 8 32 16C32 44 52 66 88 66 94 68 93 76 88 78 50 98 14 64 20 14Z" fill="#ffd23f"/><path d="M22 34C26 62 54 82 90 72 92 76 90 77 88 78 50 98 14 64 22 34Z" fill="#f2b01e"/><path d="M20 15Q28 7 32 16L31 23 20 23Z" fill="#7a4a2b"/><path d="M85 66Q95 67 92 75L86 78Z" fill="#7a4a2b"/>${face(43, 62, .8)}`,
  strawberry: `<path d="M50 28C70 16 92 28 88 48 84 72 62 94 50 94S16 72 12 48C8 28 30 16 50 28Z" fill="#ee3f55"/><path d="M74 24C80 50 66 80 48 94 62 94 84 72 88 48 90 34 83 27 74 24Z" fill="#d12a47"/><g fill="#ffe08a"><ellipse cx="26" cy="42" rx="2" ry="3"/><ellipse cx="74" cy="42" rx="2" ry="3"/><ellipse cx="50" cy="40" rx="2" ry="3"/><ellipse cx="36" cy="77" rx="2" ry="3"/><ellipse cx="64" cy="77" rx="2" ry="3"/><ellipse cx="50" cy="85" rx="2" ry="3"/></g><path d="M50 8 56 20 74 12 68 26 80 32 60 34 50 42 40 34 20 32 32 26 26 12 44 20Z" fill="#4aa54a" stroke="#4aa54a" stroke-width="4" stroke-linejoin="round"/>${face(50, 58)}`,
  carrot: `<path d="M50 32Q30 20 26 4 40 4 46 14 50 0 56 14 64 4 76 6 70 22 50 32Z" fill="#5bb450" stroke="#5bb450" stroke-width="3" stroke-linejoin="round"/><path d="M50 26C74 24 80 38 74 52 68 70 58 96 50 96S32 70 26 52C20 38 26 24 50 26Z" fill="#ff8a2b"/><path d="M64 28C70 48 60 78 50 96 58 96 68 70 74 52 78 40 75 31 64 28Z" fill="#ea6f17"/><g stroke="#d9600f" stroke-width="3" stroke-linecap="round"><path d="M27 42H35M38 74H46M65 66H60"/></g>${face(49, 52, .9)}`,
  pear: `<path d="M50 14C64 14 66 28 68 40 72 50 86 56 86 72 86 88 68 95 50 95S14 88 14 72C14 56 28 50 32 40 34 28 36 14 50 14Z" fill="#a9cf46"/><path d="M58 16C62 40 80 60 66 92 80 88 86 80 86 72 86 56 72 50 68 40 66 30 65 19 58 16Z" fill="#8bb52f"/><path d="M50 17Q49 9 53 3" stroke="#7a4a2b" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M54 11Q66 0 78 9 68 20 54 11Z" fill="#4aa54a"/>${face(48, 66)}`,
  tomato: `<ellipse cx="50" cy="57" rx="41" ry="37" fill="#f0503a"/><path d="M72 26C90 44 84 80 54 94 80 92 91 76 91 57 91 42 84 32 72 26Z" fill="#d23a2e"/><path d="M50 14 55 25 74 20 64 31 72 41 55 36 50 46 45 36 28 41 36 31 26 20 45 25Z" fill="#4aa54a" stroke="#4aa54a" stroke-width="4" stroke-linejoin="round"/>${face(49, 62)}`,
  bread: `<path d="M14 42C6 26 24 14 50 14S94 26 86 42C82 48 84 52 84 60V82Q84 90 76 90H24Q16 90 16 82V60C16 52 18 48 14 42Z" fill="#c67b3c"/><path d="M22 41C16 30 30 21 50 21S84 30 78 41C75 47 77 52 77 60V78Q77 83 72 83H28Q23 83 23 78V60C23 52 25 47 22 41Z" fill="#ffe0a8"/>${face(50, 54, 1.15)}`,
  milk: `<path d="M26 36 36 18H64L74 36V88Q74 94 68 94H32Q26 94 26 88Z" fill="#f7fbff"/><path d="M62 18 74 36V88Q74 94 68 94H60V36Z" fill="#cfe2f3"/><path d="M36 18 26 36H60L64 18Z" fill="#69b7e8"/><path d="M64 18 60 36H74Z" fill="#3f93cc"/><rect x="34" y="8" width="32" height="12" rx="3" fill="#3f93cc"/><path d="M26 74Q34 68 43 74T60 74L74 72V88Q74 94 68 94H32Q26 94 26 88Z" fill="#69b7e8"/>${face(43, 54, .9)}`,
  egg: `<path d="M50 8C70 8 86 40 86 60 86 82 70 94 50 94S14 82 14 60C14 40 30 8 50 8Z" fill="#fff0da"/><path d="M62 12C80 40 78 76 52 94 72 94 86 82 86 60 86 44 76 20 62 12Z" fill="#f3d6b0"/><ellipse cx="33" cy="33" rx="5" ry="9" fill="#fff" transform="rotate(24 33 33)"/>${face(48, 58, 1.1)}`,
  flour: `<path d="M22 26Q14 90 24 93 50 97 76 93 86 90 78 26Z" fill="#fbf3e4"/><path d="M66 26Q72 60 62 94L76 93Q86 90 78 26Z" fill="#e5d6bd"/><path d="M20 12Q50 20 80 12L78 30Q50 36 22 30Z" fill="#fff"/><path d="M20 12Q50 20 80 12L80 17Q50 25 20 17Z" fill="#e5d6bd"/><path d="M50 88V70M50 78Q40 78 38 70 48 69 50 78ZM50 78Q60 78 62 70 52 69 50 78Z" fill="#e2a53a" stroke="#e2a53a" stroke-width="3" stroke-linecap="round"/>${face(49, 50, 1.1)}`,
  butter: `<ellipse cx="50" cy="78" rx="46" ry="12" fill="#a9d8ee"/><ellipse cx="50" cy="75" rx="46" ry="11" fill="#d8f0fb"/><path d="M14 40 28 28H90L84 40Z" fill="#fff0a0"/><path d="M84 40 90 28V62L84 74Z" fill="#e8b526"/><rect x="14" y="40" width="70" height="35" rx="3" fill="#ffd957"/>${face(49, 55, 1)}`,
  cookie: `<circle cx="50" cy="50" r="42" fill="#d9964e"/><path d="M68 12A42 42 0 0 1 50 92 52 52 0 0 0 68 12Z" fill="#bf7a37"/><g fill="#6d3b20"><circle cx="26" cy="36" r="6"/><circle cx="52" cy="22" r="5"/><circle cx="76" cy="38" r="6"/><circle cx="30" cy="72" r="5"/><circle cx="54" cy="80" r="6"/><circle cx="76" cy="66" r="5"/></g>${face(50, 50, 1.1)}`,
  cheese: `<path d="M8 54 74 18Q92 30 92 54Z" fill="#ffe27a"/><path d="M8 54H92V80Q92 86 86 86H14Q8 86 8 80Z" fill="#ffc93c"/><g fill="#e8a91f"><circle cx="24" cy="76" r="6"/><circle cx="80" cy="66" r="5"/><circle cx="70" cy="82" r="4"/><ellipse cx="66" cy="38" rx="7" ry="4"/></g>${face(50, 66, .95)}`,
  cupcake: `<path d="M20 56H80L72 92Q71 95 67 95H33Q29 95 28 92Z" fill="#59b8c9"/><path d="M32 56 36 95M44 56 46 95M56 56 54 95M68 56 64 95" stroke="#3f9bae" stroke-width="4"/><path d="M14 56C8 44 18 36 24 36 24 24 38 20 42 22 46 10 62 12 62 24 74 22 80 32 77 38 90 40 92 52 86 57 70 64 28 64 14 56Z" fill="#ff8fb1"/><path d="M62 24C74 22 80 32 77 38 90 40 92 52 86 57 78 61 66 62 54 62 74 54 74 38 62 24Z" fill="#f26d97"/><circle cx="51" cy="11" r="8" fill="#e5383b"/>${face(48, 44, .95)}`,
  cake: `<ellipse cx="50" cy="90" rx="46" ry="7" fill="#cfe2f3"/><path d="M12 54H88V84Q88 90 80 90H20Q12 90 12 84Z" fill="#ffd9a0"/><path d="M12 68H88V74H12Z" fill="#ee5c7d"/><path d="M12 54Q12 40 24 40H76Q88 40 88 54V60Q82 68 76 60 70 72 62 60 55 66 49 60 42 72 35 60 28 68 23 60 17 67 12 60Z" fill="#ff9dbb"/><g><rect x="27" y="22" width="6" height="20" rx="2" fill="#69b7e8"/><rect x="47" y="18" width="6" height="24" rx="2" fill="#ffd23f"/><rect x="67" y="22" width="6" height="20" rx="2" fill="#7fc86a"/><g fill="#ff922b"><ellipse cx="30" cy="16" rx="3.6" ry="6"/><ellipse cx="50" cy="11" rx="3.6" ry="6"/><ellipse cx="70" cy="16" rx="3.6" ry="6"/></g></g>${face(50, 78, .9, false)}`,
  // ---- things ----
  cup: `<path d="M74 40Q98 36 94 56 90 72 70 70" fill="none" stroke="#3f9bae" stroke-width="8"/><path d="M14 28H80V62Q80 90 47 90T14 62Z" fill="#6fcad8"/><path d="M64 28H80V62Q80 90 47 90 68 84 64 28Z" fill="#4bacbd"/><ellipse cx="47" cy="28" rx="33" ry="8" fill="#a35f3a"/><ellipse cx="47" cy="28" rx="33" ry="8" fill="none" stroke="#e8fbff" stroke-width="4"/>${face(45, 56, 1.05)}`,
  teapot: `<path d="M78 46Q100 40 94 62 90 76 74 74" fill="none" stroke="#c84f7a" stroke-width="8"/><path d="M24 66Q8 62 4 38L16 36Q20 50 30 52Z" fill="#c84f7a"/><path d="M50 32C76 32 84 48 84 64S70 92 50 92 18 80 18 64 26 32 50 32Z" fill="#f2789f"/><path d="M66 34C82 54 74 84 50 92 70 92 84 80 84 64 84 50 78 38 66 34Z" fill="#dd5c88"/><path d="M32 36Q50 18 68 36Z" fill="#c84f7a"/><circle cx="50" cy="20" r="7" fill="#ffd23f"/>${face(49, 60, 1.1)}`,
  ball: `<circle cx="50" cy="50" r="42" fill="#fff6e3"/><path d="M50 8A42 42 0 0 1 86 29L50 50Z" fill="#e5383b"/><path d="M92 50A42 42 0 0 1 71 86L50 50Z" fill="#ffd43b"/><path d="M50 92A42 42 0 0 1 14 71L50 50Z" fill="#51b749"/><path d="M8 50A42 42 0 0 1 29 14L50 50Z" fill="#2f86eb"/><circle cx="50" cy="50" r="21" fill="#fff6e3"/>${face(50, 48, 1, false)}`,
  sock: `<path d="M34 10H68V48Q68 58 76 64 92 78 78 88 66 96 50 82L36 68Q32 62 33 52Z" fill="#ff8fb1"/><path d="M33 34H68V46H33Z" fill="#fff6e3"/><path d="M76 64Q92 78 78 88 68 95 56 87 62 68 76 64Z" fill="#69b7e8"/><rect x="30" y="8" width="42" height="15" rx="6" fill="#69b7e8"/>${face(51, 60, .8)}`,
  hat: `<ellipse cx="50" cy="70" rx="46" ry="16" fill="#e8b04a"/><ellipse cx="50" cy="66" rx="46" ry="15" fill="#ffd37a"/><path d="M22 64Q22 22 50 22T78 64Q50 76 22 64Z" fill="#ffc85c"/><path d="M22 58Q50 70 78 58V66Q50 78 22 66Z" fill="#e8476f"/><g transform="translate(70 60)">${petals(5, 6, 4, 5, '#fff', 0, 0)}<circle r="3.5" fill="#ffc53d"/></g>${face(48, 44, .95)}`,
  heart: `<g fill="#ee3f6c">${SHAPES.heart}</g><path d="M78 20C84 40 70 66 44 84L50 88C92 58 92 42 90 34 88 26 84 22 78 20Z" fill="#cf2a58"/><ellipse cx="26" cy="33" rx="6" ry="9" fill="#fff" opacity=".45" transform="rotate(30 26 33)"/>${face(50, 48, 1.15)}`,
  house: `<rect x="70" y="14" width="11" height="24" fill="#a35f3a"/><path d="M18 46H82V92H18Z" fill="#fff0cf"/><path d="M50 8 94 46Q96 52 88 52H12Q4 52 6 46Z" fill="#e8476f"/><path d="M50 8 94 46Q96 52 88 52H70Z" fill="#c9355c"/><path d="M41 92V72Q41 63 50 63T59 72V92Z" fill="#3f9bae"/><circle cx="55" cy="79" r="1.8" fill="#ffd23f"/><rect x="24" y="60" width="12" height="13" rx="2" fill="#8fd6f0"/><rect x="64" y="60" width="12" height="13" rx="2" fill="#8fd6f0"/>${face(50, 38, .75)}`,
  sun: `<g fill="#ffa930">${Array.from({ length: 10 }, (_, i) => `<path d="M42 16 50 2 58 16Z" stroke="#ffa930" stroke-width="3" stroke-linejoin="round" transform="rotate(${i * 36} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="32" fill="#ffd23f"/>${face(50, 48, 1.25)}`,
  moon: `<path d="M64 8C34 10 14 32 16 58 18 82 42 98 66 92 82 88 90 76 92 68 62 78 38 46 64 8Z" fill="#ffe08a"/><path d="M20 66C30 92 62 94 88 74 84 84 76 90 66 92 44 97 24 86 20 66Z" fill="#f2c14e"/>${face(35, 56, .8)}`,
  star: `<g fill="#ffcb3d" stroke="#ffcb3d">${SHAPES.star}</g><path d="M50 8 62 36 92 39 69 59 76 89 50 73Z" fill="#f5ae22" opacity=".55"/>${face(50, 50, 1.05)}`,
  tree: `<path d="M42 60H58L62 95H38Z" fill="#96603a"/><path d="M50 6C66 6 74 16 72 26 88 28 92 46 82 54 78 68 60 70 50 64 40 70 22 68 18 54 8 46 12 28 28 26 26 16 34 6 50 6Z" fill="#5bb450"/><path d="M62 9C78 24 78 50 56 66 66 70 79 66 82 54 92 46 88 28 72 26 73 18 69 12 62 9Z" fill="#46993f"/><g fill="#e5383b"><circle cx="28" cy="38" r="5"/><circle cx="74" cy="44" r="5"/><circle cx="52" cy="18" r="5"/></g>${face(49, 42, 1.05)}`,
  mushroom: `<path d="M34 52H66Q64 74 70 84 72 93 62 93H38Q28 93 30 84 36 74 34 52Z" fill="#fff0da"/><path d="M50 10C78 10 94 32 94 48 94 58 82 58 50 58S6 58 6 48C6 32 22 10 50 10Z" fill="#e8476f"/><g fill="#fff6e3"><ellipse cx="50" cy="24" rx="9" ry="7"/><ellipse cx="24" cy="42" rx="8" ry="7"/><ellipse cx="77" cy="42" rx="8" ry="7"/><circle cx="50" cy="46" r="4.5"/></g>${face(50, 73, .85)}`,
  flower: `<path d="M50 96V60" stroke="#3f9447" stroke-width="7" stroke-linecap="round"/><path d="M50 90Q26 92 22 72 46 70 50 90Z" fill="#5bb450"/>${petals(7, 25, 12, 16, '#f7a1c4', 50, 41)}<circle cx="50" cy="41" r="19" fill="#ffc53d"/>${face(50, 40, .95)}`,
  // ---- animals ----
  bee: `<g class="wings"><ellipse cx="36" cy="26" rx="13" ry="19" fill="#d8f0fb" transform="rotate(-22 36 26)"/><ellipse cx="60" cy="24" rx="13" ry="19" fill="#bfe3f5" transform="rotate(14 60 24)"/></g><path d="M88 58 99 62 88 68Z" fill="${INK}"/><ellipse cx="51" cy="60" rx="41" ry="28" fill="#ffcb3d"/><path d="M56 32.5Q68 60 56 87.500L68 85Q80 60 68 35ZM78 39Q86 60 78 80L87 72Q95 60 87 47Z" fill="${INK}"/>${face(32, 57, 1.05)}`,
  fish: `<path d="M66 50 94 24Q98 50 94 78Z" fill="#ff7a3d" stroke="#ff7a3d" stroke-width="4" stroke-linejoin="round"/><path d="M36 26Q50 6 66 24L60 36Z" fill="#ff7a3d"/><ellipse cx="42" cy="51" rx="37" ry="28" fill="#ffa24a"/><path d="M52 24Q66 50 52 78 64 74 72 62L79 51 72 40Q64 28 52 24Z" fill="#fff0da" opacity=".75"/><path d="M50 56Q64 62 54 74 44 68 50 56Z" fill="#ff7a3d"/>${face(27, 48, .95)}`,
  bear: head('#b87545', '<ellipse cx="50" cy="69" rx="20" ry="16" fill="#f0cfa4"/>', '<circle cx="21" cy="28" r="14" fill="#b87545"/><circle cx="79" cy="28" r="14" fill="#b87545"/><circle cx="21" cy="28" r="7" fill="#f0a9a0"/><circle cx="79" cy="28" r="7" fill="#f0a9a0"/>', snout()),
  bunny: head('#f3e7f2', '<ellipse cx="50" cy="70" rx="16" ry="13" fill="#fff"/>', '<g><ellipse cx="33" cy="20" rx="11" ry="24" fill="#f3e7f2" transform="rotate(-10 33 20)"/><ellipse cx="67" cy="20" rx="11" ry="24" fill="#f3e7f2" transform="rotate(10 67 20)"/><ellipse cx="33" cy="18" rx="5" ry="16" fill="#f7a1c4" transform="rotate(-10 33 18)"/><ellipse cx="67" cy="18" rx="5" ry="16" fill="#f7a1c4" transform="rotate(10 67 18)"/></g>', snout('#ee5c8a')),
  cat: head('#f7a64a', '<ellipse cx="50" cy="70" rx="17" ry="13" fill="#fff0da"/>', '<path d="M12 48 14 8 44 24ZM88 48 86 8 56 24Z" fill="#f7a64a" stroke="#f7a64a" stroke-width="5" stroke-linejoin="round"/><path d="M20 32 20 18 32 24ZM80 32 80 18 68 24Z" fill="#f7a1a8"/>', `<path d="M50 21V34M39 23 41 33M61 23 59 33" stroke="#d97f1f" stroke-width="5" stroke-linecap="round"/><path d="M14 72 2 70M15 79 4 83M86 72 98 70M85 79 96 83" stroke="${INK}" stroke-width="2.200" stroke-linecap="round"/>${snout('#e8476f')}`),
  fox: head('#ee6c33', '<path d="M12 62Q32 56 50 66 68 56 88 62 84 90 50 90T12 62Z" fill="#fff0da"/>', '<path d="M12 50 12 4 44 24ZM88 50 88 4 56 24Z" fill="#ee6c33" stroke="#ee6c33" stroke-width="5" stroke-linejoin="round"/><path d="M19 32 19 15 32 24ZM81 32 81 15 68 24Z" fill="#5b2f45"/>', snout()),
  duck: `<path d="M46 14Q40 2 52 4 60 4 56 16Z" fill="#ffcb3d"/><path d="M50 12C76 12 89 30 89 54S72 90 50 90 11 78 11 54 24 12 50 12Z" fill="#ffd957"/><path d="M68 17C84 42 78 76 54 90 74 89 89 76 89 54 89 36 82 23 68 17Z" fill="#f5bd32"/><circle class="eye" cx="32" cy="45" r="5" fill="${INK}"/><circle class="eye" cx="68" cy="45" r="5" fill="${INK}"/><circle cx="34" cy="43" r="1.800" fill="#fff"/><circle cx="70" cy="43" r="1.800" fill="#fff"/><path d="M30 60Q50 44 70 60 66 72 50 72T30 60Z" fill="#ff8a2b"/><path d="M31 60Q50 66 69 60" stroke="#d9600f" stroke-width="3" fill="none"/><ellipse cx="20" cy="58" rx="6" ry="4" fill="#ff5f7e" opacity=".4"/><ellipse cx="80" cy="58" rx="6" ry="4" fill="#ff5f7e" opacity=".4"/>`,
  frog: head('#7cc76a', '<ellipse cx="50" cy="72" rx="30" ry="14" fill="#c9ecb0"/>', '<circle cx="29" cy="27" r="16" fill="#7cc76a"/><circle cx="71" cy="27" r="16" fill="#7cc76a"/>', '<path d="M30 66Q50 84 70 66" fill="none" stroke="#4b2a4f" stroke-width="3.500" stroke-linecap="round"/><circle cx="45" cy="60" r="1.800" fill="#3f7f38"/><circle cx="55" cy="60" r="1.800" fill="#3f7f38"/>'),
  owl: `<path d="M16 20 34 26H66L84 20 88 56C88 80 72 92 50 92S12 80 12 56Z" fill="#9b7ed0"/><path d="M50 50C68 50 76 62 72 76 68 88 58 92 50 92S32 88 28 76C24 62 32 50 50 50Z" fill="#e3d5fa"/><circle cx="33" cy="44" r="17" fill="#fff6e3"/><circle cx="67" cy="44" r="17" fill="#fff6e3"/><g class="eye" fill="#4b2a4f"><circle cx="35" cy="45" r="7"/><circle cx="65" cy="45" r="7"/></g><circle cx="37" cy="42" r="2.400" fill="#fff"/><circle cx="67" cy="42" r="2.400" fill="#fff"/><path d="M43 55H57L50 66Z" fill="#ffb02e" stroke="#ffb02e" stroke-width="3" stroke-linejoin="round"/><path d="M40 76Q44 81 48 76M52 76Q56 81 60 76" stroke="#9b7ed0" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  ladybird: `<path d="M36 24Q30 10 22 12M64 24Q70 10 78 12" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26 40Q26 16 50 16T74 40Z" fill="${INK}"/><ellipse cx="50" cy="60" rx="40" ry="34" fill="#e5383b"/><path d="M50 28V94" stroke="${INK}" stroke-width="4"/><g fill="${INK}"><circle cx="24" cy="52" r="6"/><circle cx="76" cy="52" r="6"/><circle cx="32" cy="78" r="6"/><circle cx="68" cy="78" r="6"/></g><rect x="30" y="48" width="40" height="25" rx="12" fill="#e5383b"/>${face(50, 56, 1.1)}`,
  butterfly: `<g class="wings"><path d="M48 50C30 4 0 14 6 40 8 54 24 58 46 54 20 58 14 80 28 88 42 92 50 72 50 58ZM52 50C70 4 100 14 94 40 92 54 76 58 54 54 80 58 86 80 72 88 58 92 50 72 50 58Z" fill="#ff8fb1"/><g fill="#ffe08a"><circle cx="24" cy="34" r="8"/><circle cx="76" cy="34" r="8"/><circle cx="32" cy="74" r="6"/><circle cx="68" cy="74" r="6"/></g></g><path d="M50 34V78" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M50 32Q44 16 36 16M50 32Q56 16 64 16" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  worm: `<path d="M28 100V44Q28 14 50 14T72 44V100Z" fill="#f29a9a"/><path d="M62 18Q72 26 72 44V100H58Q64 50 62 18Z" fill="#dd7d80"/><path d="M28 72H72M28 86H72" stroke="#dd7d80" stroke-width="4"/>${face(48, 40, 1.1)}`,
  // ---- toys ----
  kite: `<path d="M50 78Q36 84 48 90T46 100" stroke="${INK}" stroke-width="3" fill="none"/><path d="M50 4 84 38 50 80 16 38Z" fill="#ffc53d"/><path d="M50 4 84 38H50ZM50 38V80L16 38Z" fill="#59b8c9"/><path d="M38 88 48 92 38 98ZM58 86 48 92 58 98Z" fill="#ee5c8a"/>${face(50, 40, 1)}`,
  drum: `<path d="M10 34H90V76Q90 92 50 92T10 76Z" fill="#ee5c5c"/><path d="M10 40 30 86 50 44 70 86 90 40" stroke="#ffe08a" stroke-width="4" fill="none" stroke-linejoin="round"/><ellipse cx="50" cy="34" rx="40" ry="13" fill="#fff6e3"/><ellipse cx="50" cy="34" rx="40" ry="13" fill="none" stroke="#2f86eb" stroke-width="6"/><path d="M34 28 14 6M66 28 86 6" stroke="#c67b3c" stroke-width="5" stroke-linecap="round"/><circle cx="36" cy="30" r="5" fill="#d9964e"/><circle cx="64" cy="30" r="5" fill="#d9964e"/>${face(50, 66, 1)}`,
  train: `<rect x="54" y="16" width="38" height="58" rx="5" fill="#2f86eb"/><rect x="50" y="10" width="46" height="10" rx="5" fill="#e5383b"/><rect x="62" y="28" width="22" height="18" rx="4" fill="#d6f2f2"/><path d="M18 20H34L31 42H21Z" fill="#ffc53d"/><rect x="8" y="40" width="56" height="34" rx="10" fill="#e5383b"/><rect x="6" y="70" width="88" height="9" rx="4" fill="#ffc53d"/><g fill="${INK}"><circle cx="24" cy="82" r="12"/><circle cx="50" cy="82" r="12"/><circle cx="78" cy="82" r="12"/></g><g fill="#ffe08a"><circle cx="24" cy="82" r="5"/><circle cx="50" cy="82" r="5"/><circle cx="78" cy="82" r="5"/></g>${face(34, 55, .95)}`,
  pizza: `<circle cx="50" cy="50" r="44" fill="#d9964e"/><circle cx="50" cy="50" r="36" fill="#ffdc7a"/><g fill="#e5483b"><circle cx="30" cy="34" r="7"/><circle cx="68" cy="30" r="7"/><circle cx="26" cy="64" r="7"/><circle cx="74" cy="62" r="7"/><circle cx="50" cy="76" r="7"/></g>${face(50, 50, 1.15)}`,
  puff: '<g fill="#fff" opacity=".9"><circle cx="50" cy="56" r="20"/><circle cx="32" cy="46" r="13"/><circle cx="67" cy="42" r="15"/><circle cx="48" cy="32" r="12"/></g>',
  // ---- props and rewards ----
  coin: `<circle cx="50" cy="52" r="42" fill="#d98e16"/><circle cx="50" cy="48" r="42" fill="#ffc53d"/><circle cx="50" cy="48" r="32" fill="none" stroke="#eaa41f" stroke-width="5"/><g transform="translate(50 48) scale(.42) translate(-50 -50)" fill="#eaa41f" stroke="#eaa41f">${SHAPES.star}</g>`,
  chefhat: `<path d="M26 58C4 56 4 28 28 28 32 8 68 8 72 28 96 28 96 56 74 58V84H26Z" fill="#fff"/><path d="M62 14C76 30 80 50 66 84H74V58C96 56 96 28 72 28 71 21 67 16 62 14Z" fill="#dfe6f2"/><rect x="24" y="74" width="52" height="16" rx="5" fill="#ff8fb1"/>${face(49, 48, 1.1)}`,
  can: `<path d="M68 38Q98 28 92 60 88 76 68 76" fill="none" stroke="#3183a8" stroke-width="7"/><path d="M32 66 8 34 16 28 40 50Z" fill="#3183a8"/><path d="M2 38 18 20 24 26 8 44Z" fill="#56b4d8"/><path d="M28 36H74L78 86Q78 92 72 92H30Q24 92 24 86Z" fill="#56b4d8"/><path d="M62 36H74L78 86Q78 92 72 92H60Z" fill="#3f9cc4"/><ellipse cx="51" cy="36" rx="23" ry="6" fill="#256c8c"/>${face(48, 62, 1.1)}`,
  gift: `<rect x="14" y="42" width="72" height="52" rx="6" fill="#ee5c8a"/><rect x="42" y="42" width="16" height="52" fill="#ffd23f"/><g class="lid"><rect x="8" y="28" width="84" height="20" rx="6" fill="#f77fa6"/><rect x="42" y="28" width="16" height="20" fill="#ffe27a"/><path d="M50 28C30 28 20 18 26 10 34 2 48 12 50 28 52 12 66 2 74 10 80 18 70 28 50 28Z" fill="#ffd23f"/><path d="M50 28C40 26 32 19 34 15 39 13 47 19 50 28 53 19 61 13 66 15 68 19 60 26 50 28Z" fill="#e8a91f"/></g>`,
  boots: `<path d="M12 18H42V62Q44 70 46 76 48 90 40 90H12Q4 90 8 76 12 66 12 58Z" fill="#e8476f"/><path d="M56 18H86V58Q88 66 92 76 96 90 88 90H60Q52 90 54 76 56 70 56 62Z" fill="#cf355f"/><rect x="9" y="12" width="36" height="12" rx="5" fill="#ff8fb1"/><rect x="53" y="12" width="36" height="12" rx="5" fill="#ff8fb1"/><rect x="5" y="84" width="42" height="9" rx="4" fill="#8f2444"/><rect x="52" y="84" width="43" height="9" rx="4" fill="#8f2444"/>`,
  basket: `<path d="M18 48Q18 8 50 8T82 48" fill="none" stroke="#a9683c" stroke-width="7"/><path d="M8 46H92L84 88Q83 94 76 94H24Q17 94 16 88Z" fill="#d9964e"/><path d="M12 60H88M14 74H86" stroke="#b87535" stroke-width="5"/><rect x="4" y="40" width="92" height="13" rx="6" fill="#c67b3c"/>${face(50, 70, 1)}`,
  rainbow: `${['red', 'orange', 'yellow', 'green', 'blue', 'purple'].map((c, i) => `<path d="M${8 + i * 6} 72A${42 - i * 6} ${46 - i * 6} 0 0 1 ${92 - i * 6} 72" fill="none" stroke="${COLOURS[c]}" stroke-width="6.500"/>`).join('')}<path d="M2 76C2 66 12 62 17 66 22 58 38 62 37 72 46 74 44 86 36 86H12C4 86 1 82 2 76ZM98 76C98 66 88 62 83 66 78 58 62 62 63 72 54 74 56 86 64 86H88C96 86 99 82 98 76Z" fill="#fff"/>`,
  till: `<path d="M20 42H80L90 72H10Z" fill="#59b8c9"/><rect x="6" y="70" width="88" height="24" rx="6" fill="#3f9bae"/><rect x="26" y="12" width="48" height="26" rx="6" fill="#256c8c"/><rect x="31" y="17" width="38" height="16" rx="3" fill="#c9f2c0"/><rect x="38" y="79" width="24" height="6" rx="3" fill="#256c8c"/><g fill="#fff6e3"><circle cx="34" cy="50" r="4"/><circle cx="50" cy="50" r="4"/><circle cx="66" cy="50" r="4"/><circle cx="31" cy="62" r="4"/><circle cx="50" cy="62" r="4"/><circle cx="69" cy="62" r="4"/></g>`,
  // ---- interface icons ----
  home: '<path d="M50 14 90 50Q92 56 84 56H78V82Q78 88 72 88H58V66H42V88H28Q22 88 22 82V56H16Q8 56 10 50Z" fill="currentColor"/>',
  speak: '<path d="M14 38H30L52 18V82L30 62H14Q8 62 8 56V44Q8 38 14 38Z" fill="currentColor"/><path d="M64 36Q76 50 64 64M75 24Q98 50 75 76" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>',
  tick: '<path d="M18 54 40 76 82 28" fill="none" stroke="currentColor" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>',
  play: '<path d="M30 18 82 50 30 82Z" fill="currentColor" stroke="currentColor" stroke-width="12" stroke-linejoin="round"/>',
  again: '<path d="M80 50A30 30 0 1 1 68 26" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"/><path d="M58 8 84 24 60 40Z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>',
  lock: '<path d="M30 46V34Q30 14 50 14T70 34V46" fill="none" stroke="currentColor" stroke-width="10"/><rect x="18" y="44" width="64" height="44" rx="10" fill="currentColor"/>',
  book: '<path d="M50 24Q32 12 10 18V78Q32 72 50 84 68 72 90 78V18Q68 12 50 24Z" fill="#fff6e3"/><path d="M50 24V84" stroke="#e5cfa6" stroke-width="4"/><g transform="translate(16 32) scale(.27)" fill="#ffb92b" stroke="#ffb92b"><path d="M50 8 62 36 92 39 69 59 76 89 50 73 24 89 31 59 8 39 38 36Z"/></g><g transform="translate(57 34) scale(.27)" fill="#ee3f6c"><path d="M50 88C8 58 8 42 10 34 15 13 40 12 50 31 60 12 85 13 90 34 92 42 92 58 50 88Z"/></g>',
};
export const art = (n, cls) => wrap(items[n], '0 0 100 100', cls);
export const hasArt = n => n in items;

// A plain star used for counting progress.
export const pip = () => wrap(`<g fill="currentColor" stroke="currentColor">${SHAPES.star}</g>`);

// ---------- Marzipan the unicorn and her wardrobe ----------
const MANES = {
  none: ['#b79ced', '#f7a1c4', '#8fd6f0'],
  berry: ['#e8476f', '#ff8fb1', '#ffc1d4'],
  ocean: ['#2f86eb', '#59b8c9', '#a5ebdc'],
  sunset: ['#ff7a3d', '#ffc53d', '#ee5c8a'],
  rainbow: ['#e5383b', '#ffd43b', '#51b749', '#2f86eb', '#8e4ec6'],
};
const blossom = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${petals(5, 7, 5, 6.500, c, 0, 0)}<circle r="4" fill="#ffc53d"/></g>`;
const HATS = {
  bow: '<g transform="translate(140 48) rotate(24)"><path d="M0 0C-12-22-36-20-34 0S-12 22 0 0C12 22 36 20 34 0S12-22 0 0Z" fill="#ee3f6c"/><path d="M0 0C-8-10-22-10-24-2M0 0C8-10 22-10 24-2" stroke="#b92450" stroke-width="4" fill="none" stroke-linecap="round"/><circle r="8" fill="#ff8fb1"/></g>',
  flowers: `<path d="M48 62Q100 34 152 62" stroke="#4aa54a" stroke-width="7" fill="none" stroke-linecap="round"/>${blossom(50, 61, '#fff', 1.3)}${blossom(74, 51, '#ff8fb1', 1.4)}${blossom(126, 51, '#8fd6f0', 1.4)}${blossom(150, 61, '#fff', 1.3)}${blossom(100, 47, '#f27a5e', 1.300)}`,
  chef: '<path d="M66 40C44 38 46 10 70 12 76-8 124-8 130 12 154 10 156 38 134 40V58Q100 46 66 58Z" fill="#fff"/><path d="M120-2C134 14 136 30 128 54L134 58V40C156 38 154 10 130 12 128 6 124 1 120-2Z" fill="#dfe6f2"/><path d="M65 46Q100 34 135 46V60Q100 47 65 60Z" fill="#ff8fb1"/>',
  crown: '<path d="M62 56 54 14 78 32 100 4 122 32 146 14 138 56Q100 42 62 56Z" fill="#ffc53d" stroke="#ffc53d" stroke-width="5" stroke-linejoin="round"/><path d="M62 56Q100 42 138 56L140 46Q100 32 60 46Z" fill="#e8a91f"/><circle cx="100" cy="28" r="6" fill="#ee3f6c"/><circle cx="76" cy="36" r="4.500" fill="#2f9fe0"/><circle cx="124" cy="36" r="4.500" fill="#51b749"/>',
  party: '<path d="M100-14 132 54Q100 42 68 54Z" fill="#59b8c9"/><path d="M89 10 114 16 118 25 85 18ZM79 31 125 40 129 48 75 39Z" fill="#ffd23f"/><circle cx="100" cy="-10" r="10" fill="#ee5c8a"/>',
  sunhat: '<ellipse cx="100" cy="54" rx="74" ry="20" fill="#e8b04a"/><ellipse cx="100" cy="50" rx="74" ry="19" fill="#ffd37a"/><path d="M58 48Q58 2 100 2T142 48Q100 62 58 48Z" fill="#ffc85c"/><path d="M58 38Q100 52 142 38V48Q100 62 58 48Z" fill="#59b8c9"/>' + blossom(132, 45, '#fff', 1.300),
};
const NECKS = {
  scarf: '<path d="M62 146Q100 170 138 146L140 160Q100 186 60 160Z" fill="#e8476f"/><path d="M116 160 134 156 142 196 122 198Z" fill="#cf355f"/><path d="M119 170 137 167M121 183 140 180" stroke="#ffd4e0" stroke-width="5"/>',
  beads: ['#e5383b', '#ffd43b', '#2f86eb', '#e5383b', '#ffd43b', '#2f86eb', '#e5383b'].map((c, i) => `<circle cx="${64 + i * 12}" cy="${150 + Math.sin(i / 6 * Math.PI) * 16}" r="7.500" fill="${c}"/>`).join(''),
};
const EXTRAS = {
  wings: { back: '<g class="wings"><path d="M70 170C40 110 4 120 8 146 -8 156 4 180 20 178 20 196 50 200 70 182Z" fill="#fff"/><path d="M66 172C46 142 26 138 20 150M64 178C46 164 32 162 24 168" stroke="#bfe3f5" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M130 170C160 110 196 120 192 146 208 156 196 180 180 178 180 196 150 200 130 182Z" fill="#fff"/><path d="M134 172C154 142 174 138 180 150M136 178C154 164 168 162 176 168" stroke="#bfe3f5" stroke-width="5" fill="none" stroke-linecap="round"/></g>', front: '' },
  glasses: { back: '', front: '<g fill="#ffffff55" stroke="#ee3f6c" stroke-width="6" stroke-linejoin="round"><path d="M72 80 77 91 89 92 80 101 83 113 72 106 61 113 64 101 55 92 67 91Z"/><path d="M128 80 133 91 145 92 136 101 139 113 128 106 117 113 120 101 111 92 123 91Z"/><path d="M89 95Q100 90 111 95" fill="none"/></g>' },
};

export function unicorn(worn = {}, cls = '') {
  const m = MANES[worn.mane || 'none'], c = i => m[i % m.length];
  const x = EXTRAS[worn.extra] || { back: '', front: '' };
  const hideHorn = worn.hat === 'chef' || worn.hat === 'party' || worn.hat === 'sunhat';
  return wrap(`
    <ellipse cx="100" cy="238" rx="62" ry="8" fill="${INK}" opacity=".13"/>
    ${x.back}
    <g class="tail"><path d="M136 212C176 226 196 196 178 172 176 192 160 190 140 188Z" fill="${c(0)}"/><path d="M138 206C166 214 182 194 178 172 172 188 158 186 140 188Z" fill="${c(1)}"/></g>
    <path d="M36 74C12 92 14 140 34 160 46 164 58 150 56 134Z" fill="${c(0)}"/><path d="M40 90C24 108 32 140 48 150 58 146 58 130 56 120Z" fill="${c(1)}"/>
    <path d="M164 74C188 92 186 140 166 160 154 164 142 150 144 134Z" fill="${c(2)}"/><path d="M160 90C176 108 168 140 152 150 142 146 142 130 144 120Z" fill="${c(3)}"/>
    <path d="M66 150Q56 190 58 214 60 230 100 230T142 214Q144 190 134 150Z" fill="#fff"/><path d="M122 150Q134 190 118 229 141 227 142 214 144 190 134 150Z" fill="#eadcf2"/>
    <path d="M60 206H92V232Q92 237 86 237H66Q60 237 60 232ZM108 206H140V232Q140 237 134 237H114Q108 237 108 232Z" fill="#fff"/><path d="M60 224H92V232Q92 237 86 237H66Q60 237 60 232ZM108 224H140V232Q140 237 134 237H114Q108 237 108 232Z" fill="#f2b84b"/><path d="M100 206V228" stroke="#eadcf2" stroke-width="4" stroke-linecap="round"/>
    <path d="M48 70Q34 36 48 26 70 34 74 58ZM152 70Q166 36 152 26 130 34 126 58Z" fill="#fff"/><path d="M52 60Q46 42 50 36 62 44 64 56ZM148 60Q154 42 150 36 138 44 136 56Z" fill="#f7b3cb"/>
    <path d="M100 48C140 48 158 72 156 102 155 140 134 162 100 162S45 140 44 102C42 72 60 48 100 48Z" fill="#fff"/>
    <path d="M100 116C126 116 142 126 138 140 134 154 120 162 100 162S66 154 62 140C58 126 74 116 100 116Z" fill="#fbd9e4"/>
    ${hideHorn ? '' : `<path d="M100 4 116 60H84Z" fill="#ffc53d" stroke="#ffc53d" stroke-width="5" stroke-linejoin="round"/><path d="M95 22 107 28M91 37 111 45" stroke="#e8a91f" stroke-width="5" stroke-linecap="round"/>`}
    <path d="M100 48C70 46 50 58 45 84 62 88 74 78 80 66 86 80 98 74 102 62 108 78 122 76 126 66 132 80 146 86 155 84 150 58 130 46 100 48Z" fill="${c(1)}"/>
    <path d="M100 48C72 46 52 58 45 84 58 84 68 70 74 58 82 64 92 60 100 48Z" fill="${c(0)}"/><path d="M100 48C110 62 122 62 128 56 136 70 146 82 155 84 150 58 130 46 100 48Z" fill="${c(2)}"/>
    <g class="eye"><ellipse cx="72" cy="98" rx="8" ry="10" fill="${INK}"/><ellipse cx="128" cy="98" rx="8" ry="10" fill="${INK}"/><circle cx="75" cy="94" r="3.400" fill="#fff"/><circle cx="131" cy="94" r="3.400" fill="#fff"/><path d="M60 92 54 88M61 87 57 81M140 92 146 88M139 87 143 81" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>
    <ellipse cx="57" cy="117" rx="9" ry="6" fill="#ff8fb1" opacity=".6"/><ellipse cx="143" cy="117" rx="9" ry="6" fill="#ff8fb1" opacity=".6"/>
    <ellipse cx="87" cy="130" rx="3.500" ry="4.500" fill="#d98aa6"/><ellipse cx="113" cy="130" rx="3.500" ry="4.500" fill="#d98aa6"/><path d="M86 143Q100 156 114 143" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${NECKS[worn.neck] || ''}${x.front}${HATS[worn.hat] || ''}`, '-6 -22 212 270', 'unicorn ' + cls);
}

export const WARDROBE = [
  { id: 'bow', slot: 'hat', name: 'a big red bow' }, { id: 'berry', slot: 'mane', name: 'a strawberry mane' },
  { id: 'chef', slot: 'hat', name: "a baker's hat" }, { id: 'beads', slot: 'neck', name: 'a bead necklace' },
  { id: 'flowers', slot: 'hat', name: 'a flower crown' }, { id: 'ocean', slot: 'mane', name: 'an ocean mane' },
  { id: 'glasses', slot: 'extra', name: 'star glasses' }, { id: 'sunhat', slot: 'hat', name: 'a gardening hat' },
  { id: 'sunset', slot: 'mane', name: 'a sunset mane' }, { id: 'scarf', slot: 'neck', name: 'a cosy scarf' },
  { id: 'party', slot: 'hat', name: 'a party hat' }, { id: 'wings', slot: 'extra', name: 'fluffy wings' },
  { id: 'rainbow', slot: 'mane', name: 'a rainbow mane' }, { id: 'crown', slot: 'hat', name: 'a golden crown' },
];
export function wardrobeIcon({ id, slot }) {
  if (slot === 'mane') return wrap(MANES[id].slice(0, 5).map((c, i, a) => `<path d="M${18 + i * 64 / (a.length - 1)} 14C${2 + i * 64 / (a.length - 1)} 40 ${40 + i * 64 / (a.length - 1)} 58 ${22 + i * 64 / (a.length - 1)} 88" stroke="${c}" stroke-width="${a.length > 3 ? 17 : 26}" fill="none" stroke-linecap="round"/>`).join(''));
  if (slot === 'hat') return wrap(HATS[id], { bow: '96 6 88 88', party: '46 -26 108 86', flowers: '30 4 140 100', sunhat: '24 -26 152 108' }[id] || '44 -14 112 84');
  if (slot === 'neck') return wrap(NECKS[id], id === 'scarf' ? '48 128 104 84' : '52 126 96 70');
  return id === 'wings' ? wrap(EXTRAS.wings.back, '-6 104 212 112') : wrap(EXTRAS.glasses.front, '46 60 108 72');
}

// The whole duckling, wellies and all, for puddle jumping.
const DUCK = `<g transform="translate(14 104) scale(.72 .54)">${items.boots}</g>
  <path d="M18 98Q0 88 2 74 14 84 26 82ZM82 98Q100 88 98 74 86 84 74 82Z" fill="#f5bd32"/>
  <path d="M22 78H78Q90 118 68 124H32Q10 118 22 78Z" fill="#ffd957"/><path d="M66 78H78Q90 118 68 124H56Q74 112 66 78Z" fill="#f5bd32"/>
  <ellipse cx="50" cy="106" rx="17" ry="14" fill="#fff0b8"/>${items.duck}`;
export const duckling = () => wrap(DUCK, '0 0 100 158');

// ---------- bigger props used inside the games ----------
export const bowlBack = () => wrap('<ellipse cx="60" cy="24" rx="54" ry="15" fill="#3f9bae"/><ellipse cx="60" cy="26" rx="47" ry="11" fill="#2c7f91"/>', '0 0 120 90');
export const batter = c => wrap(`<ellipse cx="60" cy="28" rx="46" ry="11" fill="${c}"/><g class="swirl" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".6"><path d="M32 28Q46 18 66 22 88 26 74 33 58 37 50 30"/></g>`, '0 0 120 90');
export const bowlFront = () => wrap(`<path d="M6 24Q10 86 60 88 110 86 114 24 104 40 60 40T6 24Z" fill="#6fcad8"/><path d="M114 24Q110 86 60 88 92 74 96 34 111 30 114 24Z" fill="#4bacbd"/><path d="M16 50Q24 58 34 54T54 58 74 56 104 50" stroke="#e8fbff" stroke-width="5" fill="none" stroke-linecap="round"/>${face(58, 68, 1.05)}`, '0 0 120 90');
export const spoon = () => wrap('<path d="M46 6Q46 0 50 0T54 6L56 92H44Z" fill="#c67b3c"/><path d="M50 82C66 82 70 102 66 116 62 128 38 128 34 116 30 102 34 82 50 82Z" fill="#d9964e"/>', '20 0 60 130');
export const oven = (k = 'cupcake') => wrap(`<rect x="8" y="10" width="124" height="118" rx="10" fill="#ee5c8a"/><path d="M112 10H122Q132 10 132 20V118Q132 128 122 128H112Z" fill="#d13f70"/><rect x="4" y="4" width="132" height="12" rx="5" fill="#8f2444"/><g fill="#fff6e3"><circle cx="28" cy="30" r="7"/><circle cx="50" cy="30" r="7"/><circle cx="92" cy="30" r="7"/><circle cx="114" cy="30" r="7"/></g><rect x="20" y="46" width="100" height="70" rx="9" fill="#8f2444"/><rect class="glow" x="28" y="54" width="84" height="54" rx="6" fill="#5b2f45"/><g class="inside">${k === 'cupcake' ? mini(k, 30, 68, .36) + mini(k, 52, 68, .36) + mini(k, 74, 68, .36) : mini(k, 45, 55, .5)}</g><path d="M36 50H104" stroke="#ffd4e0" stroke-width="5" stroke-linecap="round"/>`, '0 0 140 134');
export const plainCupcake = c => wrap(`<ellipse cx="60" cy="126" rx="50" ry="8" fill="#fff" opacity=".8"/><path d="M22 70H98L88 120Q87 126 80 126H40Q33 126 32 120Z" fill="#59b8c9"/><path d="M38 70 44 126M53 70 55 126M67 70 65 126M82 70 76 126" stroke="#3f9bae" stroke-width="5"/>
  <path d="M14 72C6 56 18 46 26 46 24 32 40 24 46 28 50 8 76 10 76 28 92 24 98 38 95 46 110 48 114 64 106 72 88 82 32 82 14 72Z" fill="${c}"/><path d="M76 28C92 24 98 38 95 46 110 48 114 64 106 72 96 78 80 80 66 80 92 70 90 48 76 28Z" fill="${INK}" opacity=".09"/>${face(60, 60, 1.25)}`, '0 0 120 136');
export const plainPizza = c => wrap(`<ellipse cx="60" cy="76" rx="59" ry="58" fill="#fff" opacity=".8"/><circle cx="60" cy="72" r="54" fill="#c98238"/><circle cx="60" cy="69" r="54" fill="#e3a75c"/><circle cx="60" cy="69" r="44" fill="${c}"/><path d="M92 39A44 44 0 0 1 60 113 60 60 0 0 0 92 39Z" fill="${INK}" opacity=".07"/>${face(60, 66, 1.35)}`, '0 0 120 136');
export const plainCake = c => wrap(`<ellipse cx="60" cy="126" rx="58" ry="9" fill="#fff" opacity=".85"/><path d="M10 84H110V118Q110 126 100 126H20Q10 126 10 118Z" fill="#ffd9a0"/><path d="M96 84H110V118Q110 126 100 126H86Q97 118 96 84Z" fill="#f0bf7d"/><path d="M10 102H110V108H10Z" fill="#ee5c7d"/><path d="M10 86Q10 74 22 74H98Q110 74 110 86V90Q104 98 97 90 90 102 81 90 73 98 65 90 56 102 47 90 39 98 31 90 22 100 10 90Z" fill="${c}"/><path d="M26 44H94V76H26Z" fill="#ffd9a0"/><path d="M82 44H94V76H80Z" fill="#f0bf7d"/><path d="M26 46Q26 36 37 36H83Q94 36 94 46V52Q88 60 81 52 74 62 66 52 60 59 53 52 45 62 38 52 32 59 26 52Z" fill="${c}"/>${face(60, 69, 1.05)}`, '0 0 120 136');
export const candle = c => wrap(`<rect x="13" y="28" width="14" height="42" rx="4" fill="${c}"/><path d="M13 42 27 36V43L13 49ZM13 57 27 51V58L13 64Z" fill="#fff" opacity=".7"/><path d="M20 28V21" stroke="${INK}" stroke-width="2.500"/><g class="flame"><path d="M20 0Q32 14 20 23 8 14 20 0Z" fill="#ff922b"/><path d="M20 9Q26 16 20 22 14 16 20 9Z" fill="#ffe27a"/></g>`, '0 0 40 72');
export const plate = () => wrap('<ellipse cx="50" cy="86" rx="48" ry="11" fill="#c5dff0"/><ellipse cx="50" cy="83" rx="48" ry="10" fill="#fff"/>');
export const cloche = () => wrap(`<path d="M8 80C8 34 28 20 50 20S92 34 92 80Z" fill="#ff9dbb"/><path d="M62 21C82 38 82 62 78 80H92C92 42 80 26 62 21Z" fill="#ee7aa0"/><path d="M20 62Q22 40 36 32" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/><rect x="3" y="76" width="94" height="10" rx="5" fill="#ee5c8a"/><circle cx="50" cy="14" r="8" fill="#ffc53d"/>`);
export const balloon = c => wrap(`<path d="M50 96Q44 112 52 124" stroke="${INK}" stroke-width="2.500" fill="none" opacity=".4"/><path d="M42 98 50 88 58 98Z" fill="${c}"/><path d="M50 6C78 6 90 26 90 48S68 92 50 92 10 70 10 48 22 6 50 6Z" fill="${c}"/><path d="M66 9C82 30 80 68 50 92 70 92 90 70 90 48 90 29 82 14 66 9Z" fill="${INK}" opacity=".13"/><ellipse cx="29" cy="30" rx="7" ry="12" fill="#fff" opacity=".55" transform="rotate(28 29 30)"/>${face(50, 54, 1.15)}`, '0 0 100 128');
export const splash = () => wrap('<path d="M50 90Q40 60 44 30M36 90Q18 70 14 44M64 90Q82 70 86 44M28 92Q10 88 2 70M72 92Q90 88 98 70" stroke="#8fd6f0" stroke-width="9" stroke-linecap="round" fill="none"/><g fill="#8fd6f0"><circle cx="54" cy="12" r="5"/><circle cx="24" cy="24" r="4.500"/><circle cx="78" cy="22" r="5"/></g>');
export const puddle = (c = '#6db9d8') => wrap(`<ellipse cx="60" cy="24" rx="58" ry="20" fill="#8a5a3c"/><ellipse cx="60" cy="22" rx="50" ry="15" fill="${c}"/><ellipse cx="44" cy="17" rx="18" ry="4" fill="#fff" opacity=".55"/>`, '0 0 120 46');

// ---------- the six places on the home screen (120x100) ----------
const base = '<ellipse cx="60" cy="90" rx="56" ry="9" fill="#3b8c46" opacity=".35"/>';
const awning = (x, y, w, n, a, b) => { const s = w / n; return Array.from({ length: n }, (_, i) => `<path d="M${x + i * s} ${y}h${s}v14a${s / 2} ${s / 2} 0 0 1-${s} 0Z" fill="${i % 2 ? b : a}"/>`).join(''); };
const mini = (n, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${items[n]}</g>`;
export const PLACES = {
  bake: `${base}<rect x="82" y="8" width="12" height="28" rx="2" fill="#a35f3a"/><path d="M20 40H100V90H20Z" fill="#ffe3c2"/><path d="M60 6 108 38Q110 44 103 44H17Q10 44 12 38Z" fill="#ee5c8a"/><path d="M60 6 108 38Q110 44 103 44H82Z" fill="#d13f70"/><path d="M26 90V66Q26 54 38 54T50 66V90Z" fill="#a35f3a"/><circle cx="45" cy="74" r="2" fill="#ffd23f"/><rect x="58" y="54" width="36" height="24" rx="4" fill="#8fd6f0" stroke="#a35f3a" stroke-width="4"/>${mini('cake', 64, 54, .24)}${mini('cupcake', 44, 8, .33)}`,
  garden: `${base}<path d="M8 74Q60 58 112 74V88Q60 98 8 88Z" fill="#96603a"/><path d="M16 82Q60 70 104 82" stroke="#6f4226" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="1 9"/>
    <svg x="12" y="22" width="34" height="56" viewBox="-8 -8 116 172">${shapeFlower('star').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><svg x="42" y="6" width="38" height="70" viewBox="-8 -8 116 172">${shapeFlower('circle').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><svg x="76" y="22" width="34" height="56" viewBox="-8 -8 116 172">${shapeFlower('heart').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>${mini('can', 80, 64, .3)}`,
  shop: `${base}<rect x="16" y="22" width="88" height="68" rx="3" fill="#d6f2f2"/><rect x="24" y="8" width="72" height="18" rx="5" fill="#256c8c"/>${mini('coin', 52, 9, .16)}${mini('star', 34, 10, .13)}${mini('star', 73, 10, .13)}${awning(10, 28, 100, 8, '#ffc53d', '#fff6e3')}<path d="M14 66H106V72H14Z" fill="#c67b3c"/><path d="M18 72H102V90H18Z" fill="#a9683c"/>${mini('apple', 20, 48, .22)}${mini('pear', 40, 47, .22)}${mini('bread', 60, 48, .22)}${mini('cheese', 80, 49, .2)}<path d="M28 81H92" stroke="#d9964e" stroke-width="5" stroke-linecap="round" stroke-dasharray="12 9"/>`,
  rainbow: `<ellipse cx="60" cy="92" rx="50" ry="7" fill="#3b8c46" opacity=".25"/><g transform="translate(4 -8) scale(1.12)">${items.rainbow}</g><path d="M30 88V66L38 52 46 66V88ZM74 88V66L82 52 90 66V88Z" fill="#cbb4f2"/><path d="M38 50 48 68H28ZM82 50 92 68H72Z" fill="#8e4ec6"/><path d="M44 90V64H76V90Z" fill="#e3d5fa"/><path d="M53 90V78Q53 71 60 71T67 78V90Z" fill="#8e4ec6"/><path d="M42 64V58H49V62H56V58H64V62H71V58H78V66H42Z" fill="#cbb4f2"/>`,
  puddle: `${base}<ellipse cx="60" cy="78" rx="54" ry="15" fill="#8a5a3c"/><ellipse cx="60" cy="76" rx="47" ry="11.500" fill="#6db9d8"/><ellipse cx="46" cy="73" rx="18" ry="3.500" fill="#b9e6f5"/><path d="M28 62Q16 50 20 38M94 62Q106 50 101 36M24 66Q8 64 6 54M98 66Q112 64 114 54" stroke="#6db9d8" stroke-width="6" fill="none" stroke-linecap="round"/><svg x="34" y="0" width="52" height="82" viewBox="0 0 100 158">${DUCK}</svg>`,
  picnic: `${base}<path d="M22 58H98L116 88Q60 98 4 88Z" fill="#fff6e3"/><path d="M36 58H50L46 93.500 26 92ZM70 58H84L96 92 74 93.500ZM17 67H103L108 75H12Z" fill="#ee5c5c" opacity=".78"/>${mini('basket', 40, 18, .5)}${mini('teapot', 6, 46, .34)}${mini('cookie', 84, 56, .24)}`,
};
export const place = id => wrap(PLACES[id], '0 0 120 100');
