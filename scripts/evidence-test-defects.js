'use strict';
/* Evidence for the two test-script defects found on 05.12.2026 (docs/05-tests.md, DEF-T1, DEF-T2).
   1. Lists every element under 16 px that the ORIGINAL TC-04 selector counted as body text.
   2. Counts Kazakh letters (upper/lower case) in the KK page text and in kk.js, and checks the web fonts.
   3. Mutation checks: the CORRECTED rules still fail on deliberately broken input.
   Usage: node scripts/evidence-test-defects.js   (needs scripts/serve-prod.js on port 8080) */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..');
const out = [];
const log = (s = '') => { out.push(s); console.log(s); };

(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);

  log('=== DEF-T1 (TC-04): which elements were below 16 px? ===');
  log('Original selector: .prose p, .card p:not(.card__label):not(.card__note):not(.card__status), .story__body p');
  for (const file of ['index.html', 'privacy.html']) {
    await page.setViewport({ width: 360, height: 740 });
    await page.goto(`http://localhost:8080/${file}?lang=kk`, { waitUntil: 'networkidle0' });
    const small = await page.evaluate(() => [...document.querySelectorAll('.prose p, .card p:not(.card__label):not(.card__note):not(.card__status), .story__body p')]
      .map((p) => ({ cls: p.className, size: parseFloat(getComputedStyle(p).fontSize), transform: getComputedStyle(p).textTransform, text: p.textContent.trim().slice(0, 40) }))
      .filter((p) => p.size < 16));
    small.forEach((s) => log(`  ${file}: <p class="${s.cls}"> ${s.size}px, text-transform: ${s.transform}, "${s.text}"`));
    const body = await page.evaluate(() => {
      const sizes = [...document.querySelectorAll('.prose p:not(.page__meta), .card p:not(.card__label):not(.card__note):not(.card__status), .story__body p:not(.story__kicker)')].map((p) => parseFloat(getComputedStyle(p).fontSize));
      return { count: sizes.length, min: Math.min(...sizes) };
    });
    log(`  ${file}: all other body paragraphs: ${body.count}, smallest ${body.min}px`);
  }

  log('\nMutation check for the corrected TC-04 (a body paragraph forced to 15 px must fail):');
  await page.goto('http://localhost:8080/index.html?lang=kk', { waitUntil: 'networkidle0' });
  const mutated = await page.evaluate(() => {
    document.querySelector('.story__body p:not(.story__kicker)').style.fontSize = '15px';
    document.querySelector('.tag').style.fontSize = '13px';
    const body = Math.min(...[...document.querySelectorAll('.prose p:not(.page__meta), .card p:not(.card__label):not(.card__note):not(.card__status), .story__body p:not(.story__kicker)')].map((p) => parseFloat(getComputedStyle(p).fontSize)));
    const label = Math.min(...[...document.querySelectorAll('main p, main li, main span, main label, footer p')].filter((e) => e.offsetParent && e.textContent.trim()).map((e) => parseFloat(getComputedStyle(e).fontSize)));
    return { body, label };
  });
  log(`  body min ${mutated.body}px → rule "≥ 16" ${mutated.body >= 16 ? 'PASSES (bad!)' : 'FAILS (correct)'}`);
  log(`  label min ${mutated.label}px → new rule "≥ 14" ${mutated.label >= 14 ? 'PASSES (bad!)' : 'FAILS (correct)'}`);

  log('\n=== DEF-T2 (TC-14): Kazakh letters in the KK page ===');
  await page.goto('http://localhost:8080/index.html?lang=kk', { waitUntil: 'networkidle0' });
  const text = await page.evaluate(() => document.body.innerText);
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/i18n/kk.js'), 'utf8'), sandbox);
  const source = Object.values(sandbox.window.I18N.kk).join(' ');
  for (const ch of 'ӘҒҚҢӨҰҮҺІ') {
    const count = (s, c) => s.split(c).length - 1;
    log(`  ${ch}/${ch.toLowerCase()}: page upper ${count(text, ch)}, lower ${count(text, ch.toLowerCase())} | kk.js upper ${count(source, ch)}, lower ${count(source, ch.toLowerCase())}`);
  }
  // Glyph coverage: old fonts (Manrope, Unbounded) vs new fonts (Onest, Geologica).
  // document.fonts.check() only reads unicode-range; the width comparison with a fallback
  // font shows which glyphs really exist in the font file (this found DEF-09).
  const fontPage = await browser.newPage();
  await fontPage.setContent('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;700&family=Unbounded:wght@500;700&family=Onest:wght@400;700&family=Geologica:wght@500;700&display=swap"><p>x</p>', { waitUntil: 'networkidle0' });
  const coverage = await fontPage.evaluate(async () => {
    const chars = [...'ӘәҒғҚқҢңӨөҰұҮүҺһІі'];
    const ctx = document.createElement('canvas').getContext('2d');
    const rows = [];
    for (const family of ['Manrope', 'Unbounded', 'Onest', 'Geologica']) {
      await Promise.all(chars.map((ch) => document.fonts.load(`700 40px "${family}"`, ch)));
      const claims = document.fonts.check(`700 40px "${family}"`, chars.join(''));
      const marks = chars.map((ch) => {
        ctx.font = `700 40px "${family}", "Courier New"`;
        const a = ctx.measureText(ch.repeat(5)).width;
        ctx.font = '700 40px "Courier New"';
        return Math.abs(a - ctx.measureText(ch.repeat(5)).width) < 0.01 ? `${ch}✗` : `${ch}✓`;
      });
      rows.push(`${family.padEnd(10)} fonts.check()=${claims}  real glyphs: ${marks.join(' ')}`);
    }
    return rows;
  });
  await fontPage.close();
  coverage.forEach((row) => log(`  ${row}`));

  log('\nMutation check for the corrected TC-14 (text without ұ/Ұ must fail):');
  const rule = (t) => [...'ӘҒҚҢӨҰҮІ'].filter((ch) => !t.includes(ch) && !t.includes(ch.toLowerCase()));
  log(`  real KK text → missing: [${rule(text).join('')}] → ${rule(text).length ? 'FAIL' : 'PASS'}`);
  const broken = text.replace(/[Ұұ]/g, 'у');
  log(`  same text with Ұ/ұ replaced by "у" → missing: [${rule(broken).join('')}] → ${rule(broken).length ? 'FAILS (correct)' : 'PASSES (bad!)'}`);

  await browser.close();
  fs.writeFileSync(path.join(ROOT, 'docs/evidence/test-defects-evidence.txt'), `${out.join('\n')}\n`);
})().catch((e) => { console.error(e); process.exit(1); });
