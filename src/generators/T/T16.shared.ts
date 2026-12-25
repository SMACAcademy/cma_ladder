/** T16 shared pieces: the shops and their steps, draws of jobs without ties, tables, orders in words, and readers of the printed question. */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { hasTie, johnson, reducible, twoFromThree, type DueJob, type ShopJob, type ShopRun } from '@/engine/operations/sequencing';
import type { Rng } from '../rng';
import { readNumber } from '../C/costing.shared';
import type { OptionFormat } from '../shared/objective';

export { twoMarks } from '../C/C10.shared';

export interface Shop {
  firm: string;
  /** 'orders for curtains' */
  jobs: string;
  steps: readonly [string, string, string];
  unit: 'hours' | 'minutes';
}
const SHOPS: Shop[] = [
  { firm: 'Meenal Furnishings', jobs: 'orders for curtains', steps: ['Cutting', 'Stitching', 'Pressing'], unit: 'hours' },
  { firm: 'Rohini Offset', jobs: 'booklets', steps: ['Printing', 'Folding', 'Binding'], unit: 'hours' },
  { firm: 'Kanha Woodcraft', jobs: 'orders for tables', steps: ['Sawing', 'Joining', 'Polishing'], unit: 'hours' },
  { firm: 'Lakshya Body Shop', jobs: 'cars', steps: ['Beating', 'Painting', 'Polishing'], unit: 'hours' },
  { firm: 'Tapti Engineering', jobs: 'lots of shafts', steps: ['Turning', 'Drilling', 'Grinding'], unit: 'minutes' },
  { firm: 'Udaan Signs', jobs: 'signboards', steps: ['Cutting', 'Painting', 'Fitting'], unit: 'hours' },
  { firm: 'Deepali Namkeen', jobs: 'batches of snacks', steps: ['Mixing', 'Frying', 'Packing'], unit: 'minutes' },
  { firm: 'Chetak Cycles', jobs: 'lots of frames', steps: ['Welding', 'Painting', 'Fitting'], unit: 'minutes' },
];
export const pickShop = (rng: Rng): Shop => rng.pick(SHOPS);

/** Whole hours, minutes or days. A wrong option that needs a fraction would show it. */
export const WHOLE: OptionFormat = { dp: 1, text: (n) => String(n), roundingNote: 'Figures in the options are rounded to one decimal place.' };
export const TWO_PLACES: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Figures in the options are rounded to two decimal places.' };

export const ONE_AT_A_TIME = 'Each step has one machine, which takes one job at a time. All jobs pass the steps in the same order.';
export const TIMES_FULL = 'All jobs are ready at the start. The times include setting up and moving.';
export const IDLE_MEANING = 'A machine is idle whenever it does not work between the start of the first job on the first machine and the end of the last job on the last machine.';

const LETTERS = 'ABCDEFGH';
export const letters = (n: number): string[] => [...LETTERS.slice(0, n)];
export const NUMBER = ['nil', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'] as const;
export const orderText = (ids: readonly string[]): string => ids.join(' – ');
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
export const low = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

// ---------------------------------------------------------------- draws

/** The first of up to 60 draws that is fit, so that a question rarely has to be drawn again as a whole. */
export function drawUntil<T>(draw: () => T | null): T | null {
  for (let i = 0; i < 60; i++) {
    const out = draw();
    if (out !== null) return out;
  }
  return null;
}

/** Two steps, no ties in the rule, and an order that is not simply the alphabet. */
export const drawTwo = (rng: Rng, n: number, lo = 2, hi = 12): ShopJob[] | null => drawUntil(() => tryTwo(rng, n, lo, hi));
function tryTwo(rng: Rng, n: number, lo: number, hi: number): ShopJob[] | null {
  const jobs = letters(n).map((id) => ({ id, times: [rng.int(lo, hi), rng.int(lo, hi)] }));
  const front = jobs.filter((j) => (j.times[0] as number) < (j.times[1] as number)).length;
  if (hasTie(jobs) || front === 0 || front === n || johnson(jobs).join('') === letters(n).join('')) return null;
  return jobs;
}

/** Three steps that meet at least one of the two conditions, with no ties on the two made-up machines. */
export const drawThree = (rng: Rng, n: number): ShopJob[] | null => drawUntil(() => tryThree(rng, n));
function tryThree(rng: Rng, n: number): ShopJob[] | null {
  const slow = () => rng.int(6, 13);
  const any = () => rng.int(2, 12);
  const [a, c] = rng.bool() ? [slow, any] : [any, slow];
  const jobs = letters(n).map((id) => ({ id, times: [a(), rng.int(2, 6), c()] }));
  const { first, third } = reducible(jobs);
  const two = twoFromThree(jobs);
  if (!(first || third) || hasTie(two)) return null;
  const front = two.filter((j) => (j.times[0] as number) < (j.times[1] as number)).length;
  if (front === 0 || front === n || johnson(two).join('') === letters(n).join('')) return null;
  return jobs;
}

export const drawDue = (rng: Rng, n: number, lo = 2, hi = 11): DueJob[] | null => drawUntil(() => tryDue(rng, n, lo, hi));
function tryDue(rng: Rng, n: number, lo: number, hi: number): DueJob[] | null {
  const jobs = letters(n).map((id) => ({ id, time: rng.int(lo, hi), due: 0 }));
  const all = jobs.reduce((a, j) => a + j.time, 0);
  const dated = jobs.map((j) => ({ ...j, due: rng.int(j.time, Math.round(all * 0.95)) }));
  const distinct = (xs: number[]) => new Set(xs).size === xs.length;
  return distinct(dated.map((j) => j.time)) && distinct(dated.map((j) => j.due)) && distinct(dated.map((j) => j.due - j.time)) ? dated : null;
}

// ---------------------------------------------------------------- tables

export const shopTable = (shop: Shop, jobs: readonly ShopJob[]): Table =>
  table(['Job', ...shop.steps.slice(0, jobs[0]?.times.length ?? 0).map((s) => `${s} (${shop.unit})`)], jobs.map((j) => [j.id, ...j.times.map(String)]));

export const dueTable = (jobs: readonly DueJob[]): Table =>
  table(['Job', 'Work (days)', 'Promised in (days)'], jobs.map((j) => [j.id, String(j.time), String(j.due)]));

/** In and out on each machine, with the waits of the machines after the first. Three machines get one column each, so that the table fits a phone. */
export function inOutTable(shop: Pick<Shop, 'steps' | 'unit'>, jobs: readonly ShopJob[], run: ShopRun, caption?: string): Table {
  const m = run.idle.length;
  const names = shop.steps.slice(0, m);
  const before = (i: number, k: number) => (i === 0 ? 0 : (run.rows[i - 1]?.out[k] as number));
  if (m > 2) {
    return table(
      ['Job', ...names.map((s) => `${s}: in – out`), ...names.slice(1).map((s) => `${s} waits`)],
      run.rows.map((r, i) => [r.id, ...names.map((_, k) => `${r.in[k]} – ${r.out[k]}`), ...names.slice(1).map((_, k) => String((r.in[k + 1] as number) - before(i, k + 1)))]),
      caption,
    );
  }
  return table(
    ['Job', ...names.flatMap((s) => [`${s}: in`, 'out']), ...names.slice(1).map((s) => `${s} waits`)],
    run.rows.map((r, i) => [r.id, ...names.flatMap((_, k) => [String(r.in[k]), String(r.out[k])]), ...names.slice(1).map((_, k) => String((r.in[k + 1] as number) - before(i, k + 1)))]),
    caption,
  );
}

// ---------------------------------------------------------------- the rule, taken one place at a time

export interface Pick2 {
  id: string;
  time: number;
  /** 0: the deciding time stands on the first machine. */
  machine: 0 | 1;
}
/** Johnson's rule as it is done by hand: strike out the job with the smallest time left, and fill the places from both ends. */
export function byHand(jobs: readonly ShopJob[]): { picks: Pick2[]; order: string[] } {
  let left = [...jobs];
  const picks: Pick2[] = [];
  const [front, back]: [string[], string[]] = [[], []];
  while (left.length > 0) {
    const time = Math.min(...left.flatMap((j) => j.times));
    const j = left.find((x) => x.times.includes(time)) as ShopJob;
    const machine = j.times[0] === time ? 0 : 1;
    picks.push({ id: j.id, time, machine });
    if (machine === 0) front.push(j.id);
    else back.unshift(j.id);
    left = left.filter((x) => x !== j);
  }
  return { picks, order: [...front, ...back] };
}
/** '2 for C on cutting: C goes to the front.' */
export const pickText = (picks: readonly Pick2[], names: readonly [string, string]): string =>
  picks.map((p, i) => (i === picks.length - 1 ? `${p.id} takes the place that is left.` : `${p.time} for ${p.id} on ${names[p.machine]}: ${p.id} goes to the ${p.machine === 0 ? 'front' : 'back'}.`)).join(' ');

// ---------------------------------------------------------------- readers

type Q = Pick<McqQuestion, 'prompt'>;
const rowsOf = (q: Q) => q.prompt.tables?.[0]?.rows ?? [];
export const readShop = (q: Q): ShopJob[] => rowsOf(q).map(([id = '', ...xs]) => ({ id, times: xs.map(readNumber) }));
export const readDue = (q: Q): DueJob[] => rowsOf(q).map((r) => ({ id: r[0] as string, time: readNumber(r[1]), due: readNumber(r[2]) }));
/** An order printed in the text in bold: '**B – A – C**'. */
export const readOrder = (q: Q): string[] => (/\*\*([A-H](?: – [A-H])+)\*\*/.exec(q.prompt.text)?.[1] ?? '').split(' – ');
