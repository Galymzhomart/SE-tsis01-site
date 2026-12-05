# 01 — Requirements Baseline

Project: **"Alatau" — vibe-coded personal website** (Software Engineering, TSIS #01, KBTU)
Version: 1.0 (baseline for Checkpoint #01 — Requirements approval)
Owner: Galymzhomart Bekmuratov — student, 3rd year, Information Systems, KBTU
Source of facts about the owner: `content/profile.md` (nothing else).

---

## 1. Vision

A small, fast, static, three-language (Kazakh / Russian / English) personal website that presents the
student's education, learning portfolio, projects, interests and plans. The visual metaphor is an ascent
into the Trans-Ili Alatau mountains near Almaty: each section is a "camp" on the route, from the city to the summit.
The site is hosted for free on InfinityFree under an HTTPS subdomain and is built through a documented,
traceable AI-assisted ("vibe-coding") engineering process.

## 2. Target audience and user goals

| Audience | Who | Goals on the site |
|---|---|---|
| A1 — Instructors / TAs | Course teacher and teaching assistants of Software Engineering | Verify required content (KBTU, major, school, subjects, plans), check three languages, mobile layout, HTTPS, and engineering quality quickly. |
| A2 — Groupmates / students | KBTU students | Learn who the student is, see projects and shared interests (hiking), find a contact link. |
| A3 — Future employers / clients | Recruiters, internship mentors, freelance clients | Understand skills and projects in < 1 minute, open GitHub/LinkedIn, contact the student professionally. |
| A4 — Kazakh- or Russian-only readers | Any of the above, preferring KK or RU | Read the whole site in their language without broken or untranslated text. |

## 3. Scope

**In scope**
- One-page main site (`index.html`) with anchor sections: Hero/About, Education, Subjects, Projects & Skills, Hobbies & Achievements, Future plans, Contact.
- `privacy.html` (privacy statement) and `404.html` (custom error page).
- Full KK / RU / EN content, including navigation, buttons, validation messages, page titles, meta descriptions, alt texts and ARIA labels.
- Client-side validated contact form that opens the visitor's mail client (`mailto:`), plus professional links.
- Responsive layout (360 px → 1920 px), accessibility (WCAG 2.1 AA target), privacy-safe photos (EXIF removed).
- Deployment to InfinityFree (free subdomain, free SSL), release zip, git repository with tags.
- Engineering documentation: requirements, backlog, ethics, design + UML (Mermaid), tests, traceability, code review, AI evidence, reflection.

## 4. Exclusions (explicitly out of scope)
- Authentication / login and private areas (no private content is published, so no access control is needed; avoids "cosmetic login" with no credit).
- Server-side code, databases, storing visitor data, server-side form processing.
- Analytics, trackers, cookies (other than none), ads, third-party comment widgets, paid services or API keys.
- Blog / CMS, additional languages beyond KK/RU/EN.
- Custom paid domain (forbidden by the assignment).

## 5. Constraints
| ID | Constraint |
|---|---|
| C-01 | Hosting: InfinityFree free plan and free subdomain only; upload via File Manager or FTP; no build step on the server. |
| C-02 | Zero budget: no paid hosting, domains, subscriptions, APIs. |
| C-03 | Static stack: HTML + CSS + vanilla JS, no framework, no bundler; must also work when opened via `file://`. |
| C-04 | Deadline: 06.12.2026 23:59:59; ≈ 3 hours of focused work. |
| C-05 | Individual work; the student must be able to explain every line of code. |
| C-06 | Only truthful facts from `content/profile.md`; no private identifiers, home address, phone, grades or documents. |
| C-07 | Local tooling: Windows + PowerShell, Node v24 (Python not in PATH). |
| C-08 | Submission format: `01_Report.pdf`, repository link, `03_AI_Evidence.pdf`, `04_Demo.txt`. |

## 6. Risks
| ID | Risk | Probability | Impact | Mitigation |
|---|---|---|---|---|
| R-01 | AI invents facts about the student (false claims). | Medium | High | Single source of truth `content/profile.md`; visible placeholder markers (to be filled by the owner); manual review before release. |
| R-02 | Poor or literal Kazakh translation. | High | Medium | `docs/translation-review.md` lists uncertain phrases; student reviews every KK string; key-parity script. |
| R-03 | Oversharing / privacy leak (EXIF GPS, phone, address). | Medium | High | Privacy classification table, EXIF stripping script, repo-wide secret/PII search before release. |
| R-04 | InfinityFree limitations (SSL issuance delay, `.htaccess` directives ignored, anti-bot JS challenge). | Medium | Medium | Issue SSL early; test HTTPS; keep HTTP→HTTPS redirect commented until SSL is active; document limitations in `04_Demo.txt`. |
| R-05 | Missing Kazakh glyphs in web fonts (Ә, Ғ, Қ, Ң, Ө, Ұ, Ү, Һ, І). | Medium | High | Choose fonts with `cyrillic-ext` subset; visual check on deployed site. |
| R-06 | Deadline overrun. | Medium | High | Checkpoint plan, MoSCoW backlog, MVP first (Iteration 1). |
| R-07 | Plagiarism similarity with other students' sites. | Low | High | Original "Alatau" concept, hand-drawn SVG, own content. |
| R-08 | Copyright violation (photos, icons, fonts). | Low | Medium | Only own photos, own SVG icons, OFL fonts; content inventory with licences. |
| R-09 | Contact form abuse / spam harvesting of the e-mail. | Medium | Low | `mailto:` without backend; separate public e-mail address recommended. |

---

## 7. Functional requirements (FR)

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The home (hero) section shall show the owner's name, a one-line introduction, a clearly visible language selector and a "Start the ascent" button that scrolls to the first content section. | Must |
| FR-02 | The site shall provide Kazakh, Russian and English versions of all content; the visitor shall be able to switch language from every page (index, privacy, 404) without leaving the current page or losing scroll position. | Must |
| FR-03 | The selected language shall be remembered between visits (`localStorage`, language code only) and can be set via the URL parameter `?lang=kk|ru|en`; default order: URL → stored choice → browser language → Russian. | Must |
| FR-04 | The Education section shall present KBTU, the faculty, the major, the year of study and the previous high school as a timeline ("trail"). | Must |
| FR-05 | The Subjects section shall list completed subjects with an accurate description of what was learned or built (no grades). | Must |
| FR-06 | The Projects & Skills section shall list projects (role, technologies, safe public links) and skills grouped by category. | Must |
| FR-07 | The Hobbies & Achievements section shall present hobbies, real achievements, extracurricular activities and a photo gallery "from the routes". | Must |
| FR-08 | The Future plans section shall describe study and career plans. | Must |
| FR-09 | The Contact section shall provide a form (name, e-mail, message) with client-side validation and localized error messages; on valid submit it shall open the visitor's mail client with a pre-filled subject and body, storing no data. | Must |
| FR-10 | The Contact section and footer shall provide professional links (e-mail, GitHub, LinkedIn — only those marked public in the profile). | Must |
| FR-11 | A privacy statement page (`privacy.html`) shall explain what data the site does and does not collect, and shall be linked from every page footer and from the contact form. | Must |
| FR-12 | The site shall have a sticky header with anchor navigation to every section; on narrow screens navigation collapses into an accessible burger menu while the language selector stays visible. | Must |
| FR-13 | A custom 404 page shall explain the error in the current language and link back to the home page. | Should |
| FR-14 | An altitude/progress indicator shall show the visitor's progress through the "route" while scrolling and highlight the current section in the navigation. | Should |

## 8. Non-functional requirements (NFR)

| ID | Category | Requirement | Measure / verification |
|---|---|---|---|
| NFR-01 | Responsiveness | Layout works without horizontal scrolling or overlapping at 360, 768, 1280 and 1920 px widths; mobile-first CSS. | DevTools device mode at 4 widths (TC). |
| NFR-02 | Usability | A first-time visitor finds any section and the language switch within 2 clicks/taps; consistent terminology across languages. | Manual user test with ≥ 1 other person (`docs/06-user-test.md`). |
| NFR-03 | Accessibility | WCAG 2.1 AA target: semantic landmarks, h1→h2→h3 hierarchy, skip link, visible `:focus-visible`, all images have localized alt text, text contrast ≥ 4.5:1, full keyboard operation, `prefers-reduced-motion` respected. | Lighthouse Accessibility ≥ 90; keyboard test; contrast script. |
| NFR-04 | Privacy | No phone, home address, grades, documents, IIN/ID, date of birth; all photos have EXIF/GPS removed; no cookies, analytics or trackers; `localStorage` stores only the language code. | Repo-wide search; EXIF check script; DevTools Application tab. |
| NFR-05 | Security | Site served over HTTPS; security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Content-Security-Policy`); no secrets in the repository; user input never inserted as HTML (`textContent` only); external links use `rel="noopener noreferrer"`. | Header check in DevTools; secret search; code review. |
| NFR-06 | Performance | Each image ≤ 200 KB (WebP + JPEG fallback, explicit width/height, lazy loading except hero); fonts with `display=swap`; no framework. **JS budget (amended 05.12.2026 after review finding RV-06):** the i18n/UI engine (`i18n.js` + `main.js`) ≤ 30 KB uncompressed; **all JavaScript incl. the three dictionaries ≤ 32 KB transferred compressed** (InfinityFree serves Brotli). Rationale: the dictionaries are the content of three languages (≈ 66 KB uncompressed), not code; loading only one dictionary would break `file://` use and add complexity. Measured: engine 15.5 KB raw; all JS 83.0 KB raw / 27.1 KB gzip / 22.9 KB Brotli (local); 29.3 KB actually transferred on the live site incl. HTTP headers before the review fixes, **30.2 KB after them** (live, 05.12.2026 22:36). | Lighthouse Performance ≥ 85 (mobile); TC-13 (engine raw, all JS Brotli); live transfer size in `check-live.js`. |
| NFR-07 | Maintainability | Content separated from presentation (`js/i18n/{kk,ru,en}.js` dictionaries, `data-i18n` attributes); CSS design tokens in `:root`; README + AGENTS.md; Conventional Commits; automated key-parity check for the three dictionaries. | `scripts/check-i18n.js` passes; review. |
| NFR-08 | Compatibility | Works in current Chrome, Firefox, Edge and a mobile browser (Android Chrome or iOS Safari). | Cross-browser test cases. |
| NFR-09 | Internationalisation / encoding | UTF-8 everywhere; `<html lang>` matches the active language; Kazakh letters Әә Ғғ Ққ Ңң Өө Ұұ Үү Һһ Іі render correctly on the deployed site. | Visual check on HTTPS URL. |
| NFR-10 | Dependability | Graceful degradation: without JavaScript the Russian content is fully readable and a `<noscript>` hint is shown; a missing dictionary falls back to Russian with a console warning; source backed up on GitHub + release zip. | JS-disabled test; fallback test. |

---

## 9. User stories and acceptance criteria

### US-01 — First impression and language (A1, A3, A4)
*As a visitor, I want to see who the site belongs to and choose my language immediately, so that I can read the site comfortably.*
- **AC-01** — *Given* I open the home page for the first time with a Kazakh browser locale, *When* the page loads, *Then* the content is shown in Kazakh and `<html lang="kk">` is set.
- **AC-02** — *Given* I am on any page (index, privacy, 404), *When* I press "ENG" in the language selector, *Then* all visible text, the page title and the meta description switch to English without a page reload, and the "ENG" button has `aria-pressed="true"`.
- **AC-03** — *Given* I chose Russian earlier, *When* I return to the site later, *Then* the site opens in Russian.

### US-02 — Education overview (A1)
*As an instructor, I want to quickly find the student's university, major and previous school, so that I can verify the required content.*
- **AC-04** — *Given* I am on the home page, *When* I select "Education" in the navigation, *Then* the page scrolls to the Education section showing KBTU, the major, the year of study and the previous high school.

### US-03 — Learning portfolio and projects (A3)
*As a future employer, I want to see completed subjects, projects and skills with links to real work, so that I can judge the student's competence.*
- **AC-05** — *Given* I am in the Subjects section, *When* I read a subject card, *Then* it shows the subject name and what was learned or built, and no grade.
- **AC-06** — *Given* a project has a public link, *When* I activate the link, *Then* it opens in a new tab with `rel="noopener noreferrer"` and the link is announced with an accessible name.

### US-04 — Personality: hobbies, achievements, plans (A2, A3)
*As a groupmate, I want to learn about the student's hobbies, achievements and plans, so that I can find shared interests.*
- **AC-07** — *Given* I scroll to the Hobbies section, *When* the photos load, *Then* every photo has a localized alt text and contains no EXIF GPS data.
- **AC-08** — *Given* I scroll to the end of the route, *When* I reach "Future plans", *Then* study and career plans are shown and the altitude indicator shows the summit.

### US-05 — Contact without oversharing (A2, A3)
*As a visitor, I want to send the student a message safely, so that I can get in touch without the site storing my data.*
- **AC-09** — *Given* the contact form is empty or the e-mail is invalid, *When* I press "Send", *Then* the form is not submitted and a localized error message is shown next to each invalid field and announced to screen readers.
- **AC-10** — *Given* all fields are valid, *When* I press "Send", *Then* my mail client opens with the recipient, subject and body pre-filled and nothing is sent to any server.
- **AC-11** — *Given* I am anywhere on the site, *When* I follow the "Privacy" link in the footer, *Then* the privacy page explains that no cookies, analytics or form storage are used, in the current language.

### US-06 — Mobile visitor (A2, A3)
*As a mobile user, I want a readable layout and a working menu, so that I can browse on my phone.*
- **AC-12** — *Given* a 360 px wide screen, *When* I open any page, *Then* there is no horizontal scroll, text is at least 16 px, and the language selector is visible without opening the menu.
- **AC-13** — *Given* a 360 px wide screen, *When* I tap the burger button, *Then* the navigation opens, `aria-expanded` becomes `true`, and choosing a link closes the menu and scrolls to the section.

### US-07 — Keyboard and assistive-technology user (A1–A4)
*As a keyboard or screen-reader user, I want to navigate the whole site without a mouse, so that the site is accessible to me.*
- **AC-14** — *Given* I press Tab on page load, *When* focus lands on the first element, *Then* a visible "Skip to content" link appears and moves focus to `<main>` when activated.
- **AC-15** — *Given* I navigate with Tab/Shift+Tab, *When* focus moves across links, buttons and form fields, *Then* each focused element has a clearly visible focus indicator and all functions (menu, language switch, form) are operable by keyboard.
- **AC-16** — *Given* my OS has "reduce motion" enabled, *When* I scroll, *Then* parallax and reveal animations are disabled.

### US-08 — Robustness (A1)
*As an instructor checking the deployed site, I want broken URLs and disabled JavaScript handled gracefully, so that the site never looks broken.*
- **AC-17** — *Given* I open a non-existent URL on the deployed site, *When* the server responds, *Then* the custom 404 page is shown with navigation home and the language selector.
- **AC-18** — *Given* JavaScript is disabled, *When* I open the home page, *Then* the full Russian content is readable and a notice explains that language switching requires JavaScript.
- **AC-19** — *Given* I open the public URL, *When* the page loads, *Then* it is served over HTTPS with a valid certificate and Kazakh letters render correctly.

---

## 10. Traceability: user stories → requirements
| Story | FR | NFR |
|---|---|---|
| US-01 | FR-01, FR-02, FR-03 | NFR-02, NFR-09 |
| US-02 | FR-04, FR-12 | NFR-02 |
| US-03 | FR-05, FR-06 | NFR-05 |
| US-04 | FR-07, FR-08, FR-14 | NFR-04, NFR-06 |
| US-05 | FR-09, FR-10, FR-11 | NFR-04, NFR-05 |
| US-06 | FR-12 | NFR-01 |
| US-07 | FR-12 | NFR-03 |
| US-08 | FR-13 | NFR-05, NFR-08, NFR-10 |

The full AC → test → result matrix is maintained in `docs/05-tests.md` (Checkpoint 5).

## 11. Requirement changes

| Date | Requirement | Change | Reason |
|---|---|---|---|
| 05.12.2026 | NFR-06 | "total JS ≤ 30 KB unminified" → "engine ≤ 30 KB uncompressed; all JS ≤ 32 KB compressed (transferred)" | Agentic review RV-06 found 80 KB of JS shipped (incl. dictionaries) while the test measured only the engine. Owner's decision: do not bend the requirement to the code — measure the real transfer (Brotli on InfinityFree: 29.3 KB) and state the budget honestly with a rationale. |
