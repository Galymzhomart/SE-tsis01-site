# Translation Review (KK / EN)

The Russian dictionary (`js/i18n/ru.js`) is written from `content/profile.md`. Kazakh and English were drafted by the AI assistant
(Claude Opus 5.5, 05.12.2026) and must be reviewed by the owner — Kazakh is the owner's native language.
Automated check: `node scripts/check-i18n.js` (same 216 keys in all three languages, no empty values).

Legend: ⚠ AI is unsure, please check · ✎ stylistic choice, confirm · ✔ reviewed (set by the owner).

## Kazakh — phrases to check

**Status: all 28 items reviewed by the owner (native speaker) on 05.12.2026 (K-27, K-28 added later and also reviewed).** Changes applied in the dictionaries; the rest confirmed as drafted.

| # | Key | KK draft | Why it is flagged | Owner decision |
|---|---|---|---|---|
| K-01 | `hero.tagline` | ҚБТУ-дағы Information Systems студентімін. Machine Learning-ке және Алатау тауларына бет алдым. | "бет алдым" for "иду в" (metaphor for direction + mountains) — natural? | ✔ owner, 05.12.2026 — correct as drafted |
| K-02 | `about.p1` | …бұл есімді маған туған әжем қойған. | Changed → «…бұл есімді маған туған әжем қойған.» («әже» already means the paternal grandmother) | ✔ owner, 05.12.2026 |
| K-03 | `about.p2` | …қуатымды тез жұмсап, интровертке айналамын. | Literal; is there a more natural phrasing for "трачу энергию"? | ✔ owner, 05.12.2026 — correct as drafted |
| K-04 | `edu.g172.period` | Бітірген | Label for "Выпуск" — "Бітірдім" / "Түлек"? | ✔ owner, 05.12.2026 — correct as drafted |
| K-05 | `subjects.oop.name`, `projects.uni.text` | Объектіге бағытталған бағдарламалау (ОББ) | Official KBTU Kazakh course name? Abbreviation "ОББ" is uncommon. | ✔ owner, 05.12.2026 — correct as drafted |
| K-06 | `subjects.web.text` | Ең терең үңілген курсымыз осы болды. | "копнули глубже всего" — idiom choice. | ✔ owner, 05.12.2026 — correct as drafted |
| K-07 | `projects.gym.role`, `projects.gym.approach` | ЖИ (жасанды интеллект) | Is "ЖИ" understandable, or write "жасанды интеллект" in full? | ✔ owner, 05.12.2026 — correct as drafted |
| K-08 | `projects.dates.name` | Кездесу идеяларының сервисі | "Сервис идей для свиданий" — "кездесу" may sound like a business meeting; "махаббат кездесуі" / "свидание"? | ✔ owner, 05.12.2026 — correct as drafted |
| K-09 | `skills.growing` | Қазір шыңдап жүрмін | "Сейчас прокачиваю" — natural? | ✔ owner, 05.12.2026 — correct as drafted |
| K-10 | `camp.projects`, `peaks.bap` | Үлкен Алматы шыңы | Commonly used Kazakh name for Большой Алматинский пик? | ✔ owner, 05.12.2026 — correct as drafted |
| K-11 | `peaks.chimbulak` | Шымбұлақ шыңы | "Пик Чимбулачка" — correct Kazakh form? | ✔ owner, 05.12.2026 — correct as drafted |
| K-12 | `peaks.kumbel` | Күмбел шыңы | Spelling "Күмбел" vs "Кумбель". | ✔ owner, 05.12.2026 — correct as drafted |
| K-13 | `peaks.extra` | Малыш шыңы, Үш ағайынды шыңы | "Три брата" → "Үш ағайынды"? | ✔ owner, 05.12.2026 — correct as drafted |
| K-14 | `peaks.done` | бағындырылды | Shown after "5 / 5" — or "өтілді"? | ✔ owner, 05.12.2026 — correct as drafted |
| K-15 | `mountains.p2` | інімен бірге | Changed → «інімен бірге» | ✔ owner, 05.12.2026 |
| K-16 | `mountains.favorites` | Терра алаңы, Көкжайлау, Лесная сказка | Kazakh names of "поляна Терра" and "Лесная сказка" — keep Russian name or translate? | ✔ owner, 05.12.2026 — correct as drafted |
| K-17 | `mountains.quote` | …ұл мен қыз деп бөлінбейді… жүрекжарды сөйлесу… | The quote is the owner's own words — please rewrite it the way you would say it. | ✔ owner, 05.12.2026 — correct as drafted |
| K-18 | `story.p1`, `story.p2` | …ұйқысыз және түнемей…; Әрі қарай жүргенде, түсу одан да ұзаққа созылар еді. | Conditional mood and "без ночёвки" phrasing. | ✔ owner, 05.12.2026 — correct as drafted |
| K-19 | `story.p3` | Мен міндетті түрде ораламын. | "Я вернусь" — maybe shorter "Мен ораламын." | ✔ owner, 05.12.2026 — correct as drafted |
| K-20 | `hobbies.work.text` | даяшы, Яндекс Жеткізу курьері | "официант" → "даяшы"; Kazakh brand name of Yandex Delivery? | ✔ owner, 05.12.2026 — correct as drafted |
| K-21 | `hobbies.title`, `hobbies.ach.*` | жетістіктер | OK? | ✔ owner, 05.12.2026 — correct as drafted |
| K-22 | `camp.contact` | Базалық лагерьмен байланыс | Kept «Базалық лагерьмен байланыс» | ✔ owner, 05.12.2026 |
| K-23 | `notfound.title` | Сіз жолдан адасып кеттіңіз | Changed → «Сіз жолдан адасып кеттіңіз» | ✔ owner, 05.12.2026 |
| K-24 | `privacy.*` | (whole page) | Formal register for the privacy statement. | ✔ owner, 05.12.2026 — correct as drafted |
| K-26 | `photo.*.alt` (13 keys) | Alt texts of the photos | Written from the owner's descriptions in `content/photos.md` — check place names (e.g. «Сәтбаев (Советов) шыңы»). | ✔ owner, 05.12.2026 — correct as drafted |
| K-27 | `privacy.me.text`, `gallery.stars.lead`, `gallery.trails.lead` | «Тек өз суреттерімді жариялаймын — пейзаждар мен өзімнің суреттерім. Інімен түскен бір сурет оның келісімімен жарияланды; достарымның суреттерін жарияламаймын…» · «Барлық кадр — менікі.» · «…өзім түсірген кадрлар.» | New texts after DEF-16 (05.12.2026, after the owner's review) | ✔ owner, 05.12.2026 — correct |
| K-28 | `privacy.collect.text`, `privacy.third.text`, `form.status.opening`, `form.nojs` | «Сайттың өзі ештеңе жинамайды…», «…боттардан қысқа тексеру жүргізіп, «__test» техникалық cookie-ін орнатады…», «…«Кәсіби сілтемелер» бөліміндегі мекенжайға жазыңыз», «Форма тек JavaScript қосулы болғанда жұмыс істейді…» | New texts after code review RV-01, RV-02, RV-12 | ✔ owner, 05.12.2026 — correct |
| K-25 | `alt.subjects`, `alt.projects` | Үлкен Алматы көлі, Үлкен Алматы шыңы | Changed → full names «Үлкен Алматы көлі», «Үлкен Алматы шыңы» (altimeter label may wrap to 2 lines) | ✔ owner, 05.12.2026 |

## English — phrases to check

| # | Key | EN draft | Why it is flagged | Owner decision |
|---|---|---|---|---|
| E-01 | `hero.tagline` | Heading into Machine Learning — and up into the Alatau mountains. | Wordplay keeps the RU double meaning. | ✔ owner, 05.12.2026 — correct |
| E-02 | `camp.hobbies`, `peaks.turist` | Pik Turist | Transliteration vs "Tourist Peak". | ✔ owner, 05.12.2026 — correct |
| E-03 | `mountains.favorites` | Terra meadow, Kok-Zhailau, Lesnaya Skazka | Kept local names (transliteration). | ✔ owner, 05.12.2026 — correct |
| E-04 | `hobbies.work.text` | …during my studies I focus on studying. | Slight repetition, intentional for clarity. | ✔ owner, 05.12.2026 — correct |

## Terminology (consistent across languages)

| Concept | KK | RU | EN |
|---|---|---|---|
| Camp | лагерь | лагерь | camp |
| Summit / peak | шың | вершина / пик | summit / peak |
| Ascent | өрлеу | восхождение | ascent |
| Team lead | тимлид | тимлид | team lead |
| Major | мамандық | специальность | major |
| Completed subjects | өтілген пәндер | пройденные предметы | completed subjects |
