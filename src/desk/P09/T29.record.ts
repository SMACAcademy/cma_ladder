/** T29.d1: a record of past needs, the service level that pays, stock and buffer, and what a stock at the average need costs. */
import { table } from '@/content/rich';
import { levelThatPays, stockForLevel } from '@/engine/operations/spares';
import type { Rng } from '@/generators/rng';
import { at, short, wholeNumber } from '@/generators/T/T28.shared';
import { pickPart } from '@/generators/T/T29.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, step, unitsFor } from './kit';
import { grab, plainCheck, rowsOf, rupeeCheck } from './T16.kit';

const PERIODS = 50;
/** Lead times in which 0, 1 … 6 parts were needed: 50 in all, with a whole number of parts on average. */
const RECORDS = [
  [8, 15, 11, 8, 3, 3, 2], [7, 12, 16, 8, 4, 2, 1], [7, 17, 10, 7, 5, 2, 2], [8, 16, 9, 9, 3, 3, 2], [11, 13, 9, 6, 5, 5, 1], [9, 14, 11, 6, 6, 2, 2],
  [10, 12, 11, 7, 6, 3, 1], [11, 13, 10, 5, 5, 4, 2], [10, 13, 11, 6, 5, 3, 2], [9, 10, 15, 8, 5, 2, 1], [9, 14, 10, 7, 6, 3, 1], [10, 15, 8, 8, 3, 3, 3],
  [2, 5, 9, 17, 11, 4, 2], [4, 6, 7, 14, 11, 4, 4], [3, 4, 10, 16, 10, 4, 3], [3, 6, 9, 15, 8, 5, 4], [3, 5, 9, 15, 11, 4, 3], [2, 6, 9, 16, 10, 4, 3],
  [2, 6, 8, 17, 10, 5, 2], [2, 5, 11, 16, 8, 5, 3], [3, 7, 10, 13, 6, 6, 5], [2, 5, 12, 15, 8, 4, 4], [3, 4, 11, 14, 10, 6, 2], [4, 7, 9, 10, 9, 7, 4],
] as const;
/** Average loss in a lead time with a stock of s. */
const lossWith = (times: readonly number[], s: number, few: number, many: number) =>
  times.reduce((a, t, k) => a + t * (k > s ? (k - s) * few : (s - k) * many), 0) / times.reduce((a, b) => a + b, 0);

function build(rng: Rng): DeskSheet | null {
  const x = pickPart(rng);
  const times = rng.pick(RECORDS);
  const mean = times.reduce((a: number, t, n) => a + t * n, 0) / PERIODS;
  const draw = () => {
    const price = rng.step(500, 2500, 100);
    return { price, back: rng.step(100, price - 200, 100), hours: rng.int(2, 5), lost: rng.step(300, 1500, 100) };
  };
  // Search for losses whose service level is a whole per cent.
  let v = draw();
  const ratio = (w: typeof v) => levelThatPays(w.hours * w.lost, w.price - w.back);
  const fits = (w: typeof v) => wholeNumber(100 * ratio(w)) && ratio(w) >= 0.7 && ratio(w) <= 0.95;
  for (let k = 0; k < 80 && !fits(v); k++) v = draw();
  if (!fits(v)) return null;
  const { price, back, hours, lost } = v;
  const [few, many] = [hours * lost, price - back];
  const level = ratio(v);
  const upTo = times.map((_, n) => times.slice(0, n + 1).reduce((a: number, b) => a + b, 0) / PERIODS);
  if (upTo.some((p) => Math.abs(p - level) < 0.005)) return null;
  const stock = stockForLevel(upTo, level);
  if (stock <= mean) return null;
  const [best, plain] = [lossWith(times, stock, few, many), lossWith(times, mean, few, many)];
  if (![best, plain].every(wholeNumber)) return null;
  const terms = (s: number, side: 'few' | 'many') => times.map((t, k) => ({ t, d: side === 'few' ? k - s : s - k })).filter((v) => v.d > 0);
  const parts = (s: number, side: 'few' | 'many') => terms(s, side).reduce((a, v) => a + v.t * v.d, 0);
  return {
    prompt: {
      text: `A store holds ${x.many} for ${x.on}. The table shows how many were needed in each of the last ${PERIODS} lead times, that is, from one order until its delivery.\n\nA ${x.one} costs ${inr(price)}. One that is left over is sold for ${inr(back)}. If one is missing, a machine stands still for ${hours} hours, and each hour costs ${inr(lost)} of lost contribution.\n\n(a) Find the average need in a lead time.\n(b) Which service level pays? How many ${x.many} should be in stock at the start of a lead time, and how large is the buffer stock?\n(c) The storekeeper holds only the average need. How much more does this cost in a lead time on average than your stock?\n(d) The machines are getting older. What does this mean for the use of the table?`,
      tables: [table([`${x.many.charAt(0).toUpperCase()}${x.many.slice(1)} needed`, 'Number of lead times'], times.map((t, n) => [n === 0 ? 'None' : String(n), String(t)]))],
    },
    conventions: ['Take the record as a fair picture of the lead times to come.', 'If the level lies between two numbers, take the higher one.', 'A part that is missing has to be bought in any case. Its price is therefore no part of the loss.'],
    checkpoints: [
      plainCheck('mean', 'Average need in a lead time (number)', mean, `All ${x.many} needed ÷ ${PERIODS} lead times.`),
      plainCheck('level', 'Service level that pays (%)', Math.round(100 * level), 'Loss for one too few ÷ the sum of both losses.'),
      plainCheck('stock', `Number of ${x.many} in stock`, stock, 'Add up the lead times from the top until the level is reached.'),
      plainCheck('buffer', 'Buffer stock (number)', stock - mean, 'What lies above the average need?', (o) => (o.stock ?? 0) - (o.mean ?? 0)),
      rupeeCheck('own', 'Average loss in a lead time with your stock', Math.round(best), 'Weigh the missing parts and the parts left over with their chances.', (o) => lossWith(times, o.stock ?? 0, few, many), 0),
      rupeeCheck('more', 'Extra loss with the average need as stock', Math.round(plain - best), 'Work out the average loss for this stock in the same way.', (o) => plain - (o.own ?? 0), 0),
    ],
    answer: [
      { text: `**(a) Average need**\n(${times.map((t, n) => `${n} × ${t}`).slice(1).join(' + ')}) ÷ ${PERIODS} = ${mean * PERIODS} ÷ ${PERIODS} = **${mean} ${mean === 1 ? x.one : x.many}**.` },
      {
        text: `**(b) Service level and stock**\nOne missing: ${hours} × ${inr(lost)} = ${inr(few)}. One left over: ${inr(price)} − ${inr(back)} = ${inr(many)}.\nService level: ${inr(few)} ÷ (${inr(few)} + ${inr(many)}) = **${Math.round(100 * level)}%**.`,
        tables: [table(['Stock', 'Lead times in which it is enough', 'Chance'], upTo.map((p, n) => [String(n), String(Math.round(p * PERIODS)), n === stock ? `**${Math.round(100 * p)}%**` : `${Math.round(100 * p)}%`]))],
      },
      { text: `A stock of ${stock - 1} is enough in ${Math.round(100 * at(upTo, stock - 1))}% of all cases, one of ${stock} in ${Math.round(100 * at(upTo, stock))}%. So **${stock} ${x.many}** are held. The buffer stock is ${stock} − ${mean} = **${stock - mean}**.` },
      { text: `**(c) Stock at the average need**\n${[stock, mean].map((s) => `Stock of ${s}: in ${PERIODS} lead times ${parts(s, 'few')} missing and ${parts(s, 'many')} left over. (${parts(s, 'few')} × ${inr(few)} + ${parts(s, 'many')} × ${inr(many)}) ÷ ${PERIODS} = **${inr(Math.round(lossWith(times, s, few, many)))}**.`).join('\n')}\nThe stock of ${mean} costs ${inr(Math.round(plain))} − ${inr(Math.round(best))} = **${inr(Math.round(plain - best))} more** in a lead time.` },
      { text: '**(d) Older machines**\nThe table shows the past. If parts now fail more often, more will be needed than it says, and the stock would be too small. The firm should give more weight to the latest lead times, work the table out again from time to time, and ask whether the machines should be replaced.' },
    ],
    guide: [
      step(1, `Average need of ${short(mean)}`),
      step(1, `Losses of ${inr(few)} for one missing and ${inr(many)} for one left over`),
      step(1, `Service level of ${Math.round(100 * level)}%`),
      step(1, `Stock of ${stock}, from the chances added up`),
      step(0.5, `Buffer stock of ${stock - mean}`),
      step(1, `Average loss of ${inr(Math.round(best))} with this stock`),
      step(1, `Extra loss of ${inr(Math.round(plain - best))} with the average need as stock`),
      step(0.5, 'The record may no longer fit older machines'),
    ],
    watch: [
      'Lead times in which nothing was needed count among the 50.',
      'A part left over still brings its selling price. Only the rest is lost.',
      'The buffer is not the whole stock, but only what lies above the average need.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = rowsOf(s).map((r) => r.x[0] as number);
  const all = t.reduce((a, b) => a + b, 0);
  const many = grab(s, /costs ₹ ([\d,]+)\. One/) - grab(s, /sold for ₹ ([\d,]+)/);
  const few = grab(s, /still for (\d+) hours/) * grab(s, /each hour costs ₹ ([\d,]+)/);
  const mean = t.reduce((a, n, k) => a + n * k, 0) / all;
  // Try every stock: the best one has the lowest average loss.
  const loss = t.map((_, k) => lossWith(t, k, few, many));
  const best = loss.indexOf(Math.min(...loss));
  return all === PERIODS && agrees(s, {
    mean, level: Math.round((100 * few) / (few + many)), stock: best, buffer: best - mean, own: Math.round(loss[best] as number), more: Math.round((loss[mean] as number) - (loss[best] as number)),
  });
}

export const recordUnit = unitsFor('T29')(1, 'Stock from a record of past needs', 'Average need, service level that pays, stock and buffer, and the cost of holding only the average', { build, verify });
