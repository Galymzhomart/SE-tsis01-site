'use strict';
/* Builds release/site-release.zip for InfinityFree "Upload → Extract" into htdocs.
   Allow-list: only the files the website needs. Everything else (docs, scripts, content,
   raw photos, node_modules, partials, diagrams, manifests, screenshots) stays out.
   The ZIP writer is ~40 lines on Node's built-in zlib (deflate) — no extra package.
   Usage: node scripts/build-release.js */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'release', 'site-release.zip');
const INCLUDE = ['index.html', 'privacy.html', '404.html', '.htaccess', 'css', 'js', 'assets'];
const EXCLUDE = /(^|\/)(raw|node_modules)(\/|$)|manifest\.json$|\.md$|\.DS_Store$|Thumbs\.db$/;
const FORBIDDEN = /(^|\/)(docs|scripts|content|partials|diagrams|submission|screenshots|node_modules|raw)(\/|$)|\.(md|mmd|pdf|json)$|package/;

function walk(rel) {
  const abs = path.join(ROOT, rel);
  if (fs.statSync(abs).isDirectory()) return fs.readdirSync(abs).sort().flatMap((f) => walk(`${rel}/${f}`));
  return EXCLUDE.test(rel) ? [] : [rel];
}

// CRC-32 (ZIP checksum)
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

function zip(files) {
  const local = [];
  const central = [];
  let offset = 0;
  const now = new Date();
  const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  for (const name of files) {
    const data = fs.readFileSync(path.join(ROOT, name));
    const packed = zlib.deflateRawSync(data, { level: 9 });
    const nameBuf = Buffer.from(name, 'utf8');
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6); // UTF-8 names
    head.writeUInt16LE(8, 8); head.writeUInt16LE(dosTime, 10); head.writeUInt16LE(dosDate, 12);
    head.writeUInt32LE(crc32(data), 14); head.writeUInt32LE(packed.length, 18); head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(nameBuf.length, 26);
    local.push(head, nameBuf, packed);
    const dir = Buffer.alloc(46);
    dir.writeUInt32LE(0x02014b50, 0); dir.writeUInt16LE(20, 4); dir.writeUInt16LE(20, 6); dir.writeUInt16LE(0x0800, 8);
    dir.writeUInt16LE(8, 10); dir.writeUInt16LE(dosTime, 12); dir.writeUInt16LE(dosDate, 14);
    dir.writeUInt32LE(crc32(data), 16); dir.writeUInt32LE(packed.length, 20); dir.writeUInt32LE(data.length, 24);
    dir.writeUInt16LE(nameBuf.length, 28); dir.writeUInt32LE(offset, 42);
    central.push(dir, nameBuf);
    offset += head.length + nameBuf.length + packed.length;
  }
  const dirBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(dirBuf.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, dirBuf, end]);
}

const files = INCLUDE.flatMap(walk);
const bad = files.filter((f) => FORBIDDEN.test(f));
if (bad.length) { console.error(`Forbidden files in release: ${bad.join(', ')}`); process.exit(1); }
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const archive = zip(files);
fs.writeFileSync(OUT, archive);
const total = files.reduce((s, f) => s + fs.statSync(path.join(ROOT, f)).size, 0);
console.log(files.map((f) => `  ${f}`).join('\n'));
console.log(`\n${files.length} files, ${(total / 1024).toFixed(0)} KB → ${path.relative(ROOT, OUT)} (${(archive.length / 1024).toFixed(0)} KB)`);
