/** R19 figure templates: the rate for a period of choice, a contract fulfilled, cancellation before, on and after the due date, and extension (c1 to c5). */
import type { McqQuestion } from '@/content/types';
import { cancelled, dealt, extended, overdue, periodRate } from '@/engine/markets/forwardContracts';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  AT_ONCE, NO_CHARGES, RATE4, RUPEE, RUPEES, SAYS, ahead, base, cash, computedTextTemplate, did, drawDeal, drift, err, evenly, fc, fcAfter, fineTemplate, grab, inr, keyed, later, monthsOf, monthsText, near, patiently, plain, r4, rateIn, rateTable,
  rowsOf, rs4, s4, the, twoMarks, type Deal, type Quote,
} from './R19.shared';

const side = (sells: boolean): 'bid' | 'ask' => (sells ? 'bid' : 'ask');
const other = (sells: boolean): 'bid' | 'ask' => (sells ? 'ask' : 'bid');
const isSale = (q: McqQuestion): boolean => q.prompt.text.includes('sold');
const sumOf = (q: McqQuestion): number => fcAfter(q, isSale(q) ? 'sold' : 'bought');
const contractOf = (q: McqQuestion): number => grab(q, /forward (?:to|from) its bank at ₹ ([\d.]+\d)/);
const starts = (d: Deal): string => `${d.h.firm} ${did(d, fc(d.c, d.n))} at ${rs4(d.contract)} per ${base(d.c)}`;
const goods = (d: Deal): string => (d.sells ? d.h.sells : d.h.buys);
/** True if all sums are clearly apart, so that the options can be told from each other. */
const apart = (xs: readonly number[], by: number): boolean => xs.every((x, i) => Math.abs(x) >= by && xs.slice(i + 1).every((y) => Math.abs(x - y) >= by));

// ---------------------------------------------------------------- c1

const period = fineTemplate({
  id: 'R19.rate-for-a-period-of-choice',
  conceptId: 'c1',
  difficulty: 'medium',
  format: (p) => RATE4(/per (US \$|A \$|S \$|€|£|CHF)/.exec(p.tables?.[0]?.head[0] ?? '')?.[1] ?? ''),
  apart: (a) => a * 0.0022,
  build: patiently((rng) => {
    const d = drawDeal(rng);
    const [m, yearly] = [rng.int(1, 4), drift(rng, 30, 72)];
    const q = [0, 1, 2, 3, 4, 5].map((k) => ahead(d.spot, yearly, k)) as Quote[];
    const [a, b] = [q[m], q[m + 1]] as [Quote, Quote];
    const [i, o] = [side(d.sells), other(d.sells)];
    const right = periodRate(d.sells, [a, b]);
    const early = right === a[i];
    const wrong = early ? b[i] : a[i];
    const rows = [m - 1, m, m + 1].map((k) => [k === 0 ? 'Spot' : later(k), q[k] as Quote] as const);
    return {
      text: `${d.h.firm} will ${d.sells ? 'get' : 'have to pay'} ${fc(d.c, d.n)} for ${goods(d)}. The day is not known yet, but it will lie between the end of month ${m} and the end of month ${m + 1} from today. The firm wants a forward contract under which it may choose any day of this period. Which rate does the bank give?`,
      tables: [rateTable(d.c, rows)],
      conventions: [SAYS(d.c), 'The rates move evenly from row to row. The bank quotes one rate for the whole period.'],
      hints: [`The firm ${d.sells ? 'sells' : 'buys'} ${d.c.many}. Which column counts?`, 'The firm will choose the day. Against which day must the bank guard itself?'],
      working: [
        { title: 'Side', text: `The bank ${d.sells ? 'buys, so its bid' : 'sells, so its ask'} counts: ${rs4(a[i])} at the start and ${rs4(b[i])} at the end of the period` },
        { title: 'Worst day for the bank', text: `The ${d.sells ? 'lower' : 'higher'} of the two: ${rs4(right)}` },
      ],
      explanation: `The firm may come on any day, so the bank takes the rate of the day that would be worst for itself. The firm pays for its freedom with a rate that is ${rs4(Math.abs(right - wrong))} worse than the best one of the period.`,
      answer: right,
      errors: keyed(rng, [
        err(wrong, `Took the rate that is best for the firm.`, 'The bank would lose if the firm came on the other end of the period.'),
        err(early ? a[o] : b[o], `Took the ${o}.`, `The firm ${d.sells ? 'sells' : 'buys'}, so the bank’s ${i} counts.`),
        err(roundTo((a[i] + b[i]) / 2, 4), 'Took the average.', 'The bank does not know the day, so an average does not protect it.'),
        err((q[m - 1] as Quote)[i], 'Took a rate from before the period.', `The firm cannot come before the end of month ${m}.`),
        err(early ? b[o] : a[o], `Took the ${o} of the wrong end.`, `The firm ${d.sells ? 'sells' : 'buys'}, so the bank’s ${i} counts.`),
      ]),
    };
  }, 200),
  check(q) {
    const [, a, b] = rowsOf(q).map((r) => ({ bid: Number(r[1]), ask: Number(r[2]) })) as [Quote, Quote, Quote];
    return q.prompt.text.includes('will get') ? Math.min(a.bid, b.bid) : Math.max(a.ask, b.ask);
  },
});

const fulfilled = fineTemplate({
  id: 'R19.contract-fulfilled-on-the-due-date',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  apart: (a) => a * 0.0022,
  build: patiently((rng) => {
    const d = drawDeal(rng, 1, 5);
    const next = ahead(d.spot, drift(rng, 30, 60), 1);
    const [i, o] = [side(d.sells), other(d.sells)];
    return {
      text: `Three months ago, ${starts(d)}, for ${goods(d)}. Today is the due date, and everything goes as planned. How many rupees does the firm ${d.sells ? 'get' : 'pay'}?`,
      tables: [rateTable(d.c, [['Spot, today', d.spot], ['1 month forward, today', next]])],
      conventions: [SAYS(d.c), NO_CHARGES],
      hints: ['Which rate was agreed for today?'],
      working: [{ title: 'Contract rate', text: `${plain(d.n)} × ${r4(d.contract)} = ${inr(d.n * d.contract)}` }],
      explanation: 'A forward contract binds both sides. The rates of today do not matter, whether they are better or worse.',
      answer: d.n * d.contract,
      errors: keyed(rng, [
        err(d.n * d.spot[i], 'Took the spot rate of today.', 'The rate was fixed three months ago.'),
        err(d.n * d.spot[o], 'Took the other side of the spot rate.', 'Neither side of it counts. The rate was fixed three months ago.'),
        err(d.n * next[i], 'Took the forward rate of today.', 'It is meant for a new contract that starts today.'),
        err(d.n * next[o], 'Took the forward rate of today, and its wrong side.', 'A new contract is not needed.'),
      ], 2),
    };
  }, 200),
  check: (q) => near(sumOf(q) * contractOf(q)),
});

// ---------------------------------------------------------------- c2

type Quotes = readonly [Quote, Quote, Quote];
/** Requests of a seller or buyer today, with the row and the side that apply. Months left are printed in the table. */
const REQUESTS: readonly { tell: (d: Deal) => string; row: 0 | 1 | 2; opposite: boolean; ground: (d: Deal) => string }[] = [
  { tell: (d) => `The contract falls due in two months. Today the order for ${the(goods(d))} is called off, and the firm cancels the contract. At which rate is it closed?`, row: 1, opposite: true, ground: () => 'The opposite deal must fall due on the same day as the contract, in two months' },
  { tell: (d) => `Today is the due date. The deal over ${the(goods(d))} has fallen through, and the firm cancels the contract. At which rate is it closed?`, row: 0, opposite: true, ground: () => 'No time is left, so the opposite deal is made at spot' },
  { tell: () => 'Today is the due date, and the firm extends the contract by two months. At which rate is the old contract closed?', row: 0, opposite: true, ground: () => 'The old contract ends today, so it is closed at spot' },
  { tell: () => 'Today is the due date, and the firm extends the contract by four months. At which rate is the new contract made?', row: 2, opposite: false, ground: (d) => `In the new contract the firm ${d.sells ? 'sells' : 'buys'} again, in four months` },
  { tell: () => 'The contract fell due three working days ago, and nobody gave an order. Today the bank closes it. At which rate?', row: 0, opposite: true, ground: () => 'The bank makes the opposite deal at the spot rate of the day on which it acts' },
];
const stepRate = fineTemplate({
  id: 'R19.rate-for-this-request',
  conceptId: 'c2',
  difficulty: 'medium',
  format: (p) => RATE4(/per (US \$|A \$|S \$|€|£|CHF)/.exec(p.tables?.[0]?.head[0] ?? '')?.[1] ?? ''),
  apart: (a) => a * 0.0022,
  build: patiently((rng) => {
    const [d, yearly, r] = [drawDeal(rng, 1, 4), drift(rng, 30, 66), rng.pick(REQUESTS)];
    const rows: Quotes = [d.spot, ahead(d.spot, yearly, 2), ahead(d.spot, yearly, 4)];
    const col = r.opposite ? other(d.sells) : side(d.sells);
    const wrong = r.opposite ? side(d.sells) : other(d.sells);
    const right = rows[r.row][col];
    const near2 = r.row === 0 ? 1 : 0;
    return {
      text: `${starts(d)}. ${r.tell(d)}`,
      tables: [rateTable(d.c, [['Spot, today', rows[0]], [`${later(2)}, today`, rows[1]], [`${later(4)}, today`, rows[2]]])],
      conventions: [SAYS(d.c)],
      hints: ['On which day does the deal in question take effect?', `The firm had ${d.sells ? 'sold' : 'bought'}. Does it now deal the same way or the other way?`],
      working: [
        { title: 'Row', text: r.ground(d) },
        { title: 'Side', text: `The firm ${r.opposite === d.sells ? 'buys' : 'sells'}, so the bank’s ${col} counts: ${rs4(right)}` },
      ],
      explanation: r.opposite ? `Whoever has ${d.sells ? 'sold buys back at the ask' : 'bought sells again at the bid'}. This holds for every way of closing a contract.` : `A new contract stands on the same side as the old one.`,
      answer: right,
      errors: keyed(rng, [
        err(rows[r.row][wrong], `Took the ${wrong}.`, `In this step the firm ${r.opposite === d.sells ? 'buys' : 'sells'}.`),
        err(d.contract, 'Took the contract rate.', 'It is compared with the rate asked for, but the step itself is a deal at the rates of today.'),
        err(rows[near2][col], near2 === 0 ? 'Took the spot rate.' : 'Took a forward rate.', near2 === 0 ? 'The money changes hands later in this step.' : 'This step takes effect today.'),
        err(rows[r.row === 2 ? 1 : 2][col], 'Took the wrong month.', 'Look at the time that this step covers.'),
      ], 3),
    };
  }, 200),
  check(q) {
    const t = q.prompt.text;
    const fresh = t.includes('is the new contract made');
    const r = rateIn(q, `${fresh ? later(4) : t.includes('falls due in two months') ? later(2) : 'Spot'}, today`);
    return isSale(q) === fresh ? r.bid : r.ask;
  },
});

// ---------------------------------------------------------------- c3

/** What a customer gets or pays when the contract is cancelled at the rates of row `label`. */
function cancelCheck(q: McqQuestion, label: string): string {
  return cash(near(sumOf(q) * cancelled(isSale(q), contractOf(q), rateIn(q, label))));
}

const onTheDay = computedTextTemplate({
  id: 'R19.cancelled-on-the-due-date',
  conceptId: 'c3',
  difficulty: 'easy',
  build: evenly((rng, gain: boolean) => {
    const d = drawDeal(rng, 0.8, 4);
    const x = d.n * cancelled(d.sells, d.contract, d.spot);
    if (x > 0 !== gain) return null;
    const fwd = ahead(d.spot, drift(rng, 24, 60), 1);
    const [i, o] = [side(d.sells), other(d.sells)];
    const same = d.n * (d.sells ? d.contract - d.spot.bid : d.spot.ask - d.contract);
    const late = d.n * cancelled(d.sells, d.contract, fwd);
    if (!apart([x, same, late], 2500) || same > 0 !== gain) return null;
    return {
      text: `${starts(d)}. Today is the due date, but the deal behind it has fallen through: ${d.sells ? `the buyer of ${the(goods(d))} has not paid and will not pay` : `the seller of ${the(goods(d))} cannot deliver`}. The firm asks the bank to cancel the contract. What is settled in rupees?`,
      tables: [rateTable(d.c, [['Spot, today', d.spot], ['1 month forward, today', fwd]])],
      conventions: [SAYS(d.c), RUPEE, NO_CHARGES],
      hints: [`The firm had ${d.sells ? 'sold' : 'bought'}. With which deal can it close this position?`],
      working: [
        { title: 'Opposite deal', text: `The bank ${d.sells ? 'sells' : 'buys'} ${d.c.many} at today’s ${o}: ${rs4(d.spot[o])}` },
        { title: `For each ${d.c.one}`, text: `${d.sells ? `Sold at ${r4(d.contract)}, bought back at ${r4(d.spot.ask)}` : `Bought at ${r4(d.contract)}, sold again at ${r4(d.spot.bid)}`}: ${gain ? 'a gain' : 'a loss'} of ${rs4(Math.abs(x / d.n))}` },
        { title: 'Whole sum', text: `${plain(d.n)} × ${r4(Math.abs(x / d.n))} = ${inr(Math.abs(near(x)))}` },
      ],
      explanation: `To cancel is to make the opposite deal. ${d.sells ? 'Whoever has sold buys back, at the ask of the bank.' : 'Whoever has bought sells again, at the bid of the bank.'} The firm bears a loss and keeps a gain.`,
      correct: cash(near(x)),
      errors: [
        err(cash(-near(x)), 'Turned the direction round.', d.sells ? 'The firm sells at the contract rate and buys back at the spot rate.' : 'The firm buys at the contract rate and sells at the spot rate.', true),
        err(cash(near(same)), `Took the bank’s ${i}.`, `Cancelling is the opposite deal, so the ${o} counts.`),
        err(cash(near(late)), 'Took the forward rate.', 'On the due date no time is left, so the spot rate counts.'),
      ],
    };
  }, 200),
  check: (q) => cancelCheck(q, 'Spot, today'),
});

const beforeTheDay = computedTextTemplate({
  id: 'R19.cancelled-before-the-due-date',
  conceptId: 'c3',
  difficulty: 'medium',
  build: evenly((rng, gain: boolean) => {
    const d = drawDeal(rng, 0.8, 4);
    const [yearly, total, left] = [drift(rng, 30, 66), rng.int(4, 6), rng.int(1, 3)];
    const [rest, whole] = [ahead(d.spot, yearly, left), ahead(d.spot, yearly, total)];
    const x = d.n * cancelled(d.sells, d.contract, rest);
    const wrong = [d.spot, whole].map((r) => d.n * cancelled(d.sells, d.contract, r)) as [number, number];
    if (x > 0 !== gain || !apart([x, ...wrong], 2500)) return null;
    const o = other(d.sells);
    const gone = total - left;
    return {
      text: `${monthsText(gone).replace(/^./, (s) => s.toUpperCase())} ago, ${starts(d)}, for delivery ${monthsText(total)} later. So ${monthsText(left)} ${left === 1 ? 'is' : 'are'} still left. Today the order for ${the(goods(d))} is called off, and the firm cancels the contract. What is settled in rupees?`,
      tables: [rateTable(d.c, [['Spot, today', d.spot], [`${later(left)}, today`, rest], [`${later(total)}, today`, whole]])],
      conventions: [SAYS(d.c), AT_ONCE, RUPEE],
      hints: ['For which day must the opposite deal be made, so that nothing is left open?', `The firm had ${d.sells ? 'sold. So it buys' : 'bought. So it sells'} now.`],
      working: [
        { title: 'Opposite deal', text: `For ${monthsText(left)}, the bank ${d.sells ? 'sells' : 'buys'} at its ${o}: ${rs4(rest[o])}` },
        { title: `For each ${d.c.one}`, text: `${d.sells ? `${r4(d.contract)} − ${r4(rest.ask)}` : `${r4(rest.bid)} − ${r4(d.contract)}`} = ${s4(x / d.n)}` },
        { title: 'Whole sum', text: `${plain(d.n)} × ${r4(Math.abs(x / d.n))} = ${inr(Math.abs(near(x)))}: ${gain ? 'a gain for the firm' : 'a loss for the firm'}` },
      ],
      explanation: `The old contract and the new one fall due on the same day, and the ${d.c.many} cancel out. Only the difference in rupees is left.`,
      correct: cash(near(x)),
      errors: [
        err(cash(near(wrong[0])), 'Took the spot rate.', `The contract still runs for ${monthsText(left)}. The opposite deal must fall due on the same day.`, true),
        err(cash(near(wrong[1])), 'Took the rate for the whole life of the contract.', `${monthsText(gone).replace(/^./, (s) => s.toUpperCase())} of it ${gone === 1 ? 'is' : 'are'} over. Only the time that is left counts.`),
        err(cash(-near(x)), 'Turned the direction round.', d.sells ? 'The firm sells at the contract rate and buys back at the new one.' : 'The firm buys at the contract rate and sells at the new one.'),
      ],
    };
  }, 200),
  check: (q) => cancelCheck(q, `${later(monthsOf(q, /So (\w+) months? (?:is|are) still/))}, today`),
});

const inPart = fineTemplate({
  id: 'R19.contract-used-in-part',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  apart: (a) => a * 0.0022,
  build: patiently((rng) => {
    const d = drawDeal(rng, 1.5, 5);
    const share = rng.pick([60, 70, 75, 80]);
    const used = (d.n * share) / 100;
    const rest = d.n - used;
    const diff = cancelled(d.sells, d.contract, d.spot);
    const s = d.sells ? 1 : -1;
    const all = used * d.contract + s * rest * diff;
    const same = d.sells ? d.contract - d.spot.bid : d.spot.ask - d.contract;
    const gain = diff > 0;
    // Both parts are printed in whole rupees and have to add to the printed total.
    if (Math.abs(diff) < 0.4 || near(used * d.contract) + s * near(rest * diff) !== near(all) || near(Math.abs(rest * diff)) !== Math.abs(near(rest * diff))) return null;
    return {
      text: `${starts(d)}. Today is the due date. ${d.sells ? `The buyer pays only ${fc(d.c, used)} and has sent the rest of the goods back` : `The seller has delivered only a part, and the bill is ${fc(d.c, used)}`}. The firm uses the contract for this sum and cancels the rest. How many rupees does it ${d.sells ? 'have' : 'spend'} in all at the end of the day?`,
      tables: [rateTable(d.c, [['Spot, today', d.spot]])],
      conventions: [SAYS(d.c), RUPEE, NO_CHARGES],
      hints: ['Split the contract into two parts.', `The firm had ${d.sells ? 'sold' : 'bought'} the rest as well. What is the opposite deal?`],
      working: [
        { title: 'Part that is used', text: `${plain(used)} × ${r4(d.contract)} = ${inr(near(used * d.contract))}` },
        { title: 'Part that is cancelled', text: `${plain(rest)} × (${d.sells ? `${r4(d.contract)} − ${r4(d.spot.ask)}` : `${r4(d.spot.bid)} − ${r4(d.contract)}`}) = ${gain ? '' : '−'}${inr(near(Math.abs(rest * diff)))}: a ${gain ? 'gain' : 'loss'}` },
        { title: 'In all', text: `${inr(near(used * d.contract))} ${gain === d.sells ? '+' : '−'} ${inr(near(Math.abs(rest * diff)))} = ${inr(near(all))}` },
      ],
      explanation: `The contract binds the firm for the full ${fc(d.c, d.n)}. What it cannot ${d.sells ? 'deliver' : 'use'} is settled at the rate of the day, and this can go either way.`,
      answer: near(all),
      errors: keyed(rng, [
        err(near(used * d.contract), 'Left the rest of the contract out.', `The firm has ${d.sells ? 'sold' : 'bought'} ${fc(d.c, d.n)}. The rest has to be settled, too.`),
        err(near(used * d.contract - s * rest * diff), 'Turned the difference round.', `The cancellation brings a ${gain ? 'gain' : 'loss'} here.`),
        err(near(used * d.contract + s * rest * same), `Took the bank’s ${side(d.sells)} for the rest.`, 'Cancelling is the opposite deal.'),
        err(near(used * dealt(d.sells, d.spot)), 'Dealt at the spot rate.', 'The part that is used goes at the contract rate.'),
        err(near(used * d.contract + s * d.n * diff), 'Cancelled the whole contract.', `Only ${fc(d.c, rest)} is left over.`),
      ]),
    };
  }, 300),
  check(q) {
    const [sells, k, n] = [isSale(q), contractOf(q), sumOf(q)];
    const used = fcAfter(q, sells ? 'pays only' : 'the bill is');
    const s = rateIn(q, 'Spot, today');
    // As if the firm had dealt in the whole sum at the contract rate and had made the opposite deal for the rest.
    return near(n * k - (n - used) * (sells ? s.ask : s.bid));
  },
});

// ---------------------------------------------------------------- c4

const KEEPS = 'The bank charges a loss to the firm and does not pass a gain on. The cost of its swap is borne by the firm in any case.';
const late = fineTemplate({
  id: 'R19.overdue-contract-closed-by-the-bank',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  apart: (a) => Math.max(400, a * 0.0022),
  build: evenly((rng, gain: boolean) => {
    const deal = drawDeal(rng, 0.5, 2.5);
    const end = deal.spot;
    const by = roundTo((rng.pick([-1, 1]) * rng.int(8, 60) * 0.0125), 4);
    const then: Quote = { bid: roundTo(end.bid + by, 4), ask: roundTo(end.ask + by, 4) };
    const swap = rng.int(gain ? 12 : 6, 24) * 0.0025;
    // A gain is kept in the size of the swap, so that every slip leads to a sum that could be right.
    const small = rng.int(16, 80) * 0.0025;
    const d = gain ? { ...deal, contract: roundTo(deal.sells ? then.ask + small : then.bid - small, 4) } : deal;
    const [a, b] = [cancelled(d.sells, d.contract, d.spot), cancelled(d.sells, d.contract, then)];
    if (b > 0 !== gain || Math.abs(b) < 0.03) return null;
    const pays = overdue({ sells: d.sells, contract: d.contract, spot: then, swap });
    const same = d.sells ? d.contract - then.bid : then.ask - d.contract;
    return {
      text: `${starts(d)}. On the due date nobody at the firm remembered it, and the bank was given no order. Three working days later the bank closes the contract on its own. For these days it has made a swap that cost it ${rs4(swap)} per ${base(d.c)}. How much does the firm have to pay?`,
      tables: [rateTable(d.c, [['Spot, on the due date', d.spot], ['Spot, three working days later', then]])],
      conventions: [SAYS(d.c), KEEPS, `${RUPEE} Leave interest out.`],
      hints: ['At which rate, and of which day, is the contract closed?', 'What happens to a gain here?'],
      working: [
        { title: 'Contract closed', text: `At the ${other(d.sells)} of the later day: ${d.sells ? `${r4(d.contract)} − ${r4(then.ask)}` : `${r4(then.bid)} − ${r4(d.contract)}`} = ${s4(b)} for each ${d.c.one}, a ${gain ? 'gain, which the bank keeps back' : 'loss, which the firm bears'}` },
        { title: 'Swap', text: `${rs4(swap)} for each ${d.c.one}` },
        { title: 'To be paid', text: `${plain(d.n)} × ${gain ? r4(swap) : `(${r4(-b)} + ${r4(swap)})`} = ${inr(near(d.n * pays))}` },
      ],
      explanation: gain
        ? 'Only a customer who gives an order in time keeps a gain. Silence leaves nothing but the cost of the swap.'
        : 'The loss follows the rate of the day on which the bank acts, and not that of the due date. The cost of the swap comes on top.',
      answer: near(d.n * pays),
      errors: keyed(rng, [
        gain ? err(near(d.n * (b + swap)), 'Charged the gain to the firm.', 'It is a gain. The firm does not get it, but it does not pay it either.') : err(near(d.n * -b), 'Left the swap out.', 'The bank had to carry its own cover on for three days, at the cost of the firm.'),
        gain ? err(near(d.n * Math.abs(b - swap)), 'Set the gain against the swap.', 'The bank keeps a gain back when the firm has given no order.') : err(near(d.n * (-b - swap)), 'Took the cost of the swap off.', 'It is a cost, and it comes on top of the loss.'),
        err(near(d.n * (Math.abs(a) + swap)), 'Took the rate of the due date.', 'The contract is closed three working days later.'),
        err(near(d.n * (Math.abs(same) + swap)), `Took the bank’s ${side(d.sells)}.`, 'Closing the contract is the opposite deal.'),
        err(near(d.n * (Math.max(0, -b) + 3 * swap)), 'Charged the swap three times.', 'The cost given is that of the whole swap, for all days together.'),
        err(near(d.n * Math.abs(b)), gain ? 'Took the gain for the sum to be paid, and left the swap out.' : 'Left the swap out.', 'Only the swap is charged when the rate brings a gain.'),
      ]),
    };
  }, 300),
  check(q) {
    const sells = isSale(q);
    const then = rateIn(q, 'Spot, three working days later');
    const swap = grab(q, /cost it ₹ ([\d.]+\d) per/);
    const loss = sells ? then.ask - contractOf(q) : contractOf(q) - then.bid;
    return near(sumOf(q) * ((loss > 0 ? loss : 0) + swap));
  },
});

const silence = fineTemplate({
  id: 'R19.what-silence-has-cost',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  apart: (a) => Math.max(400, a * 0.0022),
  build: patiently((rng) => {
    const d = drawDeal(rng, 0.8, 3);
    const by = roundTo(rng.pick([-1, 1]) * rng.int(8, 40) * 0.0125, 4);
    const then: Quote = { bid: roundTo(d.spot.bid + by, 4), ask: roundTo(d.spot.ask + by, 4) };
    const swap = rng.int(6, 20) * 0.0025;
    const [a, b] = [cancelled(d.sells, d.contract, d.spot), cancelled(d.sells, d.contract, then)];
    const pays = overdue({ sells: d.sells, contract: d.contract, spot: then, swap });
    if (a < 0.15 || Math.abs(b) < 0.1) return null;
    const say = (x: number) => (x > 0 ? `a gain of ${rs4(x)}` : `a loss of ${rs4(-x)}`);
    return {
      text: `${starts(d)}. The deal behind it had fallen through, but the firm forgot to tell its bank. Three working days after the due date the bank closed the contract on its own, after a swap that cost it ${rs4(swap)} per ${base(d.c)}. By how much would the firm stand better if it had cancelled on the due date?`,
      tables: [rateTable(d.c, [['Spot, on the due date', d.spot], ['Spot, three working days later', then]])],
      conventions: [SAYS(d.c), 'With an order in time, the firm gets a gain and bears a loss. Without an order, it bears a loss and the cost of the swap, and gets no gain.', `${RUPEE} Leave interest out.`],
      hints: ['What would a cancellation on the due date have brought?', 'What does the firm have to pay as things are?'],
      working: [
        { title: 'On the due date', text: `${d.sells ? `${r4(d.contract)} − ${r4(d.spot.ask)}` : `${r4(d.spot.bid)} − ${r4(d.contract)}`} = ${s4(a)}: the firm would have got ${inr(near(d.n * a))}` },
        { title: 'Three days later', text: `${say(b)} for each ${d.c.one}${b > 0 ? ', which the bank keeps back' : ''}. With the swap, the firm pays ${inr(near(d.n * pays))}` },
        { title: 'Cost of silence', text: `${inr(near(d.n * a))} + ${inr(near(d.n * pays))} = ${inr(near(d.n * (a + pays)))}` },
      ],
      explanation: 'A customer has to say on or before the due date what shall happen with the contract. A note in the diary is the cheapest cover there is.',
      answer: near(d.n * (a + pays)),
      errors: keyed(rng, [
        err(near(d.n * a), 'Counted the lost gain only.', 'The firm also pays what the bank charges after three days.'),
        err(near(d.n * pays), 'Counted the charge only.', 'The gain of the due date is lost as well.'),
        err(near(d.n * Math.abs(a - pays)), 'Took the charge off the lost gain.', 'One is a gain that did not come, the other one a cost. Both make the firm poorer.'),
        err(near(d.n * (Math.abs(a - b) + swap)), 'Compared the two rates only.', b > 0 ? 'The gain of the later day is not paid out.' : 'Work with what the firm gets or pays each time.'),
        err(near(d.n * (a + swap)), 'Left the loss of the later day out.', 'The bank charges it to the firm.'),
        err(near(d.n * (a + pays + 2 * swap)), 'Charged the swap three times.', 'The cost given is that of the whole swap, for all days together.'),
        err(near(d.n * (a + pays + d.spot.ask - d.spot.bid)), `Took the bank’s ${side(d.sells)} for the due date.`, `To cancel, the firm would have ${d.sells ? 'bought back at the ask' : 'sold again at the bid'}.`),
        err(near(d.n * (a + Math.abs(b) + swap)), 'Charged the later gain to the firm.', 'The bank keeps the gain back, but it does not add it to the bill.'),
      ], 3),
    };
  }, 300),
  check(q) {
    const [sells, k, n] = [isSale(q), contractOf(q), sumOf(q)];
    const [x, y] = [rateIn(q, 'Spot, on the due date'), rateIn(q, 'Spot, three working days later')];
    const swap = grab(q, /cost it ₹ ([\d.]+\d) per/);
    const result = (r: Quote) => (sells ? k - r.ask : r.bid - k);
    return near(n * (result(x) - (Math.min(result(y), 0) - swap)));
  },
});

const lateMoney = fineTemplate({
  id: 'R19.money-after-the-contract-was-closed',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  apart: (a) => a * 0.0022,
  build: evenly((rng, gain: boolean) => {
    const d = drawDeal(rng, 0.6, 3);
    const by = roundTo(rng.pick([-1, 1]) * rng.int(16, 80) * 0.0125, 4);
    const then: Quote = { bid: roundTo(d.spot.bid + by, 4), ask: roundTo(d.spot.ask + by, 4) };
    const swap = rng.int(12, 30) * 0.0025;
    const b = cancelled(d.sells, d.contract, d.spot);
    if (b > 0 !== gain || Math.abs(b) < 0.004 * d.contract) return null;
    const pays = near(d.n * overdue({ sells: d.sells, contract: d.contract, spot: d.spot, swap }));
    const s = d.sells ? 1 : -1;
    const [own, wrongSide] = [then[side(d.sells)], then[other(d.sells)]];
    const deal = near(d.n * own);
    const answer = deal - s * pays;
    return {
      text: `${starts(d)}. The due date passed, and the bank was given no order. Three working days later the bank closed the contract on its own, after a swap that cost it ${rs4(swap)} per ${base(d.c)}. One week after that, ${d.sells ? `the buyer of ${the(goods(d))} pays at last, and the firm sells the ${d.c.many} to the bank` : `the seller sends ${the(goods(d))} at last, and the firm buys the ${d.c.many} for the whole bill from the bank`}. How many rupees does the firm ${d.sells ? 'keep' : 'spend'} in all?`,
      tables: [rateTable(d.c, [['Spot, when the bank closed the contract', d.spot], ['Spot, one week later', then]])],
      conventions: [SAYS(d.c), KEEPS, `${RUPEE} Leave interest out.`],
      hints: ['Does the old contract still hold when the money moves?', 'What did the firm have to pay when the contract was closed?'],
      working: [
        { title: 'Contract closed', text: `${d.sells ? `${r4(d.contract)} − ${r4(d.spot.ask)}` : `${r4(d.spot.bid)} − ${r4(d.contract)}`} = ${s4(b)} for each ${d.c.one}, a ${gain ? 'gain, which the bank keeps back' : 'loss, which the firm bears'}` },
        { title: 'Paid by the firm', text: `${plain(d.n)} × ${gain ? r4(swap) : `(${r4(-b)} + ${r4(swap)})`} = ${inr(pays)}` },
        { title: `${d.sells ? 'Sale' : 'Purchase'} one week later`, text: `At the spot ${side(d.sells)}: ${plain(d.n)} × ${r4(own)} = ${inr(deal)}` },
        { title: 'In all', text: `${inr(deal)} ${d.sells ? '−' : '+'} ${inr(pays)} = ${inr(answer)}` },
      ],
      explanation: `Once the bank has closed the contract, the old rate is gone. The firm deals at the rate of the day like anybody else, and it has paid for its silence on top.`,
      answer,
      errors: keyed(rng, [
        err(near(d.n * d.contract) - s * pays, 'Dealt at the old contract rate.', 'The contract was closed a week before. It cannot be used any more.'),
        gain ? err(deal + s * near(d.n * (b - swap)), 'Counted the gain of the old contract.', 'Without an order in time, the bank keeps a gain back.') : err(deal, 'Left out what the closing has cost.', `The bank has charged ${inr(pays)}.`),
        gain ? err(deal - s * near(d.n * (b + swap)), 'Charged the gain to the firm.', 'The bank keeps the gain back, but it does not add it to the bill.') : err(deal + s * pays, 'Turned the charge round.', 'The firm pays it. It makes the result worse.'),
        err(near(d.n * wrongSide) - s * pays, `Took the bank’s ${other(d.sells)}.`, `The firm ${d.sells ? 'sells' : 'buys'}, so the ${side(d.sells)} counts.`),
        err(near(d.n * d.contract), 'Took the contract as if it had been fulfilled.', 'The bank has closed it for want of an order.'),
      ]),
    };
  }, 300),
  check(q) {
    const [sells, k, n] = [isSale(q), contractOf(q), sumOf(q)];
    const [x, y] = [rateIn(q, 'Spot, when the bank closed the contract'), rateIn(q, 'Spot, one week later')];
    const swap = grab(q, /cost it ₹ ([\d.]+\d) per/);
    // For each unit: the new deal, made worse by the swap and by a loss on the old contract.
    return near(sells ? n * (y.bid - swap - Math.max(0, x.ask - k)) : n * (y.ask + swap + Math.max(0, k - x.bid)));
  },
});

// ---------------------------------------------------------------- c5

const ROLL = 'The bank cancels the old contract at the spot rate of today and makes a new one at the forward rate of today. This is the rollover on the due date that the rules allow (as at December 2026).';
/** The Reserve Bank lets a gain wait only if the deal behind the contract is no more than expected. */
const AGREED = 'The deal behind the contract is agreed, so a gain as well as a loss is settled today.';
/** Today is the due date of a contract that shall be extended by `m` months. */
function drawExtension(rng: Rng) {
  const d = drawDeal(rng, 1, 4);
  const [m, yearly] = [rng.int(1, 3), drift(rng, 30, 72)];
  const next = ahead(d.spot, yearly, m);
  return { d, m, yearly, next, x: extended({ sells: d.sells, contract: d.contract, spot: d.spot, next }) };
}
const delay = (d: Deal, m: number): string => `Today is the due date, but ${d.sells ? `the buyer of ${the(goods(d))} will pay ${monthsText(m)} later` : `${the(goods(d))} will come ${monthsText(m)} later, and so will the bill`}. The firm asks for an extension by ${monthsText(m)}.`;

const newRate = fineTemplate({
  id: 'R19.new-rate-after-an-extension',
  conceptId: 'c5',
  difficulty: 'easy',
  format: (p) => RATE4(/per (US \$|A \$|S \$|€|£|CHF)/.exec(p.tables?.[0]?.head[0] ?? '')?.[1] ?? ''),
  apart: (a) => a * 0.0022,
  build: patiently((rng) => {
    const { d, m, yearly, next } = drawExtension(rng);
    const more = ahead(d.spot, yearly, m + 2);
    const [i, o] = [side(d.sells), other(d.sells)];
    return {
      text: `${starts(d)}. ${delay(d, m)} At which rate will the ${d.c.many} change hands in ${monthsText(m)}?`,
      tables: [rateTable(d.c, [['Spot, today', d.spot], [`${later(m)}, today`, next], [`${later(m + 2)}, today`, more]])],
      conventions: [SAYS(d.c), ROLL],
      hints: ['An extension is two deals. Which one of them sets the new rate?'],
      working: [{ title: 'New contract', text: `The firm ${d.sells ? 'sells' : 'buys'} for ${monthsText(m)}, at the ${i} of the bank: ${rs4(next[i])}` }],
      explanation: `The old rate ends with the old contract. The difference between it and the spot rate of today is settled in cash today.`,
      answer: next[i],
      errors: keyed(rng, [
        err(d.contract, 'Kept the old rate.', 'The old contract is closed. The new one is made at the rates of today.'),
        err(d.spot[i], 'Took the spot rate.', 'It serves to close the old contract. The new one is a forward deal.'),
        err(next[o], `Took the ${o}.`, `In the new contract the firm ${d.sells ? 'sells' : 'buys'} again.`),
        err(more[i], 'Took the wrong month.', `The contract is extended by ${monthsText(m)}.`),
      ]),
    };
  }, 300),
  check(q) {
    const r = rateIn(q, `${later(monthsOf(q, /extension by (\w+) months?/))}, today`);
    return isSale(q) ? r.bid : r.ask;
  },
});

const paidToday = computedTextTemplate({
  id: 'R19.cash-on-the-day-of-an-extension',
  conceptId: 'c5',
  difficulty: 'medium',
  build: evenly((rng, gain: boolean) => {
    const { d, m, next, x } = drawExtension(rng);
    const right = d.n * x.difference;
    const s = d.sells ? 1 : -1;
    const [toNew, wrongSide] = [d.n * s * (d.contract - x.rate), d.n * s * (d.contract - d.spot[side(d.sells)])];
    if (right > 0 !== gain || !apart([right, toNew, wrongSide], 2500)) return null;
    const o = other(d.sells);
    return {
      text: `${starts(d)}. ${delay(d, m)} What is settled in rupees today?`,
      tables: [rateTable(d.c, [['Spot, today', d.spot], [`${later(m)}, today`, next]])],
      conventions: [SAYS(d.c), ROLL, `${AGREED} ${RUPEE} ${NO_CHARGES}`],
      hints: ['Which of the two deals leads to cash today?', `The firm had ${d.sells ? 'sold' : 'bought'}. On which side does it close?`],
      working: [
        { title: 'Old contract closed', text: `At the spot ${o} of ${rs4(d.spot[o])}` },
        { title: `For each ${d.c.one}`, text: `${d.sells ? `${r4(d.contract)} − ${r4(d.spot.ask)}` : `${r4(d.spot.bid)} − ${r4(d.contract)}`} = ${s4(x.difference)}` },
        { title: 'Today', text: `${plain(d.n)} × ${r4(Math.abs(x.difference))} = ${inr(Math.abs(near(right)))}, ${gain ? 'paid to the firm' : 'paid by the firm'}` },
        { title: `In ${monthsText(m)}`, text: `The ${d.c.many} change hands at the new rate of ${rs4(x.rate)}` },
      ],
      explanation: gain
        ? 'Cash comes in today, and in return the new rate is worse than the old one.'
        : 'The firm needs cash today, though its deal has only been put off. Later it deals at a better rate than the old one.',
      correct: cash(near(right)),
      errors: [
        err(cash(near(toNew)), 'Compared the old rate with the new forward rate.', 'The old contract is closed at the spot rate of today. The new rate counts only when the new contract falls due.', true),
        err(cash(-near(right)), 'Turned the direction round.', d.sells ? 'The firm had sold at the contract rate and buys back at the spot rate.' : 'The firm had bought at the contract rate and sells at the spot rate.'),
        err(cash(near(wrongSide)), `Took the ${side(d.sells)} of the bank.`, 'Closing the old contract is the opposite deal.'),
      ],
    };
  }, 300),
  check: (q) => cancelCheck(q, 'Spot, today'),
});

const bothDays = fineTemplate({
  id: 'R19.rupees-of-both-days-after-an-extension',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  apart: (a) => a * 0.0022,
  build: patiently((rng) => {
    const { d, m, next, x } = drawExtension(rng);
    const s = d.sells ? 1 : -1;
    const gain = x.difference > 0;
    const o = other(d.sells);
    const wrongSide = s * (d.contract - d.spot[side(d.sells)]);
    return {
      text: `${starts(d)}. ${delay(d, m)} How many rupees does the firm ${d.sells ? 'get' : 'pay'} in all, if you add up the cash of today and the cash of the new due date?`,
      tables: [rateTable(d.c, [['Spot, today', d.spot], [`${later(m)}, today`, next]])],
      conventions: [SAYS(d.c), ROLL, `${AGREED} Leave interest between the two dates out. ${NO_CHARGES} ${RUPEE}`],
      hints: ['What is settled today, and in which direction?', `At which rate does the firm ${d.sells ? 'sell' : 'buy'} on the new date?`],
      working: [
        { title: 'Today', text: `${d.sells ? `${r4(d.contract)} − ${r4(d.spot.ask)}` : `${r4(d.spot.bid)} − ${r4(d.contract)}`} = ${s4(x.difference)}: a ${gain ? 'gain' : 'loss'} of ${inr(near(Math.abs(d.n * x.difference)))}` },
        { title: 'New due date', text: `${plain(d.n)} × ${r4(x.rate)} = ${inr(near(d.n * x.rate))}` },
        { title: 'Both', text: `${inr(near(d.n * x.rate))} ${gain === d.sells ? '+' : '−'} ${inr(near(Math.abs(d.n * x.difference)))} = ${inr(near(d.n * x.all))}` },
      ],
      explanation: `For each ${d.c.one} this comes to ${rs4(x.all)}, close to the old rate of ${rs4(d.contract)}. The change comes from the forward ${next.bid > d.spot.bid ? 'premium' : 'discount'} for ${monthsText(m)} and from the spread between bid and ask. So the extension keeps the old cover, at the price of the longer time. The ${o} of the spot rate and the ${side(d.sells)} of the forward rate are used.`,
      answer: near(d.n * x.all),
      errors: keyed(rng, [
        err(near(d.n * x.rate), 'Left the cash of today out.', 'The old contract has to be settled before a new one is made.'),
        err(near(d.n * (x.rate - s * x.difference)), 'Turned the cash of today round.', `Today the firm has a ${gain ? 'gain' : 'loss'}.`),
        err(near(d.n * d.contract), 'Kept the old rate.', 'The new contract is made at the rates of today.'),
        err(near(d.n * (d.contract + s * x.difference)), 'Kept the old rate and added the settlement.', 'The new contract is made at the forward rate of today.'),
        err(near(d.n * (x.rate + s * wrongSide)), 'Closed the old contract on the wrong side.', `The opposite deal goes at the ${o}.`),
      ], 3),
    };
  }, 300),
  check(q) {
    const [sells, n, k] = [isSale(q), sumOf(q), contractOf(q)];
    const [s, f] = [rateIn(q, 'Spot, today'), rateIn(q, `${later(monthsOf(q, /extension by (\w+) months?/))}, today`)];
    return near(sells ? n * (k + f.bid - s.ask) : n * (k + f.ask - s.bid));
  },
});

export const closeTemplates: Template[] = [period, fulfilled, stepRate, onTheDay, beforeTheDay, inPart, late, silence, lateMoney, newRate, paidToday, bothDays].map((t) => twoMarks(t as Template));
