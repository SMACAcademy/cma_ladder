/** R15.d2: the forward card of a bank and four customers: a fixed date, a day between two dates, and two contracts with an open day. */
import { atPremium, between, optionPeriodRate, outright } from '@/engine/markets/forwardRates';
import { drawPoints } from '@/generators/R/R15.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { EUR, GBP, USD, agrees, amount, banks, drawQuote, fc, grab, inRupees, inr, near, p2, patient, pickTrader, plain, priceCheck, quotesOf, r4, rateCheck, step, typed, unitsFor, type Quote } from './R13.kit';

const ten = (x: number) => Math.round(x * 10_000 + 1e-6);

function build(rng: Rng): DeskSheet | null {
  const up = rng.bool(0.6);
  const c = up ? rng.pick([USD, EUR, GBP]) : USD;
  const spot = drawQuote(rng, c, [0.06, 0.14]);
  const y = rng.int(up ? 20 : 12, up ? 38 : 26) / 1000;
  const [p1, p2q, p3] = [1, 2, 3].map((m) => drawPoints(rng, spot.bid, m, up, y)) as [Quote, Quote, Quote];
  const s = up ? 1 : -1;
  const sellers = [pickTrader(rng), pickTrader(rng)];
  const buyers = [pickTrader(rng), pickTrader(rng)];
  if (new Set([...sellers, ...buyers].map((x) => x.firm)).size < 4) return null;
  const n = [0, 0, 0, 0].map(() => rng.int(40, 400) * 1000) as [number, number, number, number];
  const extra = rng.pick([5, 10, 20, 25]);
  const f = [p1, p2q, p3].map((p) => outright(spot, p)) as [Quote, Quote, Quote];
  const a = f[1].bid;
  const pb = between(p2q.ask, p3.ask, extra, 30);
  const b = spot.ask + (s * pb) / 10_000;
  const [cr, dr] = [optionPeriodRate(f[1], f[2], true), optionPeriodRate(f[0], f[1], false)];
  const yearly = (p3.bid / 10_000 / spot.bid) * 4 * 100;
  if (Math.abs(b * 10_000 - Math.round(b * 10_000)) > 1e-6 || Math.abs(yearly * 100 - Math.round(yearly * 100)) > 0.4) return null;
  const rs = [n[0] * a, n[1] * b, n[2] * cr, n[3] * dr].map(near) as [number, number, number, number];
  if ([n[0] * a, n[1] * b, n[2] * cr, n[3] * dr].some((x, i) => Math.abs(x - (rs[i] as number)) > 1e-6)) return null;
  const word = up ? 'premium' : 'discount';
  const op = up ? '+' : '−';
  const [bank] = banks(rng, 1);
  const [fixed, open] = up ? [f[2].bid, f[1].bid] : [f[1].bid, f[2].bid];
  const price = near(n[2] * (fixed - open));
  return {
    prompt: {
      text: `${bank} quotes ${inRupees(c, spot)} for spot delivery. The card for later dates shows points only. Four customers call:\n(a) ${(sellers[0] as { firm: string }).firm} will receive ${fc(c, n[0])} in 60 days and sells them forward.\n(b) ${(buyers[0] as { firm: string }).firm} must pay ${fc(c, n[1])} in ${60 + extra} days and buys them forward.\n(c) ${(sellers[1] as { firm: string }).firm} will receive ${fc(c, n[2])} on any day from day 60 to day 90 and wants to choose the day later.\n(d) ${(buyers[1] as { firm: string }).firm} must pay ${fc(c, n[3])} on any day from day 30 to day 60 and wants to choose the day later.\n\nFor each customer, find the rate and the sum in rupees. Explain how you know whether points are added or taken off.\n(e) How many per cent a year is the ${word} for 90 days, reckoned on the bids? The customer of (c) asks: “What does it cost me that I may choose the day?” Answer for the case that the money comes on the ${up ? 'last' : 'first'} day of the period, and say when the customer should prefer a contract with a fixed day.`,
      tables: [{ caption: `Points of ${bank}`, head: ['Delivery', 'Bid', 'Ask'], rows: [['30 days', plain(p1.bid), plain(p1.ask)], ['60 days', plain(p2q.bid), plain(p2q.ask)], ['90 days', plain(p3.bid), plain(p3.ask)]] }],
    },
    conventions: [
      `The quotation gives the rupees for one ${c.one}. Bid and ask are the rates of the bank. One point is 0.0001 of the quotation.`,
      'The points between two dates grow evenly from day to day. For a period, the bank quotes the rate that is safe for it on each day.',
      'For (e), take 360 days for a year and round to two decimal places.',
    ],
    checkpoints: [
      priceCheck('b', 'Rate for (b)', b, `The bank sells. ${extra} of the 30 days between the two dates have passed.`),
      priceCheck('c', 'Rate for (c)', cr, `The bank buys at a ${word}. Which end of the period is safe for it?`),
      priceCheck('d', 'Rate for (d)', dr, `The bank sells at a ${word}. Which end of the period is safe for it?`),
      amount('paid', 'Rupees to be paid in (b)', rs[1], 'Sum × rate.', (o) => (n[1] * (o.b ?? 0)) / 10_000, 0.00001),
      amount('got', 'Rupees received in (c)', rs[2], 'Sum × rate.', (o) => (n[2] * (o.c ?? 0)) / 10_000, 0.00001),
      rateCheck('yearly', `${up ? 'Premium' : 'Discount'} a year`, yearly, 'Points ÷ spot bid, and four such periods in a year.'),
    ],
    answer: [
      { text: `**Add or take off?**\nOn the card, the ${up ? 'first figure is always smaller than the second. The points **rise** from left to right, so there is a premium: **add**' : 'first figure is always larger than the second. The points **fall** from left to right, so there is a discount: **take off**'}. Check for 60 days: the spread grows from ${r4(spot.ask - spot.bid)} to ${r4(f[1].ask - f[1].bid)}.` },
      { text: `**(a) Sale, fixed day**\nBid: ${r4(spot.bid)} ${op} ${r4(p2q.bid / 10_000)} = **${r4(a)}**\n${plain(n[0])} × ${r4(a)} = **${inr(rs[0])}**` },
      { text: `**(b) Purchase, day between two dates**\nPoints: ${plain(p2q.ask)} + (${plain(p3.ask)} − ${plain(p2q.ask)}) × ${extra} ÷ 30 = ${plain(near(pb))}\nAsk: ${r4(spot.ask)} ${op} ${r4(pb / 10_000)} = **${r4(b)}** ${typed(ten(b))}\n${plain(n[1])} × ${r4(b)} = **${inr(rs[1])}**` },
      { text: `**(c) Sale, open day**\nBids: ${r4(f[1].bid)} for day 60 and ${r4(f[2].bid)} for day 90. The bank buys, so the **lower** one is safe: **${r4(cr)}** ${typed(ten(cr))}\n${plain(n[2])} × ${r4(cr)} = **${inr(rs[2])}**` },
      { text: `**(d) Purchase, open day**\nAsks: ${r4(f[0].ask)} for day 30 and ${r4(f[1].ask)} for day 60. The bank sells, so the **higher** one is safe: **${r4(dr)}** ${typed(ten(dr))}\n${plain(n[3])} × ${r4(dr)} = **${inr(rs[3])}**` },
      { text: `**(e) ${up ? 'Premium' : 'Discount'} and price of the open day**\n${r4(p3.bid / 10_000)} ÷ ${r4(spot.bid)} × 360 ÷ 90 = **${p2(yearly)}** a year ${typed(Math.round(yearly * 100 + 1e-7))}\nA fixed contract for the ${up ? 'last' : 'first'} day has a bid of ${r4(fixed)}. The open one brings ${r4(open)}. The difference is ${r4(fixed - open)} on each ${c.one}, together **${inr(price)}**. No premium is paid in cash for this right, but the bank ${up ? 'keeps the premium of the last month' : 'takes off the discount of the last month in any case'}.\n**A contract with a fixed day is better** as soon as the day of payment is known, for example from a letter of credit or a bill with a date. If the customer does not know the day but can name a shorter period, this makes the contract cheaper too.` },
    ],
    guide: [
      step(1, `Points ${up ? 'rise: add' : 'fall: take off'}, with the reason`),
      step(1, `(a) ${r4(a)} and ${inr(rs[0])}`),
      step(1, `(b) ${r4(b)} for ${60 + extra} days`),
      step(0.5, `(b) ${inr(rs[1])}`),
      step(1, `(c) ${r4(cr)}, the end of the period that is safe for the bank, and ${inr(rs[2])}`),
      step(1, `(d) ${r4(dr)}, with the reason, and ${inr(rs[3])}`),
      step(0.5, `(e) ${p2(yearly)} a year`),
      step(1, `(e) Price of the open day: ${inr(price)}, and when a fixed day is better`),
    ],
    watch: [
      'The first figure of the points belongs to the bid, the second to the ask.',
      'Go in a straight line between the points, not between two dates that lie further apart.',
      `In a contract with an open day, the bank ${up ? 'buys with the lowest and sells with the highest premium' : 'buys with the highest and sells with the lowest discount'}.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [q] = quotesOf(s) as unknown as [Quote];
  const p = (s.prompt.tables?.[0]?.rows ?? []).map((r) => ({ bid: Number(String(r[1]).replace(/,/g, '')), ask: Number(String(r[2]).replace(/,/g, '')) })) as [Quote, Quote, Quote];
  const k = atPremium(p[0]) ? 1 : -1;
  const at = (i: 0 | 1 | 2, side: 'bid' | 'ask') => near(q[side] * 10_000) + k * p[i][side];
  const day = grab(s, /in (\d+) days and buys/) - 60;
  const b = near(q.ask * 10_000) + k * (p[1].ask + ((p[2].ask - p[1].ask) * day) / 30);
  return agrees(s, {
    b, c: Math.min(at(1, 'bid'), at(2, 'bid')), d: Math.max(at(0, 'ask'), at(1, 'ask')), paid: near((grab(s, /must pay \D+([\d,]+\d) in/) * b) / 10_000), got: near((grab(s, /receive \D+([\d,]+\d) on any/) * Math.min(at(1, 'bid'), at(2, 'bid'))) / 10_000), yearly: near((p[2].bid / q.bid) * 4),
  });
}

export const boardUnit = unitsFor('R15')(2, 'Four customers and a card with points', 'Outright rates from points, a day between two dates, two contracts with an open day, the premium or discount a year and the price of choosing the day', { build: patient(build, 3000), verify });
