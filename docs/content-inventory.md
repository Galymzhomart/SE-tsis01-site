# Content Inventory

Two parts: (A) every text block × 3 languages with translation status, (B) every asset with source, owner and licence.
Status legend: `—` not started · `draft` AI draft, not reviewed · `reviewed` checked by the student · `final` approved for release.

## A. Text blocks

| # | Block (i18n key prefix) | Page | Source of facts | KK | RU | EN |
|---|---|---|---|---|---|---|
| T-01 | Page title + meta description (`meta.*`) | all | profile §1 | — | — | — |
| T-02 | Skip link, noscript notice (`a11y.*`) | all | — | — | — | — |
| T-03 | Navigation labels, burger aria-labels (`nav.*`) | all | — | — | — | — |
| T-04 | Language selector labels (`lang.*`) | all | — | — | — | — |
| T-05 | Hero: name, tagline, CTA (`hero.*`) | index | profile §1 | — | — | — |
| T-06 | About / intro (`about.*`) | index | profile §1 | — | — | — |
| T-07 | Education timeline (`edu.*`) | index | profile §2 | — | — | — |
| T-08 | Subjects cards (`subjects.*`) | index | profile §3 | — | — | — |
| T-09 | Projects & skills (`projects.*`, `skills.*`) | index | profile §4 | — | — | — |
| T-10 | Hobbies, achievements, extracurricular (`hobbies.*`) | index | profile §5 | — | — | — |
| T-11 | Gallery captions + alt texts (`gallery.*`) | index | profile §8 | — | — | — |
| T-12 | Future plans (`plans.*`) | index | profile §6 | — | — | — |
| T-13 | Contact text, form labels, placeholders, buttons (`contact.*`) | index | profile §7 | — | — | — |
| T-14 | Form validation messages (`form.error.*`) | index | — | — | — | — |
| T-15 | Camp names + altitudes (`camp.*`) | index | Section C below | — | — | — |
| T-16 | Footer, copyright, privacy link (`footer.*`) | all | — | — | — | — |
| T-17 | Privacy statement (`privacy.*`) | privacy | docs/03 | — | — | — |
| T-18 | 404 page (`notfound.*`) | 404 | — | — | — | — |

## B. Assets

| # | Asset | Type | Source | Owner | Licence | Status |
|---|---|---|---|---|---|---|
| A-01 | Hero mountain silhouettes (3–5 layers, snow caps, stars, fog) | Inline SVG | Drawn by hand (code) for this site | Site author | MIT (as part of the code) | planned |
| A-02 | Icons: flag, tent, compass, backpack, mail, GitHub, LinkedIn, burger | Inline SVG | Drawn for this site; GitHub/LinkedIn glyphs as simplified own outlines (logos are trademarks of their owners, used only to link to profiles) | Site author / trademark owners | MIT (code); trademarks nominative use | planned |
| A-03 | Font "Unbounded" (headings) | Web font | Google Fonts | NL Design / Unbounded project | SIL Open Font License 1.1 | planned — Kazakh `cyrillic-ext` coverage to verify (CP3) |
| A-04 | Font "Manrope" (body) | Web font | Google Fonts | Mikhail Sharanda | SIL Open Font License 1.1 | planned — Kazakh `cyrillic-ext` coverage to verify (CP3) |
| A-05 | Personal photos (gallery, hero portrait) | JPEG/WebP | Student's own photos from `assets/img/raw/` (git-ignored), processed with `sharp`, EXIF removed | Student | © Student, all rights reserved | TODO(user): provide photos |
| A-06 | Photos with other people | JPEG/WebP | Student | Student + persons pictured | Published only with permission (docs/03 §4) | TODO(user) |
| A-07 | Favicon | SVG | Drawn for this site | Site author | MIT | planned |
| A-08 | `sharp` (dev tool only, not shipped) | npm package | npmjs.com | Lovell Fuller & contributors | Apache-2.0 | planned |
| A-09 | `http-server` (dev tool only, not shipped) | npm package | npmjs.com | http-party | MIT | planned |
| A-10 | `html-validate` (dev tool only, not shipped) | npm package | npmjs.com | David Sveningsson | MIT | planned |
| A-11 | Certificates / documents | — | — | — | Not published (privacy rule) | omitted |

No JavaScript libraries are shipped to visitors.

## C. Route "camps" and altitudes (fact check)

Altitudes are written with "≈" and rounded. Sources to verify during Checkpoint 3; if a value cannot be confirmed it is removed from the site.
Camps are assigned so that the altitude **only increases** along the page (section order unchanged) — decision by the student, 2026-12-05.

| Camp (section) | Place | Approx. altitude | Source (to verify) | Confidence |
|---|---|---|---|---|
| Start — Hero/About | Almaty (city centre; city spans ≈ 600–1 700 m) | ≈ 850 m | Wikipedia "Almaty" | Medium — city is on a slope, a single number is a simplification |
| Education | Medeu (skating rink) | ≈ 1 690 m | Wikipedia "Medeu" | High |
| Subjects | Shymbulak (ski resort base) | ≈ 2 260 m | Wikipedia "Shymbulak" | High |
| Projects & Skills | Big Almaty Lake | ≈ 2 510 m | Wikipedia "Big Almaty Lake" | High |
| Hobbies & Achievements | Talgar Pass | ≈ 3 160 m | Wikipedia "Talgar Pass" / Shymbulak resort | Medium |
| Future plans — summit | Talgar Peak | ≈ 4 979 m | Wikipedia "Talgar (peak)" (4 973–4 979 m in different sources) | Medium |
| Contact | "Base-camp radio" (no altitude) | — | — | — |

Change log: initial draft (CP1) had Projects = Talgar Pass and Hobbies = Big Almaty Lake, which made the altitude drop
(3 160 → 2 510 m). Swapped camp names at CP2; section order kept.
