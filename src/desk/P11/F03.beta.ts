/** F03.d2: beta from five years of returns, the required return, a verdict on the price, and the split of the variance. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, bare, column, pickCompany, plainCheck, rate, roughPercent, squareCheck, sum, tidy } from './F03.kit';
import { agrees, num, step, unitsFor } from './kit';

const unitOf = unitsFor('F03');

/** Distances from the average for market and share over five years, with an exact beta and whole variances. */
const CASES = [
  { m: [5, -9, 2, -11, 13], y: [11, -19, 6, -14, 16], b: 1.5 },
  { m: [-14, 0, 12, 4, -2], y: [-25, 1, 14, 7, 3], b: 1.5 },
  { m: [11, -2, -10, 4, -3], y: [14, 0, -19, 3, 2], b: 1.4 },
  { m: [5, -10, 0, 10, -5], y: [2, -11, 6, 3, 0], b: 0.6 },
  { m: [2, -11, 15, -9, 3], y: [8, -22, 18, -12, 8], b: 1.5 },
  { m: [7, -5, -11, 6, 3], y: [18, -11, -13, 6, 0], b: 1.5 },
  { m: [-10, -4, 2, -2, 14], y: [-8, -2, -1, 5, 6], b: 0.5 },
  { m: [1, 9, -15, 13, -8], y: [-6, 3, -9, 10, 2], b: 0.5 },
  { m: [-15, 12, 13, 4, -14], y: [-18, 12, 22, 7, -23], b: 1.4 },
  { m: [-4, 9, 13, -3, -15], y: [-8, 12, 17, 2, -23], b: 1.4 },
  { m: [-15, 12, 9, -7, 1], y: [-18, 18, 19, -14, -5], b: 1.5 },
  { m: [-10, -1, 3, -3, 11], y: [-12, 7, 6, 0, -1], b: 0.5 },
] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const c = rng.pick(CASES);
  const [mm, ms] = [rng.int(9, 15), rng.int(9, 18)];
  const order = rng.shuffle([0, 1, 2, 3, 4]);
  const [dm, ds] = [order.map((i) => at(c.m, i)), order.map((i) => at(c.y, i))];
  const [market, share] = [dm.map((x) => x + mm), ds.map((x) => x + ms)];
  const [cross, square, own] = [sum(dm.map((x, i) => x * at(ds, i))), sum(dm.map((x) => x * x)), sum(ds.map((x) => x * x))];
  const free = rng.pick([5, 6, 7]);
  const premium = c.b === 1.5 || c.b === 0.5 ? rng.pick([6, 8, 10]) : rng.pick([5, 10]);
  const need = free + c.b * premium;
  const offers = need + rng.pick([-3, -2, 2, 3]);
  if (offers === ms || need === ms || !Number.isInteger(need)) return null;
  const [total, marketPart] = [own / 5, tidy((c.b * c.b * square) / 5)];
  const alone = tidy(total - marketPart);
  /** A distance or a product: '−1,050'. */
  const cell = (x: number) => `${x < 0 ? '−' : ''}${num(Math.abs(x))}`;
  const cheap = offers > need;
  return {
    prompt: {
      text: `The table shows the yearly returns on the shares of ${firm} and on the market as a whole. Treasury bills give ${free}%, and the market is expected to return ${free + premium}% next year. At today’s price, analysts expect the share to return ${offers}% next year.\n\n(a) Find the beta of the share from the five years.\n(b) What return does the capital asset pricing model require on the share?\n(c) Is the share priced too high or too low? What should happen to its price if the analysts are right and the model holds?\n(d) Split the variance of the share into the part due to the market and the part that is its own. What does the split mean for someone who holds many shares?`,
      tables: [{ head: ['Year', 'Share', 'Market'], rows: share.map((x, i) => [String(2021 + i), rate(x), rate(at(market, i))]) }],
    },
    conventions: ['Take returns in percent, as 12 and not 0.12.', 'Treat the five years as the whole population: divide by 5.', 'The own part of the return is not related to the market.'],
    checkpoints: [
      plainCheck('cross', 'Sum of the products of the distances from the two averages', cross, 'Find both averages first, and keep the signs.'),
      plainCheck('square', 'Sum of the squared distances of the market', square, 'Only the market enters the divisor of beta.'),
      roughPercent('need', 'Required return', need, 'Beta goes with the premium over the risk-free rate.', (o) => free + ((o.cross ?? 0) / (o.square ?? 1)) * premium),
      squareCheck('total', 'Variance of the share', total, 'Average the squared distances of the share over five years.'),
      plainCheck('alone', 'Own part of the variance (in percent squared)', alone, 'Take the market part, beta squared × variance of the market, off the variance of the share.', (o) => (o.total ?? 0) - ((o.cross ?? 0) / (o.square ?? 1)) ** 2 * ((o.square ?? 0) / 5), 0.4),
    ],
    answer: [
      {
        text: `**(a) Beta**\nAverage return: share ${ms}%, market ${mm}%.`,
        tables: [{
          caption: 'Distances from the averages',
          head: ['Year', 'Share', 'Market', 'Product', 'Market squared', 'Share squared'],
          rows: [...ds.map((x, i) => [String(2021 + i), x, at(dm, i), x * at(dm, i), at(dm, i) ** 2, x * x].map((v) => (typeof v === 'number' ? cell(v) : v))), ['**Total**', '0', '0', `**${cell(cross)}**`, `**${cell(square)}**`, `**${cell(own)}**`]],
        }],
      },
      { text: `Covariance = ${num(cross)} ÷ 5 = ${bare(cross / 5)}. Variance of the market = ${square} ÷ 5 = ${bare(square / 5)}.\nBeta = ${bare(cross / 5)} ÷ ${bare(square / 5)} = **${c.b}**.` },
      { text: `**(b) Required return**\n${free}% + ${c.b} × (${free + premium}% − ${free}%) = **${need}%**.` },
      {
        text: `**(c) The price**\nThe share is expected to return ${offers}%, which is ${Math.abs(offers - need)} points ${cheap ? 'more' : 'less'} than required. It is priced **too ${cheap ? 'low' : 'high'}** and lies ${cheap ? 'above' : 'below'} the security market line.\n${cheap ? 'Investors would buy, and the price would rise until the expected return is down to' : 'Investors would sell, and the price would fall until the expected return is up to'} ${need}%.`,
      },
      {
        text: `**(d) Two parts of the variance**\nVariance of the share = ${num(own)} ÷ 5 = **${bare(total)}**.\nMarket part = ${c.b}² × ${bare(square / 5)} = **${bare(marketPart)}**. Own part = ${bare(total)} − ${bare(marketPart)} = **${bare(alone)}**.\nThe own part fades when many different shares are held. The market part of ${bare(marketPart)} stays, and the required return pays only for this part.`,
      },
    ],
    guide: [
      step(1, `Averages of ${ms}% and ${mm}%, and the distances from them`),
      step(1, `Sums of ${num(cross)} for the products and ${square} for the squares of the market`),
      step(1, `Beta of ${c.b}`),
      step(1, `Required return of ${need}%`),
      step(1, `Share priced too ${cheap ? 'low' : 'high'}, with the likely move of its price`),
      step(1, `Variance of ${bare(total)} split into ${bare(marketPart)} and ${bare(alone)}`),
      step(1, 'Own part can be spread away; only the market part is paid for'),
    ],
    watch: [
      'Compare the analysts’ figure with the **required** return, and not with the average of past years.',
      'An expected return above the required one means that the price is **low**.',
      'Square beta before you multiply it by the variance of the market.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [y, x] = [column(s, 1), column(s, 2)];
  const rates = [...s.prompt.text.matchAll(/(\d+)%/g)].map((m) => Number(m[1]));
  const total = (f: (i: number) => number) => y.reduce((t, _, i) => t + f(i), 0);
  const [ty, tx] = [total((i) => at(y, i)), total((i) => at(x, i))];
  const cross = total((i) => at(x, i) * at(y, i)) - (tx * ty) / 5;
  const square = total((i) => at(x, i) ** 2) - tx ** 2 / 5;
  const own = total((i) => at(y, i) ** 2) - ty ** 2 / 5;
  const [free, market] = [at(rates, 0), at(rates, 1)];
  const r = Math.round;
  return agrees(s, { cross: r(cross), square: r(square), need: r(free + (cross * (market - free)) / square), total: r(own / 5), alone: r((own - cross ** 2 / square) / 5) });
}

export const betaUnit = unitOf(2, 'Beta from five years, and the price of a share', 'Beta from past returns, the required return, a verdict on the price, and the variance split in two', { build, verify });
