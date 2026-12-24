/**
 * A58 figure templates: goods taken back in full or in part, their resale, hire purchase trading in many small articles, and
 * instalment sales. Each `check` works the figure again from the printed question.
 */
import { hireTrading } from '@/engine/accounting/hirePurchase';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, amounts, computedTextTemplate, err, figureTemplate, money, percents, rupees, val } from '../C/costing.shared';
import { signedErrors } from '../C/C22.shared';
import { pickTrader } from './A55.shared';
import { pickBuyer, pickEqualPlan, pickGoods, pickPlan, pickSeller, the, twoMarks, whole } from './A57.shared';

const EVERY_YEAR = 'Interest is charged at the end of each year on the cash price still owed.';
const COUNT = ['', 'one', 'two', 'three', 'four', 'five', 'six'] as const;
const countOf = (w: string | undefined) => COUNT.indexOf((w ?? '') as 'one');

// ---------------------------------------------------------------- c1: full repossession, the buyer

const lossOnSurrender = figureTemplate({
  id: 'A58.loss-when-goods-are-taken-back',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const principal = rng.step(80_000, 2_00_000, 5000);
    const r = rng.pick([8, 10, 12, 15]);
    const interest = (principal * r) / 100;
    const debt = principal + interest;
    const loss = rng.step(12_000, 70_000, 1000);
    const book = debt + loss;
    const wear = 1000 * Math.round((book * (0.08 + 0.12 * rng.next())) / 1000);
    const goods = pickGoods(rng);
    if (!whole(interest) || Math.abs(wear - interest) < 1000) return null;
    return {
      text: `${pickBuyer(rng)} fails to pay an instalment, and the seller takes back ${the(goods)} in full settlement of the debt. On that day it stands in the buyer’s books at ${rupees(book + wear)} before this year’s depreciation of ${rupees(wear)}. The seller’s account shows cash price of ${rupees(principal)} still owed, and interest of ${rupees(interest)} for the year has yet to be added. What is the buyer’s loss on giving up ${the(goods)}?`,
      hints: ['Bring both the asset and the debt up to date first.'],
      working: [
        { title: 'Book value', text: `${rupees(book + wear)} − ${rupees(wear)} = ${rupees(book)}` },
        { title: 'Debt', text: `${rupees(principal)} + ${rupees(interest)} = ${rupees(debt)}` },
        { title: 'Loss', text: `${rupees(book)} − ${rupees(debt)} = ${rupees(loss)}` },
      ],
      explanation: 'The buyer gives up an asset and is freed from a debt. The loss is the difference between the two.',
      answer: loss,
      errors: [
        err(book - principal, 'Left out the interest of the year.', 'The debt that is settled includes it.', true),
        err(book + wear - debt, 'Left out the depreciation of the year.', 'The asset was in use until it was taken back.'),
        err(Math.abs(loss - interest), 'Charged the interest twice.', 'It is part of the debt once.'),
        err(loss + interest + wear, 'Brought neither the asset nor the debt up to date.', 'Depreciation and interest run until the goods are taken back.'),
        err(debt, 'Gave the debt that is cancelled.', 'An asset of a higher value was given up for it.'),
      ],
    };
  },
  check: (q) => {
    const [before = NaN, wear = NaN, principal = NaN, interest = NaN] = amounts(q);
    return before - wear - (principal + interest);
  },
});

const lossFromTerms = figureTemplate({
  id: 'A58.loss-on-default-worked-from-the-terms',
  conceptId: 'c1',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const d = rng.pick([10, 15, 20]);
    const [a, b] = p.lines as [(typeof p.lines)[0], (typeof p.lines)[0], (typeof p.lines)[0]];
    const book = (p.cash * (100 - d) ** 2) / 10_000;
    const debt = b.open + b.interest;
    const loss = book - debt;
    if (!whole(book, loss) || loss < 8000) return null;
    const goods = pickGoods(rng);
    return {
      text: `On 1 April 2025 ${pickBuyer(rng)} takes ${goods} with a cash price of ${rupees(p.cash)} on hire purchase. ${rupees(p.down)} is paid on delivery and ${rupees(p.pay[0]!)} on 31 March 2026. The instalment of 31 March 2027 is not paid, and the seller takes back ${the(goods)} on that day in full settlement. Interest is ${p.rate}% a year, and depreciation is ${d}% a year on the reducing balance. What is the buyer’s loss on giving up ${the(goods)}?`,
      conventions: [EVERY_YEAR, 'Interest and depreciation are charged for the full year to 31 March 2027.'],
      hints: ['You need the book value and the debt, both on 31 March 2027.'],
      working: [
        { title: 'Owed on 1 April 2026', text: `${rupees(a.open)} + ${rupees(a.interest)} − ${rupees(p.pay[0]!)} = ${rupees(b.open)}` },
        { title: 'Owed on 31 March 2027', text: `${rupees(b.open)} + ${p.rate}% = ${rupees(debt)}` },
        { title: 'Book value', text: `${rupees(p.cash)} less ${d}%, twice = ${rupees(book)}` },
        { title: 'Loss', text: `${rupees(book)} − ${rupees(debt)} = ${rupees(loss)}` },
      ],
      explanation: 'Two years of depreciation have brought the asset down. Interest of the unpaid year has raised the debt.',
      answer: loss,
      errors: [
        err(book - b.open, 'Left out the interest of the second year.', 'It was not paid, so it was still owed when the goods were taken back.', true),
        err((p.cash * (100 - 2 * d)) / 100 - debt > 0 ? (p.cash * (100 - 2 * d)) / 100 - debt : book - b.close, (p.cash * (100 - 2 * d)) / 100 - debt > 0 ? 'Worked depreciation on the first cost in both years.' : 'Took the second instalment as paid.', (p.cash * (100 - 2 * d)) / 100 - debt > 0 ? 'The question states the reducing balance.' : 'The buyer did not pay it.'),
        err((p.cash * (100 - d)) / 100 - debt, 'Charged depreciation for one year only.', 'The asset was in use for two years.'),
        err(p.cash - debt, 'Left out depreciation.', 'The loss is measured from the book value.'),
        err(book - (a.open - p.pay[0]!) > 0 ? book - (a.open - p.pay[0]!) : book, 'Deducted the first instalment without adding any interest.', 'Interest was due for both years.'),
      ].filter((e) => typeof e.value !== 'number' || e.value > 0),
    };
  },
  check: (q) => {
    const [cash = NaN, down = NaN, x = NaN] = amounts(q);
    const [r = NaN, d = NaN] = percents(q).map((v) => v / 100);
    return cash * (1 - d) ** 2 - ((cash - down) * (1 + r) - x) * (1 + r);
  },
});

// ---------------------------------------------------------------- c2: the seller and the goods taken back

const amountTaken = figureTemplate({
  id: 'A58.amount-due-when-goods-are-taken-back',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const [a, b] = p.lines as [(typeof p.lines)[0], (typeof p.lines)[0], (typeof p.lines)[0]];
    const x = p.pay[0]!;
    return {
      text: `On 1 April 2025 ${pickSeller(rng)} sells ${pickGoods(rng)} on hire purchase for a cash price of ${rupees(p.cash)}. ${rupees(p.down)} is received on delivery and ${rupees(x)} on 31 March 2026. The instalment of ${rupees(p.pay[1]!)}, due on 31 March 2027, is not paid, and the goods are taken back on that day. Interest is ${p.rate}% a year. At what amount are the goods entered in the Goods Repossessed Account?`,
      conventions: [EVERY_YEAR, 'The seller takes the goods back at the amount then due from the buyer: cash price unpaid and interest to date.'],
      hints: ['Carry the buyer’s account forward to 31 March 2027.'],
      working: [
        { title: 'Due on 1 April 2026', text: `${rupees(a.open)} + ${rupees(a.interest)} − ${rupees(x)} = ${rupees(b.open)}` },
        { title: 'Interest to 31 March 2027', text: `${rupees(b.open)} × ${p.rate}% = ${rupees(b.interest)}` },
        { title: 'Due on that day', text: `${rupees(b.open)} + ${rupees(b.interest)} = ${rupees(b.open + b.interest)}` },
      ],
      explanation: 'The buyer’s account is closed by moving its whole balance to Goods Repossessed.',
      answer: b.open + b.interest,
      errors: [
        err(b.open, 'Left out the interest of the second year.', 'The buyer had credit for that year, so interest has been earned.', true),
        err(p.pay[1]!, 'Took the unpaid instalment only.', 'The cash price behind the later instalment is due as well.'),
        err(p.pay[1]! + p.pay[2]!, 'Added both instalments that were not received.', 'The last one contains interest for a year that has not begun.'),
        err(p.cash - p.down - x, 'Deducted the money received from the cash price.', 'A part of the instalment was interest.'),
        err(b.close, 'Took the second instalment as received.', 'It was not paid.'),
      ],
    };
  },
  check: (q) => {
    const [cash = NaN, down = NaN, x = NaN] = amounts(q);
    const k = 1 + (percents(q)[0] as number) / 100;
    return ((cash - down) * k - x) * k;
  },
});

const sayResult = (n: number): string => `${n > 0 ? 'Profit' : 'Loss'} of ${rupees(Math.abs(n))}`;
const resale = computedTextTemplate({
  id: 'A58.result-on-resale',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const value = rng.step(60_000, 1_60_000, 1000);
    const repairs = rng.step(4000, 20_000, 500);
    const gap = rng.step(4000, 30_000, 500) * (rng.bool() ? 1 : -1);
    const sold = value + repairs + gap;
    const freight = rng.step(1000, 6000, 500);
    const answer = gap - freight;
    const errors = signedErrors(rng, answer, [
      err(sold - value - freight, 'Left out the repairs.', 'They were needed to sell the goods, so they are part of their cost.', true),
      err(gap, 'Left out the carriage.', 'It was paid to bring the goods back and is part of their cost.'),
      err(gap + 2 * repairs - freight, 'Added the repairs to the sale price.', 'Repairs are a cost.'),
      err(sold - value, 'Compared the sale price with the first value only.', 'Two more costs were met before the sale.'),
      err(gap - freight - repairs, 'Deducted the repairs twice.', 'They are a cost once.'),
    ], sayResult, { mistake: 'Turned the result round.', why: 'It is a profit when the goods fetch more than all that was spent on them.' });
    if (errors === null) return null;
    return {
      text: `${pickSeller(rng)} takes back ${pickGoods(rng)} from a buyer who has stopped paying, and enters it at the ${rupees(value)} due on that day. The seller pays ${rupees(freight)} for carriage and ${rupees(repairs)} for repairs, and then sells it for ${rupees(sold)} in cash. What is the result in the Goods Repossessed Account?`,
      hints: ['Put all costs on the debit side and the sale on the credit side.'],
      working: [
        { title: 'Costs', text: `${rupees(value)} + ${rupees(freight)} + ${rupees(repairs)} = ${rupees(value + freight + repairs)}` },
        { title: 'Result', text: `Sale ${rupees(sold)} against costs of ${rupees(value + freight + repairs)}` },
      ],
      explanation: `The goods fetched ${answer > 0 ? 'more' : 'less'} than they had cost by the day of the sale.`,
      correct: sayResult(answer),
      errors,
    };
  },
  check: (q) => {
    const [value = NaN, freight = NaN, repairs = NaN, sold = NaN] = amounts(q);
    return sayResult(sold - value - freight - repairs);
  },
});

const wholeDeal = figureTemplate({
  id: 'A58.seller-profit-on-the-whole-deal',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickPlan(rng, 3);
    const cost = 5000 * Math.round((p.cash * (0.7 + 0.12 * rng.next())) / 5000);
    const x = p.pay[0]!;
    const b = p.lines[1]!;
    const due = b.open + b.interest;
    const repairs = rng.step(5000, 18_000, 500);
    const sold = 1000 * Math.round((due * (0.9 + 0.35 * rng.next())) / 1000);
    const answer = p.down + x + sold - repairs - cost;
    if (answer < 20_000 || Math.abs(sold - due - repairs) < 2000) return null;
    return {
      text: `${pickSeller(rng)} sold ${pickGoods(rng)} that had cost ${rupees(cost)} on hire purchase for a cash price of ${rupees(p.cash)}. It received ${rupees(p.down)} on delivery and one instalment of ${rupees(x)}. The next was not paid, and the goods were taken back when ${rupees(due)} was due, interest included. After repairs of ${rupees(repairs)} they were sold for ${rupees(sold)} in cash. Over all the years, how much profit did the seller make from first to last?`,
      hints: ['Every rupee of profit ends up as cash. What came in, and what went out?'],
      working: [
        { title: 'Cash received', text: `${rupees(p.down)} + ${rupees(x)} + ${rupees(sold)} = ${rupees(p.down + x + sold)}` },
        { title: 'Cash paid', text: `${rupees(cost)} + ${rupees(repairs)} = ${rupees(cost + repairs)}` },
        { title: 'Profit', text: `${rupees(p.down + x + sold)} − ${rupees(cost + repairs)} = ${rupees(answer)}` },
      ],
      explanation: `The books show it in three parts: ${rupees(p.cash - cost)} on the first sale, interest of ${rupees(p.lines[0]!.interest + b.interest)}, and the result on resale. Together they equal the cash.`,
      answer,
      errors: [
        err(p.cash - cost + p.lines[0]!.interest + b.interest, 'Left out the result on resale.', 'The goods fetched another sum than the one at which they were taken back.', true),
        err(p.down + x + sold - cost, 'Left out the repairs.', 'They were paid before the goods could be sold again.'),
        err(p.down + x + due + sold - repairs - cost > 6 * answer ? p.cash - cost : p.cash - cost + sold - due - repairs, p.down + x + due + sold - repairs - cost > 6 * answer ? 'Counted the first sale only.' : 'Left out the interest.', 'Two years of interest were earned before the goods were taken back.'),
        err(p.cash - cost, 'Counted the profit of the first sale only.', 'Interest was earned, and the goods were sold a second time.'),
        err(Math.abs(p.down + sold - repairs - cost), 'Left out the instalment.', 'It was received and is kept.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, , down = NaN, x = NaN, , repairs = NaN, sold = NaN] = amounts(q);
    return down + x + sold - cost - repairs;
  },
});

// ---------------------------------------------------------------- c3: partial repossession

/** Like machines, some of which are taken back after two years. */
const pickLot = (rng: Rng) => {
  const n = rng.int(3, 6);
  const back = rng.int(1, n - 1);
  const each = rng.step(60_000, 1_40_000, 10_000);
  const [mine, theirs] = rng.pick([[10, 20], [10, 25], [10, 30], [15, 20], [15, 25], [15, 30], [20, 25], [20, 30]] as const);
  const left = (d: number, count = back) => (count * each * (100 - d) ** 2) / 10_000;
  return { n, back, each, mine, theirs, left };
};
const lotText = (l: ReturnType<typeof pickLot>, who: string) => `${who} bought ${COUNT[l.n]} like machines on hire purchase on 1 April 2025, each with a cash price of ${rupees(l.each)}. On 31 March 2027 an instalment is not paid, and the seller takes back ${COUNT[l.back]} of them.`;

const agreedValue = figureTemplate({
  id: 'A58.value-of-the-machines-taken-back',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const l = pickLot(rng);
    const answer = l.left(l.theirs);
    if (!whole(answer, l.left(l.mine)) || l.back === l.n - l.back) return null;
    return {
      text: `${lotText(l, pickBuyer(rng))} It is agreed that these are valued at cash price less depreciation at ${l.theirs}% a year on the reducing balance. The buyer’s own rate is ${l.mine}%. What sum is deducted from the buyer’s debt?`,
      hints: ['Whose rate counts between buyer and seller?'],
      working: [
        { title: 'Cash price of those taken back', text: `${l.back} × ${rupees(l.each)} = ${rupees(l.back * l.each)}` },
        { title: 'After two years', text: `less ${l.theirs}%, twice = ${rupees(answer)}` },
      ],
      explanation: 'The debt falls by the value on which both sides agree, not by the value in the buyer’s books.',
      answer,
      errors: [
        err(l.left(l.mine), 'Used the buyer’s own rate.', 'That gives the book value. The seller allows the agreed value.', true),
        err((l.back * l.each * (100 - 2 * l.theirs)) / 100, 'Worked both years on the cash price.', 'On the reducing balance, the second year runs on what is left.'),
        err(l.left(l.theirs, l.n - l.back), 'Valued the machines that were kept.', 'Only the machines taken back reduce the debt.'),
        err((l.back * l.each * (100 - l.theirs)) / 100, 'Took off one year of depreciation.', 'The machines are two years old.'),
        err(l.left(l.theirs, l.n), 'Valued all the machines.', 'Some of them stay with the buyer.'),
      ],
    };
  },
  check: (q) => {
    const m = /bought (\w+) like .* takes back (\w+) of/.exec(q.prompt.text);
    return countOf(m?.[2]) * (amounts(q)[0] as number) * (1 - (percents(q)[0] as number) / 100) ** 2;
  },
});

const partialLoss = figureTemplate({
  id: 'A58.loss-on-the-machines-taken-back',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const l = pickLot(rng);
    const answer = l.left(l.mine) - l.left(l.theirs);
    if (!whole(answer, l.left(l.mine), l.left(l.theirs)) || l.back === l.n - l.back) return null;
    return {
      text: `${lotText(l, pickBuyer(rng))} The buyer depreciates at ${l.mine}% a year on the reducing balance. The seller allows a value worked at ${l.theirs}% a year on the reducing balance. What is the buyer’s loss on the machines taken back?`,
      hints: ['Find two values for the same machines on the same day.'],
      working: [
        { title: 'Book value', text: `${l.back} × ${rupees(l.each)}, less ${l.mine}% twice = ${rupees(l.left(l.mine))}` },
        { title: 'Value allowed', text: `${l.back} × ${rupees(l.each)}, less ${l.theirs}% twice = ${rupees(l.left(l.theirs))}` },
        { title: 'Loss', text: `${rupees(l.left(l.mine))} − ${rupees(l.left(l.theirs))} = ${rupees(answer)}` },
      ],
      explanation: 'The buyer’s books hold the machines at a higher value than the seller allows. The gap is charged to Profit and Loss.',
      answer,
      errors: [
        err(l.left(l.mine, l.n) - l.left(l.theirs), 'Compared the book value of all the machines with the value allowed.', 'The machines that were kept stay in the books.', true),
        err((l.back * l.each * 2 * (l.theirs - l.mine)) / 100, 'Worked depreciation on the cash price in both years.', 'Both rates apply to the reducing balance.'),
        err((l.back * l.each * (l.theirs - l.mine)) / 100, 'Compared the values after one year.', 'The machines were used for two years.'),
        err(l.back * l.each - l.left(l.theirs), 'Measured the loss from the cash price.', 'Depreciation has already been charged for two years.'),
        err(l.left(l.mine, l.n - l.back) - l.left(l.theirs, l.n - l.back), 'Worked on the machines that were kept.', 'There is no loss on those: they stay in use.'),
      ],
    };
  },
  check: (q) => {
    const back = countOf(/takes back (\w+) of/.exec(q.prompt.text)?.[1]);
    const [a = NaN, b = NaN] = percents(q).map((v) => (1 - v / 100) ** 2);
    return back * (amounts(q)[0] as number) * (a - b);
  },
});

const debtLeft = figureTemplate({
  id: 'A58.debt-left-after-some-goods-are-taken-back',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const open = rng.step(1_60_000, 3_60_000, 10_000);
    const r = rng.pick([8, 10, 12, 15]);
    const interest = (open * r) / 100;
    const agreed = 1000 * Math.round((open * (0.35 + 0.3 * rng.next())) / 1000);
    const book = agreed + rng.step(8000, 40_000, 1000);
    const answer = open + interest - agreed;
    return {
      text: `On 1 April 2026 ${pickBuyer(rng)} owes ${rupees(open)} of cash price for three machines on hire purchase. Interest is ${r}% a year. The instalment of 31 March 2027 is not paid. On that day the seller takes back one machine at an agreed value of ${rupees(agreed)}. It stood in the buyer’s books at ${rupees(book)}. How much does the buyer still owe?`,
      conventions: [EVERY_YEAR],
      hints: ['Write the seller’s account in the buyer’s books.'],
      working: [
        { title: 'Interest', text: `${rupees(open)} × ${r}% = ${rupees(interest)}` },
        { title: 'Still owed', text: `${rupees(open)} + ${rupees(interest)} − ${rupees(agreed)} = ${rupees(answer)}` },
      ],
      explanation: 'The machine is given in part payment at the agreed value. The unpaid interest stays in the debt.',
      answer,
      errors: [
        err(open - agreed, 'Left out the interest of the year.', 'It was not paid, so it is still owed.', true),
        err(open + interest - book, 'Deducted the book value.', 'The seller allows only the agreed value. The gap is the buyer’s loss.'),
        err(open + interest, 'Did not deduct the machine that was taken back.', 'It pays a part of the debt.'),
        err(((open - agreed) * (100 + r)) / 100, 'Deducted the machine before working the interest.', 'It was with the buyer for the whole year, and the debt too.'),
        err(((open + interest) * 2) / 3, 'Took off a third of the debt for one of three machines.', 'The debt falls by the value agreed for the machine.'),
      ],
    };
  },
  check: (q) => {
    const [open = NaN, agreed = NaN] = amounts(q);
    return open * (1 + (percents(q)[0] as number) / 100) - agreed;
  },
});

const partialCharge = figureTemplate({
  id: 'A58.charge-in-the-year-of-partial-repossession',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const l = pickLot(rng);
    const r = rng.pick([8, 10, 12, 15]);
    const owed = 10_000 * Math.round((l.n * l.each * (0.45 + 0.2 * rng.next())) / 10_000);
    const interest = (owed * r) / 100;
    const start = (l.n * l.each * (100 - l.mine)) / 100;
    const wear = (start * l.mine) / 100;
    const loss = l.left(l.mine) - l.left(l.theirs);
    const answer = wear + interest + loss;
    if (!whole(wear, interest, loss, l.left(l.theirs))) return null;
    return {
      text: `${lotText(l, pickBuyer(rng))} The cash price owed on 1 April 2026 was ${rupees(owed)}, and interest is ${r}% a year. The buyer depreciates at ${l.mine}% a year on the reducing balance. The machines taken back are valued by agreement at ${rupees(l.left(l.theirs))}. What does the buyer charge to Profit and Loss in all for the year ended 31 March 2027?`,
      conventions: ['Depreciation and interest are charged for the full year before the machines are taken back.'],
      hints: ['There are three charges.'],
      working: [
        { title: 'Depreciation on all the machines', text: `${rupees(start)} × ${l.mine}% = ${rupees(wear)}` },
        { title: 'Interest', text: `${rupees(owed)} × ${r}% = ${rupees(interest)}` },
        { title: 'Loss on those taken back', text: `${rupees(l.left(l.mine))} − ${rupees(l.left(l.theirs))} = ${rupees(loss)}` },
        { title: 'Total', text: `${rupees(wear)} + ${rupees(interest)} + ${rupees(loss)} = ${rupees(answer)}` },
      ],
      explanation: 'All the machines were used all year, and the whole debt was owed all year. The loss comes on top.',
      answer,
      errors: [
        err(wear + interest, 'Left out the loss on the machines taken back.', 'Their book value was above the value allowed.', true),
        err((wear * (l.n - l.back)) / l.n + interest + loss, 'Charged depreciation on the machines kept only.', 'The others were in use until the last day of the year.'),
        err(wear + loss, 'Left out the interest.', 'It is an expense of the year although it was not paid.'),
        err((l.n * l.each * l.mine) / 100 + interest + loss, 'Worked depreciation on the cash price.', 'This is the second year on the reducing balance.'),
        err(wear + interest + (l.back * l.each - l.left(l.theirs)), 'Measured the loss from the cash price.', 'Two years of depreciation have already been charged.'),
      ],
    };
  },
  check: (q) => {
    const m = /bought (\w+) like .* takes back (\w+) of/.exec(q.prompt.text);
    const [each = NaN, owed = NaN, agreed = NaN] = amounts(q);
    const [r = NaN, d = NaN] = percents(q).map((v) => v / 100);
    return countOf(m?.[1]) * each * (1 - d) * d + owed * r + countOf(m?.[2]) * each * (1 - d) ** 2 - agreed;
  },
});

// ---------------------------------------------------------------- c4 to c6: trading in many small articles

const MARKS = [20, 25, 50, 60] as const;
/** A year of trading whose loads come out in whole rupees. */
export function pickTrade(rng: Rng, o: { taken?: boolean; due?: boolean } = {}) {
  const m = rng.pick(MARKS);
  const unit = (100 + m) * 20;
  const lot = (lo: number, hi: number) => unit * Math.round(rng.int(lo, hi) / unit);
  const openHire = lot(1_20_000, 3_00_000);
  const sent = lot(4_00_000, 7_00_000);
  const closeHire = lot(1_20_000, 3_40_000);
  const takenNotDue = o.taken ? lot(10_000, 32_000) : 0;
  const takenDue = o.due ? rng.step(2000, 8000, 500) : 0;
  const matured = openHire + sent - closeHire - takenNotDue;
  const [openDue, closeDue] = [rng.step(12_000, 40_000, 1000), rng.step(12_000, 40_000, 1000)];
  const cash = matured + openDue - closeDue - takenDue;
  const value = o.taken ? 500 * Math.round(((takenNotDue + takenDue) * (0.3 + 0.25 * rng.next())) / 500) : 0;
  const t = { markUp: m, openHire, openDue, closeDue, sent, cash, takenNotDue, takenDue, value, expenses: 0 };
  return { ...t, ...hireTrading(t), sentCost: (sent * 100) / (100 + m), m };
}
const PRICE = (m: number) => `The hire purchase price is cost plus ${m}%.`;
const markOf = (q: McqQuestion) => Number(/cost plus (\d+)%/.exec(q.conventions.join(' '))?.[1]);
const HP = { open: 'Instalments not yet due on 1 April 2026', close: 'Instalments not yet due on 31 March 2027', dueOpen: 'Instalments due but unpaid on 1 April 2026', dueClose: 'Instalments due but unpaid on 31 March 2027', cash: 'Cash received from customers', sent: 'Goods sent out on hire, at hire purchase price', sentCost: 'Goods sent out on hire, at cost', matured: 'Instalments that fell due in the year' } as const;

const reserve = figureTemplate({
  id: 'A58.stock-reserve',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const t = pickTrade(rng);
    const x = t.closeHire;
    const answer = t.load(x);
    return {
      text: `${pickTrader(rng)} sells kitchen goods on hire purchase. On 31 March 2027 instalments of ${rupees(x)} on goods with customers are not yet due. Instalments of ${rupees(t.closeDue)} are due but unpaid. What stock reserve is needed on that day?`,
      conventions: [PRICE(t.m)],
      hints: ['How much of each rupee of hire purchase price is profit?'],
      working: [
        { title: 'Profit in the price', text: `${t.m} parts in ${100 + t.m}` },
        { title: 'Reserve', text: `${rupees(x)} × ${t.m} ÷ ${100 + t.m} = ${rupees(answer)}` },
      ],
      explanation: 'Profit on instalments not yet due has not been earned, so it is taken out of the stock with customers. Instalments that are due have been earned.',
      answer,
      errors: [
        err((x * t.m) / 100, 'Worked the percentage on the hire purchase price.', 'The percentage is on cost, and the figure is a price.', true),
        err(t.load(x + t.closeDue), 'Included the instalments that are due.', 'They have been counted as sales, so their profit is earned.'),
        err(x - answer, 'Gave the cost of the goods.', 'The reserve is the profit in the price.'),
        err(t.load(t.closeDue), 'Worked on the instalments that are due.', 'The reserve is for goods whose instalments are not yet due.'),
        err(Math.abs(answer - t.load(t.closeDue)), 'Took off the profit on instalments that are due.', 'The two sums are separate, and the first alone needs a reserve.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) * (1 - 100 / (100 + markOf(q))),
});

const fellDue = figureTemplate({
  id: 'A58.instalments-that-fell-due',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const t = pickTrade(rng);
    if (Math.abs(t.openDue - t.closeDue) < 4000) return null;
    return {
      text: `${pickTrader(rng)} sells bicycles on hire purchase. No goods were taken back during the year ended 31 March 2027. What is the total of the instalments that fell due in the year?`,
      tables: [money([[HP.dueOpen, t.openDue], [HP.cash, t.cash], [HP.dueClose, t.closeDue], [HP.close, t.closeHire]])],
      hints: ['Draw up the account of hire purchase debtors.'],
      working: [{ title: 'Fell due', text: `${rupees(t.cash)} + ${rupees(t.closeDue)} − ${rupees(t.openDue)} = ${rupees(t.matured)}` }],
      explanation: 'Debtors here are customers whose instalments have fallen due. Cash and closing debtors come from the opening debtors and the instalments of the year.',
      answer: t.matured,
      errors: [
        err(t.cash + t.openDue - t.closeDue, 'Exchanged the opening and the closing debtors.', 'What is unpaid at the end fell due in the year. What was unpaid at the start did not.', true),
        err(t.cash, 'Took the cash received.', 'Some of it was due last year, and some instalments of this year are unpaid.'),
        err(t.cash + t.closeDue, 'Left out the opening debtors.', 'A part of the cash paid off instalments of last year.'),
        err(t.cash - t.openDue, 'Left out the closing debtors.', 'Those instalments fell due in the year, though they are not paid.'),
        err(t.cash + t.closeDue + t.openDue, 'Added both sets of debtors.', 'The opening debtors fell due last year.'),
      ],
    };
  },
  check: (q) => val(q, HP.cash) + val(q, HP.dueClose) - val(q, HP.dueOpen),
});

const tradeProfit = figureTemplate({
  id: 'A58.profit-on-hire-purchase-trading',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = pickTrade(rng);
    const costs = rng.step(8000, 30_000, 1000);
    const answer = t.profit - costs;
    if (Math.abs(t.openHire - t.closeHire) < 20_000) return null;
    return {
      text: `${pickTrader(rng)} sells furniture on hire purchase and no goods were taken back in the year ended 31 March 2027. Hire expenses were ${rupees(costs)}. What is the profit on hire purchase trading?`,
      tables: [money([[HP.open, t.openHire], [HP.sent, t.sent], [HP.close, t.closeHire]])],
      conventions: [PRICE(t.m)],
      hints: ['Which instalments have earned their profit this year?'],
      working: [
        { title: 'Instalments that fell due', text: `${rupees(t.openHire)} + ${rupees(t.sent)} − ${rupees(t.closeHire)} = ${rupees(t.matured)}` },
        { title: 'Profit in them', text: `${rupees(t.matured)} × ${t.m} ÷ ${100 + t.m} = ${rupees(t.profit)}` },
        { title: 'After expenses', text: `${rupees(t.profit)} − ${rupees(costs)} = ${rupees(answer)}` },
      ],
      explanation: 'Profit is counted as instalments fall due. In the account it appears as the loads on opening stock and goods sent, less the load on closing stock.',
      answer,
      errors: [
        err(t.load(t.sent) - costs, 'Counted the profit on all goods sent out in the year.', 'Some of their instalments are not yet due, and some of last year’s goods fell due now.', true),
        err((t.matured * t.m) / 100 - costs, 'Worked the percentage on the hire purchase price.', 'The percentage is on cost.'),
        err(t.profit, 'Left out the hire expenses.', 'They are a charge of this trade.'),
        err(t.load(t.sent - t.closeHire) - costs, 'Left out the opening stock with customers.', 'Its instalments fell due this year.'),
        err(t.load(t.sent + t.closeHire - t.openHire) - costs, 'Exchanged the opening and the closing stock.', 'Goods with customers at the end still have to earn their profit.'),
      ].filter((e) => typeof e.value !== 'number' || e.value > 0),
    };
  },
  check: (q) => {
    const m = markOf(q);
    return ((val(q, HP.open) + val(q, HP.sent) - val(q, HP.close)) * m) / (100 + m) - (amounts(q)[0] as number);
  },
});

const bySets = figureTemplate({
  id: 'A58.stock-with-customers-from-the-terms',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = rng.step(20, 80, 5);
    const terms = rng.pick([8, 10, 12]);
    const [first, due] = rng.pick([['1 October 2026', 6], ['1 November 2026', 5], ['1 December 2026', 4], ['1 January 2027', 3]] as const);
    const month = rng.step(400, 1500, 100);
    const down = month * rng.int(1, 4) + 100 * rng.int(1, 8);
    const price = down + terms * month;
    const ratio = rng.pick([60, 64, 70, 75, 80]);
    const cost = (price * ratio) / 100;
    const answer = (n * (terms - due) * month * ratio) / 100;
    if (!whole(cost, answer) || cost % 10 !== 0) return null;
    return {
      text: `On ${first} ${pickTrader(rng)} sells ${n} air coolers on hire purchase. Each air cooler costs ${rupees(cost)}. Its buyer pays ${rupees(down)} on delivery and ${terms} monthly instalments of ${rupees(month)}, the first due on the last day of the month of sale. At what value do these air coolers stand as stock with customers in the Balance Sheet on 31 March 2027?`,
      conventions: ['Stock with customers is valued at the cost that belongs to instalments not yet due.'],
      hints: ['How many instalments are not yet due on 31 March 2027, after that day’s instalment?', 'What share of the price is cost?'],
      working: [
        { title: 'Hire purchase price of an air cooler', text: `${rupees(down)} + ${terms} × ${rupees(month)} = ${rupees(price)}` },
        { title: 'Instalments not yet due', text: `${terms} − ${due} = ${terms - due} for each: ${n} × ${terms - due} × ${rupees(month)} = ${rupees(n * (terms - due) * month)}` },
        { title: 'At cost', text: `× ${rupees(cost)} ÷ ${rupees(price)} = ${rupees(answer)}` },
      ],
      explanation: `${COUNT[due] ?? due} instalments have fallen due by 31 March. The rest are stock with customers, and ${ratio}% of the price is cost.`.replace(/^./, (c) => c.toUpperCase()),
      answer,
      errors: [
        err(n * (terms - due) * month, 'Left the stock at hire purchase price.', 'It contains profit that has not been earned.', true),
        err((n * (terms - due + 1) * month * ratio) / 100, 'Counted one instalment too few as due.', 'The first was due in the month of sale, and the last of them on 31 March.'),
        err(n * cost - n * down - n * due * month > 0 ? n * cost - n * down - n * due * month : (n * (terms - due - 1) * month * ratio) / 100, n * cost - n * down - n * due * month > 0 ? 'Deducted the sums due from the cost of the air coolers.' : 'Counted one instalment too many as due.', n * cost - n * down - n * due * month > 0 ? 'Each sum due contains profit as well as cost.' : `Only ${due} month-ends have passed.`),
        err((n * due * month * ratio) / 100, 'Valued the instalments that have fallen due.', 'Those have been counted as sales.'),
        err(n * cost, 'Took the full cost of the air coolers.', 'A part of it belongs to the sums that have already fallen due.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const n = Number(/sells (\d+) air coolers/.exec(t)?.[1]);
    const terms = Number(/(\d+) monthly/.exec(t)?.[1]);
    const [cost = NaN, down = NaN, month = NaN] = amounts(q);
    const due = { October: 6, November: 5, December: 4, January: 3 }[/On 1 (\w+)/.exec(t)?.[1] as 'October'];
    return (n * (terms - due) * month * cost) / (down + terms * month);
  },
});

const sentOut = figureTemplate({
  id: 'A58.goods-sent-out-on-hire',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = pickTrade(rng);
    const [open, close] = [rng.step(30_000, 90_000, 1000), rng.step(30_000, 90_000, 1000)];
    const bought = t.sentCost - open + close;
    const back = rng.step(3000, 12_000, 500);
    if (Math.abs(open - close) < 10_000) return null;
    const up = (x: number) => (x * (100 + t.m)) / 100;
    return {
      text: `${pickTrader(rng)} sells only on hire purchase. What are the goods sent out on hire during the year ended 31 March 2027, at hire purchase price?`,
      tables: [money([['Stock in the shop on 1 April 2026, at cost', open], ['Purchases', bought + back], ['Goods returned to suppliers', back], ['Stock in the shop on 31 March 2027, at cost', close]])],
      conventions: [PRICE(t.m)],
      hints: ['What left the shop, at cost? Then change it to price.'],
      working: [
        { title: 'Sent out, at cost', text: `${rupees(open)} + ${rupees(bought + back)} − ${rupees(back)} − ${rupees(close)} = ${rupees(t.sentCost)}` },
        { title: 'At hire purchase price', text: `${rupees(t.sentCost)} + ${t.m}% = ${rupees(t.sent)}` },
      ],
      explanation: 'The Shop Stock Account is kept at cost, and the Hire Purchase Stock Account at price.',
      answer: t.sent,
      errors: [
        err(t.sentCost, 'Left the goods at cost.', `The question asks for the price, which is ${t.m}% above cost.`, true),
        err(up(bought + close - open), 'Exchanged opening and closing stock.', 'Opening stock was there to be sent out. Closing stock is still in the shop.'),
        err(up(t.sentCost + back), 'Left out the goods returned to suppliers.', 'They left the shop, but not on hire.'),
        err(up(bought), 'Took the purchases as sent out.', 'The stock in the shop has changed as well.'),
        err((t.sentCost * 100) / (100 - t.m), 'Took the percentage as one of the price.', 'It is a percentage of cost.'),
      ],
    };
  },
  check: (q) => {
    const x = val(q, 'Stock in the shop on 1 April 2026, at cost') + val(q, 'Purchases') - val(q, 'Goods returned to suppliers') - val(q, 'Stock in the shop on 31 March 2027, at cost');
    return x * (1 + markOf(q) / 100);
  },
});

const closingHire = figureTemplate({
  id: 'A58.closing-stock-with-customers',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = pickTrade(rng, { taken: true });
    return {
      text: `${pickTrader(rng)} keeps a Hire Purchase Stock Account at hire purchase price. Goods on which instalments of ${rupees(t.takenNotDue)} were not yet due were taken back from customers in the year ended 31 March 2027. What is the closing balance of the account?`,
      tables: [money([[HP.open, t.openHire], [HP.sentCost, t.sentCost], [HP.matured, t.matured], [HP.cash, t.cash]])],
      conventions: [PRICE(t.m)],
      hints: ['Two things lower the balance. Cash is not one of them.'],
      working: [
        { title: 'Goods sent, at price', text: `${rupees(t.sentCost)} + ${t.m}% = ${rupees(t.sent)}` },
        { title: 'Balance', text: `${rupees(t.openHire)} + ${rupees(t.sent)} − ${rupees(t.matured)} − ${rupees(t.takenNotDue)} = ${rupees(t.closeHire)}` },
      ],
      explanation: 'The account holds instalments that are not yet due. An instalment leaves it on falling due, whether it is paid or not.',
      answer: t.closeHire,
      errors: [
        err(t.closeHire + t.takenNotDue, 'Left out the goods taken back.', 'They are no longer with customers.', true),
        err(t.openHire + t.sent - t.cash - t.takenNotDue, 'Deducted the cash received.', 'Instalments leave this account when they fall due. Cash belongs to the debtors.'),
        err(t.closeHire + t.sentCost - t.sent, 'Left the goods sent at cost.', 'The account is kept at hire purchase price.'),
        err((t.closeHire * 100) / (100 + t.m), 'Took off the profit in the price.', 'The account itself shows the price. The profit stands in the Adjustment Account.'),
        err(t.closeHire + 2 * t.takenNotDue, 'Added the goods taken back.', 'They have left the customers.'),
      ].filter((e) => typeof e.value !== 'number' || e.value > 0),
    };
  },
  check: (q) => val(q, HP.open) + val(q, HP.sentCost) * (1 + markOf(q) / 100) - val(q, HP.matured) - (amounts(q)[0] as number),
});

const lossOnTaken = figureTemplate({
  id: 'A58.loss-on-goods-taken-back-in-trading',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const notDue = rng.step(12_000, 40_000, 500);
    const due = rng.step(2000, 9000, 500);
    const got = rng.step(6000, 24_000, 500);
    const value = 500 * Math.round(((notDue + due) * (0.35 + 0.3 * rng.next())) / 500);
    const answer = notDue + due - value;
    if (Math.abs(got - value) < 1000 || answer < 5000) return null;
    return {
      text: `Some customers of ${pickTrader(rng)} stopped paying, and the goods were taken back. They had paid ${rupees(got)}. Instalments of ${rupees(due)} were due but unpaid, and ${rupees(notDue)} more were not yet due. The goods are now worth ${rupees(value)}. What loss on goods taken back is entered in the Hire Purchase Trading Account?`,
      conventions: ['Goods taken back are recorded at all the instalments that were unpaid on them, due or not.'],
      hints: ['What will the trader never receive, and what does the trader get in its place?'],
      working: [
        { title: 'Unpaid', text: `${rupees(due)} + ${rupees(notDue)} = ${rupees(due + notDue)}` },
        { title: 'Loss', text: `${rupees(due + notDue)} − ${rupees(value)} = ${rupees(answer)}` },
      ],
      explanation: 'The trader gives up the unpaid instalments and gets the goods. What the customers have paid is kept and does not enter the loss.',
      answer,
      errors: [
        err(notDue - value, 'Left out the instalments that were due.', 'They will not be received either.', true),
        err(Math.abs(notDue + due - value - got), 'Deducted the instalments received.', 'They were income of the trade before the goods came back.'),
        err(notDue + due, 'Left out the value of the goods.', 'The goods can be sold again.'),
        err(got + notDue + due - value, 'Started from the full price.', 'What was paid has not been lost.'),
        err(notDue - due - value > 0 ? notDue - due - value : value, notDue - due - value > 0 ? 'Deducted the instalments that were due.' : 'Gave the value of the goods.', 'All unpaid instalments are lost, and the goods make good a part.'),
      ].filter((e) => typeof e.value !== 'number' || e.value > 0),
    };
  },
  check: (q) => {
    const [, due = NaN, notDue = NaN, value = NaN] = amounts(q);
    return due + notDue - value;
  },
});

const fullTrading = figureTemplate({
  id: 'A58.trading-profit-with-goods-taken-back',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = pickTrade(rng, { taken: true });
    if (Math.abs(t.openHire - t.closeHire) < 12_000) return null;
    return {
      text: `${pickTrader(rng)} sells sewing machines on hire purchase. In the year ended 31 March 2027 goods were taken back on which instalments of ${rupees(t.takenNotDue)} were not yet due. They are worth ${rupees(t.value)}. No instalment that was due on them is unpaid. What is the profit on hire purchase trading?`,
      tables: [money([[HP.open, t.openHire], [HP.sent, t.sent], [HP.dueOpen, t.openDue], [HP.cash, t.cash], [HP.dueClose, t.closeDue]])],
      conventions: [PRICE(t.m), 'The loss on goods taken back is the instalments not yet due on them, less their value.'],
      hints: ['Find the instalments that fell due, then the closing stock with customers.', 'Profit = loads on opening stock and goods sent, less the load on closing stock and the loss on goods taken back.'],
      working: [
        { title: 'Instalments that fell due', text: `${rupees(t.cash)} + ${rupees(t.closeDue)} − ${rupees(t.openDue)} = ${rupees(t.matured)}` },
        { title: 'Closing stock with customers', text: `${rupees(t.openHire)} + ${rupees(t.sent)} − ${rupees(t.matured)} − ${rupees(t.takenNotDue)} = ${rupees(t.closeHire)}` },
        { title: 'Loads', text: `${rupees(t.load(t.openHire))} + ${rupees(t.load(t.sent))} − ${rupees(t.load(t.closeHire))} = ${rupees(t.profit + t.loss)}` },
        { title: 'Profit', text: `${rupees(t.profit + t.loss)} − loss of ${rupees(t.loss)} = ${rupees(t.profit)}` },
      ],
      explanation: `The loss on goods taken back is ${rupees(t.takenNotDue)} − ${rupees(t.value)} = ${rupees(t.loss)}.`,
      answer: t.profit,
      errors: [
        err(t.profit + t.loss, 'Left out the loss on goods taken back.', 'Their unpaid instalments are lost, and the goods make good only a part.', true),
        err(t.load(t.matured), 'Counted only the profit in the instalments that fell due.', 'The goods taken back have changed the result as well.'),
        err(t.profit - t.load(t.takenNotDue), 'Left the goods taken back in the closing stock with customers.', 'They are no longer with customers, so no reserve is needed on them.'),
        err(t.profit + t.loss - t.takenNotDue, 'Took the whole unpaid price as the loss.', 'The goods came back and have a value.'),
        err((t.matured * t.m) / 100 - t.loss, 'Worked the percentage on the price.', 'It is a percentage of cost.'),
      ].filter((e) => typeof e.value !== 'number' || e.value > 0),
    };
  },
  check: (q) => {
    const [notDue = NaN, value = NaN] = amounts(q);
    const m = markOf(q);
    const matured = val(q, HP.cash) + val(q, HP.dueClose) - val(q, HP.dueOpen);
    // Profit in the instalments that fell due, and the goods back at their value in place of their cost.
    return (matured * m) / (100 + m) + value - (notDue * 100) / (100 + m);
  },
});

// ---------------------------------------------------------------- c7: instalment sale

const netDebtor = figureTemplate({
  id: 'A58.instalment-debtor-in-the-balance-sheet',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickEqualPlan(rng, 3);
    const [a, b] = p.lines as [(typeof p.lines)[0], (typeof p.lines)[0], (typeof p.lines)[0]];
    const x = p.pay[0]!;
    const total = p.cash + p.interest;
    return {
      text: `On 1 April 2026 ${pickSeller(rng)} sells ${pickGoods(rng)} on the instalment system. The total price is ${rupees(total)}: ${rupees(p.down)} on delivery and ${rupees(x)} on 31 March of each of the next three years. The cash price is ${rupees(p.cash)}, and interest is ${p.rate}% a year. The seller debits the buyer with the total price and holds the interest in suspense. After the first instalment, what net asset does the deal show in the seller’s Balance Sheet on 31 March 2027?`,
      conventions: [EVERY_YEAR, 'The balance of Interest Suspense is deducted from the buyer’s balance.'],
      hints: ['Which part of the two later instalments has not been earned yet?'],
      working: [
        { title: 'Buyer’s balance', text: `2 × ${rupees(x)} = ${rupees(2 * x)}` },
        { title: 'Interest of the first year', text: `(${rupees(p.cash)} − ${rupees(p.down)}) × ${p.rate}% = ${rupees(a.interest)}` },
        { title: 'Interest Suspense', text: `${rupees(total)} − ${rupees(p.cash)} − ${rupees(a.interest)} = ${rupees(p.interest - a.interest)}` },
        { title: 'Net', text: `${rupees(2 * x)} − ${rupees(p.interest - a.interest)} = ${rupees(b.open)}` },
      ],
      explanation: 'The net figure is the cash price still owed. Interest of later years has not been earned.',
      answer: b.open,
      errors: [
        err(2 * x, 'Left the interest of later years in the asset.', 'It is held in suspense until it is earned.', true),
        err(2 * x - p.interest, 'Deducted all the interest.', 'The interest of the first year has been earned and moved out of suspense.'),
        err(a.open - x, 'Deducted the instalment without adding the interest of the year.', 'The first instalment paid that interest before it reduced the price.'),
        err(p.cash - x, 'Forgot the sum paid on delivery and the interest.', 'Both change what is owed.'),
        err(2 * x - a.interest, 'Deducted the interest of the first year.', 'That interest has been earned. Deduct what is still in suspense.'),
      ],
    };
  },
  check: (q) => {
    const [total = NaN, down = NaN, x = NaN, cash = NaN] = amounts(q);
    const first = ((cash - down) * (percents(q)[0] as number)) / 100;
    return total - down - x - (total - cash - first);
  },
});

export const figureTemplates: Template[] = [
  lossOnSurrender, resale, agreedValue, reserve, fellDue,
  amountTaken, partialLoss, debtLeft, tradeProfit, sentOut, closingHire, lossOnTaken, netDebtor,
  lossFromTerms, wholeDeal, partialCharge, bySets, fullTrading,
].map(twoMarks);
