/** Operating costing: composite units of transport, hotels and hospitals, and prices built on takings. */

export interface Leg {
  km: number;
  tonnes: number;
}

const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Each stage weighted by its own load: Σ (km × tonnes). */
export const absoluteTonneKm = (legs: readonly Leg[]): number => total(legs.map((l) => l.km * l.tonnes));

/** Total distance × the simple average of the loads of the stages. */
export function commercialTonneKm(legs: readonly Leg[]): number {
  if (legs.length === 0) throw new RangeError('a trip needs at least one stage');
  return (total(legs.map((l) => l.km)) * total(legs.map((l) => l.tonnes))) / legs.length;
}

export interface BusService {
  buses: number;
  /** Round trips of one bus in a day. */
  roundTrips: number;
  /** Length of the route one way. */
  km: number;
  days: number;
  /** Average number of passengers on a bus. */
  passengers: number;
}

export const busKm = (s: Omit<BusService, 'passengers'>): number => s.buses * s.roundTrips * 2 * s.km * s.days;
export const passengerKm = (s: BusService): number => busKm(s) * s.passengers;

/** Takings that cover a cost when some items, such as commission and profit, are percentages of the takings. */
export function takingsFor(cost: number, ...percents: readonly number[]): number {
  const left = 100 - total(percents);
  if (left <= 0) throw new RangeError('percentages of takings must add to less than 100');
  return (cost * 100) / left;
}

/** Room-days (or patient-days) turned into days at the full or basic rate. */
export const fullRateDays = (rows: readonly { days: number; rate: number }[]): number => total(rows.map((r) => r.days * r.rate));

/** Units of service at which contribution just covers fixed cost. */
export function breakEvenDays(fixed: number, charge: number, variable: number): number {
  if (charge <= variable) throw new RangeError('the charge must be more than the variable cost');
  return fixed / (charge - variable);
}
