/** R12.d2: an issue of depository receipts: price, number, new shares, cost of equity, and the limit on foreign holdings. */
import type { Rng } from '@/generators/rng';
import { newShareCost, receiptIssue } from '@/engine/markets/foreignFunds';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { grab, plainCheck, tidy } from '../P11/finance.kit';
import { near, patient } from '../P16/K16.kit';
import { FIRMS, hundredths, rateCheck, two, typed } from './R12.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

/** Shares in lakh: 136 or 136.4. */
const tenths = (x: number): string => (Number.isInteger(tidy(x)) ? num(tidy(x)) : toDecimals(x, 1));

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  const c = rng.pick([2, 4, 5]);
  const each = rng.pick([2, 3, 4, 5]);
  const off = rng.pick([4, 5, 8, 10]);
  const spot = rng.pick([85, 88, 90, 92, 95]);
  const share = rng.step(250, 1250, 10);
  const price = tidy((share * (1 - off / 100) * each) / spot);
  if (!Number.isInteger(tidy(price * 100)) || price < 5 || price > 45) return null;
  const receipts = rng.int(12, 60); // lakh
  const net = tidy(((receipts / 10) * price * (100 - c)) / 100);
  if (!Number.isInteger(tidy(net * 10)) || net < 15 || net > 140) return null;
  const x = receiptIssue({ net, costPct: c, share, discountPct: off, sharesEach: each, spot });
  const fresh = receipts * each;
  const old = rng.step(400, 1600, 20);
  const held = rng.pick([18, 22, 26, 30, 36, 40, 44]);
  const cap = rng.pick([49, 49, 74]);
  const dividend = rng.int(Math.ceil(share * 0.015), Math.floor(share * 0.045));
  const g = rng.int(6, 10);
  const issue = tidy(share * (1 - off / 100));
  const cost = newShareCost(dividend, issue, c, g);
  const homePrice = tidy(share * 0.97);
  const homeCost = newShareCost(dividend, homePrice, 2, g);
  const part = (((old * held) / 100 + fresh) / (old + fresh)) * 100;
  const over = part > cap;
  if (Math.abs(x.receipts * 10 - receipts) > 1e-6 || Math.abs(part - cap) < 0.6 || over !== rng.bool(0.4) || Math.abs(((part * 100) % 1) - 0.5) < 0.05 || Math.abs(((cost * 100) % 1) - 0.5) < 0.05) return null;
  // Largest number of new shares y: held × old + y ≤ cap × (old + y).
  const most = Math.floor((old * (cap - held)) / (100 - cap) / each);
  return {
    prompt: {
      text: `${firm.name} needs $ ${tidy(net)} million net for ${firm.plan} and wants to sell global depository receipts on new shares. One receipt stands for ${each} shares. The share trades at ${inr(share)} and is sold ${off}% below this price. Issue costs are ${c}% of the money raised. A dollar costs ₹ ${spot}.\n\nThe next dividend will be ${inr(dividend)} a share, and dividends are expected to grow by ${g}% a year. The company has ${num(old)} lakh shares, of which foreigners hold ${held}%. In its industry they may hold up to ${cap}%.\n\n(a) Find the price of one receipt, the sum to be raised and the number of receipts.\n(b) What does this equity cost the company in percent a year?\n(c) Which part of the company do foreigners hold after the issue? Is the issue possible in this size?\n(d) At home the shares could be sold 3% below the market, with costs of 2%. Compare, and give one reason for each way.`,
    },
    conventions: ['Holders of receipts count as foreigners. Take it that both prices are allowed by the rules on issues. Numbers are in lakh: 2.5 million is 25 lakh.'],
    checkpoints: [
      plainCheck('price', 'Price of one receipt (in US cents)', tidy(price * 100), 'Price of a share for the issue, times the shares in a receipt, divided by the rate.'),
      plainCheck('receipts', 'Receipts to be sold (lakh)', receipts, 'First divide the need by the part that is left after costs.', (o) => near((((net * 100) / (100 - c)) * 1000) / (o.price ?? 1)), 0),
      plainCheck('fresh', 'New shares (lakh)', fresh, `Each receipt stands for ${each} shares.`, (o) => (o.receipts ?? 0) * each),
      rateCheck('cost', 'Cost of the equity', cost, 'Next dividend on the price after discount and costs, and growth.', 2),
      rateCheck('part', 'Part held by foreigners after the issue', part, 'The new shares count above and below the line.', 6, (o) => hundredths((((old * held) / 100 + (o.fresh ?? 0)) / (old + (o.fresh ?? 0))) * 100)),
    ],
    answer: [
      { text: `**(a) Price and number**\n- Price of a receipt: ${num(share)} × ${100 - off}% × ${each} ÷ ${spot} = **$ ${two(price)}**, or ${num(tidy(price * 100))} cents\n- To be raised: ${tidy(net)} ÷ ${tidy(1 - c / 100)} = **$ ${two(x.gross)} million**\n- Receipts: ${two(x.gross)} million ÷ ${two(price)} = **${num(receipts)} lakh**, with ${num(receipts)} × ${each} = **${num(fresh)} lakh** new shares` },
      { text: `**(b) Cost of equity**\n\nThe company keeps ${num(share)} × ${100 - off}% × ${100 - c}% = ₹ ${two(issue * (1 - c / 100))} for a share.\n\n${dividend} ÷ ${two(issue * (1 - c / 100))} + ${g}% = ${typed(cost)}` },
      { text: `**(c) Foreign holding**\n\n(${tenths((old * held) / 100)} + ${num(fresh)}) ÷ (${num(old)} + ${num(fresh)}) = ${typed(part)}. The limit is ${cap}%, so the issue is **${over ? 'not possible in this size' : 'possible'}**. ${over ? (most > 0 ? `At most ${num(most)} lakh receipts would fit. The rest of the money has to come from India or from a loan.` : 'No room is left at all.') : `${toDecimals(cap - part, 1)} points of room are left for foreign funds that buy on the exchange.`}` },
      { text: `**(d) Abroad or at home**\n\nAt home the company would keep ${two(homePrice)} × 98% = ₹ ${two(homePrice * 0.98)} a share, and the equity would cost ${two(homeCost)}%. The issue abroad is ${toDecimals(Math.abs(cost - homeCost), 2)} points ${cost > homeCost ? 'dearer' : 'cheaper'}.\n- **For receipts:** new investors, a name abroad, and dollars for payments abroad.\n- **For the issue at home:** more money for each new share, less work with a second set of rules${over ? ', and no trouble with the limit' : ''}.` },
    ],
    guide: [
      step(1, `Price of a receipt: $ ${two(price)}`),
      step(1, `Need divided by ${tidy(1 - c / 100)}, and ${num(receipts)} lakh receipts`),
      step(1, `${num(fresh)} lakh new shares`),
      step(1, `Cost of equity on the net price: ${two(cost)}%`),
      step(1, `Foreign part of ${two(part)}%, with the new shares in both sums`),
      step(1, `Limit of ${cap}% compared, issue ${over ? 'too large' : 'possible'}`),
      step(1, 'Comparison with the issue at home, one reason for each way'),
    ],
    watch: [
      'The costs are a part of the sum raised, so the need is divided and not marked up.',
      'New shares belong to the total as well as to the foreign part.',
      'A receipt stands for several shares. Do not mix the two numbers.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [net, each, share, off, c, spot, div, g, old, held] = [/needs \$ ([\d.]+) million/, /stands for (\d+) shares/, /trades at ₹ ([\d,]+)/, /sold (\d+)% below this/, /costs are (\d+)% of/, /dollar costs ₹ (\d+)/, /dividend will be ₹ (\d+)/, /grow by (\d+)%/, /company has ([\d,]+) lakh/, /foreigners hold (\d+)%/].map((re) => grab(s, re)) as [number, number, number, number, number, number, number, number, number, number];
  const keep = (share * (100 - off) * (100 - c)) / 10_000; // rupees that one share brings after costs
  const fresh = (net * 10 * spot) / keep;
  const part = 100 - ((old * (100 - held)) / 100 / (old + fresh)) * 100;
  return s.guide.length === 7 && agrees(s, { price: tidy((share * (100 - off) * each) / spot), receipts: tidy(fresh / each), fresh: tidy(fresh), cost: hundredths((div / keep) * 100 + g), part: hundredths(part) });
}

export const receiptsUnit = unitsFor('R12')(2, 'Receipts on new shares', 'Price and number of receipts, cost of the equity, foreign holding against its limit, and a comparison with an issue at home', { build: patient(build, 4000), verify });
