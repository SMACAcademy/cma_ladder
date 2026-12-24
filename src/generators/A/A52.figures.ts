/**
 * A52 figure templates: Branch Account at cost and at invoice price, stock and debtors system, losses, final accounts at cost, and
 * goods charged at the wholesale price. Each `check` works the figure again from the printed question.
 */
import { branchYear, costIn, loadIn } from '@/engine/accounting/branch';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, amounts, count, err, figureTemplate, grab, money, percents, rupees, val } from '../C/costing.shared';
import { drawPrice, loadShare, pickCostPlus, pickOffice, pickTerms, pickTown, twoMarks, whole, type Terms } from './A52.shared';

const share = (q: McqQuestion): number => loadShare([q.prompt.text, ...q.conventions].join(' '));
/** 'one-fifth' would hide the working, so the load is shown as parts of the price. */
const part = (t: Terms): string => `${t.price - t.cost} ${t.price - t.cost === 1 ? 'part' : 'parts'} in ${t.price} of the invoice price`;
/** The usual slip with a percentage of load, taken on the wrong base. */
const wrongBase = (x: number, t: Terms): number => (t.words.startsWith('cost') ? (x * t.onCost) / 100 : (x * t.onPrice) / (100 + t.onPrice));
const wrongBaseText = (t: Terms): [string, string] =>
  t.words.startsWith('cost') ? [`Took ${t.onCost}% of the invoice price.`, 'The percentage is on cost, and the invoice price is larger than cost.'] : [`Took the load as ${t.onPrice}% of cost.`, 'The percentage is on the invoice price itself.'];

const OPEN = 'Branch stock on 1 April 2026, at invoice price';
const CLOSE = 'Branch stock on 31 March 2027, at invoice price';
const SENT = 'Goods sent to the branch, at invoice price';
const BACK = 'Goods returned by the branch, at invoice price';

// ---------------------------------------------------------------- c3: the load

const reserve = figureTemplate({
  id: 'A52.reserve-on-closing-branch-stock',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const t = pickTerms(rng);
    const [open, close] = [drawPrice(rng, 24_000, 90_000, t), drawPrice(rng, 24_000, 90_000, t)];
    const answer = loadIn(close, t);
    const [slip, why] = wrongBaseText(t);
    if (open === close) return null;
    return {
      text: `${pickOffice(rng)} invoices goods to its ${pickTown(rng)} branch at ${t.words}. At invoice price, the branch stock was ${rupees(open)} on 1 April 2026 and ${rupees(close)} on 31 March 2027. What stock reserve is needed on 31 March 2027?`,
      hints: ['Write cost, load and invoice price as parts of a whole.'],
      working: [
        { title: 'Load', text: part(t) },
        { title: 'Reserve', text: `${rupees(close)} × ${t.price - t.cost} ÷ ${t.price} = ${rupees(answer)}` },
      ],
      explanation: 'The reserve takes the profit not yet earned out of the closing stock, and brings the stock down to cost.',
      answer,
      errors: [
        err(wrongBase(close, t), slip, why, true),
        err(costIn(close, t), 'Gave the cost of the stock.', 'The reserve is what stands above cost.'),
        err(loadIn(open, t), 'Worked on the opening stock.', 'That reserve is released this year. A new one is needed for the closing stock.'),
        err(Math.abs(answer - loadIn(open, t)), 'Gave the change in the reserve.', 'The question asks for the whole reserve on the last day.'),
        err(answer + loadIn(open, t), 'Added the loads of both stocks.', 'The opening stock is no longer there.'),
      ],
    };
  },
  check: (q) => (amounts(q)[1] as number) * share(q),
});

/** A year of a branch at invoice price, with loads in whole hundreds. */
function pickYear(rng: Rng, t: Terms) {
  const open = drawPrice(rng, 30_000, 70_000, t);
  const close = drawPrice(rng, 30_000, 70_000, t);
  const sent = drawPrice(rng, 2_00_000, 4_00_000, t);
  const back = drawPrice(rng, 5000, 16_000, t);
  return { open, close, sent, back, sold: open + sent - back - close };
}

const profitAtInvoice = figureTemplate({
  id: 'A52.branch-profit-with-goods-at-invoice-price',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = pickTerms(rng);
    const y = pickYear(rng, t);
    const [d0, d1] = [rng.step(16_000, 40_000, 500), rng.step(16_000, 40_000, 500)];
    const spent = 500 * Math.round((loadIn(y.sold, t) * (0.25 + 0.4 * rng.next())) / 500);
    const lost = rng.step(500, 3000, 100);
    const result = branchYear({ pricing: t, openStock: y.open, sent: y.sent, returned: y.back, cashSales: y.sold, creditSales: 0, badDebts: lost, expenses: spent });
    const remitted = y.sold + d0 - d1 - lost;
    const answer = result.net;
    if (result.closeStock !== y.close || !whole(answer) || answer < 12_000 || y.open === y.close) return null;
    const [r0, r1, lSent, lBack] = [y.open, y.close, y.sent, y.back].map((x) => loadIn(x, t)) as [number, number, number, number];
    return {
      text: `${pickOffice(rng)} keeps a Branch Account for its ${pickTown(rng)} branch by the debtors system. Goods are invoiced to the branch at ${t.words}. What is the profit of the branch for the year ended 31 March 2027?`,
      tables: [money([[OPEN, y.open], ['Branch debtors on 1 April 2026', d0], [SENT, y.sent], [BACK, y.back], ['Cash sent to the branch for expenses, all spent', spent], ['Cash received from the branch', remitted], ['Bad debts written off at the branch', lost], [CLOSE, y.close], ['Branch debtors on 31 March 2027', d1]])],
      hints: ['Enter the goods at invoice price. Then take out four loads.'],
      working: [
        { title: 'Credit side', text: `Received ${rupees(remitted)}, returned ${rupees(y.back)}, closing assets ${rupees(y.close + d1)}, loads on opening stock ${rupees(r0)} and on goods sent ${rupees(lSent)}` },
        { title: 'Debit side', text: `Opening assets ${rupees(y.open + d0)}, goods ${rupees(y.sent)}, expenses ${rupees(spent)}, loads on returns ${rupees(lBack)} and on closing stock ${rupees(r1)}` },
        { title: 'Profit', text: `${rupees(remitted + y.back + y.close + d1 + r0 + lSent)} − ${rupees(y.open + d0 + y.sent + spent + lBack + r1)} = ${rupees(answer)}` },
      ],
      explanation: 'Every figure for goods is at invoice price, so each has a load to be taken out on the other side. The bad debts are not entered: the closing debtors are smaller by them.',
      answer,
      errors: [
        err(answer + r1, 'Left out the load in the closing stock.', 'That profit has not been earned yet.', true),
        err(answer - lost, 'Deducted the bad debts as well.', 'The closing debtors are already smaller by them.'),
        err(answer + lBack, 'Left out the load in the goods returned.', 'The return was credited at invoice price, which is above cost.'),
        err(answer - r0, 'Left out the load in the opening stock.', 'The opening stock was debited at invoice price.'),
        err(answer - r0 + r1 - (r0 - r1), 'Turned the two stock reserves round.', 'The opening reserve is credited and the closing reserve is debited.'),
        err(answer - costIn(y.back, t), 'Left out the goods returned by the branch.', 'The branch no longer has them, so it is given credit for them.'),
      ],
    };
  },
  check: (q) => {
    const cost = 1 - share(q);
    const goods = (val(q, OPEN) + val(q, SENT) - val(q, BACK) - val(q, CLOSE)) * cost;
    const debts = val(q, 'Branch debtors on 31 March 2027') - val(q, 'Branch debtors on 1 April 2026');
    return val(q, 'Cash received from the branch') + debts - goods - val(q, 'Cash sent to the branch for expenses, all spent');
  },
});

// ---------------------------------------------------------------- c2: debtors system at cost

const D = {
  open: 'Branch debtors on 1 April 2026', cash: 'Cash sales', credit: 'Credit sales', got: 'Received from debtors', discount: 'Discount allowed', bad: 'Bad debts written off',
  back: 'Goods returned by customers to the branch', direct: 'Goods returned by customers straight to the head office',
} as const;
const debtors = figureTemplate({
  id: 'A52.closing-debtors-of-the-branch',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const open = rng.step(18_000, 45_000, 500);
    const cash = rng.step(40_000, 90_000, 1000);
    const credit = rng.step(1_20_000, 2_40_000, 1000);
    const discount = rng.step(1000, 3500, 100);
    const bad = rng.step(800, 3000, 100);
    const back = rng.step(2000, 7000, 500);
    const direct = rng.step(1500, 6000, 500);
    const answer = rng.step(20_000, 50_000, 500);
    const got = open + credit - discount - bad - back - direct - answer;
    if (discount === bad || back === direct || got < 80_000) return null;
    return {
      text: `The head office of ${pickOffice(rng)} needs the closing debtors of its ${pickTown(rng)} branch to complete the Branch Account. What do customers of the branch owe on 31 March 2027?`,
      tables: [money([[D.open, open], [D.cash, cash], [D.credit, credit], [D.got, got], [D.discount, discount], [D.bad, bad], [D.back, back], [D.direct, direct]])],
      hints: ['Write a memorandum account for the debtors.'],
      working: [
        { title: 'Added', text: `${rupees(open)} + ${rupees(credit)} = ${rupees(open + credit)}` },
        { title: 'Taken off', text: `${rupees(got)} + ${rupees(discount)} + ${rupees(bad)} + ${rupees(back)} + ${rupees(direct)} = ${rupees(open + credit - answer)}` },
        { title: 'Closing debtors', text: rupees(answer) },
      ],
      explanation: 'A customer who sends goods back owes less, whether the goods go to the branch or to the head office.',
      answer,
      errors: [
        err(answer + direct, 'Left out the goods that went straight to the head office.', 'The customer has given them back and owes that much less.', true),
        err(answer + discount + bad, 'Left out the discount and the bad debts.', 'Neither sum will be received any more.'),
        err(answer - open, 'Left out the opening debtors.', 'They owed this sum before the year began.'),
        err(answer - discount, 'Deducted the discount twice.', 'It is taken off once, beside the cash received.'),
        err(answer + 2 * back, 'Added the goods returned to the branch.', 'A return makes the debt smaller.'),
        err(answer - back - direct, 'Deducted the returns twice.', 'Each return is taken off once.'),
      ],
    };
  },
  check: (q) => val(q, D.open) + val(q, D.credit) - val(q, D.got) - val(q, D.discount) - val(q, D.bad) - val(q, D.back) - val(q, D.direct),
});

const imprest = figureTemplate({
  id: 'A52.cash-sent-to-restore-the-imprest',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const fixed = rng.step(6000, 12_000, 1000);
    const [post, clean, fares] = [rng.step(600, 2000, 50), rng.step(500, 1800, 50), rng.step(700, 2400, 50)] as [number, number, number];
    const scrap = rng.step(150, 700, 50);
    const spent = post + clean + fares;
    const answer = spent - scrap;
    const left = fixed - answer;
    if (left < 800 || Math.abs(left - answer) < 300) return null;
    return {
      text: `${pickOffice(rng)} allows its ${pickTown(rng)} branch a petty cash imprest of ${rupees(fixed)}. In March the branch paid ${rupees(post)} for postage, ${rupees(clean)} for cleaning and ${rupees(fares)} for fares from the petty cash, and put in ${rupees(scrap)} from the sale of old boxes. The imprest is restored on 31 March. How much does the head office send?`,
      conventions: ['The petty cash stood at the imprest amount on 1 March.'],
      hints: ['How much is in the box, and how much should be?'],
      working: [
        { title: 'In the box', text: `${rupees(fixed)} − ${rupees(spent)} + ${rupees(scrap)} = ${rupees(left)}` },
        { title: 'To be sent', text: `${rupees(fixed)} − ${rupees(left)} = ${rupees(answer)}` },
      ],
      explanation: 'The head office sends what brings the box back to the fixed sum. Only this sum is debited to the Branch Account.',
      answer,
      errors: [
        err(left, 'Gave the cash that is left in the box.', 'The head office sends the difference up to the fixed sum.', true),
        err(spent, 'Left out the money from the old boxes.', 'It is in the box already.'),
        err(spent + scrap, 'Added the money from the old boxes to the expenses.', 'It was received and not spent.'),
        err(fixed, 'Sent the whole imprest again.', 'A part of it is still in the box.'),
        err(answer - fares, 'Left out the fares.', 'They were paid from the petty cash as well.'),
      ],
    };
  },
  check: (q) => {
    const [, a = NaN, b = NaN, c = NaN, scrap = NaN] = amounts(q);
    return a + b + c - scrap;
  },
});

const P = {
  s0: 'Stock on 1 April 2026', d0: 'Debtors on 1 April 2026', p0: 'Petty cash on 1 April 2026', sent: 'Goods sent to the branch', back: 'Goods returned by the branch', costs: 'Rent and salaries paid by the head office', petty: 'Petty cash sent by the head office',
  spent: 'Petty expenses paid by the branch', bad: 'Bad debts written off', got: 'Cash received from the branch', s1: 'Stock on 31 March 2027', d1: 'Debtors on 31 March 2027', p1: 'Petty cash on 31 March 2027',
} as const;
const profitAtCost = figureTemplate({
  id: 'A52.branch-profit-with-goods-at-cost',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [s0, s1] = [rng.step(20_000, 50_000, 1000), rng.step(20_000, 50_000, 1000)];
    const [d0, d1] = [rng.step(12_000, 35_000, 500), rng.step(12_000, 35_000, 500)];
    const [p0, p1] = [rng.step(500, 2000, 100), rng.step(500, 2000, 100)];
    const spent = rng.step(2000, 6000, 100);
    const petty = spent + p1 - p0;
    const sent = rng.step(1_50_000, 3_00_000, 5000);
    const back = rng.step(3000, 9000, 500);
    const bad = rng.step(700, 3000, 100);
    const costs = rng.step(20_000, 40_000, 1000);
    const sold = s0 + sent - back - s1;
    const sales = 1000 * Math.round((sold * (1.25 + 0.2 * rng.next())) / 1000);
    const got = sales + d0 - d1 - bad;
    const answer = sales - sold - costs - spent - bad;
    if (petty < 500 || answer < 10_000 || s0 === s1 || d0 === d1) return null;
    return {
      text: `${pickOffice(rng)} sends goods to its ${pickTown(rng)} branch at cost and keeps a Branch Account by the debtors system. From the figures of the year ended 31 March 2027, what is the profit of the branch?`,
      tables: [money([[P.s0, s0], [P.d0, d0], [P.p0, p0], [P.sent, sent], [P.back, back], [P.costs, costs], [P.petty, petty], [P.spent, spent], [P.bad, bad], [P.got, got], [P.s1, s1], [P.d1, d1], [P.p1, p1]])],
      hints: ['Two of the figures do not belong in the Branch Account.'],
      working: [
        { title: 'Debit side', text: `Opening assets ${rupees(s0 + d0 + p0)}, goods ${rupees(sent)}, cash ${rupees(costs + petty)}` },
        { title: 'Credit side', text: `Received ${rupees(got)}, goods returned ${rupees(back)}, closing assets ${rupees(s1 + d1 + p1)}` },
        { title: 'Profit', text: `${rupees(got + back + s1 + d1 + p1)} − ${rupees(s0 + d0 + p0 + sent + costs + petty)} = ${rupees(answer)}` },
      ],
      explanation: 'Petty expenses and bad debts are not entered. The closing petty cash and the closing debtors are smaller by them, and so the profit is too.',
      answer,
      errors: [
        err(answer - spent - bad, 'Deducted the petty expenses and the bad debts as well.', 'The closing balances have already taken them in.', true),
        err(answer - back, 'Left out the goods returned by the branch.', 'The head office has them again, so they are credited.'),
        err(answer - spent, 'Deducted the petty expenses as well.', 'The head office has already debited the petty cash that it sent.'),
        err(answer + petty, 'Left out the petty cash sent.', 'The branch received this money from the head office.'),
        err(answer + s0 - s1, 'Turned the opening and closing stock round.', 'What the branch had at the start is debited, and what it has at the end is credited.'),
        err(answer + d0 + p0 - d1 - p1, 'Left out debtors and petty cash.', 'They are assets of the branch at both ends of the year.'),
      ],
    };
  },
  check: (q) => {
    const v = (k: keyof typeof P) => val(q, P[k]);
    const sales = v('got') + v('d1') - v('d0') + v('bad');
    return sales - (v('s0') + v('sent') - v('back') - v('s1')) - v('costs') - v('spent') - v('bad');
  },
});

// ---------------------------------------------------------------- c4: stock and debtors system

/** What credit customers pay above the invoice price, with figures that divide. */
const PREMIUMS = [10, 20, 25] as const;
const CASH = 'Cash sales, at invoice price';

const closingStock = figureTemplate({
  id: 'A52.closing-stock-when-credit-prices-are-higher',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = rng.pick(PREMIUMS);
    const open = rng.step(24_000, 60_000, 1000);
    const sent = rng.step(2_00_000, 3_50_000, 5000);
    const back = rng.step(3000, 9000, 500);
    const cash = rng.step(50_000, 1_20_000, 1000);
    const answer = rng.step(20_000, 60_000, 1000);
    const goods = open + sent - back - cash - answer;
    const credit = (goods * (100 + p)) / 100;
    if (goods < 60_000 || !whole(credit) || credit % 100 !== 0) return null;
    return {
      text: `The ${pickTown(rng)} branch of ${pickOffice(rng)} gets its goods at invoice price. Cash customers pay the invoice price, and credit customers pay ${p}% more than the invoice price. The head office keeps a Branch Stock Account at invoice price. What should the closing stock of the branch be, at invoice price?`,
      tables: [money([[OPEN, open], [SENT, sent], [BACK, back], [CASH, cash], ['Credit sales, at the prices charged', credit]])],
      conventions: ['There was no shortage, surplus or loss of goods.'],
      hints: ['At which price did the goods sold on credit come into the account?'],
      working: [
        { title: 'Credit sales at invoice price', text: `${rupees(credit)} × 100 ÷ ${100 + p} = ${rupees(goods)}` },
        { title: 'Closing stock', text: `${rupees(open)} + ${rupees(sent)} − ${rupees(back)} − ${rupees(cash)} − ${rupees(goods)} = ${rupees(answer)}` },
      ],
      explanation: `The extra ${rupees(credit - goods)} is profit and not goods. It is debited to Branch Stock and credited to Branch Adjustment.`,
      answer,
      errors: [
        err(open + sent - back - cash - credit, 'Deducted the credit sales at the prices charged.', 'The goods went into the account at invoice price, so they leave it at invoice price.', true),
        err(open + sent - back - cash - (credit * (100 - p)) / 100, `Took ${p}% off the credit sales.`, `The invoice price is 100 and the price charged is ${100 + p}.`),
        err(answer + back, 'Left out the goods returned to the head office.', 'They are no longer at the branch.'),
        err(answer + credit - goods, 'Added the extra price to the closing stock.', 'It is a profit on goods that have been sold.'),
        err(answer - open, 'Left out the opening stock.', 'These goods were at the branch to be sold.'),
      ],
    };
  },
  check: (q) => {
    const p = percents(q)[0] as number;
    return val(q, OPEN) + val(q, SENT) - val(q, BACK) - val(q, CASH) - val(q, 'Credit sales, at the prices charged') / (1 + p / 100);
  },
});

const grossProfit = figureTemplate({
  id: 'A52.gross-profit-from-branch-adjustment',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = pickTerms(rng);
    const y = pickYear(rng, t);
    const normal = drawPrice(rng, 2000, 7000, t);
    const sold = y.sold - normal;
    const r = branchYear({ pricing: t, openStock: y.open, sent: y.sent, returned: y.back, cashSales: sold, creditSales: 0, normalLoss: normal });
    const answer = r.gross;
    const [r0, r1, l] = [loadIn(y.open, t), loadIn(y.close, t), loadIn(y.sent - y.back, t)];
    if (r.closeStock !== y.close || !whole(answer) || answer < 15_000 || y.open === y.close) return null;
    return {
      text: `Goods are invoiced to a branch of ${pickOffice(rng)} at ${t.words}, and are sold at the invoice price. The accounts are kept by the stock and debtors system. What gross profit does the Branch Adjustment Account show for the year ended 31 March 2027?`,
      tables: [money([[OPEN, y.open], [SENT, y.sent], [BACK, y.back], ['Normal loss of goods at the branch, at invoice price', normal], [CLOSE, y.close]])],
      conventions: ['The normal loss is charged in full to the Branch Adjustment Account.'],
      hints: ['Collect the loads first. The normal loss is charged at its whole figure.'],
      working: [
        { title: 'Loads credited', text: `Opening stock ${rupees(r0)}, goods sent less returned ${rupees(l)}` },
        { title: 'Debited', text: `Load in closing stock ${rupees(r1)}, normal loss ${rupees(normal)}` },
        { title: 'Gross profit', text: `${rupees(r0 + l)} − ${rupees(r1 + normal)} = ${rupees(answer)}` },
      ],
      explanation: 'The load in the goods lost was credited with the goods sent. The whole invoice price is charged, which takes out that load and the cost as well.',
      answer,
      errors: [
        err(answer + costIn(normal, t), 'Charged only the load of the normal loss.', 'Its cost is a burden on the gross profit too, as the question says.', true),
        err(answer + normal, 'Left out the normal loss.', 'These goods were never sold, though their load was credited.'),
        err(answer + loadIn(y.back, t), 'Took the load on the goods returned as earned.', 'These goods are with the head office again.'),
        err(answer - 2 * (r0 - r1), 'Turned the two stock reserves round.', 'The opening load is credited, and the closing load is debited.'),
        err(answer + loadIn(normal, t), 'Charged only the cost of the normal loss.', 'Its load was credited with the goods sent and has to be taken out.'),
        err(answer - r0, 'Left out the load in the opening stock.', 'These goods have been sold this year.'),
      ],
    };
  },
  check: (q) => {
    const m = share(q);
    const normal = val(q, 'Normal loss of goods at the branch, at invoice price');
    const sold = val(q, OPEN) + val(q, SENT) - val(q, BACK) - normal - val(q, CLOSE);
    return sold * m - normal * (1 - m);
  },
});

const netProfit = figureTemplate({
  id: 'A52.net-profit-with-a-shortage-and-dearer-credit-sales',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = pickCostPlus(rng);
    const p = rng.pick(PREMIUMS);
    const open = drawPrice(rng, 30_000, 60_000, t);
    const sent = drawPrice(rng, 2_00_000, 3_50_000, t);
    const close = drawPrice(rng, 25_000, 60_000, t);
    const short = drawPrice(rng, 2000, 8000, t);
    const cash = 1000 * rng.int(50, 110);
    const goods = open + sent - close - short - cash;
    const credit = (goods * (100 + p)) / 100;
    const extra = credit - goods;
    const costs = rng.step(12_000, 30_000, 500);
    const r = branchYear({ pricing: t, openStock: open, sent, cashSales: cash, creditSales: credit, excess: extra, abnormalLoss: short, expenses: costs });
    const answer = r.net;
    if (goods < 60_000 || credit % 100 !== 0 || !whole(answer, r.gross) || answer < 12_000 || r.closeStock !== close) return null;
    return {
      text: `${pickOffice(rng)} invoices goods to its ${pickTown(rng)} branch at ${t.words}. The branch sells for cash at the invoice price, and on credit at ${p}% above the invoice price. The accounts are kept by the stock and debtors system. After stock has been counted, what is the net profit of the branch for the year ended 31 March 2027?`,
      tables: [money([[OPEN, open], [SENT, sent], [CASH, cash], ['Credit sales, at the prices charged', credit], ['Branch expenses', costs], ['Branch stock counted on 31 March 2027, at invoice price', close]])],
      conventions: ['Any shortage is not a normal loss.'],
      hints: ['Is all the stock there? Compare the account with the count, at invoice price.'],
      working: [
        { title: 'Goods sold on credit, at invoice price', text: `${rupees(credit)} × 100 ÷ ${100 + p} = ${rupees(goods)}` },
        { title: 'Shortage at invoice price', text: `${rupees(open + sent)} − ${rupees(cash + goods)} − ${rupees(close)} = ${rupees(short)}, which cost ${rupees(costIn(short, t))}` },
        { title: 'Gross profit', text: `Load in goods sold ${rupees(loadIn(cash + goods, t))} + extra on credit sales ${rupees(extra)} = ${rupees(r.gross)}` },
        { title: 'Net profit', text: `${rupees(r.gross)} − ${rupees(costIn(short, t))} − ${rupees(costs)} = ${rupees(answer)}` },
      ],
      explanation: 'The Branch Adjustment Account gives the profit on goods sold. The cost of the goods that are missing and the expenses are charged after that.',
      answer,
      errors: [
        err(answer - loadIn(short, t), 'Charged the shortage at invoice price.', 'The business has lost what the goods cost. The load was never earned.', true),
        err(answer + costIn(short, t), 'Did not charge the goods that are missing.', 'Their cost is a loss of the year.'),
        err(answer - extra, 'Left out what credit customers pay above the invoice price.', 'It is a further profit of the branch.'),
        err(answer + costs, 'Left out the expenses.', 'The question asks for net profit.'),
        err(answer + short, 'Added the load of the missing goods to the profit, and did not charge their cost.', 'They brought in nothing.'),
        err(answer - extra - loadIn(short, t), 'Left out the extra on credit sales and charged the shortage at invoice price.', 'Extra profit is counted, and a shortage is charged at cost.'),
      ],
    };
  },
  check: (q) => {
    const m = share(q);
    const cost = (val(q, OPEN) + val(q, SENT) - val(q, 'Branch stock counted on 31 March 2027, at invoice price')) * (1 - m);
    return val(q, CASH) + val(q, 'Credit sales, at the prices charged') - cost - val(q, 'Branch expenses');
  },
});

const directReturn = figureTemplate({
  id: 'A52.goods-returned-straight-to-the-head-office',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = pickCostPlus(rng);
    const p = rng.pick(PREMIUMS);
    const sent = drawPrice(rng, 60_000, 1_40_000, t);
    const [byBranch, direct] = [drawPrice(rng, 4000, 12_000, t), drawPrice(rng, 3000, 10_000, t)];
    const charged = (direct * (100 + p)) / 100;
    const answer = sent - byBranch - direct;
    if (!whole(charged) || byBranch === direct) return null;
    return {
      text: `Goods are invoiced to the ${pickTown(rng)} branch of ${pickOffice(rng)} at ${t.words}. The branch sells on credit at ${p}% above the invoice price. In one month the head office sent goods invoiced at ${rupees(sent)}. The branch returned goods invoiced at ${rupees(byBranch)}. A customer of the branch, who had been charged ${rupees(charged)} for some goods, sent them straight to the head office. What is the balance of the Goods Sent to Branch Account, before the load is taken out?`,
      hints: ['At which price are goods recorded in this account?'],
      working: [
        { title: 'Goods from the customer, at invoice price', text: `${rupees(charged)} × 100 ÷ ${100 + p} = ${rupees(direct)}` },
        { title: 'Balance', text: `${rupees(sent)} − ${rupees(byBranch)} − ${rupees(direct)} = ${rupees(answer)}` },
      ],
      explanation: `It is as if the goods had come back to the branch and had then been sent on. The customer is credited with ${rupees(charged)}, and the extra of ${rupees(charged - direct)} is taken out of the profit.`,
      answer,
      errors: [
        err(sent - byBranch - charged, 'Deducted the price charged to the customer.', 'The account holds goods at invoice price, whoever sends them back.', true),
        err(sent - byBranch, 'Left out the goods from the customer.', 'The head office has them again, just as if the branch had returned them.'),
        err(sent - byBranch - (charged * (100 - p)) / 100, `Took ${p}% off the price charged.`, `The invoice price is 100 parts out of ${100 + p}.`),
        err(sent - byBranch - (charged * (100 + p)) / 100, `Added ${p}% to the price charged.`, 'The price charged is already above the invoice price.'),
        err(sent - byBranch - costIn(direct, t), 'Deducted the goods from the customer at cost.', 'The load of the whole account is taken out later in one sum.'),
        err(sent - direct, 'Left out the goods returned by the branch.', 'These have gone back to the head office too.'),
        err(sent - byBranch + direct, 'Added the goods from the customer.', 'They are goods that came back.'),
      ],
    };
  },
  check: (q) => {
    const [sent = NaN, back = NaN, charged = NaN] = amounts(q);
    return sent - back - (charged * 100) / (100 + grab(q, /on credit at (\d+)% above/));
  },
});

// ---------------------------------------------------------------- c5: losses

const FOUND = 'Branch stock counted on 31 March 2027, at invoice price';
const shortage = figureTemplate({
  id: 'A52.charge-for-goods-found-short',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = pickTerms(rng);
    const y = pickYear(rng, t);
    const short = drawPrice(rng, 4000, 14_000, t);
    const returned = drawPrice(rng, 3000, 9000, t);
    const sales = y.sold - short + returned;
    const answer = costIn(short, t);
    const book = y.close + short;
    if (Math.abs(returned - short) < 500) return null;
    return {
      text: `Goods are invoiced to a branch of ${pickOffice(rng)} at ${t.words} and are sold at the invoice price. The accounts are kept by the stock and debtors system. The stock is counted at the year-end. How much is charged to the Branch Profit and Loss Account for goods found short?`,
      tables: [money([[OPEN, y.open], [SENT, y.sent], [BACK, y.back], ['Sales of the branch', sales], ['Goods brought back to the branch by customers, at invoice price', returned], [FOUND, y.close]])],
      conventions: ['The shortage is not a normal loss.'],
      hints: ['Find the shortage at invoice price. Then ask what the business has lost.'],
      working: [
        { title: 'Stock by the account', text: `${rupees(y.open)} + ${rupees(y.sent)} + ${rupees(returned)} − ${rupees(y.back)} − ${rupees(sales)} = ${rupees(book)}` },
        { title: 'Shortage at invoice price', text: `${rupees(book)} − ${rupees(y.close)} = ${rupees(short)}` },
        { title: 'Cost', text: `${rupees(short)} × ${t.cost} ÷ ${t.price} = ${rupees(answer)}` },
      ],
      explanation: `The load of ${rupees(short - answer)} is charged to Branch Adjustment, as it was credited there with the goods sent.`,
      answer,
      errors: [
        err(short, 'Charged the shortage at invoice price.', 'Only the cost is lost. The load goes to Branch Adjustment.', true),
        err(short - answer, 'Charged the load.', 'The load goes to Branch Adjustment. The cost goes to Branch Profit and Loss.'),
        err(Math.abs(costIn(short - returned, t)), 'Left out the goods that customers brought back.', 'They were in the branch stock again.'),
        err(costIn(short + y.back, t), 'Left out the goods returned to the head office.', 'They are not missing. The head office has them.'),
        err(short - wrongBase(short, t), ...wrongBaseText(t)),
      ],
    };
  },
  check: (q) => {
    const book = val(q, OPEN) + val(q, SENT) - val(q, BACK) - val(q, 'Sales of the branch') + val(q, 'Goods brought back to the branch by customers, at invoice price');
    return (book - val(q, FOUND)) * (1 - share(q));
  },
});

const fire = figureTemplate({
  id: 'A52.loss-by-fire-after-the-claim',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = pickTerms(rng);
    const lost = drawPrice(rng, 30_000, 90_000, t);
    const cost = costIn(lost, t);
    const claim = 500 * Math.round((cost * (0.35 + 0.35 * rng.next())) / 500);
    const answer = cost - claim;
    const [slip, why] = wrongBaseText(t);
    return {
      text: `Goods invoiced at ${rupees(lost)} were destroyed by fire at the ${pickTown(rng)} branch of ${pickOffice(rng)}. Goods are invoiced to the branch at ${t.words}. The insurer admitted a claim for ${rupees(claim)}. What is the net loss charged to profit and loss?`,
      hints: ['How much had these goods cost the business?'],
      working: [
        { title: 'Cost of the goods', text: `${rupees(lost)} × ${t.cost} ÷ ${t.price} = ${rupees(cost)}` },
        { title: 'Net loss', text: `${rupees(cost)} − ${rupees(claim)} = ${rupees(answer)}` },
      ],
      explanation: `The load of ${rupees(lost - cost)} goes to Branch Adjustment. It was a profit hoped for, and not money spent.`,
      answer,
      errors: [
        err(lost - claim, 'Set the claim against the invoice price.', 'The load is not a loss. It goes to Branch Adjustment.', true),
        err(cost, 'Left out the claim.', 'The insurer makes good a part of the cost.'),
        err(lost - wrongBase(lost, t) - claim, slip, why),
        err(claim, 'Gave the claim.', 'The loss is what the insurer does not pay.'),
        err(lost - cost, 'Gave the load in the goods.', 'The question asks for the cost that is not made good.'),
      ],
    };
  },
  check: (q) => {
    const [lost = NaN, claim = NaN] = amounts(q);
    return lost * (1 - share(q)) - claim;
  },
});

// ---------------------------------------------------------------- c6: final accounts at cost

const tradingAtCost = figureTemplate({
  id: 'A52.gross-profit-in-a-branch-trading-account-at-cost',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = pickTerms(rng);
    const y = pickYear(rng, t);
    const burnt = drawPrice(rng, 4000, 14_000, t);
    const goods = y.sold - burnt;
    const sales = goods + 500 * Math.round((goods * (0.03 + 0.09 * rng.next())) / 500);
    const answer = sales - costIn(goods, t);
    return {
      text: `Goods are invoiced to a branch of ${pickOffice(rng)} at ${t.words}. The head office draws up a Branch Trading Account **at cost** for the year ended 31 March 2027. What gross profit does it show?`,
      tables: [money([[OPEN, y.open], [SENT, y.sent], [BACK, y.back], ['Sales of the branch, at the prices charged', sales], ['Goods burnt at the branch, at invoice price', burnt], [CLOSE, y.close]])],
      conventions: ['Goods burnt are credited to the Branch Trading Account at cost.'],
      hints: ['Bring every figure for goods down to cost. Which figure is not one of these?'],
      working: [
        { title: 'Goods sold, at invoice price', text: `${rupees(y.open)} + ${rupees(y.sent)} − ${rupees(y.back)} − ${rupees(burnt)} − ${rupees(y.close)} = ${rupees(goods)}` },
        { title: 'At cost', text: `${rupees(goods)} × ${t.cost} ÷ ${t.price} = ${rupees(costIn(goods, t))}` },
        { title: 'Gross profit', text: `${rupees(sales)} − ${rupees(costIn(goods, t))} = ${rupees(answer)}` },
      ],
      explanation: 'Sales are what customers paid and are left as they are. Stocks, goods sent, returns and goods burnt all lose their load.',
      answer,
      errors: [
        err(answer - costIn(burnt, t), 'Left the goods burnt in the cost of sales.', 'They were not sold. Their cost is charged further down.', true),
        err(answer - costIn(y.back, t), 'Left out the goods returned to the head office.', 'The branch does not have to answer for these any more.'),
        err(sales - goods, 'Left all the goods at invoice price.', 'The question asks for an account at cost.'),
        err(answer + loadIn(y.close, t), 'Left the closing stock at invoice price.', 'It would count a profit that has not been earned.'),
        err(answer - loadIn(y.open, t), 'Left the opening stock at invoice price.', 'It has a load like the other goods.'),
        err(answer + costIn(burnt, t), 'Credited the goods burnt twice.', 'They leave the account once, at cost.'),
      ],
    };
  },
  check: (q) => {
    const goods = val(q, OPEN) + val(q, SENT) - val(q, BACK) - val(q, 'Goods burnt at the branch, at invoice price') - val(q, CLOSE);
    return val(q, 'Sales of the branch, at the prices charged') - goods * (1 - share(q));
  },
});

const N = { open: 'Net assets at the branch on 1 April 2026', sent: 'Goods sent to the branch, at cost', back: 'Goods returned by the branch, at cost', costs: 'Branch expenses paid by the head office', got: 'Cash received from the branch', profit: 'Net profit shown by the Branch Profit and Loss Account', wear: 'Depreciation of branch furniture, already charged in that account' } as const;
const balance = figureTemplate({
  id: 'A52.balance-of-a-personal-branch-account',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const open = rng.step(40_000, 90_000, 1000);
    const sent = rng.step(1_40_000, 2_60_000, 1000);
    const back = rng.step(3000, 9000, 500);
    const costs = rng.step(18_000, 40_000, 500);
    const profit = rng.step(20_000, 48_000, 500);
    const wear = rng.step(1500, 6000, 500);
    const answer = rng.step(45_000, 95_000, 1000);
    const got = open + sent - back + costs + profit - answer;
    return {
      text: `${pickOffice(rng)} uses the final accounts system for its ${pickTown(rng)} branch, so the Branch Account is a personal account. The furniture is recorded in the branch assets. What balance does the Branch Account show on 31 March 2027, after the profit has been entered?`,
      tables: [money([[N.open, open], [N.sent, sent], [N.back, back], [N.costs, costs], [N.got, got], [N.profit, profit], [N.wear, wear]])],
      hints: ['What has the branch been given, and what has it given back?'],
      working: [
        { title: 'Debit side', text: `${rupees(open)} + ${rupees(sent)} + ${rupees(costs)} + ${rupees(profit)} = ${rupees(open + sent + costs + profit)}` },
        { title: 'Credit side', text: `${rupees(got)} + ${rupees(back)} = ${rupees(got + back)}` },
        { title: 'Balance', text: rupees(answer) },
      ],
      explanation: 'The balance is the net assets at the branch on that day. The depreciation has made the profit smaller, and needs no entry of its own here.',
      answer,
      errors: [
        err(answer - wear, 'Deducted the depreciation again.', 'The net profit has already borne it.', true),
        err(answer - profit, 'Left out the profit.', 'The profit belongs to the head office, so the branch has more to answer for.'),
        err(answer + back, 'Left out the goods returned.', 'The branch has given these back.'),
        err(answer - costs, 'Left out the expenses paid by the head office.', 'This was money spent for the branch. The profit is what remains after it.'),
        err(answer + 2 * back, 'Added the goods returned.', 'The branch no longer has them.'),
        err(answer + wear, 'Added the depreciation back.', 'The furniture at the branch is worth less by it.'),
      ],
    };
  },
  check: (q) => val(q, N.open) + val(q, N.sent) + val(q, N.costs) + val(q, N.profit) - val(q, N.back) - val(q, N.got),
});

// ---------------------------------------------------------------- c7: wholesale price

const wholeBusiness = figureTemplate({
  id: 'A52.profit-of-the-whole-business',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const cost = rng.step(100, 400, 20);
    const [w, r] = rng.pick([[20, 50], [25, 50], [25, 60], [30, 60], [40, 70], [40, 75]] as const);
    const [dealer, retail] = [(cost * (100 + w)) / 100, (cost * (100 + r)) / 100];
    const sent = rng.step(600, 1400, 100);
    const sold = sent - rng.step(100, 300, 20);
    const own = rng.step(500, 1600, 100);
    const left = sent - sold;
    const [a, b] = [dealer - cost, retail - cost];
    const answer = own * a + sold * b;
    if (!whole(dealer, retail) || own === sold) return null;
    return {
      text: `${pickOffice(rng)} buys an article at ${rupees(cost)}. The head office sells to dealers at a wholesale price of ${rupees(dealer)}. The ${pickTown(rng)} branch is charged the same wholesale price, and sells to the public at ${rupees(retail)}. In the year the head office sold ${count(own)} articles to dealers and sent ${count(sent)} to the branch, which sold ${count(sold)} of them. There was no opening stock. What gross profit did the whole business make, once the stock reserve has been charged?`,
      hints: ['How much has been earned from people outside the business?'],
      working: [
        { title: 'Head office', text: `(${count(own)} + ${count(sent)}) × ${rupees(a)} = ${rupees((own + sent) * a)}` },
        { title: 'Branch', text: `${count(sold)} × ${rupees(b - a)} = ${rupees(sold * (b - a))}` },
        { title: 'Reserve on unsold branch stock', text: `${left} × ${rupees(a)} = ${rupees(left * a)}` },
        { title: 'Whole business', text: `${rupees((own + sent) * a)} + ${rupees(sold * (b - a))} − ${rupees(left * a)} = ${rupees(answer)}` },
      ],
      explanation: `It agrees with a direct working: ${count(own)} × ${rupees(a)} on sales to dealers and ${count(sold)} × ${rupees(b)} on sales to the public.`,
      answer,
      errors: [
        err(answer + left * a, 'Did not charge a reserve on the unsold branch stock.', 'The head office has counted a profit on goods that no customer has bought.', true),
        err((own + sent) * a - left * a, 'Left out the profit of the branch.', 'The public pays more than dealers do, and the business earns this as well.'),
        err(own * a + sold * (b - a), 'Counted only the retail margin on the goods sold by the branch.', 'The head office earned the wholesale margin on the same goods.'),
        err(own * a + sent * b, 'Took all the goods sent to the branch as sold.', 'Some of them are still in stock.'),
        err(answer + left * a - left * b, 'Worked the reserve at the whole margin up to retail price.', 'The stock stands at the wholesale price, so only the wholesale margin is in it.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, dealer = NaN, retail = NaN] = amounts(q);
    return grab(q, /sold ([\d,]+) articles/) * (dealer - cost) + grab(q, /which sold ([\d,]+) of them/) * (retail - cost);
  },
});

const W = { dealers: 'Sales by the head office to dealers', sent: 'Goods sent to the branch, at wholesale price', costs: 'Expenses of the head office', open: 'Branch stock on 1 April 2026, at wholesale price', close: 'Branch stock on 31 March 2027, at wholesale price' } as const;
const officeColumn = figureTemplate({
  id: 'A52.net-profit-in-the-head-office-column',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = pickCostPlus(rng);
    const [dealers, sent] = [drawPrice(rng, 3_00_000, 6_00_000, t), drawPrice(rng, 1_50_000, 3_00_000, t)];
    const [open, close] = [drawPrice(rng, 30_000, 80_000, t), drawPrice(rng, 30_000, 80_000, t)];
    const costs = 1000 * Math.round((loadIn(dealers + sent, t) * (0.35 + 0.3 * rng.next())) / 1000);
    const [r0, r1] = [loadIn(open, t), loadIn(close, t)];
    const answer = loadIn(dealers + sent, t) - costs + r0 - r1;
    if (answer < 20_000 || Math.abs(r0 - r1) < 1500) return null;
    return {
      text: `${pickOffice(rng)} sells to dealers at the wholesale price, which is ${t.words}. Goods are charged to its ${pickTown(rng)} branch at the same price. A columnar Trading and Profit and Loss Account is drawn up for the year ended 31 March 2027. What net profit stands in the column of the head office?`,
      tables: [money([[W.dealers, dealers], [W.sent, sent], [W.costs, costs], [W.open, open], [W.close, close]])],
      conventions: ['Both stock reserves are entered in the column of the head office.'],
      hints: ['The head office earns the same margin on two streams of goods. Then deal with the reserves.'],
      working: [
        { title: 'Gross profit', text: `(${rupees(dealers)} + ${rupees(sent)}) × ${t.price - t.cost} ÷ ${t.price} = ${rupees(loadIn(dealers + sent, t))}` },
        { title: 'Reserves', text: `Opening ${rupees(r0)} credited, closing ${rupees(r1)} charged` },
        { title: 'Net profit', text: `${rupees(loadIn(dealers + sent, t))} + ${rupees(r0)} − ${rupees(r1)} − ${rupees(costs)} = ${rupees(answer)}` },
      ],
      explanation: 'The opening branch stock has been sold by now, so the profit held back on it is earned this year. The profit in the closing stock has to wait.',
      answer,
      errors: [
        err(answer - r0, 'Left out the reserve on the opening branch stock.', 'It was held back last year and is earned now.', true),
        err(answer + r1, 'Left out the reserve on the closing branch stock.', 'No customer has bought these goods.'),
        err(answer - 2 * (r0 - r1), 'Turned the two reserves round.', 'The opening reserve adds to profit, and the closing reserve reduces it.'),
        err(answer - loadIn(sent, t), 'Left out the profit on goods sent to the branch.', 'The branch is charged the price that dealers pay.'),
        err(answer + costs, 'Left out the expenses.', 'The question asks for net profit.'),
        err(answer - r0 + r1, 'Left out both reserves.', 'One is released and the other is set up.'),
      ],
    };
  },
  check: (q) => share(q) * (val(q, W.dealers) + val(q, W.sent) + val(q, W.open) - val(q, W.close)) - val(q, W.costs),
});

export const figureTemplates: Template[] = [
  reserve, debtors, imprest,
  profitAtCost, closingStock, grossProfit, directReturn, shortage, fire, tradingAtCost,
  profitAtInvoice, netProfit, balance, wholeBusiness, officeColumn,
].map(twoMarks);
