/** Lean operations (T20): takt time, kanban cards, small lots, time through the works, and the set-ups that fit into free hours. */

/** Seconds between two units, so that output keeps pace with demand. */
export const taktSeconds = (minutes: number, demand: number): number => (minutes * 60) / demand;

/** Cards (boxes) in a loop: demand over the time of one round, with a safety margin in per cent, in full boxes. */
export const cardsNeeded = (perHour: number, hours: number, safety: number, box: number): number =>
  Math.ceil((perHour * hours * (100 + safety)) / 100 / box - 1e-9);

/** Minutes until a lot of `units` has passed `steps` of equal length, if the lot moves on only when it is complete. */
export const lotTime = (units: number, steps: number, minutes: number): number => units * steps * minutes;

/** The same, if each unit moves on at once. */
export const flowTime = (units: number, steps: number, minutes: number): number => (units + steps - 1) * minutes;

/** Days a unit spends in the works, by Little's law: units in process ÷ output a day. */
export const daysThrough = (inProcess: number, perDay: number): number => inProcess / perDay;

/** Smallest lot if `free` hours a month may go into set-ups of `setup` hours, for a monthly demand of each of `kinds`. */
export const smallestLot = (demand: number, kinds: number, free: number, setup: number): number => demand / (free / setup / kinds);
