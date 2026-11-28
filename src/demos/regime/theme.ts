import { INK } from '../ink';
export const C = INK;

export const MINUS = '−';

export function signed(v: number, digits = 1): string {
  const s = Math.abs(v).toFixed(digits);
  return v < 0 ? `${MINUS}${s}` : s;
}

export type Mode = 'filtered' | 'smoothed';
