/** N13.d4: money that the first units tie up, and two ways of paying for the same order. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, plainCheck, rupeeCheck, step, unitsFor } from './K21.kit';
import { BUILT, MODEL, factor, factorTable, f3, hoursFor, isClean, readHours } from './N13.kit';

const running = (xs: readonly number[]): number[] => xs.map((_, i) => xs.slice(0, i + 1).reduce((a, b) => a + b, 0));
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** Money borrowed over the next quarter: whatever is missing after the first three quarters. */
const borrowed = (positions: readonly number[]): number[] => positions.slice(0, 3).map((x) => Math.max(0, -x));

function build(rng: Rng): DeskSheet | null {
  const [one, many] = rng.pick(BUILT);
  const rate = rng.pick([70, 75, 80, 85] as const);
  const first = rng.step(1000, 4000, 500);
  const sizes = [rng.int(1, 2), rng.int(2, 3), rng.int(3, 4), rng.int(4, 5)];
  const ends = running(sizes);
  const all = ends[3] as number;
  const T = (n: number) => hoursFor(first, n, rate);
  if (!isClean(...ends.map(T))) return null;
  const hours = ends.map((n, i) => T(n) - (i === 0 ? 0 : T(ends[i - 1] as number)));
  const material = rng.step(150_000, 900_000, 10_000);
  const hour = rng.step(200, 400, 20);
  const interest = rng.pick([3, 4, 5]);
  const cost = sizes.map((n, i) => n * material + (hours[i] as number) * hour);
  const thousand = (x: number) => Math.round(x / 1000) * 1000;
  const price = thousand((sum(cost) / all) * rng.pick([1.05, 1.08, 1.1, 1.12, 1.15]));
  const start = thousand(((cost[0] as number) / (sizes[0] as number)) * rng.pick([0.9, 0.95, 1, 1.02]));
  const at1 = running(cost.map((c, i) => (sizes[i] as number) * price - c));
  const loans1 = borrowed(at1);
  const int1 = (sum(loans1) * interest) / 100;
  const rest = thousand((all * price - (sizes[0] as number) * start - int1 * rng.pick([0.3, 0.6, 1.4, 1.9])) / (all - (sizes[0] as number)));
  const at2 = running(cost.map((c, i) => (sizes[i] as number) * (i === 0 ? start : rest) - c));
  if ((at2[1] as number) <= (at1[1] as number)) return null;
  const loans2 = borrowed(at2);
  const int2 = (sum(loans2) * interest) / 100;
  // The owner’s point must be there, and one price for all must leave a gap after two quarters.
  if (all * price - (sizes[0] as number) * start - (all - (sizes[0] as number)) * rest < 5000 || (at1[1] as number) > -20_000) return null;
  if (rest >= start || rest >= price || start <= price * 1.1 || int1 <= 0) return null;
  const [end1, end2] = [(at1[3] as number) - int1, (at2[3] as number) - int2];
  if (![int1, int2].every(Number.isInteger) || Math.min(end1, end2) < 20_000 || Math.abs(end1 - end2) < 10_000) return null;
  const peak = Math.max(...loans1);
  const better = end1 > end2 ? 1 : 2;
  const amount = (x: number) => (x < 0 ? `(${num(-x)})` : num(x));
  const dash = (x: number) => (x === 0 ? '—' : num(x));

  return {
    prompt: {
      text: `${pickFirm(rng)} is to build ${all} ${many} of a new kind for one customer: ${sizes[0]} in the first quarter, then ${sizes[1]}, ${sizes[2]} and ${sizes[3]}. The same team builds all of them. The first ${one} takes ${num(first)} hours, and a learning curve of ${rate}% is expected. Material for each costs ${inr(material)}, and an hour ${inr(hour)}.\n\nThe customer pays at the end of each quarter for what was delivered in it. It leaves the choice between two offers:\n- **Offer 1:** ${inr(price)} for each.\n- **Offer 2:** ${inr(start)} for each of the first quarter, and ${inr(rest)} for each later one.\n\nThe owner says: “Offer 1 brings ${inr(all * price - (sizes[0] as number) * start - (all - (sizes[0] as number)) * rest)} more in all. So there is nothing to work out.”\n\n(a) Work out the hours and the cost of each quarter.\n(b) What sum is missing at the end of each quarter under each offer, and what interest follows?\n(c) What does each offer leave in the end? Advise the owner, and say what an early end of the order after two quarters would mean.`,
      tables: [factorTable(ends, [rate])],
    },
    conventions: [
      MODEL,
      `Use the factors of the table. All cost of a quarter is paid at its end, together with the customer’s payment. Whatever is then missing in all is borrowed for the next quarter at ${interest}% for the quarter. Interest is added up without interest on it, and paid when the order ends. Money left over earns nothing.`,
    ],
    checkpoints: [
      plainCheck('h3', 'Hours of the third quarter', hours[2] as number, 'Total up to its end, less the total up to the end of the second.'),
      rupeeCheck('peak', 'Offer 1: largest sum borrowed', peak, 'Add up what comes in and goes out from the first quarter on.'),
      rupeeCheck('int1', 'Offer 1: interest in all', int1, `${interest}% of the sum missing at the end of the first three quarters.`),
      rupeeCheck('end1', 'Offer 1: surplus after interest', end1, 'All payments, less all cost and the interest.', (o) => (at1[3] as number) - (o.int1 ?? 0)),
      rupeeCheck('end2', 'Offer 2: surplus after interest', end2, 'Go the same way with the two prices.'),
      rupeeCheck('gain', 'What your advice brings above the other offer', Math.abs(end1 - end2), 'Compare after interest.', (o) => Math.abs((o.end1 ?? 0) - (o.end2 ?? 0))),
    ],
    answer: [
      {
        text: '**(a) Hours and cost of each quarter**',
        tables: [
          {
            caption: `Hours on the ${rate}% curve`,
            head: ['Quarter', 'Total up to its end', 'Hours', 'Cost (₹)'],
            rows: ends.map((n, i) => [
              String(i + 1),
              n === 1 ? num(T(1)) : `${num(first)} × ${f3(factor(n, rate))} × ${n} = ${num(T(n))}`,
              num(hours[i] as number),
              `${sizes[i]} × ${num(material)} + ${num(hours[i] as number)} × ${hour} = **${num(cost[i] as number)}**`,
            ]),
          },
        ],
      },
      {
        text: '**(b) Money missing and interest**',
        tables: [at1, at2].map((pos, k) => ({
          caption: `Offer ${k + 1} (₹)`,
          head: ['Quarter', 'Customer pays', 'Cost', 'In all so far', 'Borrowed for the next quarter'],
          rows: pos.map((x, i) => [
            String(i + 1),
            num((sizes[i] as number) * (k === 0 ? price : i === 0 ? start : rest)),
            `(${num(cost[i] as number)})`,
            amount(x),
            i === 3 ? '—' : dash((k === 0 ? loans1 : loans2)[i] as number),
          ]),
        })),
      },
      {
        text: `Interest under offer 1: ${interest}% of the sums borrowed, together ${inr(sum(loans1))} = **${inr(int1)}**. The largest sum borrowed is **${inr(peak)}**. ${int2 > 0 ? `Interest under offer 2: ${interest}% of ${inr(sum(loans2))} = **${inr(int2)}**.` : 'Under offer 2 nothing has to be borrowed.'}`,
      },
      {
        text: [
          '**(c) What is left, and advice**',
          `1. Offer 1: ${inr(at1[3] as number)} − ${inr(int1)} = **${inr(end1)}**. Offer 2: ${int2 > 0 ? `${inr(at2[3] as number)} − ${inr(int2)} = ` : ''}**${inr(end2)}**.`,
          better === 1
            ? `2. **Take offer 1**, if the order is certain and the bank lends ${inr(peak)}. It leaves ${inr(end1 - end2)} more, even after the interest.`
            : `2. **Take offer 2.** It leaves ${inr(end2 - end1)} more. The owner looked at the prices only. The interest that offer 2 saves is worth more than the higher price of offer 1.`,
          `3. **If the order ends after two quarters:** offer 1 would have left a gap of ${inr(-(at1[1] as number))}, and offer 2 ${(at2[1] as number) < 0 ? `a gap of ${inr(-(at2[1] as number))}` : `a surplus of ${inr(at2[1] as number)}`}, both before interest. The slow first ones would be built, and the quick ones would never come.${better === 1 ? ' So ask for a term that pays for the hours worked if the customer stops early.' : ' This speaks for offer 2 as well.'}`,
          '4. **The reason behind it:** hours fall along the curve, but one price for all does not. A price that is higher at the start brings the money in when it is needed.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Hours of the four quarters: ${hours.map((h) => num(h)).join(', ')}`),
      step(1, 'Cost of each quarter'),
      step(1, `Offer 1: sums missing, up to ${inr(peak)}, and interest ${inr(int1)}`),
      step(1, int2 > 0 ? `Offer 2: sums missing, and interest ${inr(int2)}` : 'Offer 2: nothing is missing, so no interest'),
      step(1, `Left in the end: ${inr(end1)} and ${inr(end2)}`),
      step(1, `Advice: offer ${better}, with the reason`),
      step(1, 'An early end: the first ones cost more than one price for all covers'),
    ],
    watch: [
      'Hours of a quarter are the difference of two totals.',
      'What is missing adds up from quarter to quarter.',
      'Compare the offers after interest, and not by the sum of the prices.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const first = grab(s, /takes ([\d,]+) hours/);
  const sizes = [grab(s, /customer: (\d+) in/), grab(s, /quarter, then (\d+),/), grab(s, /then \d+, (\d+) and/), grab(s, /then \d+, \d+ and (\d+)\./)];
  const [material, hour] = [grab(s, /for each costs ₹ ([\d,]+)/), grab(s, /and an hour ₹ ([\d,]+)/)];
  const [price, start, rest] = [grab(s, /1:\*\* ₹ ([\d,]+)/), grab(s, /2:\*\* ₹ ([\d,]+)/), grab(s, /and ₹ ([\d,]+) for each later/)];
  const interest = Number(/at (\d+)% for the quarter/.exec((s.conventions ?? []).join(' '))?.[1]) / 100;
  const H = readHours(s, 0, 1, first);
  const table = s.prompt.tables?.[0]?.rows ?? [];
  if (at(s, 0, table.length - 1, 0) !== sum(sizes)) return false;
  let done = 0;
  const purse = { one: 0, two: 0, bank1: 0, bank2: 0, peak: 0, h3: 0 };
  sizes.forEach((n, i) => {
    // The bank is asked at the start of a quarter for what was missing at the end of the last one.
    purse.bank1 += interest * Math.max(0, -purse.one);
    purse.bank2 += interest * Math.max(0, -purse.two);
    purse.peak = Math.max(purse.peak, -purse.one);
    const h = H(done + n) - H(done);
    if (i === 2) purse.h3 = h;
    purse.one += n * (price - material) - h * hour;
    purse.two += n * ((i === 0 ? start : rest) - material) - h * hour;
    done += n;
  });
  const [end1, end2] = [purse.one - purse.bank1, purse.two - purse.bank2];
  if (Math.min(end1, end2) <= 0 || /\*\*Take offer (\d)/.exec(allText(s))?.[1] !== (end1 > end2 ? '1' : '2')) return false;
  return agrees(s, { h3: purse.h3, peak: purse.peak, int1: Math.round(purse.bank1), end1: Math.round(end1), end2: Math.round(end2), gain: Math.round(Math.abs(end1 - end2)) });
}

export const cashUnit = unitsFor('N13')(4, 'Two offers for one order', 'Hours and cost of four quarters on the curve, money missing and interest under two ways of payment, and advice', { build: patient(build, 4000), verify });
