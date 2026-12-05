'use strict';
// WCAG 2.1 contrast checker for the "Alatau" palette.
// Usage: node scripts/check-contrast.js  (exit code 1 if a required pair fails)

const palette = {
  night: '#0E1A2B', ridge: '#1F3A52', glacier: '#8FD3E8',
  snow: '#F4F7FA', sunrise: '#FF9F6B', pine: '#2F5D50',
};

// [foreground, background, minimum ratio, usage]
const pairs = [
  ['snow', 'night', 4.5, 'body text on page background'],
  ['snow', 'ridge', 4.5, 'body text on cards'],
  ['glacier', 'night', 4.5, 'links on page background'],
  ['glacier', 'ridge', 4.5, 'links on cards'],
  ['sunrise', 'night', 4.5, 'active / accent text'],
  ['night', 'sunrise', 4.5, 'text on CTA button'],
  ['snow', 'pine', 4.5, 'text on pine tags'],
  ['night', 'glacier', 4.5, 'text on glacier chips'],
  ['night', 'snow', 4.5, 'dark text on light (summit) sections'],
  ['pine', 'snow', 4.5, 'pine text on light sections'],
  ['ridge', 'snow', 4.5, 'ridge text on light sections'],
];

const channel = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

let failed = 0;
console.log('fg / bg'.padEnd(22), 'ratio'.padEnd(7), 'AA', ' usage');
for (const [fg, bg, min, usage] of pairs) {
  const r = ratio(palette[fg], palette[bg]);
  const ok = r >= min;
  if (!ok) failed++;
  console.log(`${fg} / ${bg}`.padEnd(22), r.toFixed(2).padEnd(7), ok ? 'OK' : 'FAIL', usage);
}
console.log(failed ? `\n${failed} pair(s) below AA` : '\nAll pairs pass WCAG AA (4.5:1)');
process.exit(failed ? 1 : 0);
