'use strict';
/* Pre-renders the static HTML pages (no runtime build on the server):
   1. injects shared partials (icons sprite, header, footer) between marker comments;
   2. generates the hero mountain SVG (deterministic, seeded) into index.html;
   3. writes the Russian dictionary text into every data-i18n* element/attribute,
      so the pages are fully readable without JavaScript.
   Usage: node scripts/build-html.js          — update files
          node scripts/build-html.js --check  — exit 1 if any page is out of date */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// Per-page link bases: 404.html can be served at any URL, so it needs root-absolute links.
// `markers` lists every <!-- name:start/end --> block the page must contain (RV-14).
const SHARED = ['icons', 'noscript', 'shared-header', 'shared-footer'];
const PAGES = {
  'index.html': {
    vars: { home: '', root: '' },
    markers: [...SHARED, 'hero-svg', 'portrait', 'photos-education', 'photos-mountains', 'photos-karniznyi', 'gallery-trails', 'gallery-stars']
  },
  'privacy.html': { vars: { home: 'index.html', root: '' }, markers: SHARED },
  '404.html': { vars: { home: '/index.html', root: '/' }, markers: SHARED }
};
// Static files referenced from the pages get ?v=<content hash>, so a new deploy is never
// mixed with yesterday's cached CSS/JS (review note on caching).
const VERSIONED = /((?:href|src)=")(\/?)(css\/style\.css|js\/[\w/.-]+\.js)(?:\?v=[0-9a-f]+)?"/g;

function loadDictionary(lang) {
  const sandbox = { window: {} };
  vm.runInNewContext(read(`js/i18n/${lang}.js`), sandbox);
  return sandbox.window.I18N[lang];
}

const escapeText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttr = (s) => escapeText(s).replace(/"/g, '&quot;');

// Replace the content between <!-- name:start --> and <!-- name:end -->.
// A missing marker is an error (it used to be silently skipped — RV-14).
function inject(html, name, content, file) {
  const re = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!re.test(html)) throw new Error(`${file}: marker <!-- ${name}:start/end --> not found`);
  return html.replace(re, (m, start, end) => `${start}\n  ${content.trim()}\n  ${end}`);
}

// {{var}} placeholders in partials; an unknown name is an error, not the text "undefined".
function fillVars(template, vars, file) {
  return template.replace(/\{\{(\w+)\}\}/g, (m, key) => {
    if (vars[key] === undefined) throw new Error(`${file}: unknown placeholder {{${key}}}`);
    return vars[key];
  });
}

const contentHash = (rel) => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').slice(0, 8);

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
  // At runtime i18n.js sets textContent, which would delete child elements, so a
  // data-i18n element with children is an error (RV-14).
  const declared = [...html.matchAll(/\sdata-i18n="([^"]+)"/g)].length;
  let filled = 0;
  html = html.replace(/(<([a-z0-9]+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g,
    (m, open, tag, key, _old, close) => { filled++; return `${open}${escapeText(get(key))}${close}`; });
  if (filled !== declared) {
    const leafKeys = new Set([...html.matchAll(/\sdata-i18n="([^"]+)"[^>]*>[^<]*<\//g)].map((m) => m[1]));
    const nonLeaf = [...html.matchAll(/\sdata-i18n="([^"]+)"/g)].map((m) => m[1]).filter((k) => !leafKeys.has(k));
    throw new Error(`${file}: data-i18n on elements with child elements: ${[...new Set(nonLeaf)].join(', ')}`);
  }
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
function readManifest(group) {
  const file = path.join(ROOT, 'assets', 'img', group, 'manifest.json');
  const photos = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  if (!photos.length) throw new Error(`no photos for "${group}" — run node scripts/process-photos.js`);
  return photos;
}

// Every photo's alt text lives in the dictionaries as "photo.<id>.alt" (3 languages);
// syncText() fails the build if the Russian key is missing.
const picture = (group, photo) =>
  `<picture><source srcset="assets/img/${group}/${photo.id}.webp" type="image/webp">` +
  `<img src="assets/img/${group}/${photo.id}.jpg" width="${photo.width}" height="${photo.height}" ` +
  `loading="lazy" decoding="async" alt="" data-i18n-alt="photo.${photo.id}.alt"></picture>`;

// A thumbnail is a real link to the photo: without JavaScript or <dialog> it simply
// opens the image; js/main.js turns it into the lightbox (RV-10). data-gallery groups the arrows.
const photoLink = (group, photo, cls = 'gallery__item') =>
  `<li class="${cls}"><a class="gallery__open" href="assets/img/${group}/${photo.id}.jpg" data-gallery="${group}">` +
  `${picture(group, photo)}</a></li>`;

const galleryHtml = (group) =>
  `<ul class="gallery__grid">\n            ${readManifest(group).map((p) => photoLink(group, p)).join('\n            ')}\n          </ul>`;

// Photo strip inside a content block (mountains feature, Karniznyi story, education).
function stripHtml(group) {
  const photos = readManifest(group);
  return `<ul class="photo-strip photo-strip--${photos.length}">\n            ` +
    `${photos.map((p) => photoLink(group, p, 'photo-strip__item')).join('\n            ')}\n          </ul>`;
}

const portraitHtml = () => `<figure class="portrait">${picture('portrait', readManifest('portrait')[0])}</figure>`;

function build() {
  const ru = loadDictionary('ru');
  const partials = {
    icons: read('partials/icons.svg'),
    noscript: read('partials/noscript.html'),
    'shared-header': read('partials/header.html'),
    'shared-footer': read('partials/footer.html')
  };
  const generated = {
    'hero-svg': heroSvg,
    portrait: portraitHtml,
    'photos-education': () => stripHtml('education'),
    'photos-mountains': () => stripHtml('mountains'),
    'photos-karniznyi': () => stripHtml('karniznyi'),
    'gallery-trails': () => galleryHtml('trails'),
    'gallery-stars': () => galleryHtml('stars')
  };
  const out = {};
  for (const [file, { vars, markers }] of Object.entries(PAGES)) {
    let html = read(file);
    for (const name of markers) {
      const content = partials[name] !== undefined ? fillVars(partials[name], vars, file) : generated[name]();
      html = inject(html, name, content, file);
    }
    html = html.replace(VERSIONED, (m, attr, slash, rel) => `${attr}${slash}${rel}?v=${contentHash(rel)}"`);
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
