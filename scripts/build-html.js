'use strict';
/* Pre-renders the static HTML pages (no runtime build on the server):
   1. injects shared partials (icons sprite, header, footer) between marker comments;
   2. generates the hero mountain SVG (deterministic, seeded) into index.html;
   3. writes the Russian dictionary text into every data-i18n* element/attribute,
      so the pages are fully readable without JavaScript.
   Usage: node scripts/build-html.js          — update files
          node scripts/build-html.js --check  — exit 1 if any page is out of date */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// Per-page link bases: 404.html can be served at any URL, so it needs root-absolute links.
const PAGES = {
  'index.html': { home: '', root: '' },
  'privacy.html': { home: 'index.html', root: '' },
  '404.html': { home: '/index.html', root: '/' }
};

function loadDictionary(lang) {
  const sandbox = { window: {} };
  vm.runInNewContext(read(`js/i18n/${lang}.js`), sandbox);
  return sandbox.window.I18N[lang];
}

const escapeText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttr = (s) => escapeText(s).replace(/"/g, '&quot;');

function inject(html, name, content) {
  const re = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!re.test(html)) return html;
  return html.replace(re, `$1\n  ${content.trim()}\n  $2`);
}

/* ---------- Hero mountains ---------- */
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Midpoint displacement between hand-placed key points → natural, jagged ridge line.
function ridge(keyPoints, rand, roughness, depth) {
  let pts = keyPoints.map(([x, y]) => [x, y]);
  let amp = roughness;
  for (let d = 0; d < depth; d++) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      next.push([(x0 + x1) / 2, (y0 + y1) / 2 + (rand() - 0.5) * amp], pts[i]);
    }
    pts = next;
    amp /= 2;
  }
  return pts;
}

const fmt = (n) => Math.round(n * 10) / 10;
const toPath = (pts, bottom) =>
  `M${pts.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join('L')}L${pts[pts.length - 1][0]} ${bottom}L${pts[0][0]} ${bottom}Z`;

// Snow caps: for each high local peak, cut the ridge at a level below the peak and
// close the shape with a ragged lower edge.
function snowCaps(pts, threshold, rand) {
  const caps = [];
  let coveredUntil = -Infinity;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    if (py >= threshold || px <= coveredUntil) continue;
    if (!(py <= pts[i - 1][1] && py <= pts[i + 1][1])) continue;
    const level = py + (threshold - py) * 0.4 + 6;
    let l = i; while (l > 0 && pts[l][1] < level) l--;
    let r = i; while (r < pts.length - 1 && pts[r][1] < level) r++;
    const cross = (a, b) => {
      const [x0, y0] = pts[a]; const [x1, y1] = pts[b];
      return [x0 + ((level - y0) / (y1 - y0 || 1)) * (x1 - x0), level];
    };
    const left = cross(l, l + 1);
    const right = cross(r, r - 1);
    const top = pts.slice(l + 1, r);
    const ragged = [];
    const steps = Math.max(3, Math.round((right[0] - left[0]) / 14));
    for (let s = steps - 1; s > 0; s--) {
      const x = left[0] + ((right[0] - left[0]) * s) / steps;
      ragged.push([x, level - (s % 2 ? rand() * 10 + 2 : rand() * 4)]);
    }
    caps.push(`M${[left, ...top, right, ...ragged].map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join('L')}Z`);
    coveredUntil = right[0];
  }
  return caps;
}

function pines(pts, rand, count) {
  const out = [];
  for (let k = 0; k < count; k++) {
    const p = pts[Math.floor(rand() * pts.length)];
    const h = 14 + rand() * 18;
    const w = h * 0.42;
    const [x, y] = [p[0], p[1] + 4];
    // three stacked triangles = Tian Shan spruce silhouette
    out.push(`M${fmt(x)} ${fmt(y - h)}L${fmt(x + w * 0.6)} ${fmt(y - h * 0.55)}L${fmt(x + w * 0.35)} ${fmt(y - h * 0.55)}` +
      `L${fmt(x + w * 0.8)} ${fmt(y - h * 0.2)}L${fmt(x + w * 0.45)} ${fmt(y - h * 0.2)}L${fmt(x + w)} ${fmt(y)}` +
      `L${fmt(x - w)} ${fmt(y)}L${fmt(x - w * 0.45)} ${fmt(y - h * 0.2)}L${fmt(x - w * 0.8)} ${fmt(y - h * 0.2)}` +
      `L${fmt(x - w * 0.35)} ${fmt(y - h * 0.55)}L${fmt(x - w * 0.6)} ${fmt(y - h * 0.55)}Z`);
  }
  return out.join('');
}

function heroSvg() {
  const rand = mulberry32(1690); // seed = Medeu altitude, keeps the drawing stable between builds
  const H = 520;
  const far = ridge([[0, 320], [120, 280], [220, 240], [300, 262], [390, 180], [460, 215], [540, 140], [600, 165],
    [660, 100], [720, 160], [790, 130], [860, 190], [940, 155], [1010, 205], [1090, 170], [1170, 230], [1260, 195],
    [1350, 250], [1440, 225]], rand, 34, 3);
  const mid = ridge([[0, 360], [90, 330], [180, 290], [260, 315], [340, 265], [430, 300], [520, 250], [600, 290],
    [700, 240], [780, 285], [880, 245], [960, 300], [1050, 260], [1140, 310], [1230, 270], [1330, 320], [1440, 290]],
  rand, 26, 3);
  const near = ridge([[0, 410], [110, 380], [230, 400], [340, 360], [460, 395], [580, 355], [700, 390], [820, 350],
    [950, 385], [1080, 345], [1200, 380], [1320, 355], [1440, 375]], rand, 18, 3);
  const front = ridge([[0, 470], [140, 450], [300, 465], [460, 440], [620, 462], [780, 445], [940, 468], [1100, 448],
    [1260, 462], [1440, 452]], rand, 10, 3);

  const stars = [];
  for (let i = 0; i < 70; i++) {
    const cls = i % 7 === 0 ? ' class="star star--twinkle"' : ' class="star"';
    stars.push(`<circle${cls} cx="${fmt(rand() * 1440)}" cy="${fmt(rand() * 330)}" r="${fmt(0.5 + rand() * 1.2)}" opacity="${fmt(0.35 + rand() * 0.6)}"/>`);
  }

  return `<svg class="hero__scene" viewBox="0 0 1440 ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="dawn" cx="0.46" cy="0.5" r="0.5">
            <stop offset="0" stop-color="#FF9F6B" stop-opacity="0.42"/>
            <stop offset="1" stop-color="#FF9F6B" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <g class="hero__stars">${stars.join('')}</g>
        <ellipse cx="660" cy="250" rx="620" ry="170" fill="url(#dawn)"/>
        <g class="ridge ridge--far" data-depth="0.3"><path d="${toPath(far, H)}"/><path class="snow" d="${snowCaps(far, 205, rand).join('')}"/></g>
        <g class="ridge ridge--mid" data-depth="0.2"><path d="${toPath(mid, H)}"/><path class="snow snow--soft" d="${snowCaps(mid, 262, rand).join('')}"/></g>
        <g class="ridge ridge--near" data-depth="0.1"><path d="${toPath(near, H)}"/></g>
        <g class="ridge ridge--front"><path d="${toPath(front, H)}"/><path d="${pines(front, rand, 34)}"/></g>
      </svg>`;
}

/* ---------- Default (Russian) text ---------- */
function syncText(html, dict, file) {
  const missing = [];
  const get = (key) => {
    if (!(key in dict)) { missing.push(key); return ''; }
    return dict[key];
  };
  // Leaf elements only: <tag ... data-i18n="key" ...>text</tag> without nested tags.
  html = html.replace(/(<([a-z0-9]+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g,
    (m, open, tag, key, _old, close) => `${open}${escapeText(get(key))}${close}`);
  // Attributes: data-i18n-alt / -aria-label / -placeholder / -content fill the real attribute.
  html = html.replace(/<[a-z0-9]+\b[^>]*\sdata-i18n-(?:alt|aria-label|placeholder|content)="[^"]+"[^>]*>/g, (tag) => {
    let result = tag;
    for (const [binding, attr, key] of tag.matchAll(/\sdata-i18n-(alt|aria-label|placeholder|content)="([^"]+)"/g)) {
      const value = ` ${attr}="${escapeAttr(get(key))}"`;
      const existing = new RegExp(`\\s${attr}="[^"]*"`);
      result = existing.test(result) ? result.replace(existing, () => value) : result.replace(binding, () => value + binding);
    }
    return result;
  });
  if (missing.length) throw new Error(`${file}: keys missing in ru.js: ${[...new Set(missing)].join(', ')}`);
  return html;
}

/* ---------- Photos (from scripts/process-photos.js manifests) ---------- */
function readManifest(gallery) {
  const file = path.join(ROOT, 'assets', 'img', gallery, 'manifest.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
}

// Every photo's alt text lives in the dictionaries as "photo.<id>.alt" (3 languages);
// syncText() fails the build if the Russian key is missing.
const picture = (group, photo) =>
  `<picture><source srcset="assets/img/${group}/${photo.id}.webp" type="image/webp">` +
  `<img src="assets/img/${group}/${photo.id}.jpg" width="${photo.width}" height="${photo.height}" ` +
  `loading="lazy" decoding="async" alt="" data-i18n-alt="photo.${photo.id}.alt"></picture>`;

// A thumbnail is a button that opens the lightbox (js/main.js); data-gallery groups the arrows.
const photoButton = (group, photo, cls = 'gallery__item') =>
  `<li class="${cls}"><button type="button" class="gallery__open" data-gallery="${group}">` +
  `${picture(group, photo)}</button></li>`;

// Gallery: grid of photos, or decorative empty frames + a short note when there are none.
function galleryHtml(group) {
  const photos = readManifest(group);
  if (!photos.length) {
    return `<div class="gallery__empty">
            <ul class="gallery__slots" aria-hidden="true"><li></li><li></li><li></li></ul>
            <p data-i18n="gallery.${group}.empty"></p>
          </div>`;
  }
  return `<ul class="gallery__grid">\n            ${photos.map((p) => photoButton(group, p)).join('\n            ')}\n          </ul>`;
}

// Photo strip inside a content block (mountains feature, Karniznyi story, education).
function stripHtml(group) {
  const photos = readManifest(group);
  if (!photos.length) return '';
  return `<ul class="photo-strip photo-strip--${photos.length}">\n            ` +
    `${photos.map((p) => photoButton(group, p, 'photo-strip__item')).join('\n            ')}\n          </ul>`;
}

function portraitHtml() {
  const [photo] = readManifest('portrait');
  if (!photo) {
    return `<div class="portrait portrait--empty" aria-hidden="true">
              <svg class="icon" focusable="false"><use href="#i-mountain"></use></svg>
            </div>`;
  }
  return `<figure class="portrait">${picture('portrait', photo)}</figure>`;
}

function build() {
  const ru = loadDictionary('ru');
  const icons = read('partials/icons.svg');
  const header = read('partials/header.html');
  const footer = read('partials/footer.html');
  const hero = heroSvg();
  const out = {};
  for (const [file, vars] of Object.entries(PAGES)) {
    const fill = (tpl) => tpl.replace(/\{\{(\w+)\}\}/g, (m, k) => vars[k]);
    let html = read(file);
    html = inject(html, 'icons', icons);
    html = inject(html, 'shared-header', fill(header));
    html = inject(html, 'shared-footer', fill(footer));
    html = inject(html, 'hero-svg', hero);
    html = inject(html, 'portrait', portraitHtml());
    for (const group of ['education', 'mountains', 'karniznyi']) html = inject(html, `photos-${group}`, stripHtml(group));
    html = inject(html, 'gallery-trails', galleryHtml('trails'));
    html = inject(html, 'gallery-stars', galleryHtml('stars'));
    html = syncText(html, ru, file);
    out[file] = html;
  }
  return out;
}

const check = process.argv.includes('--check');
const pages = build();
let stale = 0;
for (const [file, html] of Object.entries(pages)) {
  const current = read(file);
  if (current === html) { console.log(`ok       ${file}`); continue; }
  if (check) { stale++; console.log(`STALE    ${file}`); } else {
    fs.writeFileSync(path.join(ROOT, file), html);
    console.log(`updated  ${file}`);
  }
}
if (check && stale) {
  console.error('\nRun "node scripts/build-html.js" to update the pages.');
  process.exit(1);
}
