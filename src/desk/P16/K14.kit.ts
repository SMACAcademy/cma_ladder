/** Shared by the written questions on transfer pricing (K14 and K15): pairs of divisions, and the statement helpers of Paper 8. */
import type { Rng } from '@/generators/rng';

export { grab, percentCheck, rate, rupeeCheck, statement, unitCheck, type Row } from '../P08/C22.kit';

export interface Two {
  /** 'Impeller Division' */
  maker: string;
  /** 'Mixer Division' */
  user: string;
  part: string;
  parts: string;
  product: string;
  products: string;
}

const two = (maker: string, user: string, part: string, parts: string, product: string, products: string): Two => ({ maker: `${maker} Division`, user: `${user} Division`, part, parts, product, products });
const TWOS: Two[] = [
  two('Gearbox', 'Conveyor', 'gearbox', 'gearboxes', 'conveyor', 'conveyors'),
  two('Sensor', 'Alarm', 'sensor', 'sensors', 'fire alarm', 'fire alarms'),
  two('Pedestal', 'Lathe', 'pedestal', 'pedestals', 'lathe', 'lathes'),
  two('Boiler Shell', 'Steriliser', 'boiler shell', 'boiler shells', 'steriliser', 'sterilisers'),
  two('Hopper', 'Flour Mill', 'hopper', 'hoppers', 'flour mill', 'flour mills'),
  two('Panel', 'Inverter', 'control panel', 'control panels', 'power inverter', 'power inverters'),
  two('Reel', 'Hose', 'steel reel', 'steel reels', 'garden hose set', 'garden hose sets'),
  two('Tub', 'Dishwasher', 'steel tub', 'steel tubs', 'dishwasher', 'dishwashers'),
];
export const pickTwo = (rng: Rng): Two => rng.pick(TWOS);
export const best = (xs: readonly number[]): number => xs.indexOf(Math.max(...xs));
/** The figure at a place that is known to exist. */
export const pick = (xs: readonly number[], i: number): number => xs[i] as number;
