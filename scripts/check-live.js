'use strict';
/* Deployed-site checks (docs/05-tests.md TC-18 … TC-20 and live re-run of key E2E checks).
   Uses a real Chrome because InfinityFree serves a JavaScript anti-bot check first (curl gets nothing).
   Usage: node scripts/check-live.js [https://galymzhomart.freedev.app]
   Output: console + docs/evidence/live-check.txt */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..');
const SITE = (process.argv[2] || 'https://galymzhomart.freedev.app').replace(/\/$/, '');
const HOST = new URL(SITE).host;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const dict = {};
for (const lang of ['kk', 'ru', 'en']) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js', 'i18n', `${lang}.js`), 'utf8'), sandbox);
  dict[lang] = sandbox.window.I18N[lang];
}

const lines = [];
let failures = 0;
const report = (ok, id, text) => { if (!ok) failures++; const l = `${ok ? 'PASS' : 'FAIL'}  ${id}  ${text}`; lines.push(l); console.log(l); };

// Navigate and get past the hosting's anti-bot page (it sets a cookie and reloads with ?i=1).
async function open(page, url) {
  let response = await page.goto(url, { waitUntil: 'networkidle0', timeout: 45000 });
  for (let i = 0; i < 3 && !(await page.$('.site-header')); i++) {
    response = (await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 30000 }).catch(() => null)) || response;
  }
  return response;
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  const problems = [];
  // URLs this script requests on purpose (missing page, denied dev files) — their 404/403 are expected.
  const INTENDED = /\/nope|profile\.md|05-tests\.md|package\.json|\.htaccess|\/raw\/|\/scripts\/|\/partials\//;
  page.on('console', (m) => {
    const source = (m.location() && m.location().url) || '';
    if (INTENDED.test(source) || INTENDED.test(page.url())) return;
    if (m.type() === 'error' || /Content.Security.Policy/i.test(m.text())) problems.push(`${m.text().slice(0, 120)} [${source}]`);
  });
  page.on('pageerror', (e) => problems.push(`JS: ${e.message}`));

  // TC-18 HTTPS + redirect + certificate
  const httpResponse = await open(page, `http://${HOST}/`);
  const finalUrl = page.url();
  const main = await open(page, `${SITE}/index.html`);
  const sec = main.securityDetails();
  report(finalUrl.startsWith('https://'), 'TC-18a', `http://${HOST}/ → ${finalUrl}`);
  report(Boolean(sec), 'TC-18b', sec ? `TLS ${sec.protocol()}, certificate "${sec.subjectName()}", issuer ${sec.issuer()}, valid until ${new Date(sec.validTo() * 1000).toISOString().slice(0, 10)}` : 'no TLS details');

  // TC-20 headers of the real document response
  const h = main.headers();
  const want = ['content-security-policy', 'strict-transport-security', 'x-frame-options', 'x-content-type-options', 'referrer-policy', 'permissions-policy'];
  const missing = want.filter((n) => !h[n]);
  report(!missing.length, 'TC-20a', missing.length ? `missing headers: ${missing.join(', ')}` : `headers present: ${want.join(', ')}`);
  report(/utf-8/i.test(h['content-type'] || ''), 'TC-19a', `content-type: ${h['content-type']}`);

  // 404
  const nf = await open(page, `${SITE}/nope/deeper?lang=en`);
  const nfTitle = await page.$eval('h1', (e) => e.textContent).catch(() => '');
  const styled = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  report(nf.status() === 404 && nfTitle === dict.en['notfound.title'] && styled !== 'rgba(0, 0, 0, 0)', 'TC-20b',
    `/nope/deeper → status ${nf.status()}, h1 "${nfTitle}", styled ${styled !== 'rgba(0, 0, 0, 0)'}`);

  // Development files must not be reachable
  for (const f of ['content/profile.md', 'docs/05-tests.md', 'package.json', '.htaccess', 'assets/img/raw/', 'scripts/test-site.js', 'partials/header.html']) {
    // Pass = the file content is not served: 403/404, or the hosting proxy drops the request
    // (InfinityFree answers dot-files like /.htaccess with an empty response). Fail = 200.
    let status; let error = '';
    try { status = (await page.goto(`${SITE}/${f}`, { waitUntil: 'domcontentloaded' })).status(); } catch (e) { error = e.message.split(' at ')[0]; }
    report(error ? /ERR_EMPTY_RESPONSE|ERR_CONNECTION/.test(error) : status === 403 || status === 404, 'TC-20c',
      `/${f} → ${error ? `no response (${error}) — blocked by the hosting proxy` : status}`);
  }

  // Languages on all pages: every translated element equals the dictionary
  for (const file of ['index.html', 'privacy.html', 'nope']) {
    await open(page, `${SITE}/${file}`);
    for (const lang of ['kk', 'en', 'ru']) {
      await page.click(`[data-lang-button="${lang}"]`);
      const bad = await page.evaluate((d) => [...document.querySelectorAll('[data-i18n]')]
        .filter((el) => el.textContent !== d[el.getAttribute('data-i18n')]).map((el) => el.getAttribute('data-i18n')), dict[lang]);
      const htmlLang = await page.evaluate(() => document.documentElement.lang);
      report(!bad.length && htmlLang === lang, 'TC-19b', `${file} ${lang}: ${bad.length ? `untranslated ${bad.slice(0, 4)}` : 'all texts match the dictionary'}, <html lang="${htmlLang}">`);
    }
  }

  // Photos: every image loads (forced eager), sizes are real
  await open(page, `${SITE}/index.html?lang=kk`);
  await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
  await page.waitForNetworkIdle({ timeout: 60000 }).catch(() => {});
  const imgs = await page.$$eval('img', (is) => is.map((i) => ({ src: i.currentSrc.split('/').pop(), ok: i.complete && i.naturalWidth > 0 })));
  const broken = imgs.filter((i) => !i.ok);
  report(!broken.length, 'TC-06L', `${imgs.length - broken.length}/${imgs.length} photos loaded (WebP where supported)${broken.length ? ` — broken: ${broken.map((b) => b.src)}` : ''}`);

  // NFR-06 (amended after RV-06): JavaScript actually transferred (compressed body + headers) ≤ 32 KB
  const jsPage = await browser.newPage();
  const cdp = await jsPage.target().createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  const jsIds = {};
  const encoded = {};
  cdp.on('Network.responseReceived', (e) => {
    if (/\/js\/.+\.js(\?|$)/.test(e.response.url)) jsIds[e.requestId] = { url: e.response.url.split('/').slice(3).join('/'), enc: e.response.headers['content-encoding'] || e.response.headers['Content-Encoding'] || 'none' };
  });
  cdp.on('Network.loadingFinished', (e) => { encoded[e.requestId] = e.encodedDataLength; });
  await open(jsPage, `${SITE}/index.html`);
  await new Promise((r) => setTimeout(r, 1000));
  const jsFiles = Object.entries(jsIds).map(([id, f]) => ({ ...f, bytes: encoded[id] || 0 }));
  const jsTotal = jsFiles.reduce((s, f) => s + f.bytes, 0);
  report(jsTotal > 0 && jsTotal <= 32 * 1024, 'TC-13L', `JS transferred: ${(jsTotal / 1024).toFixed(1)} KB in ${jsFiles.length} files (${[...new Set(jsFiles.map((f) => f.enc))].join(', ')}) — ${jsFiles.map((f) => `${f.url.split('?')[0].split('/').pop()} ${(f.bytes / 1024).toFixed(1)}`).join(', ')}`);
  await jsPage.close();

  // Review fixes on production: footer links (RV-05), versioned assets, no-JS form (RV-01)
  const footer = await page.$$eval('.site-footer a[href]', (as) => as.map((a) => a.getAttribute('href')));
  const versioned = await page.$$eval('script[src], link[rel=stylesheet][href^="css"], link[rel=stylesheet][href^="/css"]', (els) => els.every((e) => /\?v=[0-9a-f]{8}$/.test(e.getAttribute('src') || e.getAttribute('href'))));
  report(footer.some((h) => h.startsWith('mailto:')) && footer.some((h) => /github\.com/.test(h)) && footer.some((h) => /linkedin\.com/.test(h)) && versioned,
    'TC-RV', `footer links: ${footer.filter((h) => !h.startsWith('#')).length} (mailto, GitHub, LinkedIn); CSS/JS versioned with ?v=: ${versioned}`);

  // Kazakh glyphs in the deployed fonts
  const glyphs = await page.evaluate(async () => {
    const css = getComputedStyle(document.documentElement);
    const fams = ['--font-display', '--font-body'].map((v) => css.getPropertyValue(v).split(',')[0].trim().replace(/['"]/g, ''));
    const chars = [...'ӘәҒғҚқҢңӨөҰұҮүҺһІі'];
    const ctx = document.createElement('canvas').getContext('2d');
    const miss = [];
    for (const f of fams) {
      await Promise.all(chars.map((c) => document.fonts.load(`700 40px "${f}"`, c)));
      for (const c of chars) {
        ctx.font = `700 40px "${f}", "Courier New"`; const a = ctx.measureText(c.repeat(5)).width;
        ctx.font = '700 40px "Courier New"'; if (Math.abs(a - ctx.measureText(c.repeat(5)).width) < 0.01) miss.push(`${f} ${c}`);
      }
    }
    return { fams, miss, name: document.querySelector('.hero__title').textContent };
  });
  report(!glyphs.miss.length, 'TC-19c', `"${glyphs.name}" — ${glyphs.fams.join(' + ')}: ${glyphs.miss.length ? `missing ${glyphs.miss}` : 'all 18 Kazakh glyphs'}`);

  // Mobile layout on the live site
  await page.setViewport({ width: 360, height: 740 });
  await open(page, `${SITE}/index.html?lang=kk`);
  const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  report(m.sw <= m.cw, 'TC-04L', `360 px: scrollWidth ${m.sw} ≤ clientWidth ${m.cw}`);
  await page.screenshot({ path: path.join(ROOT, 'docs', 'evidence', 'live-mobile-kk.png') });
  await page.setViewport({ width: 1280, height: 800 });
  await open(page, `${SITE}/index.html?lang=kk`);
  await page.screenshot({ path: path.join(ROOT, 'docs', 'evidence', 'live-desktop-kk.png') });

  const own = problems.filter((p) => !/aes\.js|slowAES|infinityfree/i.test(p));
  report(!own.length, 'TC-15L', own.length ? `console: ${[...new Set(own)].slice(0, 4).join(' | ')}` : 'no CSP violations or JS errors from the site');

  await browser.close();
  const summary = `\n${lines.length - failures}/${lines.length} passed — ${SITE} — ${new Date().toISOString()} — ${await (async () => CHROME.split('/').pop())()}`;
  console.log(summary);
  fs.writeFileSync(path.join(ROOT, 'docs', 'evidence', 'live-check.txt'), `${lines.join('\n')}${summary}\n`);
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
