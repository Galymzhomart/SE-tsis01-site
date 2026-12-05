# Deployment to InfinityFree — step by step

Site: **https://galymzhomart.freedev.app** · Hosting account: Active (created by the owner, 05.12.2026)
Release: `release/site-release.zip` built by `node scripts/build-release.js` (41 files: 3 pages, `.htaccess`, `css/`, `js/`, `assets/`).

> Never put the InfinityFree / FTP password into the repository, the report or a screenshot.

## 0. Before uploading (on your computer)

```powershell
node scripts/build-html.js --check     # pages are up to date
node scripts/check-i18n.js             # 3 dictionaries complete
node scripts/test-site.js chrome       # 15/15
node scripts/build-release.js          # → release/site-release.zip
```

Also re-read every statement about photos and personal data in all three languages whenever content or photos change
(automated tests cannot detect a text that is untrue — DEF-16).

## 1. SSL — nothing to do

Free `*.freedev.app` subdomains are protected by InfinityFree's **system-wide wildcard certificate**
(InfinityFree: "Free subdomains no longer support custom SSL certificates and are automatically protected by a system-wide certificate").
Checked on 05.12.2026: `https://galymzhomart.freedev.app` → TLS 1.3, certificate `*.freedev.app` (ZeroSSL), valid until 02.02.2027;
`http://` already redirects to `https://`. Therefore the HTTPS redirect and HSTS in `.htaccess` are **enabled** in this release.

## 2. Open the File Manager

1. https://dash.infinityfree.com → *Accounts* → your account → **File Manager** (opens Monsta FTP in a new tab).
2. Open the folder **`htdocs`**. Only files inside `htdocs` are public.
3. Delete InfinityFree's placeholder files in `htdocs` (e.g. `index2.html` / default `index.html` — the page titled "Welcome to your InfinityFree website"). Do **not** delete the `htdocs` folder itself.

## 3. Upload and extract

1. In `htdocs` click **Upload** → *Upload files* → choose `release/site-release.zip` → wait until 100 %.
2. Right-click `site-release.zip` → **Extract** → destination: the current folder (`htdocs`) → confirm.
   The result must be `htdocs/index.html`, `htdocs/.htaccess`, `htdocs/css/…` — **not** `htdocs/site-release/index.html`.
3. Right-click `site-release.zip` → **Delete** (the archive is not needed on the server).
4. Hidden file check: Monsta FTP hides dot-files by default — enable *Show hidden files* (settings / ⚙) and confirm that `.htaccess` is there.

Alternative if *Extract* is not available: unzip on your computer and drag the **contents** of the folder (all files incl. `.htaccess`) into `htdocs`, or use FileZilla (FTP details are in the InfinityFree client area → *FTP Details*).

## 4. Check the live site (≈ 5 min; changes may need 1–5 minutes and a hard refresh Ctrl+F5)

| # | Check | Expected |
|---|---|---|
| 1 | Open `http://galymzhomart.freedev.app` | Address changes to `https://…`, padlock, the "Alatau" hero (not the InfinityFree welcome page) |
| 2 | Click the padlock → *Connection is secure* → certificate | Issued to `*.freedev.app`, valid |
| 3 | Press ҚАЗ / РУС / ENG on the home page, on `/privacy.html` and on `/abc` (404) | Everything changes; Kazakh letters (Ғалымжомарт Бекмұратов) in the same font as the rest |
| 4 | Open `https://galymzhomart.freedev.app/nope` | The custom "You have left the trail" 404 page with styles |
| 5 | F12 → *Network* → reload → `index.html` → *Response Headers* | `content-security-policy`, `strict-transport-security`, `x-frame-options`, `x-content-type-options`, `referrer-policy` |
| 6 | F12 → *Console* | No red errors (warnings from the InfinityFree anti-bot script are not ours) |
| 7 | Phone: open the site, menu ☰, a photo, the form | Works by touch, no horizontal scroll |
| 8 | Open `https://galymzhomart.freedev.app/content/profile.md` | 404 (file not uploaded) — development files are not public |

Take screenshots of 1, 2, 3 (KK), 4, 5 and the phone → `screenshots/` (git-ignored) for the report (launch evidence).

## 5. If something goes wrong

| Symptom | Cause | Fix |
|---|---|---|
| "Too many redirects" | The hosting proxy does not send `X-Forwarded-Proto` | In `htdocs/.htaccess` put `#` before the 4 lines `RewriteEngine On … RewriteRule …` (the platform already redirects to HTTPS) |
| 500 Internal Server Error | A directive is not allowed on the free plan | Comment out the `<IfModule mod_expires.c>` block, then the `<FilesMatch>` block, one at a time; tell the developer which one |
| Page without styles | Files extracted into a sub-folder | Move the contents up into `htdocs` |
| Still the InfinityFree welcome page | Old placeholder `index.html`/cache | Delete the placeholder, Ctrl+F5, wait a few minutes |
| "Invalid response from server" when extracting over existing files (seen 05.12.2026) | File Manager time-out on overwrite | Upload the zip again and extract; or delete the old files in `htdocs` (except nothing else is needed there) and extract into the empty folder |
| No security headers in DevTools | `mod_headers` disabled | Note it as a hosting limitation in `submission/04_Demo.txt` |

## 6. After a successful launch

Automated live check (real Chrome, passes the anti-bot page): `node scripts/check-live.js` → `docs/evidence/live-check.txt`.


1. Record the launch date, the final commit (`git log --oneline -1`) and the results of §4 in `submission/04_Demo.txt` and `docs/05-tests.md` (TC-16 … TC-20).
2. Run the user test (`docs/06-user-test.md`) on the live site.
3. Tag the submitted release: `git tag -a v1.0 -m "Release submitted"` → `git push origin v1.0` (Checkpoint 7).
