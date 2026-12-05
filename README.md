# Alatau — personal website of Galymzhomart Bekmuratov

**Live:** https://galymzhomart.freedev.app · Kazakh / Russian / English · Software Engineering TSIS #01, KBTU (2026)

A static, three-language personal website told as an **ascent into the Trans-Ili Alatau**: every section is a camp on the author's
real route, and the altitude only grows — Almaty ≈ 850 m → Medeu → Big Almaty Lake → Big Almaty Peak → Pik Turist ≈ 3 965 m (personal
record) → Karniznyi ≈ 4 075 m, the "next summit" — then back down to base camp for the contacts.
Built with Claude Code (vibe coding) through a documented engineering process: requirements → design/UML → code → tests →
agentic review → deployment.

## Features

- Pure HTML + CSS + vanilla JS — no framework, no build step on the server, no third-party JavaScript.
- Kazakh / Russian / English on every page (`?lang=kk|ru|en`, remembered in `localStorage`); full Russian content without JavaScript.
- Responsive 360 → 1920 px, WCAG 2.1 AA target (skip link, keyboard menu and lightbox, live form messages, reduced motion).
- Contact form with localized validation that opens the visitor's mail app (`mailto:`), stores nothing.
- 15 own photos: resized, WebP + JPEG ≤ 200 KB, all EXIF/GPS removed.
- Security headers + CSP without `unsafe-*`, HTTPS + HSTS, development files denied (`.htaccess`).

## Run locally (Windows / macOS / Linux, Node ≥ 20)

```bash
npm install                 # dev tools only (sharp, puppeteer-core, html-validate, marked)
npm run serve               # → http://localhost:8000  (npx http-server)
# or the production-like server with the .htaccess headers, 404 and deny rules:
node scripts/serve-prod.js 8080
```

Opening `index.html` directly from the disk (`file://`) also works (the 404 page needs a server).

## Project structure

```
index.html privacy.html 404.html .htaccess   ← the website (generated parts between <!-- name:start/end --> markers)
css/style.css                                 ← design tokens, layout, components, motion (mobile-first)
js/i18n.js  js/main.js                        ← language engine; UI behaviour (menu, altimeter, reveal, form, lightbox)
js/i18n/{kk,ru,en}.js                         ← dictionaries = all texts (230 keys each)
assets/img/<group>/                           ← processed photos (+ manifest.json, dev only); assets/icons/favicon.svg
partials/                                     ← header, footer, noscript, icon sprite (injected by the build script)
content/profile.md, content/photos.md|json    ← source of truth for facts and photos (raw originals are git-ignored)
scripts/                                      ← build, checks, tests, release (Node)
docs/                                         ← requirements, backlog, privacy, design, tests, review, deploy guide, AI log
diagrams/*.mmd (+ rendered/)                  ← Mermaid UML: use case, sequence (language switch), component
submission/                                   ← 01_Report.html (→ PDF), 04_Demo.txt; 03_AI_Evidence.pdf is prepared by the owner
```

## Commands

| Command | Purpose |
|---|---|
| `npm run build` | Inject partials, hero SVG, galleries, Russian default text and `?v=` hashes into the 3 pages |
| `npm run check:build` | Fail if the pages are out of date |
| `npm run check:i18n` | Same keys in kk/ru/en, no empty/TODO values, every key used in HTML and `main.js` exists |
| `npm run check:contrast` | WCAG AA contrast of 27 real colour pairs |
| `npm run validate` | `html-validate` on the 3 pages |
| `npm test` / `npm run test:edge` | E2E suite TC-01…TC-15 in Chrome / Edge (starts `serve-prod.js` itself) |
| `npm run check:live` | Checks of the deployed HTTPS site in a real Chrome |
| `npm run photos` | Process `assets/img/raw/` per `content/photos.json` (needs the private `content/photos.local.json`) |
| `npm run release` | Build `release/site-release.zip` (allow-listed site files only) |
| `npm run report` | Build `submission/01_Report.html` from the docs |
| `npm run diagrams` | Render `diagrams/*.mmd` to SVG |

Edit texts only in `js/i18n/*.js` (all three languages), then `npm run build`. Never edit the generated parts of the HTML by hand.

## Deploy (InfinityFree)

`npm run release` → upload `release/site-release.zip` to `htdocs` in the InfinityFree File Manager → *Extract* → delete the zip →
check `https://galymzhomart.freedev.app` → `npm run check:live`. HTTPS uses InfinityFree's system-wide `*.freedev.app` certificate.
Step-by-step guide with troubleshooting: [`docs/deploy-infinityfree.md`](docs/deploy-infinityfree.md).

## Documentation

[Requirements](docs/01-requirements.md) · [Backlog](docs/02-backlog.md) · [Privacy & ethics](docs/03-privacy-ethics.md) ·
[Design](docs/04-design.md) · [Design concept](docs/08-design-concept.md) · [Tests & traceability](docs/05-tests.md) ·
[User test](docs/06-user-test.md) · [Code review](docs/07-code-review.md) · [Content inventory](docs/content-inventory.md) ·
[Translation review](docs/translation-review.md) · [AI log](docs/ai-log.md) · [AI exchanges (developer log)](docs/ai-evidence.md) · [Initial prompt](docs/00-initial-prompt.md) ·
Agent instructions: [AGENTS.md](AGENTS.md)

## License

Code: MIT. Texts about the author and all photos: © 2026 Galymzhomart Bekmuratov, all rights reserved. Fonts: SIL OFL 1.1.
Details in [LICENSE](LICENSE).
