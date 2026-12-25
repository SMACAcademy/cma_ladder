/** K14 and K15 shared pieces: pairs of divisions, one of which makes a part that the other builds into its product. */
import { isWhole } from '@/engine/math/money';
import type { Rng } from '../rng';

export { rate, signedErrors, twoMarks } from '../C/C22.shared';

export interface Pair {
  /** 'Rotor Division' */
  maker: string;
  /** 'Blower Division' */
  user: string;
  /** 'rotor' */
  part: string;
  parts: string;
  product: string;
  products: string;
}

const pair = (maker: string, user: string, part: string, parts: string, product: string, products: string): Pair => ({ maker: `${maker} Division`, user: `${user} Division`, part, parts, product, products });

const PAIRS: Pair[] = [
  pair('Rotor', 'Blower', 'rotor', 'rotors', 'blower', 'blowers'),
  pair('Cabinet', 'Freezer', 'cabinet', 'cabinets', 'freezer', 'freezers'),
  pair('Valve', 'Boiler', 'valve', 'valves', 'boiler', 'boilers'),
  pair('Cylinder', 'Press', 'cylinder', 'cylinders', 'press', 'presses'),
  pair('Chassis', 'Trailer', 'chassis frame', 'chassis frames', 'trailer', 'trailers'),
  pair('Coil', 'Transformer', 'coil', 'coils', 'transformer', 'transformers'),
  pair('Display', 'Billing Machine', 'display unit', 'display units', 'billing machine', 'billing machines'),
  pair('Shell', 'Suitcase', 'moulded shell', 'moulded shells', 'suitcase', 'suitcases'),
  pair('Bearing', 'Grinder', 'bearing set', 'bearing sets', 'grinder', 'grinders'),
  pair('Tray', 'Cooker', 'steel tray', 'steel trays', 'cooker', 'cookers'),
];
export const pickPair = (rng: Rng): Pair => rng.pick(PAIRS);

/** 'At Kutch Enterprises, the Rotor Division makes rotors. The Blower Division uses one in each blower.' */
export const setting = (firm: string, p: Pair): string => `At ${firm}, the ${p.maker} makes ${p.parts}. The ${p.user} uses one in each ${p.product}.`;

export const whole = (...xs: number[]): boolean => xs.every((x) => isWhole(x) && x > 0);
export const best = (xs: readonly number[]): number => xs.indexOf(Math.max(...xs));
