'use strict';
/* Local "production-like" static server for testing:
   - applies every `Header always set NAME "VALUE"` line from .htaccess (not commented),
   - serves 404.html with status 404 for missing files (ErrorDocument 404),
   - denies the same development files as the FilesMatch rule (403),
   - UTF-8 Content-Type for text files.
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

const headers = {};
for (const line of fs.readFileSync(path.join(ROOT, '.htaccess'), 'utf8').split('\n')) {
  const m = line.match(/^\s*Header always set ([\w-]+) "(.*)"\s*$/);
  if (m) headers[m[1]] = m[2];
}
const DENY = /(^\.|\.(md|json|mmd|log)$|^package(-lock)?\.json$)/;

function send(res, status, file) {
  res.writeHead(status, { ...headers, 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

http.createServer((req, res) => {
  let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(ROOT, rel));
  if (!file.startsWith(ROOT)) { res.writeHead(400); res.end(); return; }
  if (rel.split('/').some((part) => DENY.test(part)) || rel.includes('/raw/') || rel.includes('node_modules')) {
    res.writeHead(403, headers); res.end('Forbidden'); return;
  }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) send(res, 404, path.join(ROOT, '404.html'));
    else send(res, 200, file);
  });
}).listen(PORT, () => {
  console.log(`serve-prod: http://localhost:${PORT}  (headers from .htaccess: ${Object.keys(headers).join(', ')})`);
});
