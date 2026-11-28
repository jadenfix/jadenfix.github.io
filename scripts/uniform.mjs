// Holds the site to one palette and one image format.
// Run: node --experimental-strip-types scripts/uniform.mjs
//
// 1. Colour. The page palette lives in src/palette.ts and the demos' in
//    src/demos/ink.ts. Nothing else under src names a colour, and the values
//    pinned in src/index.css match them.
// 2. Images. Every raster under public is WebP (the link-preview card is the
//    one exception: previews do not reliably take WebP).
// 3. Paintings. Every scene in src/Sheet.tsx is there by day and at night, at
//    one size, and nothing in public/media/art is left unused.
// Exits non-zero, naming each thing out of line.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { MIDNIGHT, hexToRgb } from '../src/palette.ts';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), 'utf8');
const walk = (dir) =>
  readdirSync(join(root, dir)).flatMap((f) => {
    const p = join(dir, f);
    return statSync(join(root, p)).isDirectory() ? walk(p) : [p];
  });

const problems = [];
const bad = (msg) => problems.push(msg);

// ---- 1. colour -------------------------------------------------------------
const PAGE = ['void', 'panel', 'line', 'bone', 'dim', 'faint', 'phos', 'ice'];
const inkSrc = read('src/demos/ink.ts');
const ink = Object.fromEntries(PAGE.map((k) => [k, MIDNIGHT[k]]));
for (const [, k, hex] of inkSrc.matchAll(/^\s+(\w+): '(#[0-9a-f]{6})'/gm)) ink[k] = hex;
for (const k of PAGE) if (!new RegExp(`\\b${k}: MIDNIGHT\\.${k}\\b`).test(inkSrc)) bad(`src/demos/ink.ts: ${k} should be MIDNIGHT.${k}`);

const css = read('src/index.css');
const triplet = (hex) => hexToRgb(hex).join(' ');
const block = (selector) => {
  const at = css.indexOf(selector);
  if (at < 0) return bad(`src/index.css: no "${selector}" block`), '';
  return css.slice(at, css.indexOf('}', at));
};
const pinned = (name, body, keys) => {
  for (const k of keys) {
    const m = body.match(new RegExp(`--c-${k}: ([0-9 ]+);`));
    if (!m) bad(`src/index.css ${name}: --c-${k} is missing`);
    else if (m[1] !== triplet(ink[k])) bad(`src/index.css ${name}: --c-${k} is ${m[1]}, the palette says ${triplet(ink[k])} (${ink[k]})`);
  }
};
pinned('.screen', block('.screen-vars, .screen {'), PAGE);
pinned(':root (the midnight default)', block(':root {\n    --c-void'), PAGE);
pinned(':root (demo steps)', block(':root {\n  --c-well'), ['well', 'rule', 'mute', 'red', 'green']);

// a colour written out anywhere else. Opaque black inside a mask is not a colour.
const LITERAL = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\(\s*\d+[, ]\s*\d+[, ]\s*\d+/g;
const OWNERS = new Set(['src/palette.ts', 'src/demos/ink.ts']);
// the paper lanterns in the hero burn their own colour
const CSS_OK = new Set(['#ffd9a0', '#f3a253', 'rgb(255 178 96', 'rgb(255 196 120', 'rgb(255 170 90']);
for (const f of walk('src')) {
  if (!/\.(ts|tsx|css)$/.test(f) || OWNERS.has(f)) continue;
  read(f)
    .split('\n')
    .forEach((line, i) => {
      if (/mask/i.test(line)) return;
      for (const [hit] of line.matchAll(LITERAL)) {
        if (f.endsWith('.css') && CSS_OK.has(hit)) continue;
        bad(`${f}:${i + 1}: ${hit} is written out here; use the palette (src/palette.ts, src/demos/ink.ts)`);
      }
    });
}

// ---- 2. images -------------------------------------------------------------
const CARD = 'public/media/lake-card.jpg';
const files = walk('public');
for (const f of files) if (/\.(jpe?g|png|gif|avif|bmp)$/i.test(f) && f !== CARD) bad(`${f}: every image is WebP`);

// ---- 3. paintings ----------------------------------------------------------
/** pixel size of a WebP, from its header */
function webpSize(p) {
  const b = readFileSync(join(root, p));
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') {
    const v = b.readUInt32LE(21);
    return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)];
  }
  return [0, 0];
}
const sheet = read('src/Sheet.tsx');
const scenes = [...sheet.slice(sheet.indexOf('const SCENES'), sheet.indexOf('} as const')).matchAll(/^\s+(\w+): '/gm)].map((m) => m[1]);
const art = new Set(files.filter((f) => f.startsWith('public/media/art/')).map((f) => relative('public/media/art', f)));
for (const s of scenes) {
  for (const hour of ['day', 'night']) {
    const name = `${s}-${hour}.webp`;
    if (!art.delete(name)) bad(`public/media/art/${name}: missing (scene "${s}" in src/Sheet.tsx)`);
    else {
      const [w, h] = webpSize(`public/media/art/${name}`);
      if (w !== 1600 || h !== 800) bad(`public/media/art/${name}: ${w}x${h}, paintings are 1600x800`);
    }
  }
}
for (const left of art) bad(`public/media/art/${left}: no scene in src/Sheet.tsx uses it`);
const hero = ['day', 'dusk', 'night'].map((h) => webpSize(`public/media/lake-${h}.webp`).join('x'));
if (new Set(hero).size !== 1) bad(`public/media/lake-*.webp: the three hero sheets differ in size (${hero.join(', ')})`);

if (problems.length) {
  for (const p of problems) console.log(p);
  console.log(`\n${problems.length} out of line`);
  process.exit(1);
}
console.log(`palette: ${Object.keys(ink).length} colours, none written out elsewhere`);
console.log(`images: ${files.filter((f) => f.endsWith('.webp')).length} WebP, 1 link-preview card`);
console.log(`paintings: ${scenes.length} scenes, each by day and at night at 1600x800; hero ${hero[0]} at three hours`);
