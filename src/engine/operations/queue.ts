/**
 * One queue at one server: arrivals by the Poisson law, first come, first served, room for any number, nobody leaves.
 *
 *   λ arrivals and μ services in the same unit of time;   use of the server ρ = λ ÷ μ, which must be below 1
 *   exponential service:   in the system ρ ÷ (1 − ρ),   waiting ρ² ÷ (1 − ρ);   n in the system: (1 − ρ) ρⁿ
 *   constant service:      waiting, and the time of waiting, are half as large
 *   in every steady system:   average number = λ × average time
 *
 * Pure functions. Times come out in the unit of the rates.
 */

export interface QueueMeasures {
  /** Share of the time in which the server is busy. */
  use: number;
  /** Average number waiting or being served. */
  inSystem: number;
  /** Average number waiting. */
  waiting: number;
  /** Average number waiting, over the times at which somebody waits. */
  waitingIfAny: number;
  /** Average time from arrival to the end of the service. */
  timeInSystem: number;
  /** Average time from arrival to the start of the service. */
  timeWaiting: number;
  /** Average time of waiting of those who have to wait. */
  waitIfAny: number;
}

function busyShare(arrivals: number, services: number): number {
  if (!(arrivals > 0) || !(services > arrivals)) throw new RangeError(`arrivals of ${arrivals} need a service rate above them, got ${services}`);
  return arrivals / services;
}

/** Exponential service times. */
export function singleServer(arrivals: number, services: number): QueueMeasures {
  const rho = busyShare(arrivals, services);
  const spare = services - arrivals;
  return {
    use: rho,
    inSystem: arrivals / spare,
    waiting: (rho * arrivals) / spare,
    waitingIfAny: services / spare,
    timeInSystem: 1 / spare,
    timeWaiting: rho / spare,
    waitIfAny: 1 / spare,
  };
}

/** Every service takes the same time 1 ÷ μ. */
export function constantService(arrivals: number, services: number): Pick<QueueMeasures, 'use' | 'inSystem' | 'waiting' | 'timeInSystem' | 'timeWaiting'> {
  const m = singleServer(arrivals, services);
  const [waiting, timeWaiting] = [m.waiting / 2, m.timeWaiting / 2];
  return { use: m.use, waiting, timeWaiting, inSystem: waiting + m.use, timeInSystem: timeWaiting + 1 / services };
}

/** The chance of just `n` in the system, with exponential service. */
export const chanceOf = (n: number, arrivals: number, services: number): number => (1 - busyShare(arrivals, services)) * busyShare(arrivals, services) ** n;
/** The chance of `n` or more in the system. */
export const chanceOfAtLeast = (n: number, arrivals: number, services: number): number => busyShare(arrivals, services) ** n;

/** Cost of an hour: the server, and the lost time of all who wait or are being served. */
export const hourlyCost = (arrivals: number, services: number, wage: number, lostHour: number): number =>
  wage + singleServer(arrivals, services).inSystem * lostHour;
