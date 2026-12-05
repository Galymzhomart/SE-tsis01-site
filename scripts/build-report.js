'use strict';
/* Builds the submission documents from the project docs (single source of truth):
   submission/01_Report.html      — requirements, backlog, ethics, design (+ concept, rendered UML),
                                    traceability, tests, user test, code review, launch evidence, reflection
   submission/03_AI_Evidence.html — 7 meaningful exchanges + full AI log
   Both are self-contained (diagrams and evidence images embedded as data URIs) and have a print
   stylesheet: open in Chrome → Ctrl+P → "Save as PDF" (A4, margins default, background graphics on).
   Usage: node scripts/build-report.js */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const dataUri = (p, type) => `data:${type};base64,${fs.readFileSync(path.join(ROOT, p)).toString('base64')}`;
const git = (cmd) => { try { return execSync(`git ${cmd}`, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { return ''; } };

// Markdown → HTML, every heading demoted by `shift` levels so each doc fits under its report chapter.
function md(file, shift = 1) {
  let text = read(file);
  return marked.parse(text).replace(/<(\/?)h([1-6])([^>]*)>/g, (m, close, level, rest) => `<${close}h${Math.min(6, Number(level) + shift)}${rest}>`);
}

const v1 = git('rev-list -n 1 v1.0'); // not "v1.0^{commit}": ^ is an escape character in Windows cmd
const head = git('rev-parse HEAD');
const commitNote = v1 ? `<code>${v1}</code> (tag <code>v1.0</code>)` : `TODO(user): tag v1.0 — current HEAD <code>${head}</code>`;
const today = '05.12.2026';

const CSS = `
:root { --ink: #0E1A2B; --muted: #4a5a6e; --line: #d5dde6; --accent: #155A75; --warm: #c45f24; }
* { box-sizing: border-box; }
body { margin: 0; font: 11pt/1.5 "Segoe UI", system-ui, -apple-system, Arial, sans-serif; color: var(--ink); background: #fff; }
main { max-width: 190mm; margin: 0 auto; padding: 12mm 10mm; }
h1, h2, h3, h4, h5 { line-height: 1.25; color: var(--ink); }
h2.chapter { font-size: 18pt; border-bottom: 3px solid var(--accent); padding-bottom: 4px; margin-top: 0; }
h2 { font-size: 15pt; } h3 { font-size: 13pt; margin-top: 1.4em; } h4 { font-size: 11.5pt; } h5 { font-size: 11pt; }
a { color: var(--accent); }
code { font: 9.5pt Consolas, monospace; background: #f2f5f8; padding: 0 3px; border-radius: 3px; }
pre { background: #f2f5f8; padding: 3px; overflow-x: auto; font-size: 5.8pt; line-height: 1.25; white-space: pre; }
pre.wrap { white-space: pre-wrap; font-size: 8.5pt; }
table { width: 100%; border-collapse: collapse; margin: 8px 0 14px; font-size: 8.5pt; }
th, td { border: 1px solid var(--line); padding: 4px 6px; vertical-align: top; text-align: left; overflow-wrap: anywhere; }
th { background: #eef3f7; }
blockquote { margin: 8px 0; padding: 6px 12px; border-left: 4px solid var(--warm); background: #fff7f1; font-size: 10pt; }
figure { margin: 10px 0 18px; text-align: center; }
figure img { max-width: 100%; border: 1px solid var(--line); }
figcaption { font-size: 9pt; color: var(--muted); margin-top: 4px; }
.shot { border: 2px dashed #b7c3cf; padding: 10px; border-radius: 6px; }
.shot img { min-height: 40px; }
.cover { min-height: 250mm; display: flex; flex-direction: column; justify-content: center; }
.cover h1 { font-size: 26pt; margin: 0 0 6mm; }
.cover .sub { font-size: 14pt; color: var(--muted); }
.cover table { font-size: 10.5pt; margin-top: 12mm; }
.toc li { margin: 2px 0; }
.chapter-wrap { page-break-before: always; }
.note { font-size: 9.5pt; color: var(--muted); }
.reflection p { font-size: 11pt; text-align: justify; }
@media print {
  @page { size: A4; margin: 14mm 12mm; }
  main { padding: 0; max-width: none; }
  a { color: var(--ink); text-decoration: none; }
  tr, figure, blockquote, pre { page-break-inside: avoid; }
  h2, h3, h4 { page-break-after: avoid; }
}`;

const page = (title, body) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${CSS}</style>
</head>
<body><main>
${body}
</main></body>
</html>
`;

// Screenshot slots: the owner's own screenshots in screenshots/ (git-ignored, relative path from submission/).
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const shot = (file, caption) => `<figure class="shot"><img src="../screenshots/${file}" alt="Screenshot: ${attr(caption)} (file screenshots/${file})"><figcaption>${caption} — <code>screenshots/${file}</code></figcaption></figure>`;
const evidence = (file, caption) => `<figure><img src="${dataUri(`docs/evidence/${file}`, 'image/png')}" alt="${caption}"><figcaption>${caption} — <code>docs/evidence/${file}</code></figcaption></figure>`;
const diagram = (name, caption) => `<figure><img src="${dataUri(`diagrams/rendered/${name}.svg`, 'image/svg+xml')}" alt="${caption}"><figcaption>${caption} — editable source <code>diagrams/${name}.mmd</code></figcaption></figure>`;

const chapter = (id, title, html) => `<section class="chapter-wrap" id="${id}"><h2 class="chapter">${title}</h2>\n${html}\n</section>`;

/* ---------- 01_Report ---------- */
const liveCheck = read('docs/evidence/live-check.txt').trim().split('\n');
const chapters = [
  ['overview', '1. Overview', `
<p>A static three-language (Kazakh, Russian, English) personal website, built with the AI coding agent <strong>Claude Code
(model Claude Opus 5.5)</strong> through a documented process: requirements → design and UML → implementation → testing →
agentic code review → deployment on InfinityFree with HTTPS.</p>
<table>
<tr><th>Public URL</th><td><a href="https://galymzhomart.freedev.app">https://galymzhomart.freedev.app</a> — no login required</td></tr>
<tr><th>Repository</th><td><a href="https://github.com/Galymzhomart/SE-tsis01-site">https://github.com/Galymzhomart/SE-tsis01-site</a> (README, AGENTS.md, LICENSE, diagrams, docs)</td></tr>
<tr><th>Final release</th><td>${commitNote}</td></tr>
<tr><th>Launch</th><td>05.12.2026 20:45 (first deployment); updated after DEF-16 and after the code review; production check 27/27 at 22:36</td></tr>
<tr><th>Vibe-coding platform</th><td>Claude Code (CLI agent) · Claude Opus 5.5; profile interview in a separate Claude chat</td></tr>
<tr><th>Stack</th><td>HTML + CSS + vanilla JavaScript, no framework; Node scripts for build, photos, tests, release</td></tr>
<tr><th>Exact initial prompt</th><td><code>docs/00-initial-prompt.md</code>; first usable output: tag <code>v0.1-first-output</code></td></tr>
</table>
<p class="note">Every chapter below is generated from the repository documents (<code>scripts/build-report.js</code>), so the report and the repository cannot disagree.</p>`],
  ['requirements', '2. Requirements baseline', md('docs/01-requirements.md', 1)],
  ['backlog', '3. Backlog and iterations', md('docs/02-backlog.md', 1)],
  ['ethics', '4. Content, privacy and ethics', md('docs/03-privacy-ethics.md', 1) + md('docs/content-inventory.md', 2) + md('docs/translation-review.md', 2)],
  ['concept', '5. Design concept', md('docs/08-design-concept.md', 1) + evidence('live-desktop-kk.png', 'Live site, Kazakh, desktop 1280 px') + evidence('live-mobile-kk.png', 'Live site, Kazakh, mobile 360 px')],
  ['design', '6. Software design and UML', md('docs/04-design.md', 1) +
    '<h3>UML diagrams (rendered from the editable Mermaid sources)</h3>' +
    diagram('use-case', 'Use-case diagram') + diagram('sequence-language-switch', 'Sequence diagram: language detection and switching') +
    diagram('component', 'Component diagram')],
  ['tests', '7. Testing, traceability, security', md('docs/05-tests.md', 1) + evidence('kazakh-glyphs.png', 'Kazakh glyphs in Geologica (headings) and Onest (body)')],
  ['usertest', '8. User test with another person', md('docs/06-user-test.md', 1) + shot('user-test-email.png', 'E-mail received from the tester via the live contact form (21:12), sender name and address hidden')],
  ['review', '9. Agentic code review', md('docs/07-code-review.md', 1)],
  ['launch', '10. Launch evidence', `
<table>
<tr><th>Public HTTPS URL</th><td>https://galymzhomart.freedev.app</td></tr>
<tr><th>Final commit</th><td>${commitNote}</td></tr>
<tr><th>Launch date</th><td>05.12.2026 20:45 (Asia/Almaty); re-uploads after DEF-16 and after the code review (verified 21:30 and 22:36)</td></tr>
<tr><th>Hosting</th><td>InfinityFree free plan, subdomain galymzhomart.freedev.app, system-wide *.freedev.app certificate (ZeroSSL, valid to 02.02.2027)</td></tr>
<tr><th>Hosting limitations</th><td>JavaScript anti-bot check on the first visit (<code>?i=1</code>, cookie <code>__test</code>); File Manager "Invalid response from server" when extracting over existing files; no server-side code</td></tr>
</table>
<h3>Automated check of the live site (scripts/check-live.js)</h3>
<pre class="wrap">${liveCheck.map((l) => l.replace(/&/g, '&amp;').replace(/</g, '&lt;')).join('\n')}</pre>
<h3>Screenshots</h3>
${shot('launch-https-padlock.png', 'Live site over HTTPS — "Connection is secure" in Chrome')}
${shot('launch-kk-desktop.png', 'Live site in Kazakh on desktop')}
${shot('launch-ru-en.png', 'Live site in Russian and English')}
${shot('launch-404.png', 'Custom 404 page on the live site')}
${shot('launch-headers.png', 'DevTools → Network → Response headers (CSP, HSTS …)')}
${shot('launch-iphone.png', 'iPhone 17 Pro, Safari — live site')}
${shot('launch-android.png', 'Vivo X300 Pro, Chrome — live site')}
${shot('infinityfree-file-manager.png', 'InfinityFree File Manager — htdocs after upload')}
<p class="note">Screenshot files are stored by the owner in <code>screenshots/</code> (git-ignored). A frame with only a caption means the file has not been added yet.</p>`],
  ['reflection', '11. Reflection', `<div class="reflection">${md('docs/reflection.md', 2)}</div>`]
];

const toc = `<ol class="toc">${chapters.map(([id, title]) => `<li><a href="#${id}">${title.replace(/^\d+\.\s*/, '')}</a></li>`).join('')}</ol>`;
const cover = `<section class="cover">
<p class="sub">Kazakh-British Technical University · School of Information Technology and Engineering</p>
<h1>Software Engineering — TSIS #01 — Bekmuratov Galymzhomart</h1>
<p class="sub">Vibe-Coded Personal Website "Alatau" · Report (01_Report)</p>
<table>
<tr><th>Student</th><td>Galymzhomart Bekmuratov, Information Systems, 3rd year</td></tr>
<tr><th>Website</th><td>https://galymzhomart.freedev.app</td></tr>
<tr><th>Repository</th><td>https://github.com/Galymzhomart/SE-tsis01-site</td></tr>
<tr><th>Release</th><td>${commitNote}</td></tr>
<tr><th>AI platform</th><td>Claude Code · Claude Opus 5.5</td></tr>
<tr><th>Date</th><td>${today}</td></tr>
</table>
<h2>Contents</h2>${toc}
</section>`;
fs.writeFileSync(path.join(ROOT, 'submission', '01_Report.html'),
  page('Software Engineering — TSIS #01 — Bekmuratov Galymzhomart — Report', cover + chapters.map(([id, t, h]) => chapter(id, t, h)).join('\n')));

/* ---------- 03_AI_Evidence ---------- */
const aiCover = `<section class="cover">
<h1>Software Engineering — TSIS #01 — Bekmuratov Galymzhomart</h1>
<p class="sub">AI Evidence (03_AI_Evidence) — exact prompts, responses and evaluation</p>
<table>
<tr><th>Platform</th><td>Claude Code (CLI agent) · model Claude Opus 5.5 (<code>claude-opus-5-5</code>); independent sub-agent for the code review; separate Claude chat for the profile interview</td></tr>
<tr><th>Exchanges</th><td>7 meaningful exchanges: planning, implementation (×2), testing, debugging, review, refactoring — plus the full log of 12 exchanges</td></tr>
<tr><th>Date</th><td>${today}</td></tr>
</table></section>`;
fs.writeFileSync(path.join(ROOT, 'submission', '03_AI_Evidence.html'),
  page('Software Engineering — TSIS #01 — Bekmuratov Galymzhomart — AI Evidence', aiCover +
    chapter('exchanges', 'Meaningful exchanges', md('docs/ai-evidence.md', 1)) +
    chapter('log', 'Appendix — complete AI usage log', md('docs/ai-log.md', 1)) +
    chapter('prompt', 'Appendix — exact initial prompt', `<pre class="wrap">${read('docs/00-initial-prompt.md').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>`)));

const size = (f) => (fs.statSync(path.join(ROOT, 'submission', f)).size / 1024).toFixed(0);
console.log(`submission/01_Report.html (${size('01_Report.html')} KB), submission/03_AI_Evidence.html (${size('03_AI_Evidence.html')} KB) — release: ${v1 ? 'v1.0' : 'HEAD (no v1.0 tag yet)'}`);
