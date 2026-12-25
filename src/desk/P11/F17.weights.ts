/** F17.d1: one company averaged at book and at market values, with the market value of its shares split in two. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pct, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, figure, inr, num, printed, step, unitsFor } from './kit';

const unitOf = unitsFor('F17');

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const tax = rng.pick([20, 25, 30, 40]);
  const capital = rng.pick([2, 3, 4, 5, 6]) * 1_000_000;
  const reserves = rng.pick([1, 2, 3, 4, 5]) * 1_000_000;
  const shares = capital / 10;
  const price = rng.pick([24, 27, 28, 30, 35, 36, 40, 42, 45]);
  const pref = { count: rng.step(5000, 20_000, 5000), rate: rng.int(10, 12), price: rng.pick([96, 98, 102, 104]) };
  const debt = { count: rng.step(20_000, 60_000, 5000), rate: rng.int(9, 11), price: rng.pick([92, 94, 95, 96, 104, 105]) };
  const [ke, kr] = [rng.int(16, 19), rng.int(13, 15)];
  const kd = (debt.rate * (100 - tax)) / 100;

  const value = shares * price;
  const [vc, vr] = [(value * capital) / (capital + reserves), (value * reserves) / (capital + reserves)];
  const costs = [ke, kr, pref.rate, kd];
  const book = [capital, reserves, pref.count * 100, debt.count * 100];
  const market = [vc, vr, pref.count * pref.price, debt.count * debt.price];
  const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const yearly = (xs: readonly number[]) => xs.map((x, i) => (x * (costs[i] as number)) / 100);
  const [yb, ym] = [yearly(book), yearly(market)];
  if (capital === reserves || value < 1.2 * (capital + reserves) || !whole(...market, ...yb, ...ym)) return null;
  const [atBook, atMarket] = [(100 * add(yb)) / add(book), (100 * add(ym)) / add(market)];
  if (atMarket - atBook < 0.1) return null;
  const names = ['Equity share capital', 'Retained earnings', `${pref.rate}% preference shares`, `${debt.rate}% debentures`];
  const others = (market[2] as number) + (market[3] as number);

  return {
    prompt: {
      text: `The long-term funds of ${firm} are given below. The company pays income tax at ${tax}%. Its board asks for one cost of capital for all these funds.\n\nEquity shares cost ${ke}%. Retained earnings cost ${kr}%, because the company allows for the taxes that shareholders would pay on a dividend. Preference shares and debentures were issued at face value without any issue cost, and they are not due for repayment for a very long time.\n\n(a) Work out the weighted average cost of capital at book values.\n(b) Work out the weighted average cost of capital at market values.\n(c) Explain in three or four sentences why the two differ, and which of them the board should use.`,
      tables: [
        {
          head: ['Source', 'Book value', 'Face value of one', 'Market price of one'],
          rows: [
            [names[0] as string, inr(capital), '₹ 10', inr(price)],
            [names[1] as string, inr(reserves), '—', '—'],
            [names[2] as string, inr(book[2] as number), '₹ 100', inr(pref.price)],
            [names[3] as string, inr(book[3] as number), '₹ 100', inr(debt.price)],
          ],
        },
      ],
    },
    conventions: [
      'Use the same costs in both parts: for preference shares the dividend rate, and for debentures the interest rate after tax.',
      'Split the market value of the shares between share capital and retained earnings in proportion to their book values.',
      'Give averages to two decimal places.',
    ],
    checkpoints: [
      rupeeCheck('yb', 'Yearly cost of all the funds at book values', add(yb), 'Multiply each book value by its cost. Which of the four payments saves tax?'),
      rupeeCheck('mv', 'Market value of all the equity shares', value, 'Number of shares × market price. The number comes from the book value and the face value.'),
      rupeeCheck('vc', 'Part of that value which stands for share capital', vc, 'Share it out as the book values of capital and reserves stand to each other.', (o) => ((o.mv ?? 0) * capital) / (capital + reserves)),
      rupeeCheck('total', 'Market value of all four sources', add(market), 'Do the reserves need a further line of their own?', (o) => (o.mv ?? 0) + others),
      rupeeCheck('ym', 'Yearly cost of all the funds at market values', add(ym), 'Each of the two parts of equity takes its own cost.', (o) => ((o.vc ?? 0) * ke + ((o.mv ?? 0) - (o.vc ?? 0)) * kr) / 100 + (ym[2] as number) + (ym[3] as number)),
    ],
    answer: [
      { text: `**Cost of each source**\nDebentures: ${debt.rate}% × (100% − ${tax}%) = **${pct(kd)}** after tax. Preference shares: **${pref.rate}%**, as a dividend saves no tax. Equity shares ${ke}% and retained earnings ${kr}%, as given.` },
      {
        text: '**(a) At book values**',
        tables: [statement('Average at book values', ['Book value (₹)', 'Cost', 'Yearly cost (₹)'], [...names.map((n, i): [string, number, string, number] => [n, book[i] as number, pct(costs[i] as number), yb[i] as number]), ['**Total**', add(book), '', add(yb)]])],
      },
      { text: `Average = ${inr(add(yb))} ÷ ${inr(add(book))} × 100 = **${pct(atBook)}**.` },
      {
        text: `**(b) At market values**\nThe company has ${inr(capital)} ÷ ₹ 10 = ${num(shares)} shares. At ${inr(price)} each they are worth **${inr(value)}**. This price already covers the claim on retained earnings, so the sum is split and nothing is added.\nShare capital: ${inr(value)} × ${capital / 1e6} ÷ ${(capital + reserves) / 1e6} = **${inr(vc)}**. Retained earnings: the other **${inr(vr)}**.`,
        tables: [statement('Average at market values', ['Market value (₹)', 'Cost', 'Yearly cost (₹)'], [...names.map((n, i): [string, number, string, number] => [n, market[i] as number, pct(costs[i] as number), ym[i] as number]), ['**Total**', add(market), '', add(ym)]])],
      },
      { text: `Average = ${inr(add(ym))} ÷ ${inr(add(market))} × 100 = **${pct(atMarket)}**.` },
      {
        text: `**(c) Which one?**\n- The shares are worth ${inr(value)}, against ${inr(capital + reserves)} in the books. So equity, the dearest source, has more weight at market values, and the average is higher.\n- Market values show what investors have at stake today, and the costs are what they ask for today. The two belong together, so the board should use **${pct(atMarket)}** for new projects of the usual risk.\n- Book values are steady and easy to find. They are a fair second choice where shares have no market price.\n- If the company means to move to another mix of funds, the weights of that target mix fit a long-term hurdle best.`,
      },
    ],
    guide: [
      step(1, `Cost of the debentures after tax, ${pct(kd)}, with no tax taken off the preference dividend`),
      step(1, `Average at book values: ${inr(add(yb))} a year on ${inr(add(book))}, or ${pct(atBook)}`),
      step(1, `Market value of the shares, ${inr(value)}, without adding the reserves again`),
      step(1, `Split of this value into ${inr(vc)} and ${inr(vr)}`),
      step(1, `Average at market values: ${inr(add(ym))} a year on ${inr(add(market))}, or ${pct(atMarket)}`),
      step(1, 'Reason for the gap: the dearest source gains weight, because the shares sell above book value'),
      step(1, 'Choice for the board, with a reason, and a word on when book or target weights would do'),
    ],
    watch: [
      'Do not add retained earnings to the market value of the shares. The price covers them.',
      'The split is needed only because the two parts of equity have different costs here.',
      'Take tax off the interest, and off nothing else.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const tax = grab(s, /income tax at (\d+)%/);
  const [ke, kr] = [grab(s, /Equity shares cost (\d+)%/), grab(s, /Retained earnings cost (\d+)%/)];
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const rate = (i: number) => Number(/^(\d+)%/.exec(rows[i]?.[0] ?? '')?.[1]);
  const f = (l: string, c: number) => figure(s, l, c);
  const [c, r] = [f('Equity share capital', 1), f('Retained earnings', 1)];
  const [p, d] = [printed(s, rows[2]?.[0] ?? '', 1)[0] ?? 0, printed(s, rows[3]?.[0] ?? '', 1)[0] ?? 0];
  const [mp, md] = [(p * (printed(s, rows[2]?.[0] ?? '', 3)[0] ?? 0)) / 100, (d * (printed(s, rows[3]?.[0] ?? '', 3)[0] ?? 0)) / 100];
  const net = (rate(3) * (100 - tax)) / 100;
  const mv = (c / 10) * f('Equity share capital', 3);
  const vc = (mv / (c + r)) * c;
  return agrees(s, {
    yb: (c * ke + r * kr + p * rate(2) + d * net) / 100,
    mv,
    vc,
    total: mv + mp + md,
    ym: (vc * ke + (mv - vc) * kr + mp * rate(2) + md * net) / 100,
  });
}

export const weightsUnit = unitOf(1, 'One company, two averages', 'Weighted average cost at book and at market values, with the market value of equity split between capital and reserves', { build, verify });
