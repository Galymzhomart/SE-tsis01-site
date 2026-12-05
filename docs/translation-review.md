# Translation Review (KK / EN)

The Russian dictionary (`js/i18n/ru.js`) is written from `content/profile.md`. Kazakh and English were drafted by the AI assistant
(Claude Opus 5.5, 05.12.2026) and must be reviewed by the owner — Kazakh is the owner's native language.
Automated check: `node scripts/check-i18n.js` (same 216 keys in all three languages, no empty values).

Legend: ⚠ AI is unsure, please check · ✎ stylistic choice, confirm · ✔ reviewed (set by the owner).

## Kazakh — phrases to check

| # | Key | KK draft | Why it is flagged | Owner decision |
|---|---|---|---|---|
| K-01 | `hero.tagline` | ҚБТУ-дағы Information Systems студентімін. Machine Learning-ке және Алатау тауларына бет алдым. | "бет алдым" for "иду в" (metaphor for direction + mountains) — natural? | TODO(user) |
| K-02 | `about.p1` | …бұл есімді маған әкемнің анасы — әжем қойған. | "бабушка со стороны папы" → "әкемнің анасы — әжем"; maybe simply "әжем" or "атам жақтағы әжем"? | TODO(user) |
| K-03 | `about.p2` | …қуатымды тез жұмсап, интровертке айналамын. | Literal; is there a more natural phrasing for "трачу энергию"? | TODO(user) |
| K-04 | `edu.g172.period` | Бітірген | Label for "Выпуск" — "Бітірдім" / "Түлек"? | TODO(user) |
| K-05 | `subjects.oop.name`, `projects.uni.text` | Объектіге бағытталған бағдарламалау (ОББ) | Official KBTU Kazakh course name? Abbreviation "ОББ" is uncommon. | TODO(user) |
| K-06 | `subjects.web.text` | Ең терең үңілген курсымыз осы болды. | "копнули глубже всего" — idiom choice. | TODO(user) |
| K-07 | `projects.gym.role`, `projects.gym.approach` | ЖИ (жасанды интеллект) | Is "ЖИ" understandable, or write "жасанды интеллект" in full? | TODO(user) |
| K-08 | `projects.dates.name` | Кездесу идеяларының сервисі | "Сервис идей для свиданий" — "кездесу" may sound like a business meeting; "махаббат кездесуі" / "свидание"? | TODO(user) |
| K-09 | `skills.growing` | Қазір шыңдап жүрмін | "Сейчас прокачиваю" — natural? | TODO(user) |
| K-10 | `camp.projects`, `peaks.bap` | Үлкен Алматы шыңы | Commonly used Kazakh name for Большой Алматинский пик? | TODO(user) |
| K-11 | `peaks.chimbulak` | Шымбұлақ шыңы | "Пик Чимбулачка" — correct Kazakh form? | TODO(user) |
| K-12 | `peaks.kumbel` | Күмбел шыңы | Spelling "Күмбел" vs "Кумбель". | TODO(user) |
| K-13 | `peaks.extra` | Малыш шыңы, Үш ағайынды шыңы | "Три брата" → "Үш ағайынды"? | TODO(user) |
| K-14 | `peaks.done` | бағындырылды | Shown after "5 / 5" — or "өтілді"? | TODO(user) |
| K-15 | `mountains.p2` | інімен бірге | Younger brother → «інімен» (RU «с младшим братом», EN «my younger brother»). | ✔ owner, 05.12.2026 |
| K-16 | `mountains.favorites` | Терра алаңы, Көкжайлау, Лесная сказка | Kazakh names of "поляна Терра" and "Лесная сказка" — keep Russian name or translate? | TODO(user) |
| K-17 | `mountains.quote` | …ұл мен қыз деп бөлінбейді… жүрекжарды сөйлесу… | The quote is the owner's own words — please rewrite it the way you would say it. | TODO(user) |
| K-18 | `story.p1`, `story.p2` | …ұйқысыз және түнемей…; Әрі қарай жүргенде, түсу одан да ұзаққа созылар еді. | Conditional mood and "без ночёвки" phrasing. | TODO(user) |
| K-19 | `story.p3` | Мен міндетті түрде ораламын. | "Я вернусь" — maybe shorter "Мен ораламын." | TODO(user) |
| K-20 | `hobbies.work.text` | даяшы, Яндекс Жеткізу курьері | "официант" → "даяшы"; Kazakh brand name of Yandex Delivery? | TODO(user) |
| K-21 | `hobbies.title`, `hobbies.ach.*` | жетістіктер | OK? | TODO(user) |
| K-22 | `camp.contact` | Базалық лагерьмен байланыс | Metaphor — natural in Kazakh? | TODO(user) |
| K-23 | `notfound.title` | Сіз соқпақтан адасып кеттіңіз | "Вы сошли с тропы" — "соқпақ" vs "сүрлеу"? | TODO(user) |
| K-24 | `privacy.*` | (whole page) | Formal register for the privacy statement. | TODO(user) |
| K-26 | `photo.*.alt` (13 keys) | Alt texts of the photos | Written from the owner's descriptions in `content/photos.md` — check place names (e.g. «Сәтбаев (Советов) шыңы»). | TODO(user) |
| K-25 | `alt.subjects`, `alt.projects` | ҮАК, ҮАШ | Abbreviations for the altimeter label — understandable, or use full names? | TODO(user) |

## English — phrases to check

| # | Key | EN draft | Why it is flagged | Owner decision |
|---|---|---|---|---|
| E-01 | `hero.tagline` | Heading into Machine Learning — and up into the Alatau mountains. | Wordplay keeps the RU double meaning. | TODO(user) |
| E-02 | `camp.hobbies`, `peaks.turist` | Pik Turist | Transliteration vs "Tourist Peak". | TODO(user) |
| E-03 | `mountains.favorites` | Terra meadow, Kok-Zhailau, Lesnaya Skazka | Kept local names (transliteration). | TODO(user) |
| E-04 | `hobbies.work.text` | …during my studies I focus on studying. | Slight repetition, intentional for clarity. | TODO(user) |

## Terminology (consistent across languages)

| Concept | KK | RU | EN |
|---|---|---|---|
| Camp | лагерь | лагерь | camp |
| Summit / peak | шың | вершина / пик | summit / peak |
| Ascent | өрлеу | восхождение | ascent |
| Team lead | тимлид | тимлид | team lead |
| Major | мамандық | специальность | major |
| Completed subjects | өтілген пәндер | пройденные предметы | completed subjects |
