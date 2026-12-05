'use strict';
/* Photo pipeline (privacy + performance):
   assets/img/raw/<gallery>/*.{jpg,jpeg,png,webp,tif}  (git-ignored originals)
     → assets/img/<gallery>/<name>.webp + <name>.jpg   (≤ 200 KB each, max 1600 px wide)
     → assets/img/<gallery>/manifest.json              (sizes for width/height attributes)
   sharp drops all metadata (EXIF, GPS, camera, ICC) unless .withMetadata() is called —
   we never call it, and verify afterwards that no EXIF is left.
   Usage: node scripts/process-photos.js            (galleries: portrait, trails, stars) */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const RAW = path.join(ROOT, 'assets', 'img', 'raw');
const GALLERIES = ['portrait', 'trails', 'stars'];
const MAX_BYTES = 200 * 1024;
const MAX_WIDTH = 1600;
const INPUT = /\.(jpe?g|png|webp|tiff?)$/i;

// Slug for file names and i18n keys: "IMG 2041.JPG" → "img-2041"
const slug = (file) => path.basename(file, path.extname(file)).toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Lower quality, then width, until the file fits the budget.
async function encode(input, format) {
  let width = MAX_WIDTH;
  for (let quality = 80; ; quality -= 8) {
    if (quality < 45) { quality = 70; width = Math.round(width * 0.8); }
    const pipeline = sharp(input).rotate().resize({ width, withoutEnlargement: true });
    const out = format === 'webp'
      ? await pipeline.webp({ quality }).toBuffer({ resolveWithObject: true })
      : await pipeline.jpeg({ quality, mozjpeg: true, progressive: true }).toBuffer({ resolveWithObject: true });
    if (out.data.length <= MAX_BYTES || width < 480) return out;
  }
}

async function processGallery(name) {
  const src = path.join(RAW, name);
  const dest = path.join(ROOT, 'assets', 'img', name);
  if (!fs.existsSync(src)) { console.log(`${name}: no folder assets/img/raw/${name}/ — skipped`); return; }
  const files = fs.readdirSync(src).filter((f) => INPUT.test(f)).sort();
  fs.mkdirSync(dest, { recursive: true });
  const manifest = [];

  for (const file of files) {
    const id = slug(file);
    const input = path.join(src, file);
    const before = await sharp(input).metadata();
    const webp = await encode(input, 'webp');
    const jpg = await encode(input, 'jpeg');
    fs.writeFileSync(path.join(dest, `${id}.webp`), webp.data);
    fs.writeFileSync(path.join(dest, `${id}.jpg`), jpg.data);

    const after = await sharp(path.join(dest, `${id}.jpg`)).metadata();
    if (after.exif || after.xmp || after.iptc) throw new Error(`${id}.jpg still contains metadata`);
    manifest.push({ id, width: jpg.info.width, height: jpg.info.height });
    console.log(`${name}/${id}: ${before.width}×${before.height}${before.exif ? ' (EXIF removed)' : ''} → ` +
      `${jpg.info.width}×${jpg.info.height}, webp ${(webp.data.length / 1024).toFixed(0)} KB, jpg ${(jpg.data.length / 1024).toFixed(0)} KB`);
  }
  fs.writeFileSync(path.join(dest, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`${name}: ${manifest.length} photo(s). Add "gallery.${name}.<id>.alt" keys to all three dictionaries, then run: node scripts/build-html.js`);
}

(async () => {
  for (const gallery of GALLERIES) await processGallery(gallery);
})().catch((err) => { console.error(err.message); process.exit(1); });
