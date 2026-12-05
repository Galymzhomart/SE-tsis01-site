# 03 — Content, Privacy and Ethics Review

Principle: **publish the minimum that achieves the goal** (introduce the student professionally) and
**never publish anything that cannot be verified as true** by the student.
Facts come only from `content/profile.md`; any value not yet confirmed by the owner is not published.

## 1. Classification of personal details

Legend: **Public** — shown on the website · **Private** — known to the author/teacher only, kept out of the site and repo · **Omitted** — not collected at all.

| # | Personal detail | Class | Where / why |
|---|---|---|---|
| P-01 | Full name (first + last) | Public | Hero, page title — required to identify the author. |
| P-02 | Short professional intro / tagline | Public | Hero — written by the student. |
| P-03 | University (KBTU), faculty, major, year of study | Public | Education — required by the assignment. |
| P-04 | Previous high school name and city | Public | Education — required by the assignment. |
| P-05 | High school graduation years | Public or Omitted (student's choice in profile) | Years alone are low-risk; can be omitted. |
| P-06 | Completed subject names + what was learned | Public | Subjects — required; descriptions must be accurate. |
| P-07 | Grades, GPA, transcripts, diplomas, certificates as scans | **Omitted** | Explicitly forbidden by the assignment. Achievements are described in text only. |
| P-08 | Projects, skills, public GitHub repositories | Public | Only repositories the student marked as safe (no secrets inside). |
| P-09 | Hobbies (mountain hiking), routes completed | Public | Without exact dates/times of future trips (location-safety). |
| P-10 | Achievements, extracurricular activities | Public | Only real ones listed in the profile. |
| P-11 | Future study / career plans | Public | General direction only. |
| P-12 | Public e-mail address | Public | Contact — preferably a separate address used only for the site. |
| P-13 | GitHub / LinkedIn URLs | Public (if marked yes) | Professional links. |
| P-14 | City of residence (city level only) | Public or Omitted | City is low-risk; never district/street. |
| P-15 | Own photos | Public after EXIF removal | Only photos marked in the profile; GPS/camera metadata stripped. |
| P-16 | Photos with other people | Public **only with recorded permission** | Otherwise excluded or cropped/blurred. |
| P-17 | Phone number | **Omitted** | Forbidden by the assignment. |
| P-18 | Home address | **Omitted** | Forbidden by the assignment. |
| P-19 | IIN / student ID / passport data | **Omitted** | Forbidden; identity-theft risk. |
| P-20 | Date of birth / exact age | **Omitted** | Identity-theft risk; not needed. |
| P-21 | Surname & name for the submission e-mail and report title | Private | In `01_Report.pdf` only, not a secret but not needed beyond the site's name. |
| P-22 | Hosting / GitHub / e-mail account credentials | Private (secret) | Never in the repository or submission (assignment rule). |
| P-23 | Personal social media (Instagram, VK, etc.) | Omitted | Not professional; increases exposure. |

### 1.1 Facts disclosed during the profile interview but deliberately omitted
Source: `content/profile.md` → "Omitted on purpose" (interview with Claude, 05.12.2026). These are never used on the site.

| # | Fact | Class | Reason |
|---|---|---|---|
| O-01 | UNT (ЕНТ) scores, mock-UNT mathematics result | Omitted | Exam results = grades (forbidden). Replaced by the qualitative statement "mathematics was a strong side". |
| O-02 | Micro-district of the school | Omitted | Together with the school name it reveals the approximate home area. |
| O-03 | Relocation, pandemic period | Omitted | Personal, unrelated to the site's purpose. |
| O-04 | Story about a friend and his university | Omitted | Information about another person without consent. |
| O-05 | Scholarship, how exams were passed | Omitted | Indirectly reveals grades. |
| O-06 | Links to team GitHub repositories | Omitted | Shared work of a team; no consent from all members. Only the owner's role is described. |
| O-07 | Kindergartens, dates | Omitted | Not needed for the site's purpose. |
| O-08 | Name of the restaurant where the owner worked | Omitted | Not needed; only "waiter" is published. |
| O-09 | Photos with friends | Omitted | Other people; the site shows only the owner's own photos (landscapes and photos of himself) and one photo with his younger brother published with consent. |
| O-10 | Names of the brother and friends | Omitted | Other people (the brother is mentioned only as "with my brother"). |
| O-11 | Badge price and scoring rules of "15 peaks of Alatau" | Omitted | Not relevant to the site's purpose. |

Published facts added from the profile: name story (given by paternal grandmother), born and raised in Almaty (city level),
personality description, Gymnasium №172 (graduation) and Gymnasium №59 (until grade 8) — school names only, no districts.
Version 2 of the profile added: university e-mail `g_bekmuratov@kbtu.kz` (professional, chosen by the owner instead of a personal
address), GitHub and LinkedIn URLs, summer jobs (waiter, ~1 month Yandex Delivery courier — no employer names or dates),
mountain history and summits climbed (no dates of future trips), languages.

## 2. Privacy and ethical risk assessment

| Risk | Description | Likelihood | Impact | Controls in this project |
|---|---|---|---|---|
| **Oversharing** | Too many personal details (location, schedule, family, faces of friends, EXIF GPS in photos) enable profiling, stalking or social engineering. | Medium | High | Classification table above; only city-level location; EXIF stripped by the `sharp` pipeline (no metadata is copied by default) and verified by a script; no future trip dates; repo-wide search for phone/IIN/date patterns before release. |
| **Copyright** | Using images, icons, fonts, text or code without a licence. | Low | Medium | Mountains and icons are original inline SVG drawn for this site; only the student's own photos; fonts from Google Fonts under SIL OFL 1.1; every asset listed with source/owner/licence in `content-inventory.md`; site code under MIT, content © student. |
| **False claims** | AI-generated text can invent achievements, skills, dates or numbers; mountain altitudes may be inaccurate. | Medium | High | Hard rule: facts only from `content/profile.md`; visible placeholder markers (to be filled by the owner) instead of guesses; student reviews all three languages; altitudes written with "≈" and sourced in the content inventory, or removed if uncertain. |
| **Bias in generated text** | AI text may be generic, overly self-promotional, culturally inaccurate (esp. Kazakh), gendered or stereotyped. | Medium | Medium | Neutral, factual tone; no superlatives that cannot be proven; Kazakh text reviewed by the student (`translation-review.md`); no assumptions about gender or nationality beyond the profile. |
| **Account security** | Compromise of GitHub / InfinityFree / e-mail accounts → defacement or leak. | Low | High | Strong unique passwords + 2FA on GitHub and e-mail; no credentials in repo (secret search, `.gitignore`); no passwords in submission; FTP credentials not stored in the project; HTTPS only. |
| **Visitor privacy** | Collecting visitor data without consent. | Low | Medium | No analytics, cookies or trackers; form uses `mailto:` and stores nothing; `localStorage` holds only the language code; documented on `privacy.html`. |
| **Third-party requests** | Google Fonts requests expose visitor IP to Google. | Medium | Low | Disclosed on the privacy page; option to self-host fonts in a later iteration (backlog). |

## 3. Contact method without unnecessary personal data
- The site shows **one public e-mail address** (ideally a dedicated one) plus optional GitHub and LinkedIn.
- The contact form does **not** send data to any server: it validates input in the browser and opens the visitor's own mail client via `mailto:` with the subject and text pre-filled. The visitor decides whether to send it.
- No phone, messenger number or address is published.
- To reduce spam harvesting, the address is placed in the dictionaries/JS and the page; the risk is accepted (low impact) and documented.

## 4. Permission log for other people
| Photo / content | Person | Permission | How and when obtained |
|---|---|---|---|
| Photo #15 (Bukreev Peak) | Owner's younger brother — adult, name not published | **Granted** — published as `bukreev-with-brother` | Consent given to the owner on 05.12.2026 (orally / in a private chat); alt text says only "with my younger brother" |
| Photo #2 (Kok-Zhailau) | Person seen from behind = the owner himself | Not needed (owner) — published as `kok-zhailau` | Confirmed by the owner on 05.12.2026 |
| Photo #6 (near the university) | Unknown passer-by, tiny in the background | Not needed — area cropped out | Cropped by `process-photos.js` (bottom 25 %) |

If no permission is recorded, photos with other people are not published.

## 5. Known limitations (accepted by the owner)

| # | Limitation | Risk | Decision and reason |
|---|---|---|---|
| L-01 | Original photo file names that contain the dates/times of past trips (e.g. a camera name with a timestamp) remain in early commits of the public git history | Low — reveals when past hikes took place; no location, contact or identity data | Not rewritten (owner, 05.12.2026): a force-push would change every commit hash referenced in `docs/05-tests.md`, `docs/07-code-review.md` and the traceability. Current files contain no such names (`content/photos.local.json` is git-ignored). |
| L-02 | The hosting sets a technical cookie `__test` (anti-bot check) | Low | Disclosed on the privacy page in 3 languages (review RV-02). |
| L-03 | Fonts from Google Fonts → visitor IP shared with Google | Low | Disclosed on the privacy page (DD-04). |
