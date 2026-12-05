# 05 — Testing, Debugging, Security and Dependability

Checkpoint #04 (Quality review) · Task T6 · Date: 05.12.2026
Tested build: commit `b87056b` (local) · Live site: https://galymzhomart.freedev.app — deployed by the owner on **05.12.2026, 20:45**; live checks the same evening (`node scripts/check-live.js`, 23/23, `docs/evidence/live-check.txt`)

## 1. Test environment

| Item | Value |
|---|---|
| OS | Windows 11 Home 10.0.26300 |
| Browsers (automated) | Google Chrome 158.0.8127.108, Microsoft Edge 158.0.4370.45 (headless, via `puppeteer-core` 23.11.1) |
| Server (automated) | `scripts/serve-prod.js` — static server that applies the **same** `Header always set` lines, `ErrorDocument 404` and deny rules as `.htaccess` |
| Viewports | 360×740, 768×1024, 1280×800, 1920×1080 |
| Tools | `html-validate` 8.24.2, Lighthouse 12.2.1, Node 24 scripts (`check-i18n`, `check-contrast`, `build-html --check`, `test-site`, `evidence-test-defects`) |
| Manual / deployed | Live HTTPS site (`check-live.js`), iPhone 17 Pro (Safari) and Vivo X300 Pro (Chrome, Android) by the owner, Xiaomi Android by the tester (`docs/06-user-test.md`); Firefox not tested (known limitation) |

## 2. Automated checks (how to run)

| # | Command | What it checks | Result 05.12.2026 |
|---|---|---|---|
| A-1 | `node scripts/test-site.js chrome` / `edge` | E2E suite TC-01 … TC-15 (§3.1) | **15/15 pass** in Chrome and in Edge — `docs/evidence/e2e-chrome.txt`, `e2e-edge.txt` |
| A-2 | `npx html-validate index.html privacy.html 404.html` | HTML validity + `html-validate:recommended` rules | **0 problems** (after DEF-10) |
| A-3 | `node scripts/check-i18n.js` | Same keys in kk/ru/en, no empty/TODO values, every key used in HTML **and in `main.js`** exists (keys extracted from the source since RV-13) | **✓** 230 keys × 3 |
| A-4 | `node scripts/check-contrast.js` | WCAG AA for 27 real colour pairs (semi-transparent backgrounds blended) | **27/27 ≥ 4.5:1** (lowest 4.59 — tag on card) |
| A-5 | `node scripts/build-html.js --check` | HTML pages in sync with dictionaries and partials | **ok** ×3 |
| A-6 | Lighthouse (Chrome DevTools → Lighthouse, or `npx lighthouse <url> --preset=desktop`) | Performance, Accessibility, Best Practices, SEO | Mobile **95 / 100 / 100 / 100**, Desktop **96 / 100 / 100 / 100** (local server) — `docs/evidence/lighthouse-*.report.html` |
| A-7 | `node scripts/process-photos.js` | Photo size ≤ 200 KB, metadata removed and re-verified | 15 photos, **0 B metadata** |
| A-8 | `node scripts/build-release.js` | Allow-list release zip, forbidden paths check | 41 files, 0 forbidden |
| A-9 | `node scripts/check-live.js` | Deployed site in real Chrome (passes the hosting's JS anti-bot check): redirect, certificate, headers, 404, dev files, 3 languages × 3 pages, photos, Kazakh glyphs, mobile width, console | **27/27** on 05.12.2026 22:36 after the review re-upload (incl. JS transferred 30.2 KB, footer links, versioned assets) — `docs/evidence/live-check.txt`, `live-desktop-kk.png`, `live-mobile-kk.png` |

**Lighthouse in the browser (for the deployed site):** open the site in Chrome → F12 → *Lighthouse* tab → Mode *Navigation*, Device *Mobile* → Categories: all → *Analyze page load*. Repeat with *Desktop*. Save the report (⋮ → *Save as HTML*) into `screenshots/`. Note: Lighthouse simulates a slow phone, scores vary by ± 5 between runs (we saw Mobile Performance 89–98 for the same build).

## 3. Test cases

### 3.1 Executed automatically (Chrome + Edge)

| ID | Test | Steps | Expected | Actual (05.12.2026) | Status |
|---|---|---|---|---|---|
| TC-01 | Navigation | Click each of the 7 header links on index; open privacy/404 and use nav + logo | Each section scrolls under the header; altimeter shows the camp; nav on secondary pages leads to `index.html#…` | 7 sections reached; altimeter correct for every camp, summit "Карнизный ≈ 4 075 м"; privacy/404 links + logo lead home | ✅ Pass |
| TC-02 | Three-language switch on every page | On index, privacy, 404 press ENG, ҚАЗ, РУС | `<html lang>`, title, meta description, all texts, alt, aria-label, placeholder equal the dictionary; one button `aria-pressed=true` | 9 page × language combinations, every `data-i18n*` element equals its dictionary value | ✅ Pass |
| TC-03 | Language detection and persistence | Fresh profile with browser language kk-KZ; choose ENG; open privacy; open `?lang=ru` | kk detected; ENG remembered across pages; URL parameter wins | As expected; `localStorage` contains only `lang=en` | ✅ Pass |
| TC-04 | Responsive layout | 360 / 768 / 1280 / 1920 px × 3 pages × KK + EN | No horizontal scroll; body paragraphs ≥ 16 px; labels ≥ 14 px; language selector visible | 24 combinations OK (after DEF-12, DEF-T1) | ✅ Pass |
| TC-05 | Mobile menu | 360 px: tap ☰, choose "Plans", reopen, press Esc; reopen and move focus outside the header; compare header Tab order with x positions | `aria-expanded` toggles, menu closes after a link, Esc closes and returns focus to ☰, focus leaving the header closes the menu, Tab order = visual order | As expected (after RV-09) | ✅ Pass |
| TC-06 | Links and assets | Collect all links on 3 pages; load index with all lazy images | Anchors exist, internal files 200, external links `target=_blank` + `rel="noopener noreferrer"`, no failed requests | 16 anchors, 2 internal files, 3 external links, 0 failed requests | ✅ Pass |
| TC-07 | Contact form in 3 languages | Submit empty; switch language; type invalid e-mail; correct it; submit | Localized errors, `aria-invalid`, focus on first invalid field, errors re-translate, status re-announced and cleared when all fields are valid; valid data opens `mailto:` | As expected in KK/RU/EN (after RV-08) | ✅ Pass |
| TC-08 | Accessibility basics | On 3 pages at 360 and 1280 px: Tab, Enter; inspect DOM | First Tab = visible skip link → focus to `<main>`; visible focus outline; 1 `h1`, no skipped heading levels; all images have alt; every link/button has an accessible name containing its visible text | As expected (after DEF-13, DEF-14, DEF-T3) | ✅ Pass |
| TC-09 | Keyboard-only operation | Language button via Enter; open a photo with Enter, ArrowRight, 5×Tab, Esc | Language changes; lightbox opens, arrows change photo, focus stays in dialog, Esc closes and returns focus | As expected | ✅ Pass |
| TC-10 | Reduced motion | Emulate `prefers-reduced-motion: reduce`, scroll | No hidden reveal blocks, no parallax transform, no fog/star animation | As expected | ✅ Pass |
| TC-11 | Error handling | Open `/missing-page/deep`; disable JS; block `main.js`; block `kk.js` and press ҚАЗ | 404 status + styled page; without JS: Russian content, notice, nav, the form replaced by an e-mail link, photos are links to the image; `main.js` blocked: all content visible; missing dictionary → RU with warning | As expected (after RV-01, RV-03, RV-10) | ✅ Pass |
| TC-12 | Security headers and deny rules | Read response headers; request 9 development paths (incl. a raw photo, scripts, docs, partials, node_modules); scan HTML | Headers present, CSP without `unsafe-*`; development paths not served (403/404); no inline scripts/handlers/styles. Since RV-04 the test server reads **only** the `.htaccess` rules | As expected | ✅ Pass |
| TC-13 | Performance budget (NFR-06 as amended) | Load index, measure assets | Images ≤ 200 KB with width/height and `loading=lazy`; engine ≤ 30 KB raw; all JS ≤ 32 KB Brotli | 15 images OK; engine 15.5 KB; all JS 81 KB raw / 22.9 KB Brotli | ✅ Pass |
| TC-14 | UTF-8 and Kazakh letters | Check charset header; KK page text; real glyphs of both web fonts | UTF-8; letters Ә Ғ Қ Ң Ө Ұ Ү І present; all 18 Kazakh glyphs exist in the heading and body fonts (400 + 700) | Geologica + Onest: 18/18 (after DEF-09, DEF-T2, DEF-T4) | ✅ Pass |
| TC-15 | No CSP violations / JS errors | Collected during TC-01 … TC-14 | 0 | 0 | ✅ Pass |

### 3.2 Manual and deployed-site tests

| ID | Test | Steps | Expected | Actual | Status |
|---|---|---|---|---|---|
| TC-16 | Firefox compatibility | Open the live site in Firefox; switch 3 languages; menu at 360 px; form; lightbox | Same behaviour as Chrome/Edge | **Not executed** — Firefox not available; recorded as a known limitation in `submission/04_Demo.txt`. Mitigation: only standard APIs are used (`<dialog>`, IntersectionObserver, CSS custom properties), all supported by current Firefox | ⚠ Not run |
| TC-17 | Real mobile devices | Live URL on phones: text size, fonts, readability, menu, lightbox, tap feedback, form | Readable, no horizontal scroll, menu and lightbox work by touch | **iPhone 17 Pro, Safari (iOS)** — owner, 05.12.2026: text size, fonts, readability, lightbox open/close, tap highlight of interactive elements OK. **Xiaomi, Android** — tester (TC-21): site usable, form sent end-to-end. **Vivo X300 Pro, Chrome (Android)** — owner, 05.12.2026: live site, languages, photos, menu OK | ✅ Pass (iOS Safari + 2 Android phones) |
| TC-18 | Deployed HTTPS | Open `http://galymzhomart.freedev.app` and `https://…`; click the padlock | Redirect to HTTPS; valid certificate (*.freedev.app) | `http://` → `https://…/?i=1` (anti-bot parameter); TLS 1.3, certificate `*.freedev.app` by ZeroSSL ECC DV SSL CA 2, valid until 02.02.2027; owner: Chrome shows "Connection is secure" (screenshot) | ✅ Pass |
| TC-19 | Deployed encoding and Kazakh letters | Live site → ҚАЗ / РУС / ENG on index, privacy and 404 | `text/html; charset=utf-8`; all texts match the dictionaries; Kazakh letters in the web fonts | `charset=utf-8`; 9 page × language combinations match; «Ғалымжомарт Бекмұратов» — Geologica + Onest 18/18 glyphs; 15/15 photos loaded; 360 px without horizontal scroll | ✅ Pass |
| TC-20 | Deployed 404, headers, dev files | Open `/nope/deeper`; read response headers of index.html; request dev files | Custom 404 page with status 404; all security headers; dev files not readable | 404 status + styled trilingual page; CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy present; `/content/profile.md`, `/docs/…` → 404 (not uploaded), `/package.json` → 403, `/.htaccess` → no response (hosting proxy drops dot-files) | ✅ Pass |
| TC-21 | Test with another person | `docs/06-user-test.md` — unmoderated, live site, Xiaomi Android, 05.12.2026 ≈ 21:10 | Tester uses the site without help; form works end-to-end | Tester (non-IT, not involved in development) found the form herself and sent a message; it arrived in the owner's Outlook at **21:12**. Feedback "Дизайн шикарный", rating excellent, no problems. Limitation: unmoderated — language switching and photos not observed | ✅ Pass (with method limitation) |
| TC-22 | Screen reader spot check (optional) | Windows Narrator (Ctrl+Win+Enter) or Android TalkBack: skip link, headings, language buttons, a photo | Names and alt texts read in the chosen language | **Not executed** (optional test). Accessible names and alt texts are covered automatically by TC-08 and Lighthouse Accessibility 100 | ⚠ Not run (optional) |

## 4. Traceability: acceptance criteria → tests → result

| AC | Criterion (short) | Test(s) | Result |
|---|---|---|---|
| AC-01 | Kazakh browser → Kazakh page, `lang="kk"` | TC-03 | ✅ |
| AC-02 | ENG on any page switches texts, title, meta, `aria-pressed` | TC-02, TC-09 | ✅ |
| AC-03 | Language remembered | TC-03 | ✅ |
| AC-04 | "Education" link → KBTU, major, year, school | TC-01, TC-02 (content) | ✅ |
| AC-05 | Subject cards show what was learned, no grades | TC-02 (texts = reviewed dictionary); content review in `docs/03` (grades omitted) | ✅ |
| AC-06 | Public link opens in new tab with noopener + accessible name | TC-06, TC-08 | ✅ |
| AC-07 | Photos have localized alt and no EXIF GPS | TC-02 (alt), TC-08, A-7 (0 B metadata), live TC-06L (15/15 photos), TC-17 (lightbox on iPhone) | ✅ |
| AC-08 | Plans shown, altitude indicator at the summit | TC-01 (altimeter "Карнизный ≈ 4 075 м") | ✅ |
| AC-09 | Invalid form → localized errors, announced | TC-07 (errors, `aria-invalid`, `role=status`) | ✅ |
| AC-10 | Valid form → mail client, nothing sent to a server | TC-07 (local) · TC-21 (live, real phone: mail app opened, message received 21:12) | ✅ |
| AC-11 | Footer privacy link → privacy page in current language | TC-06, TC-02 (privacy page) | ✅ |
| AC-12 | 360 px: no horizontal scroll, text ≥ 16 px, selector visible | TC-04 · live TC-04L · TC-17 (iPhone, Android) | ✅ |
| AC-13 | Burger: `aria-expanded`, link closes menu | TC-05 · TC-21 (tester navigated to the form on a phone) | ✅ |
| AC-14 | Skip link visible, focus to `<main>` | TC-08 | ✅ |
| AC-15 | Visible focus, everything keyboard-operable | TC-08, TC-09, TC-05 | ✅ |
| AC-16 | Reduced motion disables parallax and reveal | TC-10 | ✅ |
| AC-17 | Unknown URL → custom 404 with nav + languages | TC-11 (local) · TC-20 (deployed) | ✅ |
| AC-18 | JS disabled → Russian content + notice | TC-11 | ✅ |
| AC-19 | HTTPS with valid certificate, Kazakh letters correct | TC-14 (local), TC-18 + TC-19 (deployed) | ✅ |

## 5. Defects found and fixed

Website defects (all found by our own checks, screenshots or tools — none reported by users yet):

| ID | Severity | Where | Found by | Defect | Fix | Commit |
|---|---|---|---|---|---|---|
| DEF-01 | High | `scripts/build-html.js` | Reading the generated HTML | Regex escapes lost when the script was patched through a shell heredoc (`\s`→`s`, `\b`→backspace): `aria-label`/`meta description` stayed empty, later duplicated | Lines rewritten with the editor; control-character scan; `--check` mode | `b1a936c` |
| DEF-02 | Low | Hero SVG | Screenshot | Snow caps merged into a flat white band | Higher snow threshold | `b1a936c` |
| DEF-03 | Medium | Mobile menu | Screenshot | Panel semi-transparent, hero text visible through links | Solid background | `b1a936c` |
| DEF-04 | Medium | Altimeter | Code review | `scaleY` used for the horizontal mobile bar | Progress as CSS variable; `scaleX`/`scaleY` per layout | `b1a936c` |
| DEF-05 | Medium | Hero | Owner + overlap script | Tagline over the snowy peaks (desktop): `slice` scaling raised and cropped mountains | Scene height follows the viewBox ratio; text padding from peak position; script 18/18 | `6a75560` |
| DEF-06 | Low | Karniznyi card, portrait | Screenshot | "≈ 4 075 м" wrapped into 3 lines; portrait frame too tall | Smaller numeral, wider column; portrait max 17rem | `6a75560` |
| DEF-07 | High | All photos | Screenshot | `<img height>` attribute overrode `aspect-ratio` → photos stretched to full height | `img { height: auto }` | `1543d7b` |
| DEF-08 | Low | Mountains strip | Screenshot | Portrait photo of Pik Turist cut to 4:3 (sign hidden) | Fixed-height row, 1fr : 2fr | `1543d7b` |
| DEF-09 | **High** | Fonts (KK) | Glyph-by-glyph test (while proving DEF-T2) | Manrope and Unbounded **do not contain** Ә Ғ Қ Ң Ұ (Unbounded also Ө Ү Һ) — browsers silently used a system font for these letters; the CP2 check only read `unicode-range`, and `document.fonts.check()` also says `true` | Fonts replaced by **Onest** (body) and **Geologica** (headings), 18/18 Kazakh glyphs in 400 + 700; TC-14 now tests real glyphs | `b87056b` |
| DEF-10 | Low | Lightbox `<dialog>` | html-validate | `aria-label` not allowed on `<dialog>` by the validator | Hidden `<h2>` + `aria-labelledby` | `f95ddf3` |
| DEF-11 | Medium | Altimeter (KK) | Measurement at 1440 px | `Intl.NumberFormat('kk')` falls back to English → "≈ 2,510 м" vs "2 510" elsewhere | Own thousands formatting, same as static badges | `f95ddf3` |
| DEF-12 | Low | Tags | TC-04 (new label rule) | Tag text 13.6 px | 14 px | `f95ddf3` |
| DEF-13 | Medium | Header (mobile) | Lighthouse `link-name` | Logo link had no accessible name < 480 px (name hidden with `display:none`) | Visually hidden instead of `display:none` | `b87056b` |
| DEF-14 | Medium | Language buttons | Lighthouse `label-content-name-mismatch` | WCAG 2.5.3: visible "ҚАЗ" not part of `aria-label="Қазақша"` (voice control "click ҚАЗ" fails) | `aria-label="ҚАЗ — Қазақша"` etc. | `b87056b` |
| DEF-15 | Privacy | Photo #6 | Visual check | A passer-by in the park | Bottom 25 % cropped in `process-photos.js` | `1543d7b` |
| DEF-16 | **High** (false claim) | `privacy.me.text`, `gallery.stars.lead`, `gallery.trails.lead` (KK/RU/EN) | **Manual check of the live site by the owner** (05.12.2026, after deployment) | Texts said "the photos show landscapes only / I do not publish people", but the site shows the owner's portraits and one photo with his younger brother (published with consent) — a false statement written before the photos were added | All three texts rewritten in 3 languages: "only my own photos — landscapes and photos of myself; one photo with my younger brother with his consent; no photos of friends; metadata incl. geolocation removed". All dictionaries searched for other outdated photo statements (none left); `docs/03` O-09 wording updated. New KK text → translation review K-27 | `08f944e` |

Test-suite defects (the website was correct; the test was wrong or too weak). Rule followed: **a test may only be changed if the evidence shows the site behaves correctly, and the corrected test must still fail on a real defect (mutation check).** Full output: `docs/evidence/test-defects-evidence.txt` (`node scripts/evidence-test-defects.js`).

| ID | Test | What the test checked | Why the test was wrong (evidence) | What was changed | Proof the test is not weaker |
|---|---|---|---|---|---|
| DEF-T1 | TC-04 | Body text ≥ 16 px (AC-12) using selector `.prose p, .card p…, .story__body p` | The only elements under 16 px were `<p class="story__kicker">` "Келесі шың" (14.4 px, `text-transform: uppercase`, a section label) and `<p class="page__meta">` "Жаңартылған күні…" (date line). All other 33 + 8 body paragraphs are 17 px | Excluded these two label classes from the **body** rule and **added a new rule**: every visible text element in `main`/`footer` ≥ 14 px | The new rule immediately found a real defect (DEF-12, tags 13.6 px). Mutation: a body paragraph forced to 15 px → test fails; a tag forced to 13 px → test fails |
| DEF-T2 | TC-14 | Each Kazakh letter appears in the KK page | Searched only upper case. Counts in the KK page / `kk.js`: **Ұ upper 0, ұ lower 38 / 65** — no Kazakh word in the content starts with capital Ұ, so upper-case Ұ legitimately never occurs | Letter accepted in either case | Mutation: the same page text with Ұ/ұ replaced by "у" → test fails ("missing Ұ") |
| DEF-T3 | TC-08 | Buttons have a name | Did not check links, names hidden by CSS, or label-in-name → missed DEF-13/14 (found by Lighthouse) | Every visible link/button at 360 and 1280 px must have a name, and an `aria-label` must contain the visible text | Run against the pre-fix code: **fails** with "no name: `<a class="brand">`"; passes after the fix |
| DEF-T4 | TC-14 | Fonts support Kazakh via `document.fonts.check()` | `fonts.check()` returns `true` for Manrope and Unbounded although the glyphs are missing (it only reads `unicode-range`) | Width comparison of each glyph in "font, Courier New" vs "Courier New" for both CSS font variables, weights 400 and 700 | With the old fonts the test **fails** ("Unbounded 400 Ә …"); with the new fonts 18/18 |

Visual proof of the glyphs: `docs/evidence/kazakh-glyphs.png` (Geologica 700 + Onest 400, all upper- and lower-case Kazakh letters).

**Lesson from DEF-16:** automated tests compare texts with the dictionaries, so they cannot detect a dictionary text that is *untrue*.
Content claims must be re-read whenever the content changes (added to the release checklist in `docs/deploy-infinityfree.md` §0).

**Agentic code review (Checkpoint 6):** 15 findings, decisions and fixes in `docs/07-code-review.md`; the tests above were extended to lock in every accepted fix.

## 6. Security and dependability review

| Area | Status | Evidence / notes |
|---|---|---|
| HTTPS | ✅ | `*.freedev.app` wildcard certificate (ZeroSSL, valid to 02.02.2027), TLS 1.3, HTTP→HTTPS redirect, HSTS 1 year — verified on the live site (TC-18) |
| Security headers | ✅ | CSP without `unsafe-inline`/`unsafe-eval`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY` + `frame-ancestors 'none'`, `Permissions-Policy` (TC-12). Proven: inline `style` injected in a test page was blocked by the CSP |
| Input validation | ✅ | Client-side rules (length, e-mail pattern) with localized messages; input is never inserted as HTML (`textContent` only); `mailto:` parameters are `encodeURIComponent`-encoded; no server processing exists, so there is nothing to inject into |
| Secrets | ✅ | Repository scan before push: no API keys, passwords, tokens, private keys, phone or 12-digit ID numbers; only the public university e-mail. No credentials in code or submission. Git author e-mail set to the university address before the first push (personal address not exposed) |
| Authentication | N/A | Not implemented by design (no private content; no "cosmetic login") — `docs/01-requirements.md` §4 |
| Privacy | ✅ | No cookies/analytics; `localStorage` holds only `lang`; 15 photos without metadata; other person only with consent (`docs/03` §4); development files denied by `.htaccess` (TC-12) |
| Graceful failure | ✅ | No JS → full Russian content + notice; missing dictionary → Russian fallback; no `<dialog>` support → thumbnails stay visible; `localStorage` blocked → still works (try/catch); 404 page |
| Third-party dependence | ⚠ accepted | Google Fonts CDN (disclosed on the privacy page); if it fails the system font is used (layout stays intact) |
| Backup of source | ✅ | GitHub `Galymzhomart/SE-tsis01-site` (public), tags, release zip regenerated by `scripts/build-release.js`; raw photos and `content/photos.local.json` are kept only on the owner's computer (git-ignored, never published); a second private copy is recommended |
| Hosting limitations (re-upload) | ⚠ known | Re-uploading with "Extract" over existing files in the InfinityFree File Manager returned "Invalid response from server"; uploading again worked (observed by the owner, 05.12.2026). Workaround documented in `docs/deploy-infinityfree.md` |
| Hosting limitations | ⚠ known | InfinityFree anti-bot check: the first visit runs a JS challenge (`?i=1` appears in the URL); visitors with JavaScript disabled and some automated tools (curl, validators) may get an empty response on the live site. Tested locally instead. |

## 7. Debugging log (how DEF-09 was found)

1. TC-14 failed with "Ұ not found" (DEF-T2). Before changing the test, the evidence script counted letters: upper-case Ұ never occurs → test bug.
2. To prove the letters **render**, a glyph screenshot was made → the heading line came out in a **serif fallback font**.
3. Hypothesis: the font file lacks the glyphs although CSS declares `unicode-range` U+0460–052F. Width-comparison test per glyph → Manrope missing 10/18, Unbounded missing 16/18; `fonts.check()` still `true`.
4. Fix: tested 18 Google fonts with the same method; chose Onest + Geologica (18/18). TC-14 strengthened (DEF-T4), pre-fix run fails, post-fix run passes. Lesson: verify behaviour, not declarations.
