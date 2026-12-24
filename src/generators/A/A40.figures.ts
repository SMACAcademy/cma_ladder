/**
 * A40 figure templates: the statement of affairs (c2), the comparison of capitals (c3), adjustments made once
 * (c4), hidden drawings and capital (c5), interest and commission (c6) and partners (c7). The options are the
 * exact results of named slips.
 */
import { commissionOn } from '@/engine/accounting/finalAccounts';
import { profitByComparison } from '@/engine/accounting/incompleteRecords';
import type { Template } from '../api';
import { RUPEES, amounts, err, figureTemplate, grab, percents, rupees as r, val } from '../C/costing.shared';
import { lines, pickPerson, twoMarks, whole } from './A38.shared';

const YEAR = 'the year ended 31 March 2026';
const signed = (x: number) => (x < 0 ? `− ${r(-x)}` : r(x));

// ---------------------------------------------------------------- c2: the statement of affairs

const LIST = {
  stock: 'Stock in the shop', debtors: 'Due from customers', cash: 'Cash in the till', fittings: 'Shop fittings', flat: 'Flat in which the family lives', creditors: 'Due to suppliers', overdraft: 'Overdraft at the bank', loan: 'Loan from a friend, used in the shop',
} as const;
const OWNED = ['stock', 'debtors', 'cash', 'fittings'] as const;
const OWED = ['creditors', 'overdraft', 'loan'] as const;

const capitalFromList = figureTemplate({
  id: 'A40.capital-from-a-list',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { stock: k(60_000, 1_40_000), debtors: k(30_000, 80_000), cash: k(2000, 9000), fittings: k(30_000, 70_000), flat: rng.step(8_00_000, 20_00_000, 50_000), creditors: k(20_000, 50_000), overdraft: k(6000, 20_000), loan: rng.step(15_000, 40_000, 1000) };
    const owned = OWNED.reduce((a, x) => a + p[x], 0);
    const owed = OWED.reduce((a, x) => a + p[x], 0);
    const right = owned - owed;
    return {
      text: `${pickPerson(rng)} keeps a shop and no full set of books. These figures were listed on 31 March 2026. What is the capital of the business on that date?`,
      tables: [lines(LIST, p)],
      hints: ['Which of these belong to the business?', 'Who has to be paid out of it?'],
      working: [
        { title: 'Assets of the business', text: `${OWNED.map((x) => r(p[x])).join(' + ')} = ${r(owned)}` },
        { title: 'Liabilities', text: `${OWED.map((x) => r(p[x])).join(' + ')} = ${r(owed)}` },
        { title: 'Capital', text: `${r(owned)} − ${r(owed)} = ${r(right)}` },
      ],
      explanation: `The capital is ${r(right)}. The flat is private property, so it stays out of the statement of affairs.`,
      answer: right,
      errors: [
        err(right + p.loan, 'Left out the friend’s loan.', 'The money was used in the shop and has to be paid back, so it is a liability.', true),
        err(right + 2 * p.overdraft, 'Took the overdraft for money in the bank.', 'An overdraft is owed to the bank.'),
        err(right + p.flat, 'Included the family’s flat.', 'It is not used in the business.'),
        err(right - p.fittings, 'Left out the shop fittings.', 'They belong to the business and serve it for years.'),
        err(right - 2 * p.debtors, 'Put what customers owe among the liabilities.', 'Customers will pay the shop, so their debts are an asset.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => OWNED.reduce((a, x) => a + val(q, LIST[x]), 0) - OWED.reduce((a, x) => a + val(q, LIST[x]), 0),
});

const TRACE = { stock: 'Stock on 1 April 2025, from the count', debtors: 'Collected in 2025-26 from customers for goods sold before 1 April 2025', bank: 'Bank balance on 1 April 2025', power: 'Electricity for March 2025, paid in April 2025', suppliers: 'Paid in 2025-26 to suppliers for goods bought before 1 April 2025' } as const;

const openingTraced = figureTemplate({
  id: 'A40.opening-capital-from-later-facts',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([10, 15, 20]);
    const cost = rng.step(60_000, 1_60_000, 10_000);
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { stock: k(40_000, 90_000), debtors: k(20_000, 60_000), bank: k(8000, 30_000), power: k(1500, 6000), suppliers: k(15_000, 45_000) };
    const book = (cost * (100 - 2 * pct)) / 100;
    const right = p.stock + p.debtors + p.bank + book - p.power - p.suppliers;
    return {
      text: `${pickPerson(rng)} drew up no statement on 1 April 2025. The facts below were found later. A machine had been bought on 1 April 2023 for ${r(cost)}. Its life is counted so that ${pct}% of the cost is lost every year. Nothing else was owned or owed. What was the capital on 1 April 2025?`,
      tables: [lines(TRACE, p)],
      conventions: ['All customers and suppliers of that time have since paid or been paid in full.'],
      hints: ['What was each thing worth on 1 April 2025, and who owed whom on that day?'],
      working: [
        { title: 'Machine, two years old', text: `${r(cost)} − 2 × ${pct}% = ${r(book)}` },
        { title: 'Assets', text: `${r(p.stock)} + ${r(p.debtors)} + ${r(p.bank)} + ${r(book)} = ${r(p.stock + p.debtors + p.bank + book)}` },
        { title: 'Debts', text: `${r(p.power)} + ${r(p.suppliers)} = ${r(p.power + p.suppliers)}` },
        { title: 'Capital', text: r(right) },
      ],
      explanation: `The capital was ${r(right)}. Money that moved later shows what was due on the opening day.`,
      answer: right,
      errors: [
        err(right + p.power, 'Left out the electricity of March 2025.', 'It was used before 1 April 2025 and was still unpaid, so it was a debt on that day.', true),
        err(right + cost - book, 'Took the machine at its cost.', 'Two years of its life were gone on 1 April 2025.'),
        err(right + (cost * pct) / 100, 'Counted one year of depreciation.', 'From 1 April 2023 to 1 April 2025 there are two years.'),
        err(right - p.debtors, 'Left out what customers owed.', 'They paid later, so on 1 April 2025 the amounts were due.'),
        err(right - (cost * pct) / 100, 'Counted three years of depreciation.', 'The year 2025-26 had only begun.'),
      ],
    };
  },
  check: (q) => val(q, TRACE.stock) + val(q, TRACE.debtors) + val(q, TRACE.bank) - val(q, TRACE.power) - val(q, TRACE.suppliers) + (amounts(q)[0] ?? NaN) * (1 - (2 * (percents(q)[0] ?? NaN)) / 100),
});

// ---------------------------------------------------------------- c3: the comparison

const simple = figureTemplate({
  id: 'A40.profit-with-monthly-drawings',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [opening, monthly, fresh, right] = [rng.step(1_20_000, 3_00_000, 2000), rng.step(4000, 12_000, 500), rng.step(20_000, 60_000, 1000), rng.step(80_000, 2_00_000, 2000)];
    const closing = opening + fresh + right - 12 * monthly;
    if (closing < 60_000 || closing === opening || 24 * monthly >= right) return null;
    return {
      text: `The capital of ${pickPerson(rng)} was ${r(opening)} on 1 April 2025 and ${r(closing)} on 31 March 2026, by the statements of affairs. Drawings were ${r(monthly)} a month, and ${r(fresh)} of private money was brought in during the year. What was the profit?`,
      hints: ['What would the closing capital be, had nothing been taken out or brought in?'],
      working: [
        { title: 'Drawings', text: `12 × ${r(monthly)} = ${r(12 * monthly)}` },
        { title: 'Profit', text: `${r(closing)} + ${r(12 * monthly)} − ${r(fresh)} − ${r(opening)} = ${r(right)}` },
      ],
      explanation: `The business earned ${r(right)}.`,
      answer: right,
      errors: [
        err(right + fresh, 'Left out the money brought in.', 'It raised the capital without being earned.', true),
        err(right - 11 * monthly, 'Added back the drawings of one month.', 'The money was taken out in each of twelve months.'),
        err(right + 2 * fresh, 'Added the money brought in.', 'It has to come out of the growth of the capital.'),
        err(right - 24 * monthly, 'Deducted the drawings.', 'They made the closing capital smaller, so they are added back.'),
        err(right - 12 * monthly, 'Left out the drawings.', 'What was taken out had been there first.'),
      ],
    };
  },
  check: (q) => {
    const [opening = NaN, closing = NaN, monthly = NaN, fresh = NaN] = amounts(q);
    return profitByComparison({ opening, closing, drawings: 12 * monthly, fresh });
  },
});

const MOVES = {
  stock: 'Stock rose by', debtors: 'Amounts due from customers fell by', bank: 'The bank balance rose by', van: 'A delivery van was bought, now worth', creditors: 'Amounts due to suppliers rose by', loan: 'A loan was repaid, which made the debt smaller by', drawings: 'Taken out for the household', fresh: 'Private money brought in',
} as const;

const fromChanges = figureTemplate({
  id: 'A40.profit-from-changes-only',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { stock: k(6000, 24_000), debtors: k(3000, 14_000), bank: k(4000, 20_000), van: rng.step(60_000, 1_40_000, 2000), creditors: k(5000, 20_000), loan: k(10_000, 30_000), drawings: k(50_000, 1_10_000), fresh: k(20_000, 60_000) };
    const growth = p.stock - p.debtors + p.bank + p.van - p.creditors + p.loan;
    const right = growth + p.drawings - p.fresh;
    if (right < 40_000) return null;
    return {
      text: `The opening statement of affairs of ${pickPerson(rng)} is lost, but a diary tells how each balance changed in ${YEAR}. What was the profit of the year?`,
      tables: [lines(MOVES, p, undefined, ['Change', 'Amount'])],
      hints: ['The growth of the capital is the sum of all changes. The totals are not needed.'],
      working: [
        { title: 'Growth of the assets', text: `${r(p.stock)} − ${r(p.debtors)} + ${r(p.bank)} + ${r(p.van)} = ${r(p.stock - p.debtors + p.bank + p.van)}` },
        { title: 'Growth of the debts', text: `${r(p.creditors)} − ${r(p.loan)} = ${signed(p.creditors - p.loan)}` },
        { title: 'Growth of the capital', text: r(growth) },
        { title: 'Profit', text: `${r(growth)} + ${r(p.drawings)} − ${r(p.fresh)} = ${r(right)}` },
      ],
      explanation: `The capital grew by ${r(growth)}, and the profit was ${r(right)}.`,
      answer: right,
      errors: [
        err(right - 2 * p.loan, 'Deducted the loan that was repaid.', 'A smaller debt makes the capital larger. The money paid is in the bank balance already.', true),
        err(right + 2 * p.creditors, 'Added the rise in what suppliers are owed.', 'A larger debt makes the capital smaller.'),
        err(right + 2 * p.debtors, 'Added the fall in what customers owe.', 'A smaller asset makes the capital smaller.'),
        err(growth, 'Stopped at the growth of the capital.', 'Drawings made it smaller, and private money made it larger.'),
        err(right + 2 * (p.fresh - p.drawings), 'Turned drawings and private money the wrong way round.', 'Drawings are added back, and money brought in is taken out.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const v = (k: keyof typeof MOVES) => val(q, MOVES[k]);
    return v('stock') + v('bank') + v('van') + v('loan') + v('drawings') - v('debtors') - v('creditors') - v('fresh');
  },
});

const WEALTH = { flat: 'House, at cost', deposits: 'Bank deposits', truck: 'Truck used for the contracts, at book value', due: 'Due from customers', loan: 'Bank loan', suppliers: 'Due to suppliers' } as const;
type Wealth = Record<keyof typeof WEALTH, number>;
const worth = (p: Wealth) => p.flat + p.deposits + p.truck + p.due - p.loan - p.suppliers;

const undisclosed = figureTemplate({
  id: 'A40.income-that-was-not-shown',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 5000);
    const start: Wealth = { flat: k(12_00_000, 20_00_000), deposits: k(80_000, 2_00_000), truck: k(4_00_000, 7_00_000), due: k(60_000, 1_50_000), loan: k(2_00_000, 5_00_000), suppliers: k(30_000, 90_000) };
    const end: Wealth = { flat: start.flat + rng.pick([0, 1]) * k(50_000, 1_50_000), deposits: start.deposits + k(60_000, 2_50_000), truck: start.truck - k(50_000, 90_000), due: k(60_000, 1_80_000), loan: start.loan - k(40_000, 1_20_000), suppliers: k(30_000, 90_000) };
    const [living, gift] = [k(1_80_000, 3_60_000), k(40_000, 1_20_000)];
    const income = worth(end) - worth(start) + living - gift;
    const right = k(30_000, 1_50_000);
    const shown = income - right;
    if (shown < 1_00_000) return null;
    return {
      text: `${pickPerson(rng)}, a building contractor, declared an income of ${r(shown)} for ${YEAR}. The property and debts at both ends of the year are given below. Living costs of the family were ${r(living)}, and an uncle gave ${r(gift)} as a gift. How much income was not declared?`,
      tables: [{ caption: 'Property and debts', head: ['Item', '1 April 2025', '31 March 2026'], rows: (Object.keys(WEALTH) as (keyof Wealth)[]).map((x) => [WEALTH[x], r(start[x]), r(end[x])]) }],
      conventions: ['The gift is not income. There was no other private receipt.'],
      hints: ['Compare what the family owned at both ends. Then ask what was used up in between.'],
      working: [
        { title: 'Net property', text: `${r(worth(start))} at the start, ${r(worth(end))} at the end: growth ${signed(worth(end) - worth(start))}` },
        { title: 'Income of the year', text: `growth + ${r(living)} − ${r(gift)} = ${r(income)}` },
        { title: 'Not declared', text: `${r(income)} − ${r(shown)} = ${r(right)}` },
      ],
      explanation: `The income must have been ${r(income)}. The declaration falls short by ${r(right)}.`,
      answer: right,
      errors: [
        err(right + gift, 'Left out the gift.', 'It explains a part of the growth, and it was not earned.', true),
        err(income, 'Gave the whole income.', 'The question asks for the part that was not declared.'),
        err(Math.abs(right - living), 'Left out the living costs.', 'What the family used up had to be earned first.'),
        err(right + 2 * gift, 'Added the gift.', 'It has to come out, as it was not earned.'),
        err(Math.abs(right - gift), 'Deducted the gift twice.', 'It comes out of the growth once.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const w = (c: number) => worth(Object.fromEntries((Object.keys(WEALTH) as (keyof Wealth)[]).map((x) => [x, val(q, WEALTH[x], c)])) as Wealth);
    const [shown = NaN, living = NaN, gift = NaN] = amounts(q);
    return w(2) - w(1) + living - gift - shown;
  },
});

// ---------------------------------------------------------------- c4: adjustments

const DRAFT = { capital: 'Capital in the draft statement of affairs', machine: 'Machine, in the draft at cost', bad: 'Due from a customer who cannot pay, in the draft', rent: 'Rent unpaid on 31 March, not in the draft', ahead: 'Insurance paid for April to June, not in the draft', wages: 'Wages unpaid on 31 March, in the draft as a debt' } as const;

const trueCapital = figureTemplate({
  id: 'A40.closing-capital-put-right',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const pct = rng.pick([10, 15, 20]);
    const p = { capital: rng.step(1_50_000, 3_50_000, 1000), machine: rng.step(50_000, 1_20_000, 2000), bad: k(2000, 8000), rent: k(3000, 12_000), ahead: k(1500, 7000), wages: k(3000, 10_000) };
    const worn = (p.machine * pct) / 100;
    const right = p.capital - worn - p.bad - p.rent + p.ahead;
    if (p.ahead === p.wages) return null;
    return {
      text: `${pickPerson(rng)} has drafted a statement of affairs on 31 March 2026. The machine was bought on 1 April 2025 and loses ${pct}% a year. What is the closing capital after all adjustments?`,
      tables: [lines(DRAFT, p)],
      hints: ['Ask of each line: is the draft wrong without a change?'],
      working: [
        { title: 'Depreciation', text: `${r(p.machine)} × ${pct}% = ${r(worn)}` },
        { title: 'Closing capital', text: `${r(p.capital)} − ${r(worn)} − ${r(p.bad)} − ${r(p.rent)} + ${r(p.ahead)} = ${r(right)}` },
      ],
      explanation: `The true closing capital is ${r(right)}. The wages were in the draft already.`,
      answer: right,
      errors: [
        err(right - p.wages, 'Deducted the unpaid wages again.', 'The draft shows them as a debt, so its capital is lower for them already.', true),
        err(right - 2 * p.ahead, 'Deducted the insurance paid ahead.', 'The cover is still to come. It is an asset that the draft left out.'),
        err(right + 2 * p.rent, 'Added the unpaid rent.', 'It is a debt that the draft left out.'),
        err(right + worn, 'Left out the depreciation.', 'The machine is one year older and worth less than it cost.'),
        err(right + p.bad, 'Left the bad debt among the debtors.', 'The customer cannot pay, so nothing will come in.'),
      ],
    };
  },
  check: (q) => val(q, DRAFT.capital) - (val(q, DRAFT.machine) * (percents(q)[0] ?? NaN)) / 100 - val(q, DRAFT.bad) - val(q, DRAFT.rent) + val(q, DRAFT.ahead),
});

const DAY = { stock: 'Stock, at cost', debtors: 'Debtors', tools: 'Tools, at the value of 1 April 2025', cash: 'Cash and bank', creditors: 'Creditors', wages: 'Wages outstanding' } as const;

const onceOnly = figureTemplate({
  id: 'A40.profit-with-adjustments-made-once',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const [pct, dep] = [5, rng.pick([10, 15, 20])];
    const p = { stock: k(50_000, 1_10_000), debtors: rng.step(40_000, 90_000, 1000), tools: rng.step(30_000, 80_000, 2000), cash: k(12_000, 40_000), creditors: k(20_000, 50_000), wages: k(3000, 9000) };
    const [drawn, goods] = [k(30_000, 70_000), k(3000, 9000)];
    const [reserve, worn] = [(p.debtors * pct) / 100, (p.tools * dep) / 100];
    const closing = p.stock + p.debtors + p.tools + p.cash - p.creditors - p.wages - reserve - worn;
    const right = k(40_000, 1_00_000);
    const opening = closing + drawn + goods - right;
    if (opening < 50_000 || !whole(reserve, worn) || p.wages === goods) return null;
    return {
      text: `The capital of ${pickPerson(rng)} was ${r(opening)} on 1 April 2025. The list below was made on 31 March 2026. During the year ${r(drawn)} was drawn in cash, and goods costing ${r(goods)} were taken home. What was the net profit?`,
      tables: [lines(DAY, p)],
      conventions: [`Tools lose ${dep}% a year, and ${pct}% of the debtors is to be provided for as doubtful. The list contains no entry for either.`],
      hints: ['Which adjustments does the list contain already?', 'Were the goods taken home still in the stock that was counted?'],
      working: [
        { title: 'Capital in the list', text: `${r(closing + reserve + worn)} after creditors and wages` },
        { title: 'Provision and depreciation', text: `${r(reserve)} + ${r(worn)} = ${r(reserve + worn)}` },
        { title: 'True closing capital', text: r(closing) },
        { title: 'Net profit', text: `${r(closing)} + ${r(drawn)} + ${r(goods)} − ${r(opening)} = ${r(right)}` },
      ],
      explanation: `The net profit was ${r(right)}. Each adjustment is made once: in the list or after it.`,
      answer: right,
      errors: [
        err(right - goods, 'Left out the goods taken home.', 'They are not in the stock that was counted, so they are drawings that have to be added back.', true),
        err(right - p.wages, 'Deducted the outstanding wages again.', 'They are in the list as a debt.'),
        err(right + worn, 'Left out the depreciation of the tools.', 'The list shows them at the value of a year ago.'),
        err(right + reserve + worn, 'Took the list as final.', 'The provision and the depreciation are still to be made.'),
        err(right - 2 * goods, 'Deducted the goods taken home.', 'They are a kind of drawings, and drawings are added back.'),
      ],
    };
  },
  check: (q) => {
    const [opening = NaN, drawn = NaN, goods = NaN] = amounts(q);
    const [dep = NaN, pct = NaN] = [...(q.conventions[0] ?? '').matchAll(/(\d+)%/g)].map((m) => Number(m[1]));
    const v = (k: keyof typeof DAY) => val(q, DAY[k]);
    return v('stock') + (v('debtors') * (100 - pct)) / 100 + (v('tools') * (100 - dep)) / 100 + v('cash') - v('creditors') - v('wages') + drawn + goods - opening;
  },
});

// ---------------------------------------------------------------- c5: drawings and fresh capital

const missingDrawings = figureTemplate({
  id: 'A40.drawings-that-were-not-noted',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 1000);
    const [opening, fresh, profit, right] = [k(1_00_000, 2_60_000), k(15_000, 50_000), k(90_000, 1_80_000), k(50_000, 1_40_000)];
    const closing = opening + fresh + profit - right;
    if (closing === opening || Math.abs(opening + profit - closing - fresh) < 2000) return null;
    return {
      text: `${pickPerson(rng)} never noted the money taken from the business. The capital was ${r(opening)} on 1 April 2025 and ${r(closing)} on 31 March 2026. A legacy of ${r(fresh)} was put into the business, and the profit of the year was ${r(profit)}. How much was taken out?`,
      hints: ['How large would the closing capital be, had nothing been taken out?'],
      working: [
        { title: 'Capital without any drawings', text: `${r(opening)} + ${r(fresh)} + ${r(profit)} = ${r(opening + fresh + profit)}` },
        { title: 'Drawings', text: `${r(opening + fresh + profit)} − ${r(closing)} = ${r(right)}` },
      ],
      explanation: `Drawings were ${r(right)}.`,
      answer: right,
      errors: [
        err(right - fresh, 'Left out the legacy.', 'It was put into the business, so it raised the capital too.', true),
        err(profit, 'Took the profit as the drawings.', 'That would be right only if the capital had not changed.'),
        err(right - 2 * fresh, 'Deducted the legacy.', 'It is added to the opening capital, as private money brought in.'),
        err(right + 2 * (closing - opening), 'Exchanged the two capitals.', 'The opening capital is the starting point, and the closing capital is what is left.'),
        err(right + fresh, 'Counted the legacy twice.', 'It came in once.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const [opening = NaN, closing = NaN, fresh = NaN, profit = NaN] = amounts(q);
    return opening + fresh + profit - closing;
  },
});

const PAID = { month: 'Cash taken for the household, every month', rent: 'Rent paid by the business for the building, for the year', premium: 'Premium on the trader’s life policy, paid by the business', customer: 'Collected from a customer into the trader’s private account', supplier: 'Paid to a supplier from the trader’s private account' } as const;

const allDrawings = figureTemplate({
  id: 'A40.all-kinds-of-drawings',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [name, share] = rng.pick([['one-third', 3], ['one-fourth', 4], ['one-half', 2]] as const);
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { month: k(3000, 9000), rent: rng.step(36_000, 96_000, 12_000), premium: k(4000, 15_000), customer: k(3000, 14_000), supplier: k(3000, 12_000) };
    const right = 12 * p.month + p.rent / share + p.premium + p.customer;
    return {
      text: `${pickPerson(rng)} lives above the shop, in ${name} of the building. What were the total drawings in ${YEAR}?`,
      tables: [lines(PAID, p)],
      conventions: ['The rent is divided by the space used. Money paid in for the business is treated as fresh capital, and is not set against drawings.'],
      hints: ['Follow the money: from the business to private use.'],
      working: [
        { title: 'Household', text: `12 × ${r(p.month)} = ${r(12 * p.month)}` },
        { title: 'Rent of the home', text: `${r(p.rent)} ÷ ${share} = ${r(p.rent / share)}` },
        { title: 'Premium and the customer’s money', text: `${r(p.premium)} + ${r(p.customer)}` },
        { title: 'Drawings', text: r(right) },
      ],
      explanation: `Drawings were ${r(right)}. The payment to the supplier is fresh capital.`,
      answer: right,
      errors: [
        err(right - p.customer, 'Left out the money collected from the customer.', 'It belonged to the business and went to the trader.', true),
        err(right + p.supplier, 'Added the payment to the supplier.', 'Private money paid a debt of the business. That is fresh capital.'),
        err(right - p.rent / share + p.rent, 'Took the whole rent as private.', `The shop uses the rest of the building, so only ${name} is private.`),
        err(right - p.supplier, 'Set the payment to the supplier against the drawings.', 'The note says that it is fresh capital.'),
        err(right - p.rent / share, 'Left out the rent of the home.', 'The business paid for a place where the family lives.'),
      ],
    };
  },
  check: (q) => 12 * val(q, PAID.month) + val(q, PAID.rent) / ({ 'one-third': 3, 'one-fourth': 4, 'one-half': 2 }[/in (one-\w+) of/.exec(q.prompt.text)?.[1] ?? ''] ?? NaN) + val(q, PAID.premium) + val(q, PAID.customer),
});

const moneyIn = figureTemplate({
  id: 'A40.private-money-put-in',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([10, 12, 15, 20]);
    const k = (a: number, b: number) => rng.step(a, b, 1000);
    const [opening, sales, drawn, right] = [k(1_50_000, 3_00_000), rng.step(5_00_000, 9_00_000, 10_000), k(50_000, 1_20_000), k(25_000, 90_000)];
    const profit = (sales * pct) / 100;
    const closing = opening + profit + right - drawn;
    if (closing <= opening + 2000 || closing - opening === right) return null;
    return {
      text: `${pickPerson(rng)} put private savings into the business in ${YEAR}, but does not remember how much. The capital rose from ${r(opening)} to ${r(closing)}. Sales were ${r(sales)}, on which the net profit is always ${pct}%. Drawings were ${r(drawn)}. How much was put in?`,
      hints: ['First the profit. What part of the growth does it explain?'],
      working: [
        { title: 'Profit', text: `${r(sales)} × ${pct}% = ${r(profit)}` },
        { title: 'Money put in', text: `${r(closing)} + ${r(drawn)} − ${r(profit)} − ${r(opening)} = ${r(right)}` },
      ],
      explanation: `The savings put in were ${r(right)}.`,
      answer: right,
      errors: [
        err(closing - opening, 'Took the whole growth of the capital.', 'Profit added to it, and drawings took from it.', true),
        err(Math.abs(right - drawn), 'Left out the drawings.', 'They made the capital smaller, so they are added back.'),
        err(right + profit, 'Left out the profit.', 'It explains a part of the growth.'),
        err(Math.abs(right - 2 * drawn), 'Deducted the drawings.', 'Without them the closing capital would have been larger, so they are added back.'),
        err(right + drawn, 'Added the drawings twice.', 'They were taken out once.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const [opening = NaN, closing = NaN, sales = NaN, drawn = NaN] = amounts(q);
    return closing + drawn - opening - (sales * (percents(q)[0] ?? NaN)) / 100;
  },
});

// ---------------------------------------------------------------- c6: interest and commission

const afterInterest = figureTemplate({
  id: 'A40.profit-left-after-interest',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([6, 8, 10, 12]);
    const [opening, fresh, drawn] = [rng.step(1_00_000, 3_00_000, 10_000), rng.step(20_000, 80_000, 10_000), 12 * rng.step(3000, 10_000, 1000)];
    const profit = rng.step(80_000, 1_60_000, 1000);
    const closing = opening + fresh + profit - drawn;
    const [onOpening, onFresh, onDrawn] = [(opening * pct) / 100, (fresh * pct) / 200, (drawn * pct) / 200];
    const right = profit - onOpening - onFresh + onDrawn;
    if (!whole(onFresh, onDrawn) || closing === opening) return null;
    return {
      text: `The capital of ${pickPerson(rng)} was ${r(opening)} on 1 April 2025 and ${r(closing)} on 31 March 2026, before any interest. Another ${r(fresh)} was brought in on 1 October 2025, and ${r(drawn / 12)} was drawn every month. Interest at ${pct}% a year is allowed on capital and charged on drawings. What profit is left after interest?`,
      conventions: ['Drawings were made evenly, so interest on them is counted for six months on average.'],
      hints: ['First the profit by comparison. Interest on capital makes it smaller, and interest on drawings makes it larger.'],
      working: [
        { title: 'Profit by comparison', text: `${r(closing)} + ${r(drawn)} − ${r(fresh)} − ${r(opening)} = ${r(profit)}` },
        { title: 'Interest on capital', text: `${r(onOpening)} for the year + ${r(onFresh)} for six months = ${r(onOpening + onFresh)}` },
        { title: 'Interest on drawings', text: `${r(drawn)} × ${pct}% × 6/12 = ${r(onDrawn)}` },
        { title: 'Profit left', text: `${r(profit)} − ${r(onOpening + onFresh)} + ${r(onDrawn)} = ${r(right)}` },
      ],
      explanation: `${r(right)} is left. Interest moves an amount within the capital, so the closing capital stays the same.`,
      answer: right,
      errors: [
        err(right - 2 * onDrawn, 'Deducted the interest on drawings.', 'It is charged to the trader, so it is an income of the business.', true),
        err(right - onFresh, 'Counted interest on the fresh capital for a full year.', 'It came in on 1 October, so it served for six months.'),
        err(profit, 'Stopped at the profit by comparison.', 'Interest on capital and on drawings is still to be brought in.'),
        err(right + onDrawn, 'Counted interest on all drawings for a full year.', 'The money was taken month by month, so six months is the average.'),
        err(profit + onOpening + onFresh - onDrawn, 'Turned both kinds of interest the wrong way round.', 'Interest on capital is a charge, and interest on drawings an income.'),
      ],
    };
  },
  check: (q) => {
    const [opening = NaN, closing = NaN, fresh = NaN, month = NaN] = amounts(q);
    const rate = (percents(q)[0] ?? NaN) / 100;
    return Math.round((closing + 12 * month - fresh - opening - opening * rate - (fresh * rate) / 2 + 6 * month * rate) * 100) / 100;
  },
});

const managerDue = figureTemplate({
  id: 'A40.commission-still-due-to-the-manager',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([5, 10, 20, 25]);
    const net = rng.step(80_000, 2_00_000, 4000);
    const fee = (net * pct) / 100;
    const before = net + fee;
    const paid = Math.round((fee * rng.pick([30, 40, 60])) / 100_000) * 1000 || 1000;
    const [opening, drawn] = [rng.step(1_40_000, 3_00_000, 1000), (100 + pct) * rng.step(400, 800, 20)];
    const closing = opening + before - drawn;
    const right = commissionOn(before, pct, 'after') - paid;
    if (right < 1000 || paid === right) return null;
    return {
      text: `The manager of ${pickPerson(rng)} is to receive ${pct}% of the net profit after charging this commission. ${r(paid)} was paid on account in the year, and is shown in the closing list as due from the manager. The capital was ${r(opening)} on 1 April 2025 and is ${r(closing)} on 31 March 2026, before the commission is brought in. Drawings were ${r(drawn)}. How much is still due to the manager?`,
      hints: ['Find the profit before the commission. The amount paid on account is still among the assets.'],
      working: [
        { title: 'Profit before the commission', text: `${r(closing)} + ${r(drawn)} − ${r(opening)} = ${r(before)}` },
        { title: 'Commission', text: `${r(before)} × ${pct} ÷ ${100 + pct} = ${r(fee)}` },
        { title: 'Still due', text: `${r(fee)} − ${r(paid)} = ${r(right)}` },
      ],
      explanation: `The commission is ${r(fee)}, and ${r(right)} of it is still due. The net profit is ${r(net)}.`,
      answer: right,
      errors: [
        err(fee, 'Forgot the amount paid on account.', 'It settles a part of the commission.', true),
        err((before * pct) / 100 - paid, 'Worked the commission on the profit before charging it.', `The terms say after charging it, so the base is ${100 + pct} parts and the commission ${pct} parts.`),
        err(((before - drawn) * pct) / (100 + pct) - paid, 'Left out the drawings.', 'They made the closing capital smaller, and have to be added back.'),
        err(paid, 'Gave the amount paid already.', 'The question asks for what is still due.'),
        err((before * pct) / 100, 'Took the commission before charging it, and forgot the amount paid.', 'Two steps are missing.'),
      ].filter((e) => whole(e.value) && e.value > 0),
    };
  },
  check: (q) => {
    const [paid = NaN, opening = NaN, closing = NaN, drawn = NaN] = amounts(q);
    const pct = percents(q)[0] ?? NaN;
    return ((closing + drawn - opening) * pct) / (100 + pct) - paid;
  },
});

// ---------------------------------------------------------------- c7: partners

const PAIRS = [['Asha', 'Bimal'], ['Chetan', 'Divya'], ['Esha', 'Firoz'], ['Gita', 'Hari'], ['Jaya', 'Kiran']] as const;

const partnerShare = figureTemplate({
  id: 'A40.salary-and-share-of-a-partner',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b] = rng.pick(PAIRS);
    const [x, y] = rng.pick([[3, 2], [2, 1], [3, 1], [5, 3]] as const);
    const month = rng.step(2000, 6000, 500);
    const rest = rng.step(60_000, 1_80_000, 1000);
    const salary = 12 * month;
    const profit = rest + salary;
    const [opening, dA, dB] = [rng.step(2_00_000, 5_00_000, 1000), rng.step(30_000, 70_000, 1000), rng.step(20_000, 60_000, 1000)];
    const closing = opening + profit - dA - dB;
    const part = (rest * y) / (x + y);
    const right = salary + part;
    if (!whole(part, (profit * y) / (x + y)) || closing === opening || dA === dB) return null;
    return {
      text: `${a} and ${b} share profits in the ratio ${x}:${y}. By the statements of affairs their combined capital was ${r(opening)} on 1 April 2025 and ${r(closing)} on 31 March 2026. ${a} drew ${r(dA)} and ${b} drew ${r(dB)}. ${b} is entitled to a salary of ${r(month)} a month, which has not been paid or entered. How much is credited to ${b} for salary and share of profit together?`,
      hints: ['First the profit of the firm. Then the salary, and only then the ratio.'],
      working: [
        { title: 'Profit of the firm', text: `${r(closing)} + ${r(dA)} + ${r(dB)} − ${r(opening)} = ${r(profit)}` },
        { title: 'After the salary', text: `${r(profit)} − ${r(salary)} = ${r(rest)}` },
        { title: `Share of ${b}`, text: `${r(rest)} × ${y}/${x + y} = ${r(part)}` },
        { title: 'Together', text: `${r(salary)} + ${r(part)} = ${r(right)}` },
      ],
      explanation: `${b} is credited with ${r(right)}, and ${a} with ${r(rest - part)}.`,
      answer: right,
      errors: [
        err(salary + (profit * y) / (x + y), 'Shared the whole profit, and gave the salary on top.', 'The salary is taken out of the profit first. Only the rest is shared.', true),
        err(part, 'Gave the share only.', 'The salary is credited as well.'),
        err((profit * y) / (x + y), 'Left out the salary altogether.', `${b} is entitled to it before the profit is shared.`),
        err(salary + rest - part, 'Used the wrong part of the ratio.', `${b} has ${y} ${y === 1 ? 'part' : 'parts'} of ${x + y}.`),
        err(right - dB, `Deducted the drawings of ${b}.`, 'The question asks what is credited. Drawings are on the other side of the account.'),
      ],
    };
  },
  check: (q) => {
    const [opening = NaN, closing = NaN, dA = NaN, dB = NaN, month = NaN] = amounts(q);
    const [x, y] = [grab(q, /ratio (\d):/), grab(q, /ratio \d:(\d)/)];
    return 12 * month + ((closing + dA + dB - opening - 12 * month) * y) / (x + y);
  },
});

const partnerCapital = figureTemplate({
  id: 'A40.closing-capital-of-one-partner',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b] = rng.pick(PAIRS);
    const pct = rng.pick([5, 6, 8, 10]);
    const k = (lo: number, hi: number, by = 1000) => rng.step(lo, hi, by);
    const [cA, cB] = [k(1_50_000, 3_00_000, 10_000), k(80_000, 2_00_000, 10_000)];
    const [dA, dB] = [k(30_000, 80_000), k(20_000, 60_000)];
    const rest = 2 * k(30_000, 90_000, 500);
    const [iA, iB] = [(cA * pct) / 100, (cB * pct) / 100];
    const profit = rest + iA + iB;
    const closing = cA + cB + profit - dA - dB;
    const right = cA + iA + rest / 2 - dA;
    if (cA === cB || dA === dB || Math.abs(iA - iB) < 1000 || !whole(iA, iB)) return null;
    return {
      text: `${a} and ${b} began the year on 1 April 2025 with capitals of ${r(cA)} and ${r(cB)}. They allow interest at ${pct}% on these capitals and share the rest equally. On 31 March 2026 the assets of the firm exceed its debts by ${r(closing)}. ${a} drew ${r(dA)} and ${b} drew ${r(dB)}. What is the closing capital of ${a}?`,
      hints: [`The combined figure gives the profit of the firm. Then follow ${a} alone.`],
      working: [
        { title: 'Profit of the firm', text: `${r(closing)} + ${r(dA + dB)} − ${r(cA + cB)} = ${r(profit)}` },
        { title: 'After interest on capital', text: `${r(profit)} − ${r(iA)} − ${r(iB)} = ${r(rest)}, half of which is ${r(rest / 2)}` },
        { title: `Capital of ${a}`, text: `${r(cA)} + ${r(iA)} + ${r(rest / 2)} − ${r(dA)} = ${r(right)}` },
      ],
      explanation: `${a} has ${r(right)} and ${b} has ${r(closing - right)}. Together they have ${r(closing)}, as the statement of affairs says.`,
      answer: right,
      errors: [
        err(cA + profit / 2 - dA, 'Shared the whole profit equally, without interest.', 'Interest on capital comes first, and the larger capital earns more of it.', true),
        err(right + dA, `Left out the drawings of ${a}.`, 'They come out of the capital of the partner who drew them.'),
        err(right - iA, `Left out the interest of ${a}.`, 'It is credited beside the share of profit.'),
        err(closing / 2, 'Halved the combined capital.', 'The partners share profits equally, not capitals.'),
        err(right + iB, `Credited all the interest to ${a}.`, 'Each partner receives interest on that partner’s own capital only.'),
      ],
    };
  },
  check: (q) => {
    const [cA = NaN, cB = NaN, closing = NaN, dA = NaN, dB = NaN] = amounts(q);
    const i = (percents(q)[0] ?? NaN) / 100;
    return Math.round((cA * (1 + i) - dA + (closing + dA + dB - (cA + cB) * (1 + i)) / 2) * 100) / 100;
  },
});

export const figureTemplates: Template[] = [
  capitalFromList, openingTraced, simple, fromChanges, undisclosed, trueCapital, onceOnly, missingDrawings, allDrawings, moneyIn, afterInterest, managerDue, partnerShare, partnerCapital,
].map((t) => twoMarks(t));
