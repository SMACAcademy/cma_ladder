/** F02.d3: four offers for one asset: cash, an uneven stream, equal sums that start late, and a sum that grows for ever. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, byYear, dot, factorNamed, factorTable, factorText, grab, pickCompany, presentValues, pv, pva, rupeeCheck, statement, sum, yearColumn } from './F02.kit';
import { agrees, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('F02');
const ASSETS = ['a patent for a water filter', 'the rights to a cartoon series', 'a stone quarry', 'a brand of herbal soap', 'a design for a folding cycle', 'a recipe for a snack'] as const;
const NAMES = ['A', 'B', 'C', 'D'] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const rate = rng.pick([10, 12, 14, 15]);
  const base = rng.int(8, 40) * 100_000;
  const near = (x: number, unit: number) => Math.round(x / unit) * unit;
  const lump = near(base * rng.pick([0.94, 1, 1.06]), 50_000);
  // B: uneven over four years, largest in the middle.
  const f = [1, 2, 3, 4].map((n) => pv(rate, n));
  const shape = rng.pick([[0.2, 0.5, 0.45, 0.2], [0.5, 0.2, 0.4, 0.2], [0.15, 0.35, 0.5, 0.4], [0.45, 0.4, 0.1, 0.35]] as const);
  const b = shape.map((x) => near(x * base * rng.pick([0.97, 1, 1.04]), 10_000));
  // C: equal sums after `wait` empty years.
  const [wait, n] = [rng.int(2, 3), rng.int(5, 8)];
  const [series, back] = [pva(rate, n), pv(rate, wait)];
  const pay = near((base * rng.pick([0.92, 1, 1.05])) / (series * back), 10_000);
  // D: grows for ever.
  const growth = rng.int(3, 6);
  const next = near((base * rng.pick([0.93, 0.98, 1.07]) * (rate - growth)) / 100, 5000);
  const vb = Math.round(dot(b, f));
  const vcEnd = Math.round(pay * series);
  const vc = Math.round(vcEnd * back);
  const vd = Math.round((next * 100) / (rate - growth));
  const worth = [lump, vb, vc, vd];
  const order = [0, 1, 2, 3].sort((x, y) => at(worth, y) - at(worth, x));
  const [first, second] = [at(order, 0), at(order, 1)];
  const lead = at(worth, first) - at(worth, second);
  if (lead < 0.012 * base) return null;
  // The bare rupees tell another story than the present values.
  const most = pay * n > sum(b) ? 'C' : 'B';
  if (most === NAMES[first]) return null;
  return {
    prompt: {
      text: `${firm} wants to sell ${rng.pick(ASSETS)}. It has four offers:\n- **Offer A:** ${inr(lump)} in cash today.\n- **Offer B:** the four payments in the table, at the ends of years 1 to 4.\n- **Offer C:** nothing for ${wait} years, and then ${inr(pay)} at the end of each year for ${n} years, the first at the end of year ${wait + 1}.\n- **Offer D:** ${inr(next)} at the end of year 1, and ${growth}% more each year than the year before, for ever.\n\nMoney is worth ${rate}% a year to the company.\n\n(a) Work out what each offer is worth today, and rank the four.\n(b) The sales head prefers Offer ${most}, because among the offers with an end date it brings in the most rupees. Answer in two or three sentences.\n(c) Which of the offers would gain most if money were worth less than ${rate}%? Give the reason, and name one risk of that offer.`,
      tables: [byYear([['Offer B (₹)', b]]), factorTable(rate, [...f.map((x, i) => [`₹ 1 at the end of year ${i + 1}`, x] as const), [`₹ 1 a year for ${n} years`, series]])],
    },
    conventions: [`For Offer C, find the value at the end of year ${wait} first, and then bring it back to today.`, 'Interest is compounded once a year. Use the factors given, and round amounts to the nearest rupee.', 'Take all buyers as equally sure to pay. Ignore income tax.'],
    checkpoints: [
      rupeeCheck('b', 'Offer B, worth today', vb, 'Each payment takes the factor of its own year.'),
      rupeeCheck('end', `Offer C, worth at the end of year ${wait}`, vcEnd, 'An annuity factor gives the value one year before the first payment.'),
      rupeeCheck('c', 'Offer C, worth today', vc, `Bring the value back by ${wait} years.`, (o) => (o.end ?? 0) * back, 1),
      rupeeCheck('d', 'Offer D, worth today', vd, 'Next payment, divided by the rate less the growth.'),
      rupeeCheck('lead', 'Lead of the best offer over the second best', lead, 'Compare all four values at today’s date.', (o) => {
        const v = [lump, o.b ?? 0, o.c ?? 0, o.d ?? 0].sort((x, y) => y - x);
        return at(v, 0) - at(v, 1);
      }, 2),
    ],
    answer: [
      { text: `**(a) Value today**\nOffer A is worth ${inr(lump)}, as it is cash today.`, tables: [presentValues('Offer B (₹)', b, f, rate, 1, 'Worth today')] },
      { text: `Offer C at the end of year ${wait}: ${inr(pay)} × ${factorText(series)} = ${inr(vcEnd)}.\nOffer C today: ${inr(vcEnd)} × ${factorText(back)} = **${inr(vc)}**.\nOffer D: ${inr(next)} ÷ (${rate}% − ${growth}%) = **${inr(vd)}**.` },
      {
        text: `Offer ${NAMES[first]} is the best. It leads Offer ${NAMES[second]} by **${inr(lead)}**.`,
        tables: [statement('The four offers in order', ['Worth today (₹)', 'Rank'], order.map((k, i) => [`Offer ${NAMES[k as 0]}`, at(worth, k), String(i + 1)] as const))],
      },
      {
        text: `**(b) Answer to the sales head**\nOffer ${most} does bring in more rupees than ${most === 'C' ? 'the four payments of Offer B' : 'Offer C'}, ${inr(most === 'C' ? pay * n : sum(b))} against ${inr(most === 'C' ? sum(b) : pay * n)}. But these rupees come in different years. At ${rate}% a rupee of a later year is worth less today, so totals without discounting mean nothing. On values today, Offer ${NAMES[first]} comes first and Offer ${most} is number ${order.indexOf(NAMES.indexOf(most)) + 1}.`,
      },
      {
        text: `**(c) If money were worth less**\nOffer D would gain most, because most of its value lies far in the future, and distant sums react most to the rate. Its divisor is only ${rate}% − ${growth}% = ${rate - growth}%, so one point less raises its value by ${Math.round(100 / (rate - growth - 1))}%.\nA risk: the buyer may not be able to keep raising the payment by ${growth}% for ever, or may close down one day.`,
      },
    ],
    guide: [
      step(1, `Offer B, year by year: ${inr(vb)}`),
      step(0.5, `Offer C one year before its first payment: ${inr(vcEnd)}`),
      step(1, `Offer C brought back by ${wait} years: ${inr(vc)}`),
      step(1, `Offer D as a growing perpetuity: ${inr(vd)}`),
      step(1, `The four ranked at today’s values, with Offer ${NAMES[first]} first`),
      step(1, 'Answer to the sales head: rupees of different years cannot be added as they stand'),
      step(1, 'Offer D gains most, as its payments lie furthest away'),
      step(0.5, 'One sensible risk of Offer D'),
    ],
    watch: [
      `Bring Offer C back by ${wait} years and not by ${wait + 1}. The annuity factor has covered the last step already.`,
      'In Offer D, the first payment is given. Do not raise it by the growth.',
      'A lower discount rate helps distant sums more than near ones.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const n = (re: RegExp) => grab(s, re);
  const f = [1, 2, 3, 4].map((y) => factorNamed(s, `end of year ${y}`));
  const flows = yearColumn(s, 'Offer B');
  const b = Math.round(flows.reduce((t, x, i) => t + x * at(f, i), 0));
  const wait = n(/nothing for (\d) years/);
  const end = Math.round(n(/and then ₹ ([\d,]+) at/) * factorNamed(s, 'a year for'));
  const c = Math.round(end * at(f, wait - 1));
  const d = Math.round((100 * n(/Offer D:\*\* ₹ ([\d,]+) at/)) / (n(/worth (\d+)% a year/) - n(/and (\d+)% more/)));
  const [x, y] = [n(/Offer A:\*\* ₹ ([\d,]+) in/), b, c, d].sort((p, q) => q - p) as [number, number];
  return agrees(s, { b, end, c, d, lead: x - y });
}

export const offersUnit = unitOf(3, 'Four offers for one asset', 'The value today of four kinds of payment, a ranking, and a reply to a manager who adds up rupees', { build, verify });
