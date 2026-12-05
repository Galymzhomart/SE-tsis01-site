# AI Usage Log

Platform used: **Claude Code** (CLI agent, Windows/PowerShell), model **Claude Opus 5.5** (`claude-opus-5-5`).
Exact initial prompt: `docs/00-initial-prompt.md`. Full exchanges with screenshots: `submission/03_AI_Evidence.html`.

| # | Date | Tool / model | Type | Prompt summary | Output used | Problems found | Changes made | Verification |
|---|---|---|---|---|---|---|---|---|
| 1 | 2026-12-05 | Claude Code / Claude Opus 5.5 | planning | Master prompt (docs/00) + environment notes (Windows, no Python → Node; `screenshots/` git-ignored). Read assignment PDF, produce Checkpoint 1: requirements, backlog, privacy/ethics, content inventory, profile template, git init. | `docs/01-requirements.md` (14 FR, 10 NFR, 8 US, 19 AC), `docs/02-backlog.md`, `docs/03-privacy-ethics.md`, `docs/content-inventory.md`, `content/profile.md` template, `.gitignore` | PDF could not be rendered as images (no poppler) → text extracted with Node `pdf-parse`. Altitude order of camps is not monotonic (Big Almaty Lake < Talgar Pass). Facts about the student unknown → `TODO(user)`. | Tooling switched to Node; course PDF and root prompt copy git-ignored (copyright / duplication). | Manual comparison of requirements with PDF tasks T1–T2; `cmp` confirms prompt copy is verbatim. TODO(user): student review. |
