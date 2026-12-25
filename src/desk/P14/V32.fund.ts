/** V32.d2: the characteristic line of a fund from five years above the risk-free rate; alpha, fit, and a claim to be answered. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { LAKH, amount, at, bare, dec, gap, near, patient, plainCheck, points, rate, readRate, sum, tidy } from './V32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

/** Distances from the average for market and fund, with a beta of one decimal and a fit close to a whole percent. */
const CASES = [
  { m: [6, 14, -12, 2, -10], s: [0, 12, -6, 7, -13], b: 0.8 },
  { m: [-10, 9, 11, -3, -7], s: [-12, 6, 10, -6, 2], b: 0.8 },
  { m: [-4, -6, 8, 10, -8], s: [2, -9, 9, 5, -7], b: 0.8 },
  { m: [-14, 2, 10, -12, 14], s: [-13, -1, 6, -16, 24], b: 1.2 },
  { m: [13, 9, -9, -8, -5], s: [19, 7, -4, -16, -6], b: 1.2 },
  { m: [4, 13, -3, -14, 0], s: [3, 23, -1, -11, -14], b: 1.2 },
  { m: [1, -12, 10, -6, 7], s: [-2, -19, 8, -5, 18], b: 1.4 },
  { m: [-2, -8, -9, 14, 5], s: [-2, -9, -18, 15, 14], b: 1.4 },
  { m: [0, 8, 9, -8, -9], s: [-1, 5, 19, -12, -11], b: 1.4 },
  { m: [9, -14, -5, -3, 13], s: [9, -10, -3, 0, 4], b: 0.6 },
  { m: [-10, 14, -4, 3, -3], s: [-5, 10, -5, -2, 2], b: 0.6 },
  { m: [2, -8, -10, 7, 9], s: [6, -17, -12, 14, 9], b: 1.5 },
  { m: [3, 8, 6, -5, -12], s: [-2, 12, 15, -9, -16], b: 1.5 },
  { m: [10, -7, -8, 14, -9], s: [13, -5, -8, 22, -22], b: 1.5 },
] as const;
const FUNDS = ['Suryoday Growth Fund', 'Chandni Equity Fund', 'Himshikhar Fund', 'Nayi Disha Fund', 'Panchvati Fund'] as const;
const HELD = 10 * LAKH;
const cell = (x: number) => `${x < 0 ? '−' : ''}${num(Math.abs(x))}`;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASES);
  const fund = rng.pick(FUNDS);
  const order = rng.shuffle([0, 1, 2, 3, 4]);
  const [dm, ds] = [order.map((i) => at(c.m, i)), order.map((i) => at(c.s, i))];
  const bills = Array.from({ length: 5 }, () => rng.int(5, 8));
  const am = rng.int(3, 9);
  const as = rng.int(2, 14);
  const alpha = tidy(as - c.b * am);
  const lead = as - am;
  if (lead === 0 || Math.abs(alpha) < 0.8 || Math.abs(alpha) > 3.5) return null;
  const [cross, square, own] = [sum(dm.map((x, i) => x * at(ds, i))), sum(dm.map((x) => x * x)), sum(ds.map((x) => x * x))];
  const share = (cross * cross * 100) / (square * own);
  const fit = near(share);
  const [f, p] = [rng.pick([5, 6, 7]), rng.int(5, 9)];
  const bench = near((f + c.b * p) * (HELD / 100));
  const yearly = near(Math.abs(alpha) * (HELD / 100));
  if (!clean(cross, square, yearly, fit, bench) || Math.abs(share - fit) > 0.4) return null;
  const [market, returns] = [dm.map((x, i) => x + am + at(bills, i)), ds.map((x, i) => x + as + at(bills, i))];
  const good = alpha > 0;
  const claim = lead > 0
    ? `The manager writes: “We beat the market by ${points(lead)} a year on average. This shows our skill, so our fee should rise.”`
    : `One trustee says: “The fund lagged behind the market by ${points(-lead)} a year on average. So the manager has failed.”`;
  const reply = lead > 0
    ? good ? 'The manager is right in part. The lead over the market is not the measure' : 'The claim is wrong. The lead over the market came from the higher beta'
    : good ? 'The reproach is wrong. A fund with a low beta has to lag in good years' : 'The trustee is right about the result, but the lag behind the market is not the measure';
  return {
    prompt: {
      text: `A school trust holds units of ${inr(HELD)} in the ${fund}. The table shows five yearly returns, after all costs of the fund. ${claim}\n\n(a) Find the characteristic line of the fund from the returns above the risk-free rate.\n(b) What was its alpha, in points and in rupees a year on ${inr(HELD)}? Reply to the statement.\n(c) Which part of the variance of the fund does the market explain? What does the rest mean for a trust that holds nothing else?\n(d) Next year treasury bills give ${f}%, and the market is expected to beat them by ${p} points. What gain does the model give for ${inr(HELD)} at the beta of the fund?\n(e) The trust could reach the same beta with a cheap index fund and treasury bills, or a loan at their rate. Should it leave the ${fund}?`,
      tables: [{ head: ['Year', 'Fund', 'Market', 'Treasury bills'], rows: returns.map((x, i) => [String(i + 1), rate(x), rate(at(market, i)), rate(at(bills, i))]) }],
    },
    conventions: ['Take the treasury bill rate of each year as the risk-free rate of that year.', 'Use the method of least squares. Take returns in percent, as 12 and not 0.12.', 'Give the part that is explained as a whole percent.'],
    checkpoints: [
      plainCheck('cross', 'Sum of the products of the distances from the two averages', cross, 'Take the bill rate off each year first. Then find both averages.'),
      plainCheck('square', 'Sum of the squared distances of the market', square, 'Use the returns of the market above the bill rate.'),
      amount('alpha', `Alpha on ${inr(HELD)} for one year, without its sign`, yearly, 'Average of the fund less beta × average of the market, both above the bill rate.', (o) => Math.abs(as - ((o.cross ?? 0) / (o.square ?? 1)) * am) * (HELD / 100), 0.005),
      plainCheck('fit', 'Part of the variance that the market explains, in percent', fit, 'Square the sum of products. Divide it by both sums of squares.', (o) => ((o.cross ?? 0) ** 2 * 100) / ((o.square ?? 1) * own), 0.45),
      amount('bench', `Gain that the model gives next year on ${inr(HELD)}`, bench, 'Bill rate + beta × market premium. No alpha in it.', (o) => (f + ((o.cross ?? 0) / (o.square ?? 1)) * p) * (HELD / 100), 0.005),
    ],
    answer: [
      {
        text: `**(a) Characteristic line**\nReturns above the bill rate have an average of ${as} points for the fund and ${am} points for the market.`,
        tables: [{
          caption: 'Returns above the bill rate, and distances (d) from their averages',
          head: ['Year', 'Fund', 'Market', 'd of fund', 'd of market', 'Product', 'd of market squared'],
          rows: [...dm.map((x, i) => [String(i + 1), cell(at(ds, i) + as), cell(x + am), cell(at(ds, i)), cell(x), cell(x * at(ds, i)), cell(x * x)]), ['**Total**', '', '', '0', '0', `**${cell(cross)}**`, `**${cell(square)}**`]],
        }],
      },
      { text: `Beta = ${num(cross)} ÷ ${num(square)} = **${c.b}**. Intercept = ${as} − ${c.b} × ${am} = ${alpha < 0 ? '−' : ''}${bare(Math.abs(alpha))}.\nThe line: fund above bills = ${alpha < 0 ? '−' : ''}${bare(Math.abs(alpha))} + ${c.b} × market above bills.` },
      { text: `**(b) Alpha**\nAs both returns are measured above the bill rate, the intercept is alpha: **${gap(alpha)}** a year, or ${good ? 'a gain' : 'a loss'} of **${inr(yearly)}** on ${inr(HELD)}.\n**${reply}.** At a beta of ${c.b}, the model called for ${points(c.b * am)} above bills, and the fund had ${points(as)}.` },
      { text: `**(c) Fit**\nThe squared distances of the fund add up to ${num(own)}. Explained: ${num(cross)}² ÷ (${num(square)} × ${num(own)}) = ${bare(tidy(near(share * 10) / 10))}%, or about **${fit}%**.\nThe other ${100 - fit}% is own risk. A wide portfolio would lose most of it. The trust holds this fund alone and bears it in full, without any reward in the model.` },
      { text: `**(d) Next year**\n${f}% + ${c.b} × ${p}% = ${rate(f + c.b * p)}, so the gain is **${inr(bench)}**. The model has no place for the past alpha.` },
      {
        text: good
          ? `**(e) Advice: stay for now, but do not rely on the alpha.**\nThe fund added ${inr(yearly)} a year above what its beta called for, and this after its costs. But five years are few, and ${100 - fit}% of the variance is own risk, so chance may have helped. The trust should not pay a higher fee, should put new money into the index fund to spread its risk, and should look at alpha again each year.`
          : `**(e) Advice: leave the fund.**\nIt gave ${inr(yearly)} a year less than the index fund and bills would have given at the same beta, and it added own risk on top. Five years do not prove that this will go on, but nothing speaks for paying the dearer fund. Before the change, the trust should ask about exit charges and tax.`,
      },
    ],
    guide: [
      step(1, 'Returns of fund and market above the bill rate of each year, with their averages'),
      step(1, `Sums of ${num(cross)} and ${num(square)}, and a beta of ${c.b}`),
      step(1, `Alpha of ${gap(alpha)}, or ${inr(yearly)} on the units held`),
      step(1, 'Reply to the statement: beta, and not the market return, sets the measure'),
      step(1, `Market explains about ${fit}% of the variance; the rest is own risk that the trust bears`),
      step(1, `Gain of ${inr(bench)} from the model for next year`),
      step(1, 'Clear advice with a reason, and the short record as a limit'),
    ],
    watch: [
      'Take the bill rate off each year by itself, as it changes from year to year.',
      'Do not add the past alpha to the forecast of the model.',
      'A good fit does not mean a good fund. It means that the market explains its movements.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(readRate) as [number, number, number]);
  const [y, x] = [rows.map((r) => r[0] - r[2]), rows.map((r) => r[1] - r[2])];
  const n = rows.length;
  const add = (g: (i: number) => number) => rows.reduce((t, _, i) => t + g(i), 0);
  const [ty, tx] = [add((i) => at(y, i)), add((i) => at(x, i))];
  const [cross, square, own] = [add((i) => at(x, i) * at(y, i)) - (tx * ty) / n, add((i) => at(x, i) ** 2) - tx ** 2 / n, add((i) => at(y, i) ** 2) - ty ** 2 / n];
  const [held, f, p] = [dec(s, /units of ₹ ([\d,]+) in/), dec(s, /treasury bills give (\d+)%/), dec(s, /beat them by (\d+) points/)];
  const alpha = (ty - (cross / square) * tx) / n;
  return (s.answer[5]?.text ?? '').includes('stay for now') === alpha > 0 && agrees(s, { cross: near(cross), square: near(square), alpha: near((Math.abs(alpha) * held) / 100), fit: near((cross ** 2 * 100) / (square * own)), bench: near(((f + (cross / square) * p) * held) / 100) });
}

export const fundUnit = unitsFor('V32')(2, 'A fund and its characteristic line', 'Returns above the bill rate, beta, alpha, the fit, a forecast, and a reply to a claim', { build: patient(build, 400), verify });
