// The day, as colour. The page runs along one spectrum that follows the
// painting in the hero: noon (paper and ink) through a warm afternoon and the
// gold of late light, then down into a blue dusk and on to midnight (the
// painting's night sky, lit by lanterns). Every token is defined at a handful
// of named stops and interpolated in OKLab, which is perceptually even, so the
// middle of a blend never goes grey or muddy. Pure maths, no DOM:
// scripts/contrast.mjs runs it in Node to prove every text colour clears WCAG
// AA against the background at every position.

/** colour tokens, as hex at the stops and as sRGB 0..255 triplets once mixed */
export const COLOR_KEYS = [
  'void', // page background
  'panel', // raised surfaces: hovered rows, the command bar, code
  'line', // hairlines and borders
  'bone', // primary text
  'dim', // secondary text, body copy
  'faint', // tertiary text: hints, metadata
  'phos', // the accent: the red of the gate by day, lantern light after dark
  'ice', // the cool accent: lake water by day, moonlit snow after dark
  'shadow', // what shadows are made of
  'edge', // the hairline around the dark instrument screens
  'sel', // selection background
  'selInk', // selection text
] as const;
export type ColorKey = (typeof COLOR_KEYS)[number];

export const NUM_KEYS = [
  'grain', // paper grain opacity
  'shadowA', // shadow strength
  'edgeA', // opacity of that hairline
  'screenShadowA', // their drop shadow
  'ink', // 0: light on dark (lit), 1: dark ink on paper
] as const;
export type NumKey = (typeof NUM_KEYS)[number];

export type StopDef = { name: string; at: number } & Record<ColorKey, string> & Record<NumKey, number>;
export type RGB = [number, number, number];
export type Palette = { colors: Record<ColorKey, RGB>; nums: Record<NumKey, number> };

/**
 * Position 0 is noon, 1 is midnight; time of day runs linearly between them.
 * Two stops share a position at sunset: that is the one place the text flips
 * from dark ink to light, and the background drops with it, because no
 * background exists that both dark and light text can read on (WCAG's middle
 * grey is unreadable either way). The flip is crossfaded in time, not space.
 */
export const STOPS: StopDef[] = [
  {
    // paper, ink, and the red of the gate in the shallows
    name: 'noon',
    at: 0,
    void: '#f8f1e4',
    panel: '#f0e7d6',
    line: '#dfd3bf',
    bone: '#1e2528',
    dim: '#4d5859',
    faint: '#7b827c',
    phos: '#ad3a1b',
    ice: '#1f5d63',
    shadow: '#2a3336',
    edge: '#2a3336',
    sel: '#ad3a1b',
    selInk: '#f8f1e4',
    grain: 0.045,
    shadowA: 0.16,
    edgeA: 0.12,
    screenShadowA: 0.32,
    ink: 1,
  },
  {
    name: 'afternoon',
    at: 0.25,
    void: '#f6ead6',
    panel: '#eee0c8',
    line: '#dccbb0',
    bone: '#22221f',
    dim: '#54534b',
    faint: '#827c6e',
    phos: '#a5351a',
    ice: '#235a60',
    shadow: '#33291c',
    edge: '#33291c',
    sel: '#a5351a',
    selInk: '#f6ead6',
    grain: 0.045,
    shadowA: 0.18,
    edgeA: 0.14,
    screenShadowA: 0.36,
    ink: 1,
  },
  {
    // the paper warms as the snow takes the alpenglow
    name: 'late light',
    at: 0.42,
    void: '#f1cfa6',
    panel: '#eac49a',
    line: '#d6aa7d',
    bone: '#2a1a10',
    dim: '#58392a',
    faint: '#7d5a45',
    phos: '#86260f',
    ice: '#1d4650',
    shadow: '#4a2a14',
    edge: '#4a2a14',
    sel: '#86260f',
    selInk: '#f1cfa6',
    grain: 0.05,
    shadowA: 0.22,
    edgeA: 0.2,
    screenShadowA: 0.42,
    ink: 1,
  },
  {
    // the valley drops into blue shadow; the first lantern is lit
    name: 'sunset',
    at: 0.42,
    void: '#3b3566',
    panel: '#453f72',
    line: '#5d578a',
    bone: '#fff1e6',
    dim: '#e0d0dc',
    faint: '#b3a3c0',
    phos: '#ffcf8f',
    ice: '#d5e3f5',
    shadow: '#141230',
    edge: '#ffffff',
    sel: '#ffcf8f',
    selInk: '#2a2550',
    grain: 0.05,
    shadowA: 0.5,
    edgeA: 0.12,
    screenShadowA: 0.5,
    ink: 0,
  },
  {
    name: 'dusk',
    at: 0.5,
    void: '#262d58',
    panel: '#2f3764',
    line: '#474f7c',
    bone: '#faece2',
    dim: '#d3c8d6',
    faint: '#9f9bb8',
    phos: '#ffc681',
    ice: '#cfdcf2',
    shadow: '#0c1030',
    edge: '#ffffff',
    sel: '#ffc681',
    selInk: '#1d2348',
    grain: 0.05,
    shadowA: 0.55,
    edgeA: 0.1,
    screenShadowA: 0.55,
    ink: 0,
  },
  {
    name: 'night',
    at: 0.75,
    void: '#111a36',
    panel: '#182242',
    line: '#2c385c',
    bone: '#ece4d6',
    dim: '#afb2c2',
    faint: '#7c829c',
    phos: '#f5b673',
    ice: '#c3d3ec',
    shadow: '#000000',
    edge: '#ffffff',
    sel: '#f5b673',
    selInk: '#111a36',
    grain: 0.05,
    shadowA: 0.7,
    edgeA: 0.09,
    screenShadowA: 0.6,
    ink: 0,
  },
  {
    // the night sky of the painting, and lantern light for the accent
    name: 'midnight',
    at: 1,
    void: '#0a1124',
    panel: '#10182e',
    line: '#222c48',
    bone: '#e4ddce',
    dim: '#9c9eac',
    faint: '#6d7289',
    phos: '#f0b46e',
    ice: '#bfd0ea',
    shadow: '#000000',
    edge: '#ffffff',
    sel: '#f0b46e',
    selInk: '#0a1124',
    grain: 0.05,
    shadowA: 0.8,
    edgeA: 0.08,
    screenShadowA: 0.55,
    ink: 0,
  },
];

export const MIDNIGHT = STOPS[STOPS.length - 1];
/** where the text flips from dark ink to light */
export const SUNSET = STOPS.find((s) => s.name === 'sunset')!.at;

// ------------------------------------------------------------------ colour maths
export type Lab = [number, number, number];

const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const fromLin = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

export function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: RGB) {
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

/** sRGB 0..255 to OKLab (Björn Ottosson, 2020) */
export function rgbToLab([R, G, B]: RGB): Lab {
  const r = toLin(R / 255);
  const g = toLin(G / 255);
  const b = toLin(B / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** OKLab to sRGB 0..255, clipped to the gamut */
export function labToRgb([L, a, b]: Lab): RGB {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return lin.map((c) => Math.round(255 * Math.min(1, Math.max(0, fromLin(Math.min(1, Math.max(0, c))))))) as RGB;
}

/** WCAG 2 relative luminance */
export function luminance([R, G, B]: RGB) {
  return 0.2126 * toLin(R / 255) + 0.7152 * toLin(G / 255) + 0.0722 * toLin(B / 255);
}

export function contrast(a: RGB, b: RGB) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// ------------------------------------------------------------------ the spectrum
type LabStop = { at: number; labs: Record<ColorKey, Lab>; nums: Record<NumKey, number> };

const LAB_STOPS: LabStop[] = STOPS.map((s) => ({
  at: s.at,
  labs: Object.fromEntries(COLOR_KEYS.map((k) => [k, rgbToLab(hexToRgb(s[k]))])) as Record<ColorKey, Lab>,
  nums: Object.fromEntries(NUM_KEYS.map((k) => [k, s[k]])) as Record<NumKey, number>,
}));

/** The palette at position p (0 noon … 1 midnight), mixed in OKLab. */
export function labsAt(p: number): { labs: Record<ColorKey, Lab>; nums: Record<NumKey, number> } {
  const x = Math.min(1, Math.max(0, p));
  // the last stop at or before x: at the sunset seam the later (dark) stop wins
  let i = 0;
  while (i < LAB_STOPS.length - 1 && LAB_STOPS[i + 1].at <= x) i++;
  const a = LAB_STOPS[i];
  const b = LAB_STOPS[Math.min(i + 1, LAB_STOPS.length - 1)];
  const t = b.at > a.at ? (x - a.at) / (b.at - a.at) : 0;
  return mixLabs(a, b, t);
}

export function mixLabs(
  a: { labs: Record<ColorKey, Lab>; nums: Record<NumKey, number> },
  b: { labs: Record<ColorKey, Lab>; nums: Record<NumKey, number> },
  t: number,
) {
  const labs = {} as Record<ColorKey, Lab>;
  const nums = {} as Record<NumKey, number>;
  for (const k of COLOR_KEYS) {
    const p = a.labs[k];
    const q = b.labs[k];
    labs[k] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  }
  for (const k of NUM_KEYS) nums[k] = a.nums[k] + (b.nums[k] - a.nums[k]) * t;
  return { labs, nums };
}

export function toPalette(m: { labs: Record<ColorKey, Lab>; nums: Record<NumKey, number> }): Palette {
  const colors = {} as Record<ColorKey, RGB>;
  for (const k of COLOR_KEYS) colors[k] = labToRgb(m.labs[k]);
  return { colors, nums: m.nums };
}

export const paletteAt = (p: number) => toPalette(labsAt(p));

// ------------------------------------------------------------------ time of day
/** minutes past midnight at position p: noon (720) to midnight (1440) */
export const minutesAt = (p: number) => 720 + Math.min(1, Math.max(0, p)) * 720;
export const positionAt = (minutes: number) => Math.min(1, Math.max(0, (minutes - 720) / 720));

export function clockAt(p: number) {
  const m = Math.round(minutesAt(p)) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** the three hours the paintings were made at, and where each sits on the spectrum */
export const HOURS = [
  ['day', 0],
  ['dusk', 0.5],
  ['night', 1],
] as const;
export type Hour = (typeof HOURS)[number][0];
/** which of the three the page is nearest at p */
export const hourAt = (p: number): Hour => (p < 0.25 ? 'day' : p < 0.7 ? 'dusk' : 'night');

/** the name of the stretch of day at p */
export function partOfDay(p: number) {
  if (p < 0.12) return 'noon';
  if (p < 0.34) return 'afternoon';
  if (p < SUNSET) return 'late light';
  if (p < 0.6) return 'dusk';
  if (p < 0.9) return 'night';
  return 'midnight';
}
