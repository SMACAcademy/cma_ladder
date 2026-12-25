/**
 * A61 figure templates: differences on debts, stock at realisable value, the option for long-term items,
 * forward contracts to cover a debt and to trade, and translation of a foreign operation.
 * Each `check` works the figure again from the printed question.
 */
import type { McqQuestion } from '@/content/types';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, rupees as r } from '../C/costing.shared';
import { YEAR_END, pickCompany, rate, signedErrors, twoMarks, whole } from './A60.shared';

const usd = (n: number) => `US$ ${count(n)}`;
const dollars = (q: McqQuestion, nth = 0) => Number([...q.prompt.text.matchAll(/US\$ ([\d,]+)/g)][nth]?.[1]?.replace(/,/g, ''));
/** A rate in rupees for a dollar, and later ones that differ from it. */
const base = (rng: Rng) => rng.step(84, 94, 0.5);
const move = (rng: Rng, up = 0.5) => rng.step(0.5, 4, 0.5) * (rng.next() < up ? 1 : -1);
const gainLoss = (n: number) => `A ${n > 0 ? 'gain' : 'loss'} of ${r(Math.abs(n))}`;
const FLIP = { mistake: 'Took a gain for a loss, or a loss for a gain.', why: 'More rupees to pay is a loss, and more rupees to receive is a gain.' };

// ---------------------------------------------------------------- c2: debts

const yearEnd = computedTextTemplate({
  id: 'A61.difference-at-the-year-end',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const owed = rng.bool();
    const x = rng.step(20_000, 90_000, 2000);
    const first = base(rng);
    const up = move(rng);
    const last = first + up;
    const later = last + move(rng);
    const sign = owed ? -1 : 1;
    const answer = sign * up * x;
    const errors = signedErrors(rng, answer, [
      err(sign * (later - first) * x, 'Used the rate on the day of settlement.', 'Only what happened up to 31 March belongs to this year.', true),
      err(sign * (later - last) * x, 'Took the change after the year-end.', 'That change belongs to the next year.'),
      err(answer / 2, 'Spread the difference over two years.', 'The change up to the year-end belongs to this year in full.'),
      err(answer * 2, 'Counted the change twice.', 'It is recorded once, on the debt.'),
    ], gainLoss, FLIP);
    if (errors === null || later === first) return null;
    return {
      text: `${pickCompany(rng)} ${owed ? 'bought goods for' : 'sold goods for'} ${usd(x)} on 20 January 2027 on credit, when the rate was ${rate(first)} to the dollar. The rate was ${rate(last)} on 31 March 2027, and ${rate(later)} on 5 May 2027, when the ${owed ? 'supplier was paid' : 'customer paid'}. What exchange difference goes to the statement of profit and loss for 2026-27?`,
      conventions: [YEAR_END],
      hints: ['The debt is a monetary item. Restate it at the closing rate.'],
      working: [
        { title: 'First recorded', text: `${usd(x)} × ${rate(first)} = ${r(x * first)}` },
        { title: 'At the year-end', text: `${usd(x)} × ${rate(last)} = ${r(x * last)}` },
        { title: 'Difference', text: `${r(x * Math.max(first, last))} - ${r(x * Math.min(first, last))} = ${r(Math.abs(answer))}` },
      ],
      explanation: `${gainLoss(answer)}: the ${owed ? 'liability' : 'debt'} has ${up > 0 ? 'grown' : 'shrunk'} in rupees. The change from 31 March to 5 May belongs to 2027-28.`,
      correct: gainLoss(answer),
      errors,
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN] = amounts(q);
    return gainLoss((/bought goods/.test(q.prompt.text) ? a - b : b - a) * dollars(q));
  },
});

const nextYear = figureTemplate({
  id: 'A61.rupees-paid-and-loss-in-the-second-year',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const x = rng.step(20_000, 90_000, 2000);
    const first = base(rng);
    const last = first + rng.step(0.5, 3, 0.5);
    const paid = last + rng.step(0.5, 3, 0.5);
    if (paid - last === last - first) return null;
    const answer = (paid - last) * x;
    return {
      text: `${pickCompany(rng)} owed ${usd(x)} to a supplier abroad. The rate for a dollar was ${rate(first)} on the day of purchase in February 2026, ${rate(last)} on 31 March 2026 and ${rate(paid)} on 10 June 2026, when the supplier was paid. What exchange loss is charged in 2026-27?`,
      conventions: [YEAR_END],
      hints: ['At what amount did the debt stand on the first day of this year?'],
      working: [
        { title: 'Debt on 31 March 2026', text: `${usd(x)} × ${rate(last)} = ${r(x * last)}` },
        { title: 'Paid', text: `${usd(x)} × ${rate(paid)} = ${r(x * paid)}` },
        { title: 'Loss of 2026-27', text: `${r(x * paid)} - ${r(x * last)} = ${r(answer)}` },
      ],
      explanation: `The loss up to 31 March 2026, ${r((last - first) * x)}, was charged in the earlier year.`,
      answer,
      errors: [
        err((paid - first) * x, 'Took the whole change since the purchase.', 'A part of it was charged in the earlier year.', true),
        err((last - first) * x, 'Took the loss of the earlier year.', 'It is the change up to 31 March 2026.'),
        err(((paid - first) * x) / 2, 'Divided the whole loss equally between the years.', 'Each year takes the change that took place in it.'),
        err((paid + last - 2 * first) * x, 'Added the loss of the earlier year twice.', 'Only the change from 31 March 2026 is wanted.'),
      ],
    };
  },
  check: (q) => {
    const [, b = NaN, c = NaN] = amounts(q);
    return (c - b) * dollars(q);
  },
});

const partPaid = figureTemplate({
  id: 'A61.loss-with-a-part-repaid',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([4, 5]);
    const part = rng.step(10_000, 20_000, 1000);
    const x = n * part;
    const first = base(rng);
    const mid = first + rng.step(0.5, 3, 0.5);
    const last = mid + rng.step(0.5, 3, 0.5);
    const answer = part * (mid - first) + (x - part) * (last - first);
    return {
      text: `${pickCompany(rng)} took a loan of ${usd(x)} on 1 April 2026, when the rate for a dollar was ${rate(first)}. It repaid ${usd(part)} on 30 September 2026, when the rate was ${rate(mid)}. The rate on 31 March 2027 was ${rate(last)}. What is the total exchange loss on the loan for 2026-27?`,
      conventions: ['The company has not taken the option for long-term items. Interest is paid separately and is not asked for.'],
      hints: ['Work the part repaid and the part still owed separately.'],
      working: [
        { title: 'Part repaid', text: `${usd(part)} × (${rate(mid)} - ${rate(first)}) = ${r(part * (mid - first))}` },
        { title: 'Part still owed', text: `${usd(x - part)} × (${rate(last)} - ${rate(first)}) = ${r((x - part) * (last - first))}` },
        { title: 'Total', text: `${r(part * (mid - first))} + ${r((x - part) * (last - first))} = ${r(answer)}` },
      ],
      explanation: 'A difference arises on settlement at the rate of that day, and on the balance at the closing rate.',
      answer,
      errors: [
        err((x - part) * (last - first), 'Left out the loss on the part repaid.', 'More rupees were paid for it than were received.', true),
        err(x * (last - first), 'Took the whole loan to the closing rate.', 'The part repaid was settled at the rate of 30 September.'),
        err(x * (mid - first) + (x - part) * (last - first), 'Took the loss of the first half-year on the whole loan, and again on the balance.', 'The balance is measured once, from first rate to closing rate.'),
        err(part * (mid - first) + (x - part) * (last - mid), 'Measured the balance only from 30 September.', 'No entry was made on the balance on that day.'),
        err(x * (mid - first), 'Used the rate of repayment for the whole loan.', 'The balance is shown at the closing rate.'),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN, c = NaN] = amounts(q);
    return dollars(q, 1) * (b - a) + (dollars(q) - dollars(q, 1)) * (c - a);
  },
});

// ---------------------------------------------------------------- c1: stock at realisable value

const stock = figureTemplate({
  id: 'A61.imported-stock-at-the-year-end',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const units = rng.step(100, 600, 50);
    const cost = rng.step(60, 120, 4);
    const nrv = cost - rng.step(4, 16, 4) * (rng.bool() ? 1 : 0.5);
    const first = base(rng);
    const last = first + rng.step(1, 5, 0.5) * (rng.next() < 0.75 ? 1 : -1);
    const [atCost, atValue] = [units * cost * first, units * nrv * last];
    const answer = Math.min(atCost, atValue);
    if (!whole(atCost, atValue) || atCost === atValue) return null;
    return {
      text: `${pickCompany(rng)} holds ${units} imported instruments that cost US$ ${cost} each, bought when the rate for a dollar was ${rate(first)}. On 31 March 2027 the rate is ${rate(last)}, and each can be sold abroad for US$ ${nrv} after all costs of sale. At what amount is the stock shown?`,
      hints: ['Bring cost and net realisable value to rupees, each at its own rate.', 'Then compare the two in rupees.'],
      working: [
        { title: 'Cost', text: `${units} × US$ ${cost} × ${rate(first)} = ${r(atCost)}` },
        { title: 'Net realisable value', text: `${units} × US$ ${nrv} × ${rate(last)} = ${r(atValue)}` },
        { title: 'Lower of the two', text: r(answer) },
      ],
      explanation: 'Cost keeps the rate of the purchase date. Net realisable value takes the rate of the date on which it is found. The lower is chosen in rupees, under AS 2.',
      answer,
      errors: [
        err(units * cost * last, 'Took cost at the closing rate.', 'Stock is not a monetary item, so its cost keeps the first rate.', true),
        err(Math.max(atCost, atValue), 'Took the higher of the two amounts.', 'Stock is shown at the lower of cost and net realisable value.'),
        err(units * nrv * first, 'Took net realisable value at the rate of purchase.', 'It was found on 31 March, so that day’s rate goes with it.'),
        err((atCost + atValue) / 2, 'Took an average of the two amounts.', 'The lower of the two is used.'),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN] = amounts(q);
    const units = grab(q, /holds ([\d,]+) imported/);
    return Math.min(units * a * grab(q, /cost US\$ ([\d.]+)/), units * b * grab(q, /for US\$ ([\d.]+)/));
  },
});

// ---------------------------------------------------------------- c3: long-term items under the option

const addedToCost = figureTemplate({
  id: 'A61.depreciation-with-the-option',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([5, 8, 10]);
    const x = life * rng.step(5000, 12_000, 1000);
    const first = base(rng);
    const up = move(rng, 0.6);
    const last = first + up;
    const own = life * rng.step(20_000, 60_000, 5000);
    const answer = (x * last + own) / life;
    if (!whole(answer)) return null;
    return {
      text: `On 1 April 2026 ${pickCompany(rng)} bought a machine with a five-year loan of ${usd(x)} and ${r(own)} of its own money. The rate for a dollar was ${rate(first)} on that day and ${rate(last)} on 31 March 2027. No part of the loan has been repaid. The machine has a life of ${life} years. The company has taken the option of AS 11 for long-term items. What is the depreciation for 2026-27?`,
      conventions: ['Straight-line method, no residual value. The exchange difference of the year is adjusted in the cost before depreciation for that year is worked.'],
      hints: ['Under the option the difference on this loan goes to the machine.'],
      working: [
        { title: 'First cost', text: `${usd(x)} × ${rate(first)} + ${r(own)} = ${r(x * first + own)}` },
        { title: 'Exchange difference', text: `${usd(x)} × ${rate(Math.abs(up))} = ${r(x * Math.abs(up))}, a ${up > 0 ? 'loss, added' : 'gain, deducted'}` },
        { title: 'Depreciation', text: `${r(x * last + own)} ÷ ${life} = ${r(answer)}` },
      ],
      explanation: `The loan is long-term and was used for a depreciable asset, so the difference is ${up > 0 ? 'added to' : 'deducted from'} its cost and spread over its life.`,
      answer,
      errors: [
        err((x * first + own) / life, 'Left the difference out of the cost of the machine.', 'That would be right only without the option.', true),
        err((x * (first - up) + own) / life, 'Moved the cost the wrong way.', 'A loss adds to cost, and a gain reduces it.'),
        err((x * first + own) / life + x * up, 'Took the whole difference to this year along with depreciation.', 'Under the option it is spread through depreciation.'),
        err((x * last) / life, 'Left out the company’s own money.', 'The whole cost of the machine is depreciated.'),
        err((x * first + own) / life + (x * up) / 5, 'Spread the difference over the term of the loan.', 'For a loan that bought a depreciable asset, the life of the asset counts.'),
      ],
    };
  },
  check: (q) => {
    const [own = NaN, , last = NaN] = amounts(q);
    return (dollars(q) * last + own) / grab(q, /life of (\d+) years/);
  },
});

const fcmitda = figureTemplate({
  id: 'A61.balance-of-the-translation-difference-account',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([3, 4, 5]);
    const x = n * (n - 1) * rng.step(1000, 5000, 500);
    const first = base(rng);
    const [a, b] = [rng.step(0.5, 3, 0.5), rng.step(0.5, 3, 0.5)];
    const [d1, d2] = [x * a, x * b];
    const w1 = d1 / n;
    const w2 = (d1 - w1 + d2) / (n - 1);
    const answer = d1 - w1 + d2 - w2;
    if (!whole(w1, w2) || x > 95_000 || x < 15_000) return null;
    return {
      text: `${pickCompany(rng)} borrowed ${usd(x)} on 1 April 2025 for working capital, repayable in one sum after ${n} years. The rate for a dollar was ${rate(first)} on that day, ${rate(first + a)} on 31 March 2026 and ${rate(first + a + b)} on 31 March 2027. The company has taken the option of AS 11 for long-term items. What balance stands in the Foreign Currency Monetary Item Translation Difference Account on 31 March 2027?`,
      conventions: ['The balance, with the difference of the year, is written off equally over the years of the loan still to run, counting the year just ended.'],
      hints: ['Work year by year: add the difference, then write off the share of the year.'],
      working: [
        { title: '2025-26', text: `${r(d1)} - ${r(d1)} ÷ ${n} = ${r(d1 - w1)}` },
        { title: '2026-27, before writing off', text: `${r(d1 - w1)} + ${r(d2)} = ${r(d1 - w1 + d2)}` },
        { title: 'Written off in 2026-27', text: `${r(d1 - w1 + d2)} ÷ ${n - 1} = ${r(w2)}` },
        { title: 'Balance', text: `${r(d1 - w1 + d2)} - ${r(w2)} = ${r(answer)}` },
      ],
      explanation: 'The loan was not for a depreciable asset, so its differences are collected in this account and written off over the balance period of the loan.',
      answer,
      errors: [
        err(d1 + d2, 'Wrote nothing off.', 'The account is amortised over the balance period of the loan.', true),
        err(((d1 + d2) * (n - 1)) / n, 'Wrote off one year only.', 'Two years have gone by.'),
        err(d2 - d2 / (n - 1), 'Left out what was carried from the first year.', 'The first difference is written off over the whole term.'),
        err(d1 - w1, 'Stopped at the end of the first year.', 'The change in rate of 2026-27 has to be added.'),
        err(d1 - w1 + d2, 'Left out the writing off for 2026-27.', 'A share is written off in the second year also.'),
        err(w2, 'Gave the amount written off in 2026-27.', 'The question asks for what is left.'),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN, c = NaN] = amounts(q);
    const [x, n] = [dollars(q), grab(q, /after (\d+) years/)];
    let left = x * (b - a) * (1 - 1 / n);
    left = (left + x * (c - b)) * (1 - 1 / (n - 1));
    return left;
  },
});

// ---------------------------------------------------------------- c4: a contract that covers a debt

const premium = figureTemplate({
  id: 'A61.premium-on-a-forward-contract',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const x = rng.step(20_000, 90_000, 2000);
    const spot = base(rng);
    const p = rng.step(0.5, 3, 0.5);
    const later = spot + p + rng.step(0.5, 3, 0.5) * (rng.bool() ? 1 : -0.5);
    const answer = x * p;
    if (later === spot || !Number.isInteger(later * 2) || later - spot === 2 * p) return null;
    return {
      text: `${pickCompany(rng)} owes ${usd(x)} to a supplier and buys the dollars forward to be safe. On the day of the contract the exchange rate is ${rate(spot)} and the forward rate is ${rate(spot + p)}. On the day of payment the exchange rate turns out to be ${rate(later)}. What is the total premium on the contract?`,
      hints: ['Both rates that you need are known on the day of the contract.'],
      working: [
        { title: 'Premium for a dollar', text: `${rate(spot + p)} - ${rate(spot)} = ${rate(p)}` },
        { title: 'Total', text: `${usd(x)} × ${rate(p)} = ${r(answer)}` },
      ],
      explanation: 'The premium is the forward rate less the exchange rate at inception. It is spread over the life of the contract.',
      answer,
      errors: [
        err(x * Math.abs(later - spot), 'Used the rate on the day of payment.', 'That gives the exchange difference on the debt, not the premium.', true),
        err(x * Math.abs(later - spot - p), 'Compared the forward rate with the rate on the day of payment.', 'This shows whether the contract paid off. It is not the premium.'),
        err(x * (Math.abs(later - spot) + p), 'Added the premium and the exchange difference.', 'AS 11 keeps the two apart.'),
        err(answer / 2, 'Took half the premium.', 'The question asks for the total.'),
      ],
    };
  },
  check: (q) => {
    const [spot = NaN, fwd = NaN] = amounts(q);
    return (fwd - spot) * dollars(q);
  },
});

const DAYS = [{ on: '1 January 2027', now: 3 }, { on: '1 February 2027', now: 2 }, { on: '1 March 2027', now: 1 }] as const;

const premiumShare = figureTemplate({
  id: 'A61.premium-charged-in-the-year',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { on, now } = rng.pick(DAYS);
    const months = rng.pick([4, 5, 6]);
    const x = months * rng.step(4000, 15_000, 500);
    const spot = base(rng);
    const p = rng.step(0.6, 3.6, 0.2);
    const [a, b] = [now, months - now];
    const answer = (x * p * a) / months;
    if (a === b || !whole(answer, (x * p) / months) || x > 95_000) return null;
    return {
      text: `On ${on} ${pickCompany(rng)} made a forward contract to buy ${usd(x)} after ${months} months, to cover a sum it owed. The exchange rate on that day was ${rate(spot)} and the forward rate ${rate(Math.round((spot + p) * 100) / 100)}. How much of the premium is charged in the year ended 31 March 2027?`,
      conventions: ['The premium is spread by months. The contract is not for trading.'],
      hints: ['How many months of the contract fall in this year?'],
      working: [
        { title: 'Total premium', text: `${usd(x)} × ${rate(Math.round(p * 100) / 100)} = ${r(x * p)}` },
        { title: 'Share of the year', text: `${r(x * p)} × ${a}/${months} = ${r(answer)}` },
      ],
      explanation: `The premium is an expense of the ${months} months that the contract covers. The other ${b === 1 ? 'month falls' : `${b} months fall`} in 2027-28.`,
      answer,
      errors: [
        err(x * p, 'Charged the whole premium at once.', 'It is spread over the life of the contract.', true),
        err((x * p * b) / months, 'Took the share of the next year.', `Only ${a} month${a === 1 ? '' : 's'} of the contract fall${a === 1 ? 's' : ''} in this year.`),
        err((x * p) / 2, 'Halved the premium between the two years.', 'It is spread by time.'),
        err((x * p) / 12 * a, 'Spread the premium over twelve months.', `The contract lasts ${months} months.`),
        err((x * p) / months / 2, 'Counted half a month only.', 'Count the whole months from the contract to 31 March.'),
      ],
    };
  },
  check: (q) => {
    const [spot = NaN, fwd = NaN] = amounts(q);
    const start = /On 1 (\w+) 2027/.exec(q.prompt.text)?.[1];
    return ((fwd - spot) * dollars(q) * ({ January: 3, February: 2, March: 1 }[start as string] ?? NaN)) / grab(q, /after (\d+) months/);
  },
});

const contractResult = computedTextTemplate({
  id: 'A61.effect-of-a-hedging-contract',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const { on, now } = rng.pick(DAYS);
    const months = rng.pick([4, 5, 6]);
    const x = months * rng.step(4000, 15_000, 500);
    const spot = base(rng);
    const p = rng.step(0.6, 3, 0.2);
    const fwd = Math.round((spot + p) * 100) / 100;
    const up = move(rng, 0.7);
    const last = spot + up;
    const share = (x * p * now) / months;
    const answer = x * up - share;
    if (!whole(share) || x > 95_000 || Math.abs(answer) < 2000) return null;
    const errors = signedErrors(rng, answer, [
      err(x * up - x * p, 'Charged the whole premium at once.', 'The premium is spread over the life of the contract.', true),
      err(x * up, 'Left out the premium.', 'A share of the premium is charged for the months gone by.'),
      err(x * up + share, 'Added the premium as income.', 'A buyer who pays more than today’s rate bears the premium as an expense.'),
      err((x * up * now) / months - share, 'Spread the exchange difference as well.', 'The exchange difference is recognised in full when the rate changes.'),
    ], gainLoss, { mistake: 'Took the direction the wrong way round.', why: 'A contract to buy dollars gains when the dollar rises.' });
    if (errors === null) return null;
    return {
      text: `On ${on} ${pickCompany(rng)} made a forward contract to buy ${usd(x)} after ${months} months, to cover a sum it owed. The exchange rate was ${rate(spot)} on that day and ${rate(last)} on 31 March 2027. The contract is at a forward rate of ${rate(fwd)}. What is the net effect of the **contract alone** on the profit for 2026-27?`,
      conventions: ['The premium is spread by months. The contract is not for trading. The debt itself is dealt with separately.'],
      hints: ['Find the exchange difference on the contract from the two exchange rates.', 'Then take off the share of the premium for this year.'],
      working: [
        { title: 'Exchange difference', text: `${usd(x)} × ${rate(Math.abs(up))} = ${r(x * Math.abs(up))}, a ${up > 0 ? 'gain' : 'loss'}` },
        { title: 'Premium of the year', text: `${usd(x)} × ${rate(Math.round(p * 100) / 100)} × ${now}/${months} = ${r(share)}, a charge` },
        { title: 'Net effect', text: gainLoss(answer) },
      ],
      explanation: `The exchange difference is recognised at once, and it offsets the opposite difference on the debt. Only the premium is spread over time.`,
      correct: gainLoss(answer),
      errors,
    };
  },
  check: (q) => {
    const [spot = NaN, last = NaN, fwd = NaN] = amounts(q);
    const start = /On 1 (\w+) 2027/.exec(q.prompt.text)?.[1];
    const share = ({ January: 3, February: 2, March: 1 }[start as string] ?? NaN) / grab(q, /after (\d+) months/);
    return gainLoss(Math.round(dollars(q) * (last - spot - (fwd - spot) * share)));
  },
});

// ---------------------------------------------------------------- c5: a contract to trade

const marked = computedTextTemplate({
  id: 'A61.trading-contract-at-the-year-end',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const buy = rng.bool();
    const x = rng.step(20_000, 90_000, 2000);
    const spot0 = base(rng);
    const k = spot0 + rng.step(0.5, 2, 0.5);
    const spot1 = k + move(rng);
    const f = spot1 + rng.step(0.5, 1.5, 0.5);
    const sign = buy ? 1 : -1;
    const answer = sign * (f - k) * x;
    if (f === k) return null;
    const errors = signedErrors(rng, answer, [
      err(sign * (spot1 - k) * x, 'Compared the contract with the exchange rate of 31 March.', 'The forward rate for the time left shows what the contract is worth.', true),
      err(sign * (spot1 - spot0) * x, 'Compared the two exchange rates.', 'That is the method for a contract that covers a debt.'),
      err(sign * (f - spot0) * x, 'Compared the new forward rate with the exchange rate on the first day.', 'The contracted forward rate is the starting point.'),
      err(sign * (f - k) * x * 0.5, 'Spread the gain or loss over time.', 'It is recognised in full at the year-end.'),
    ], gainLoss, { mistake: 'Took the direction the wrong way round.', why: 'A buyer gains when the forward rate rises, and a seller gains when it falls.' });
    if (errors === null) return null;
    return {
      text: `To trade in currency, ${pickCompany(rng)} made a forward contract on 1 February 2027 to ${buy ? 'buy' : 'sell'} ${usd(x)} on 31 May 2027 at ${rate(k)}. The exchange rate on that day was ${rate(spot0)}. On 31 March 2027 the exchange rate is ${rate(spot1)}, and a contract for 31 May can be made at ${rate(f)}. What goes to the statement of profit and loss for 2026-27?`,
      hints: ['Ignore the premium. At what rate could the same contract be made today?'],
      working: [
        { title: 'Change in the forward rate', text: `${rate(Math.max(f, k))} - ${rate(Math.min(f, k))} = ${rate(Math.abs(f - k))}` },
        { title: 'Gain or loss', text: `${usd(x)} × ${rate(Math.abs(f - k))} = ${r(Math.abs(answer))}` },
      ],
      explanation: `The company has agreed to ${buy ? 'buy' : 'sell'} at ${rate(k)}, and the rate for the time left is now ${rate(f)}. That is ${gainLoss(answer).toLowerCase()}. The exchange rates and the premium play no part.`,
      correct: gainLoss(answer),
      errors,
    };
  },
  check: (q) => {
    const [k = NaN, , , f = NaN] = amounts(q);
    return gainLoss((/to buy/.test(q.prompt.text) ? f - k : k - f) * dollars(q));
  },
});

const closedOut = figureTemplate({
  id: 'A61.trading-contract-settled-next-year',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const x = rng.step(20_000, 90_000, 2000);
    const k = base(rng);
    const f = k + rng.step(0.5, 3, 0.5);
    const end = f + rng.step(0.5, 3, 0.5);
    const spot = f - rng.pick([0.5, 1]);
    const answer = (end - f) * x;
    if (end - f === f - k || spot === k) return null;
    return {
      text: `${pickCompany(rng)} holds a forward contract for trading, to buy ${usd(x)} at ${rate(k)}. On 31 March 2026 the exchange rate was ${rate(spot)}, and the forward rate for the time left was ${rate(f)}. On the day of settlement, 30 June 2026, the exchange rate was ${rate(end)}. What gain on the contract belongs to 2026-27?`,
      conventions: [YEAR_END],
      hints: ['A part of the gain was taken in 2025-26. At which rate was the contract measured then?'],
      working: [
        { title: 'Rate last used', text: `${rate(f)}, the forward rate on 31 March 2026` },
        { title: 'Gain of 2026-27', text: `${usd(x)} × (${rate(end)} - ${rate(f)}) = ${r(answer)}` },
      ],
      explanation: `The gain of 2025-26, ${r((f - k) * x)}, was measured at the forward rate of 31 March 2026. The next measurement begins from that rate.`,
      answer,
      errors: [
        err((end - k) * x, 'Took the whole gain on the contract.', 'A part of it was recognised in 2025-26.', true),
        err((end - spot) * x, 'Began from the exchange rate of 31 March.', 'The contract was measured at the forward rate on that day.'),
        err((f - k) * x, 'Took the gain of the earlier year.', 'That is the change up to 31 March 2026.'),
        err(((end - k) * x) / 2, 'Divided the whole gain equally between the years.', 'Each year takes the change that took place in it.'),
      ],
    };
  },
  check: (q) => {
    const [, , f = NaN, end = NaN] = amounts(q);
    return (end - f) * dollars(q);
  },
});

// ---------------------------------------------------------------- c6: translating an operation

const machineAbroad = figureTemplate({
  id: 'A61.machine-of-a-foreign-operation',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const own = rng.bool();
    const x = rng.step(20_000, 80_000, 2000);
    const first = rng.step(72, 80, 0.5);
    const avg = first + rng.step(3, 7, 0.5);
    const last = avg + rng.step(0.5, 4, 0.5);
    const dep = x * rng.pick([0.2, 0.3, 0.4]);
    const at = own ? last : first;
    const answer = (x - dep) * at;
    return {
      text: `The books of a foreign operation of ${pickCompany(rng)} show a machine at a cost of ${usd(x)} less depreciation to date of ${usd(dep)}. The rate for a dollar was ${rate(first)} when the machine was bought. For 2026-27 the average rate was ${rate(avg)}, and the closing rate is ${rate(last)}. ${own ? 'The operation makes and sells its own goods abroad and pays its way in dollars.' : 'The operation only sells goods for the company, at prices fixed in India, and sends the money home.'} At what amount does the machine enter the company’s balance sheet?`,
      hints: ['First decide whether the operation is integral.'],
      working: [
        { title: 'Kind of operation', text: own ? 'It runs its own business, so it is non-integral: all assets at the closing rate' : 'It is an arm of the company, so it is integral: machines at the rate when bought' },
        { title: 'Carrying amount in dollars', text: `${usd(x)} - ${usd(dep)} = ${usd(x - dep)}` },
        { title: 'In rupees', text: `${usd(x - dep)} × ${rate(at)} = ${r(answer)}` },
      ],
      explanation: own ? 'Assets and liabilities of a non-integral operation, monetary or not, are translated at the closing rate.' : 'Items of an integral operation are translated as if they were the company’s own. A machine at cost, and its depreciation, keep the rate of the purchase date.',
      answer,
      errors: [
        err((x - dep) * (own ? first : last), own ? 'Used the rate when the machine was bought.' : 'Used the closing rate.', own ? 'That is right for an integral operation.' : 'That is right for a non-integral operation.', true),
        err((x - dep) * avg, 'Used the average rate.', 'The average serves for income and expenses.'),
        err(x * at, 'Left out depreciation.', 'The carrying amount is what is translated.'),
        err(x * at - dep * avg, 'Took depreciation to date at the average rate.', 'It takes the same rate as the cost of the machine.'),
        err(dep * at, 'Translated the depreciation and not what is left.', 'The balance sheet shows the carrying amount.'),
      ],
    };
  },
  check: (q) => {
    const [first = NaN, , last = NaN] = amounts(q);
    return (dollars(q) - dollars(q, 1)) * (/sends the money home/.test(q.prompt.text) ? first : last);
  },
});

const translationReserve = figureTemplate({
  id: 'A61.addition-to-translation-reserve',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const net = rng.step(40_000, 95_000, 5000);
    const profit = rng.step(8000, 30_000, 2000);
    const open = base(rng);
    const avg = open + rng.step(0.5, 2, 0.5);
    const close = avg + rng.step(0.5, 2, 0.5);
    const answer = net * (close - open) + profit * (close - avg);
    return {
      text: `${pickCompany(rng)} has a non-integral foreign operation. Its net assets were ${usd(net)} on 1 April 2026, and it earned a profit of ${usd(profit)} in the year, which it kept. The rate for a dollar was ${rate(open)} on 1 April 2026, ${rate(avg)} on the average of the year and ${rate(close)} on 31 March 2027. How much is added to the foreign currency translation reserve for 2026-27?`,
      conventions: ['The average rate is close to the actual rates of the year.'],
      hints: ['Opening net assets moved from one rate to another. So did the profit, from a different starting rate.'],
      working: [
        { title: 'On opening net assets', text: `${usd(net)} × (${rate(close)} - ${rate(open)}) = ${r(net * (close - open))}` },
        { title: 'On the profit', text: `${usd(profit)} × (${rate(close)} - ${rate(avg)}) = ${r(profit * (close - avg))}` },
        { title: 'Addition', text: `${r(net * (close - open))} + ${r(profit * (close - avg))} = ${r(answer)}` },
      ],
      explanation: 'Closing net assets are at the closing rate. Opening net assets came in at the opening rate and profit at the average rate. The difference goes to the reserve.',
      answer,
      errors: [
        err(net * (close - open), 'Left out the profit of the year.', 'Profit was translated at the average rate, and stands in the assets at the closing rate.', true),
        err((net + profit) * (close - open), 'Took the profit from the opening rate.', 'It was earned during the year, at the average rate.'),
        err((net + profit) * (close - avg), 'Measured all of it from the average rate.', 'Opening net assets start from the opening rate.'),
        err(net * (close - open) - profit * (close - avg), 'Deducted the difference on the profit.', 'The dollar went on rising after the average rate, so this is a gain too.'),
        err(net * (avg - open), 'Stopped at the average rate.', 'Assets and liabilities take the closing rate.'),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN, c = NaN] = amounts(q);
    return (dollars(q) + dollars(q, 1)) * c - dollars(q) * a - dollars(q, 1) * b;
  },
});

export const figureTemplates: Template[] = [yearEnd, nextYear, partPaid, stock, addedToCost, fcmitda, premium, premiumShare, contractResult, marked, closedOut, machineAbroad, translationReserve].map((t) => twoMarks(t as Template));
