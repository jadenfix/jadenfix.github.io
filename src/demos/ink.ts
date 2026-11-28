import { MIDNIGHT, hexToRgb } from '../palette';

// The one palette every demo draws with.
//
// The demos sit on panels of the painting's night sky at any hour (`.screen`
// in src/index.css), so their canvases, SVG and inline styles take their
// colours from the midnight stop of the page palette, plus the few extra steps
// a chart needs. Nothing under src/demos or src/sim names a colour of its own:
// markup uses the Tailwind tokens of the same names (text-red, bg-rule, …),
// script uses INK and ink(). scripts/uniform.mjs holds all three to this file.
export const INK = {
  // the page's night stop
  void: MIDNIGHT.void,
  panel: MIDNIGHT.panel,
  line: MIDNIGHT.line,
  bone: MIDNIGHT.bone,
  dim: MIDNIGHT.dim,
  faint: MIDNIGHT.faint,
  phos: MIDNIGHT.phos,
  ice: MIDNIGHT.ice,
  // marks that are not text, between the panel and faint
  well: '#161e34', // empty tracks and cells
  rule: '#2f3a5c', // axes, slider tracks, quiet outlines
  mute: '#586080', // dashes and ticks
  // states: failing or bearish, passing
  red: '#ec5c52',
  green: '#8fb59a',
  // the hot core of anything lit, and the inside of a black hole
  glow: '#f4ecdc',
  abyss: '#000000',
} as const;

export type Ink = keyof typeof INK;

/** an INK colour at an opacity, for canvas and inline styles */
export function ink(k: Ink, a: number | string = 1) {
  const [r, g, b] = hexToRgb(INK[k]);
  return `rgba(${r},${g},${b},${typeof a === 'number' ? +a.toFixed(3) : a})`;
}
