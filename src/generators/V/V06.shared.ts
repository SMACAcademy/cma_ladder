/** V06 shared pieces: projects that touch other people, and money in ₹ lakh. */
import type { Rng } from '../rng';
import { at } from './V05.shared';

export { LAKH, at, keyed, lakh, tidy, two } from './V05.shared';
export * from '../F/finance.shared';

export interface Venture {
  firm: string;
  /** 'a plant for cement bags' */
  thing: string;
  /** What it does to other people. */
  harm: string;
}
const VENTURES: readonly Venture[] = [
  { firm: 'Ashta Bricks Ltd', thing: 'a brick plant', harm: 'dust over the fields next to the plant' },
  { firm: 'Sarita Dyes Ltd', thing: 'a dye works', harm: 'waste water in the river' },
  { firm: 'Girivan Stone Ltd', thing: 'a stone crusher', harm: 'noise and dust in two villages' },
  { firm: 'Madhur Sugar Ltd', thing: 'a sugar mill', harm: 'soot over the nearby town' },
  { firm: 'Kshitij Cement Ltd', thing: 'a cement works', harm: 'dust in the lungs of the neighbours' },
  { firm: 'Charmika Leather Ltd', thing: 'a tannery', harm: 'salt in the wells of the farmers' },
  { firm: 'Vayu Kraft Ltd', thing: 'a paper mill', harm: 'foul smell and waste water in the stream' },
  { firm: 'Loha Castings Ltd', thing: 'a foundry', harm: 'smoke in the streets around it' },
];
export const pickSite = (rng: Rng): Venture => rng.pick(VENTURES);
export const first = <T>(xs: readonly T[]): T => at(xs, 0);
