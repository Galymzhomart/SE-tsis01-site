# 07 — Agentic Code Review

Checkpoint #04 (Quality review) · Task T7 · Date: 05.12.2026

## 1. How the review was done

| Step | What happened |
|---|---|
| Reviewer | An **independent sub-agent** (Claude Code general-purpose agent, model Claude Opus 5.5) that had **not written the code** and did not see the development conversation. |
| Input given | Repository path; `docs/01-requirements.md` (FR/NFR/AC), `docs/04-design.md`, `docs/03-privacy-ethics.md`, `docs/05-tests.md`; list of deployed files; review criteria: requirements, security, accessibility (WCAG 2.1 AA), maintainability, correctness edge cases. Instruction: verify every finding in the code, quote it, no speculation, do not repeat documented trade-offs. |
| Constraints | **Read-only**: no edits, no state-changing git commands, no scripts that write files. Allowed: reading, grep, `check-i18n`, `check-contrast`, `build-html --check`, `html-validate`, `git log`. |
| Output | 15 findings RV-01…RV-15 (6 Medium, 9 Low, 0 Critical/High) + 3 additional notes + a list of things checked and found OK. Full report: §5. |
| Verification by the developer | Key findings re-checked before deciding: RV-01 (no-JS submit → `index.html?name=Test&email=a%40b.kz&message=secret+text`), RV-02 (live site sets cookie `__test`), RV-03 (`main.js` blocked → `.reveal` blocks `opacity: 0`; a first attempt wrongly showed 0 hidden because `main.js` came from the cache — repeated with interception logging), RV-04 (`.htaccess` `FilesMatch` matches only file names), RV-05 (0 links in the footer partial), RV-06 (`wc -c` → 80 346 bytes), RV-11a (a name containing `$` and a backtick corrupted the e-mail subject in a node check), RV-15 (an unresolved consent placeholder in `photos.md`). |
| Decisions | By the owner (Galymzhomart Bekmuratov), 05.12.2026. Nothing was applied before the decisions. |

## 2. Decisions

Summary: **13 accepted** (RV-01–05, RV-08–10, RV-11a, RV-12–14 + notes), **2 corrected** (RV-06, RV-15), **2 rejected** (RV-07, RV-11b/c).

| ID | Sev. | Finding (short) | Decision | Reason (owner) | Change | Evidence |
|---|---|---|---|---|---|---|
| RV-01 | Medium | Without JS the form submits as GET → name, e-mail, message in the URL, server logs, history; contradicts FR-09 and the privacy page | **Accept** | Confirmed defect: the privacy promise "nothing is sent or stored" was false without JavaScript | Form hidden until `main.js` marks `form-ready`; a no-JS note with a `mailto:` link is shown instead | TC-11 (no-JS: form hidden, mail link shown); screenshot of the no-JS contact block |
| RV-02 | Medium | Privacy page says "no cookies", but the hosting anti-bot check sets one | **Accept** | Confirmed: cookie `__test` on the live site — same class of false claim as DEF-16 | `privacy.collect.text` / `privacy.third.text` (KK/RU/EN): the site sets no cookies of its own; the hosting sets the technical cookie `__test` | Live cookie check; check-i18n; KK text → review item K-28 |
| RV-03 | Medium | `.js` class set by `i18n.js`, reveal done by `main.js` → a failing/missing `main.js` hides the whole page | **Accept** | Confirmed: with `main.js` blocked the content stays at opacity 0 | Global `.js` class removed; each feature sets its own class after setup (`menu-ready`, `reveal-ready`, `form-ready`); every `init` in try/catch; `addListener` fallback for old Safari | TC-11 (`main.js` blocked → 0 hidden blocks, form replaced by mail link) |
| RV-04 | Medium | `.htaccess` does not deny development folders (raw photos with GPS!); the test server had its own stricter rules → TC-12 gave false confidence | **Accept** | Confirmed: `FilesMatch` checks only file names | `.htaccess`: `RedirectMatch 404` for `assets/img/raw`, `scripts`, `content`, `docs`, `partials`, `diagrams`, `submission`, `release`, `node_modules`, `screenshots`; `FilesMatch` + `txt|pdf|zip`. `serve-prod.js` now has **no own rules** — it parses `.htaccess` | TC-12 (9 dev paths not served); mutation: with `RedirectMatch` commented out the raw photo is served with 200 → test would fail (`docs/evidence/review-fixes-evidence.txt`) |
| RV-05 | Medium | FR-10 (Must): professional links missing in the footer | **Accept** | Confirmed: 0 links in the footer partial | Footer: e-mail, GitHub, LinkedIn (new tab, `noopener noreferrer`, hidden "opens in a new tab") on every page | TC-06 (9 external links checked), screenshots 1280/360 |
| RV-06 | Medium | NFR-06 "JS ≤ 30 KB" reported as met, but 80 KB shipped; the test measured only the engine | **Correct** | Owner: do not rewrite the requirement to fit the code — measure what is really transferred compressed and restate NFR-06 honestly: engine ≤ 30 KB, all JS ≤ N KB compressed with the real N and a rationale (dictionaries = content of 3 languages) | Measured: engine 15.5 KB raw; all JS 83.0 KB raw / 27.1 KB gzip / 22.9 KB Brotli; live transfer (Brotli + headers) 29.3 KB. NFR-06 → "engine ≤ 30 KB uncompressed; all JS ≤ 32 KB transferred compressed"; change logged in `docs/01` §11 | TC-13 asserts both limits; live measurement in this document §3 |
| RV-07 | Low | Altimeter label hidden < 1440 px; at the page end it shows "Base camp" instead of the summit | **Reject** | Owner: intended. After the summit ("Plans") the visitor descends to base camp to get in touch ("Contact") — the climbing metaphor. On mobile the label is hidden on purpose: it would cover content; progress is visible from the bar | — | AC-08 still verified at the Plans section (TC-01: "Карнизный ≈ 4 075 м") |
| RV-08 | Low | Field errors not live; status not re-announced; stale after correction (AC-09, WCAG 4.1.3) | **Accept** | Confirmed in code; contradicted the design doc (`aria-live` planned) | Status cleared and re-written on the next frame (re-announced); cleared when all fields are valid; `aria-live="polite"` on field errors | TC-07 (status re-appears, no stale status after correction) |
| RV-09 | Low | Mobile Tab order ≠ visual order (CSS `order`); menu stays open when focus leaves | **Accept** | Confirmed (WCAG 2.4.3) | Header DOM order = visual order (logo → languages → menu button → menu), all CSS `order` removed; menu closes on `focusout` outside the header | TC-05 (x positions in Tab order: 16, 157, 201, 245, 300; focus-out closes the menu) |
| RV-10 | Low | Gallery buttons do nothing without JS/`<dialog>`; photo change not announced | **Accept** | Confirmed (WCAG 2.1.1/4.1.2/4.1.3) | Thumbnails are `<a href="…jpg">` (open the photo without JS); JS opens the lightbox; `aria-live` caption "alt — n / N" | TC-11 (no-JS links), TC-09 (lightbox by keyboard) |
| RV-11a | Low | `replace('{name}', name)` interprets `$` patterns in the e-mail subject | **Accept** | Confirmed with node | `.replace('{name}', () => name)` | Evidence: old "…from AMessage from the website, from B…", new "…from A$\`B $& $1" |
| RV-11b | Low | Language lost between pages when `localStorage` is blocked | **Reject** | Owner: rare case — the language is kept in `?lang=` in the URL | — | — |
| RV-11c | Low | Very long `mailto:` may be truncated by some mail clients | **Reject** | Owner: rare case — the message is limited to 2000 characters | — | — |
| RV-12 | Low | `<noscript>` mixes 3 languages without `lang`; "address on the right" wrong on mobile | **Accept** | Confirmed (WCAG 3.1.2, 1.3.3) | `partials/noscript.html` with `<span lang="kk/ru/en">`; text now refers to the "Professional links" block | html-validate 0; check-i18n |
| RV-13 | Low | `check-i18n` never validated the JS key list; dead empty-gallery keys and CSS | **Accept** | Confirmed | Keys extracted from `main.js` source and validated; `gallery.*.empty` keys, `.gallery__empty/.gallery__slots/.portrait--empty` CSS and the empty-state build code removed (230 keys × 3) | Mutation: unknown key in `main.js` → check fails |
| RV-14 | Low | `build-html.js` silently skips missing markers, non-leaf `data-i18n`, unknown `{{var}}` | **Accept** | Confirmed | Each page declares its markers; missing marker, non-leaf element or unknown placeholder → build error | Mutations: all three now fail the build (evidence file) |
| RV-15 | Low | Public `photos.md/json` expose original file names with trip dates/times; inconsistent consent record | **Correct** | Owner: originals are not in the repo, so remove their dated names from the public files (unnecessary information about when and where I was); update the brother's consent to "received 05.12.2026" | Raw names moved to git-ignored `content/photos.local.json` (read by `process-photos.js`); removed from `photos.md`, `photos.json`, content inventory and tests; consent line updated. Earlier commits in the public history still contain these names — owner's decision: **history is not rewritten** (low risk; a force-push would break every commit hash referenced in the test report, this review and the traceability) — recorded as a known limitation in `docs/03` and `04_Demo.txt` | `git grep -E "IMG_20[0-9]{6}_[0-9]{6}"` → 0 results in the current tree |
| Note | — | `interest-cohort` in Permissions-Policy is obsolete | **Accept** | — | Removed | TC-12 headers |
| Note | — | CSS/JS cached 1 day without versioning → mixed versions after deploy | **Accept** | — | `build-html.js` adds `?v=<content hash>`; CSS/JS cached 30 days, HTML not cached | Pages contain `style.css?v=…`, `main.js?v=…`; TC-11 adapted to versioned URLs |
| Note | — | README.md / AGENTS.md missing | **Accept (CP7)** | Planned for Checkpoint 7 | — | — |

The PDF minimum (≥ 3 accepted, ≥ 1 corrected, ≥ 1 rejected) is met: 13 / 2 / 2.

## 3. RV-06 — measured JavaScript size

| JS | Uncompressed | gzip −9 | Brotli | Live transfer (Brotli + HTTP headers) |
|---|---|---|---|---|
| Engine (`i18n.js` + `main.js`) | 15.5 KB | 5.5 KB | 4.6 KB | 6.3 KB (before fixes) |
| Dictionaries (kk + ru + en) | 65.5 KB | 21.6 KB | 18.3 KB | 23.0 KB (before fixes) |
| **All JS** | **81.0 KB** | **27.1 KB** | **22.9 KB** | **29.3 KB** (before fixes) → **30.2 KB after the fixes** (5 files, Brotli; `check-live.js` TC-13L, 05.12.2026 22:36) |

InfinityFree serves CSS/JS with `content-encoding: br` (checked in Chrome DevTools protocol on the live site, 05.12.2026).
Re-measured on production after the re-upload: **30.2 KB ≤ 32 KB** (ru 8.2, kk 8.3, en 6.7, i18n 2.3, main 4.7 KB). Headroom is small (≈ 1.8 KB): growing the dictionaries further would require splitting them per language (noted as next improvement).

## 4. Verification after applying the decisions

| Check | Result |
|---|---|
| `node scripts/test-site.js chrome` / `edge` | 15/15 and 15/15 (tests extended for RV-01, 03, 04, 06, 08, 09, 10) |
| `npx html-validate index.html privacy.html 404.html` | 0 problems (a footer-list `aria-label` added during the fix was flagged and removed) |
| `node scripts/check-i18n.js` | ✓ 230 keys × 3, keys used by `main.js` validated |
| `node scripts/check-contrast.js` | 27/27 |
| `node scripts/evidence-review-fixes.js` | RV-14: 3 mutations fail the build; RV-04: mutant `.htaccess` serves the raw photo (so the test would catch it); RV-11a; RV-13 mutation fails the check — `docs/evidence/review-fixes-evidence.txt` |
| Problems met while applying | (1) TC-11 blocked `kk.js` by `endsWith('/kk.js')`, which stopped matching after URLs got `?v=` — pattern fixed, behaviour unchanged. (2) TC-07 read the status before the re-announcement frame (Edge) — now waits up to 2 s for the same expected text. (3) Shell heredocs again stripped backslashes from regexes twice — edits redone with the editor; scripts checked for control characters. |
| Live site | Re-uploaded by the owner; `node scripts/check-live.js` on 05.12.2026 **22:36 → 27/27** (new checks: JS transfer 30.2 KB, footer links, `?v=` versioned assets, `/scripts/…` and `/partials/…` → 404) — `docs/evidence/live-check.txt` |
| Commit | `b6b4444` (code) + documentation commit |

## 5. Full reviewer report (verbatim summary of findings)

| ID | Severity | Category | Title (reviewer's wording) |
|---|---|---|---|
| RV-01 | Medium | Security/Req | No-JS form submit sends message/e-mail as GET query to the server |
| RV-02 | Medium | Req/Privacy | Privacy page says "no cookies", but the hosting's anti-bot check sets one |
| RV-03 | Medium | Correctness | `.js` class in i18n.js + reveal in main.js: any main.js failure hides all content |
| RV-04 | Medium | Security/Tests | .htaccess doesn't deny `raw/` and dev dirs; serve-prod is stricter, so TC-12 gives false confidence |
| RV-05 | Medium | Requirements | FR-10: footer has no professional links |
| RV-06 | Medium | Requirements | NFR-06 JS budget: 80 KB shipped vs 30 KB; test narrowed to "engine JS" |
| RV-07 | Low | Requirements | Altimeter label hidden < 1440 px; page end shows "Base camp", not the summit (AC-08) |
| RV-08 | Low | A11y | Field errors not live; status not re-announced and stays stale (AC-09) |
| RV-09 | Low | A11y | Mobile focus order ≠ visual order; menu doesn't close on focus-out |
| RV-10 | Low | A11y | Gallery buttons dead without JS/dialog; photo change not announced |
| RV-11 | Low | Correctness | i18n state edge cases; `replace('{name}')` `$` bug; mailto length (verify) |
| RV-12 | Low | A11y | noscript mixed languages without `lang`; "address on the right" wrong on mobile |
| RV-13 | Low | Maintainability | check-i18n never validates JS_KEYS; dead empty-gallery keys |
| RV-14 | Low | Maintainability | build-html silent no-ops (missing markers, non-leaf elements, `undefined` vars) |
| RV-15 | Low | Privacy | Public repo exposes raw photo timestamps; inconsistent consent record |

Reviewer's "checked and found OK": no `innerHTML` (all text via `textContent`/`setAttribute`), `?lang=` whitelisted, `encodeURIComponent` in mailto; CSP without `unsafe-*`, no inline code; external links with `noopener noreferrer`; 30 published image files without metadata and ≤ 200 KB; no secrets or PII patterns in the repo, commit author = public university address; lightbox focus handling; menu ARIA; skip link, one `h1`, no skipped headings, landmarks; reduced motion; `localStorage` in try/catch; 404 with root-absolute paths; dictionaries in sync; contrast.
The complete original report (problem, evidence, impact, suggestion for each finding) is preserved in the session transcript, the developer's log `docs/ai-evidence.md` (E6) and the submitted `03_AI_Evidence.pdf`.
