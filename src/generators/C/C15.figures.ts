/**
 * C15 figure templates: balances and missing figures of the control accounts in separate cost books.
 * The options are the exact results of named slips, and each `check` works the figure again from the
 * printed question.
 */
import { balanceOf, postLedger } from '@/engine/costing/costLedger';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { RUPEES, computedTextTemplate, err, figureTemplate, money, percents, pickFirm, pickMonth, rupees, val } from './costing.shared';

const SEPARATE = 'Cost books are kept apart from the financial books.';
const v = (q: McqQuestion, label: string) => val(q, label);

// ---------------------------------------------------------------- c4: stores

const S = {
  opening: 'Opening balance of stores',
  bought: 'Material purchased',
  supplier: 'Returned to suppliers',
  issued: 'Issued to jobs',
  indirect: 'Issued to the factory as indirect material',
  back: 'Returned to the store from jobs',
  closing: 'Closing balance of stores',
} as const;

const issued = figureTemplate({
  id: 'C15.material-issued-to-jobs',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const opening = rng.step(10_000, 40_000, 500);
    const bought = rng.step(60_000, 1_40_000, 500);
    const supplier = rng.step(2000, 8000, 500);
    const indirect = rng.step(4000, 12_000, 500);
    const closing = rng.step(8000, 45_000, 500);
    const right = opening + bought - supplier - indirect - closing;
    return {
      text: `These figures are from the Stores Ledger Control Account of ${pickFirm(rng)} for ${pickMonth(rng)}. What amount was debited to the Work-in-Progress Control Account for material?`,
      tables: [money([[S.opening, opening], [S.bought, bought], [S.supplier, supplier], [S.indirect, indirect], [S.closing, closing]])],
      conventions: [SEPARATE],
      hints: ['The debit side of the stores account equals its credit side.'],
      working: [
        { title: 'Debit side', text: `${rupees(opening)} + ${rupees(bought)} = ${rupees(opening + bought)}` },
        { title: 'Issued to jobs', text: `${rupees(opening + bought)} − ${rupees(supplier)} − ${rupees(indirect)} − ${rupees(closing)} = ${rupees(right)}` },
      ],
      explanation: `Material of ${rupees(right)} went to jobs. The indirect material was debited to the Production Overhead Control Account.`,
      answer: right,
      errors: [
        err(right + indirect, 'Charged the indirect material to jobs as well.', 'Indirect material is debited to the Production Overhead Control Account.', true),
        err(right + 2 * supplier, 'Added the returns to suppliers.', 'Material sent back leaves the store.'),
        err(right - opening + closing, 'Left out both the opening and the closing balance.', 'Issues also depend on the change in the stock.'),
        err(right - 2 * opening + 2 * closing, 'Exchanged the opening and the closing balance.', 'The opening balance is on the debit side and the closing balance on the credit side.'),
        err(right - indirect, 'Took off the indirect material twice.', 'It is taken off once.'),
      ],
    };
  },
  check: (q) => v(q, S.opening) + v(q, S.bought) - v(q, S.supplier) - v(q, S.indirect) - v(q, S.closing),
});

const shortage = figureTemplate({
  id: 'C15.abnormal-shortage-of-stores',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const opening = rng.step(10_000, 40_000, 500);
    const bought = rng.step(60_000, 1_40_000, 500);
    const jobs = rng.step(50_000, 90_000, 500);
    const back = rng.step(1000, 5000, 500);
    const indirect = rng.step(4000, 12_000, 500);
    const book = opening + bought + back - jobs - indirect;
    const normal = rng.step(500, 2500, 250);
    const abnormal = rng.step(1500, 7000, 250);
    const counted = book - normal - abnormal;
    if (counted < 5000) return null;
    return {
      text: `At the end of ${pickMonth(rng)} the store of ${pickFirm(rng)} was counted, and stock of ${rupees(counted)} was found. A shortage of ${rupees(normal)} is normal. What amount is charged to the Costing Profit and Loss Account for the shortage?`,
      tables: [money([[S.opening, opening], [S.bought, bought], [S.issued, jobs], [S.indirect, indirect], [S.back, back]])],
      conventions: [SEPARATE],
      hints: ['Find the balance that the account shows before the count.'],
      working: [
        { title: 'Balance by the books', text: `${rupees(opening)} + ${rupees(bought)} + ${rupees(back)} − ${rupees(jobs)} − ${rupees(indirect)} = ${rupees(book)}` },
        { title: 'Shortage', text: `${rupees(book)} − ${rupees(counted)} = ${rupees(book - counted)}` },
        { title: 'Abnormal part', text: `${rupees(book - counted)} − ${rupees(normal)} = ${rupees(abnormal)}` },
      ],
      explanation: `The abnormal part, ${rupees(abnormal)}, goes to the Costing Profit and Loss Account. The normal part is a production overhead.`,
      answer: abnormal,
      errors: [
        err(abnormal + normal, 'Charged the whole shortage.', 'The normal part is debited to the Production Overhead Control Account.', true),
        err(normal, 'Gave the normal shortage.', 'The normal part is an overhead; the question asks for the rest.'),
        err(abnormal + 2 * normal, 'Added the normal shortage.', 'It is a part of the shortage, so it is taken off.'),
        err(Math.abs(abnormal - back), 'Left out the material returned from jobs.', 'It came back into the store and is on the debit side.'),
        err(Math.abs(abnormal - 2 * back), 'Deducted the material returned from jobs.', 'It came back into the store and is on the debit side.'),
        err(abnormal / 2, 'Shared the abnormal part between two accounts.', 'All of it goes to the Costing Profit and Loss Account.'),
      ],
    };
  },
  check: (q) => {
    const [counted = NaN, normal = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
    return v(q, S.opening) + v(q, S.bought) + v(q, S.back) - v(q, S.issued) - v(q, S.indirect) - counted - normal;
  },
});

// ---------------------------------------------------------------- c5: wages and overheads

const O = {
  direct: 'Direct wages',
  indirect: 'Indirect wages of the factory',
  material: 'Indirect material issued',
  other: 'Other factory expenses incurred',
  office: 'Office expenses',
} as const;

const overheadBalance = computedTextTemplate({
  id: 'C15.balance-of-overhead-account',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const direct = rng.step(30_000, 80_000, 1000);
    const pct = rng.pick([80, 100, 120, 125, 150]);
    const absorbed = (direct * pct) / 100;
    const indirect = rng.step(8000, 24_000, 500);
    const material = rng.step(3000, 12_000, 500);
    const gap = 250 * rng.pick([-22, -16, -11, -7, 6, 9, 14, 21]);
    const other = absorbed - gap - indirect - material;
    const office = rng.step(12_000, 30_000, 500);
    if (other < 8000 || Math.abs(gap) === material || Math.abs(gap - indirect) < 500) return null;
    const say = (g: number) => `${rupees(Math.abs(g))}, ${g > 0 ? 'over-absorbed' : 'under-absorbed'}`;
    return {
      text: `${pickFirm(rng)} absorbs production overheads at ${pct}% of direct wages. What does the Production Overhead Control Account show for ${pickMonth(rng)}?`,
      tables: [money([[O.direct, direct], [O.indirect, indirect], [O.material, material], [O.other, other], [O.office, office]])],
      conventions: [SEPARATE, 'The account had no opening balance.'],
      hints: ['Debit side: overheads incurred. Credit side: overheads absorbed.'],
      working: [
        { title: 'Incurred', text: `${rupees(indirect)} + ${rupees(material)} + ${rupees(other)} = ${rupees(indirect + material + other)}` },
        { title: 'Absorbed', text: `${rupees(direct)} × ${pct}% = ${rupees(absorbed)}` },
        { title: 'Difference', text: `${rupees(Math.max(absorbed, absorbed - gap))} − ${rupees(Math.min(absorbed, absorbed - gap))} = ${rupees(Math.abs(gap))}` },
      ],
      explanation: `Overheads incurred are ${rupees(absorbed - gap)} and overheads absorbed ${rupees(absorbed)}: ${say(gap)}. Office expenses do not enter this account.`,
      correct: say(gap),
      errors: [
        err(say(-gap), 'Took the balance the wrong way round.', 'More incurred than absorbed is under-absorption, and more absorbed than incurred is over-absorption.', true),
        err(say(gap + material), 'Left out the indirect material.', 'Material used by the factory in general is a production overhead.'),
        err(say(gap - office), 'Included the office expenses.', 'They belong to the administrative overhead account.'),
      ],
    };
  },
  check: (q) => {
    const gap = Math.round((v(q, O.direct) * (percents(q)[0] ?? NaN)) / 100 - v(q, O.indirect) - v(q, O.material) - v(q, O.other));
    return `${rupees(Math.abs(gap))}, ${gap > 0 ? 'over-absorbed' : 'under-absorbed'}`;
  },
});

const W = {
  opening: 'Opening balance of work in progress',
  material: 'Direct material issued to jobs',
  wages: 'Direct wages charged to jobs',
  finished: 'Cost of jobs completed',
  closing: 'Closing balance of work in progress',
} as const;

const missingWages = figureTemplate({
  id: 'C15.direct-wages-from-work-in-progress',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([50, 60, 75, 80, 125, 150]);
    const wages = rng.step(20_000, 60_000, 2000);
    const overhead = (wages * pct) / 100;
    const opening = rng.step(8000, 30_000, 500);
    const material = rng.step(40_000, 1_10_000, 500);
    const closing = rng.step(8000, 30_000, 500);
    const finished = opening + material + wages + overhead - closing;
    const both = wages + overhead;
    return {
      text: `Overheads at ${pickFirm(rng)} are absorbed at ${pct}% of direct wages. The Work-in-Progress Control Account for ${pickMonth(rng)} shows the figures below, but the wages and the overheads cannot be read. How much were the direct wages?`,
      tables: [money([[W.opening, opening], [W.material, material], [W.finished, finished], [W.closing, closing]])],
      conventions: [SEPARATE],
      hints: ['First find wages and overheads together.'],
      working: [
        { title: 'Credit side', text: `${rupees(finished)} + ${rupees(closing)} = ${rupees(finished + closing)}` },
        { title: 'Wages and overheads', text: `${rupees(finished + closing)} − ${rupees(opening)} − ${rupees(material)} = ${rupees(both)}` },
        { title: 'Direct wages', text: `${rupees(both)} × 100 ÷ ${100 + pct} = ${rupees(wages)}` },
      ],
      explanation: `Wages and overheads together are ${rupees(both)}, which is ${100 + pct}% of the wages. So the wages are ${rupees(wages)}.`,
      answer: wages,
      errors: [
        err(both, 'Gave wages and overheads together.', `The overheads are another ${pct}% on top of the wages.`, true),
        err(overhead, 'Gave the overheads.', 'The question asks for the direct wages.'),
        err((both * pct) / 100, `Took ${pct}% of the two together.`, `The two together are ${100 + pct}% of the wages.`),
        err(((both + 2 * opening - 2 * closing) * 100) / (100 + pct), 'Exchanged the opening and the closing balance.', 'The opening balance is a debit and the closing balance a credit.'),
        err(((both - closing + opening) * 100) / (100 + pct), 'Left out both balances.', 'They are part of the two sides of the account.'),
      ],
    };
  },
  check: (q) => ((v(q, W.finished) + v(q, W.closing) - v(q, W.opening) - v(q, W.material)) * 100) / (100 + (percents(q)[0] ?? NaN)),
});

// ---------------------------------------------------------------- c6: finished goods and profit

const completed = figureTemplate({
  id: 'C15.cost-of-jobs-completed',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const opening = rng.step(8000, 30_000, 500);
    const material = rng.step(40_000, 1_10_000, 500);
    const wages = rng.step(20_000, 60_000, 1000);
    const pct = rng.pick([50, 60, 80, 120, 150]);
    const overhead = (wages * pct) / 100;
    const closing = rng.step(8000, 34_000, 500);
    const incurred = overhead + 500 * rng.pick([-9, -7, -5, 5, 7, 9]);
    const right = opening + material + wages + overhead - closing;
    return {
      text: `${pickFirm(rng)} absorbs production overheads at ${pct}% of direct wages. With what amount is the Finished Goods Control Account debited for ${pickMonth(rng)}?`,
      tables: [money([[W.opening, opening], [W.material, material], [W.wages, wages], ['Production overheads incurred', incurred], [W.closing, closing]])],
      conventions: [SEPARATE, 'Overheads that are under- or over-absorbed go to the Costing Profit and Loss Account.'],
      hints: ['Which overheads enter work in progress: those incurred or those absorbed?'],
      working: [
        { title: 'Overheads absorbed', text: `${rupees(wages)} × ${pct}% = ${rupees(overhead)}` },
        { title: 'Debit side', text: `${rupees(opening)} + ${rupees(material)} + ${rupees(wages)} + ${rupees(overhead)} = ${rupees(right + closing)}` },
        { title: 'Completed', text: `${rupees(right + closing)} − ${rupees(closing)} = ${rupees(right)}` },
      ],
      explanation: `Jobs that cost ${rupees(right)} were completed and moved to finished goods.`,
      answer: right,
      errors: [
        err(right - overhead + incurred, 'Took the overheads incurred.', 'Jobs are charged at the rate; the difference goes to the Costing Profit and Loss Account.', true),
        err(right + closing, 'Did not deduct the closing balance.', 'Jobs still in hand have not reached the finished goods store.'),
        err(right - opening, 'Left out the opening balance.', 'Jobs begun last month carry their earlier cost with them.'),
        err(right + 2 * closing - 2 * opening, 'Exchanged the opening and the closing balance.', 'The opening balance is added and the closing balance deducted.'),
        err(right - overhead, 'Left out the overheads.', 'Production overheads are part of the cost of a job.'),
      ],
    };
  },
  check: (q) => v(q, W.opening) + v(q, W.material) + v(q, W.wages) * (1 + (percents(q)[0] ?? NaN) / 100) - v(q, W.closing),
});

const F = {
  opening: 'Opening balance of finished goods',
  completed: 'Cost of jobs completed',
  closing: 'Closing balance of finished goods',
  sales: 'Sales',
  selling: 'Selling overheads absorbed',
  under: 'Production overheads under-absorbed',
} as const;

const soldCost = figureTemplate({
  id: 'C15.cost-of-finished-goods-sold',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const opening = rng.step(10_000, 40_000, 500);
    const done = rng.step(1_20_000, 2_60_000, 1000);
    const closing = rng.step(10_000, 44_000, 500);
    const right = opening + done - closing;
    const sales = Math.round((right * (1.15 + 0.2 * rng.next())) / 1000) * 1000;
    return {
      text: `From these figures of ${pickFirm(rng)} for ${pickMonth(rng)}, find the amount credited to the Finished Goods Control Account for goods sold.`,
      tables: [money([[F.opening, opening], [F.completed, done], [F.closing, closing], [F.sales, sales]])],
      conventions: [SEPARATE],
      hints: ['Goods leave this account at cost.'],
      working: [
        { title: 'Goods to be accounted for', text: `${rupees(opening)} + ${rupees(done)} = ${rupees(opening + done)}` },
        { title: 'Cost of goods sold', text: `${rupees(opening + done)} − ${rupees(closing)} = ${rupees(right)}` },
      ],
      explanation: `Goods that cost ${rupees(right)} were sold. The sales of ${rupees(sales)} are credited to the Costing Profit and Loss Account.`,
      answer: right,
      errors: [
        err(sales, 'Credited the goods at their selling value.', 'The selling value goes to the Costing Profit and Loss Account.', true),
        err(right - 2 * opening + 2 * closing, 'Exchanged the opening and the closing balance.', 'The opening balance is added and the closing balance deducted.'),
        err(done, 'Took the cost of the jobs completed.', 'The stock changed during the month as well.'),
        err(opening + done, 'Did not deduct the closing balance.', 'Goods still in the store have not been sold.'),
        err(right - opening, 'Left out the opening balance.', 'Goods from last month were also there to be sold.'),
      ],
    };
  },
  check: (q) => v(q, F.opening) + v(q, F.completed) - v(q, F.closing),
});

const AO = { officeIn: 'Office overheads incurred', officeAb: 'Office overheads absorbed' } as const;

const withOffice = figureTemplate({
  id: 'C15.finished-goods-with-office-overheads',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const opening = rng.step(10_000, 40_000, 500);
    const done = rng.step(1_20_000, 2_60_000, 1000);
    const closing = rng.step(10_000, 44_000, 500);
    const office = rng.step(12_000, 30_000, 500);
    const spent = office + rng.pick([-1, 1]) * rng.step(1000, 4000, 500);
    const right = opening + done + office - closing;
    return {
      text: `From the cost ledger of ${pickFirm(rng)} for ${pickMonth(rng)}, find the amount transferred from the Finished Goods Control Account to the Cost of Sales Account.`,
      tables: [money([[F.opening, opening], [F.completed, done], [AO.officeIn, spent], [AO.officeAb, office], [F.closing, closing]])],
      conventions: [SEPARATE, 'In this question office overheads absorbed are charged to finished goods, and the opening and closing balances include them.'],
      hints: ['Which figure of office overheads enters the account: incurred or absorbed?'],
      working: [
        { title: 'Debit side', text: `${rupees(opening)} + ${rupees(done)} + ${rupees(office)} = ${rupees(opening + done + office)}` },
        { title: 'Transferred to Cost of Sales', text: `${rupees(opening + done + office)} − ${rupees(closing)} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} is transferred. The office overheads incurred are on the debit side of the Administrative Overhead Control Account.`,
      answer: right,
      errors: [
        err(right - office + spent, 'Took the office overheads incurred.', 'Goods are charged with what is absorbed; the difference stays in the overhead account.', true),
        err(right - office, 'Left out the office overheads.', 'The question says that they are charged to finished goods.'),
        err(opening + done + office, 'Did not deduct the closing balance.', 'Goods still in the store have not been sold.'),
        err(right - 2 * opening + 2 * closing, 'Exchanged the opening and the closing balance.', 'The opening balance is added and the closing balance deducted.'),
        err(right - 2 * office, 'Deducted the office overheads.', 'They add to the cost of the goods.'),
      ],
    };
  },
  check: (q) => v(q, F.opening) + v(q, F.completed) + v(q, AO.officeAb) - v(q, F.closing),
});

const costingProfit = figureTemplate({
  id: 'C15.costing-profit-of-the-month',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const opening = rng.step(10_000, 40_000, 500);
    const done = rng.step(1_20_000, 2_60_000, 1000);
    const closing = rng.step(10_000, 44_000, 500);
    const selling = rng.step(8000, 24_000, 500);
    const over = rng.bool();
    const gap = rng.step(1000, 6000, 250);
    const cost = opening + done - closing + selling;
    const sales = Math.round((cost * (1.12 + 0.15 * rng.next())) / 1000) * 1000;
    const right = sales - cost + (over ? gap : -gap);
    const label = over ? 'Production overheads over-absorbed' : F.under;
    if (right < 8000) return null;
    return {
      text: `What profit does the Costing Profit and Loss Account of ${pickFirm(rng)} show for ${pickMonth(rng)}?`,
      tables: [money([[F.opening, opening], [F.completed, done], [F.closing, closing], [F.selling, selling], [label, gap], [F.sales, sales]])],
      conventions: [SEPARATE, 'The overhead difference is transferred to the Costing Profit and Loss Account.'],
      hints: ['Start with the cost of sales.'],
      working: [
        { title: 'Cost of sales', text: `${rupees(opening)} + ${rupees(done)} − ${rupees(closing)} + ${rupees(selling)} = ${rupees(cost)}` },
        { title: 'Before the overhead difference', text: `${rupees(sales)} − ${rupees(cost)} = ${rupees(sales - cost)}` },
        { title: 'Profit', text: `${rupees(sales - cost)} ${over ? '+' : '−'} ${rupees(gap)} = ${rupees(right)}` },
      ],
      explanation: `The profit is ${rupees(right)}. ${over ? 'Over-absorbed overheads are credited, as products were charged too much.' : 'Under-absorbed overheads are debited, as products were charged too little.'}`,
      answer: right,
      errors: [
        err(sales - cost + (over ? -gap : gap), `${over ? 'Deducted the over-absorbed' : 'Added the under-absorbed'} overheads.`, over ? 'Products were charged more than was spent, so profit goes up.' : 'Products were charged less than was spent, so profit comes down.', true),
        err(sales - cost, 'Left out the overhead difference.', 'It is transferred to this account at the end of the period.'),
        err(right + selling, 'Left out the selling overheads.', 'They are part of the cost of sales.'),
        err(right - selling, 'Deducted the selling overheads twice.', 'They are in the cost of sales once.'),
        err(right + 2 * opening - 2 * closing, 'Exchanged the opening and the closing balance.', 'The opening balance adds to cost, and the closing balance takes away from it.'),
      ],
    };
  },
  check: (q) => {
    const over = q.prompt.tables?.[0]?.rows.some((r) => r[0] === 'Production overheads over-absorbed') === true;
    const gap = over ? v(q, 'Production overheads over-absorbed') : -v(q, F.under);
    return v(q, F.sales) + gap - v(q, F.opening) - v(q, F.completed) + v(q, F.closing) - v(q, F.selling);
  },
});

// ---------------------------------------------------------------- c3 and c7: the adjustment account

const B = {
  stores: 'Stores Ledger Control',
  wip: 'Work-in-Progress Control',
  finished: 'Finished Goods Control',
  suspense: 'Overheads Suspense (over-absorbed, carried forward)',
} as const;

const balancing = figureTemplate({
  id: 'C15.balance-of-adjustment-account',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [stores, wip, finished] = [rng.step(15_000, 60_000, 500), rng.step(10_000, 50_000, 500), rng.step(15_000, 60_000, 500)];
    const over = rng.step(1500, 9000, 500);
    const right = stores + wip + finished - over;
    return {
      text: `At the end of ${pickMonth(rng)} the cost ledger of ${pickFirm(rng)} has the balances below, and one more: the General Ledger Adjustment Account. What is its credit balance?`,
      tables: [money([[B.stores, stores], [B.wip, wip], [B.finished, finished], [B.suspense, over]], ['Account', 'Balance'])],
      conventions: [SEPARATE],
      hints: ['On which side does an over-absorption stand?'],
      working: [
        { title: 'Debit balances', text: `${rupees(stores)} + ${rupees(wip)} + ${rupees(finished)} = ${rupees(right + over)}` },
        { title: 'Balancing credit', text: `${rupees(right + over)} − ${rupees(over)} = ${rupees(right)}` },
      ],
      explanation: `The three stocks are debit balances and the over-absorption a credit balance, so ${rupees(right)} is needed to balance the ledger.`,
      answer: right,
      errors: [
        err(right + 2 * over, 'Took the over-absorption as a debit balance.', 'More was credited to the overhead account than was debited, so it is a credit balance.', true),
        err(right + over, 'Left out the overheads suspense.', 'It is a balance in the same ledger.'),
        err(right - wip, 'Left out the work in progress.', 'All balances of the ledger count.'),
        err(right - over, 'Deducted the over-absorption twice.', 'It is deducted once from the debit balances.'),
        err(stores + finished - over - wip, 'Took work in progress as a credit balance.', 'It is a stock, and has a debit balance.'),
      ],
    };
  },
  check: (q) => v(q, B.stores) + v(q, B.wip) + v(q, B.finished) - v(q, B.suspense),
});

const G = {
  opening: 'Opening credit balance of the account',
  bought: 'Material purchased',
  supplier: 'Material returned to suppliers',
  wages: 'Wages paid',
  overheads: 'Overheads incurred',
  issued: 'Material issued to jobs',
  sales: 'Sales',
  profit: 'Costing profit of the month',
} as const;

const adjustment = figureTemplate({
  id: 'C15.closing-adjustment-account',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const opening = rng.step(60_000, 1_20_000, 500);
    const bought = rng.step(50_000, 1_10_000, 500);
    const supplier = rng.step(1500, 7000, 500);
    const wages = rng.step(40_000, 80_000, 500);
    const overheads = rng.step(20_000, 50_000, 500);
    const jobs = bought - rng.step(2000, 16_000, 500);
    const profit = rng.step(12_000, 40_000, 500);
    const right = rng.step(55_000, 1_30_000, 500);
    const sales = opening + bought - supplier + wages + overheads + profit - right;
    if (sales < 1_00_000) return null;
    const name = 'General Ledger Adjustment';
    const ledger = postLedger({ [name]: -opening }, [
      { dr: 'Stores', cr: name, amount: bought },
      { dr: name, cr: 'Stores', amount: supplier },
      { dr: 'Wages', cr: name, amount: wages },
      { dr: 'Overheads', cr: name, amount: overheads },
      { dr: name, cr: 'Costing P&L', amount: sales },
      { dr: 'Costing P&L', cr: name, amount: profit },
    ]);
    if (-balanceOf(ledger, name) !== right) return null;
    return {
      text: `Find the closing credit balance of the General Ledger Adjustment Account of ${pickFirm(rng)} for ${pickMonth(rng)}.`,
      tables: [money([[G.opening, opening], [G.bought, bought], [G.supplier, supplier], [G.wages, wages], [G.overheads, overheads], [G.issued, jobs], [G.sales, sales], [G.profit, profit]])],
      conventions: [SEPARATE],
      hints: ['One of these never touches the account. Two are on its debit side.'],
      working: [
        { title: 'Credits', text: `${rupees(opening)} + ${rupees(bought)} + ${rupees(wages)} + ${rupees(overheads)} + ${rupees(profit)} = ${rupees(right + sales + supplier)}` },
        { title: 'Debits', text: `${rupees(supplier)} + ${rupees(sales)} = ${rupees(supplier + sales)}` },
        { title: 'Closing balance', text: `${rupees(right + sales + supplier)} − ${rupees(supplier + sales)} = ${rupees(right)}` },
      ],
      explanation: `The closing balance is ${rupees(right)}. The issue of material to jobs stays inside the cost ledger and does not touch this account.`,
      answer: right,
      errors: [
        err(right - profit, 'Left out the costing profit.', 'It is transferred to this account and stands on its credit side.', true),
        err(right - jobs, 'Deducted the material issued to jobs.', 'An issue moves value from stores to work in progress, inside the cost ledger.'),
        err(right + jobs, 'Added the material issued to jobs.', 'An issue moves value from stores to work in progress, inside the cost ledger.'),
        err(right + 2 * supplier, 'Credited the returns to suppliers.', 'Value goes out to suppliers, so the account is debited.'),
        err(right - 2 * profit, 'Debited the costing profit.', 'The profit account is debited when it is closed, so this one is credited.'),
        err(right + supplier, 'Left out the returns to suppliers.', 'They are on the debit side of the account.'),
      ],
    };
  },
  check: (q) => v(q, G.opening) + v(q, G.bought) + v(q, G.wages) + v(q, G.overheads) + v(q, G.profit) - v(q, G.supplier) - v(q, G.sales),
});

const conversion = figureTemplate({
  id: 'C15.credits-to-adjustment-account',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const bought = rng.step(50_000, 1_10_000, 500);
    const special = rng.step(4000, 15_000, 500);
    const wages = rng.step(30_000, 70_000, 500);
    const expenses = rng.step(12_000, 40_000, 500);
    const depreciation = rng.step(4000, 14_000, 500);
    const absorbed = expenses + depreciation + 250 * rng.pick([-9, -5, 6, 10]);
    const right = bought + special + wages + expenses + depreciation;
    return {
      text: `During ${pickMonth(rng)} the following took place at ${pickFirm(rng)}. What is the total credited to the General Ledger Adjustment Account for them?`,
      tables: [
        money([
          ['Material bought for the store', bought],
          ['Material bought and sent straight to a job', special],
          ['Wages paid', wages],
          ['Factory expenses paid', expenses],
          ['Depreciation of factory machines', depreciation],
          ['Overheads absorbed by jobs', absorbed],
        ], ['Event', 'Amount']),
      ],
      conventions: [SEPARATE],
      hints: ['Which of these bring value into the cost books from outside?'],
      working: [{ title: 'From outside', text: `${rupees(bought)} + ${rupees(special)} + ${rupees(wages)} + ${rupees(expenses)} + ${rupees(depreciation)} = ${rupees(right)}` }],
      explanation: `${rupees(right)}. Overheads absorbed only move from the overhead account to work in progress.`,
      answer: right,
      errors: [
        err(right + absorbed, 'Included the overheads absorbed.', 'They are credited to the Production Overhead Control Account.', true),
        err(right - depreciation, 'Left out the depreciation.', 'No cash is paid, but the machines are outside the cost books, so the entry is the same.'),
        err(right - special, 'Left out the material sent straight to a job.', 'It was bought from outside too; only the account debited is different.'),
        err(right + special, 'Counted the material sent straight to a job twice.', 'It came from outside once, though it never entered the store.'),
        err(right + absorbed - expenses - depreciation, 'Took the overheads absorbed in place of those incurred.', 'What comes from outside is the overhead incurred.'),
        err(right - wages, 'Left out the wages.', 'Cash is not in the cost books, so wages paid are credited here.'),
      ],
    };
  },
  check: (q) => ['Material bought for the store', 'Material bought and sent straight to a job', 'Wages paid', 'Factory expenses paid', 'Depreciation of factory machines'].reduce((s, l) => s + v(q, l), 0),
});

export const figureTemplates: Template[] = [
  issued, shortage, overheadBalance, missingWages, completed, soldCost, withOffice, costingProfit, balancing, adjustment, conversion,
].map((t) => twoMarks(t));
