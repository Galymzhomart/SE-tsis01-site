done |done |done |done |done |done |# 02 — Product Backlog and Iteration Plan

Prioritisation: **MoSCoW** (Must / Should / Could / Won't). Estimates in hours (h) for one developer + AI assistant.
Status values: `todo` · `in progress` · `done` · `dropped`.

## 1. Backlog

| ID | Item | Links | MoSCoW | Est. | Iteration | Status |
|---|---|---|---|---|---|---|
| B-01 | Requirements, risks, user stories, AC | T1 | Must | 0.3 h | 1 | done |
| B-02 | Privacy & ethics review, content inventory, profile template | T2 | Must | 0.2 h | 1 | done |
| B-03 | Sitemap, wireframes, architecture, UML (Mermaid), design decisions | T3 | Must | 0.3 h | 1 | done |
| B-04 | Page skeleton: semantic HTML for index / privacy / 404, header, nav, footer, skip link | FR-01, FR-12, NFR-03 | Must | 0.3 h | 1 | done |
| B-05 | Design system: CSS tokens, typography (Kazakh-safe fonts), layout, "Alatau" hero SVG | NFR-01, NFR-07 | Must | 0.4 h | 1 | done |
| B-06 | Content sections from `content/profile.md` (RU first) | FR-04 – FR-08 | Must | 0.3 h | 1 | done |
| B-07 | i18n engine (`js/i18n.js`) + RU dictionary + KK/EN skeleton | FR-02, FR-03 | Must | 0.3 h | 1 | done |
| B-08 | Contact form with validation + `mailto:` + professional links | FR-09, FR-10 | Must | 0.2 h | 1 | done |
| B-09 | Privacy page and custom 404 | FR-11, FR-13 | Must | 0.1 h | 1 | done |
| B-10 | Complete KK and EN dictionaries + translation review list | FR-02, NFR-09 | Must | 0.4 h | 2 | done |
| B-11 | `scripts/check-i18n.js` key-parity check | NFR-07 | Must | 0.1 h | 2 | done |
| B-12 | Photo pipeline: resize, WebP + JPEG, strip EXIF (sharp) | FR-07, NFR-04, NFR-06 | Must | 0.2 h | 2 | done |
| B-13 | Burger menu, altitude indicator, scroll-spy, reveal animations, reduced motion | FR-12, FR-14, NFR-03 | Should | 0.3 h | 2 | done |
| B-14 | Refactoring pass: remove duplication, dead code, placeholders | NFR-07 | Must | 0.2 h | 2 | done |
| B-15 | Test plan ≥ 12 TC, traceability, automated checks, defect fixing | T6 | Must | 0.4 h | 2 | done |
| B-16 | Manual user test with another person | T6, NFR-02 | Must | 0.2 h | 2 | done (unmoderated, live site, 05.12.2026) |
| B-17 | `.htaccess`: 404, security headers, caching, HTTPS redirect (commented) | NFR-05, FR-13 | Must | 0.1 h | 2 | done |
| B-18 | Agentic code review + decisions (≥3 accepted, 1 corrected, 1 rejected) | T7 | Must | 0.3 h | 2 | done — 15 findings, owner's decisions applied (docs/07) |
| B-19 | README, AGENTS.md, LICENSE, release zip | T4, T8 | Must | 0.2 h | 2 | in progress (release zip + deploy guide done; README/AGENTS/LICENSE at CP7) |
| B-20 | Deploy to InfinityFree, SSL, deployed-site tests, tag `v1.0` | T8 | Must | 0.3 h | 2 | done — deployed 05.12.2026 20:45, re-uploaded after DEF-16; tag v1.0 at CP7 |
| B-21 | Report, AI evidence, demo file, reflection | Submission | Must | 0.4 h | 2 | todo |
| B-22 | Dark/light theme toggle | — | Could | 0.3 h | — | todo |
| B-23 | Print stylesheet for the CV-like main page | — | Could | 0.1 h | — | todo |
| B-24 | Additional language (e.g. Turkish) | — | Won't (this release) | — | — | dropped |
| B-25 | Login / private photo area | — | Won't (no private content; no cosmetic login) | — | — | dropped |
| B-26 | Analytics / visitor counter | NFR-04 | Won't (privacy) | — | — | dropped |

## 2. Iterations

### Iteration 1 — MVP (Checkpoints 1–3)
**Goal:** a usable local version in Russian with the full structure, design and working language-switch mechanism.
Items: B-01 … B-09.
**Definition of done:** site opens locally (`npx http-server`), all sections show real facts from `content/profile.md`
(no invented content), the RU dictionary is complete, the KK/EN skeleton exists, tag `v0.1-first-output` is created.

### Iteration 2 — Polish, quality and launch (Checkpoints 4–7)
**Goal:** complete three-language experience, responsive and accessible, tested, reviewed and deployed over HTTPS.
Items: B-10 … B-21.
**Definition of done:** check-i18n passes, ≥ 12 tests executed with traceability, review decisions documented,
public HTTPS URL works in all three languages, tag `v1.0`, submission package complete.

## 3. Changes after supervision checkpoints (self-review)

**No supervision meetings with the teacher or TAs took place before the submission** (the project was completed on 05.12.2026),
so there is no teacher feedback to record. Instead, after each of the 7 checkpoints the owner reviewed the result himself
(with a separate Claude chat acting as a mentor) and requested changes. Those self-review changes are recorded below and in
`docs/ai-log.md` / `03_AI_Evidence.pdf`.

| After checkpoint | Date | Owner's self-review finding | Change made to backlog or product |
|---|---|---|---|
| CP1 Requirements | 05.12.2026 | Planned camp altitudes were not monotonic | Camps re-assigned so the altitude only grows (DD-05) |
| CP2 Design | 05.12.2026 | Profile still incomplete | Owner completed `content/profile.md` via an interview; CP3 allowed to start with visible placeholders |
| CP3 First version | 05.12.2026 | Design review a–i: tagline over the snow, reversed timeline, empty About column, small mountains card, galleries, altimeter label, spacing, Java, real links | All nine changes implemented in CP4 |
| CP4 Three languages | 05.12.2026 | Camps should be the owner's real summits; Pik Turist = 3965 m (summit sign on own photo); younger brother → «інімен»; photos to publish | Route changed, altitude sourced from photo #5, 15 photos processed, KK review applied |
| CP5 Testing | 05.12.2026 | Two failed tests must be explained with evidence, tests must not be weakened; release and deployment before the review; false photo statement found on the live site | Evidence + mutation checks; DEF-09 (fonts) found while proving; deployment; DEF-16 fixed |
| CP6 Code review | 05.12.2026 | 15 findings reviewed one by one | 13 accepted, 2 corrected (NFR-06 re-measured, dated photo names removed), 2 rejected with reasons |
| CP7 Release | 05.12.2026 | Report must contain a design concept; reflection written by the owner; own AI evidence (9 exchanges) | Design concept chapter, reflection inserted unchanged, report refers to the owner's `03_AI_Evidence.pdf` |

## 4. Changes made by the developer during the work
| Date | Change | Reason |
|---|---|---|
| 2026-12-05 | Python-based tooling replaced with Node v24 (`npx http-server`, `sharp`, Node check scripts). | Python is not in PATH on the development machine (C-07). |
| 2026-12-05 | `screenshots/` folder excluded from git and from the release zip. | Screenshots are personal evidence for the report, not site content. |
| 2026-12-05 | Camps re-assigned to the owner's real summits (Big Almaty Peak, Pik Turist, Karniznyi as the next summit). | Owner's request; honest metaphor based on real climbs. |
| 2026-12-05 | Owner's design review of v0.1 (a–i): hero text only on the sky, chronological education trail, two-column About with portrait frame and quick facts, full-width mountains block with "15 peaks" progress bars and quote, Karniznyi story card, two galleries with lightbox, 2-line altimeter label, tighter spacing, Java tag, real contact links. | Usability and visual feedback after viewing the first output in the browser. |
| 2026-12-05 | Pik Turist altitude: briefly ≈ 3 954 m (online sources), restored to ≈ 3 965 m — the value on the summit sign, readable on the owner's photo #5. Discrepancy documented in the content inventory. | False-claims rule: figures must be sourced; the owner's photo is the primary source. |
| 2026-12-05 | 13 photos published (portrait, education, mountains, Karniznyi story, 2 galleries); #2 withheld (person not mentioned in the description), #15 withheld (brother's consent pending); #6 cropped (passer-by). | Privacy rules (docs/03). |
| 2026-12-05 | Order changed by the owner: release zip + InfinityFree guide prepared right after CP5, deployment and the user test on the live site happen before CP6 (agentic review). | Test with another person must run on the real HTTPS site and phone. |
| 2026-12-05 | Fonts replaced (Unbounded/Manrope → Geologica/Onest) after a per-glyph test showed missing Kazakh letters (DEF-09). | NFR-09: correct Kazakh rendering. |
| 2026-12-05 | HTTPS redirect + HSTS enabled before upload: free subdomains use the system-wide *.freedev.app certificate (verified). | Owner's information from InfinityFree + certificate check. |
| 2026-12-05 | Agentic code review: 13 accepted, 2 corrected (RV-06 NFR-06 re-stated with measured budget, RV-15 raw names moved to a git-ignored file), 2 rejected (RV-07, RV-11 b/c). | Checkpoint 6 / T7. |
