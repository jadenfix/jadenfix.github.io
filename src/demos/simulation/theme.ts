export const C = {
  void: '#0a1124',
  panel: '#10182e',
  line: '#222c48',
  bone: '#e4ddce',
  dim: '#9c9eac',
  faint: '#586080',
  phos: '#f0b46e',
  ice: '#bfd0ea',
  red: '#ec5c52',
  green: '#8fb59a',
} as const;

export const BTN =
  'whitespace-nowrap py-1 transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-phos';

/** signed number with an ASCII minus */
export const sgn = (v: number, d = 2) => `${v > 0 ? '+' : v < 0 ? '-' : ''}${Math.abs(v).toFixed(d)}`;

export interface PanelApi {
  step: () => void;
  reset: () => void;
}
