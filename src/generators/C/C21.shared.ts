/** C21 shared pieces: carriers, bus firms, hotels and hospitals, a rate in rupees and paise, and the wording of conventions. */
import { toDecimals } from '@/engine/math/round';
import type { OptionFormat } from './costing.shared';
import type { Rng } from '../rng';

const CARRIERS = ['Aravalli Carriers', 'Sahyog Roadways', 'Meghdoot Transport', 'Pinaki Logistics', 'Lohit Freight Lines', 'Bhima Haulage', 'Udaan Goods Movers', 'Kaveri Carriers'] as const;
const BUSES = ['Saarthi Bus Service', 'Gramin Travels', 'Suhana Coaches', 'Panthi Bus Lines', 'Navdeep Travels', 'Hillview Coaches', 'Marudhar Bus Service', 'Tarang Travels'] as const;
const HOTELS = ['Hotel Neelkamal', 'Shantivan Lodge', 'Hotel Girivar', 'Palash Guest House', 'Hotel Sagarika', 'Himkiran Resort', 'Hotel Amaltas', 'Kokila Residency'] as const;
const HOSPITALS = ['Arogya Hospital', 'Sanjivani Care Centre', 'Karuna Hospital', 'Nirmal Nursing Home', 'Jeevandhara Hospital', 'Swasthya Clinic', 'Ashirwad Hospital', 'Dhanvantari Care'] as const;

export const pickCarrier = (rng: Rng): string => rng.pick(CARRIERS);
export const pickBusFirm = (rng: Rng): string => rng.pick(BUSES);
export const pickHotel = (rng: Rng): string => rng.pick(HOTELS);
export const pickHospital = (rng: Rng): string => rng.pick(HOSPITALS);

/** Rates in rupees and paise, for the cost of a kilometre or a tonne-km. */
export const RATE: OptionFormat = {
  dp: 2,
  text: (n) => `₹ ${toDecimals(n, 2)}`,
  roundingNote: 'Rates in the options are rounded to two decimal places.',
};
export const rate = (n: number): string => `₹ ${toDecimals(n, 2)}`;
export const TWO_PLACES = 'Give the answer to two decimal places.';
/** Whether a figure lies halfway between two paise, where rounding is a matter of taste. */
export const halfway = (n: number): boolean => Math.abs(n * 100 - Math.floor(n * 100) - 0.5) < 1e-6;

export const ABSOLUTE_IS = 'Absolute tonne-km weigh each stage of the trip by its own load.';
export const COMMERCIAL_IS = 'Commercial tonne-km are the total distance × the simple average of the loads of the stages.';
export const ON_TAKINGS = 'Commission and profit are percentages of takings, not of cost.';
