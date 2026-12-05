'use strict';
// WCAG 2.1 contrast checker for the colour pairs actually used in css/style.css.
// Semi-transparent backgrounds are blended over their parent colour first.
// Usage: node scripts/check-contrast.js  (exit code 1 if a pair is below 4.5:1)

const c = {
  night: '#0E1A2B', ridge: '#1F3A52', glacier: '#8FD3E8', snow: '#F4F7FA', sunrise: '#FF9F6B', pine: '#2F5D50',
  glacierDeep: '#155A75', mist: '#C9D6E3', slate: '#3A4A5E',
  sky1: '#112137', sky2: '#142943', sky3: '#18324D', sky4: '#1F3A52', summit: '#FBEDE3', summitTop: '#F7C9A8',
  white: '#FFFFFF', error: '#B3261E', placeholder: '#5E6B7B', bronze: '#E0A06A', gold: '#F2C86B'
};

const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
// Blend a colour with alpha over an opaque background (how the browser composites it).
const blend = (fgHex, alpha, bgHex) => toHex(hex(fgHex).map((v, i) => v * alpha + hex(bgHex)[i] * (1 - alpha)));

const channel = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const luminance = (h) => { const [r, g, b] = hex(h).map(channel); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (l1 + 0.05) / (l2 + 0.05); };

const cardOnSky4 = blend(c.snow, 0.05, c.sky4);       // .card background on the hobbies section
const tagOnCard = blend(c.glacier, 0.14, cardOnSky4);  // .tag chip inside a card
const badgeAlt = blend(c.glacier, 0.12, c.sky1);       // .camp-badge__alt on a dark section

// [label, foreground, background]
const pairs = [
  ['body text / night', c.snow, c.night],
  ['body text / darkest section end (sky-4)', c.snow, c.sky4],
  ['body text / card on sky-4 (blended)', c.snow, cardOnSky4],
  ['secondary text (mist) / night', c.mist, c.night],
  ['secondary text (mist) / sky-4', c.mist, c.sky4],
  ['secondary text (mist) / card on sky-4', c.mist, cardOnSky4],
  ['links, badges (glacier) / night', c.glacier, c.night],
  ['links, badges (glacier) / sky-4', c.glacier, c.sky4],
  ['tag text / tag chip on card (blended)', c.glacier, tagOnCard],
  ['altitude pill / dark section (blended)', c.glacier, badgeAlt],
  ['accent (sunrise) / sky-4', c.sunrise, c.sky4],
  ['CTA text (night) / sunrise button', c.night, c.sunrise],
  ['active language (night) / sunrise', c.night, c.sunrise],
  ['status badge (snow) / pine', c.snow, c.pine],
  ['bronze level label / sky-4', c.bronze, c.sky4],
  ['gold level label / sky-4', c.gold, c.sky4],
  ['text (night) / summit gradient top', c.night, c.summitTop],
  ['text (night) / summit', c.night, c.summit],
  ['lead (slate) / summit', c.slate, c.summit],
  ['lead (slate) / morning (contact)', c.slate, c.snow],
  ['links (glacier-deep) / morning', c.glacierDeep, c.snow],
  ['links (glacier-deep) / summit top', c.glacierDeep, c.summitTop],
  ['card text (night) / white card', c.night, c.white],
  ['form error / white form', c.error, c.white],
  ['input text (night) / input (snow)', c.night, c.snow],
  ['placeholder / input (snow)', c.placeholder, c.snow],
  ['link label (slate) / white', c.slate, c.white]
];

let failed = 0;
console.log('ratio   AA    pair');
for (const [label, fg, bg] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= 4.5;
  if (!ok) failed++;
  console.log(`${r.toFixed(2).padStart(5)}   ${ok ? 'OK  ' : 'FAIL'}  ${label}  (${fg} on ${bg})`);
}
console.log(failed ? `\n${failed} pair(s) below WCAG AA 4.5:1` : `\nAll ${pairs.length} pairs pass WCAG AA (4.5:1)`);
process.exit(failed ? 1 : 0);
