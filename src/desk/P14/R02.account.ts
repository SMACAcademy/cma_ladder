/** R02.d2: a margin account over five days, the cash it swallowed, the price of the next call, and whether the position suits the trader. */
import { callPrice, marginAccount, result } from '@/engine/markets/futures';
import type { Rng } from '@/generators/rng';
import { money, pickShare } from '@/generators/R/R02.shared';
import { table } from '@/content/rich';
import type { DeskSheet } from '../types';
import { amount, dec, patient, tidy } from './V32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const WHO = ['Agastya Securities', 'Vajra Capital', 'Dhruva Capital', 'Mandakini Securities', 'Udayachal Securities', 'Kaustubh Investments'] as const;

function build(rng: Rng): DeskSheet | null {
  const long = rng.bool();
  const side = long ? 'long' : 'short';
  const [start, units] = [rng.step(300, 1200, 10), rng.pick([500, 1000, 1500, 2000])];
  const initial = Math.round((start * units * rng.pick([0.12, 0.15, 0.18])) / 5000) * 5000;
  const keep = Math.round((initial * rng.pick([0.7, 0.75, 0.8])) / 5000) * 5000;
  let p = start;
  const prices = Array.from({ length: 5 }, () => (p += rng.pick(long ? [-1, -1, 1] : [1, 1, -1]) * rng.int(2, Math.round(start * 0.03))));
  const rows = marginAccount(side, start, prices, units, initial, keep);
  const end = rows[4] as (typeof rows)[number];
  const paid = rows.reduce((t, x) => t + x.call, 0);
  const total = result(side, start, prices[4] as number, units);
  const next = tidy(callPrice(side, prices[4] as number, units, end.after, keep));
  const move = tidy(Math.abs(next - (prices[4] as number)));
  // A bad fortnight: the price goes on against the trader by ten percent.
  const bad = Math.round((start * 0.1) / 5) * 5 * units;
  const wanted = rng.bool() ? 1.18 + rng.next() * 0.4 : 0.5 + rng.next() * 0.32;
  const spare = Math.round((bad * wanted - (end.after - keep)) / 5000) * 5000;
  const room = tidy(end.after - keep + spare);
  const calls = rows.filter((x) => x.call > 0).length;
  if (calls < 1 || calls > 2 || end.call > 0 || total >= 0 || rows.some((x) => x.change === 0 || x.before < 0.2 * initial || Math.abs(x.before - keep) < 1000) || !Number.isInteger(next) || move < 3 || spare < 10_000 || !clean(paid, end.after, bad) || Math.abs(room - bad) < 0.15 * bad) return null;
  const fits = room > bad;
  return {
    prompt: {
      text: `${rng.pick(WHO)} ${long ? 'buys' : 'sells'} futures for ${units.toLocaleString('en-IN')} shares of ${pickShare(rng)} at ${money(start)}. The initial margin is ${inr(initial)}, and the maintenance margin ${inr(keep)}. The table shows the closing prices of the futures on the next five days.\n\n(a) Keep the margin account for the five days. (4 marks)\n(b) Check the last balance with a single calculation for all days together. (1 mark)\n(c) At which closing price is the balance exactly at the maintenance margin, counted from the evening of Day 5? (1 mark)\n(d) After Day 5, the trader has ${inr(spare)} of free cash left for further calls. The board wants to be able to hold the position through a further move of ${money(bad / units)} against it. Is the position too large? (1 mark)`,
      tables: [table(['Day', 'Futures price at close (₹)'], prices.map((x, i) => [String(i + 1), num(x)]))],
    },
    conventions: [
      'Gains and losses of each day are booked in the evening. If the balance is then below the maintenance margin, it is filled up to the initial margin at once.',
      'Gains stay in the account. Leave out interest, tax and charges. In (d), the position can be held as long as the balance and the free cash together keep the maintenance margin.',
    ],
    checkpoints: [
      amount('paid', 'Paid in after margin calls, all days together', paid, 'After a call, the initial margin has to be reached again.'),
      amount('end', 'Balance on the evening of Day 5', end.after, 'Day by day, with the payments.', (o) => initial + (o.paid ?? 0) + total),
      amount('loss', 'Loss of the five days', -total, 'From the first price to the last, times the shares.'),
      amount('next', 'Price at which the balance is at the maintenance margin', next, 'Balance above the maintenance margin, per share.', (o) => (prices[4] as number) + ((long ? -1 : 1) * ((o.end ?? 0) - keep)) / units),
    ],
    answer: [
      {
        text: '**(a) Margin account**',
        tables: [{ head: ['Day', 'Price (₹)', 'Result of the day (₹)', 'Balance before (₹)', 'Paid in (₹)', 'Balance after (₹)'], rows: rows.map((x, i) => [String(i + 1), num(x.price), `${x.change < 0 ? '−' : '+'}${num(Math.abs(x.change))}`, num(x.before), x.call > 0 ? num(x.call) : '–', num(x.after)]) }],
      },
      { text: `A call comes ${calls === 1 ? 'once' : 'twice'}, as the balance falls below ${inr(keep)}. In all, **${inr(paid)}** is paid in. The last balance is **${inr(end.after)}**.` },
      { text: `**(b) Check**\n${long ? `${money(start)} − ${money(prices[4] as number)}` : `${money(prices[4] as number)} − ${money(start)}`} = ${money(-total / units)} lost per share, times ${units.toLocaleString('en-IN')} = **${inr(-total)}**.\n${inr(initial)} + ${inr(paid)} − ${inr(-total)} = ${inr(end.after)}.` },
      { text: `**(c) Limit for the next call**\n${inr(end.after)} − ${inr(keep)} = ${inr(end.after - keep)} may still be lost, or ${money(move)} per share. The price is ${money(prices[4] as number)} ${long ? '−' : '+'} ${money(move)} = **${money(next)}**. Any ${long ? 'lower' : 'higher'} close brings a call.` },
      { text: `**(d) Size of the position**\nThe further loss would be ${money(bad / units)} × ${units.toLocaleString('en-IN')} = ${inr(bad)}. To bear it, the account has ${inr(end.after - keep)} above the maintenance margin, and there is ${inr(spare)} in cash. Together this is ${inr(room)}.\n${fits ? '**The position can be held.** The rest of the cash should stay free for calls and not be used for more lots.' : `**The position is too large.** ${inr(bad - room)} is missing. It would have to be closed at the worst moment, even if the trader is right in the end. A part of it should be ${long ? 'sold' : 'bought back'} now.`}` },
    ],
    guide: [
      step(1, `Results of the five days with the right sign for a ${long ? 'buyer' : 'seller'}`),
      step(1, 'Balances day by day, compared with the maintenance margin'),
      step(1, `Calls filled up to the initial margin: ${inr(paid)}`),
      step(1, `Last balance: ${inr(end.after)}`),
      step(1, `Check with the loss of all days: ${inr(-total)}`),
      step(1, `Limit for the next call: ${money(next)}`),
      step(1, `Verdict: the position ${fits ? 'can be held' : 'is too large'}, with the sums set against each other`),
    ],
    watch: [
      `A ${long ? 'buyer loses if the price falls' : 'seller loses if the price climbs'}.`,
      'Each day is measured against the day before, not against the first price.',
      'Fill up to the initial margin, not to the maintenance margin.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const sign = t.includes(' buys ') ? 1 : -1;
  const [n, start, initial, keep, spare, further] = [/for ([\d,]+) shares/, /at ₹ ([\d,]+)\. The initial/, /initial margin is ₹ ([\d,]+)/, /maintenance margin ₹ ([\d,]+)/, /has ₹ ([\d,]+) of free/, /move of ₹ ([\d,]+) against/].map((re) => dec(s, re)) as [number, number, number, number, number, number];
  const prices = (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[1] as string).replace(/,/g, '')));
  let [last, balance, paid] = [start, initial, 0];
  for (const p of prices) {
    balance += sign * n * (p - last);
    last = p;
    if (balance < keep) { paid += initial - balance; balance = initial; }
  }
  const words = s.answer.map((x) => x.text).join('\n');
  return words.includes(balance - keep + spare > further * n ? 'The position can be held' : 'The position is too large')
    && agrees(s, { paid, end: balance, loss: sign * n * (start - last), next: tidy(last - (sign * (balance - keep)) / n) });
}

export const accountUnit = unitsFor('R02')(2, 'Five days with a margin account', 'Marking to market with margin calls, a check over all days, the price of the next call, and whether the position is too large', { build: patient(build, 3000), verify });
