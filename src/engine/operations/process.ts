/** Choosing between ways of making (T09): each has a fixed cost and a cost for each unit. The crossing points themselves are in `location.ts`. */
import { sameCost, siteCost, type Site } from './location';

/** Cost of one unit when `volume` units bear the fixed cost. */
export const unitCost = (way: Site, volume: number): number => siteCost(way, volume) / volume;

/** Which way costs least at a volume. The first of equal ones. */
export function cheapestAt(ways: readonly Site[], volume: number): number {
  const costs = ways.map((w) => siteCost(w, volume));
  return costs.indexOf(Math.min(...costs));
}

/** By how many per cent demand may fall before a way with the higher fixed cost loses its advantage. */
export const roomToFall = (dear: Site, simple: Site, volume: number): number => (100 * (volume - sameCost(dear, simple))) / volume;

/** Average cost of a way over several demands, weighted by their chances in per cent. */
export const averageCost = (way: Site, demands: readonly { volume: number; chance: number }[]): number =>
  demands.reduce((a, d) => a + (siteCost(way, d.volume) * d.chance) / 100, 0);
