'use strict';
/* Photo pipeline (privacy + performance), driven by content/photos.json:
   assets/img/raw/<group>/<raw file>        (git-ignored originals with EXIF)
     → assets/img/<group>/<id>.webp + .jpg  (longest side ≤ maxSide, ≤ 200 KB each)
     → assets/img/<group>/manifest.json     (id + size, read by scripts/build-html.js)
   sharp drops all metadata (EXIF, GPS, camera, date) unless .withMetadata() is
   called — we never call it, and verify afterwards that nothing is left.
   Group "unpublished" is skipped (no consent / not confirmed).
   Usage: node scripts/process-photos.js */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const RAW = path.join(ROOT, 'assets', 'img', 'raw');
const MAX_BYTES = 200 * 1024;
const { photos } = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'photos.json'), 'utf8'));
// Original file names contain trip dates/times → kept in a git-ignored file (RV-15).
const LOCAL = path.join(ROOT, 'content', 'photos.local.json');
if (!fs.existsSync(LOCAL)) throw new Error('content/photos.local.json (private: photo number → original file name) is missing');
const rawNames = JSON.parse(fs.readFileSync(LOCAL, 'utf8')).files;
photos.forEach((p) => { p.raw = rawNames[p.n]; });

// Auto-rotate (EXIF orientation) and apply the optional crop given as fractions.
async function prepare(file, crop) {
  const { data, info } = await sharp(file).rotate().toBuffer({ resolveWithObject: true });
  if (!crop) return data;
  return sharp(data).extract({
    left: Math.round(crop.left * info.width),
    top: Math.round(crop.top * info.height),
    width: Math.round(crop.width * info.width),
    height: Math.round(crop.height * info.height)
  }).toBuffer();
}

// Lower quality, then size, until the file fits the 200 KB budget.
async function encode(input, format, maxSide) {
  let side = maxSide;
  for (let quality = 80; ; quality -= 8) {
    if (quality < 50) { quality = 72; side = Math.round(side * 0.85); }
    const pipeline = sharp(input).resize({ width: side, height: side, fit: 'inside', withoutEnlargement: true });
    const out = format === 'webp'
      ? await pipeline.webp({ quality }).toBuffer({ resolveWithObject: true })
      : await pipeline.jpeg({ quality, mozjpeg: true, progressive: true }).toBuffer({ resolveWithObject: true });
    if (out.data.length <= MAX_BYTES || side < 400) return out;
  }
}

(async () => {
  const manifests = {};
  for (const photo of photos) {
    if (photo.group === 'unpublished') { console.log(`skip #${photo.n} ${photo.raw} — ${photo.note}`); continue; }
    const src = path.join(RAW, photo.group, photo.raw);
    if (!fs.existsSync(src)) throw new Error(`#${photo.n}: ${src} not found`);
    const dest = path.join(ROOT, 'assets', 'img', photo.group);
    fs.mkdirSync(dest, { recursive: true });

    const before = await sharp(src).metadata();
    const input = await prepare(src, photo.crop);
    const webp = await encode(input, 'webp', photo.maxSide);
    const jpg = await encode(input, 'jpeg', photo.maxSide);
    fs.writeFileSync(path.join(dest, `${photo.id}.webp`), webp.data);
    fs.writeFileSync(path.join(dest, `${photo.id}.jpg`), jpg.data);

    for (const ext of ['jpg', 'webp']) {
      const after = await sharp(path.join(dest, `${photo.id}.${ext}`)).metadata();
      if (after.exif || after.xmp || after.iptc) throw new Error(`${photo.id}.${ext} still contains metadata`);
    }
    (manifests[photo.group] = manifests[photo.group] || []).push({ id: photo.id, width: jpg.info.width, height: jpg.info.height });
    console.log(`#${String(photo.n).padEnd(3)}${photo.group}/${photo.id}: ${before.width}×${before.height}, EXIF ${before.exif ? before.exif.length : 0} B → ` +
      `${jpg.info.width}×${jpg.info.height}, webp ${(webp.data.length / 1024).toFixed(0)} KB, jpg ${(jpg.data.length / 1024).toFixed(0)} KB, metadata 0`);
  }
  for (const [group, list] of Object.entries(manifests)) {
    fs.writeFileSync(path.join(ROOT, 'assets', 'img', group, 'manifest.json'), `${JSON.stringify(list, null, 2)}\n`);
  }
  console.log('\nNext: make sure every "photo.<id>.alt" key exists in kk/ru/en, then run node scripts/build-html.js');
})().catch((err) => { console.error(err.message); process.exit(1); });
