/** C38 and C39 shared pieces: pairs of divisions, one of which makes a part that the other builds into its product. */
import { isWhole } from '@/engine/math/money';
import type { Rng } from '../rng';

export { rate, signedErrors, twoMarks } from './C22.shared';

export interface Pair {
  /** 'Motor Division' */
  maker: string;
  /** 'Pump Division' */
  user: string;
  /** 'motor' */
  part: string;
  parts: string;
  product: string;
  products: string;
}

const pair = (maker: string, user: string, part: string, parts: string, product: string, products: string): Pair => ({ maker: `${maker} Division`, user: `${user} Division`, part, parts, product, products });

const PAIRS: Pair[] = [
  pair('Motor', 'Pump', 'motor', 'motors', 'pump', 'pumps'),
  pair('Frame', 'Cycle', 'frame', 'frames', 'bicycle', 'bicycles'),
  pair('Battery', 'Lantern', 'battery', 'batteries', 'lantern', 'lanterns'),
  pair('Glass', 'Table', 'glass top', 'glass tops', 'table', 'tables'),
  pair('Gear', 'Mixer', 'gearbox', 'gearboxes', 'mixer', 'mixers'),
  pair('Circuit', 'Meter', 'circuit board', 'circuit boards', 'meter', 'meters'),
  pair('Panel', 'Cupboard', 'steel panel', 'steel panels', 'cupboard', 'cupboards'),
  pair('Compressor', 'Cooler', 'compressor', 'compressors', 'cooler', 'coolers'),
  pair('Seat', 'Scooter', 'seat', 'seats', 'scooter', 'scooters'),
  pair('Burner', 'Stove', 'burner', 'burners', 'stove', 'stoves'),
];
export const pickPair = (rng: Rng): Pair => rng.pick(PAIRS);

/** 'At Kutch Enterprises, the Motor Division makes motors. The Pump Division uses one in each pump.' */
export const setting = (firm: string, p: Pair): string => `At ${firm}, the ${p.maker} makes ${p.parts}. The ${p.user} uses one in each ${p.product}.`;

export const whole = (...xs: number[]): boolean => xs.every((x) => isWhole(x) && x > 0);
