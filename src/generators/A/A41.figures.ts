/**
 * A41 figure templates: total debtors (c2), total creditors and bills (c3), cash and bank (c4), rates of gross
 * profit and turnover (c5), assets and opening capital (c6) and the last missing figure (c7). The options are the
 * exact results of named slips.
 */
import { costOfSales, salesFromCost, type RateOn } from '@/engine/accounting/incompleteRecords';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { RUPEES, amounts, err, figureTemplate, grab, percents, rupees as r, val } from '../C/costing.shared';
import { lines, pickPerson, twoMarks, whole } from './A38.shared';

const YEAR = 'the year ended 31 March 2026';
const rateIn = (q: McqQuestion): [number, RateOn] => [percents(q)[0] ?? NaN, /% on cost/.test(q.prompt.text) ? 'cost' : 'sales'];
const says = (pct: number, on: RateOn) => (on === 'cost' ? `${pct}% on cost` : `${pct}% on sales`);

// ---------------------------------------------------------------- c2: total debtors

const DR = { open: 'Due from customers, 1 April 2025', close: 'Due from customers, 31 March 2026', got: 'Received from customers', discount: 'Discount allowed to them', back: 'Goods returned by them', bad: 'Debts written off' } as const;

const creditSales = figureTemplate({
  id: 'A41.credit-sales-from-total-debtors',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { open: k(30_000, 80_000), close: k(30_000, 80_000), got: rng.step(1_80_000, 4_20_000, 1000), discount: k(2000, 9000), back: k(3000, 12_000), bad: k(1500, 8000) };
    const right = p.got + p.discount + p.back + p.bad + p.close - p.open;
    if (Math.abs(p.close - p.open) < 4000) return null;
    return {
      text: `What were the credit sales of ${pickPerson(rng)} in ${YEAR}, before returns?`,
      tables: [lines(DR, p)],
      hints: ['Draw up the Total Debtors Account. Which entry is missing?'],
      working: [
        { title: 'Credit side', text: `${r(p.got)} + ${r(p.discount)} + ${r(p.back)} + ${r(p.bad)} + ${r(p.close)} = ${r(right + p.open)}` },
        { title: 'Credit sales', text: `${r(right + p.open)} − ${r(p.open)} = ${r(right)}` },
      ],
      explanation: `Customers were charged ${r(right)} in the year.`,
      answer: right,
      errors: [
        err(right + 2 * (p.open - p.close), 'Exchanged the two balances of the customers.', 'What was due at the start came from sales of last year.', true),
        err(right - p.discount - p.back - p.bad, 'Counted the money only.', 'Discount, returns and bad debts settled debts too, without any money.'),
        err(p.got, 'Took the money received as the credit sales.', 'A part was for old sales, and a part of the new sales is still due.'),
        err(right - 2 * p.bad, 'Deducted the debts written off.', 'These customers had been charged as well. The sale was made, and the debt was lost later.'),
        err(right + p.open, 'Left out the opening balance.', 'It was charged last year, so it is taken off the total.'),
      ],
    };
  },
  check: (q) => val(q, DR.got) + val(q, DR.discount) + val(q, DR.back) + val(q, DR.bad) + val(q, DR.close) - val(q, DR.open),
});

const BR = {
  open: 'Debtors, 1 April 2025', close: 'Debtors, 31 March 2026', got: 'Received from debtors', billsOpen: 'Bills receivable in hand, 1 April 2025', billsClose: 'Bills receivable in hand, 31 March 2026', collected: 'Bills collected', returned: 'Bills dishonoured by customers',
} as const;

const salesWithBills = figureTemplate({
  id: 'A41.credit-sales-with-bills-receivable',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { open: k(30_000, 80_000), close: k(30_000, 80_000), got: rng.step(1_40_000, 3_00_000, 1000), billsOpen: k(8000, 24_000), billsClose: k(8000, 24_000), collected: k(40_000, 90_000), returned: k(3000, 12_000) };
    const accepted = p.collected + p.returned + p.billsClose - p.billsOpen;
    const right = p.got + accepted + p.close - p.open - p.returned;
    if (Math.abs(p.billsClose - p.billsOpen) < 2000 || Math.abs(p.close - p.open) < 2000) return null;
    return {
      text: `The books of ${pickPerson(rng)} give the figures below for ${YEAR}. What were the credit sales?`,
      tables: [lines(BR, p)],
      conventions: ['No bills were discounted or passed on to suppliers.'],
      hints: ['Two accounts are needed. Begin with the Bills Receivable Account.', 'Where does a dishonoured bill go back to?'],
      working: [
        { title: 'Bills accepted by customers', text: `${r(p.collected)} + ${r(p.returned)} + ${r(p.billsClose)} − ${r(p.billsOpen)} = ${r(accepted)}` },
        { title: 'Total Debtors, credit side', text: `${r(p.got)} + ${r(accepted)} + ${r(p.close)} = ${r(p.got + accepted + p.close)}` },
        { title: 'Credit sales', text: `less the opening debtors ${r(p.open)} and the dishonoured bills ${r(p.returned)}: ${r(right)}` },
      ],
      explanation: `Credit sales were ${r(right)}. The bills accepted, ${r(accepted)}, link the two accounts.`,
      answer: right,
      errors: [
        err(right + p.returned, 'Did not debit the dishonoured bills to the customers.', 'The debt came back to their account, and was no new sale.', true),
        err(p.got + p.collected + p.close - p.open - p.returned, 'Took the bills collected for the bills accepted.', 'The bills in hand at both ends lie between the two, and so do the dishonoured ones.'),
        err(right - accepted, 'Left out the bills accepted.', 'They settled debts just as money does.'),
        err(right - 2 * (p.billsClose - p.billsOpen), 'Exchanged the two balances of bills.', 'Bills in hand at the start were accepted last year.'),
        err(right + 2 * p.returned, 'Credited the dishonoured bills to the customers.', 'After a dishonour the customers owe the amount again.'),
      ],
    };
  },
  check: (q) => {
    const v = (x: keyof typeof BR) => val(q, BR[x]);
    return v('got') + v('collected') + v('billsClose') - v('billsOpen') + v('close') - v('open');
  },
});

// ---------------------------------------------------------------- c3: total creditors and bills payable

const CR = { open: 'Due to suppliers, 1 April 2025', close: 'Due to suppliers, 31 March 2026', paid: 'Paid to suppliers', discount: 'Discount received from them', back: 'Goods sent back to them', cash: 'Goods bought for cash' } as const;

const allPurchases = figureTemplate({
  id: 'A41.purchases-from-total-creditors',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { open: k(20_000, 60_000), close: k(20_000, 60_000), paid: rng.step(1_40_000, 3_20_000, 1000), discount: k(1500, 7000), back: k(2000, 9000), cash: k(12_000, 50_000) };
    const credit = p.paid + p.discount + p.back + p.close - p.open;
    const right = credit + p.cash;
    if (Math.abs(p.open - p.close) < 4000) return null;
    return {
      text: `What were the total purchases of ${pickPerson(rng)} in ${YEAR}, before returns?`,
      tables: [lines(CR, p)],
      hints: ['One part comes from the Total Creditors Account, and the other is given.'],
      working: [
        { title: 'Credit purchases', text: `${r(p.paid)} + ${r(p.discount)} + ${r(p.back)} + ${r(p.close)} − ${r(p.open)} = ${r(credit)}` },
        { title: 'Total purchases', text: `${r(credit)} + ${r(p.cash)} = ${r(right)}` },
      ],
      explanation: `Purchases were ${r(right)}, of which ${r(credit)} on credit.`,
      answer: right,
      errors: [
        err(right - p.cash, 'Stopped at the credit purchases.', 'Goods bought for cash never touch the suppliers’ account, and have to be added.', true),
        err(right + 2 * (p.open - p.close), 'Exchanged the two balances of the suppliers.', 'What was due at the start came from purchases of last year.'),
        err(right - p.discount - p.back, 'Left out the discount and the returns.', 'They settled debts to suppliers without any money.'),
        err(p.paid + p.cash, 'Took the money paid as the purchases.', 'A part was for old bills, and a part of the new ones is still unpaid.'),
        err(right + p.open, 'Left out the opening balance.', 'It belongs to purchases of last year, so it is taken off.'),
      ],
    };
  },
  check: (q) => val(q, CR.paid) + val(q, CR.discount) + val(q, CR.back) + val(q, CR.close) - val(q, CR.open) + val(q, CR.cash),
});

const BP = { open: 'Creditors, 1 April 2025', close: 'Creditors, 31 March 2026', bought: 'Credit purchases', billsOpen: 'Bills payable, 1 April 2025', billsClose: 'Bills payable, 31 March 2026', met: 'Bills payable met by the bank', passed: 'Bills receivable passed on to creditors' } as const;

const paidToCreditors = figureTemplate({
  id: 'A41.money-paid-to-creditors',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { open: k(30_000, 70_000), close: k(30_000, 70_000), bought: rng.step(1_80_000, 3_60_000, 1000), billsOpen: k(8000, 22_000), billsClose: k(8000, 22_000), met: k(30_000, 80_000), passed: k(4000, 16_000) };
    const accepted = p.met + p.billsClose - p.billsOpen;
    const right = p.open + p.bought - p.close - accepted - p.passed;
    if (right < 40_000 || Math.abs(p.billsClose - p.billsOpen) < 2000 || Math.abs(p.close - p.open) < 2000) return null;
    return {
      text: `${pickPerson(rng)} knows the figures below for ${YEAR}. How much was paid to creditors directly in money, apart from the bills met?`,
      tables: [lines(BP, p)],
      hints: ['How were the creditors settled? In money, by new bills, and by bills passed on.'],
      working: [
        { title: 'Bills accepted in the year', text: `${r(p.met)} + ${r(p.billsClose)} − ${r(p.billsOpen)} = ${r(accepted)}` },
        { title: 'Settled in all ways', text: `${r(p.open)} + ${r(p.bought)} − ${r(p.close)} = ${r(p.open + p.bought - p.close)}` },
        { title: 'In money', text: `${r(p.open + p.bought - p.close)} − ${r(accepted)} − ${r(p.passed)} = ${r(right)}` },
      ],
      explanation: `${r(right)} was paid directly. The rest was settled by bills.`,
      answer: right,
      errors: [
        err(right + p.passed, 'Left out the bills passed on.', 'They settled debts to creditors without any money.', true),
        err(right + accepted, 'Left out the bills accepted.', 'A bill accepted takes a debt out of the creditors’ account.'),
        err(right + accepted - p.met, 'Took the bills met for the bills accepted.', 'Bills outstanding at both ends lie between the two.'),
        err(right + 2 * (p.close - p.open), 'Exchanged the two balances of the creditors.', 'The opening balance was owed first, and the closing balance is still unpaid.'),
        err(right + 2 * (p.billsClose - p.billsOpen), 'Exchanged the two balances of the bills.', 'Bills outstanding at the end were accepted this year.'),
      ],
    };
  },
  check: (q) => {
    const v = (x: keyof typeof BP) => val(q, BP[x]);
    return v('open') + v('bought') - v('close') - (v('met') + v('billsClose') - v('billsOpen')) - v('passed');
  },
});

// ---------------------------------------------------------------- c4: cash and bank

const TILL = { open: 'Cash in the till, 1 April 2025', close: 'Cash in the till, 31 March 2026', banked: 'Cash paid into the bank', wages: 'Wages paid out of the till', goods: 'Goods bought out of the till', debtors: 'Collected in cash from customers who had bought on credit', drawn: 'Taken from the bank to fill the till' } as const;

const cashSales = figureTemplate({
  id: 'A41.cash-sales-from-the-till',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { open: k(2000, 9000), close: k(2000, 9000), banked: rng.step(1_20_000, 2_60_000, 1000), wages: k(24_000, 60_000), goods: k(8000, 30_000), debtors: k(10_000, 40_000), drawn: k(5000, 20_000) };
    const right = p.banked + p.wages + p.goods + p.close - p.open - p.debtors - p.drawn;
    if (Math.abs(p.open - p.close) < 1000) return null;
    return {
      text: `${pickPerson(rng)} did not note the cash sales of ${YEAR}. Everything else that went through the till is listed. What were the cash sales?`,
      tables: [lines(TILL, p)],
      hints: ['What went out of the till, and what else came into it?'],
      working: [
        { title: 'Out of the till, and left in it', text: `${r(p.banked)} + ${r(p.wages)} + ${r(p.goods)} + ${r(p.close)} = ${r(right + p.open + p.debtors + p.drawn)}` },
        { title: 'Known money that came in', text: `${r(p.open)} + ${r(p.debtors)} + ${r(p.drawn)} = ${r(p.open + p.debtors + p.drawn)}` },
        { title: 'Cash sales', text: r(right) },
      ],
      explanation: `Cash sales were ${r(right)}.`,
      answer: right,
      errors: [
        err(right + p.debtors, 'Counted the customers’ old debts as cash sales.', 'That money settled credit sales, which are counted elsewhere.', true),
        err(right - p.wages - p.goods, 'Left out what was paid from the till.', 'The money for wages and goods came from sales before it was spent.'),
        err(right + 2 * p.drawn, 'Turned the money taken from the bank the wrong way round.', 'It came into the till without any sale.'),
        err(p.banked, 'Took the money banked as the cash sales.', 'A part was spent before it reached the bank, and a part did not come from sales.'),
        err(right + p.open - p.close, 'Left out the balances of the till.', 'Money that lies in the till at the end came from this year.'),
      ],
    };
  },
  check: (q) => {
    const v = (x: keyof typeof TILL) => val(q, TILL[x]);
    return v('banked') + v('wages') + v('goods') + v('close') - v('open') - v('debtors') - v('drawn');
  },
});

const OWN = { open: 'Cash and bank, 1 April 2025', close: 'Cash and bank, 31 March 2026', sales: 'Received for goods sold', loan: 'Loan received', suppliers: 'Paid to suppliers', spent: 'Expenses of the shop paid', scale: 'Weighing scale bought' } as const;

const ownerTook = figureTemplate({
  id: 'A41.drawings-as-the-balancing-figure',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const right = k(30_000, 90_000);
    const p = { open: k(8000, 30_000), close: 0, sales: rng.step(2_60_000, 4_80_000, 1000), loan: rng.step(10_000, 40_000, 1000), suppliers: rng.step(1_40_000, 2_60_000, 1000), spent: k(30_000, 70_000), scale: k(6000, 20_000) };
    p.close = p.open + p.sales + p.loan - p.suppliers - p.spent - p.scale - right;
    if (p.close < 5000 || p.close > 90_000 || p.close === p.open) return null;
    return {
      text: `${pickPerson(rng)} takes money from the shop when it is needed at home, and never notes it. How much was taken in ${YEAR}?`,
      tables: [lines(OWN, p)],
      hints: ['How much money should be there, if the owner had taken nothing?'],
      working: [
        { title: 'Money that was there', text: `${r(p.open)} + ${r(p.sales)} + ${r(p.loan)} = ${r(p.open + p.sales + p.loan)}` },
        { title: 'Known payments', text: `${r(p.suppliers)} + ${r(p.spent)} + ${r(p.scale)} = ${r(p.suppliers + p.spent + p.scale)}` },
        { title: 'Drawings', text: `${r(p.open + p.sales + p.loan)} − ${r(p.suppliers + p.spent + p.scale)} − ${r(p.close)} = ${r(right)}` },
      ],
      explanation: `The owner took ${r(right)}.`,
      answer: right,
      errors: [
        err(right + p.close, 'Forgot the money that is still there.', 'Only what is missing was taken home.', true),
        err(right - p.loan, 'Left out the loan.', 'It is no income, but it is money that came in.'),
        err(right + p.scale, 'Left out the weighing scale.', 'It is no expense, but it was paid for.'),
        err(right - p.open, 'Left out the opening balance.', 'It was there to be spent or taken.'),
        err(right + 2 * (p.close - p.open), 'Exchanged the two balances.', 'The opening balance was available, and the closing balance is what is left.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const v = (x: keyof typeof OWN) => val(q, OWN[x]);
    return v('open') + v('sales') + v('loan') - v('suppliers') - v('spent') - v('scale') - v('close');
  },
});

const THEFT = { stock0: 'Stock, 1 April 2025', stock1: 'Stock, 31 March 2026', bought: 'Purchases', credit: 'Credit sales', cash0: 'Cash in the till, 1 April 2025', cash1: 'Cash in the till, 31 March 2026', banked: 'Cash sales paid into the bank', spent: 'Expenses paid out of the till' } as const;

const stolen = figureTemplate({
  id: 'A41.cash-stolen-by-the-cashier',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [pct, on] = rng.pick([[25, 'cost'], [50, 'cost'], [20, 'sales'], [25, 'sales'], [40, 'sales']] as const);
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const sales = rng.step(3_00_000, 6_00_000, 6000);
    const cost = costOfSales(sales, pct, on);
    const p = { stock0: k(30_000, 80_000), stock1: k(30_000, 80_000), bought: 0, credit: rng.step(90_000, 1_80_000, 1000), cash0: k(2000, 8000), cash1: k(1000, 6000), banked: 0, spent: k(12_000, 40_000) };
    p.bought = cost + p.stock1 - p.stock0;
    const right = k(6000, 30_000);
    const cashIn = sales - p.credit;
    p.banked = cashIn + p.cash0 - p.spent - p.cash1 - right;
    const wrong = salesFromCost(cost, pct, on === 'cost' ? 'sales' : 'cost');
    if (p.banked < 60_000 || !whole(cost)) return null;
    return {
      text: `The cashier of ${pickPerson(rng)} disappeared on 31 March 2026. Goods are always sold at a gross profit of ${says(pct, on)}. How much cash did the cashier take in the year?`,
      tables: [lines(THEFT, p)],
      conventions: ['No goods are missing. The owner took nothing out of the till.'],
      hints: ['First the sales, from the goods that were sold.', 'Then the till: what should be in it?'],
      working: [
        { title: 'Cost of goods sold', text: `${r(p.stock0)} + ${r(p.bought)} − ${r(p.stock1)} = ${r(cost)}` },
        { title: 'Sales', text: on === 'cost' ? `${r(cost)} × ${100 + pct} ÷ 100 = ${r(sales)}` : `${r(cost)} × 100 ÷ ${100 - pct} = ${r(sales)}` },
        { title: 'Cash sales', text: `${r(sales)} − ${r(p.credit)} = ${r(cashIn)}` },
        { title: 'Missing from the till', text: `${r(p.cash0)} + ${r(cashIn)} − ${r(p.banked)} − ${r(p.spent)} − ${r(p.cash1)} = ${r(right)}` },
      ],
      explanation: `${r(right)} is missing. It is a loss in the Profit and Loss Account, as far as nobody makes it good.`,
      answer: right,
      errors: [
        err(right - p.cash0 + p.cash1, 'Left out the two balances of the till.', 'Cash that was there at the start could be taken, and cash that is still there was not.', true),
        err(right + p.spent, 'Left out the expenses paid from the till.', 'That money was used for the business.'),
        err(right + wrong - sales, on === 'cost' ? `Took the ${pct}% as a rate on sales.` : `Took the ${pct}% as a rate on cost.`, on === 'cost' ? `The rate is on cost, so sales are cost × ${100 + pct} ÷ 100.` : `The rate is on sales, so sales are cost × 100 ÷ ${100 - pct}.`),
        err(right + 2 * (p.cash1 - p.cash0), 'Exchanged the two balances of the till.', 'The opening cash was there to be taken, and the closing cash is still there.'),
        err(right + p.cash1, 'Left out the cash that is still in the till.', 'It was counted on 31 March, so nobody took it.'),
      ].filter((e) => whole(e.value) && e.value > 0),
    };
  },
  check: (q) => {
    const v = (x: keyof typeof THEFT) => val(q, THEFT[x]);
    return Math.round(salesFromCost(v('stock0') + v('bought') - v('stock1'), ...rateIn(q)) - v('credit') + v('cash0') - v('banked') - v('spent') - v('cash1'));
  },
});

const shareSpent = figureTemplate({
  id: 'A41.part-of-the-takings-spent-on-goods',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [name, a, b] = rng.pick([['one-fourth', 1, 4], ['one-fifth', 1, 5], ['two-fifths', 2, 5], ['one-third', 1, 3], ['three-fourths', 3, 4]] as const);
    const right = 60 * rng.step(2000, 8000, 100);
    const kept = right - (right * a) / b;
    const spent = rng.step(12_000, 36_000, 500);
    const rise = rng.step(1000, 5000, 500) * rng.pick([1, -1]);
    const up = rise > 0;
    const banked = kept - spent - rise;
    if (banked < 30_000) return null;
    return {
      text: `${pickPerson(rng)} uses ${name} of all cash sales to buy goods at once. Out of the rest, expenses of ${r(spent)} were paid in ${YEAR}, and ${r(banked)} was paid into the bank. The cash in hand ${up ? 'rose' : 'fell'} by ${r(Math.abs(rise))} in the year. What were the cash sales?`,
      hints: ['What part of the cash sales was left after buying goods, and what became of it?'],
      working: [
        { title: 'The part that was left', text: `${r(spent)} + ${r(banked)} ${up ? '+' : '−'} ${r(Math.abs(rise))} = ${r(kept)}` },
        { title: 'As a share of cash sales', text: `1 − ${a}/${b} = ${b - a}/${b}` },
        { title: 'Cash sales', text: `${r(kept)} × ${b} ÷ ${b - a} = ${r(right)}` },
      ],
      explanation: `Cash sales were ${r(right)}, and goods for ${r((right * a) / b)} were bought out of them.`,
      answer: right,
      errors: [
        err((kept * (a + b)) / b, `Added ${name} of the part that was left.`, `The share is taken of all cash sales. What is left is ${b - a} ${b - a === 1 ? 'part' : 'parts'} of ${b}.`, true),
        err(((kept - rise) * b) / (b - a), `Left out the ${up ? 'rise' : 'fall'} of the cash in hand.`, up ? 'That money came from cash sales too.' : 'A part of what was spent and banked was there before the year began.'),
        err(((kept - 2 * rise) * b) / (b - a), up ? 'Deducted the rise of the cash in hand.' : 'Added the fall of the cash in hand.', up ? 'A rise means that more came in than went out.' : 'A fall means that more went out than came in.'),
        err((kept * b) / a, 'Took the part that was left for the part spent on goods.', `Goods took ${a} of ${b} parts, so ${b - a} of ${b} ${b - a === 1 ? 'was' : 'were'} left.`),
        err(kept, 'Stopped at the part that was left.', `${name === 'two-fifths' || name === 'three-fourths' ? 'The rest' : 'The other part'} had been spent on goods before.`),
        err((banked * b) / (b - a), 'Counted only the money banked.', 'Expenses were paid out of the takings before that.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const part = { 'one-fourth': 1 / 4, 'one-fifth': 1 / 5, 'two-fifths': 2 / 5, 'one-third': 1 / 3, 'three-fourths': 3 / 4 }[/uses ([a-z-]+) of all/.exec(q.prompt.text)?.[1] ?? ''] ?? NaN;
    const [spent = NaN, banked = NaN, change = NaN] = amounts(q);
    return Math.round((spent + banked + (q.prompt.text.includes('hand rose') ? change : -change)) / (1 - part));
  },
});

// ---------------------------------------------------------------- c5: rates and turnover

const RATES = [[25, 'cost'], [50, 'cost'], [20, 'cost'], [20, 'sales'], [25, 'sales'], [40, 'sales']] as const;

const grossFromSales = figureTemplate({
  id: 'A41.gross-profit-from-sales',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([20, 25, 50, 60]);
    const cost = rng.step(80_000, 2_40_000, 2000);
    const sales = salesFromCost(cost, pct, 'cost');
    const back = rng.step(2000, 9000, 500);
    const right = sales - cost;
    return {
      text: `${pickPerson(rng)} sells everything at a gross profit of ${pct}% on cost. Sales in ${YEAR} were ${r(sales + back)}, and customers sent back goods for which they had been charged ${r(back)}. What is the gross profit?`,
      conventions: ['The goods sent back were put into stock again.'],
      hints: ['If the cost is 100, what is the selling price?'],
      working: [
        { title: 'Net sales', text: `${r(sales + back)} − ${r(back)} = ${r(sales)}` },
        { title: 'Gross profit', text: `${r(sales)} × ${pct} ÷ ${100 + pct} = ${r(right)}` },
      ],
      explanation: `The goods had cost ${r(cost)}, so the gross profit is ${r(right)}.`,
      answer: right,
      errors: [
        err((sales * pct) / 100, `Took ${pct}% of the sales.`, `The rate is on cost. In every ${100 + pct} of sales there are ${pct} of profit.`, true),
        err(cost, 'Gave the cost of the goods sold.', 'The gross profit is what sales bring in above that cost.'),
        err(right - back, 'Took the returns off the gross profit.', 'They come off the sales. Their cost goes back into stock.'),
        err((cost * pct) / (100 + pct), 'Took the profit out of the cost.', `The profit is ${pct}% of the cost, or ${pct} parts in ${100 + pct} of the sales.`),
        err(right + back, 'Added the returns to the gross profit.', 'Goods that came back earned nothing.'),
      ].filter((e) => whole(e.value) && e.value > 0),
    };
  },
  check: (q) => {
    const [gross = NaN, back = NaN] = amounts(q);
    return gross - back - costOfSales(gross - back, percents(q)[0] ?? NaN, 'cost');
  },
});

const BUY = { open: 'Stock, 1 April 2025', close: 'Stock, 31 March 2026', sales: 'Sales of the year', carriage: 'Carriage inwards paid' } as const;

const purchasesFromRate = figureTemplate({
  id: 'A41.purchases-from-the-rate',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [pct, on] = rng.pick(RATES);
    const sales = rng.step(2_40_000, 6_00_000, 6000);
    const cost = costOfSales(sales, pct, on);
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const p = { open: k(30_000, 80_000), close: k(30_000, 80_000), sales, carriage: k(3000, 12_000) };
    const right = cost + p.close - p.open - p.carriage;
    const wrong = costOfSales(sales, pct, on === 'cost' ? 'sales' : 'cost');
    if (!whole(cost) || Math.abs(p.open - p.close) < 4000) return null;
    return {
      text: `The purchases of ${pickPerson(rng)} for ${YEAR} are not known. The gross profit is always ${says(pct, on)}. What were the purchases?`,
      tables: [lines(BUY, p)],
      hints: ['Fill in a Trading Account from the bottom: sales, gross profit, cost of goods sold.'],
      working: [
        { title: 'Cost of goods sold', text: on === 'cost' ? `${r(sales)} × 100 ÷ ${100 + pct} = ${r(cost)}` : `${r(sales)} × ${100 - pct}% = ${r(cost)}` },
        { title: 'Purchases', text: `${r(cost)} + ${r(p.close)} − ${r(p.open)} − ${r(p.carriage)} = ${r(right)}` },
      ],
      explanation: `Purchases were ${r(right)}. Carriage is a part of the cost of the goods, and not of the purchases.`,
      answer: right,
      errors: [
        err(right + 2 * (p.open - p.close), 'Exchanged the two stocks.', 'Goods still there at the end had to be bought too, and goods of last year had not.', true),
        err(right - cost + wrong, on === 'cost' ? `Took the ${pct}% off the sales.` : `Took the ${pct}% as a rate on cost.`, on === 'cost' ? `The rate is on cost, so cost is sales × 100 ÷ ${100 + pct}.` : `The rate is on sales, so cost is ${100 - pct}% of the sales.`),
        err(right + p.carriage, 'Left out the carriage inwards.', 'It is inside the cost of the goods sold, beside the purchases.'),
        err(cost, 'Stopped at the cost of the goods sold.', 'The stocks at both ends and the carriage are still to be brought in.'),
        err(right + 2 * p.carriage, 'Added the carriage inwards.', 'It is a part of the cost already found, so it is taken out.'),
      ].filter((e) => whole(e.value) && e.value > 0),
    };
  },
  check: (q) => costOfSales(val(q, BUY.sales), ...rateIn(q)) + val(q, BUY.close) - val(q, BUY.open) - val(q, BUY.carriage),
});

const turnover = figureTemplate({
  id: 'A41.closing-stock-from-the-turnover',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [pct, on] = rng.pick([[20, 'sales'], [25, 'sales'], [25, 'cost'], [50, 'cost']] as const);
    const times = rng.pick([4, 5, 6, 8]);
    const average = rng.step(30_000, 80_000, 3000);
    const cost = average * times;
    const sales = salesFromCost(cost, pct, on);
    const more = 2 * rng.step(2000, 9000, 500);
    const right = average + more / 2;
    if (!whole(sales)) return null;
    return {
      text: `${pickPerson(rng)} turned the stock over ${times} times in ${YEAR}, counted on the average of the opening and the closing stock. Sales were ${r(sales)}, at a gross profit of ${says(pct, on)}. The closing stock was ${r(more)} larger than the opening stock. What was the closing stock?`,
      conventions: ['The turnover is the cost of goods sold divided by the average stock.'],
      hints: ['How large is the average stock? How far from it are the two stocks?'],
      working: [
        { title: 'Cost of goods sold', text: on === 'cost' ? `${r(sales)} × 100 ÷ ${100 + pct} = ${r(cost)}` : `${r(sales)} × ${100 - pct}% = ${r(cost)}` },
        { title: 'Average stock', text: `${r(cost)} ÷ ${times} = ${r(average)}` },
        { title: 'Closing stock', text: `${r(average)} + half of ${r(more)} = ${r(right)}` },
      ],
      explanation: `The closing stock was ${r(right)} and the opening stock ${r(average - more / 2)}.`,
      answer: right,
      errors: [
        err(average + more, 'Added the whole difference to the average.', 'The average lies in the middle, so each stock is half the difference away from it.', true),
        err(average - more / 2, 'Gave the opening stock.', 'The closing stock is the larger of the two.'),
        err(sales / times + more / 2, 'Divided the sales by the turnover.', 'The turnover is counted on the cost of the goods sold.'),
        err(average, 'Stopped at the average stock.', 'The two stocks lie above and below it.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const [sales = NaN, more = NaN] = amounts(q);
    return costOfSales(sales, ...rateIn(q)) / grab(q, /over (\d) times/) + more / 2;
  },
});

const HOME = { open: 'Stock, 1 April 2025', bought: 'Purchases', back: 'Goods sent back to suppliers', sales: 'Sales at the usual price', old: 'Sales of old goods at half of the usual price', close: 'Stock counted on 31 March 2026' } as const;

const takenHome = figureTemplate({
  id: 'A41.goods-taken-home-from-the-rate',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [pct, on] = rng.pick([[25, 'cost'], [20, 'cost'], [20, 'sales'], [25, 'sales'], [40, 'sales']] as const);
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const [sales, old] = [rng.step(2_40_000, 4_80_000, 6000), rng.step(6000, 24_000, 3000)];
    const [cost, costOld] = [costOfSales(sales, pct, on), costOfSales(2 * old, pct, on)];
    const right = k(6000, 24_000);
    const p = { open: k(30_000, 80_000), bought: 0, back: k(3000, 12_000), sales, old, close: k(30_000, 80_000) };
    p.bought = cost + costOld + right + p.close + p.back - p.open;
    const plain = costOfSales(old, pct, on);
    if (!whole(cost, costOld)) return null;
    return {
      text: `The owner of a shop, ${pickPerson(rng)}, took goods home in ${YEAR} without noting them. The usual price gives a gross profit of ${says(pct, on)}. What was the cost of the goods taken home?`,
      tables: [lines(HOME, p)],
      conventions: ['The stock was counted at cost. No goods were lost or stolen.'],
      hints: ['What did the old goods cost, if they were sold for half of the usual price?', 'Which goods left the shop, and why?'],
      working: [
        { title: 'Goods that left the shop', text: `${r(p.open)} + ${r(p.bought)} − ${r(p.back)} − ${r(p.close)} = ${r(cost + costOld + right)}` },
        { title: 'Cost of the usual sales', text: on === 'cost' ? `${r(sales)} × 100 ÷ ${100 + pct} = ${r(cost)}` : `${r(sales)} × ${100 - pct}% = ${r(cost)}` },
        { title: 'Cost of the old goods', text: `their usual price was ${r(2 * old)}, so they had cost ${r(costOld)}` },
        { title: 'Taken home', text: `${r(cost + costOld + right)} − ${r(cost)} − ${r(costOld)} = ${r(right)}` },
      ],
      explanation: `Goods that cost ${r(right)} went home with the owner. They are drawings.`,
      answer: right,
      errors: [
        err(right + costOld - plain, 'Used the usual rate on the money received for the old goods.', 'They fetched half of the usual price, so the rate is applied to twice that amount.', true),
        err(right + costOld, 'Forgot the old goods.', 'They left the shop as well, though for little money.'),
        err(right + p.back, 'Left out the goods sent back.', 'They are no longer in the shop, and nobody took them home.'),
        err(right + costOld - old, 'Took the price of the old goods as their cost.', 'They were sold at half of the usual price. Work their cost from the usual price.'),
        err(right + costOld - 2 * old, 'Took the usual price of the old goods as their cost.', 'That price contains a gross profit, which has to be taken out first.'),
        err(right + 2 * (p.close - p.open), 'Exchanged the two stocks.', 'The opening stock was there to be sold, and the closing stock is still there.'),
        err(salesFromCost(right, pct, on), 'Valued the goods at the selling price.', 'Goods for own use are charged at cost.'),
      ].filter((e) => whole(e.value) && e.value > 0),
    };
  },
  check: (q) => {
    const v = (x: keyof typeof HOME) => val(q, HOME[x]);
    return Math.round(v('open') + v('bought') - v('back') - v('close') - costOfSales(v('sales') + 2 * v('old'), ...rateIn(q)));
  },
});

// ---------------------------------------------------------------- c6: assets and opening capital

const ASSET = { open: 'Shop fittings, 1 April 2025', close: 'Shop fittings, 31 March 2026', bought: 'New fittings bought', got: 'Received for old fittings sold', loss: 'Loss on the old fittings, already worked out' } as const;

const wornInYear = figureTemplate({
  id: 'A41.depreciation-from-the-asset-account',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const right = k(6000, 20_000);
    const p = { open: k(60_000, 1_20_000), close: 0, bought: k(16_000, 50_000), got: k(4000, 14_000), loss: k(1000, 5000) };
    p.close = p.open + p.bought - p.got - p.loss - right;
    return {
      text: `${pickPerson(rng)} knows the figures below about the fittings of the shop in ${YEAR}. What depreciation has to be charged?`,
      tables: [lines(ASSET, p)],
      hints: ['What was the book value of the fittings that were sold?', 'Then find what is missing from the account.'],
      working: [
        { title: 'Book value of the fittings sold', text: `${r(p.got)} + ${r(p.loss)} = ${r(p.got + p.loss)}` },
        { title: 'Without depreciation', text: `${r(p.open)} + ${r(p.bought)} − ${r(p.got + p.loss)} = ${r(right + p.close)}` },
        { title: 'Depreciation', text: `${r(right + p.close)} − ${r(p.close)} = ${r(right)}` },
      ],
      explanation: `Depreciation of ${r(right)} is charged, beside the loss on the sale.`,
      answer: right,
      errors: [
        err(right + p.loss, 'Took off only the money received for the old fittings.', 'The old fittings left the account at their book value: money received plus loss.', true),
        err(right + p.got + p.loss, 'Left out the fittings that were sold.', 'Their book value left the account too.'),
        err(right - p.loss, 'Deducted the loss twice.', 'It is a part of the book value that left the account once.'),
        err(Math.abs(p.open - p.close), 'Compared the two balances only.', 'New fittings came in, and old ones went out.'),
        err(right + 2 * p.loss, 'Took the loss for a profit.', 'With a loss the book value was more than the money received.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const v = (x: keyof typeof ASSET) => val(q, ASSET[x]);
    return v('open') + v('bought') - v('got') - v('loss') - v('close');
  },
});

const FIRST = { stock: 'Stock, 1 April 2025', fittings: 'Fittings, 1 April 2025', bank: 'Bank overdraft, 1 April 2025', credit: 'Credit sales of the year', got: 'Received from customers in the year', bad: 'Debts written off in the year', close: 'Due from customers, 31 March 2026', suppliers: 'Due to suppliers, 1 April 2025' } as const;

const openingCapital = figureTemplate({
  id: 'A41.opening-capital-with-debtors-missing',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const debtors = k(24_000, 70_000);
    const p = { stock: k(50_000, 1_10_000), fittings: k(30_000, 80_000), bank: k(5000, 24_000), credit: rng.step(1_60_000, 3_60_000, 1000), got: 0, bad: k(1000, 6000), close: k(24_000, 70_000), suppliers: k(20_000, 50_000) };
    p.got = debtors + p.credit - p.bad - p.close;
    const right = p.stock + p.fittings + debtors - p.bank - p.suppliers;
    if (right < 40_000 || Math.abs(debtors - p.close) < 2000) return null;
    return {
      text: `What was the capital of ${pickPerson(rng)} on 1 April 2025? The amount due from customers on that date was not noted, but it can be found.`,
      tables: [lines(FIRST, p)],
      hints: ['Work the Total Debtors Account back to its opening balance.'],
      working: [
        { title: 'Opening debtors', text: `${r(p.got)} + ${r(p.bad)} + ${r(p.close)} − ${r(p.credit)} = ${r(debtors)}` },
        { title: 'Assets', text: `${r(p.stock)} + ${r(p.fittings)} + ${r(debtors)} = ${r(p.stock + p.fittings + debtors)}` },
        { title: 'Capital', text: `${r(p.stock + p.fittings + debtors)} − ${r(p.bank)} − ${r(p.suppliers)} = ${r(right)}` },
      ],
      explanation: `The opening debtors were ${r(debtors)}, and the capital was ${r(right)}.`,
      answer: right,
      errors: [
        err(right - p.bad, 'Left the debts written off out of the customers’ account.', 'They were due on some day before they were given up, so they belong on the credit side.', true),
        err(right - debtors + p.close, 'Used the closing debtors.', 'The capital of the first day needs the debtors of the first day.'),
        err(right + 2 * p.bank, 'Added the overdraft.', 'It is owed to the bank.'),
        err(right - debtors, 'Left out the debtors.', 'They can be found from the other figures, and are an asset.'),
        err(right + p.suppliers, 'Left out the suppliers.', 'What was due to them reduces the capital.'),
      ],
    };
  },
  check: (q) => {
    const v = (x: keyof typeof FIRST) => val(q, FIRST[x]);
    return v('stock') + v('fittings') + (v('got') + v('bad') + v('close') - v('credit')) - v('bank') - v('suppliers');
  },
});

// ---------------------------------------------------------------- c7: the last missing figure

const LAST = { capital: 'Capital, 1 April 2025', gross: 'Gross profit of the year', costs: 'Expenses of the year, with depreciation', drawn: 'Cash drawn by the owner', home: 'Goods taken home, already out of purchases', assets: 'All assets, 31 March 2026', loan: 'Bank loan, 31 March 2026' } as const;

const creditorsLast = figureTemplate({
  id: 'A41.creditors-from-the-closing-balance-sheet',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => rng.step(a, b, 500);
    const right = k(24_000, 70_000);
    const p = { capital: rng.step(1_40_000, 3_00_000, 1000), gross: rng.step(1_20_000, 2_20_000, 1000), costs: k(50_000, 1_00_000), drawn: k(30_000, 70_000), home: k(3000, 12_000), assets: 0, loan: rng.step(20_000, 60_000, 1000) };
    const closing = p.capital + p.gross - p.costs - p.drawn - p.home;
    p.assets = closing + p.loan + right;
    return {
      text: `In the accounts of ${pickPerson(rng)} for ${YEAR} only one figure is still missing: the amount due to suppliers on 31 March 2026. What is it?`,
      tables: [lines(LAST, p)],
      conventions: ['There are no other liabilities.'],
      hints: ['How large is the closing capital?'],
      working: [
        { title: 'Net profit', text: `${r(p.gross)} − ${r(p.costs)} = ${r(p.gross - p.costs)}` },
        { title: 'Closing capital', text: `${r(p.capital)} + ${r(p.gross - p.costs)} − ${r(p.drawn)} − ${r(p.home)} = ${r(closing)}` },
        { title: 'Due to suppliers', text: `${r(p.assets)} − ${r(closing)} − ${r(p.loan)} = ${r(right)}` },
      ],
      explanation: `Suppliers are owed ${r(right)}. Used in this way, the balance sheet is no longer a check on the work.`,
      answer: right,
      errors: [
        err(right - p.home, 'Left the goods taken home out of the drawings.', 'They went out of purchases, so the other half of the entry is still to be made.', true),
        err(right + p.loan, 'Left out the bank loan.', 'It is a liability beside the suppliers.'),
        err(right - 2 * p.home, 'Added the goods taken home to the capital.', 'They are drawings, and drawings reduce the capital.'),
        err(right - p.drawn, 'Left out the cash drawn.', 'It reduces the capital.'),
        err(right + p.home, 'Took the goods taken home off the capital twice.', 'One deduction is enough.'),
        err(right + p.gross - p.costs, 'Left out the net profit.', 'It belongs to the owner and is a part of the closing capital.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const v = (x: keyof typeof LAST) => val(q, LAST[x]);
    return v('assets') - v('loan') - (v('capital') + v('gross') - v('costs') - v('drawn') - v('home'));
  },
});

export const figureTemplates: Template[] = [
  creditSales, salesWithBills, allPurchases, paidToCreditors, cashSales, ownerTook, stolen, shareSpent, grossFromSales, purchasesFromRate, turnover, takenHome, wornInYear, openingCapital, creditorsLast,
].map((t) => twoMarks(t));
