/** Shared by the written questions on transfer pricing (C38 and C39): pairs of divisions, and the statement helpers of Paper 8. */
import type { Rng } from '@/generators/rng';

export { grab, percentCheck, rupeeCheck, statement, unitCheck, type Row } from '../P08/C22.kit';

export interface Two {
  /** 'Yarn Division' */
  maker: string;
  /** 'Cloth Division' */
  user: string;
  /** 'cone of yarn' */
  part: string;
  parts: string;
  product: string;
  products: string;
}

const two = (maker: string, user: string, part: string, parts: string, product: string, products: string): Two => ({ maker: `${maker} Division`, user: `${user} Division`, part, parts, product, products });
const TWOS: Two[] = [
  two('Engine', 'Mower', 'petrol engine', 'petrol engines', 'lawn mower', 'lawn mowers'),
  two('Tank', 'Geyser', 'tank', 'tanks', 'geyser', 'geysers'),
  two('Blade', 'Fan', 'blade set', 'blade sets', 'fan', 'fans'),
  two('Lens', 'Projector', 'lens', 'lenses', 'projector', 'projectors'),
  two('Wheel', 'Trolley', 'wheel set', 'wheel sets', 'trolley', 'trolleys'),
  two('Heater', 'Iron', 'heating plate', 'heating plates', 'steam iron', 'steam irons'),
  two('Speaker', 'Radio', 'speaker', 'speakers', 'radio', 'radios'),
  two('Drum', 'Washer', 'drum', 'drums', 'washing machine', 'washing machines'),
];
const FIRMS = ['Revati Appliances', 'Sindhu Home Products', 'Chitra Industries', 'Kaveri Engineering', 'Nandini Works', 'Betwa Manufacturing', 'Sharavati Industries', 'Manjira Products'] as const;
export const pickFirm = (rng: Rng): string => rng.pick(FIRMS);
export const pickTwo = (rng: Rng): Two => rng.pick(TWOS);
/** The pair named in a printed question. */
export const twoIn = (text: string): Two => TWOS.find((x) => text.includes(x.maker)) as Two;
export const best = (xs: readonly number[]): number => xs.indexOf(Math.max(...xs));
/** 'the market price and variable cost' */
export const listed = (xs: readonly string[]): string => (xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
