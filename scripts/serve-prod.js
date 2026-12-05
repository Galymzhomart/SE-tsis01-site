'use strict';
/* Local "production-like" static server for testing. It has NO rules of its own:
   everything is read from .htaccess so the tests check what Apache will enforce (RV-04):
   - every `Header always set NAME "VALUE"` line (not commented out),
   - every `RedirectMatch 404 <regex>` line (whole folders → 404 page),
   - the `<FilesMatch "<regex>">` + `Require all denied` block (file names → 403),
   - `ErrorDocument 404` → 404.html for missing files.
   Usage: node scripts/serve-prod.js [port]   (default 8080) */

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PORT = Number(process.argv[2]) || 8080;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png'
};

const htaccess = fs.readFileSync(path.join(ROOT, '.htaccess'), 'utf8').split('\n').map((l) => l.trim());
const headers = {};
const redirect404 = [];
let filesDenied = null;
htaccess.forEach((line, i) => {
  let m = line.match(/^Header always set ([\w-]+) "(.*)"$/);
  if (m) headers[m[1]] = m[2];
  m = line.match(/^RedirectMatch 404 (\S+)$/);
  if (m) redirect404.push(new RegExp(m[1]));
  m = line.match(/^<FilesMatch "(.+)">$/);
  if (m && htaccess[i + 1] === 'Require all denied') filesDenied = new RegExp(m[1]);
});

function send(res, status, file) {
  res.writeHead(status, { ...headers, 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

http.createServer((req, res) => {
  let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (redirect404.some((re) => re.test(rel))) { send(res, 404, path.join(ROOT, '404.html')); return; }
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(ROOT, rel));
  if (!file.startsWith(ROOT)) { res.writeHead(400); res.end(); return; }
  if (filesDenied && filesDenied.test(path.basename(rel))) { res.writeHead(403, headers); res.end('Forbidden'); return; }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) send(res, 404, path.join(ROOT, '404.html'));
    else send(res, 200, file);
  });
}).listen(PORT, () => {
  console.log(`serve-prod: http://localhost:${PORT}  (from .htaccess: ${Object.keys(headers).length} headers, ` +
    `${redirect404.length} RedirectMatch 404, FilesMatch ${filesDenied ? 'yes' : 'no'})`);
});
