'use strict';
/* End-to-end test suite (docs/05-tests.md, TC-01 … TC-15, automated part).
   Starts scripts/serve-prod.js (same headers + 404 as .htaccess) and drives an
   installed browser with puppeteer-core.
   Usage: node scripts/test-site.js [chrome|edge]       (default: chrome)
   Output: console + docs/evidence/e2e-<browser>.txt; exit code 1 if any test fails. */

const { fork } = require('child_process');
const fs = require('fs');
const http = require('http');
const path = require('path');
const vm = require('vm');
const zlib = require('zlib');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..');
const PORT = 8090;
const BASE = `http://localhost:${PORT}`;
const BROWSERS = {
  chrome: ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],
  edge: ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/microsoft-edge']
};
const browserName = process.argv[2] || 'chrome';
const executablePath = process.env.CHROME_PATH || BROWSERS[browserName].find((p) => fs.existsSync(p));
const PAGES = ['index.html', 'privacy.html', '404.html'];
const LANGS = ['kk', 'ru', 'en'];

const dict = {};
for (const lang of LANGS) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js', 'i18n', `${lang}.js`), 'utf8'), sandbox);
  dict[lang] = sandbox.window.I18N[lang];
}

const results = [];
const problems = [];  // CSP violations and page errors collected during all tests
async function test(id, name, fn) {
  try {
    const details = await fn();
    results.push({ id, name, ok: true, details: details || '' });
  } catch (err) {
    results.push({ id, name, ok: false, details: err.message });
  }
  const r = results[results.length - 1];
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${id}  ${name}${r.details ? `  — ${r.details}` : ''}`);
}
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = (url) => new Promise((resolve, reject) => {
  http.get(url, (res) => { res.resume(); resolve({ status: res.statusCode, headers: res.headers }); }).on('error', reject);
});

async function newPage(browser, { width = 1280, height = 800, reduce = false, languages } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  await page.emulateMediaFeatures(reduce ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : []);
  if (languages) {
    await page.evaluateOnNewDocument((langs) => {
      Object.defineProperty(navigator, 'languages', { get: () => langs });
      Object.defineProperty(navigator, 'language', { get: () => langs[0] });
    }, languages);
  }
  page.on('console', (m) => { if (/Content.Security.Policy/i.test(m.text())) problems.push(`CSP: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`JS error: ${e.message}`));
  return page;
}

// Compare every translated element on the page with the dictionary of `lang`.
async function translationMismatches(page, lang) {
  return page.evaluate((d) => {
    const bad = [];
    const check = (sel, attr, read) => document.querySelectorAll(`[${sel}]`).forEach((el) => {
      const key = el.getAttribute(sel);
      if (read(el) !== d[key]) bad.push(`${key}${attr ? `@${attr}` : ''}`);
    });
    check('data-i18n', '', (el) => el.textContent);
    check('data-i18n-alt', 'alt', (el) => el.getAttribute('alt'));
    check('data-i18n-aria-label', 'aria-label', (el) => el.getAttribute('aria-label'));
    check('data-i18n-placeholder', 'placeholder', (el) => el.getAttribute('placeholder'));
    check('data-i18n-content', 'content', (el) => el.getAttribute('content'));
    return bad;
  }, dict[lang]);
}

(async () => {
  assert(executablePath, `No ${browserName} executable found; set CHROME_PATH`);
  const server = fork(path.join(__dirname, 'serve-prod.js'), [String(PORT)], { silent: true });
  await new Promise((resolve) => server.stdout.once('data', resolve));
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-first-run'] });
  const version = await browser.version();
  console.log(`Browser: ${version}  (${executablePath})\n`);

  /* TC-01 Navigation */
  await test('TC-01', 'Navigation: every header link reaches its section; links from privacy/404 lead to index sections', async () => {
    const page = await newPage(browser, { reduce: true });
    await page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle0' });
    const ids = await page.$$eval('.nav__link', (as) => as.map((a) => a.getAttribute('href').slice(1)));
    for (const id of ids) {
      await page.click(`.nav__link[href="#${id}"]`);
      await sleep(250);
      const top = await page.$eval(`#${id}`, (el) => el.getBoundingClientRect().top);
      assert(Math.abs(top - 80) < 90, `#${id} not scrolled into view (top=${top})`);
      // AC-08: the altitude indicator names the current camp (summit on #plans)
      const camp = await page.$eval('.altimeter__camp', (e) => e.textContent);
      const key = await page.$eval(`#${id}`, (e) => e.getAttribute('data-camp'));
      assert(camp === dict.ru[key], `altimeter shows "${camp}" on #${id}, expected "${dict.ru[key]}"`);
    }
    const summit = await page.evaluate(() => ({ camp: document.querySelector('.altimeter__camp').textContent, alt: document.querySelector('.altimeter__alt').textContent }));
    await page.click('.nav__link[href="#plans"]');
    await sleep(250);
    const plans = await page.evaluate(() => ({ camp: document.querySelector('.altimeter__camp').textContent, alt: document.querySelector('.altimeter__alt').textContent }));
    assert(plans.camp === dict.ru['alt.plans'] && plans.alt.includes('4 075'), `summit label: ${JSON.stringify(plans)}`);
    for (const file of ['privacy.html', '404.html']) {
      await page.goto(`${BASE}/${file}`, { waitUntil: 'networkidle0' });
      const hrefs = await page.$$eval('.nav__link', (as) => as.map((a) => a.getAttribute('href')));
      assert(hrefs.every((h) => /index\.html#\w+/.test(h)), `${file}: nav links do not point to index.html#…`);
      await page.click('.brand');
      await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
      assert(page.url().includes('index.html'), `${file}: logo does not lead home`);
    }
    await page.close();
    return `${ids.length} sections reached, altimeter label correct for each (summit: ${plans.camp} ${plans.alt}); privacy/404 nav + logo lead to index`;
  });

  /* TC-02 Language switching on every page */
  await test('TC-02', 'Language switch KK/RU/EN on index, privacy and 404: all texts, title, meta, alt, aria-label', async () => {
    const page = await newPage(browser);
    let checked = 0;
    for (const file of PAGES) {
      await page.goto(`${BASE}/${file}`, { waitUntil: 'networkidle0' });
      for (const lang of ['en', 'kk', 'ru']) {
        await page.click(`[data-lang-button="${lang}"]`);
        await sleep(50);
        const state = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          pressed: [...document.querySelectorAll('[data-lang-button]')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.langButton),
          title: document.title
        }));
        assert(state.lang === lang, `${file}: <html lang> is ${state.lang}, expected ${lang}`);
        assert(state.pressed.length === 1 && state.pressed[0] === lang, `${file}: aria-pressed wrong (${state.pressed})`);
        const bad = await translationMismatches(page, lang);
        assert(!bad.length, `${file} ${lang}: ${bad.length} untranslated: ${bad.slice(0, 5).join(', ')}`);
        checked += 1;
      }
    }
    await page.close();
    return `${checked} page×language combinations, every data-i18n* element equals its dictionary value`;
  });

  /* TC-03 Language detection and persistence */
  await test('TC-03', 'Language detection: browser kk-KZ → kk; choice remembered after reload; ?lang= overrides', async () => {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    await page.evaluateOnNewDocument(() => Object.defineProperty(navigator, 'languages', { get: () => ['kk-KZ', 'kk'] }));
    await page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle0' });
    assert(await page.evaluate(() => document.documentElement.lang) === 'kk', 'kk browser locale not detected');
    await page.click('[data-lang-button="en"]');
    await page.goto(`${BASE}/privacy.html`, { waitUntil: 'networkidle0' });
    assert(await page.evaluate(() => document.documentElement.lang) === 'en', 'choice not remembered on another page');
    await page.goto(`${BASE}/index.html?lang=ru`, { waitUntil: 'networkidle0' });
    assert(await page.evaluate(() => document.documentElement.lang) === 'ru', '?lang=ru ignored');
    const stored = await page.evaluate(() => Object.keys(localStorage).map((k) => `${k}=${localStorage.getItem(k)}`));
    await context.close();
    return `localStorage contains only: ${stored.join(', ')}`;
  });

  /* TC-04 Responsive layout */
  await test('TC-04', 'Responsive 360/768/1280/1920: no horizontal scroll, body text ≥ 16 px, language selector visible', async () => {
    const page = await newPage(browser, { reduce: true });
    let combos = 0;
    for (const width of [360, 768, 1280, 1920]) {
      await page.setViewport({ width, height: 800 });
      for (const file of PAGES) {
        for (const lang of ['kk', 'en']) {
          await page.goto(`${BASE}/${file}?lang=${lang}`, { waitUntil: 'networkidle0' });
          const m = await page.evaluate(() => {
            // body paragraphs must be >= 16 px; labels/meta (kicker, date, status) are allowed 14 px
            const sizes = [...document.querySelectorAll('.prose p:not(.page__meta), .card p:not(.card__label):not(.card__note):not(.card__status), .story__body p:not(.story__kicker)')]
              .map((p) => parseFloat(getComputedStyle(p).fontSize));
            const lang = document.querySelector('.lang').getBoundingClientRect();
            return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
              minFont: sizes.length ? Math.min(...sizes) : 99,
              minLabel: Math.min(99, ...[...document.querySelectorAll('main p, main li, main span, main label, footer p')].filter((e) => e.offsetParent && e.textContent.trim()).map((e) => parseFloat(getComputedStyle(e).fontSize))), langVisible: lang.width > 0 && lang.right <= innerWidth && lang.top >= 0 };
          });
          assert(m.sw <= m.cw, `${file} ${lang} @${width}: horizontal overflow ${m.sw} > ${m.cw}`);
          assert(m.minFont >= 16, `${file} ${lang} @${width}: body text ${m.minFont}px`);
          assert(m.minLabel >= 14, `${file} ${lang} @${width}: label text ${m.minLabel}px`);
          assert(m.langVisible, `${file} @${width}: language selector not visible`);
          combos++;
        }
      }
    }
    await page.close();
    return `${combos} combinations (4 widths × 3 pages × 2 languages)`;
  });

  /* TC-05 Mobile menu */
  await test('TC-05', 'Mobile burger menu (360 px): aria-expanded, link closes menu, Esc closes and returns focus', async () => {
    const page = await newPage(browser, { width: 360, height: 740, reduce: true });
    await page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle0' });
    const navVisible = () => page.$eval('#site-nav', (n) => getComputedStyle(n).display !== 'none');
    assert(!(await navVisible()), 'menu open before click');
    await page.click('.nav-toggle');
    assert(await page.$eval('.nav-toggle', (b) => b.getAttribute('aria-expanded')) === 'true', 'aria-expanded not true');
    assert(await navVisible(), 'menu not shown');
    await page.click('.nav__link[href="#plans"]');
    await sleep(200);
    assert(!(await navVisible()), 'menu not closed after link');
    await page.click('.nav-toggle');
    await page.keyboard.press('Escape');
    const s = await page.evaluate(() => ({ exp: document.querySelector('.nav-toggle').getAttribute('aria-expanded'), focus: document.activeElement.className }));
    assert(s.exp === 'false' && s.focus.includes('nav-toggle'), `Esc: ${JSON.stringify(s)}`);
    // RV-09: keyboard focus leaving the header closes the menu
    await page.click('.nav-toggle');
    await page.focus('#cf-name');
    assert(await page.$eval('.nav-toggle', (b) => b.getAttribute('aria-expanded')) === 'false', 'menu stays open after focus left the header');
    // RV-09: in the header, Tab order (DOM order) = visual order (left → right)
    const xs = await page.$$eval('.site-header a, .site-header button', (els) => els.filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && e.closest('nav') === null).map((e) => Math.round(e.getBoundingClientRect().left)));
    assert(xs.every((x, i) => i === 0 || x >= xs[i - 1]), `header focus order differs from visual order: x = ${xs}`);
    await page.close();
    return `focus-out closes the menu; header controls in visual order (x = ${xs.join(', ')})`;
  });

  /* TC-06 Links and assets */
  await test('TC-06', 'Links: anchors exist, internal files 200, external links new tab + noopener, no failed asset requests', async () => {
    const page = await newPage(browser);
    const failed = [];
    page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/missing-page')) failed.push(`${r.status()} ${r.url()}`); });
    const internal = new Set();
    let anchors = 0;
    let external = 0;
    for (const file of PAGES) {
      await page.goto(`${BASE}/${file}`, { waitUntil: 'networkidle0' });
      const links = await page.$$eval('a[href]', (as) => as.map((a) => ({ href: a.getAttribute('href'), target: a.target, rel: a.rel })));
      for (const l of links) {
        if (l.href.startsWith('#')) {
          anchors++;
          assert(await page.$(l.href) || l.href === '#', `${file}: missing anchor ${l.href}`);
        } else if (/^https?:/.test(l.href)) {
          external++;
          assert(l.target === '_blank' && /noopener/.test(l.rel) && /noreferrer/.test(l.rel), `${file}: ${l.href} without target/rel`);
        } else if (!l.href.startsWith('mailto:')) {
          internal.add(l.href.split('#')[0].replace(/^\//, ''));
        }
      }
    }
    for (const f of internal) assert((await get(`${BASE}/${f}`)).status === 200, `internal link ${f} not 200`);
    // Full scroll so that lazy images are requested too
    await page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
    await page.waitForNetworkIdle();
    assert(!failed.length, `failed requests: ${failed.join('; ')}`);
    await page.close();
    return `${anchors} anchors, ${internal.size} internal files, ${external} external links checked; 0 failed requests`;
  });

  /* TC-07 Contact form */
  await test('TC-07', 'Form validation in KK/RU/EN: errors, aria-invalid, focus, re-translation; valid input opens mailto', async () => {
    const page = await newPage(browser, { reduce: true });
    for (const lang of LANGS) {
      await page.goto(`${BASE}/index.html?lang=${lang}`, { waitUntil: 'networkidle0' });
      await page.click('#contact-form button[type=submit]');
      // The status is cleared and re-written on the next frame (RV-08) → wait for it, same expected text
      await page.waitForFunction(() => document.querySelector('.form__status').textContent !== '', { timeout: 2000 }).catch(() => {});
      const s = await page.evaluate(() => ({
        errors: ['name', 'email', 'message'].map((n) => document.getElementById(`cf-${n}-error`).textContent),
        invalid: [...document.querySelectorAll('[aria-invalid="true"]')].length,
        focus: document.activeElement.id,
        status: document.querySelector('.form__status').textContent
      }));
      const d = dict[lang];
      assert(s.errors[0] === d['form.error.nameRequired'] && s.errors[1] === d['form.error.emailRequired'] &&
        s.errors[2] === d['form.error.messageShort'], `${lang}: wrong messages ${JSON.stringify(s.errors)}`);
      assert(s.invalid === 3 && s.focus === 'cf-name' && s.status === d['form.status.invalid'], `${lang}: ${JSON.stringify(s)}`);
    }
    // re-translation of visible errors (still on EN page) → switch to KK
    await page.click('[data-lang-button="kk"]');
    assert(await page.$eval('#cf-email-error', (e) => e.textContent) === dict.kk['form.error.emailRequired'], 'errors not re-translated');
    await page.type('#cf-name', 'Test');
    await page.type('#cf-email', 'bad@');
    await page.type('#cf-message', 'Hello, this is a test.');
    await page.click('#contact-form button[type=submit]');
    assert(await page.$eval('#cf-email-error', (e) => e.textContent) === dict.kk['form.error.emailInvalid'], 'invalid email accepted');
    await page.$eval('#cf-email', (e) => { e.value = ''; });
    await page.type('#cf-email', 'test@example.com');
    // RV-08: once every field is valid, the old "correct the fields" status disappears
    assert(await page.$eval('.form__status', (e) => e.textContent) === '', 'stale error status after all fields became valid');
    await page.click('#contact-form button[type=submit]');
    await page.waitForFunction(() => document.querySelector('.form__status').textContent !== '', { timeout: 2000 }).catch(() => {});
    const status = await page.$eval('.form__status', (e) => e.textContent);
    assert(status === dict.kk['form.status.opening'], `valid form: status "${status}"`);
    const recipient = await page.$eval('#contact-form', (f) => f.dataset.recipient);
    await page.close();
    return `3 languages; mailto recipient ${recipient}`;
  });

  /* TC-08 Accessibility basics */
  await test('TC-08', 'Accessibility: skip link first + visible, focus outline, one h1 and no skipped heading levels, alt, button names', async () => {
    const notes = [];
    for (const width of [360, 1280]) {
    const page = await newPage(browser, { width, height: 800, reduce: true });
    for (const file of PAGES) {
      await page.goto(`${BASE}/${file}`, { waitUntil: 'networkidle0' });
      await page.keyboard.press('Tab');
      const skip = await page.evaluate(() => {
        const el = document.activeElement;
        const r = el.getBoundingClientRect();
        return { cls: el.className, visible: r.top >= 0 && r.height > 0, outline: getComputedStyle(el).outlineStyle };
      });
      assert(skip.cls === 'skip-link' && skip.visible, `${file}: first Tab is not a visible skip link`);
      await page.keyboard.press('Enter');
      assert(await page.evaluate(() => document.activeElement.id) === 'main', `${file}: skip link does not move focus to main`);
      await page.keyboard.press('Tab');
      assert(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle) !== 'none', `${file}: no focus outline`);
      const a = await page.evaluate(() => {
        const hs = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter((h) => !h.closest('dialog'));
        let skipLevel = null;
        hs.reduce((prev, h) => { const lvl = +h.tagName[1]; if (lvl > prev + 1 && !skipLevel) skipLevel = `${h.tagName} after h${prev}: ${h.textContent.slice(0, 30)}`; return lvl; }, 0);
        return {
          h1: document.querySelectorAll('h1').length, skipLevel,
          noAlt: [...document.querySelectorAll('img')].filter((i) => !i.getAttribute('alt')).length,
          imgs: document.querySelectorAll('img').length,
          unnamedButtons: [...document.querySelectorAll('button')].filter((b) => !(b.getAttribute('aria-label') || b.textContent.trim() || b.querySelector('img[alt]:not([alt=""])'))).length,
          landmarks: ['header', 'nav', 'main', 'footer'].filter((t) => !document.querySelector(t)),
          // accessible name of every focusable link/button; WCAG 2.5.3: aria-label must contain the visible text
          nameProblems: [...document.querySelectorAll('a[href], button')].filter((e) => e.getClientRects().length).map((e) => {
            const visible = e.innerText.trim();
            const label = e.getAttribute('aria-label');
            const imgAlt = [...e.querySelectorAll('img')].map((i) => i.alt).join(' ').trim();
            const name = label || visible || imgAlt;
            if (!name) return `no name: ${e.outerHTML.slice(0, 60)}`;
            if (label && visible && !label.toLowerCase().includes(visible.toLowerCase())) return `label-in-name: "${visible}" vs "${label}"`;
            return null;
          }).filter(Boolean)
        };
      });
      assert(a.h1 === 1, `${file}: ${a.h1} h1 elements`);
      assert(!a.skipLevel, `${file}: heading level skipped — ${a.skipLevel}`);
      assert(!a.noAlt, `${file}: ${a.noAlt} images without alt`);
      assert(!a.unnamedButtons, `${file}: ${a.unnamedButtons} buttons without accessible name`);
      assert(!a.landmarks.length, `${file}: missing landmarks ${a.landmarks}`);
      assert(!a.nameProblems.length, `${file} @${width}: ${a.nameProblems.slice(0, 3).join('; ')}`);
      if (width === 1280) notes.push(`${file}: ${a.imgs} img with alt`);
    }
    await page.close();
    }
    return `${notes.join('; ')}; link/button names checked at 360 and 1280 px`;
  });

  /* TC-09 Keyboard-only operation incl. lightbox */
  await test('TC-09', 'Keyboard: language buttons, lightbox (Enter, arrows, Tab trap, Esc returns focus)', async () => {
    const page = await newPage(browser, { reduce: true });
    await page.goto(`${BASE}/index.html?lang=ru`, { waitUntil: 'networkidle0' });
    await page.focus('[data-lang-button="en"]');
    await page.keyboard.press('Enter');
    assert(await page.evaluate(() => document.documentElement.lang) === 'en', 'language button not keyboard-operable');
    await page.focus('.gallery--stars .gallery__open');
    await page.keyboard.press('Enter');
    const alt1 = await page.$eval('.lightbox__img', (i) => i.alt);
    await page.keyboard.press('ArrowRight');
    const alt2 = await page.$eval('.lightbox__img', (i) => i.alt);
    for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
    const inside = await page.evaluate(() => Boolean(document.activeElement.closest('dialog')));
    await page.keyboard.press('Escape');
    const s = await page.evaluate(() => ({ open: document.querySelector('.lightbox').open, focus: document.activeElement.className }));
    assert(alt1 && alt2 && alt1 !== alt2, 'arrow navigation does not change photo');
    assert(inside, 'focus left the dialog');
    assert(!s.open && s.focus.includes('gallery__open'), `Esc: ${JSON.stringify(s)}`);
    await page.close();
    return `EN alt shown: "${alt1.slice(0, 40)}…"`;
  });

  /* TC-10 Reduced motion */
  await test('TC-10', 'prefers-reduced-motion: no reveal hiding, no parallax, no animations', async () => {
    const page = await newPage(browser, { reduce: true });
    await page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => window.scrollTo(0, 400));
    await sleep(200);
    const s = await page.evaluate(() => ({
      hidden: [...document.querySelectorAll('.reveal')].filter((e) => getComputedStyle(e).opacity !== '1').length,
      parallax: [...document.querySelectorAll('[data-depth]')].map((l) => l.style.transform).filter((t) => t && !/\(0(px)?, 0(px)?, 0(px)?\)/.test(t)).length,
      animated: [...document.querySelectorAll('.hero__fog, .star--twinkle')].filter((e) => getComputedStyle(e).animationName !== 'none').length
    }));
    assert(!s.hidden && !s.parallax && !s.animated, JSON.stringify(s));
    await page.close();
  });

  /* TC-11 Error handling */
  await test('TC-11', 'Errors: missing URL → 404 page (status 404) with nav + languages; JS off → RU content + notice; missing dictionary → RU fallback', async () => {
    const res = await get(`${BASE}/missing-page/deep`);
    assert(res.status === 404, `status ${res.status}`);
    const page = await newPage(browser);
    await page.goto(`${BASE}/missing-page/deep?lang=en`, { waitUntil: 'networkidle0' });
    const nf = await page.evaluate(() => ({ h1: document.querySelector('h1').textContent, lang: !!document.querySelector('.lang'), css: getComputedStyle(document.body).backgroundColor }));
    assert(nf.h1 === dict.en['notfound.title'] && nf.lang && nf.css !== 'rgba(0, 0, 0, 0)', `404 page: ${JSON.stringify(nf)}`);
    await page.close();

    const noJs = await newPage(browser);
    await noJs.setJavaScriptEnabled(false);
    await noJs.goto(`${BASE}/index.html`, { waitUntil: 'networkidle0' });
    const t = await noJs.evaluate(() => ({
      text: document.body.innerText, notice: !!document.querySelector('.noscript'),
      navShown: getComputedStyle(document.getElementById('site-nav')).display !== 'none',
      // RV-01: without JS the form must not be usable (it would send the data as a GET query)
      formShown: getComputedStyle(document.getElementById('contact-form')).display !== 'none',
      mailLink: getComputedStyle(document.querySelector('.form-nojs')).display !== 'none' && !!document.querySelector('.form-nojs a[href^="mailto:"]'),
      // RV-10: photos are plain links to the image
      photoLinks: [...document.querySelectorAll('.gallery__open')].every((a) => /\.jpg$/.test(a.getAttribute('href')))
    }));
    assert(t.text.includes(dict.ru['edu.kbtu.title']) && t.text.includes(dict.ru['story.title']) && t.notice && t.navShown, 'no-JS content incomplete');
    assert(!t.formShown && t.mailLink, `no-JS form: shown=${t.formShown}, mail link=${t.mailLink}`);
    assert(t.photoLinks, 'no-JS photo thumbnails are not links to the image');
    await noJs.close();

    // RV-03: if main.js fails to load, nothing may stay hidden
    const noMain = await newPage(browser);
    await noMain.setCacheEnabled(false);
    await noMain.setRequestInterception(true);
    noMain.on('request', (r) => (/\/js\/main\.js/.test(r.url()) ? r.abort() : r.continue()));
    await noMain.goto(`${BASE}/index.html`, { waitUntil: 'networkidle0' });
    const hidden = await noMain.evaluate(() => [...document.querySelectorAll('.reveal')].filter((e) => getComputedStyle(e).opacity !== '1').length);
    const formOk = await noMain.evaluate(() => getComputedStyle(document.getElementById('contact-form')).display === 'none' && !!document.querySelector('.form-nojs a'));
    await noMain.close();
    assert(hidden === 0, `main.js blocked: ${hidden} blocks invisible`);
    assert(formOk, 'main.js blocked: form shown although it cannot work');

    const broken = await newPage(browser);
    const warnings = [];
    broken.on('console', (m) => { if (m.type() === 'warn' || m.type() === 'warning') warnings.push(m.text()); });
    await broken.setRequestInterception(true);
    // URLs carry ?v=<hash> since the cache-versioning change, so match the path, not the end of the URL
    broken.on('request', (r) => (/\/js\/i18n\/kk\.js(\?|$)/.test(r.url()) ? r.abort() : r.continue()));
    await broken.goto(`${BASE}/index.html?lang=ru`, { waitUntil: 'networkidle0' });
    await broken.click('[data-lang-button="kk"]');
    const lang = await broken.evaluate(() => document.documentElement.lang);
    await broken.close();
    assert(lang === 'ru' && warnings.some((w) => /not loaded/.test(w)), `fallback: lang=${lang}, warnings=${warnings.length}`);
    return '404 status + styled page; no-JS readable, form replaced by e-mail link, photos are links; main.js blocked → all content visible; kk.js blocked → stays RU with warning';
  });

  /* TC-12 Security headers, CSP, dev files */
  await test('TC-12', 'Security: headers from .htaccess, no CSP violations or JS errors, dev files and raw photos forbidden', async () => {
    const h = (await get(`${BASE}/index.html`)).headers;
    for (const name of ['content-security-policy', 'x-content-type-options', 'referrer-policy', 'x-frame-options', 'permissions-policy']) {
      assert(h[name], `missing header ${name}`);
    }
    assert(!/unsafe-inline|unsafe-eval/.test(h['content-security-policy']), 'CSP allows unsafe-*');
    // serve-prod.js applies only the rules found in .htaccess (RV-04): folders → 404, file names → 403
    const devPaths = ['content/profile.md', 'content/photos.json', 'package.json', '.htaccess', 'assets/img/raw/mountains/IMG_5564.JPG',
      'scripts/test-site.js', 'docs/05-tests.md', 'partials/header.html', 'node_modules/sharp/package.json'];
    for (const f of devPaths) {
      const status = (await get(`${BASE}/${f}`)).status;
      assert(status === 403 || status === 404, `${f} is served (status ${status})`);
    }
    const inline = PAGES.map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8'))
      .join('').match(/<script(?![^>]*\ssrc=)[^>]*>|\son[a-z]+="|\sstyle="/g) || [];
    assert(!inline.length, `inline script/handler/style found: ${inline.slice(0, 3)}`);
    return `CSP without unsafe-*, 5 headers, ${devPaths.length} development paths not served (rules read from .htaccess), no inline scripts/handlers/styles`;
  });

  /* TC-13 Performance budget */
  await test('TC-13', 'Performance: images ≤ 200 KB with width/height and lazy loading, JS ≤ 30 KB, page weight', async () => {
    const page = await newPage(browser);
    let bytes = 0;
    page.on('response', async (r) => { try { bytes += (await r.buffer()).length; } catch (e) { /* redirects */ } });
    await page.goto(`${BASE}/index.html`, { waitUntil: 'networkidle0' });
    const imgs = await page.$$eval('img', (is) => is.map((i) => ({ src: i.getAttribute('src'), w: i.getAttribute('width'), h: i.getAttribute('height'), lazy: i.loading })));
    await page.close();
    const big = imgs.map((i) => ({ ...i, size: fs.statSync(path.join(ROOT, i.src)).size })).filter((i) => i.size > 200 * 1024);
    assert(!big.length, `images over 200 KB: ${big.map((i) => i.src)}`);
    assert(imgs.every((i) => i.w && i.h && i.lazy === 'lazy'), 'image without width/height or lazy');
    // NFR-06 (amended after RV-06): engine ≤ 30 KB uncompressed; all JS ≤ 32 KB compressed (Brotli, as served by InfinityFree)
    const engine = ['js/i18n.js', 'js/main.js'];
    const all = [...engine, 'js/i18n/ru.js', 'js/i18n/kk.js', 'js/i18n/en.js'];
    const raw = (files) => files.reduce((s, f) => s + fs.statSync(path.join(ROOT, f)).size, 0);
    const br = all.reduce((s, f) => s + zlib.brotliCompressSync(fs.readFileSync(path.join(ROOT, f))).length, 0);
    assert(raw(engine) <= 30 * 1024, `engine JS ${raw(engine)} bytes > 30 KB`);
    assert(br <= 32 * 1024, `all JS Brotli ${br} bytes > 32 KB`);
    return `${imgs.length} images ok; engine JS ${(raw(engine) / 1024).toFixed(1)} KB; all JS ${(raw(all) / 1024).toFixed(1)} KB raw / ${(br / 1024).toFixed(1)} KB Brotli; initial load ${(bytes / 1024).toFixed(0)} KB incl. fonts`;
  });

  /* TC-14 Encoding / Kazakh letters */
  await test('TC-14', 'UTF-8 and Kazakh letters: charset header + meta; Ә Ғ Қ Ң Ө Ұ Ү Һ І rendered from dictionary', async () => {
    const h = (await get(`${BASE}/index.html`)).headers;
    assert(/utf-8/i.test(h['content-type']), `content-type ${h['content-type']}`);
    const page = await newPage(browser);
    await page.goto(`${BASE}/index.html?lang=kk`, { waitUntil: 'networkidle0' });
    const text = await page.evaluate(() => document.body.innerText);
    // each Kazakh-specific letter must appear in either case (Һ is not used by the content)
    const letters = [...'ӘҒҚҢӨҰҮІ'].filter((ch) => !text.includes(ch) && !text.includes(ch.toLowerCase()));
    // Real glyph coverage of the web fonts actually used by the CSS. document.fonts.check() only
    // looks at unicode-range and wrongly returned true for Manrope/Unbounded (DEF-09), so we
    // compare the width of each letter in "<font>, Courier New" with pure Courier New:
    // equal width ⇒ the glyph came from the fallback ⇒ missing in the web font.
    const missing = await page.evaluate(async () => {
      const css = getComputedStyle(document.documentElement);
      const families = ['--font-display', '--font-body'].map((v) => css.getPropertyValue(v).split(',')[0].trim().replace(/['"]/g, ''));
      const chars = [...'ӘәҒғҚқҢңӨөҰұҮүҺһІі'];
      const ctx = document.createElement('canvas').getContext('2d');
      const result = [];
      for (const family of families) {
        for (const weight of [400, 700]) {
          await Promise.all(chars.map((ch) => document.fonts.load(`${weight} 40px "${family}"`, ch)));
          for (const ch of chars) {
            ctx.font = `${weight} 40px "${family}", "Courier New"`;
            const withFont = ctx.measureText(ch.repeat(5)).width;
            ctx.font = `${weight} 40px "Courier New"`;
            if (Math.abs(withFont - ctx.measureText(ch.repeat(5)).width) < 0.01) result.push(`${family} ${weight} ${ch}`);
          }
        }
      }
      return { families, result };
    });
    await page.close();
    assert(!letters.length, `letters not found in KK page text: ${letters.join('')}`);
    assert(!missing.result.length, `glyphs missing in web fonts (fallback font used): ${missing.result.slice(0, 8).join(', ')}`);
    return `all Kazakh letters present in KK text (Һһ not used by the content); ${missing.families.join(' + ')}: all 18 Kazakh glyphs in 400 and 700`;
  });

  await browser.close();
  server.kill();

  /* TC-15 collected problems */
  results.push({ id: 'TC-15', name: 'No CSP violations and no uncaught JS errors during all tests', ok: !problems.length,
    details: problems.length ? [...new Set(problems)].slice(0, 5).join(' | ') : '0 problems' });
  const r15 = results[results.length - 1];
  console.log(`${r15.ok ? 'PASS' : 'FAIL'}  TC-15  ${r15.name}  — ${r15.details}`);

  const passed = results.filter((r) => r.ok).length;
  const summary = `\n${passed}/${results.length} passed — ${version} — ${new Date().toISOString()}`;
  console.log(summary);
  fs.mkdirSync(path.join(ROOT, 'docs', 'evidence'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs', 'evidence', `e2e-${browserName}.txt`),
    `${results.map((r) => `${r.ok ? 'PASS' : 'FAIL'}  ${r.id}  ${r.name}${r.details ? `  — ${r.details}` : ''}`).join('\n')}${summary}\n`);
  process.exit(passed === results.length ? 0 : 1);
})().catch((err) => { console.error(err); process.exit(1); });
