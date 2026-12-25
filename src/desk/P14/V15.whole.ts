/** V15.d1, a whole question: a sale and lease back from both sides, with the new owner’s limited depreciation, and advice. */
import { cashFromSale, rentFor } from '@/engine/investment/leasing';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, amount, annuity4, at, f4, factors4, grab, inr, near, num, onEdge, patient, step, unitsFor } from './V13.kit';

const CASTS = [
  { firm: 'Meghdoot Weaving Mills', buyer: 'Sthira Lease Finance', one: 'dye house', use: 'new looms' },
  { firm: 'Kasturi Spices', buyer: 'Nivesh Rentals', one: 'grinding plant', use: 'a larger packing hall' },
  { firm: 'Dakshina Offset', buyer: 'Adhara Leasing', one: 'press line', use: 'stocks of paper before a price rise' },
  { firm: 'Vaigai Cycles', buyer: 'Sthira Lease Finance', one: 'paint shop', use: 'a new model' },
  { firm: 'Parijat Nursing Homes', buyer: 'Nivesh Rentals', one: 'laboratory', use: 'a second ward' },
] as const;

interface Facts { price: number; book: number; debt: number; rent: number; n: number; endS: number; endB: number; t1: number; k1: number; t2: number; k2: number }
function sums({ price, book, debt, rent, n, endS, endB, t1, k1, t2, k2 }: Facts) {
  const [a1, f1] = [annuity4(k1, n), at(factors4(k1, n), n - 1)];
  const [a2, f2] = [annuity4(k2, n), at(factors4(k2, n), n - 1)];
  const dep = book / n;
  const tax = ((price - book) * t1) / 100;
  const net = cashFromSale({ price, book, taxPct: t1 });
  const raw = { rents: ((rent * (100 - t1)) / 100) * a1, shield: ((dep * t1) / 100) * a1, last: ((endS * (100 - t1)) / 100) * f1, shieldB: ((dep * t2) / 100) * a2, lastB: ((endB * (100 - t2)) / 100) * f2 };
  const [rents, shield, last, shieldB, lastB] = [raw.rents, raw.shield, raw.last, raw.shieldB, raw.lastB].map(near) as [number, number, number, number, number];
  const lost = rents + shield + last;
  const cover = price - shieldB - lastB;
  return { a1, f1, a2, f2, dep, tax, net, left: net - debt, raw, rents, shield, last, lost, gain: net - lost, high: near(rentFor(net - shield - last, a1, t1)), shieldB, lastB, cover, low: near(rentFor(cover, a2, t2)) };
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const n = rng.pick([4, 5]);
  const [loan, t1, k1] = rng.pick([[12, 25, 9], [16, 25, 12], [15, 40, 9], [10, 30, 7], [20, 30, 14]] as const);
  const [t2, k2] = [rng.pick([25, 30, 40]), rng.pick([7, 8, 9, 10])];
  const price = rng.step(8, 60, 2) * n * 2_00_000;
  const book = Math.round((price * rng.pick([0.65, 0.7, 0.75, 0.8, 0.9])) / (n * 1_00_000)) * n * 1_00_000;
  const debt = Math.round((price * rng.pick([0.1, 0.15, 0.2])) / 1_00_000) * 1_00_000;
  const endS = Math.round((price * rng.pick([0.1, 0.15])) / 1_00_000) * 1_00_000;
  const endB = endS + Math.round((price * rng.pick([0.05, 0.1, 0.15])) / 1_00_000) * 1_00_000;
  const base = { price, book, debt, rent: 0, n, endS, endB, t1, k1, t2, k2 };
  const free = sums(base);
  if (endB === endS || book >= price || Math.abs(free.high - free.low) < 0.02 * free.high || Math.abs(free.high - free.low) > 0.2 * free.high) return null;
  const fair = free.high > free.low;
  // The buyer never asks for less than its own floor.
  const rent = Math.round((free.low + (fair ? (free.high - free.low) * rng.pick([0.3, 0.5]) : free.low * rng.pick([0.01, 0.02]))) / 1000) * 1000;
  const s = sums({ ...base, rent });
  if (fair !== s.gain > 0 || Math.abs(s.gain) < 0.005 * price || rent <= s.low || onEdge(...Object.values(s.raw), rentFor(s.net - s.shield - s.last, s.a1, t1), rentFor(s.cover, s.a2, t2))) return null;
  const row = (k: number) => [`${k}%`, ...factors4(k, n).map(f4), f4(annuity4(k, n))];
  return {
    prompt: {
      text: `${c.firm} needs cash for ${c.use}. ${c.buyer} offers to buy its ${c.one} for ${inr(price)} and to lease it back for ${n} years at ${inr(rent)}, paid at the end of each year. A loan of ${inr(debt)} on the ${c.one} would have to be paid back on the day of the sale.\n- The written-down value for tax is ${inr(book)}. If kept, the ${c.one} would be written off in equal parts over the next ${n} years, down to nil, and could then be sold for ${inr(endS)}.\n- ${c.firm} pays tax at ${t1}% and could borrow at ${loan}% before tax.\n- ${c.buyer} pays tax at ${t2}% and wants ${k2}% a year after tax. For tax, it may write off only the ${inr(book)}, in the same equal parts. With its many customers, it expects to sell the ${c.one} for ${inr(endB)} at the end.\n\n(a) How much cash is left for ${c.firm} on the day of the sale, after tax and after the old loan?\n(b) Is the deal better than keeping the ${c.one}, and by how much in money of today?\n(c) What is the highest rent that ${c.firm} should pay?\n(d) What is the lowest rent that ${c.buyer} can take?\n(e) Advise ${c.firm}. When would you still say the opposite?`,
      tables: [{ head: ['Rate', ...Array.from({ length: n }, (_, i) => `Year ${i + 1}`), 'Sum'], rows: (k1 === k2 ? [k1] : [k1, k2].sort((x, y) => x - y)).map(row) }],
    },
    conventions: ['A price above the written-down value is a gain, taxed on the day of the sale. Both sales at the end are taxed in full. Every deduction saves tax at the end of its year.', `${c.firm} discounts at what a loan costs it after tax. The old loan carries the same rate, so paying it back neither gains nor loses anything in (b).`, 'Round each present value and each rent to the nearest rupee.'],
    checkpoints: [
      amount('left', `Cash left for ${c.firm} after tax and loan`, s.left, 'Tax falls on the gain only.'),
      amount('lost', 'What the deal gives up, in money of today', s.lost, 'Rents after tax, tax saved by depreciation, and the later sale after tax.'),
      amount('gain', 'Gain or loss of the deal, in money of today, without its sign', Math.abs(s.gain), 'Compare with the cash before the old loan is paid back.', (o) => Math.abs((o.left ?? 0) + debt - (o.lost ?? 0)), 0.004),
      amount('high', 'Highest rent of the seller', s.high, 'Start from the rent offered, and change it by the gain or loss of (b), turned into a yearly sum before tax.', (o) => near(rent + (Math.sign(s.gain) * (o.gain ?? 0)) / s.a1 / (1 - t1 / 100)), 0.0003),
      amount('cover', 'Sum that the rents must cover for the buyer', s.cover, 'Price, less tax saved on the seller’s written-down value, less the sale after tax.'),
      amount('low', 'Lowest rent of the buyer', s.low, 'Divide by the annuity factor and by one less the tax rate.', (o) => near(rentFor(o.cover ?? 0, s.a2, t2)), 0.0003),
    ],
    answer: [
      { text: `**(a) Cash on the day of the sale**\nTax: (${num(price)} − ${num(book)}) × ${t1}% = ${inr(s.tax)}. After tax: ${num(price)} − ${num(s.tax)} = ${inr(s.net)}.\nLess the old loan: ${num(s.net)} − ${num(debt)} = **${inr(s.left)}**.` },
      { text: `**(b) Deal or no deal**\nRate: ${loan}% × ${(100 - t1) / 100} = ${k1}%.\nRents after tax: ${num((rent * (100 - t1)) / 100)} × ${f4(s.a1)} = ${inr(s.rents)}.\nTax saving lost: ${num(s.dep)} × ${t1}% × ${f4(s.a1)} = ${inr(s.shield)}.\nLater sale lost: ${num((endS * (100 - t1)) / 100)} × ${f4(s.f1)} = ${inr(s.last)}.\nGiven up in all: **${inr(s.lost)}**. Against ${inr(s.net)} after tax, this is a ${s.gain > 0 ? 'gain' : 'loss'} of **${inr(Math.abs(s.gain))}**.` },
      { text: `**(c) Highest rent for ${c.firm}**\nLeft for rents: ${num(s.net)} − ${num(s.shield)} − ${num(s.last)} = ${inr(s.net - s.shield - s.last)}.\n÷ ${f4(s.a1)} ÷ ${(100 - t1) / 100} = **${inr(s.high)}**.` },
      { text: `**(d) Lowest rent for ${c.buyer}**\nTax saved: ${num(s.dep)} × ${t2}% × ${f4(s.a2)} = ${inr(s.shieldB)}. Sale after tax: ${num((endB * (100 - t2)) / 100)} × ${f4(s.f2)} = ${inr(s.lastB)}.\nTo be covered: ${num(price)} − ${num(s.shieldB)} − ${num(s.lastB)} = **${inr(s.cover)}**.\n÷ ${f4(s.a2)} ÷ ${(100 - t2) / 100} = **${inr(s.low)}**.` },
      {
        text: s.gain > 0
          ? `**(e) Advice**\n**Accept, but bargain first.** The deal is better than a loan at ${loan}%. The buyer could go down to ${inr(s.low)}, so up to ${inr(rent - s.low)} a year can still be won.\nI would say the opposite if ${c.firm} needs the ${c.one} for longer than ${n} years and gets no right to renew, or if its income is too unsure for fixed rents: it would then lose the use of the ${c.one}.`
          : `**(e) Advice**\n**Do not accept.** This money is dearer than a loan at ${loan}%. The buyer cannot go down to ${inr(s.high)} either, as it needs ${inr(s.low)}. So bargaining does not help. ${c.firm} should borrow on the ${c.one}.\nI would say the opposite if no bank lends to ${c.firm} and the cash for ${c.use} earns clearly more than this deal costs.`,
      },
    ],
    guide: [
      step(1, `Tax on the gain only, and cash left of ${inr(s.left)}`),
      step(1, `Rate after tax of ${k1}%, and rents after tax worth ${inr(s.rents)}`),
      step(1, `Lost depreciation and lost sale counted as costs, ${inr(s.lost)} given up in all`),
      step(1, `${s.gain > 0 ? 'Gain' : 'Loss'} of ${inr(Math.abs(s.gain))}, with the old loan left out`),
      step(1, `Highest rent of ${inr(s.high)}`),
      step(1, `Buyer: write-off of ${inr(book)} only, and lowest rent of ${inr(s.low)}`),
      step(1, 'Clear advice that follows from both limits, and a case in which it would turn'),
    ],
    watch: ['Tax the gain, and not the whole price.', 'The seller gives up more than the rents: the depreciation and the value at the end go too.', 'The buyer pays the full price but writes off the seller’s value.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [price, n, rent, debt, book, endS, t1, loan, t2, k2, endB] = [/ for ₹ ([\d,]+) and to lease/, /back for (\d) years/, /years at ₹ ([\d,]+)/, /A loan of ₹ ([\d,]+)/, /for tax is ₹ ([\d,]+)/, /then be sold for ₹ ([\d,]+)/, /pays tax at (\d+)% and could/, /borrow at (\d+)%/, /pays tax at (\d+)% and wants/, /wants (\d+)% a year/, /for ₹ ([\d,]+) at the end\./].map((r) => grab(s, r)) as [number, number, number, number, number, number, number, number, number, number, number];
  const x = sums({ price, book, debt, rent, n, endS, endB, t1, k1: (loan * (100 - t1)) / 100, t2, k2 });
  return (s.answer[4]?.text ?? '').includes(x.gain > 0 ? '**Accept, but' : '**Do not accept') && x.high > rent === x.gain > 0 && rent > x.low
    && agrees(s, { left: x.left, lost: x.lost, gain: Math.abs(x.gain), high: x.high, cover: x.cover, low: x.low });
}

export const wholeUnit = wholeQuestion(unitsFor('V15')(1, 'A sale and lease back from both sides', 'Cash after tax and loan, gain or loss against keeping the asset, highest rent of the seller, lowest rent of the buyer, and advice', { build: patient(build, 2000), verify }));
