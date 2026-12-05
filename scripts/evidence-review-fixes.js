'use strict';
/* Evidence for the code-review fixes (docs/07-code-review.md). Works on a temporary copy of
   the project, so the repository is never modified. Mutation checks: a deliberately broken
   input must make the protection fail loudly.
   Usage: node scripts/evidence-review-fixes.js → docs/evidence/review-fixes-evidence.txt */

const { execFileSync, spawn } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const out = [];
const log = (s = '') => { out.push(s); console.log(s); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alatau-review-'));
for (const item of ['index.html', 'privacy.html', '404.html', '.htaccess', 'css', 'js', 'partials', 'scripts', 'assets/img', 'assets/icons']) {
  fs.cpSync(path.join(ROOT, item), path.join(tmp, item), { recursive: true });
}
const build = () => {
  try { execFileSync(process.execPath, [path.join(tmp, 'scripts/build-html.js'), '--check'], { stdio: 'pipe' }); return 'build OK'; } catch (e) { return `build FAILED: ${e.stderr.toString().split('\n').find((l) => /Error:/.test(l)) || e.message}`; }
};
const mutate = (file, from, to) => {
  const p = path.join(tmp, file);
  const original = fs.readFileSync(p, 'utf8');
  if (!original.includes(from)) throw new Error(`mutation anchor not found in ${file}: ${from}`);
  fs.writeFileSync(p, original.replace(from, to));
  return () => fs.writeFileSync(p, original);
};

(async () => {
  log('=== RV-14: build-html.js fails loudly instead of silently ===');
  log(`baseline copy: ${build()}`);
  let undo = mutate('privacy.html', '<!-- shared-footer:start -->', '<!-- shared-fotter:start -->');
  log(`misspelled marker in privacy.html → ${build()}`); undo();
  undo = mutate('index.html', '<span data-i18n="form.nojs">', '<span data-i18n="form.nojs"><b>x</b>');
  log(`data-i18n element with a child element → ${build()}`); undo();
  undo = mutate('partials/footer.html', '{{root}}privacy.html', '{{rooot}}privacy.html');
  log(`unknown placeholder {{rooot}} in footer partial → ${build()}`); undo();
  log(`restored copy: ${build()}`);

  log('\n=== RV-04: the local test server enforces exactly the .htaccess rules ===');
  fs.mkdirSync(path.join(tmp, 'assets/img/raw/mountains'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'assets/img/raw/mountains/test.jpg'), 'fake original photo');
  const status = (port, rel) => new Promise((res) => http.get(`http://localhost:${port}/${rel}`, (r) => { r.resume(); res(r.statusCode); }).on('error', () => res(0)));
  const serve = async (port) => {
    const child = spawn(process.execPath, [path.join(tmp, 'scripts/serve-prod.js'), String(port)]);
    await new Promise((r) => child.stdout.once('data', r));
    const result = { raw: await status(port, 'assets/img/raw/mountains/test.jpg'), scripts: await status(port, 'scripts/test-site.js') };
    child.kill();
    return result;
  };
  log(`with RedirectMatch in .htaccess    → raw photo ${JSON.stringify(await serve(8095))}`);
  undo = mutate('.htaccess', 'RedirectMatch 404 ^/', '# RedirectMatch 404 ^/');
  log(`RedirectMatch commented out (mutant) → ${JSON.stringify(await serve(8096))}  ← served with 200 = the test would now fail`); undo();

  log('\n=== RV-11(a): "$" patterns in a name no longer corrupt the e-mail subject ===');
  const template = 'Message from the website, from {name}';
  const name = 'A$`B $& $1';
  log(`old: replace('{name}', name)       → "${template.replace('{name}', name)}"`);
  log(`new: replace('{name}', () => name) → "${template.replace('{name}', () => name)}"`);

  log('\n=== RV-13: check-i18n extracts the keys used by main.js ===');
  undo = mutate('js/main.js', "'form.error.emailInvalid'", "'form.error.emailInvalidX'");
  fs.mkdirSync(path.join(tmp, 'js/i18n'), { recursive: true });
  try { execFileSync(process.execPath, [path.join(tmp, 'scripts/check-i18n.js')], { stdio: 'pipe' }); log('mutant main.js with an unknown key → check PASSED (bad)'); } catch (e) {
    log(`mutant main.js with an unknown key → check FAILED (correct): ${e.stdout.toString().split('\n').find((l) => /ERROR/.test(l))}`);
  }
  undo();

  fs.rmSync(tmp, { recursive: true, force: true });
  fs.writeFileSync(path.join(ROOT, 'docs/evidence/review-fixes-evidence.txt'), `${out.join('\n')}\n`);
})().catch((e) => { console.error(e); process.exit(1); });
