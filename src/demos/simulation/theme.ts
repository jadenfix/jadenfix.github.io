import { INK } from '../ink';
export const C = INK;

export const BTN =
  'toggle';

/** signed number with an ASCII minus */
export const sgn = (v: number, d = 2) => `${v > 0 ? '+' : v < 0 ? '-' : ''}${Math.abs(v).toFixed(d)}`;

export interface PanelApi {
  step: () => void;
  reset: () => void;
}
