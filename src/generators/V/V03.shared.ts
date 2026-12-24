/** V03 shared pieces: machines that are bought again and again, and projects that can be sold before their end. */
import type { Rng } from '../rng';

export * from './V02.shared';

export interface Fleet {
  firm: string;
  /** 'delivery scooter' */
  one: string;
  /** 'delivering parcels in the city' */
  work: string;
}
export const FLEETS: readonly Fleet[] = [
  { firm: 'Shyamala Parcels', one: 'delivery scooter', work: 'bringing parcels to homes' },
  { firm: 'Vetri Movers', one: 'pick-up van', work: 'moving furniture' },
  { firm: 'Malhar Ice', one: 'freezing tank', work: 'supplying ice to fishing boats' },
  { firm: 'Tulsi Tailors', one: 'cutting table', work: 'cutting school uniforms' },
  { firm: 'Nandini Milk', one: 'bottle washer', work: 'washing milk bottles' },
  { firm: 'Gulmohar Lawns', one: 'ride-on mower', work: 'cutting the grass of parks' },
  { firm: 'Bharani Bricks', one: 'clay mixer', work: 'mixing clay for bricks' },
];
export const pickFleet = (rng: Rng): Fleet => rng.pick(FLEETS);

export interface Venture {
  firm: string;
  /** 'a juice bar at the station' */
  what: string;
  /** Who would take it over: 'a chain of juice bars'. */
  buyer: string;
}
export const VENTURES: readonly Venture[] = [
  { firm: 'Mohini Juices', what: 'a juice bar at the station', buyer: 'a chain of juice bars' },
  { firm: 'Akshara Books', what: 'a reading cafe', buyer: 'a coffee company' },
  { firm: 'Sindhu Sports', what: 'an indoor cricket hall', buyer: 'a gym owner' },
  { firm: 'Darpan Glass', what: 'a line of glass bangles', buyer: 'a bangle maker' },
  { firm: 'Ujala Print', what: 'a weekly paper for farmers', buyer: 'a larger publisher' },
  { firm: 'Kaveri Rides', what: 'a boat ride on the river', buyer: 'a tour operator' },
  { firm: 'Navrang Fabrics', what: 'an online shop for saris', buyer: 'an online trader' },
];
export const pickVenture = (rng: Rng): Venture => rng.pick(VENTURES);
