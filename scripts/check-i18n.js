'use strict';
/* i18n consistency check (NFR-07, FR-02):
   1. kk / ru / en dictionaries have exactly the same keys;
   2. no value is empty or still a "TODO" placeholder;
   3. every data-i18n* key used in the HTML pages and partials exists;
   4. keys used only from JavaScript are listed in JS_KEYS below;
   5. warns about dictionary keys that nothing uses (dead content).
   Usage: node scripts/check-i18n.js   → exit code 1 on any error */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const LANGS = ['kk', 'ru', 'en'];
const HTML = ['index.html', 'privacy.html', '404.html', 'partials/header.html', 'partials/footer.html'];
// Keys referenced only from js/main.js (built dynamically or set at runtime).
const JS_KEYS = [
  'nav.close', 'unit.m', 'form.mail.subject', 'form.status.invalid', 'form.status.opening',
  'form.error.nameRequired', 'form.error.nameLong', 'form.error.emailRequired', 'form.error.emailInvalid',
  'form.error.messageShort', 'form.error.messageLong', 'about.portrait.alt',
  'gallery.trails.empty', 'gallery.stars.empty'
];

const dicts = {};
for (const lang of LANGS) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js', 'i18n', `${lang}.js`), 'utf8'), sandbox);
  dicts[lang] = sandbox.window.I18N[lang];
}

const errors = [];
const warnings = [];
const allKeys = new Set(LANGS.flatMap((l) => Object.keys(dicts[l])));

for (const key of [...allKeys].sort()) {
  for (const lang of LANGS) {
    const value = dicts[lang][key];
    if (value === undefined) errors.push(`missing  ${lang}: ${key}`);
    else if (!String(value).trim()) errors.push(`empty    ${lang}: ${key}`);
    else if (/TODO/i.test(value)) errors.push(`TODO     ${lang}: ${key}`);
  }
}

// Keys used in markup (data-i18n, data-i18n-alt, -aria-label, -placeholder, -content, data-camp)
const used = new Set(JS_KEYS);
for (const file of HTML) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  for (const [, key] of html.matchAll(/data-(?:i18n(?:-[a-z-]+)?|camp)="([^"]+)"/g)) {
    used.add(key);
    if (!allKeys.has(key)) errors.push(`unknown  ${file}: ${key}`);
  }
}
for (const key of allKeys) {
  if (!used.has(key) && !key.startsWith('gallery.trails.') && !key.startsWith('gallery.stars.')) {
    warnings.push(`unused   ${key}`);
  }
}

const counts = LANGS.map((l) => `${l}=${Object.keys(dicts[l]).length}`).join(' ');
console.log(`Dictionaries: ${counts}; keys used in HTML/JS: ${used.size}`);
warnings.forEach((w) => console.log(`warning  ${w}`));
errors.forEach((e) => console.log(`ERROR    ${e}`));
if (errors.length) {
  console.log(`\n✗ ${errors.length} error(s)`);
  process.exit(1);
}
console.log('\n✓ All three dictionaries have the same keys, no empty or TODO values, every key used in the pages exists.');
