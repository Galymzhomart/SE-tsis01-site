# AI Evidence — developer's log of meaningful exchanges

> The **submitted** AI evidence is `03_AI_Evidence.pdf`, prepared by the owner in a separate Claude chat (9 exchanges, the owner's evaluations and screenshots). This file is the developer agent's own record of the same work and stays in the repository as a log.

**Vibe-coding platform:** Claude Code (CLI agent on Windows 11, PowerShell/Git Bash) — **model: Claude Opus 5.5** (`claude-opus-5-5`), shown in the session.
Additional tool: a separate Claude chat (same model family) for the profile interview (voice answers → `content/profile.md`).
**Context engineering:** every exchange started from the master prompt (`docs/00-initial-prompt.md`: requirements, checkpoints, rules,
stack, design), the repository map and the relevant files (`content/profile.md`, `docs/01-requirements.md`, test reports), not from vague prompts.
**How to read:** the prompt is quoted exactly (original language, Russian). The response is summarised; the complete response is in the
session screenshot of the same exchange (`screenshots/`) and in the Claude Code session transcript. Full log of all 12 exchanges: `docs/ai-log.md`.

---

## E1 — Planning (Checkpoint 1) · 05.12.2026

**Tool / model:** Claude Code · Claude Opus 5.5

**Exact prompt:**

> Прочитай файл MASTER_PROMPT_TSIS01.md полностью и выполняй его с самого начала. Это твоё главное задание.
>
> Уточнения по моему окружению (Windows, PowerShell):
> - Python не в PATH (он у меня в Anaconda). Используй Node v24 вместо Python: локальный сервер — npx http-server, обработка фото и удаление EXIF — sharp, скрипты проверок — на Node.
> - Папка screenshots/ — для моих скриншотов. Добавь её в .gitignore и не включай в релизный zip.

(The master prompt itself is stored verbatim in `docs/00-initial-prompt.md`.)

**Response (essence):** read the assignment PDF (55 slides — extracted with a Node PDF parser because no PDF renderer was installed) and the master prompt; restated the task in 6 points; created `docs/01-requirements.md` (audience, scope, exclusions, constraints, 9 risks, 14 FR, 10 NFR, 8 user stories, 19 Given/When/Then AC), `docs/02-backlog.md` (MoSCoW, 2 iterations, supervision-changes table), `docs/03-privacy-ethics.md` (23 personal details classified, risk assessment), `docs/content-inventory.md`, the `content/profile.md` template, `.gitignore`, git init and the first commit; pointed out that the planned camps' altitudes were not monotonic and asked for a decision.

**Output used:** all files above (later refined). **Problems found:** PDF could not be rendered as images; altitude order of the camps dropped; facts about me unknown → `TODO(user)` markers. **Changes made:** tooling switched to Node; course PDF git-ignored (copyright). **Verification:** requirements compared with PDF tasks T1–T2; `cmp` proved the prompt copy is byte-identical.

**My evaluation:** TODO(user)

**Screenshot:** `screenshots/` — TODO(user) (CP1 chat with the plan and file list)

---

## E2 — Implementation: first usable version (Checkpoint 3) · 05.12.2026

**Tool / model:** Claude Code · Claude Opus 5.5

**Exact prompt:**

> Я заполнил content/profile.md (интервью с Claude в отдельном чате). Оставшиеся TODO(user) — это детали, которые я допишу в ближайшие 30 минут: хобби, планы, контакты, казахское написание имени. Начинай CHECKPOINT 3 сейчас: на месте TODO на сайте ставь аккуратные видимые заглушки, я обновлю профиль, и ты подтянешь изменения. Секцию omitted используй только для docs/03-privacy-ethics.md, не для сайта. дальше

**Response (essence):** generated the first version: `index.html`, `privacy.html`, `404.html`, `css/style.css`, `js/i18n.js` (detection `?lang=` → localStorage → browser → ru; `textContent` only; RU fallback), `js/main.js` (menu, altimeter, reveal, parallax, form → `mailto:`), RU dictionary + KK/EN interface skeleton, shared partials and `scripts/build-html.js` (partials, seeded SVG mountains, Russian default text for no-JS); visible TODO placeholders; explained the file structure and `i18n.js` in 10 points; tag `v0.1-first-output`.

**Output used:** the whole site skeleton (still the base of v1.0). **Problems found:** regex escapes lost when the build script was patched through a shell heredoc (`aria-label`, `meta description` empty, then duplicated); snow caps merged into a white band; semi-transparent mobile menu; altimeter scaled on the wrong axis. **Changes made:** all four fixed; `--check` mode added. **Verification:** headless Chrome screenshots at 1280/360 px, KK menu, EN 404, scripted form test.

**My evaluation:** TODO(user)

**Screenshot:** TODO(user) (site desktop + mobile, explanation of `i18n.js`)

---

## E3 — Implementation: real content, real summits and design review (Checkpoint 4) · 05.12.2026

**Tool / model:** Claude Code · Claude Opus 5.5

**Exact prompt (two messages sent during the same turn):**

> Я обновил content/profile.md (версия 2, интервью завершено): казахское имя, языки (казахский родной — KK-перевод проверю сам), Java на ООП, роли в проектах, горы и проект «Мои 15 вершин Алатау», фотография, опыт, планы, контакты (email, GitHub, LinkedIn). Перечитай его и подтяни все изменения, TODO на сайте больше быть не должно.
> Также поменяй лагеря на МОИ реальные вершины (высота только растёт):
> - Hero — Алматы ≈850 м
> - Образование — Медеу ≈1690 м
> - Предметы — Большое Алматинское озеро ≈2510 м
> - Проекты — Большой Алматинский пик ≈3680 м
> - Хобби и достижения — Пик Турист ≈3965 м (мой личный рекорд)
> - Планы — Пик Бауыржана Момышулы (Карнизный) ≈4075 м — «следующая вершина»: 200 м недохода, вернусь
> Сделай отдельный блок-историю про Карнизный и галерею «Звёзды над Алатау» (место под мои ночные фото). Обнови content-inventory и ai-log. Фото положу в assets/img/raw/ — если их ещё нет, оставь аккуратные места под них. дальше
>
> Дополнение — правки дизайна (я посмотрел первую версию в браузере). Учти их вместе с обновлением профиля:
> a. Hero: подзаголовок налезает на снежные вершины и плохо читается — опусти слои гор ниже, текст должен быть только на небе. Tagline возьми новый из профиля.
> b. Образование: таймлайн в хронологическом порядке сверху вниз, как тропа вверх: Гимназия №59 → Гимназия №172 (выпуск) → КБТУ (сейчас). Сейчас порядок обратный и сбивает с толку.
> c. «Обо мне»: справа пусто — сделай две колонки: слева текст, справа место под мой портрет (рамка со скруглением; пока нет фото — аккуратная заглушка с иконкой, без TODO-текста) и карточка быстрых фактов: Алматы · КБТУ, IS, 3 курс · ҚАЗ/РУС/ENG · 7 вершин · рекорд — пик Турист ≈3965 м.
> d. Хобби: горы — главный блок на всю ширину, не маленькая карточка. Внутри: история первого выхода (первый снег, Медеу → Горельник), любимые места, прогресс «Мои 15 вершин Алатау» шкалами (бронза 5/5, серебро 2/5, золото 0/5) со списком моих вершин и высотами, цитата «В горах все равны…» крупно. История про Карнизный — выделенная карточка со ссылкой на «Планы».
> e. Фотография: две галереи — «С маршрутов» и «Звёзды над Алатау». Lightbox по клику: закрытие по Esc, стрелки, фокус-ловушка, alt на 3 языках. Пока фото нет — красивые заглушки.
> f. Альтиметр: подпись максимум в 2 строки — короткое имя + высота (например «БАО · ≈2510 м»).
> g. Убери слишком большие пустые отступы (особенно после «Навыков»).
> h. ООП — тег Java; в навыки добавь Java.
> i. Контакты: реальные ссылки (mailto, GitHub, LinkedIn), у внешних rel="noopener noreferrer" и target="_blank".
> Затем продолжай CHECKPOINT 4 как запланировано.

**Response (essence):** complete KK/RU/EN dictionaries (216 keys, no TODO); checked the new altitudes online — Big Almaty Peak 3680 and Karniznyi 4075 confirmed, **Pik Turist: every source said 3954 m**, so it used 3954 and asked me; implemented a–i (scene height tied to the drawing so text stays on the sky — verified 18/18 viewport × language combinations; chronological trail; two-column About; full-width mountains block with progress bars and quote; Karniznyi card; two galleries with a native `<dialog>` lightbox; 2-line altimeter label; tighter spacing; Java; real links); added `check-i18n.js`, `process-photos.js`, `translation-review.md`; refactoring (dead TODO code, `.camp--light` modifier).

**Output used:** all of it. **Problems found:** the AI's altitude (3954) disagreed with mine (3965) — I later proved 3965 with the summit sign on my photo #5; story number wrapped in 3 lines; portrait frame too tall. **Changes made:** layout fixes; 3965 m with my photo as the source. **Verification:** hero overlap script, lightbox test on a scratch copy with synthetic EXIF/GPS photos (286 B → 0 B metadata).

**My evaluation:** TODO(user)

**Screenshot:** TODO(user) (KK hero, mountains block, mobile)

---

## E4 — Testing (Checkpoint 5) · 05.12.2026

**Tool / model:** Claude Code · Claude Opus 5.5

**Exact prompt (follow-up during Checkpoint 5):**

> Меняем порядок: после CHECKPOINT 5 сразу подготовь релиз для деплоя (часть CHECKPOINT 7): release/site-release.zip только с файлами сайта (без docs, scripts, content, raw, node_modules) и пошаговую инструкцию для InfinityFree (File Manager → htdocs → Upload & Unzip → SSL → проверка HTTPS → когда включать редирект в .htaccess). Я задеплою, проведу тест с другим человеком на его телефоне уже на живом сайте, и потом перейдём к CHECKPOINT 6 (agentic review).
>
> И ещё про 2 упавших теста из 15: в итоге CHECKPOINT 5 объясни конкретно по каждому — что проверял тест, почему ты считаешь, что ошибка в тесте, а не на сайте, и что именно ты изменил в тесте. Покажи доказательство (например, ручную проверку того же поведения в браузере). Тесты нельзя ослаблять, чтобы они просто прошли.

**Response (essence):** E2E suite `scripts/test-site.js` (15 tests, Chrome + Edge, production-like server with the same headers as `.htaccess`), html-validate, contrast of 27 real pairs, Lighthouse; `docs/05-tests.md` with traceability AC-01…AC-19. For the two failures it produced an evidence script: TC-04 had counted a capitalised label ("Келесі шың", 14.4 px) and a date line as body text — the rule was split (body ≥ 16 px, **new** rule labels ≥ 14 px, which immediately found real 13.6 px tags); TC-14 searched only capital "Ұ" — the KK text has 0 capital and 38 lower-case Ұ. Mutation checks proved both corrected tests still fail on real defects. Release zip (41 files, verified with Windows Expand-Archive) and the deployment guide.

**Output used:** tests, evidence, release, guide. **Problems found:** while proving TC-14, the glyph screenshot revealed **DEF-09** (see E5); Lighthouse found two accessibility defects the test missed (logo link without a name on mobile, label-in-name on ҚАЗ/РУС/ENG). **Changes made:** site fixes DEF-10…DEF-14; TC-08 strengthened. **Verification:** Chrome 158 + Edge 158 15/15; Lighthouse mobile 95/100/100/100.

**My evaluation:** TODO(user)

**Screenshot:** TODO(user) (test table, evidence output)

---

## E5 — Debugging: two defects found by checking, not by assuming · 05.12.2026

**Tool / model:** Claude Code · Claude Opus 5.5

**Exact prompt (defect I found on the live site):**

> Задеплоил на https://galymzhomart.freedev.app — 05.12.2026, 20:45. HTTPS работает («Подключение защищено» в Chrome, скриншот есть). Проверь живой сайт (HTTPS, заголовки, 404, языки, фото), заполни деплойные тесты и запиши дату запуска.
>
> Найденный мной дефект на живом сайте: privacy-страница (privacy.me.text) и, вероятно, gallery.stars.lead говорят «на фото только пейзажи, людей не публикую», но на сайте есть мои портреты и фото с братом (с его согласия). Это ложное утверждение. Исправь на 3 языках по смыслу: «Публикую только свои фотографии — пейзажи и фото себя. Одно фото с младшим братом опубликовано с его согласия; фото друзей не публикую. Метаданные, включая геолокацию, удалены». Проверь все словари на другие устаревшие фразы про фото. Запиши как дефект, найденный при ручной проверке живого сайта, пересобери release zip — я перезалью.

**Response (essence):** wrote `scripts/check-live.js` (real Chrome passes the hosting's JavaScript anti-bot page; curl cannot) — 23/23 after two script corrections (dot-files are dropped by the hosting proxy = not exposed; my own intentional 404 requests were being counted as console errors). Confirmed my defect and found a **third** false text (`gallery.trails.lead` "no people", while photo #2 shows me); rewrote all three in KK/RU/EN; recorded **DEF-16** and the lesson "tests compare texts with the dictionary, they cannot detect an untrue text".
Earlier debugging in the same checkpoint (**DEF-09**): the Kazakh glyph screenshot rendered in a serif fallback → hypothesis "the font files lack the glyphs although CSS declares the range" → width-comparison test per glyph: Manrope missing 10/18, Unbounded 16/18 Kazakh letters, `document.fonts.check()` still `true` → 18 fonts measured → Geologica + Onest (18/18).

**Output used:** fixes, `check-live.js`, new fonts. **Problems found:** my CP2 font check was wrong (declaration instead of behaviour). **Changes made:** fonts, texts, release checklist step "re-read content claims". **Verification:** live 23/23; new privacy text on production in 3 languages; the strengthened TC-14 fails on the old fonts and passes on the new.

**My evaluation:** TODO(user)

**Screenshot:** TODO(user) (live privacy page, live-check output, kazakh-glyphs.png)

---

## E6 — Agentic code review (Checkpoint 6) · 05.12.2026

**Tool / model:** Claude Code — an **independent sub-agent** (general-purpose agent, Claude Opus 5.5) that did not write the code.

**Exact prompt to the reviewer (written by the developer agent, given verbatim):**

> You are an independent senior reviewer. You did NOT write this code. Perform a code review of a static personal website repository and report findings. You must NOT modify, create, delete or format any file in the repository, must NOT run git commands that change state (no commit, checkout, reset, stash, push), and must NOT run scripts that write into the repo (do NOT run scripts/build-html.js without --check, scripts/process-photos.js, scripts/build-release.js, scripts/test-site.js, scripts/check-live.js, scripts/evidence-test-defects.js — they write files). Read-only commands are fine (reading files, grep, `node scripts/check-i18n.js`, `node scripts/check-contrast.js`, `node scripts/build-html.js --check`, `npx html-validate index.html privacy.html 404.html`, `git log`).
>
> Repository: C:\projects\SE-tsis01-site (Windows; use the Read/Grep/Glob tools; Bash is Git Bash).
>
> Context (read these first): docs/01-requirements.md — functional (FR-01…FR-14) and non-functional (NFR-01…NFR-10) requirements, user stories and acceptance criteria AC-01…AC-19. docs/04-design.md — architecture and design decisions. docs/03-privacy-ethics.md — privacy rules (what must never be published). docs/05-tests.md — what has already been tested (do not just repeat passing tests; look for what they miss). Deployed files (what visitors get): index.html, privacy.html, 404.html, .htaccess, css/style.css, js/i18n.js, js/main.js, js/i18n/{kk,ru,en}.js, assets/. Note: the HTML pages are partly generated by scripts/build-html.js from partials/ and the dictionaries … review the source of truth (partials, dictionaries, scripts) as well as the output. …
>
> Review the code against: 1. Requirements … 2. Security: CSP and headers in .htaccess, XSS/injection risks in JS (innerHTML, URL handling, mailto construction, ?lang= handling), external links, information exposure, anything in the repo that should not be public … 3. Accessibility (WCAG 2.1 AA) … 4. Maintainability … Also look for correctness bugs (edge cases: localStorage blocked, unsupported browsers without <dialog>, very long names in the form, language switch while menu/lightbox open, resize behaviour, 404 page served from a nested URL, file:// usage).
>
> Rules for findings: Verify every finding by reading the actual code (quote the relevant line). Do not report speculative issues … Aim for 8–15 findings, ordered by severity … Do not report things already documented as accepted trade-offs/known limitations in docs …
>
> Output format: RV-NN | Severity | Category | file:line(s) / Problem / Evidence / Impact / Suggestion; then a summary table and a list of things checked and found OK.

(Ellipses "…" mark only list items repeated from the requirements; the full prompt is in the session transcript.)

**Response (complete summary table, verbatim from the reviewer):**

| ID | Severity | Category | Title |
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

Each finding came with quoted code, evidence, impact and a suggestion (full text: `docs/07-code-review.md` and the transcript), plus "checked and found OK": no `innerHTML`, whitelisted `?lang=`, CSP without `unsafe-*`, external links, image metadata, no secrets, focus handling, headings/landmarks, reduced motion.

**Output used:** the findings list. **Problems found:** the developer agent's own first re-check of RV-03 was wrong (cached `main.js`) and was repeated. **Changes made:** nothing until my decisions (E7). **Verification:** developer re-verified RV-01 (no-JS submit → `index.html?name=Test&email=…&message=secret+text`), RV-02 (cookie `__test` on the live site), RV-03, RV-04, RV-05, RV-06 (80 346 bytes), RV-11a, RV-15.

**My evaluation:** TODO(user)

**Screenshot:** TODO(user) (findings table in the chat)

---

## E7 — Refactoring: applying my review decisions (Checkpoint 6) · 05.12.2026

**Tool / model:** Claude Code · Claude Opus 5.5

**Exact prompt:**

> Решения по CHECKPOINT 6:
> ACCEPT: RV-01, RV-02, RV-03, RV-04, RV-05, RV-08, RV-09, RV-10, RV-11(а), RV-12, RV-13, RV-14 и три доп. замечания (interest-cohort убрать; версионирование CSS/JS для кэша; README/AGENTS — в CP7).
> CORRECT:
> - RV-06: не переписывай требование «под код». Измерь, сколько JS реально передаётся пользователю в сжатом виде (gzip/brotli на InfinityFree) и сколько без сжатия; переформулируй NFR-06 честно: «движок i18n ≤ 30 KB; весь JS ≤ N KB после сжатия» с реальным N и обоснованием (словари = контент 3 языков). Покажи цифры.
> - RV-15: оригиналы raw/ не в репозитории, поэтому их имена с датами и временем походов из публичных photos.md/photos.json убери (это лишняя информация о том, когда и где я был); строку про согласие брата обнови на «получено 05.12.2026».
> REJECT:
> - RV-07: задумано. После вершины («Планы») посетитель спускается в базовый лагерь, чтобы выйти на связь («Контакты») — метафора восхождения. На мобильном подпись не показываем намеренно: она перекрывала бы контент, прогресс виден по полосе.
> - RV-11(б,в): редкие случаи — язык сохраняется в ?lang= в URL, сообщение ограничено 2000 символами.
> Примени, прогони все тесты локально и на живом сайте, заполни docs/07-code-review.md (находка → решение → моя причина → доказательство/коммит), закоммить, запушь, пересобери zip.
>
> Мой Android проверен: Vivo X300 Pro, Chrome — живой сайт, языки, фото, меню — всё работает. Убери TODO(user) про мой Android в 05-tests.md.

**Response (essence):** measured JS live (InfinityFree serves Brotli): 81 KB raw / 27.1 KB gzip / 22.9 KB Brotli, 29.3 KB transferred → NFR-06 restated "engine ≤ 30 KB raw; all JS ≤ 32 KB transferred compressed" with rationale and a requirement change log. Refactored `main.js` (per-feature readiness classes, isolated init, focus-out menu, announced form status, link-based lightbox with live caption), header DOM order = visual order, footer links, lang-marked noscript partial, `.htaccess` folder rules with a test server that reads only `.htaccess`, strict build (missing marker / non-leaf / unknown placeholder → error), cache-busting `?v=` hashes, key extraction from `main.js`, private photo mapping; tests extended; mutation evidence; `docs/07-code-review.md`.

**Output used:** all changes (commit `b6b4444`). **Problems found:** html-validate flagged a new `aria-label` on the footer list; TC-11 stopped blocking `kk.js` after `?v=` URLs; TC-07 timing in Edge; shell heredocs stripped regex backslashes twice. **Changes made:** all fixed without weakening expected values. **Verification:** Chrome + Edge 15/15, html-validate 0, contrast 27/27, 6 mutation checks; production 27/27 after re-upload, JS transferred 30.2 KB.

**My evaluation:** TODO(user)

**Screenshot:** TODO(user) (docs/07 table, test output)

---

## Overall assessment of the AI workflow (by me)

TODO(user) — optional short paragraph (what the AI did well, where I had to correct it, how I verified).
