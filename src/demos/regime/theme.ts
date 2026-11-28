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
} as const;

export const MINUS = '−';

export function signed(v: number, digits = 1): string {
  const s = Math.abs(v).toFixed(digits);
  return v < 0 ? `${MINUS}${s}` : s;
}

export type Mode = 'filtered' | 'smoothed';
