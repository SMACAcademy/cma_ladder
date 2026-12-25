/** F12.d3: Piotroski's nine points from the accounts of two years, and what the score leaves out. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { piotroski, type PiotroskiYear } from '@/engine/finance/statements';
import { agrees, figure, given, percentCheck, pickFirm, plainCheck, step, unitsFor } from './F10.kit';

interface Raw { sales: number; cost: number; profit: number; cash: number; open: number; close: number; debt: number; ca: number; cl: number }
const measure = (r: Raw): PiotroskiYear => ({
  roa: r.profit / r.open, cfo: r.cash / r.open, leverage: (2 * r.debt) / (r.open + r.close), currentRatio: r.ca / r.cl, grossMargin: (r.sales - r.cost) / r.sales, assetTurnover: r.sales / r.open,
});
const count = (xs: boolean[]) => xs.filter(Boolean).length;
const pct = (x: number) => `${toDecimals(100 * x, 2)}%`;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const t = 1000;
  const lakh = 100_000;
  const a0 = lakh * rng.int(20, 50);
  const a1 = a0 + lakh * rng.int(2, 10);
  const a2 = a1 + lakh * rng.int(2, 10);
  const of = (base: number, x: number) => t * Math.round((base * x) / t);
  const move = (a: number, b: number) => rng.int(a, b) * (rng.bool() ? 1 : -1);
  const first = { turn: rng.int(105, 150), cost: rng.int(64, 73), current: rng.int(140, 190), debt: rng.int(18, 32) };
  const second = { turn: first.turn + move(4, 18), cost: first.cost + move(2, 4), current: first.current + move(8, 30), debt: first.debt + move(3, 6) };
  const year = (open: number, close: number, k: typeof first): Raw => {
    const sales = of(open, k.turn / 100);
    const cl = of(close, rng.int(15, 26) / 100);
    return { open, close, sales, cost: of(sales, k.cost / 100), profit: (open * rng.int(4, 13)) / 100, cash: (open * rng.int(3, 15)) / 100, debt: of(close, k.debt / 100), cl, ca: of(cl, k.current / 100) };
  };
  const [before, now] = [year(a0, a1, first), year(a1, a2, second)];
  const [x, y] = [measure(before), measure(now)];
  const issued = rng.bool();
  const apart = (a: number, b: number, gap: number) => Math.abs(a - b) >= gap;
  if (!apart(x.leverage, y.leverage, 0.01) || !apart(x.currentRatio, y.currentRatio, 0.04) || !apart(x.grossMargin, y.grossMargin, 0.01) || !apart(x.assetTurnover, y.assetTurnover, 0.03) || !apart(x.roa, y.roa, 0.009) || !apart(y.roa, y.cfo, 0.009)) return null;
  const p = piotroski(y, x, issued);
  const [one, two, three] = [count(p.slice(0, 4)), count(p.slice(4, 7)), count(p.slice(7))];
  const all = one + two + three;
  if (two === 0 || three === 0 || now.profit === before.profit || now.debt === before.debt) return null;
  const [roa, cfo] = [Math.round(100 * y.roa), Math.round(100 * y.cfo)];
  const mark = (i: number) => (p[i] ? '1' : '0');
  const band = all >= 8 ? 'strong, as it is 8 or 9' : all <= 2 ? 'weak, as it is not above 2' : 'in the middle: neither strong (8 or 9) nor weak (0 to 2)';
  const good = ['net profit', 'operating cash', 'a better return on assets', 'cash above profit', 'less long-term debt', 'a better current ratio', 'no new shares', 'a better gross margin', 'a faster turnover of assets'];
  const lost = good.filter((_, i) => !p[i]);

  return {
    prompt: {
      text: `The accounts of ${firm} for two years are given. ${issued ? 'Equity shares were issued for cash in 2026-27.' : 'No equity shares were issued in 2026-27.'}\n(a) Work out the F-score for 2026-27 by Piotroski’s method. Show each of the nine points, in three groups.\n(b) What does the score say, and where was the company weak?\n(c) Name two things that the score does not take into account.`,
      tables: [given('From the accounts', ['2025-26 (₹)', '2026-27 (₹)'], [
        ['Net sales', before.sales, now.sales], ['Cost of goods sold', before.cost, now.cost], ['Net profit', before.profit, now.profit], ['Net operating cash', before.cash, now.cash], ['Total assets at the start', a0, a1], ['Total assets at the end', a1, a2],
        ['Long-term loans at the end', before.debt, now.debt], ['Current assets at the end', before.ca, now.ca], ['Current liabilities at the end', before.cl, now.cl],
      ])],
    },
    conventions: ['Net profit, operating cash and sales are measured on total assets at the **start** of the year, and long-term loans on the average of the total assets at the start and at the end.', 'A score of 8 or 9 is called strong, and one of 0 to 2 weak.'],
    checkpoints: [
      percentCheck('roa', 'Net profit on opening total assets, 2026-27', roa, 'Use the total assets at the start of the year.'),
      percentCheck('cfo', 'Operating cash on opening total assets, 2026-27', cfo, 'Use the total assets at the start of the year.'),
      plainCheck('one', 'Points for profitability, out of 4', one, 'Two signs ask for a positive figure, one for a rise, and one compares cash with profit.'),
      plainCheck('two', 'Points for funding and liquidity, out of 3', two, 'Less debt, a better current ratio, and no new shares.'),
      plainCheck('seven', 'Points of these two groups together, out of 7', one + two, 'Add up the two groups.', (o) => (o.one ?? 0) + (o.two ?? 0)),
      plainCheck('all', 'F-score', all, 'Add the points for efficiency: compare the gross margin and the turnover of the assets.', (o) => (o.seven ?? 0) + three),
    ],
    answer: [
      { text: '**(a) The nine points**', tables: [{
        caption: 'F-score for 2026-27',
        head: ['Sign', '2025-26', '2026-27', 'Point'],
        rows: [
          ['1. Net profit on opening total assets is positive', pct(x.roa), pct(y.roa), mark(0)],
          ['2. Operating cash on opening total assets is positive', pct(x.cfo), pct(y.cfo), mark(1)],
          ['3. Return is higher than last year', pct(x.roa), pct(y.roa), mark(2)],
          ['4. Operating cash is above net profit', '', `${pct(y.cfo)} and ${pct(y.roa)}`, mark(3)],
          ['**Profitability**', '', '', `**${one}**`],
          ['5. Long-term loans on average total assets are lower', pct(x.leverage), pct(y.leverage), mark(4)],
          ['6. Current ratio is higher', toDecimals(x.currentRatio, 2), toDecimals(y.currentRatio, 2), mark(5)],
          ['7. No new equity shares', '', issued ? 'Issued' : 'None', mark(6)],
          ['**Funding and liquidity**', '', '', `**${two}**`],
          ['8. Gross margin is higher', pct(x.grossMargin), pct(y.grossMargin), mark(7)],
          ['9. Sales on opening total assets are higher', toDecimals(x.assetTurnover, 2), toDecimals(y.assetTurnover, 2), mark(8)],
          ['**Efficiency**', '', '', `**${three}**`],
          ['**F-score**', '', '', `**${all}**`],
        ],
      }] },
      { text: `Net profit is ${roa}% and operating cash ${cfo}% of opening total assets in 2026-27. The first two groups give ${one} + ${two} = ${one + two}, and efficiency gives ${three}. The score is ${one + two} + ${three} = **${all}** out of 9.` },
      { text: `**(b) What it says**\nThe score is ${band}. ${lost.length === 0 ? 'No point was lost.' : `The company earned no point for: ${lost.join(', ')}.`} ${y.roa < x.roa && now.profit > before.profit ? 'Net profit rose in rupees, but the assets grew faster, so the return fell.' : y.cfo < y.roa ? 'Part of the profit has not come in as cash, so look at stock and debtors.' : 'The profit is backed by cash, which speaks for its quality.'}` },
      { text: '**(c) What it leaves out**\nAny two of these: the size of each change, as every sign earns 1 or 0. The level already reached, as a very good company can hardly improve each year. The trade and the size of the company. The reason for a loan or an issue of shares, which may be sound growth. Events after the year end.' },
    ],
    guide: [
      step(1, `Net profit of ${roa}% and operating cash of ${cfo}% on opening total assets`),
      step(1, `Profitability: ${one} of 4 points, each sign shown`),
      step(1, `Funding and liquidity: ${two} of 3 points, each sign shown`),
      step(1, `Efficiency: ${three} of 2 points, each sign shown`),
      step(1, `F-score of ${all}, and the band in which it lies`),
      step(1, 'Part (b): weak points named from the signs that earned nothing'),
      step(1, 'Part (c): two things that the score leaves out'),
    ],
    watch: [
      'Compare the return on assets, and not the net profit in rupees.',
      'A lower debt ratio earns a point, and a lower current ratio does not.',
      'Total assets at the start are the base for profit, cash and sales. Loans stand on the average.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const y = (c: number) => {
    const f = (l: string) => figure(s, l, c);
    const open = f('Total assets at the start');
    return { roa: f('Net profit') / open, cfo: f('Net operating cash') / open, debt: f('Long-term loans at the end') / (open + f('Total assets at the end')), cr: f('Current assets at the end') / f('Current liabilities at the end'), gm: 1 - f('Cost of goods sold') / f('Net sales'), at: f('Net sales') / open };
  };
  const [a, b] = [y(1), y(2)];
  const one = [b.roa > 0, b.cfo > 0, b.roa > a.roa, b.cfo > b.roa];
  const two = [b.debt < a.debt, b.cr > a.cr, /No equity shares were issued/.test(s.prompt.text)];
  const three = [b.gm > a.gm, b.at > a.at];
  const r = (x: number) => Math.round(1e8 * x) / 1e6;
  return figure(s, 'Total assets at the start', 2) === figure(s, 'Total assets at the end', 1) && agrees(s, { roa: r(b.roa), cfo: r(b.cfo), one: count(one), two: count(two), seven: count([...one, ...two]), all: count([...one, ...two, ...three]) });
}

export const piotroskiUnit = unitsFor('F12')(3, 'Nine points for strength', 'Piotroski’s nine signs from two years of accounts, what the score says, and what it leaves out', { build, verify });
