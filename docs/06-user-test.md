# 06 — Manual User Test with Another Person

Goal: check usability (NFR-02), the contact form end-to-end and the mobile layout (NFR-01) on the **live** site with someone who did not build it.
Site: **https://galymzhomart.freedev.app** · Build on the server: release from commit `08f944e` (re-uploaded after DEF-16)

## 1. Session data

| Field | Value |
|---|---|
| Date and time | 05.12.2026, ≈ 21:10 (Asia/Almaty) |
| Tester (role only, no name) | The owner's mother — not involved in the development, not an IT specialist |
| Device, OS, browser | Xiaomi smartphone, Android; browser not recorded |
| Site | Live HTTPS site (production) |
| Format | **Unmoderated**: the owner sent the link; the tester used the site on her own, without tasks or hints |
| Consent | Feedback used anonymously (role only); the evidence screenshot hides the sender's name and e-mail |

## 2. What happened

| Observation | Result | Requirement / AC |
|---|---|---|
| Opened the site from the link on her phone | ✅ Site loaded on a real Android phone over HTTPS | NFR-01, AC-19 |
| Found the contact form **by herself** (no hint) | ✅ Navigation is understandable for a non-technical visitor | NFR-02, FR-12 |
| Filled in and sent the form → her mail app opened with the prepared message → she sent it | ✅ **End-to-end form check passed**: the message arrived in the owner's university mailbox (Outlook) at **21:12** | FR-09, AC-10 |
| Message text: «Отличный сайт со стильным дизайном! Продолжай в том же духе!» | Positive | NFR-02 |
| Oral feedback: «Дизайн шикарный», «дизайн прикольный» | Positive | — |
| Overall rating | "Excellent" (5/5) | — |
| Problems reported | None | — |

## 3. Limitations of this test (honest notes)

- **Unmoderated**: no task list was used and nothing was timed; it was **not recorded** whether the tester switched languages or opened photos.
  Language switching and photos are covered by automated tests (TC-02, TC-09) and by the owner's own device check (TC-17, iPhone).
- One tester, a family member — positive bias is likely; the result shows that the site is usable and the form works end-to-end, not a statistically meaningful usability score.
- Browser name and Android version were not recorded.

## 4. Findings and actions

| ID | Finding | Severity | Decision | Change |
|---|---|---|---|---|
| UT-01 | No problems reported; form works end-to-end on a real phone | — | Keep | — |
| UT-02 | Test was unmoderated — task coverage unknown | Low (method) | Accepted as a limitation; for a next iteration run a moderated test with the task list from the previous version of this template (12 tasks) | Documented here and in `docs/05-tests.md` TC-21 |

## 5. Evidence

- Screenshot of the received e-mail in Outlook (21:12) with the sender's name and address hidden — `screenshots/` (owner) → for `01_Report` launch evidence. TODO(user): insert into the report.
- Live-site check at the time of the test: `docs/evidence/live-check.txt` (23/23).
