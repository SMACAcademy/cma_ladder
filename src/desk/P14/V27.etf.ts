/** V27.d1: an ETF over one year: tracking difference, what an investor really got at the prices of the exchange, and a dealer who closes the gap to the NAV. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, tidy } from '../P11/finance.kit';
import { near, patient } from '../P16/K16.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const HOUSES = ['Sampige', 'Rohini', 'Anjali', 'Madhavi', 'Dhanishta', 'Punarvasu'] as const;
const KINDS = ['Top 50', 'Large 100', 'Midcap 150', 'Banking'] as const;
const int = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-7);
const p2 = (x: number) => toDecimals(x, 2);
const pct = (x: number) => `${x < 0 ? '−' : ''}${p2(Math.abs(x))}%`;
/** Too near to a half for a safe second decimal. */
const edgy = (x: number) => { const v = Math.abs(x) * 100; return Math.abs(v - Math.floor(v) - 0.5) < 0.03; };

function build(rng: Rng): DeskSheet | null {
  const name = `${rng.pick(HOUSES)} ${rng.pick(KINDS)} ETF`;
  const i0 = rng.step(12_000, 28_000, 1000);
  const r = rng.int(70, 180) / 10;
  const i1 = tidy(i0 * (1 + r / 100));
  const n0 = rng.step(120, 300, 10);
  const n1 = near(n0 * (1 + (r - rng.int(20, 80) / 100) / 100) * 20) / 20;
  const lag = r - (100 * (n1 - n0)) / n0;
  const up = rng.bool();
  const d = rng.pick([1.5, 2, 2.5, 3]);
  const p0 = tidy(n0 + rng.int(4, 40) / 20);
  const p1 = tidy(up ? n1 + d : n1 - d);
  const mine = rng.step(400, 2400, 200);
  const own = tidy(mine * (p1 - p0));
  const byIndex = tidy((mine * p0 * r) / 100);
  const behind = tidy(byIndex - own);
  const lot = rng.pick([20_000, 25_000, 40_000, 50_000]);
  const lots = rng.int(2, 5);
  const fixed = rng.step(4000, 12_000, 1000);
  const all = lot * lots;
  const costs = tidy((all * p1) / 1000 + fixed * lots);
  const gain = all * d - costs;
  if (!int(i1, own, byIndex, costs, gain) || own < 1000 || behind < 0.002 * mine * p0 || gain < 0.25 * all * d || lag < 0.15 || lag > 1.1 || edgy(lag) || edgy((100 * (n1 - n0)) / n0) || edgy((100 * d) / n1)) return null;
  const word = up ? 'premium' : 'discount';
  const cash = near((lot * n1 * rng.int(6, 22)) / 1000 / 100) * 100;
  const worth = tidy(lot * n1);
  if (!int(worth)) return null;
  return {
    prompt: {
      text: `The ${name} follows a share index that counts dividends as reinvested. The fund itself pays nothing out. The table shows one year.\n\nAn investor bought ${num(mine)} units on the exchange on 31 March 2026 and sold them on the exchange on 31 March 2027. On the second day, a large dealer sees the gap between price and NAV. The dealer may create and redeem units in lots of ${num(lot)}, called creation units. For one lot the basket of shares is worth ${inr(worth - cash)} on that day, and the rest is settled in cash. The fund charges the dealer ${inr(fixed)} for each lot. Dealing in the units on the exchange costs 0.1% of their price. The dealer uses the gap for ${lots} lots.\n\n(a) Find the tracking difference of the ETF for the year.\n(b) What did the investor gain? By how much is this below the gain that the index would have brought on the same money? Name the two causes.\n(c) How large is the cash part of one creation unit on 31 March 2027? Which steps does the dealer take, and what is the gain after costs?\n(d) Why does the price seldom stay far from the NAV? And why does the answer to (a) say nothing about the tracking error?`,
      tables: [{ head: ['Date', 'Index', 'NAV of a unit', 'Price of a unit'], rows: [['31 March 2026', num(i0), `₹ ${p2(n0)}`, `₹ ${p2(p0)}`], ['31 March 2027', num(i1), `₹ ${p2(n1)}`, `₹ ${p2(p1)}`]] }],
    },
    conventions: ['Leave aside tax, and the brokerage of the investor.', 'Dealing in the shares of the basket costs the dealer nothing extra, and prices stay as they are during the deal. Percentages have two decimal places.'],
    checkpoints: [
      rupeeCheck('own', 'Gain of the investor (₹)', own, 'The investor bought and sold at the prices of the exchange, not at the NAV.', undefined, 0),
      rupeeCheck('byIndex', 'Gain that the index would have brought (₹)', byIndex, 'Apply the return of the index to the money that the investor paid.', undefined, 0),
      rupeeCheck('behind', 'Gain missed against the index (₹)', behind, 'Take one gain from the other.', (o) => (o.byIndex ?? 0) - (o.own ?? 0), 0),
      rupeeCheck('cash', 'Cash part of one creation unit (₹)', cash, 'Compare a lot at the NAV with the basket.', undefined, 0),
      rupeeCheck('gross', 'Gain of the dealer before costs (₹)', all * d, 'All units of all lots, times the gap between price and NAV.', undefined, 0),
      rupeeCheck('gain', 'Gain of the dealer after costs (₹)', gain, 'The charge of the fund is due for each lot. The cost of dealing is taken on the price of all units.', (o) => (o.gross ?? 0) - costs, 0),
    ],
    answer: [
      { text: `**(a) Tracking difference**\n- Index: (${num(i1)} − ${num(i0)}) ÷ ${num(i0)} = ${pct(r)}\n- NAV of the ETF: (${p2(n1)} − ${p2(n0)}) ÷ ${p2(n0)} = ${pct((100 * (n1 - n0)) / n0)}\n- Tracking difference: **${p2(lag)} percentage points**` },
      {
        text: '**(b) The investor**',
        tables: [{ head: ['Particulars', 'Amount'], rows: [[`Paid: ${num(mine)} × ₹ ${p2(p0)}`, inr(mine * p0)], [`Received: ${num(mine)} × ₹ ${p2(p1)}`, inr(mine * p1)], ['**Gain**', `**${inr(own)}**`], [`Index: ${inr(mine * p0)} × ${pct(r)}`, `**${inr(byIndex)}**`], ['**Gain missed**', `**${inr(behind)}**`]] }],
      },
      { text: `The first cause is the tracking difference: the fund itself stayed behind the index. The second is the price on the exchange. The investor bought ₹ ${p2(p0 - n0)} above the NAV and sold ₹ ${p2(d)} ${up ? 'above' : 'below'} it. ${up ? 'The premium at the end won back a part of what was lost, but not all of it.' : 'Both hurt: too much was paid at the start, and too little was received at the end.'}` },
      { text: `**(c) The dealer**\nOne lot is worth ${num(lot)} × ₹ ${p2(n1)} = ${inr(worth)}. Cash part: ${inr(worth)} − ${inr(worth - cash)} = **${inr(cash)}**.\n\nThe unit trades at a ${word} of ₹ ${p2(d)}, or ${p2((100 * d) / n1)}% of the NAV. ${up ? 'So the dealer hands baskets and cash to the fund, receives new units, and sells them on the exchange.' : 'So the dealer buys units on the exchange, hands them to the fund, and receives baskets and cash.'}` },
      { tables: [{ head: ['Particulars', 'Amount'], rows: [[`Gap: ${num(all)} units × ₹ ${p2(d)}`, inr(all * d)], [`Less: dealing, 0.1% of ${num(all)} × ₹ ${p2(p1)}`, inr(near((all * p1) / 1000))], [`Less: charge of the fund, ${lots} × ${inr(fixed)}`, inr(fixed * lots)], ['**Gain of the dealer**', `**${inr(gain)}**`]] }], text: '' },
      { text: `**(d) Two explanations**\n1. **Price and NAV.** Each such deal ${up ? 'adds units to the market and presses the price down' : 'takes units off the market and lifts the price'}. Dealers go on until the gap is no wider than their costs. This works only as long as units can be made and redeemed freely and the shares can be traded.\n2. **Tracking error.** One year gives one difference, which is a level. The tracking error measures how much the daily differences vary around their average. For this the returns of all days are needed. A fund that lags by the same small step each day has no tracking error at all.` },
    ].map((a) => (a.text === '' ? { ...a, text: 'The gain in figures:' } : a)),
    guide: [
      step(1, `Return of the index ${pct(r)}, of the NAV ${pct((100 * (n1 - n0)) / n0)}, difference ${p2(lag)} points`),
      step(1, `Gain of the investor at the prices of the exchange: ${inr(own)}`),
      step(1, `Index on the same money: ${inr(byIndex)}, so ${inr(behind)} missed, with both causes`),
      step(1, `Cash part of a lot: ${inr(cash)}`),
      step(1, `Right direction: ${up ? 'create at the fund, sell on the exchange' : 'buy on the exchange, redeem at the fund'}`),
      step(1, `Gain after both costs: ${inr(gain)}`),
      step(1, 'Two explanations: why the gap closes, and level against variation'),
    ],
    watch: [
      'The tracking difference is worked out with the NAV, the gain of the investor with the price.',
      'A premium invites dealers to create units, a discount to redeem them.',
      'The units cross the exchange only once, so the cost of dealing is due once.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((c) => Number(c.replace(/[^\d.]/g, ''))));
  const [[i0 = NaN, , p0 = NaN] = [], [i1 = NaN, n1 = NaN, p1 = NaN] = []] = rows;
  const [mine, lot, basket, fixed, lots] = [grab(s, /bought ([\d,]+) units/), grab(s, /lots of ([\d,]+), called/), grab(s, /worth ₹ ([\d,]+) on that day/), grab(s, /charges the dealer ₹ ([\d,]+) for/), grab(s, /gap for (\d+) lots/)];
  const own = mine * p1 - mine * p0;
  const byIndex = mine * p0 * (i1 / i0) - mine * p0;
  // Per lot: worth on the dear side less worth on the cheap side, dealing cost and charge.
  const perLot = lot * Math.max(n1, p1) - lot * Math.min(n1, p1) - (lot * p1) / 1000 - fixed;
  const steps = s.answer.some((a) => a.text.includes(p1 > n1 ? 'sells them on the exchange' : 'buys units on the exchange'));
  return steps && s.guide.length === 7 && agrees(s, { own: near(own), byIndex: near(byIndex), behind: near(byIndex - own), cash: near(lot * n1 - basket), gross: near(lot * lots * Math.abs(p1 - n1)), gain: near(perLot * lots) });
}

export const etfUnit = unitsFor('V27')(1, 'One year with an ETF', 'Tracking difference, the gain of an investor at exchange prices against the index, the cash part of a creation unit, and the deal of a dealer who closes the gap', { build: patient(build, 3000), verify });
