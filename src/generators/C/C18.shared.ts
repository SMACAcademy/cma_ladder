/** C18 shared pieces: firms that work to order, what they make, and the conventions of batch questions. */
import type { Rng } from '../rng';

const WORKSHOPS = [
  'Pratham Fabricators', 'Suvidha Tools', 'Ekta Engineering Works', 'Navrang Engineers', 'Sadhana Works', 'Trishul Castings',
  'Chetak Auto Parts', 'Rohini Components', 'Keshav Metal Works', 'Anvay Machine Shop', 'Lakshya Moulders', 'Mrinal Industries',
] as const;
export const pickWorkshop = (rng: Rng): string => rng.pick(WORKSHOPS);

export const pickJobNo = (rng: Rng): number => rng.int(101, 899);

const PARTS = [
  'steel brackets', 'gear wheels', 'door handles', 'plastic caps', 'pump valves', 'brass hinges',
  'tool handles', 'bottle moulds', 'cycle bells', 'pipe joints', 'lamp holders', 'metal clips',
] as const;
export const pickPart = (rng: Rng): string => rng.pick(PARTS);

export const EVEN = 'Demand is even over the year, each batch comes into stock as a whole, and no spare stock is kept, so average stock is half a batch.';
