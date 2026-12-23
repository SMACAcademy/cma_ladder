/**
 * C17 figure templates: creditors, debtors and bank, costs with outstanding and prepaid amounts,
 * an asset built by the firm, profit, and the final accounts. The options are the exact results of
 * named slips, and each `check` works the figure again from the printed question.
 */
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { RUPEES, amounts, err, figureTemplate, grab, money, percents, pickFirm, pickMonth, rupees, val } from './costing.shared';

const ONE_SET = 'The firm keeps integrated accounts.';

// ---------------------------------------------------------------- c3: suppliers, customers, bank

const CR = { open: 'Opening balance of creditors', bought: 'Material bought on credit', cash: 'Material bought by cheque', back: 'Material returned to suppliers not yet paid', paid: 'Paid to creditors' } as const;

const creditors = figureTemplate({
  id: 'C17.closing-balance-of-creditors',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = { open: rng.step(14_000, 40_000, 500), bought: rng.step(60_000, 1_40_000, 500), cash: rng.step(8000, 30_000, 500), back: rng.step(1500, 8000, 500), paid: 0 };
    p.paid = p.bought - rng.step(-8000, 20_000, 500);
    const right = p.open + p.bought - p.back - p.paid;
    if (right < 10_000) return null;
    return {
      text: `Find the closing balance of the Creditors Account of ${pickFirm(rng)} for ${pickMonth(rng)}.`,
      tables: [money(Object.entries(CR).map(([k, l]) => [l, p[k as keyof typeof p]]))],
      conventions: [ONE_SET],
      hints: ['Which of these items change what is owed to suppliers?'],
      working: [
        { title: 'Credits', text: `${rupees(p.open)} + ${rupees(p.bought)} = ${rupees(p.open + p.bought)}` },
        { title: 'Debits', text: `${rupees(p.back)} + ${rupees(p.paid)} = ${rupees(p.back + p.paid)}` },
        { title: 'Balance', text: `${rupees(p.open + p.bought)} − ${rupees(p.back + p.paid)} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} is owed at the end. Material bought by cheque was never owed.`,
      answer: right,
      errors: [
        err(right + p.cash, 'Added the material bought by cheque.', 'It is credited to the bank, not to creditors.', true),
        err(right + 2 * p.back, 'Added the material returned.', 'A return lowers what is owed.'),
        err(right + p.back, 'Left out the material returned.', 'A return lowers what is owed.'),
        err(right - p.open, 'Left out the opening balance.', 'What was owed at the start is owed until it is paid.'),
        err(right - p.cash, 'Deducted the material bought by cheque.', 'It does not pass through the Creditors Account.'),
      ],
    };
  },
  check: (q) => val(q, CR.open) + val(q, CR.bought) - val(q, CR.back) - val(q, CR.paid),
});

const DR = { open: 'Opening balance of debtors', close: 'Closing balance of debtors', got: 'Received from debtors by cheque', bad: 'Bad debts written off', cash: 'Goods sold for cash' } as const;

const sales = figureTemplate({
  id: 'C17.total-sales-from-debtors',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = { open: rng.step(20_000, 60_000, 500), close: rng.step(20_000, 70_000, 500), got: rng.step(1_20_000, 2_40_000, 1000), bad: rng.step(1000, 6000, 500), cash: rng.step(10_000, 40_000, 500) };
    if (Math.abs(p.close - p.open) < 3000) return null;
    const credit = p.got + p.bad + p.close - p.open;
    const right = credit + p.cash;
    return {
      text: `What amount do the integrated accounts of ${pickFirm(rng)} show as total sales for the year?`,
      tables: [money(Object.entries(DR).map(([k, l]) => [l, p[k as keyof typeof p]]))],
      conventions: ['No goods were returned, and no discount was allowed.'],
      hints: ['Credit sales are the missing debit of the Debtors Account.'],
      working: [
        { title: 'Credit side of debtors', text: `${rupees(p.got)} + ${rupees(p.bad)} + ${rupees(p.close)} = ${rupees(credit + p.open)}` },
        { title: 'Credit sales', text: `${rupees(credit + p.open)} − ${rupees(p.open)} = ${rupees(credit)}` },
        { title: 'Total sales', text: `${rupees(credit)} + ${rupees(p.cash)} = ${rupees(right)}` },
      ],
      explanation: `Total sales are ${rupees(right)}, of which ${rupees(credit)} were on credit.`,
      answer: right,
      errors: [
        err(p.got + p.bad + p.open - p.close + p.cash, 'Exchanged the opening and the closing balance.', 'What is still owed at the end was sold this year; the opening balance was sold before.', true),
        err(credit, 'Left out the goods sold for cash.', 'They are sales, though they never reach the Debtors Account.'),
        err(right - p.bad, 'Left out the bad debts.', 'The goods were sold, though the money will not come.'),
        err(p.got + p.cash, 'Took the money received as sales.', 'Sales differ from receipts by what is still owed and what is lost.'),
        err(right + p.open, 'Did not deduct the opening balance.', 'These goods were sold in the year before.'),
      ],
    };
  },
  check: (q) => val(q, DR.close) - val(q, DR.open) + val(q, DR.got) + val(q, DR.bad) + val(q, DR.cash),
});

const CP = { open: 'Opening balance of creditors', close: 'Closing balance of creditors', paid: 'Paid to creditors', off: 'Discount received from creditors', back: 'Material returned to creditors', cheque: 'Material bought by cheque' } as const;

const purchases = figureTemplate({
  id: 'C17.material-taken-into-the-store',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = { open: rng.step(16_000, 50_000, 500), close: rng.step(16_000, 60_000, 500), paid: rng.step(90_000, 1_80_000, 1000), off: rng.step(1000, 4500, 500), back: rng.step(2000, 9000, 500), cheque: rng.step(8000, 30_000, 500) };
    if (Math.abs(p.close - p.open) < 3000) return null;
    const credit = p.paid + p.off + p.back + p.close - p.open;
    const right = credit + p.cheque;
    return {
      text: `Creditors of ${pickFirm(rng)} are all suppliers of material for the store. What total was debited to Stores Ledger Control for purchases in the year?`,
      tables: [money(Object.entries(CP).map(([k, l]) => [l, p[k as keyof typeof p]]))],
      conventions: [ONE_SET, 'Purchases are entered in full. Returns are credited to Stores Ledger Control, and discount received to the Profit and Loss Account.'],
      hints: ['Find the missing credit of the Creditors Account first.'],
      working: [
        { title: 'Debit side of creditors', text: `${rupees(p.paid)} + ${rupees(p.off)} + ${rupees(p.back)} + ${rupees(p.close)} = ${rupees(credit + p.open)}` },
        { title: 'Bought on credit', text: `${rupees(credit + p.open)} − ${rupees(p.open)} = ${rupees(credit)}` },
        { title: 'All purchases', text: `${rupees(credit)} + ${rupees(p.cheque)} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} was debited to Stores Ledger Control for purchases.`,
      answer: right,
      errors: [
        err(p.paid + p.off + p.back + p.open - p.close + p.cheque, 'Exchanged the opening and the closing balance.', 'The closing balance was bought this year and is still unpaid.', true),
        err(right - p.cheque, 'Left out the material bought by cheque.', 'It enters the store too, though it was never owed.'),
        err(right - 2 * p.off, 'Deducted the discount received.', 'It settled a part of the debt, so it stands on the debit side of creditors.'),
        err(right - p.back, 'Left out the material returned.', 'It had been bought, and was entered in full.'),
        err(right + p.open, 'Did not deduct the opening balance.', 'That material was bought in the year before.'),
      ],
    };
  },
  check: (q) => val(q, CP.cheque) + val(q, CP.close) - val(q, CP.open) + val(q, CP.paid) + val(q, CP.off) + val(q, CP.back),
});

const BK = { open: 'Opening balance at the bank', debtors: 'Received from debtors', suppliers: 'Paid to creditors', wages: 'Wages paid', dep: 'Depreciation of machines', factory: 'Factory expenses paid', issue: 'Material issued to jobs', machine: 'Machine bought by cheque' } as const;

const bank = figureTemplate({
  id: 'C17.closing-balance-of-bank',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = { open: rng.step(20_000, 60_000, 500), debtors: rng.step(1_80_000, 2_80_000, 1000), suppliers: rng.step(60_000, 90_000, 500), wages: rng.step(36_000, 60_000, 500), dep: rng.step(6000, 16_000, 500), factory: rng.step(12_000, 30_000, 500), issue: rng.step(40_000, 80_000, 500), machine: rng.step(10_000, 40_000, 500) };
    const out = p.suppliers + p.wages + p.factory + p.machine;
    const right = p.open + p.debtors - out;
    if (right < 25_000) return null;
    return {
      text: `Find the closing balance of the Bank Account in the integrated ledger of ${pickFirm(rng)}.`,
      tables: [money(Object.entries(BK).map(([k, l]) => [l, p[k as keyof typeof p]]))],
      conventions: ['All receipts and payments go through the bank.'],
      hints: ['Two of the items move no money.'],
      working: [
        { title: 'Money in', text: `${rupees(p.open)} + ${rupees(p.debtors)} = ${rupees(p.open + p.debtors)}` },
        { title: 'Money out', text: `${rupees(p.suppliers)} + ${rupees(p.wages)} + ${rupees(p.factory)} + ${rupees(p.machine)} = ${rupees(out)}` },
        { title: 'Balance', text: `${rupees(p.open + p.debtors)} − ${rupees(out)} = ${rupees(right)}` },
      ],
      explanation: `The bank balance is ${rupees(right)}. Depreciation and the issue of material are entries without any payment.`,
      answer: right,
      errors: [
        err(right - p.dep, 'Deducted the depreciation.', 'No money is paid for it; a provision is credited.', true),
        err(right - p.issue, 'Deducted the material issued.', 'The material moved from the store to the jobs; it was paid for as a purchase.'),
        err(right + p.machine, 'Left out the machine.', 'It is not a cost of the month, but the money has left the bank.'),
        err(right - p.open, 'Left out the opening balance.', 'The money was there at the start.'),
        err(right + p.factory, 'Left out the factory expenses.', 'They were paid through the bank.'),
      ],
    };
  },
  check: (q) => val(q, BK.open) + val(q, BK.debtors) - val(q, BK.suppliers) - val(q, BK.wages) - val(q, BK.factory) - val(q, BK.machine),
});

// ---------------------------------------------------------------- c4: analysis

const W = { paid: 'Wages paid in the month', before: 'Paid for the month before, included above', after: 'Earned in the month and still to be paid' } as const;

const wages = figureTemplate({
  id: 'C17.wages-charged-to-the-month',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = { paid: rng.step(60_000, 1_40_000, 500), before: rng.step(4000, 16_000, 500), after: rng.step(4000, 16_000, 500) };
    if (Math.abs(p.before - p.after) < 1500) return null;
    const right = p.paid - p.before + p.after;
    return {
      text: `What amount of wages is analysed over jobs and overheads for ${pickMonth(rng)} by ${pickFirm(rng)}?`,
      tables: [money(Object.entries(W).map(([k, l]) => [l, p[k as keyof typeof p]]))],
      conventions: [ONE_SET],
      hints: ['The jobs of the month bear the wages earned in the month.'],
      working: [
        { title: 'Take out the month before', text: `${rupees(p.paid)} − ${rupees(p.before)} = ${rupees(p.paid - p.before)}` },
        { title: 'Add what is outstanding', text: `${rupees(p.paid - p.before)} + ${rupees(p.after)} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} was earned in the month, and is charged to it.`,
      answer: right,
      errors: [
        err(p.paid, 'Took the wages paid as the wages of the month.', 'A part was earned in the month before, and a part is not paid yet.', true),
        err(p.paid + p.before - p.after, 'Turned both adjustments the wrong way round.', 'Wages of the month before go out, and outstanding wages come in.'),
        err(p.paid + p.after, 'Left the wages of the month before in the total.', 'The jobs of that month have borne them.'),
        err(p.paid - p.before, 'Left out the wages still to be paid.', 'They were earned in the month.'),
        err(p.paid - p.before - p.after, 'Deducted the wages still to be paid.', 'They were earned in the month, so they are added.'),
      ],
    };
  },
  check: (q) => val(q, W.paid) - val(q, W.before) + val(q, W.after),
});

const own = figureTemplate({
  id: 'C17.machine-built-by-the-firm',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const total = rng.step(60_000, 1_20_000, 1000);
    const share = rng.pick([10, 15, 20, 25]);
    const pct = rng.pick([50, 60, 80, 120, 150]);
    const steel = rng.step(12_000, 40_000, 500);
    const labour = (total * share) / 100;
    const over = (labour * pct) / 100;
    if (!Number.isInteger(over) || !Number.isInteger(labour)) return null;
    const right = steel + labour + over;
    return {
      text: `${pickFirm(rng)} built a machine for its own use. Material of ${rupees(steel)} came from the store. Direct wages of the month were ${rupees(total)}, and ${share}% of them were for the machine. Factory overheads are absorbed at ${pct}% of direct wages. What amount is debited to the Machinery Account?`,
      conventions: [ONE_SET, 'The machine bears overheads at the same rate as jobs.'],
      hints: ['Treat the machine like a job, then debit its cost to the asset.'],
      working: [
        { title: 'Wages', text: `${rupees(total)} × ${share}% = ${rupees(labour)}` },
        { title: 'Overheads', text: `${rupees(labour)} × ${pct}% = ${rupees(over)}` },
        { title: 'Cost of the machine', text: `${rupees(steel)} + ${rupees(labour)} + ${rupees(over)} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} is debited to Machinery. The control accounts of stores, wages and overheads are credited.`,
      answer: right,
      errors: [
        err(steel + labour, 'Left out the overheads.', 'The machine used the factory like any job.', true),
        err(steel + labour + (total * pct) / 100, 'Took overheads on all the direct wages.', `Only ${share}% of the wages were for the machine.`),
        err(labour + over, 'Left out the material.', 'It left the store for the machine.'),
        err(steel + labour + ((steel + labour) * pct) / 100, 'Took overheads on material as well.', 'The rate is a percentage of direct wages only.'),
        err(steel + over, 'Left out the wages.', 'The workers built the machine in the time they were paid for.'),
      ],
    };
  },
  check: (q) => {
    const [steel = NaN, total = NaN] = amounts(q);
    const [share = NaN, pct = NaN] = percents(q);
    return steel + (total * share * (100 + pct)) / 10_000;
  },
});

const EX = { paid: 'Factory rent paid', ahead: 'Part of the rent that is for later months', power: 'Power bill of the month, still unpaid', dep: 'Depreciation of factory machines', indirect: 'Indirect wages of the factory', office: 'Office salaries', oil: 'Oil issued from the store' } as const;

const collected = figureTemplate({
  id: 'C17.factory-overheads-of-the-month',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const absorbed = rng.step(50_000, 90_000, 500);
    const p = { paid: rng.step(15_000, 30_000, 500), ahead: rng.step(4000, 12_000, 500), power: rng.step(5000, 14_000, 500), dep: rng.step(6000, 15_000, 500), indirect: rng.step(8000, 20_000, 500), office: rng.step(9000, 20_000, 500), oil: rng.step(1500, 6000, 500) };
    const spent = p.paid - p.ahead + p.power + p.dep + p.indirect + p.oil;
    const right = absorbed - spent;
    if (right < 4000 || right > 26_000) return null;
    return {
      text: `Factory overheads of ${rupees(absorbed)} were absorbed by the jobs of ${pickFirm(rng)} in ${pickMonth(rng)}. By how much were factory overheads over-absorbed?`,
      tables: [money(Object.entries(EX).map(([k, l]) => [l, p[k as keyof typeof p]]))],
      conventions: [ONE_SET],
      hints: ['Collect what belongs to the factory and to the month, paid or not.'],
      working: [
        { title: 'Rent of the month', text: `${rupees(p.paid)} − ${rupees(p.ahead)} = ${rupees(p.paid - p.ahead)}` },
        { title: 'Overheads incurred', text: `${rupees(p.paid - p.ahead)} + ${rupees(p.power)} + ${rupees(p.dep)} + ${rupees(p.indirect)} + ${rupees(p.oil)} = ${rupees(spent)}` },
        { title: 'Over-absorbed', text: `${rupees(absorbed)} − ${rupees(spent)} = ${rupees(right)}` },
      ],
      explanation: `Overheads of ${rupees(spent)} belong to the month, so ${rupees(right)} is over-absorbed.`,
      answer: right,
      errors: [
        err(right + p.power, 'Left out the power bill, as it is unpaid.', 'The power was used in the month, so it is a cost of the month.', true),
        err(right - p.ahead, 'Charged the whole rent paid.', 'A part of it is prepaid, and belongs to later months.'),
        err(right + p.dep, 'Left out depreciation, as nothing is paid for it.', 'It is a cost of using the machines.'),
        err(right - p.office, 'Included the office salaries.', 'They are not a factory overhead.'),
        err(right + p.oil, 'Left out the oil from the store.', 'It is indirect material.'),
      ],
    };
  },
  check: (q) => grab(q, /overheads of ₹ ([\d,]+) were/) - val(q, EX.paid) + val(q, EX.ahead) - val(q, EX.power) - val(q, EX.dep) - val(q, EX.indirect) - val(q, EX.oil),
});

// ---------------------------------------------------------------- c5: final accounts

const PL = { sales: 'Sales', cost: 'Cost of finished goods sold', selling: 'Selling and office expenses', under: 'Factory overheads under-absorbed', interest: 'Interest paid on a loan', machine: 'Machine bought by cheque', rent: 'Rent received' } as const;

const profit = figureTemplate({
  id: 'C17.profit-of-the-firm',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = { sales: rng.step(2_40_000, 3_60_000, 1000), cost: 0, selling: rng.step(16_000, 36_000, 500), under: rng.step(2000, 9000, 500), interest: rng.step(3000, 12_000, 500), machine: rng.step(12_000, 30_000, 500), rent: rng.step(2500, 10_000, 500) };
    const right = rng.step(24_000, 70_000, 500);
    p.cost = p.sales - p.selling - p.under - p.interest + p.rent - right;
    if (p.interest === p.rent) return null;
    return {
      text: `Find the net profit in the integrated accounts of ${pickFirm(rng)}.`,
      tables: [money(Object.entries(PL).map(([k, l]) => [l, p[k as keyof typeof p]]))],
      conventions: ['Under-absorbed overheads are written off at the end of the year. Income tax is left out.'],
      hints: ['There is one profit here, so finance items count too.'],
      working: [
        { title: 'Income', text: `${rupees(p.sales)} + ${rupees(p.rent)} = ${rupees(p.sales + p.rent)}` },
        { title: 'Charges', text: `${rupees(p.cost)} + ${rupees(p.selling)} + ${rupees(p.under)} + ${rupees(p.interest)} = ${rupees(p.cost + p.selling + p.under + p.interest)}` },
        { title: 'Net profit', text: `${rupees(p.sales + p.rent)} − ${rupees(p.cost + p.selling + p.under + p.interest)} = ${rupees(right)}` },
      ],
      explanation: `The net profit is ${rupees(right)}. The machine is an asset and not a charge.`,
      answer: right,
      errors: [
        err(right + p.interest - p.rent, 'Left out interest and rent received, as cost books do.', 'Integrated accounts are the financial books too, so both count.', true),
        err(right + 2 * p.under, 'Added the under-absorbed overheads.', 'More was spent than was charged to the goods, so it is a further charge.'),
        err(right - p.machine, 'Charged the machine against the profit.', 'It is an asset.'),
        err(right + p.under, 'Left out the under-absorbed overheads.', 'They were spent and have not yet reached the profit.'),
        err(right - 2 * p.rent, 'Deducted the rent received.', 'It is an income.'),
      ],
    };
  },
  check: (q) => val(q, PL.sales) + val(q, PL.rent) - val(q, PL.cost) - val(q, PL.selling) - val(q, PL.under) - val(q, PL.interest),
});

const TB = { machines: 'Machinery, at cost', stores: 'Stores Ledger Control', wip: 'Work-in-Progress Control', finished: 'Finished Goods Control', debtors: 'Debtors', bank: 'Bank', prepaid: 'Prepaid rent', provision: 'Provision for Depreciation', creditors: 'Creditors', wages: 'Outstanding wages', profit: 'Profit and Loss, profit' } as const;
const OWNED = ['machines', 'stores', 'wip', 'finished', 'debtors', 'bank', 'prepaid'] as const;
const OWED = ['provision', 'creditors', 'wages', 'profit'] as const;

function balances(rng: Parameters<Parameters<typeof figureTemplate>[0]['build']>[0]) {
  return { machines: rng.step(1_00_000, 2_00_000, 1000), stores: rng.step(14_000, 40_000, 500), wip: rng.step(10_000, 34_000, 500), finished: rng.step(12_000, 44_000, 500), debtors: rng.step(20_000, 60_000, 500), bank: rng.step(10_000, 50_000, 500), prepaid: rng.step(1000, 6000, 500), provision: rng.step(16_000, 40_000, 500), creditors: rng.step(16_000, 46_000, 500), wages: rng.step(2000, 9000, 500), profit: rng.step(20_000, 60_000, 500) };
}

const capital = figureTemplate({
  id: 'C17.capital-that-completes-the-trial-balance',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = balances(rng);
    const owned = OWNED.reduce((s, k) => s + p[k], 0);
    const owed = OWED.reduce((s, k) => s + p[k], 0);
    const right = owned - owed;
    return {
      text: `These are the closing balances of the integrated ledger of ${pickFirm(rng)}, except capital. The debit or credit side is not marked. What is the balance of the Capital Account?`,
      tables: [money(rng.shuffle([...OWNED, ...OWED]).map((k) => [TB[k], p[k]]))],
      conventions: ['The bank account is not overdrawn. The profit has not yet been added to capital.'],
      hints: ['Debit balances are what the firm owns, credit balances what it owes.'],
      working: [
        { title: 'Debit balances', text: `${OWNED.map((k) => rupees(p[k])).join(' + ')} = ${rupees(owned)}` },
        { title: 'Credit balances', text: `${OWED.map((k) => rupees(p[k])).join(' + ')} = ${rupees(owed)}` },
        { title: 'Capital', text: `${rupees(owned)} − ${rupees(owed)} = ${rupees(right)}` },
      ],
      explanation: `Capital of ${rupees(right)} makes the two sides of the trial balance agree.`,
      answer: right,
      errors: [
        err(right + 2 * p.provision, 'Took the provision for depreciation as a debit balance.', 'It is a credit that belongs to the machinery, a debit.', true),
        err(right - 2 * p.prepaid, 'Took prepaid rent as a credit balance.', 'It is paid for and still to be used, so it is an asset.'),
        err(right + 2 * p.wages, 'Took outstanding wages as a debit balance.', 'The firm owes them.'),
        err(right + p.profit, 'Left out the profit.', 'It is a credit balance until it is added to capital.'),
        err(right - 2 * p.wip, 'Took work in progress as a credit balance.', 'It is a stock.'),
      ],
    };
  },
  check: (q) => OWNED.reduce((s, k) => s + val(q, TB[k]), 0) - OWED.reduce((s, k) => s + val(q, TB[k]), 0),
});

const total = figureTemplate({
  id: 'C17.total-of-the-assets',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = balances(rng);
    const capitalNow = OWNED.reduce((s, k) => s + p[k], 0) - OWED.reduce((s, k) => s + p[k], 0);
    const right = OWNED.reduce((s, k) => s + p[k], 0) - p.provision;
    if (capitalNow < 60_000) return null;
    const rest = (['machines', 'provision', 'stores', 'wip', 'finished', 'debtors', 'bank', 'prepaid', 'creditors', 'wages'] as const).map((k): [string, number] => [TB[k], p[k]]);
    return {
      text: `A balance sheet is drawn from the integrated ledger of ${pickFirm(rng)}. What is the total of its assets?`,
      tables: [money([...rest, ['Capital, with the profit of the year', capitalNow + p.profit]])],
      conventions: ['Machinery is shown after depreciation. The bank account is not overdrawn.'],
      hints: ['You can check the total from the other side of the balance sheet.'],
      working: [
        { title: 'Machinery after depreciation', text: `${rupees(p.machines)} − ${rupees(p.provision)} = ${rupees(p.machines - p.provision)}` },
        { title: 'Stocks', text: `${rupees(p.stores)} + ${rupees(p.wip)} + ${rupees(p.finished)} = ${rupees(p.stores + p.wip + p.finished)}` },
        { title: 'All assets', text: `${rupees(p.machines - p.provision)} + ${rupees(p.stores + p.wip + p.finished)} + ${rupees(p.debtors)} + ${rupees(p.bank)} + ${rupees(p.prepaid)} = ${rupees(right)}` },
      ],
      explanation: `Assets are ${rupees(right)}, the same as capital with profit, creditors and outstanding wages together.`,
      answer: right,
      errors: [
        err(right + p.provision, 'Showed machinery at cost.', 'The provision for depreciation is deducted from it.', true),
        err(right - p.wip, 'Left out work in progress.', 'Unfinished jobs are a stock, and so an asset.'),
        err(right + p.wages, 'Counted outstanding wages as an asset.', 'The firm owes them.'),
        err(right - p.prepaid, 'Left out prepaid rent.', 'It has been paid for and is still to be used.'),
        err(right - p.creditors, 'Deducted the creditors from the assets.', 'They stand on the other side of this balance sheet.'),
      ],
    };
  },
  check: (q) => val(q, 'Capital, with the profit of the year') + val(q, TB.creditors) + val(q, TB.wages),
});

// ---------------------------------------------------------------- c6: the same balances in separate books

const standIn = figureTemplate({
  id: 'C17.balance-if-the-books-were-separate',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = balances(rng);
    const over = rng.step(1500, 7000, 500);
    const stocks = p.stores + p.wip + p.finished;
    const right = stocks - over;
    const shown = ['machines', 'stores', 'debtors', 'wip', 'bank', 'finished', 'creditors'] as const;
    return {
      text: `Some closing balances in the integrated ledger of ${pickFirm(rng)} are given. Suppose the firm had kept separate cost books, with the same costs and values. What would be the credit balance of its General Ledger Adjustment Account?`,
      tables: [money([...shown.map((k): [string, number] => [TB[k], p[k]]), ['Factory overheads over-absorbed, carried forward', over]])],
      conventions: ['Costing profit has been transferred to the General Ledger Adjustment Account.'],
      hints: ['Which of these accounts would be found in separate cost books?'],
      working: [
        { title: 'Stocks, debit', text: `${rupees(p.stores)} + ${rupees(p.wip)} + ${rupees(p.finished)} = ${rupees(stocks)}` },
        { title: 'Less over-absorbed overheads, credit', text: `${rupees(stocks)} − ${rupees(over)} = ${rupees(right)}` },
      ],
      explanation: `The account would balance the three stocks and the overheads carried forward: ${rupees(right)}.`,
      answer: right,
      errors: [
        err(stocks + over, 'Took the over-absorbed overheads as a debit balance.', 'Overheads over-absorbed are a credit balance, so the other credit is smaller.', true),
        err(stocks, 'Left out the overheads carried forward.', 'They are a balance of the cost ledger as well.'),
        err(right + p.debtors, 'Counted the debtors.', 'Separate cost books have no account of customers.'),
        err(right - p.wip, 'Left out work in progress.', 'It is one of the three stocks of the cost ledger.'),
        err(right - p.creditors, 'Deducted the creditors.', 'They are in the financial books only.'),
      ],
    };
  },
  check: (q) => val(q, TB.stores) + val(q, TB.wip) + val(q, TB.finished) - val(q, 'Factory overheads over-absorbed, carried forward'),
});

export const figureTemplates: Template[] = [creditors, sales, purchases, bank, wages, own, collected, profit, capital, total, standIn].map((t) => twoMarks(t));
