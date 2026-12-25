/** F17.d4: from the terms of each source to one cost of capital, at book and at market values, and a project judged by it. A whole question. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, paise, percentCheck, pct, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, figure, inr, num, printed, step, unitsFor } from './kit';

const unitOf = unitsFor('F17');

/** Gap on each side of the face value, and years to run: the yearly share of the whole gap is a whole number of rupees. */
const GAPS = [[4, 8], [5, 10], [5, 5], [6, 6], [6, 12]] as const;
/** Next dividend and market price, with a whole yield. */
const EQUITY = [[2, 20], [2.4, 30], [3, 25], [3.6, 40], [4, 40], [4.4, 40], [5, 50]] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const tax = rng.pick([20, 25, 30, 40]);
  const [dg, dn] = rng.pick(GAPS);
  const [pg, pn] = rng.pick(GAPS);
  const discount = rng.int(1, dg - 1);
  const debt = { count: rng.step(20_000, 60_000, 5000), rate: rng.int(9, 12), price: rng.pick([96, 98, 102, 104]) };
  const pref = { count: rng.step(5000, 20_000, 5000), rate: rng.int(10, 12), price: rng.pick([98, 102, 104, 105]) };
  const [next, price] = rng.pick(EQUITY);
  const growth = rng.int(5, 8);
  const capital = rng.pick([2, 3, 4, 5]) * 1_000_000;
  const reserves = rng.pick([1, 2, 3]) * 1_000_000;

  // Net proceeds and redemption value lie equally far from ₹ 100, so their average is ₹ 100.
  const kept = (debt.rate * (100 - tax)) / 100;
  const kd = kept + (2 * dg) / dn;
  const kp = pref.rate + (2 * pg) / pn;
  const ke = (100 * next) / price + growth;
  const costs = [ke, ke, kp, kd];
  const book = [capital, reserves, pref.count * 100, debt.count * 100];
  const equity = (capital / 10) * price;
  const market = [equity, pref.count * pref.price, debt.count * debt.price];
  const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const yb = book.map((x, i) => (x * (costs[i] as number)) / 100);
  const ym = [(equity * ke) / 100, ((market[1] as number) * kp) / 100, ((market[2] as number) * kd) / 100];
  if (kd >= kp - 0.4 || kp >= ke - 0.4 || equity < 1.2 * (capital + reserves) || !whole(...market, ...yb, ...ym)) return null;
  // A cost is printed in the same way as a percentage and as the figure in its box.
  if ([kd, kp, ke].some((k) => `${num(k)}%` !== pct(k))) return null;
  const [atBook, atMarket] = [(100 * add(yb)) / add(book), (100 * add(ym)) / add(market)];
  const earns = Math.round(atMarket * 2 + rng.pick([-2, -1, 1, 2])) / 2;
  if (atMarket - atBook < 0.2 || Math.abs(earns - atMarket) < 0.3 || Math.abs(earns - atBook) < 0.1) return null;
  const good = earns > atMarket;
  const split = good === earns > atBook;

  return {
    prompt: {
      text: `The first table shows the funds of ${firm} at book values. The preference shares and the debentures were issued this month, on the terms in the second table. The company pays income tax at ${tax}%.\n\nAn equity share sells at ${inr(price)}. The next dividend is expected to be ${paise(next)} a share, and dividends should grow at ${growth}% a year. No new equity shares are planned.\n\n(a) Work out the cost of each source. Take one cost for share capital and retained earnings.\n(b) Work out the weighted average cost of capital at book values.\n(c) Work out the weighted average cost of capital at market values.\n(d) A project of the same risk as the present business, with the same mix of funds, is expected to earn ${earns}% a year after tax. Should the company accept it? Say which average you use, and give two reasons.`,
      tables: [
        { head: ['Source', 'Book value'], rows: [['Equity shares of ₹ 10 each', inr(capital)], ['Retained earnings', inr(reserves)], ['Preference shares of ₹ 100 each', inr(book[2] as number)], ['Debentures of ₹ 100 each', inr(book[3] as number)]] },
        {
          head: ['Terms for one of ₹ 100', 'Preference shares', 'Debentures'],
          rows: [
            ['Yearly dividend or interest', `${pref.rate}%`, `${debt.rate}%`],
            ['Discount on issue', 'None', `₹ ${discount}`],
            ['Issue cost', `₹ ${pg}`, `₹ ${dg - discount}`],
            ['Repaid after', `${pn} years`, `${dn} years`],
            ['Repaid at', `₹ ${100 + pg}`, `₹ ${100 + dg}`],
            ['Market price now', `₹ ${pref.price}`, `₹ ${debt.price}`],
          ],
        },
      ],
    },
    conventions: [
      'For preference shares and debentures use the short formula: (yearly payment + yearly share of the gap between redemption value and net proceeds) ÷ average of the two.',
      'Only the interest is allowed for tax. The costs from part (a) serve in both averages.',
      'Give averages to two decimal places.',
    ],
    checkpoints: [
      percentCheck('kd', 'Cost of the debentures after tax', kd, 'Net proceeds, redemption value, and the interest left after the tax it saves.'),
      percentCheck('kp', 'Cost of the preference shares', kp, 'Does a dividend save any tax?'),
      percentCheck('ke', 'Cost of equity', ke, 'Next dividend on the market price, and then the growth.'),
      rupeeCheck('yb', 'Yearly cost of all the funds at book values', add(yb), 'Multiply each book value by its cost.', (o) => ((capital + reserves) * (o.ke ?? 0) + (book[2] as number) * (o.kp ?? 0) + (book[3] as number) * (o.kd ?? 0)) / 100),
      rupeeCheck('mv', 'Market value of all the funds', add(market), 'Do the reserves need a line of their own?'),
      rupeeCheck('ym', 'Yearly cost of all the funds at market values', add(ym), 'Multiply each market value by its cost.', (o) => (equity * (o.ke ?? 0) + (market[1] as number) * (o.kp ?? 0) + (market[2] as number) * (o.kd ?? 0)) / 100),
    ],
    answer: [
      {
        text: '**(a) Cost of each source**',
        tables: [
          statement('Preference shares and debentures (₹ for one of ₹ 100)', ['Preference shares', 'Debentures'], [
            ['Net proceeds', 100 - pg, 100 - dg],
            ['Redemption value', 100 + pg, 100 + dg],
            ['Average of the two', 100, 100],
            ['Yearly payment, after tax on interest', pct(pref.rate).replace('%', ''), pct(kept).replace('%', '')],
            ['Add: Yearly share of the gap', (2 * pg) / pn, (2 * dg) / dn],
            ['**Cost**', pct(kp), pct(kd)],
          ]),
        ],
      },
      { text: `Interest after tax: ${debt.rate}% × (100% − ${tax}%) = ${pct(kept)}. The preference dividend saves no tax.\nCost of equity: ${paise(next)} ÷ ${inr(price)} + ${growth}% = **${pct(ke)}**, for share capital and retained earnings alike.` },
      {
        text: '**(b) At book values**',
        tables: [
          statement('Average at book values', ['Book value (₹)', 'Cost', 'Yearly cost (₹)'], [
            ...['Equity share capital', 'Retained earnings', 'Preference shares', 'Debentures'].map((n, i): [string, number, string, number] => [n, book[i] as number, pct(costs[i] as number), yb[i] as number]),
            ['**Total**', add(book), '', add(yb)],
          ]),
        ],
      },
      { text: `Average = ${inr(add(yb))} ÷ ${inr(add(book))} × 100 = **${pct(atBook)}**.` },
      {
        text: `**(c) At market values**\nThere are ${num(capital / 10)} equity shares, worth ${inr(equity)} at ${inr(price)} each. This price already covers the claim on retained earnings.`,
        tables: [
          statement('Average at market values', ['Market value (₹)', 'Cost', 'Yearly cost (₹)'], [
            ['Equity, with retained earnings', equity, pct(ke), ym[0] as number],
            ['Preference shares', market[1] as number, pct(kp), ym[1] as number],
            ['Debentures', market[2] as number, pct(kd), ym[2] as number],
            ['**Total**', add(market), '', add(ym)],
          ]),
        ],
      },
      { text: `Average = ${inr(add(ym))} ÷ ${inr(add(market))} × 100 = **${pct(atMarket)}**.` },
      {
        text: `**(d) The project**\nThe company should **${good ? 'accept' : 'turn down'}** the project. It earns ${pct(earns)}, and the market average is ${pct(atMarket)}.\n- Investors judge their return on what their holding is worth today, and not on old book figures. So market values are the right weights.\n- Equity is the dearest source, and at market values it has more weight. The book average of ${pct(atBook)} is therefore too low a hurdle${split ? '.' : ', and here it would even have led to the wrong decision.'}\n- The average fits only because the project has the same risk and the same mix of funds as the company. A riskier project would need a higher hurdle.`,
      },
    ],
    guide: [
      step(1, `Cost of the debentures, ${pct(kd)}, with tax taken off the interest and the gap spread over ${dn} years`),
      step(1, `Cost of the preference shares, ${pct(kp)}, with no tax taken off`),
      step(0.5, `Cost of equity, ${pct(ke)}, from the next dividend and the growth`),
      step(1, `Average at book values: ${inr(add(yb))} a year on ${inr(add(book))}, or ${pct(atBook)}`),
      step(1, `Market values of ${inr(equity)}, ${inr(market[1] as number)} and ${inr(market[2] as number)}, without a line for the reserves`),
      step(1, `Average at market values: ${inr(add(ym))} a year on ${inr(add(market))}, or ${pct(atMarket)}`),
      step(0.5, `Decision to ${good ? 'accept' : 'turn down'} the project, by the market average`),
      step(1, 'Two reasons, such as the claims of investors today and the weight of equity, or the same risk and mix'),
    ],
    watch: [
      'Do not add retained earnings to the market value of the shares.',
      'The dividend given is the **next** one. Do not raise it by the growth again.',
      'Take tax off the interest, and off nothing else.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const tax = grab(s, /income tax at (\d+)%/);
  const [price, next, g] = [grab(s, /sells at ₹ ([\d,.]+\d)/), grab(s, /to be ₹ ([\d.]+) a share/), grab(s, /grow at (\d+)%/)];
  const book = (s.prompt.tables?.[0]?.rows ?? []).map((_, i, rows) => figure(s, rows[i]?.[0] ?? '', 1)) as [number, number, number, number];
  const f = (l: string, c: number) => printed(s, l, c)[0] ?? 0;
  const cost = (c: number, t: number) => {
    const net = 100 - f('Discount on issue', c) - f('Issue cost', c);
    const back = f('Repaid at', c);
    return (100 * ((f('Yearly dividend or interest', c) * (100 - t)) / 100 + (back - net) / f('Repaid after', c))) / ((net + back) / 2);
  };
  const [kp, kd, ke] = [cost(1, 0), cost(2, tax), (100 * next) / price + g];
  const [e, p, d] = [(book[0] / 10) * price, (book[2] / 100) * f('Market price now', 1), (book[3] / 100) * f('Market price now', 2)];
  return agrees(s, { kd, kp, ke, yb: ((book[0] + book[1]) * ke + book[2] * kp + book[3] * kd) / 100, mv: e + p + d, ym: (e * ke + p * kp + d * kd) / 100 });
}

export const wholeUnit = unitOf(4, 'From the terms of issue to one hurdle rate', 'Cost of each source from its terms, the average at book and at market values, and a project judged by it', { build, verify });
