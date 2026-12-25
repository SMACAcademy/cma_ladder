/** T11.d4: how many readings a time study needs, from ten first readings, and what a finer result would cost. */
import { table } from '@/content/rich';
import { readingsNeeded, spread } from '@/engine/operations/workstudy';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, pickFirm, step, unitsFor } from './kit';
import { grab, plainCheck, rupeeCheck } from './T16.kit';

const JOBS = ['tying a garland', 'sealing a pouch', 'fitting a bulb holder', 'stitching a button', 'filling a refill', 'folding a file cover'] as const;
/** Deviations from the mean with a whole standard deviation, and means for which the number of readings comes out whole. */
const SPREADS = [
  { d: [3, -3, 3, -3, 1, -1, 1, -1, 0, 0], sd: 2, means: [16, 20] },
  { d: [4, -4, 2, -2, 0, 0, 0, 0, 0, 0], sd: 2, means: [16, 20] },
  { d: [5, -5, 4, -4, 2, -2, 0, 0, 0, 0], sd: 3, means: [15, 20, 24, 30] },
  { d: [6, -6, 6, -6, 2, -2, 2, -2, 0, 0], sd: 4, means: [20, 32, 40] },
  { d: [9, -9, 6, -6, 2, -2, 2, -2, 0, 0], sd: 5, means: [25, 40, 50] },
  { d: [10, -10, 8, -8, 4, -4, 0, 0, 0, 0], sd: 6, means: [30, 40, 48, 60] },
] as const;

function build(rng: Rng): DeskSheet | null {
  const p = rng.pick(SPREADS);
  const mean = rng.pick(p.means as readonly number[]);
  const xs = rng.shuffle(p.d as readonly number[]).map((d) => mean + d);
  const need = readingsNeeded(mean, p.sd, 2, 5);
  const fine = readingsNeeded(mean, p.sd, 2, 2.5);
  if (need <= 12) return null;
  const cost = rng.pick([12, 15, 18, 20, 25]);
  const squares = p.d.map((d) => d * d).reduce((a, b) => a + b, 0);
  const firm = pickFirm(rng);
  return {
    prompt: {
      text: `${firm} is about to set a standard time for ${rng.pick(JOBS)}. An observer has taken ten first readings, which are shown in the table.\n\n(a) Find the average and the standard deviation of the ten readings.\n(b) The average should lie within ±5% of the true one, with a confidence of about 95%. How many readings are needed, and how many are still to be taken?\n(c) The manager would rather have ±2.5%. Each reading costs ${inr(cost)}. How much more would the study cost than with ±5%?\n(d) Is that worth it? Name two other things that decide whether the standard time will be right.`,
      tables: [table(['Reading', 'Seconds'], xs.map((x, i) => [String(i + 1), String(x)]), 'First readings')],
    },
    conventions: ['Divide the sum of the squared deviations by the number of readings.', 'For about 95%, use 2 standard errors: readings needed = (2 × standard deviation ÷ error in seconds)².', 'The first ten readings count too.'],
    checkpoints: [
      plainCheck('mean', 'Average (seconds)', mean, 'Add up the ten readings.'),
      plainCheck('sd', 'Standard deviation (seconds)', p.sd, 'Square the deviations, take their average, and then the root.', undefined, 0.01),
      plainCheck('need', 'Readings needed for ±5%', need, 'What is 5% of the average in seconds? Is the result squared?', (o) => Math.ceil(((2 * (o.sd ?? 0)) / (0.05 * (o.mean ?? 1))) ** 2 - 1e-6)),
      plainCheck('more', 'Readings still to be taken for ±5%', need - 10, 'Ten are there already.', (o) => (o.need ?? 0) - 10),
      rupeeCheck('cost', 'Extra cost of ±2.5%', (fine - need) * cost, 'Half the error does not mean twice the readings.', (o) => 3 * (o.need ?? 0) * cost),
    ],
    answer: [
      {
        text: '**(a) Average and spread**',
        tables: [table(['Reading', 'Seconds', 'Deviation', 'Squared'], [...xs.map((x, i) => [String(i + 1), String(x), x < mean ? `−${mean - x}` : String(x - mean), String((x - mean) ** 2)]), ['**Total**', `**${num(mean * 10)}**`, '**0**', `**${squares}**`]])],
      },
      { text: `Average: ${num(mean * 10)} ÷ 10 = **${mean} seconds**. Standard deviation: √(${squares} ÷ 10) = √${squares / 10} = **${p.sd} seconds**.` },
      { text: `**(b) Readings for ±5%**\nError allowed: 5% of ${mean} = ${mean / 20} ${mean === 20 ? 'second' : 'seconds'}.\nReadings needed: (2 × ${p.sd} ÷ ${mean / 20})² = ${Math.sqrt(need)}² = **${need}**. Ten have been taken, so **${need - 10}** are still to come.` },
      { text: `**(c) Readings for ±2.5%**\nHalf the error needs four times the readings: 4 × ${need} = ${num(fine)}. That is ${num(fine - need)} more.\nExtra cost: ${num(fine - need)} × ${inr(cost)} = **${inr((fine - need) * cost)}**.` },
      { text: `**(d) Is it worth it?**\nHardly. The gain is ${mean / 40} ${mean === 40 ? 'second' : 'seconds'} in ${mean}, and other errors are larger than that. Any two of these matter at least as much:\n- The method, tools and materials must be settled, or the readings show many jobs in one.\n- The rating of the pace is a judgement. An error of 5 points shifts the result by about 5%, however many readings there are.\n- The worker must be trained and work at a steady pace.\n- The allowance must fit the strain of the work.` },
    ],
    guide: [
      step(1, `Average of ${mean} seconds`),
      step(1, `Standard deviation of ${p.sd} seconds from the squared deviations`),
      step(1, `Error of ${mean / 20} ${mean === 20 ? 'second' : 'seconds'}, put into the formula`),
      step(1, `${need} readings needed, and ${need - 10} still to be taken`),
      step(1, `Four times the readings for half the error: ${num(fine)}`),
      step(1, `Extra cost of ${inr((fine - need) * cost)}`),
      step(1, 'A view on the finer result, with two other sources of error, such as method, rating, worker or allowance'),
    ],
    watch: [
      'The error is given in per cent. Turn it into seconds before you use the formula.',
      'Square the whole bracket, with the 2 inside it.',
      'More readings make chance smaller. They do not put a wrong rating or a poor method right.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const xs = (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]));
  const { mean, sd } = spread(xs);
  const [sum, squares] = [xs.reduce((a, b) => a + b, 0), xs.reduce((a, b) => a + b * b, 0)];
  // The form with sums: (40 × √(nΣx² − (Σx)²) ÷ Σx)².
  const need = Math.round((1600 * (xs.length * squares - sum * sum)) / (sum * sum));
  return agrees(s, { mean, sd, need, more: need - xs.length, cost: 3 * need * grab(s, /reading costs ₹ (\d+)/) });
}

export const numberUnit = unitsFor('T11')(4, 'How many readings are enough?', 'Average and spread of first readings, the number needed, and the price of a finer result', { build, verify });
