/** R02 figure templates on holding futures: result of a position, the lever of a margin, the margin account with its calls, the price that brings a call, and delivery after daily settlement. */
import type { Template } from '../api';
import { table } from '@/content/rich';
import { callPrice, marginAccount, result, type Side } from '@/engine/markets/futures';
import {
  LOTS, PAISE, PERCENT, RUPEES, computedTextTemplate, err, figureTemplate, grab, keyed, level, money, outcome, percents, pickDealer, pickIndex, pickShare, rate, rupees, tidy, twoMarks,
} from './R02.shared';

const amounts = (q: { prompt: { text: string } }): number[] => [...q.prompt.text.matchAll(/₹ ([\d,]+(?:\.\d+)?)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
const DAILY = 'Gains and losses of each day are booked to the margin account in the evening. Leave out interest, tax and charges.';

const position = computedTextTemplate({
  id: 'R02.result-of-a-futures-position',
  conceptId: 'c7',
  difficulty: 'easy',
  build(rng) {
    const index = rng.bool();
    const [side, lots] = [rng.pick(['long', 'short'] as const), rng.int(2, 9)];
    const lot = index ? rng.pick([25, 40, 50, 75]) : rng.pick(LOTS);
    const from = index ? rng.step(9000, 26000, 50) : rng.step(200, 1500, 5);
    const to = index ? from + rng.pick([-1, 1]) * rng.step(150, 1200, 50) : from + rng.pick([-1, 1]) * rng.step(5, 90, 5);
    const x = result(side, from, to, lot * lots);
    const show = index ? level : money;
    const what = index ? `futures on the ${pickIndex(rng)} index` : `futures on ${pickShare(rng)}`;
    const unit = index ? `₹ ${lot} for each point of the index` : `${lot} shares`;
    return {
      text: `${pickDealer(rng)} ${side === 'long' ? 'buys' : 'sells'} ${lots} lots of ${what} at ${show(from)}. One lot stands for ${unit}. Some days later the position is closed at ${show(to)}. What is the result?`,
      conventions: ['Ignore margins, tax and dealing costs.'],
      hints: [side === 'long' ? 'Whoever has bought gains if the price climbs.' : 'Whoever has sold gains if the price falls.'],
      working: [
        { title: index ? 'Move' : 'Per share', text: `${side === 'long' ? `${show(to)} − ${show(from)}` : `${show(from)} − ${show(to)}`} = ${(side === 'long' ? to - from : from - to) < 0 ? '−' : '+'}${show(Math.abs(to - from))}` },
        { title: 'All lots', text: `× ${lot} × ${lots} = ${outcome(x).toLowerCase()}` },
      ],
      explanation: `A futures contract is a bargain with two equal and opposite results: what one side gains, the other loses. Here the ${side === 'long' ? 'buyer' : 'seller'} has a ${x < 0 ? 'loss' : 'gain'}.`,
      correct: outcome(x),
      errors: [
        err(outcome(-x), 'Took the other side of the contract.', `${side === 'long' ? 'A buyer gains if the price climbs' : 'A seller gains if the price falls'}.`, true),
        err(outcome(x / lots), 'Counted one lot only.', `${lots} lots were ${side === 'long' ? 'bought' : 'sold'}.`),
        err(outcome(-x / lots), 'Counted one lot, and for the other side.', `There are ${lots} lots.`),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [from, to] = [/ at (?:₹ )?([\d,]+)\. One/, /closed at (?:₹ )?([\d,]+)\./].map((re) => Number((re.exec(t)?.[1] ?? '').replace(/,/g, ''))) as [number, number];
    const unit = Number(/stands for (?:₹ )?(\d+)/.exec(t)?.[1]);
    return outcome((t.includes(' buys ') ? 1 : -1) * (to * unit - from * unit) * grab(q, / (\d) lots/));
  },
});

const lever = figureTemplate({
  id: 'R02.return-on-the-margin',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [price, margin, lot] = [rng.step(200, 1200, 20), rng.pick([12, 15, 16, 20, 25]), rng.pick(LOTS)];
    const move = rng.pick([2, 3, 4, 5, 6]);
    const answer = (move / margin) * 100;
    return {
      text: `A trader expects a share of ${pickShare(rng)} to climb and buys futures for ${lot} shares at ${money(price)}. The margin is ${margin}% of the contract value. A week later, the futures have gained ${move}%, and the trader sells them. What is the return on the money put up?`,
      conventions: ['Leave out interest, tax and dealing costs.'],
      hints: ['The gain is made on the whole value. How much money was put up?'],
      working: [
        { title: 'Gain', text: `${rupees(price * lot)} × ${move}% = ${money((price * lot * move) / 100)}` },
        { title: 'Margin', text: `${rupees(price * lot)} × ${margin}% = ${money((price * lot * margin) / 100)}` },
        { title: 'Return', text: `${move}% ÷ ${margin}% = ${rate(answer)}` },
      ],
      explanation: `A margin of ${margin}% makes the position ${rate(100 / margin).replace('%', '')} times as large as the money put up. This **lever** works both ways: a fall of ${move}% would have cost ${rate(answer)} of the margin.`,
      answer,
      errors: keyed(rng, [
        err(move, 'Gave the gain on the whole contract value.', `Only ${margin}% of this value was put up.`),
        err((move / (100 - margin)) * 100, 'Divided by the part that was not put up.', `The money put up is the margin of ${margin}%.`),
        err((move / margin) * 100 + move, 'Added the gain of the share.', 'The gain is counted once, on the margin.'),
        err(margin / move, 'Divided the margin by the gain.', 'The gain stands on top, the money put up below.'),
      ]),
    };
  },
  check(q) {
    const [margin, move] = percents(q) as [number, number];
    return (100 * move) / margin;
  },
});

// ---------------------------------------------------------------- c7: the margin account

interface Account { side: Side; start: number; prices: number[]; units: number; initial: number; keep: number }
function account(rng: Parameters<Parameters<typeof figureTemplate>[0]['build']>[0], days: number): Account {
  const [side, start, units] = [rng.pick(['long', 'short'] as const), rng.step(300, 1200, 10), rng.pick([100, 200, 250, 400, 500])];
  const initial = Math.round((start * units * rng.pick([0.12, 0.15, 0.2])) / 1000) * 1000;
  const keep = Math.round((initial * rng.pick([0.7, 0.75, 0.8])) / 1000) * 1000;
  let p = start;
  const prices = Array.from({ length: days }, () => (p += rng.pick([-1, 1, side === 'long' ? -1 : 1]) * rng.int(1, Math.max(3, Math.round(start * 0.035)))));
  return { side, start, prices, units, initial, keep };
}
const story = (who: string, share: string, a: Account) =>
  `${who} ${a.side === 'long' ? 'buys' : 'sells'} futures for ${a.units} shares of ${share} at ${money(a.start)}. The initial margin is ${rupees(a.initial)}, and the maintenance margin ${rupees(a.keep)}.`;
const CALLS = 'If the balance of an evening is below the maintenance margin, it is filled up to the initial margin at once. Gains stay in the account.';
const closing = (a: Account) => table(['Day', 'Futures price at close (₹)'], a.prices.map((p, i) => [String(i + 1), money(p).replace('₹ ', '')]));
const readAccount = (q: { prompt: { text: string; tables?: { rows: string[][] }[] } }) => {
  const [start, initial, keep] = amounts(q) as [number, number, number];
  const units = grab(q as never, /futures for (\d+) shares/);
  return { sign: q.prompt.text.includes(' buys ') ? 1 : -1, start, initial, keep, units, prices: (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[1] as string).replace(/,/g, ''))) };
};
const lines = (a: Account) => marginAccount(a.side, a.start, a.prices, a.units, a.initial, a.keep).map((d, i) => ({
  title: `Day ${i + 1}`,
  text: `${outcome(d.change)}, balance ${rupees(d.before)}${d.call > 0 ? `. This is below ${rupees(a.keep)}, so ${rupees(d.call)} is paid in` : ''}`,
}));

const call = figureTemplate({
  id: 'R02.size-of-the-margin-call',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const a = account(rng, 3);
    const rows = marginAccount(a.side, a.start, a.prices, a.units, a.initial, a.keep);
    const called = rows.filter((r) => r.call > 0);
    if (called.length !== 1 || rows.some((r) => r.change === 0 || r.before < 0.15 * a.initial || Math.abs(r.before - a.keep) < 500)) return null;
    const day = called[0] as (typeof rows)[number];
    const k = rows.indexOf(day);
    if (k === 0) return null;
    return {
      text: `${story(pickDealer(rng), pickShare(rng), a)} The table shows the next three days. How much has to be paid in after the margin call?`,
      tables: [closing(a)],
      conventions: [DAILY, CALLS],
      hints: ['Keep the account day by day.', 'Up to which sum is it filled?'],
      working: lines(a),
      explanation: `The call comes on Day ${k + 1}. It fills the account up to the **initial** margin, and not only to the maintenance margin.`,
      answer: day.call,
      errors: keyed(rng, [
        err(a.keep - day.before, 'Filled the account up to the maintenance margin.', 'After a call, the initial margin has to be reached again.'),
        err(Math.abs(day.change), 'Paid in the loss of the day.', 'What counts is how far the balance is below the initial margin.'),
        err(a.initial - a.keep, 'Took the gap between the two margins.', 'The balance has fallen further than to the maintenance margin.'),
        err(day.before, 'Gave the balance before the payment.', 'The question asks what is missing.'),
        err(Math.abs(a.prices[2] as number - a.start) * a.units, 'Took the result of all three days.', 'Only the balance on the evening of the call counts.'),
      ]),
    };
  },
  check(q) {
    const a = readAccount(q);
    let [last, balance] = [a.start, a.initial];
    for (const p of a.prices) {
      balance += a.sign * (p - last) * a.units;
      last = p;
      if (balance < a.keep) return a.initial - balance;
    }
    return NaN;
  },
});

const balance = figureTemplate({
  id: 'R02.balance-after-four-days',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const a = account(rng, 4);
    const rows = marginAccount(a.side, a.start, a.prices, a.units, a.initial, a.keep);
    const calls = rows.reduce((t, r) => t + r.call, 0);
    const answer = (rows[3] as (typeof rows)[number]).after;
    const total = result(a.side, a.start, a.prices[3] as number, a.units);
    if (calls === 0 || (rows[3] as (typeof rows)[number]).call > 0 || rows.some((r) => r.change === 0 || r.before < 0.15 * a.initial || Math.abs(r.before - a.keep) < 500) || a.initial + total <= 0) return null;
    return {
      text: `${story(pickDealer(rng), pickShare(rng), a)} The table shows the next four days. What is the balance of the margin account on the evening of Day 4?`,
      tables: [closing(a)],
      conventions: [DAILY, CALLS],
      hints: ['Keep the account day by day, with a payment where one is called for.'],
      working: lines(a),
      explanation: `Check: initial margin ${rupees(a.initial)}, ${outcome(total).toLowerCase()} over all days, and ${rupees(calls)} paid in after calls. Together this is ${rupees(answer)}.`,
      answer,
      errors: keyed(rng, [
        err(a.initial + total, 'Left out the payment after the margin call.', `${rupees(calls)} was paid in.`),
        err(a.initial + calls - total, 'Booked the results for the other side.', `${a.side === 'long' ? 'A buyer gains if the price climbs' : 'A seller gains if the price falls'}.`),
        err(a.initial + total + rows.reduce((t, r) => t + (r.call > 0 ? a.keep - r.before : 0), 0), 'Filled the account up to the maintenance margin only.', 'After a call, the initial margin has to be reached again.'),
        err(a.initial, 'Gave the initial margin.', 'The balance moves on every day.'),
        err(a.initial + calls, 'Left out the results of the days.', 'The balance holds gains and losses as well.'),
      ]),
    };
  },
  check(q) {
    const a = readAccount(q);
    let last = a.start;
    return a.prices.reduce((b, p) => {
      const now = b + a.sign * (p - last) * a.units;
      last = p;
      return now < a.keep ? a.initial : now;
    }, a.initial);
  },
});

const trigger = figureTemplate({
  id: 'R02.price-that-brings-a-margin-call',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const [side, start, units] = [rng.pick(['long', 'short'] as const), rng.step(300, 1500, 10), rng.pick([100, 200, 250, 400, 500])];
    const [first, keep] = [rng.pick([12, 15, 16, 20]), rng.pick([70, 75, 80])];
    const initial = (start * units * first) / 100;
    const maintenance = (initial * keep) / 100;
    const answer = tidy(callPrice(side, start, units, initial, maintenance));
    const s = side === 'long' ? 1 : -1;
    if (!Number.isInteger(tidy(answer * 100))) return null;
    return {
      text: `${pickDealer(rng)} ${side === 'long' ? 'buys' : 'sells'} futures for ${units} shares at ${money(start)}. The initial margin is ${first}% of the contract value. The maintenance margin is ${keep}% of the initial margin. What is the ${side === 'long' ? 'lowest' : 'highest'} futures price at which no margin call comes yet?`,
      conventions: [DAILY, 'A call comes if the balance falls below the maintenance margin. Both margins stay fixed in rupees.'],
      hints: ['How much may be lost before the call, per share?'],
      working: [
        { title: 'Margin per share', text: `${money(start)} × ${first}% = ${money((start * first) / 100)}` },
        { title: 'May be lost', text: `${100 - keep}% of it = ${money(Math.abs(start - answer))}` },
        { title: 'Price', text: `${money(start)} ${side === 'long' ? '−' : '+'} ${money(Math.abs(start - answer))} = ${money(answer)}` },
      ],
      explanation: `At ${money(answer)} the balance has just fallen to the maintenance margin. ${side === 'long' ? 'Any lower' : 'Any higher'} price brings a call. This is a move of only ${rate((Math.abs(start - answer) / start) * 100)}. The number of shares does not matter.`,
      answer,
      errors: keyed(rng, [
        err(start - (s * start * first * keep) / 10_000, 'Let the maintenance margin be lost.', 'This is what must stay in the account. The rest may be lost.'),
        err(start - (s * start * first) / 100, 'Let the whole margin be lost.', 'The call comes long before the account is empty.'),
        err(start + (s * start * first * (100 - keep)) / 10_000, 'Went to the wrong side.', side === 'long' ? 'A buyer loses if the price falls.' : 'A seller loses if the price climbs.'),
        err(start - (s * start * (100 - keep)) / 100, 'Took the part from the price.', `It is ${100 - keep}% of the margin and not of the price.`),
      ]),
    };
  },
  check(q) {
    const [first, keep] = percents(q) as [number, number];
    const s = q.prompt.text.includes(' buys ') ? -1 : 1;
    return (amounts(q)[0] as number) * (1 + s * (first / 100) * (1 - keep / 100));
  },
});

// ---------------------------------------------------------------- c8: delivery

const both = (pay: number, all: number) => `${rupees(pay)} on delivery, ${rupees(all)} in all`;
const delivery = computedTextTemplate({
  id: 'R02.what-the-delivered-shares-cost',
  conceptId: 'c8',
  difficulty: 'medium',
  build(rng) {
    const [lot, price] = [rng.pick(LOTS), rng.step(200, 1400, 5)];
    const last = price + rng.pick([-1, 1]) * rng.step(10, 80, 5);
    const buyer = rng.bool(0.6);
    const [now, fixed] = [last * lot, price * lot];
    const drift = Math.abs(last - price) * lot;
    const verb = buyer ? 'pay' : 'receive';
    return {
      text: `A firm has ${buyer ? 'bought' : 'sold'} futures for ${lot} shares at ${money(price)} and keeps them until expiry. The contract is settled by delivery of the shares, at the final settlement price of ${money(last)}. What does the firm ${verb} for the shares on delivery, and what ${buyer ? 'do they cost' : 'do they bring'} in all, with the daily results of the futures?`,
      conventions: ['Gains and losses were settled in cash each day. Leave out interest, tax and charges.'],
      hints: ['On delivery, the shares are exchanged at the final price. What has the firm gained or lost by then?'],
      working: [
        { title: 'On delivery', text: `${lot} × ${money(last)} = ${rupees(now)}` },
        { title: 'Daily results before', text: `${outcome((buyer ? 1 : -1) * (last - price) * lot)}` },
        { title: 'In all', text: `${rupees(now)} ${last > price ? '−' : '+'} ${rupees(drift)} = ${rupees(fixed)}` },
      ],
      explanation: `The daily results bring the total back to the price that was agreed at the start: ${lot} × ${money(price)}. This is why futures can fix a price, although the shares change hands at the price of the last day.`,
      correct: both(now, fixed),
      errors: [
        err(both(fixed, fixed), 'Let the shares be exchanged at the agreed price.', 'The gap to the final price has been settled day by day already.', true),
        err(both(now, now), 'Left out the daily results.', `They add up to ${rupees(drift)}.`),
        err(both(now, last > price ? now + drift : now - drift), 'Booked the daily results the wrong way.', `The firm had a ${(buyer ? last > price : last < price) ? 'gain' : 'loss'}, so ${buyer ? 'the shares cost' : 'the sale brings'} ${last > price ? 'less' : 'more'} in all.`),
      ],
    };
  },
  check(q) {
    const [f, s] = amounts(q) as [number, number];
    const n = grab(q, /futures for (\d+) shares/);
    return both(s * n, s * n + (f - s) * n);
  },
});

export const marginTemplates: Template[] = [position, lever, call, balance, trigger, delivery].map((t) => twoMarks(t as Template));
