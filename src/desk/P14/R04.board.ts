/** R04.d1: four quotes on one share. Inner value, time value, and a call that costs less than its lower limit. */
import type { Rng } from '@/generators/rng';
import { modelValue } from '@/engine/markets/optionModels';
import { innerValue, type OptionKind } from '@/engine/markets/optionPayoff';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { amount, cell, grab, near, nos, patient, pickPerson, pickShare, plainNumber, rowsIn } from './R04.kit';

interface Quote { name: string; kind: OptionKind; strike: number; premium: number }
const TODAY = 'Quotes';

function build(rng: Rng): DeskSheet | null {
  const [who, firm] = [pickPerson(rng), pickShare(rng)];
  const s = rng.step(400, 900, 20);
  const g = rng.pick([1.02, 1.03, 1.04]);
  const months = g === 1.02 ? 3 : g === 1.03 ? 4 : 6;
  const lot = rng.pick([100, 200, 500]);
  const deep = s - rng.step(60, 120, 20);
  const low = s - deep / g;
  const cheap = Math.floor(low) - rng.int(4, 9);
  // Between the inner value and the lower limit the slip is hard to see.
  if (cheap < s - deep + 1) return null;
  // B, C and D come from one volatility, so that A alone is out of line.
  const [years, vol] = [months / 12, rng.int(26, 40)];
  const fair = (kind: OptionKind, strike: number) => Math.round(modelValue(kind, { spot: s, strike, years, ratePct: (100 * Math.log(g)) / years, volatilityPct: vol }));
  const quotes: Quote[] = [
    { name: 'A', kind: 'call', strike: deep, premium: cheap },
    { name: 'B', kind: 'call', strike: s + 20, premium: fair('call', s + 20) },
    { name: 'C', kind: 'put', strike: s + 40, premium: fair('put', s + 40) },
    { name: 'D', kind: 'put', strike: s - 20, premium: fair('put', s - 20) },
  ];
  const c = quotes[2] as Quote;
  const lent = (s - cheap) * lot;
  const back = near(lent * g);
  const least = back - deep * lot;
  const down = deep - rng.step(20, 80, 20);
  const up = s + rng.step(20, 100, 20);
  const more = back - down * lot;
  const limit = near(low * lot);
  const timeC = c.premium - 40;
  const parts = quotes.map((q) => ({ ...q, inner: innerValue(q.kind, s, q.strike) }));
  if (timeC < 5) return null;
  if (new Set([limit, lent, least, more, timeC * lot]).size < 5 || least < 200) return null;
  return {
    prompt: {
      text: `One share of ${firm} costs ${inr(s)}. ${who} looks at four European options on it that end in ${months} months. One contract is for ${lot} shares. No dividend is due before then. ₹ 1 lent or borrowed at the risk-free rate becomes ₹ ${g} in ${months} months.\n\n(a) Say for each option whether it is in or out of the money, and split its premium into inner value and time value.\n(b) Find the lower limit for the value of one contract of option A. What does the quote tell you?\n(c) Show how ${who} can use this for a gain without risk on one contract, with the cash flows of today and of the last day. Work with a share price of ${inr(down)} and of ${inr(up)} at expiry.\n(d) Why can such a quote not last?`,
      tables: [{ caption: `${TODAY} (₹ per share)`, head: ['Option', 'Kind', 'Exercise price', 'Premium'], rows: quotes.map((q) => [q.name, q.kind === 'call' ? 'Call' : 'Put', num(q.strike), num(q.premium)]) }],
    },
    conventions: ['A share can be borrowed and sold at once, free of charge, and its price is received at once. Ignore tax and dealing costs.', 'Round to whole rupees for a contract.'],
    checkpoints: [
      amount('time', 'Time value of one contract of option C', timeC * lot, 'Premium less what immediate use would bring, for all shares of the contract.'),
      amount('limit', 'Lower limit for one contract of option A', limit, 'Share price less the present value of the exercise price, for all shares of the contract.'),
      amount('lent', 'Sum lent today in the trade', lent, 'What the sale of the borrowed shares brings, less the premium.'),
      amount('least', `Gain if the share costs ${inr(up)} at expiry`, least, 'The loan comes back with interest. What do the shares cost that have to be returned?', (own) => near((own.lent ?? 0) * g) - deep * lot),
      amount('more', `Gain if the share costs ${inr(down)} at expiry`, more, 'Now it is cheaper to buy the shares in the market.', (own) => (own.least ?? 0) + (deep - down) * lot),
    ],
    answer: [
      {
        text: '**(a) What the premiums are made of**',
        tables: [{ caption: 'Per share (₹)', head: ['Option', 'State', 'Premium', 'Inner value', 'Time value'], rows: parts.map((q) => [q.name, q.inner > 0 ? 'In the money' : 'Out of the money', num(q.premium), num(q.inner), num(q.premium - q.inner)]) }],
      },
      { text: `For one contract of option C the time value is ${timeC} × ${lot} = **${inr(timeC * lot)}**.` },
      { text: `**(b) Lower limit of option A**\nFor one contract: ${num(s)} × ${lot} − ${num(deep)} × ${lot} ÷ ${g} = ${num(s * lot)} − ${num(near((deep * lot) / g))} = **${inr(limit)}**.\nThe quote is ${num(cheap)} × ${lot} = ${inr(cheap * lot)}. **The call is too cheap**, although its premium is above the inner value of ${inr(s - deep)} a share. The limit is higher than the inner value, since the exercise price is paid only in ${months} months.` },
      {
        text: `**(c) Gain without risk**\nToday: borrow ${nos(lot)} shares and sell them, buy one contract of A, lend the rest. The rest is ${num(s * lot)} − ${num(cheap * lot)} = **${inr(lent)}**.`,
        tables: [{
          caption: 'Cash flows (₹)', head: ['Step', 'Today', `Expiry, share at ${num(down)}`, `Expiry, share at ${num(up)}`],
          rows: [
            ['Borrowed shares', cell(s * lot), cell(-down * lot), cell(-up * lot)],
            ['Option A', cell(-cheap * lot), cell(0), cell((up - deep) * lot)],
            ['Loan', cell(-lent), cell(back), cell(back)],
            ['**Total**', `**${cell(0)}**`, `**${cell(more)}**`, `**${cell(least)}**`],
          ],
        }],
      },
      { text: `At ${inr(up)} the call is used, so the shares cost ${inr(deep)} each: gain **${inr(least)}**. At ${inr(down)} the call lapses, and the shares are bought in the market: gain **${inr(more)}**. The gain is never below ${inr(least)}, and nothing had to be put in.` },
      { text: `**(d) Why it cannot last**\nEverybody who sees the quote buys option A and sells the share. This pushes the premium up and the share price down until the premium has reached its limit. In real markets, dealing costs and the charge for borrowing shares leave a small band in which nobody acts.` },
    ],
    guide: [
      step(0.5, 'State of the four options'),
      step(1, 'Inner value and time value of each, never a minus figure for the inner value'),
      step(1, `Lower limit of ${inr(limit)} with the present value of the exercise price`),
      step(0.5, 'Quote compared with the limit: too cheap'),
      step(1, `Trade of today: shares sold, call bought, ${inr(lent)} lent`),
      step(1, `Gain of ${inr(least)} at the higher price, with the call used`),
      step(1, `Gain of ${inr(more)} at the lower price, with the call lapsed`),
      step(1, 'Buying and selling by others moves both prices back'),
    ],
    watch: [
      'The premium of A is above its inner value, so it looks fair at first sight. Test it with the present value of the exercise price.',
      'The bought call is the cover for the borrowed shares: it fixes the highest price for buying them back.',
      'On the last day the borrowed shares have to be returned in both cases.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const q = Object.fromEntries(rowsIn(s, TODAY).map((r) => [r[0], [plainNumber(r[2]), plainNumber(r[3])]])) as Record<string, [number, number]>;
  const spot = grab(s, /costs ₹ ([\d,]+)\./);
  const [lot, g] = [grab(s, /for (\d+) shares/), grab(s, /becomes ₹ ([\d.]+\d) in/)];
  const [down, up] = [grab(s, /share price of ₹ ([\d,]+) and/), grab(s, /and of ₹ ([\d,]+) at expiry/)];
  const [[x, p], [xc, pc]] = [q.A ?? [NaN, NaN], q.C ?? [NaN, NaN]];
  const end = (e: number) => (near((spot - p) * lot * g) / lot - e + Math.max(0, e - x)) * lot;
  return p < spot - x / g && p > spot - x && agrees(s, { time: (pc - (xc - spot)) * lot, limit: near((spot - x / g) * lot), lent: (spot - p) * lot, least: near(end(up)), more: near(end(down)) });
}

export const boardUnit = unitsFor('R04')(1, 'Four quotes, one of them too low', 'Inner and time value, lower limit of a European call, and a gain without risk with its cash flows', { build: patient(build, 300), verify });
