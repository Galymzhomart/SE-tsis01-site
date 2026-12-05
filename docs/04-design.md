# 04 — Software Design

Project: "Alatau" personal website · Checkpoint #02 — Design approval
Inputs: `docs/01-requirements.md` (FR/NFR/AC), `docs/03-privacy-ethics.md`, `docs/content-inventory.md`.

---

## 1. Sitemap

```
                         ┌──────────────────────────────┐
                         │ index.html  (one-page route) │
                         └──────────────┬───────────────┘
   #top      #education   #subjects   #projects   #hobbies   #plans     #contact
   Almaty →  Medeu     →  Big Almaty → Big Almaty → Pik      → Karniznyi → Base-camp
   ≈850 m    ≈1690 m      Lake ≈2510   Peak ≈3680   Turist     (next       radio
                                                    ≈3965 m    summit)
                                                    (record)   ≈4075 m
                                │
            footer on every page ├──► privacy.html  (privacy statement)
                                └──► 404.html      (served by .htaccess ErrorDocument)

  Every page: header (logo → index, nav, language selector KK/RU/EN), footer (privacy link, ©).
  Language is selected per visitor, not per URL path: ?lang=kk|ru|en can be added to any page.
```

| Page | Purpose | Requirements |
|---|---|---|
| `index.html` | All required content as seven "camps" with anchor navigation | FR-01 … FR-10, FR-12, FR-14 |
| `privacy.html` | What is (not) collected, fonts, mailto, localStorage | FR-11 |
| `404.html` | Friendly error ("you went off the trail"), link home | FR-13 |

---

## 2. Low-fidelity wireframes

### 2.1 Desktop (≥ 1024 px)

```
┌───────────────────────────────────────────────────────────────────────────┐
│ ▲ Name            Education Subjects Projects Hobbies Plans Contact  [ҚАЗ|РУС|ENG] │ ← sticky header
├──┬────────────────────────────────────────────────────────────────────────┤
│▲ │  ·    ·        ·          (stars, dark pre-dawn sky)          ·          │
│┃ │                                                                         │
│┃ │            NAME SURNAME                                                 │  HERO / ABOUT
│┃ │            one-line tagline                                             │  "Almaty ≈850 m"
│┃ │            [ Start the ascent ↓ ]                                       │
│┃ │     /\      /\/\        /\                /\    (3–5 SVG ridge layers,  │
│┃ │ ___/  \/\__/    \______/  \____/\________/  \__  parallax + fog)        │
│┃ ├─────────────────────────────────────────────────────────────────────────┤
│┃ │ ⛺ Camp 1 · Medeu ≈1690 m                                               │  EDUCATION
│┃ │ ●── KBTU · faculty · major · year                                        │  timeline = trail
│┃ │ ●── High school · city · years                                           │
│┃ ├─────────────────────────────────────────────────────────────────────────┤
│┃ │ ⛺ Camp 2 · Big Almaty Lake ≈2510 m                                     │  SUBJECTS
│┃ │ ┌────────┐ ┌────────┐ ┌────────┐                                         │  glass cards, 3 cols
│┃ │ │subject │ │subject │ │subject │                                         │
│┃ │ └────────┘ └────────┘ └────────┘                                         │
│┃ ├─────────────────────────────────────────────────────────────────────────┤
│┃ │ ⛺ Camp 3 · Big Almaty Peak ≈3680 m                                     │  PROJECTS & SKILLS
│┃ │ ┌──────────────┐ ┌──────────────┐   Skills: [chip][chip][chip]           │  2 cols + chips
│┃ │ │project + link│ │project + link│                                        │
│┃ ├─────────────────────────────────────────────────────────────────────────┤
│┃ │ ⛺ Camp 4 · Pik Turist ≈3965 m (record)                                 │  HOBBIES
│┃ │ hobbies text │ achievements │ extracurricular                            │
│┃ │ [photo] [photo] [photo]  ← gallery "from the routes"                    │
│┃ ├─────────────────────────────────────────────────────────────────────────┤
│┃ │ ⚑ Next summit · Karniznyi ≈4075 m    (sky gets lighter: dawn → morning) │  PLANS
│┃ │ study plans │ career plans                                               │
│▼ ├─────────────────────────────────────────────────────────────────────────┤
│  │ 📻 Base-camp radio                                                       │  CONTACT
│  │ Name [______]  E-mail [______]        ✉ email · GitHub · LinkedIn         │
│  │ Message [______________]  [Send]      Privacy →                          │
├──┴────────────────────────────────────────────────────────────────────────┤
│ © Year Name · Privacy · Code MIT                                           │ ← footer
└───────────────────────────────────────────────────────────────────────────┘
  Left rail ▲┃▼ = altitude indicator (fills as you scroll, shows current camp + ≈ m).
```

### 2.2 Mobile (360 px)

```
┌──────────────────────────────┐
│ ▲ Name   [ҚАЗ|РУС|ENG]  [☰] │ ← language selector always visible
├──────────────────────────────┤ ← thin altitude bar on top (horizontal)
│ ·   stars       ·            │
│   NAME SURNAME               │
│   tagline                    │
│   [ Start the ascent ↓ ]     │
│  /\  /\/\   /\  (2–3 layers) │
├──────────────────────────────┤
│ ⛺ Medeu ≈1690 m             │
│ ●─ KBTU …                    │
│ ●─ School …                  │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │  cards in 1 column
│ │ subject                  │ │
│ └──────────────────────────┘ │
│  … sections stacked …        │
├──────────────────────────────┤
│ Name    [__________________] │
│ E-mail  [__________________] │
│ Message [__________________] │
│ [        Send             ]  │
├──────────────────────────────┤
│ © … · Privacy                │
└──────────────────────────────┘

 Menu open (☰ → ✕, aria-expanded="true"):
┌──────────────────────────────┐
│ ▲ Name   [ҚАЗ|РУС|ENG]  [✕] │
│  Education                   │
│  Subjects                    │
│  Projects                    │
│  Hobbies                     │
│  Plans                       │
│  Contact                     │
└──────────────────────────────┘
```

---

## 3. Architecture

**Style:** static multi-page site, client-side rendering of translations only. No server code, no build step, no runtime dependencies.

```
Browser ──HTTPS──► InfinityFree (Apache) ──► static files from htdocs/
                     │  .htaccess: ErrorDocument 404, security headers, caching
                     ▼
   index.html / privacy.html / 404.html  (Russian text inline = no-JS fallback)
      ├── css/style.css          design tokens, layout, components, motion
      ├── js/i18n/ru.js kk.js en.js   window.I18N.<lang> = { key: "text", … }
      ├── js/i18n.js             language detection, apply translations, selector
      └── js/main.js             (all pages) menu, scroll-spy, altitude indicator, reveal, parallax, form
```

Layers:
| Layer | Files | Responsibility |
|---|---|---|
| Content | `content/profile.md` (source), `js/i18n/{kk,ru,en}.js` (published form) | Facts and all user-visible strings per language |
| Structure | `*.html` | Semantic markup; `data-i18n*` attributes bind elements to keys |
| Presentation | `css/style.css`, inline SVG | Visual design, responsive layout, animation |
| Behaviour | `js/i18n.js`, `js/main.js` | Language switching; UI interactions; form validation |
| Server config | `.htaccess` | 404, headers, caching, (later) HTTPS redirect |
| Shared partials (not deployed) | `partials/header.html`, `footer.html`, `icons.svg` | Written once, injected into all pages by `scripts/build-html.js` (removes the DD-01 duplication cost) |
| Tooling (not deployed) | `scripts/*.js` | HTML pre-render (partials, hero SVG, RU default text), i18n key parity, contrast, image processing, link check, release zip |

### 3.1 Component structure

| Component | Markup | CSS block | JS | Notes |
|---|---|---|---|---|
| SkipLink | `<a class="skip-link" href="#main">` | `.skip-link` | — | First focusable element (AC-14) |
| SiteHeader | `<header class="site-header">` | `.site-header` | main.js (shadow on scroll) | Sticky |
| MainNav | `<nav aria-label>` + `<ul>` of anchors | `.nav`, `.nav__link--active` | main.js: scroll-spy, burger | `aria-current` on active link |
| BurgerButton | `<button aria-expanded aria-controls>` | `.nav-toggle` | main.js | Visible < 900 px (AC-13) |
| LangSwitcher | `<div role="group">` of 3 `<button aria-pressed>` | `.lang` | i18n.js | On every page (AC-02) |
| AltitudeIndicator | `<div class="altimeter" aria-hidden="true">` + visually-hidden live label | `.altimeter` | main.js | Decorative; current camp also in headings |
| Hero | `<section id="top">` with inline SVG ridges | `.hero`, `.ridge--1…5` | main.js parallax | No parallax with reduced motion |
| CampSection | `<section id="…" aria-labelledby>` + camp badge + `<h2>` | `.camp`, `.camp__badge` | reveal | Background lightens per camp |
| Timeline | `<ol class="trail">` | `.trail`, `.trail__item` | — | Education (FR-04) |
| Card | `<article class="card">` | `.card` (glass) | — | Subjects, projects |
| Chip | `<li class="chip">` | `.chip` | — | Skills |
| Gallery | `<ul class="gallery">` of `<figure><picture>` | `.gallery` | — | WebP + JPEG, lazy (FR-07) |
| ContactForm | `<form novalidate>` with `<label>`s + `<p class="field__error" aria-live>` | `.form`, `.field` | main.js validation → `mailto:` | FR-09, AC-09/10 |
| SiteFooter | `<footer>` | `.site-footer` | — | Privacy link (AC-11) |

---

## 4. Navigation

- **Header nav** with anchors (`#education`, `#subjects`, …). On `privacy.html` / `404.html` the same labels link to `index.html#…` so the visitor is never lost.
- **Logo** (mountain mark + name) always returns to `index.html#top`.
- **Scroll-spy** (IntersectionObserver) marks the active link with `aria-current="true"` and updates the altitude indicator.
- **"Start the ascent ↓"** in the hero jumps to `#about` (first camp after the hero).
- **Smooth scrolling** via CSS `scroll-behavior: smooth`, disabled under `prefers-reduced-motion`.
- **Mobile:** burger toggles the nav panel; Esc and link activation close it; focus returns to the burger.

---

## 5. Language-switching mechanism

```
page load
  └─ i18n.js: detect language
        1. ?lang=kk|ru|en in URL          (shareable links, used in tests)
        2. localStorage["lang"]            (visitor's last choice)
        3. navigator.languages → kk/ru/en  (first match)
        4. "ru"                            (default; also the inline HTML text)
  └─ apply(lang)
        - dict = window.I18N[lang]; if missing → console.warn + use I18N.ru
        - <html lang> = lang; document.title = dict["meta.title.<page>"]
        - <meta name="description"> = dict["meta.description.<page>"]
        - for each [data-i18n]            → el.textContent = dict[key]
        - for each [data-i18n-alt]        → el.alt
        - for each [data-i18n-aria-label] → el.setAttribute('aria-label', …)
        - for each [data-i18n-placeholder]→ el.placeholder
        - lang buttons: aria-pressed true/false
        - dispatch "i18n:change" event → main.js re-renders validation messages
click on ҚАЗ / РУС / ENG
  └─ apply(lang) + localStorage.setItem("lang", lang) + update ?lang= in URL (history.replaceState)
```

Key rules:
- Keys are flat, dot-separated, grouped by section: `nav.education`, `edu.kbtu.title`, `form.error.email`.
- All three dictionaries must contain exactly the same keys → checked by `scripts/check-i18n.js` (NFR-07).
- Text is inserted with `textContent` only (never `innerHTML`) → no HTML injection even if a dictionary is edited badly (NFR-05).
- Dictionaries are plain scripts (`window.I18N.ru = {…}`), not JSON via `fetch` → work from `file://` and need no CORS.

## 6. Storage approach

| What | Where | Why |
|---|---|---|
| Selected language code (`"kk"`/`"ru"`/`"en"`) | `localStorage["lang"]` | Remember choice (FR-03). Wrapped in try/catch — works in private mode without storage. |
| Contact form data | **Not stored** | Passed to `mailto:` URL only; no server, no cookies (NFR-04). |
| Content | Static files | No database needed. |

---

## 7. Visual design ("Alatau")

| Token | Value | Use | Contrast (WCAG) |
|---|---|---|---|
| `--night` | `#0E1A2B` | Page background (low camps) | snow on night 16.3:1 ✔ |
| `--ridge` | `#1F3A52` | Cards, ridge layers | snow on ridge 10.9:1 ✔ |
| `--glacier` | `#8FD3E8` | Links, focus ring | glacier on ridge 7.1:1 ✔ |
| `--snow` | `#F4F7FA` | Main text on dark; light backgrounds at summit | night on snow 16.3:1 ✔ |
| `--sunrise` | `#FF9F6B` | CTA, active language, rare accents | night on sunrise 8.7:1 ✔ |
| `--pine` | `#2F5D50` | Secondary accent, tags | snow on pine 7.0:1 ✔ |

All 11 text/background pairs pass AA (`node scripts/check-contrast.js`). Sections lighten gradually
(night → pre-dawn → sunrise glow → morning); text colour switches from `--snow` to `--night` only on the light summit/contact sections.

Typography: **Geologica** (headings, 500/700) + **Onest** (body, 400/600/700). Body 17–18 px (`clamp`), line-height 1.6, max 68ch; `display=swap`.
Both fonts contain all 18 Kazakh letters Әә Ғғ Ққ Ңң Өө Ұұ Үү Һһ Іі in 400 and 700 — verified glyph by glyph (TC-14, `docs/evidence/kazakh-glyphs.png`).
*History:* the CP2 choice was Unbounded + Manrope, "verified" by reading the `cyrillic-ext` `unicode-range` in the Google Fonts CSS.
During testing (CP5, DEF-09) a per-glyph check showed that both files lack most Kazakh letters — browsers silently fell back to a system font.
The fonts were replaced (DD-08).

Motion: reveal on scroll, gentle parallax of ridges, drifting fog — all disabled under `prefers-reduced-motion: reduce`.

---

## 8. Design decisions and trade-offs

### DD-01 — Vanilla HTML/CSS/JS instead of a framework (React/Vue/Next) or CSS framework
| | Vanilla (chosen) | Framework / static site generator |
|---|---|---|
| Hosting | Upload files as-is to InfinityFree File Manager | Needs a build step; output must be rebuilt for every change |
| Performance | ~0 KB runtime, fast on mobile | 40–150 KB runtime JS |
| Explainability | Every line can be explained at the defence (C-05) | Much generated boilerplate |
| Cost | More manual work for repeated markup (3 pages share header/footer) | Components avoid duplication |
**Trade-off accepted:** header/footer are duplicated in 3 HTML files; mitigated by keeping only 3 pages and checking them in review.

### DD-02 — One HTML per page + JS dictionaries, instead of separate HTML per language (`/kk/`, `/ru/`, `/en/`)
| | JS dictionaries (chosen) | Separate HTML per language |
|---|---|---|
| Maintenance | Structure written once; texts in 3 dictionaries; key-parity script catches gaps | 9 HTML files; structure changes must be repeated 3× |
| Switching | Instant, no reload, scroll position kept (FR-02) | Page reload, must map to same anchor |
| SEO / no-JS | Only Russian is indexable and visible without JS | All languages indexable, work without JS |
**Trade-off accepted:** without JavaScript only Russian is available (`<noscript>` notice, NFR-10). Acceptable for a personal portfolio whose audience uses modern browsers.

### DD-03 — `mailto:` form instead of a PHP backend
| | `mailto:` (chosen) | PHP `mail()` on InfinityFree |
|---|---|---|
| Privacy | No data stored or sent by the site (NFR-04) | Messages pass through hosting; needs storage/logging policy |
| Security | No server attack surface, no spam relay | Needs CSRF/rate-limit/captcha; InfinityFree restricts `mail()` |
| UX | Requires a configured mail client on the visitor's device | Works for every visitor |
**Trade-off accepted:** visitors without a mail client copy the address shown next to the form.

### DD-04 — Google Fonts CDN instead of self-hosted fonts
| | CDN (chosen for MVP) | Self-hosted woff2 |
|---|---|---|
| Effort | One `<link>` | Download subsets, write `@font-face` |
| Privacy | Visitor IP is sent to Google (disclosed on privacy page) | No third-party request |
| CSP | Must allow `fonts.googleapis.com` / `fonts.gstatic.com` | `'self'` only |
**Trade-off accepted for now;** self-hosting is a backlog candidate for Iteration 2 if time allows.

### DD-05 — Monotonic altitude route on the owner's real summits
Section order follows the assignment's content list; camps are the owner's real route so the altitude indicator only grows:
Almaty ≈850 → Medeu ≈1690 → Big Almaty Lake ≈2510 → Big Almaty Peak ≈3680 → Pik Turist ≈3965 (personal record) →
Karniznyi ≈4075 (the next summit, turned back ≈200 m below the top). Trade-off: the summit section is a goal, not an achievement —
stated explicitly on the page so the metaphor is not a false claim.

### DD-06 — Native `<dialog>` for the photo lightbox instead of a library
`showModal()` gives the focus trap, Esc-to-close and an inert background natively (no 3rd-party JS, ~40 lines in `main.js`).
Trade-off: very old browsers without `<dialog>` simply do not open the lightbox. Since review RV-10 every thumbnail is a real link to the JPEG, so without JavaScript or `<dialog>` the photo still opens (true graceful degradation); a live caption announces "alt — n / N".

### DD-08 — Fonts chosen by measured Kazakh glyph coverage (Geologica + Onest)
18 Google fonts were measured (width of each Kazakh glyph in "font, Courier New" vs "Courier New"). Unbounded, Manrope, Jost and
Wix Madefor lack glyphs; Inter, Onest, Golos Text, Montserrat, Rubik, Geologica, Roboto, PT Sans … have all 18.
Chosen: Geologica (wide expressive grotesque — closest to the original "Alatau" look) + Onest (readable body text made for Cyrillic).
Trade-off: slightly less distinctive headings than Unbounded, but correct Kazakh text in one typeface — a requirement (NFR-09), not a style choice.

### DD-07 — Build-time pre-rendering of shared parts (`scripts/build-html.js`)
Header, footer, icon sprite, hero SVG, galleries and the Russian default text are injected into the HTML by a Node script that runs
on the developer's machine, not on the server. The deployed site stays plain static files (C-01), while the source has no duplicated
header/footer (removes the DD-01 cost) and works without JavaScript. `--check` mode detects pages that are out of date. Since review RV-14 a missing marker, a `data-i18n` element with child elements or an unknown `{{placeholder}}` stops the build with an error; CSS/JS links get `?v=<content hash>` so caches never mix versions.

---

## 9. Reuse and licences

| Reused component | Used for | Licence | Shipped to visitors? |
|---|---|---|---|
| Geologica (Google Fonts) | Headings | SIL Open Font License 1.1 | Yes (CDN) |
| Onest (Google Fonts) | Body text | SIL Open Font License 1.1 | Yes (CDN) |
| puppeteer-core, html-validate, Lighthouse | Automated tests (dev only) | Apache-2.0, MIT, Apache-2.0 | No |
| Mermaid (diagram rendering in docs/report only) | Rendering `.mmd` diagrams | MIT | No |
| `http-server` | Local dev server | MIT | No |
| `sharp` | Resize, WebP, EXIF stripping | Apache-2.0 | No |
| `html-validate` | HTML validation | MIT | No |
| Own code: SVG mountains, icons, CSS, JS | Whole site | MIT (code) | Yes |
| Own content and photos | Texts, images | © student, all rights reserved | Yes |

No third-party JavaScript runs on the public site.

---

## 10. UML diagrams (editable Mermaid sources)
- `diagrams/use-case.mmd` — use-case view (visitor, instructor, owner).
- `diagrams/sequence-language-switch.mmd` — sequence of language detection and switching.
- `diagrams/component.mmd` — component diagram of files and their dependencies.
- Rendered preview: `diagrams/preview.html` (generated by `node scripts/render-diagrams.js`).
