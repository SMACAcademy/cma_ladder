/**
 * A30 figure templates: codes of accounts, opening entry, accounts built from the books, adjusted purchases, the
 * adjusted trial balance, and a trial balance that agrees and is still wrong.
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, err, figureTemplate, readNumber, rupees as r, sum, val } from '../C/costing.shared';
import { list, pickPeople, pickPerson, pickTrader, twoMarks } from './A29.shared';

const rowsOf = (q: Pick<McqQuestion, 'prompt'>) => q.prompt.tables?.[0]?.rows ?? [];

// ---------------------------------------------------------------- c2: codes

const BLOCKS = 'Codes: 1000 to 1499 current assets, 1500 to 1999 other assets, 2000 to 2499 current liabilities, 2500 to 2999 long-term loans, 3000 capital and drawings, 4000 sales and other income, 5000 cost of goods sold, 6000 expenses.';

const byCode = figureTemplate({
  id: 'A30.net-current-assets-by-code',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [cash, debtors, stock] = [rng.step(12_000, 30_000, 500), rng.step(60_000, 1_10_000, 1000), rng.step(40_000, 80_000, 1000)];
    const [contra, plant, creditors, tax, loan] = [rng.step(2000, 6000, 100), rng.step(90_000, 1_60_000, 5000), rng.step(30_000, 60_000, 1000), rng.step(4000, 12_000, 500), rng.step(20_000, 40_000, 5000)];
    const ans = cash + debtors + stock - contra - creditors - tax;
    if (ans < 25_000) return null;
    return {
      text: `The accounts of ${pickTrader(rng)} are printed by code. What are the current assets less the current liabilities?`,
      tables: [table(['Code', 'Balance', 'Side'], [
        ['1010', r(cash), 'Dr.'], ['1110', r(debtors), 'Dr.'], ['1190', r(contra), 'Cr.'], ['1210', r(stock), 'Dr.'], ['1520', r(plant), 'Dr.'],
        ['2010', r(creditors), 'Cr.'], ['2230', r(tax), 'Cr.'], ['2510', r(loan), 'Cr.'],
      ])],
      conventions: [BLOCKS],
      hints: ['Choose the codes by their blocks. Then look at the side of each balance.'],
      working: [
        { title: 'Current assets', text: `${r(cash)} + ${r(debtors)} − ${r(contra)} + ${r(stock)} = ${r(cash + debtors + stock - contra)}` },
        { title: 'Current liabilities', text: `${r(creditors)} + ${r(tax)} = ${r(creditors + tax)}` },
        { title: 'Difference', text: r(ans) },
      ],
      explanation: 'Code 1190 stands among the assets with a credit balance. It is a deduction, such as a provision on debtors.',
      answer: ans,
      errors: [
        err(ans + 2 * contra, 'Added code 1190 to the assets.', 'It has a credit balance, so it reduces them.', rng.bool() || undefined),
        err(ans - loan, 'Deducted code 2510.', 'It is a long-term loan and not a current liability.', true),
        err(ans + tax, 'Left out code 2230.', 'All codes from 2000 to 2499 are current liabilities.'),
        err(ans + contra, 'Left out code 1190.', 'It belongs to the current assets and reduces them.'),
        err(ans + plant, 'Added code 1520.', 'It belongs to the other assets.'),
      ],
    };
  },
  check: (q) => sum(rowsOf(q).map(([code, x, side]) => (Number(code) < 1500 || (Number(code) >= 2000 && Number(code) < 2500) ? (side === 'Dr.' ? 1 : -1) * readNumber(x) : 0))),
});

/** [side of the entry, coded to, should be, words for the reason] */
const MISCODED: readonly (readonly ['Dr.' | 'Cr.', number, number, string])[] = [
  ['Dr.', 6210, 1520, 'An asset was charged as an expense'],
  ['Dr.', 1530, 6340, 'An expense was entered as an asset'],
  ['Cr.', 4010, 2310, 'A debt was entered as income'],
  ['Cr.', 2320, 4250, 'An income was entered as a debt'],
  ['Dr.', 3100, 6220, 'An expense was entered as drawings'],
  ['Dr.', 6410, 3100, 'Drawings were charged as an expense'],
  ['Dr.', 6120, 5130, 'An expense was entered in the wrong block of costs'],
  ['Dr.', 5110, 1550, 'An asset was charged to the cost of goods'],
];
const nominal = (code: number) => code >= 4000;
/** What the correction does to profit. */
const toProfit = (side: string, was: number, should: number, x: number) => (side === 'Dr.' ? 1 : -1) * ((nominal(was) ? x : 0) - (nominal(should) ? x : 0));
const signed = (x: number) => `${x < 0 ? '−' : '+'} ${r(Math.abs(x))}`;

const wrongCodes = figureTemplate({
  id: 'A30.profit-after-wrong-codes',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const draft = rng.step(80_000, 1_60_000, 1000);
    const picks = rng.shuffle(MISCODED).slice(0, 4).map((m, i) => ({ m, x: rng.step(2000, 15_000, 100), no: `V-${rng.int(100, 199) + 100 * i}` }));
    const effects = picks.map(({ m, x }) => toProfit(m[0], m[1], m[2], x));
    const hits = effects.filter((e) => e !== 0);
    const total = sum(effects);
    if (hits.length < 3 || new Set(hits.map(Math.sign)).size < 2 || Math.abs(total) < 1000 || new Set(picks.map((p) => p.m[1])).size < 4) return null;
    const ans = draft + total;
    const biggest = hits.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a));
    return {
      text: `The computer of ${pickTrader(rng)} shows a profit of ${r(draft)}. A check of the vouchers finds four postings with a wrong code. What is the profit after the codes are corrected?`,
      tables: [table(['Voucher', 'Entry', 'Amount', 'Coded to', 'Should be'], picks.map(({ m, x, no }) => [no, m[0], r(x), String(m[1]), String(m[2])]))],
      conventions: [BLOCKS],
      hints: ['Ask for each voucher: did the wrong code reach the profit, and should it have reached it?'],
      working: [
        ...picks.map(({ m, no }, i) => ({ title: no, text: `${m[3]}: ${effects[i] === 0 ? 'no change in profit' : `profit ${signed(effects[i] as number)}`}` })),
        { title: 'Correct profit', text: `${r(draft)} ${signed(total)} = ${r(ans)}` },
      ],
      explanation: 'Codes from 4000 upwards reach the profit. A debit there lowers it, and a credit raises it.',
      answer: ans,
      errors: [
        err(draft - total, 'Moved the profit the wrong way.', 'Taking a wrong debit out of the expenses raises the profit.', true),
        err(ans - biggest, 'Left out the largest correction.', `It changes the profit by ${r(Math.abs(biggest))}.`),
        err(ans - 2 * biggest, 'Gave the largest correction the wrong sign.', 'Look at the block of the wrong code and of the right one.'),
        err(draft, 'Expected no change, since the trial balance agrees.', 'A wrong code leaves the totals equal, but it puts the amount into the wrong statement.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) + sum(rowsOf(q).map((x) => toProfit(x[1] ?? '', Number(x[3]), Number(x[4]), readNumber(x[2])))),
});

const GROUPS: Record<number, string> = { 11: 'Cash and bank', 12: 'Debtors and advances paid', 15: 'Equipment and furniture', 21: 'Debts payable within a year', 25: 'Long-term loans', 41: 'Sales', 42: 'Other income', 51: 'Cost of goods bought', 61: 'Office expenses', 62: 'Selling expenses', 63: 'Cost of finance' };
/** [new account, its group, the group where a careless clerk would put it, why] */
const NEW_ACCOUNTS: readonly (readonly [string, number, number, string])[] = [
  ['Commission of Sales Agents', 62, 61, 'Agents are paid for selling.'],
  ['Interest on Bank Loan', 63, 25, 'The loan is a debt. Its interest is a cost of finance.'],
  ['Rent from a Tenant', 42, 61, 'The firm earns this rent. It does not pay it.'],
  ['Five-Year Loan from a Bank', 25, 21, 'The loan runs for more than a year.'],
  ['Office Computers', 15, 61, 'Computers are used for years and are not an expense of one year.'],
  ['Freight on Goods Bought', 51, 62, 'This freight brings the goods in. It belongs to their cost.'],
  ['Advance to a Supplier', 12, 21, 'The supplier owes the firm goods. This is an asset.'],
  ['Wages Payable', 21, 61, 'The account shows what is owed, and not the expense.'],
  ['Discount Received', 42, 41, 'It is earned by early payment and not by selling goods.'],
];

const say = (code: string) => `Code ${code}`;

const newCode = computedTextTemplate({
  id: 'A30.code-for-a-new-account',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const [name, home, near, why] = rng.pick(NEW_ACCOUNTS);
    const others = rng.shuffle(Object.keys(GROUPS).map(Number).filter((g) => g !== home && g !== near)).slice(0, 2);
    const used = new Map([home, near, ...others].map((g) => [g, rng.int(2, 5)] as const));
    const next = (g: number) => String(g * 100 + ((used.get(g) ?? 0) + 1) * 10);
    const last = String(home * 100 + (used.get(home) ?? 0) * 10);
    const other = others[0] as number;
    return {
      text: `${pickTrader(rng)} numbers its accounts in groups, in steps of ten. The table shows the codes in use. A new account, **${name}**, is opened. Which code does it get?`,
      tables: [table(['Group', 'Name of the group', 'Codes in use'], [...used.entries()].sort((a, b) => a[0] - b[0]).map(([g, k]) => [`${g}`, GROUPS[g] as string, `${g}10 to ${g}${k}0`]))],
      conventions: ['A new account takes the next free code of its group.'],
      hints: ['First the group, by the nature of the account. Then the next free number.'],
      working: [{ title: 'Group', text: `${home}, ${GROUPS[home]}. ${why}` }, { title: 'Next free code', text: `${last} is in use, so ${next(home)}` }],
      explanation: `${why} The code is ${next(home)}.`,
      correct: say(next(home)),
      errors: [
        err(say(next(near)), `Put it into group ${near}, ${GROUPS[near]}.`, why, true),
        err(say(last), 'Gave it a code that is in use.', 'Two accounts with one code would be added together.'),
        err(say(next(other)), `Put it into group ${other}, ${GROUPS[other]}.`, why),
      ],
    };
  },
  check(q) {
    const name = /\*\*(.+?)\*\*/.exec(q.prompt.text)?.[1];
    const home = NEW_ACCOUNTS.find((a) => a[0] === name)?.[1];
    return say(String(Number(/to (\d+)/.exec(rowsOf(q).find((x) => x[0] === String(home))?.[2] ?? '')?.[1]) + 10));
  },
});

// ---------------------------------------------------------------- c3: the journal

const openingCapital = figureTemplate({
  id: 'A30.capital-in-the-opening-entry',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [plant, worn] = [rng.step(1_00_000, 2_00_000, 5000), rng.step(20_000, 60_000, 2000)];
    const [stock, debtors, doubt, prepaid] = [rng.step(30_000, 70_000, 1000), rng.step(40_000, 80_000, 1000), rng.step(1500, 4500, 100), rng.step(1000, 5000, 200)];
    const [creditors, overdraft, wages] = [rng.step(25_000, 60_000, 1000), rng.step(6000, 18_000, 500), rng.step(2000, 7000, 100)];
    const ans = plant - worn + stock + debtors - doubt + prepaid - creditors - overdraft - wages;
    return {
      text: `${pickTrader(rng)} opens new books on 1 April 2026 with the balances below. What amount is credited to Capital in the opening entry?`,
      tables: list('Balance', [
        ['Machinery, at cost', plant], ['Accumulated depreciation on machinery', worn], ['Stock', stock], ['Debtors', debtors], ['Provision for doubtful debts', doubt],
        ['Insurance paid in advance', prepaid], ['Creditors', creditors], ['Bank overdraft', overdraft], ['Wages outstanding', wages],
      ]),
      hints: ['Sort the balances into debits and credits first. Capital is what makes them equal.'],
      working: [
        { title: 'Debits', text: `${r(plant)} + ${r(stock)} + ${r(debtors)} + ${r(prepaid)} = ${r(plant + stock + debtors + prepaid)}` },
        { title: 'Credits', text: `${r(worn)} + ${r(doubt)} + ${r(creditors)} + ${r(overdraft)} + ${r(wages)} = ${r(worn + doubt + creditors + overdraft + wages)}` },
        { title: 'Capital', text: r(ans) },
      ],
      explanation: 'Accumulated depreciation and the provision are credits, although they belong to assets.',
      answer: ans,
      errors: [
        err(ans + worn + doubt, 'Left out the two accounts that reduce assets.', 'Accumulated depreciation and the provision are brought into the new books as credits.', true),
        err(ans - 2 * prepaid, 'Took insurance paid in advance for a debt.', 'The insurance cover is still to come, so it is an asset.'),
        err(ans + 2 * overdraft, 'Took the overdraft for money in the bank.', 'It is a debt to the bank.'),
        err(ans - worn, 'Deducted the depreciation twice.', 'The machinery is given at cost, so one deduction is enough.'),
      ],
    };
  },
  check: (q) => sum(['Machinery, at cost', 'Stock', 'Debtors', 'Insurance paid in advance'].map((l) => val(q, l))) - sum(['Accumulated depreciation on machinery', 'Provision for doubtful debts', 'Creditors', 'Bank overdraft', 'Wages outstanding'].map((l) => val(q, l))),
});

const expenseTransfer = figureTemplate({
  id: 'A30.closing-entry-for-an-expense',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const name = rng.pick(['Rent', 'Insurance', 'Advertising', 'Electricity', 'Interest on Loan'] as const);
    const paid = rng.step(24_000, 60_000, 500);
    const [a, b] = [rng.step(1500, 6000, 100), rng.step(1500, 6000, 100)];
    const [startOwed, endOwed] = [rng.bool(), rng.bool()];
    if (a === b) return null;
    const [s1, s2] = [startOwed ? -1 : 1, endOwed ? 1 : -1];
    const ans = paid + s1 * a + s2 * b;
    return {
      text: `The ${name} Account of ${pickTrader(rng)} opens on 1 April 2025 with ${r(a)} ${startOwed ? 'outstanding' : 'paid in advance'}. During the year ${r(paid)} is paid. On 31 March 2026 ${r(b)} is ${endOwed ? 'outstanding' : 'paid in advance'}. What amount does the closing entry transfer to the Profit and Loss Account?`,
      hints: ['Write the account: balance brought down, payments, balance carried down.'],
      working: [
        { title: 'Balance on 1 April 2025', text: `${startOwed ? 'Credit' : 'Debit'} ${r(a)}` },
        { title: 'Payments', text: `Debit ${r(paid)}` },
        { title: 'Balance carried down', text: `${endOwed ? 'Debit' : 'Credit'} side ${r(b)}` },
        { title: 'Transfer', text: `${r(paid)} ${signed(s1 * a)} ${signed(s2 * b)} = ${r(ans)}` },
      ],
      explanation: 'The closing entry transfers the expense of the year, and not the payments of the year.',
      answer: ans,
      errors: [
        err(paid - s1 * a + s2 * b, 'Took the balance of 1 April to the wrong side.', startOwed ? 'It was an expense of last year, and its payment is in the total.' : 'It was paid last year for this year.', rng.bool() || undefined),
        err(paid + s1 * a - s2 * b, 'Took the balance of 31 March to the wrong side.', endOwed ? 'It is an expense of this year that has not been paid.' : 'It was paid this year for the next.', true),
        err(paid, 'Transferred the payments.', 'Two balances separate the payments from the expense.'),
        err(paid - s1 * a - s2 * b, 'Took both balances to the wrong side.', 'Ask for each amount: to which year does the expense belong?'),
      ],
    };
  },
  check(q) {
    const [a, paid, b] = amounts(q) as [number, number, number];
    const t = q.prompt.text;
    return paid + (/2025 with ₹ [\d,]+ outstanding/.test(t) ? -a : a) + (/2026 ₹ [\d,]+ is outstanding/.test(t) ? b : -b);
  },
});

// ---------------------------------------------------------------- c4: the ledger

const supplier = figureTemplate({
  id: 'A30.supplier-account-from-the-books',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const who = pickPerson(rng);
    const [open, bought] = [rng.step(12_000, 30_000, 500), rng.step(40_000, 80_000, 500)];
    const [back, paid, disc, bill] = [rng.step(2000, 6000, 100), rng.step(20_000, 40_000, 500), rng.step(400, 1500, 50), rng.step(8000, 16_000, 500)];
    const ans = open + bought - back - paid - disc - bill;
    if (ans < 5000 || ans === open) return null;
    return {
      text: `${pickTrader(rng)} owed ${who}, a supplier, ${r(open)} on 1 March 2026. The books of March show the entries below for ${who}. What balance does the account of ${who} show on 31 March?`,
      tables: list('Book and entry', [['Purchases book', bought], ['Returns outward book', back], ['Cash book, payment by cheque', paid], ['Cash book, discount received', disc], ['Bills payable book', bill]]),
      hints: ['Which of these entries make the debt smaller?'],
      working: [
        { title: 'Credit side', text: `${r(open)} + ${r(bought)} = ${r(open + bought)}` },
        { title: 'Debit side', text: `${r(back)} + ${r(paid)} + ${r(disc)} + ${r(bill)} = ${r(back + paid + disc + bill)}` },
        { title: 'Balance', text: r(ans) },
      ],
      explanation: `The bill replaces the open debt, so ${who} is debited when the bill is accepted.`,
      answer: ans,
      errors: [
        err(ans + bill, 'Left the bill out, since it is not yet paid.', 'After acceptance the firm owes on the bill, and not on the account.', rng.bool() || undefined),
        err(ans - 2 * open, 'Took the opening balance to the wrong side.', `The firm owed ${who} this amount.`),
        err(ans - open, 'Left out the opening balance.', 'It is still a part of the debt.', true),
        err(ans + disc, 'Left out the discount.', 'The supplier has given up this amount.'),
        err(ans + 2 * back, 'Added the returns.', 'Goods sent back reduce the debt.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) + val(q, 'Purchases book') - sum(['Returns outward book', 'Cash book, payment by cheque', 'Cash book, discount received', 'Bills payable book'].map((l) => val(q, l))),
});

const creditBalances = figureTemplate({
  id: 'A30.customers-with-credit-balances',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const people = pickPeople(rng, 6);
    const debit = [0, 1, 2, 3].map(() => rng.step(6000, 24_000, 100));
    const credit = [0, 1].map(() => rng.step(1500, 7000, 100));
    const [d, c] = [sum(debit), sum(credit)];
    const wantDebit = rng.bool();
    const lines = rng.shuffle([...debit.map((x) => [x, 'Dr.'] as const), ...credit.map((x) => [x, 'Cr.'] as const)]);
    if (new Set([...debit, ...credit]).size < 6) return null;
    const largest = Math.max(...debit);
    return {
      text: `The sales ledger of ${pickTrader(rng)} holds the balances below. Customers with credit balances have paid in advance. What amount of customers’ balances is entered in the **${wantDebit ? 'debit' : 'credit'}** column of the trial balance?`,
      tables: [table(['Customer', 'Balance', 'Side'], lines.map(([x, side], i) => [people[i] as string, r(x), side]))],
      hints: ['Can the advance of one customer pay the debt of another?'],
      working: [{ title: wantDebit ? 'Debit balances' : 'Credit balances', text: `${(wantDebit ? debit : credit).map(r).join(' + ')} = ${r(wantDebit ? d : c)}` }],
      explanation: 'Debtors are shown with the total of the debit balances. The credit balances are debts of the firm and stand in the other column.',
      answer: wantDebit ? d : c,
      errors: [
        err(d - c, 'Set the two groups off against each other.', 'They are balances of different persons.', true),
        err(d + c, 'Added all balances.', 'Look at the side of each balance.'),
        wantDebit ? err(c, 'Took the other group.', 'Credit balances go to the credit column.') : err(d, 'Took the other group.', 'Debit balances go to the debit column.'),
        err(wantDebit ? d - largest : c + Math.min(...debit), wantDebit ? 'Left out the largest debit balance.' : 'Took one debit balance for a credit.', 'Go through the list by its last column.'),
      ],
    };
  },
  check: (q) => sum(rowsOf(q).filter((x) => x[2] === (/\*\*debit\*\*/.test(q.prompt.text) ? 'Dr.' : 'Cr.')).map((x) => readNumber(x[1]))),
});

// ---------------------------------------------------------------- c5: stock and adjustments in the trial balance

const adjustedPurchases = figureTemplate({
  id: 'A30.adjusted-purchases',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [open, bought, back, own] = [rng.step(30_000, 70_000, 1000), rng.step(3_00_000, 5_00_000, 5000), rng.step(5000, 15_000, 500), rng.step(2000, 8000, 500)];
    const close = open + rng.pick([-1, 1]) * rng.step(6000, 20_000, 1000);
    const ans = open + bought - back - own - close;
    return {
      text: `${pickTrader(rng)} enters the closing stock in its books **before** it draws up the trial balance of 31 March 2026. What amount stands in the trial balance as **Adjusted Purchases**?`,
      tables: list('Item', [['Stock, 1 April 2025', open], ['Purchases of the year', bought], ['Returns to suppliers', back], ['Goods taken by the owner, at cost', own], ['Stock, 31 March 2026', close]]),
      hints: ['Adjusted purchases show the cost of the goods sold. The closing stock then has a line of its own.'],
      working: [
        { title: 'Net purchases', text: `${r(bought)} − ${r(back)} − ${r(own)} = ${r(bought - back - own)}` },
        { title: 'Adjusted for stock', text: `${r(open)} + ${r(bought - back - own)} − ${r(close)} = ${r(ans)}` },
      ],
      explanation: `The opening stock account is closed to purchases, and the closing stock of ${r(close)} is taken out of them. It stands in the trial balance as an asset.`,
      answer: ans,
      errors: [
        err(bought - back - own + close - open, 'Exchanged opening and closing stock.', 'The opening stock was sold this year, and the closing stock was not.', true),
        err(bought - back - own, 'Left the stocks out.', 'That is the balance before the adjustment.'),
        err(ans + 2 * own, 'Added the goods taken by the owner.', 'They were not sold, so they leave the purchases.'),
        err(ans + close, 'Did not take out the closing stock.', 'It stands in the trial balance on its own, and would be counted twice.'),
      ],
    };
  },
  check: (q) => val(q, 'Stock, 1 April 2025') + val(q, 'Purchases of the year') - val(q, 'Returns to suppliers') - val(q, 'Goods taken by the owner, at cost') - val(q, 'Stock, 31 March 2026'),
});

const purchasesBehind = figureTemplate({
  id: 'A30.purchases-behind-the-cost-of-goods-sold',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [cost, open, lost] = [rng.step(3_00_000, 6_00_000, 5000), rng.step(30_000, 80_000, 1000), rng.step(3000, 12_000, 500)];
    const close = open + rng.pick([-1, 1]) * rng.step(6000, 24_000, 1000);
    const ans = cost + close + lost - open;
    if (Math.abs(ans - cost) < 3000) return null;
    return {
      text: `The trial balance of ${pickTrader(rng)} on 31 March 2026 shows Cost of Goods Sold of ${r(cost)}, Closing Stock of ${r(close)} and Loss of Stock by Fire of ${r(lost)}. The stock on 1 April 2025 was ${r(open)}. What was the cost of the goods bought during the year?`,
      hints: ['Goods that were there or were bought have been sold, lost or kept.'],
      working: [
        { title: 'Goods sold, lost and kept', text: `${r(cost)} + ${r(lost)} + ${r(close)} = ${r(cost + lost + close)}` },
        { title: 'Less the opening stock', text: `${r(cost + lost + close)} − ${r(open)} = ${r(ans)}` },
      ],
      explanation: 'The opening stock does not appear in this trial balance, because it is already a part of the cost of goods sold.',
      answer: ans,
      errors: [
        err(cost + open + lost - close, 'Exchanged the two stocks.', 'The closing stock was bought and is not yet sold. The opening stock was bought earlier.', true),
        err(ans - lost, 'Left out the goods lost by fire.', 'They were bought, although they were not sold.'),
        err(ans - 2 * lost, 'Deducted the goods lost by fire.', 'They were bought, although they were not sold.'),
        err(cost + close + lost, 'Did not take out the opening stock.', 'It was bought in an earlier year.'),
      ],
    };
  },
  check(q) {
    const [cost, close, lost, open] = amounts(q) as [number, number, number, number];
    return cost + lost + (close - open);
  },
});

/** Adjustments with words, and whether they lengthen both columns of the trial balance. */
const LONGER = ['Wages outstanding, credited to Wages Payable', 'Depreciation, credited to Accumulated Depreciation', 'Interest earned and not yet received, debited to Interest Receivable', 'First provision for doubtful debts, debited to Doubtful Debts Expense', 'Electricity bill of March not yet entered, credited to Bills to Pay'] as const;
const SAME = ['Insurance paid in advance, moved from Insurance to Prepaid Insurance', 'Goods taken by the owner, credited to Purchases', 'Goods given as free samples, credited to Purchases', 'A desk charged to Office Expenses, moved to Furniture', 'Rent received in advance, moved from Rent Received to Rent in Advance'] as const;

const adjustedTotal = figureTemplate({
  id: 'A30.total-of-the-adjusted-trial-balance',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const total = rng.step(6_00_000, 9_00_000, 1000);
    const [up, same] = [rng.shuffle(LONGER).slice(0, 2), rng.shuffle(SAME).slice(0, 2)].map((xs) => xs.map((t) => [t, rng.step(4000, 20_000, 500)] as const)) as [(readonly [string, number])[], (readonly [string, number])[]];
    const [a, b] = [sum(up.map((x) => x[1])), sum(same.map((x) => x[1]))];
    const ans = total + a;
    if (Math.abs(a - b) < 5000 || a < 12_000) return null;
    return {
      text: `Both columns of the trial balance of ${pickTrader(rng)} add up to ${r(total)} before the adjustments below. What do they add up to afterwards?`,
      tables: list('Adjustment', rng.shuffle([...up, ...same])),
      hints: ['An adjustment lengthens both columns only if it creates a new debit and a new credit. What happens if it only moves an amount?'],
      working: [
        { title: 'New debit and new credit', text: up.map(([t, x]) => `${t}: + ${r(x)}`).join('; ') },
        { title: 'Moved inside one column', text: same.map(([t]) => t).join('; ') },
        { title: 'New total', text: `${r(total)} + ${r(a)} = ${r(ans)}` },
      ],
      explanation: 'An amount that moves from one debit balance to another leaves the total of the debits as it was. The same holds for credits.',
      answer: ans,
      errors: [
        err(total + a + b, 'Added every adjustment.', 'Two of them only move an amount inside a column.', rng.bool() || undefined),
        err(total, 'Expected no change, since each entry has a debit and a credit.', 'A new expense and a new debt lengthen both columns.', true),
        err(total + b, 'Added the adjustments that only move an amount.', 'These leave the total as it is. The others lengthen it.'),
        err(total + 2 * a, 'Added each amount twice.', 'Each column gets the amount once.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] as number) + sum(LONGER.map((l) => { const x = rowsOf(q).find((c) => c[0] === l)?.[1]; return x ? readNumber(x) : 0; })),
});

// ---------------------------------------------------------------- c6: scrutiny

const TRUE_DEBIT = ['Cost of Goods Sold', 'Closing Stock', 'Debtors', 'Machinery', 'Office Expenses', 'Drawings', 'Cash at Bank', 'Carriage Outwards', 'Returns Inward', 'Prepaid Rent'];
const isDebit = (name: string) => TRUE_DEBIT.includes(name);

const redraft = figureTemplate({
  id: 'A30.redraft-a-trial-balance-that-agrees',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [closing, drawn, owed] = [rng.step(24_000, 50_000, 1000), rng.step(6000, 16_000, 1000), rng.step(2000, 6000, 1000)];
    const open = 2 * (closing + drawn - owed);
    const [cost, debtors, plant, office] = [rng.step(3_00_000, 5_00_000, 5000), rng.step(50_000, 90_000, 1000), rng.step(80_000, 1_60_000, 5000), rng.step(20_000, 50_000, 1000)];
    const [creditors, sales] = [rng.step(30_000, 60_000, 1000), cost + rng.step(80_000, 1_60_000, 5000)];
    const right = cost + closing + debtors + plant + office + drawn;
    const capital = right - creditors - sales - owed;
    const draft = cost + debtors + plant + office + open + owed;
    if (capital < 50_000 || draft !== sales + creditors + capital + closing + drawn) return null;
    const dash = '—';
    return {
      text: `A trainee of ${pickTrader(rng)} has drawn up this trial balance on 31 March 2026. Both columns add up to ${r(draft)}. The firm carries its stock through the Cost of Goods Sold Account, so the opening stock is already a part of that account. What is the total of the **correct** trial balance?`,
      tables: [table(['Account', 'Debit', 'Credit'], [
        ['Cost of Goods Sold', r(cost), dash], ['Opening Stock', r(open), dash], ['Closing Stock', dash, r(closing)], ['Debtors', r(debtors), dash], ['Machinery', r(plant), dash],
        ['Office Expenses', r(office), dash], ['Rent Payable', r(owed), dash], ['Drawings', dash, r(drawn)], ['Creditors', dash, r(creditors)], ['Sales', dash, r(sales)], ['Capital', dash, r(capital)],
      ])],
      hints: ['Forget that the columns agree. Ask for each line: does it belong here, and on which side?'],
      working: [
        { title: 'Left out', text: `Opening Stock ${r(open)}: it is included in Cost of Goods Sold` },
        { title: 'Moved to the debit column', text: `Closing Stock ${r(closing)} and Drawings ${r(drawn)}` },
        { title: 'Moved to the credit column', text: `Rent Payable ${r(owed)}` },
        { title: 'Correct debit column', text: `${r(draft)} − ${r(open)} − ${r(owed)} + ${r(closing)} + ${r(drawn)} = ${r(right)}` },
      ],
      explanation: 'The errors happen to cancel out in the totals. Equal columns do not prove that each balance is in its place.',
      answer: right,
      errors: [
        err(draft, 'Trusted the columns because they agree.', 'One line does not belong here, and three stand on the wrong side.', true),
        err(right + open, 'Left the opening stock in the trial balance.', 'It would be counted twice, as it is a part of the cost of goods sold.'),
        err(right - closing, 'Left out the closing stock.', 'With a Cost of Goods Sold Account, the closing stock is an asset in the trial balance.'),
        err(draft - open, 'Took out the opening stock and moved nothing.', 'Closing Stock, Drawings and Rent Payable have to change sides.'),
      ],
    };
  },
  check: (q) => sum(rowsOf(q).filter((x) => isDebit(x[0] ?? '')).map((x) => readNumber(x[1] === '—' ? x[2] : x[1]))),
});

const misplaced = computedTextTemplate({
  id: 'A30.lines-in-the-wrong-column',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const two = rng.shuffle(['Drawings', 'Carriage Outwards', 'Returns Inward', 'Prepaid Rent']).slice(0, 3) as [string, string, string];
    const credits = rng.shuffle(['Returns Outward', 'Interest Received', 'Wages Payable', 'Provision for Doubtful Debts']).slice(0, 3) as [string, string, string];
    const [x1, x2, x3] = [rng.step(2000, 9000, 100), rng.step(2000, 9000, 100), rng.step(2000, 9000, 100)];
    const [y1, y2, y3] = [x1 + x2, rng.step(2000, 9000, 100), rng.step(2000, 9000, 100)];
    const [stock, plant] = [rng.step(40_000, 80_000, 1000), rng.step(90_000, 1_80_000, 5000)];
    const debtors = rng.step(40_000, 90_000, 1000);
    const rest = stock + plant + debtors + x1 + x2 + x3 - y1 - y2 - y3;
    if (new Set([x1, x2, x3, y1, y2, y3, y2 + x3, x1 + x3, x2 + x3]).size < 9 || [y2, y3].some((y) => [x1 + x2, x1 + x3, x2 + x3].includes(y))) return null;
    const lines: [string, number, boolean][] = [
      ['Stock, 1 April 2025', stock, true], ['Machinery', plant, true], ['Debtors', debtors, true], [two[0], x1, false], [two[1], x2, false], [two[2], x3, true],
      [credits[0], y1, true], [credits[1], y2, false], [credits[2], y3, false], ['Capital and other credits', rest, false],
    ];
    const total = sum(lines.filter((l) => l[2]).map((l) => l[1]));
    if (total !== sum(lines.filter((l) => !l[2]).map((l) => l[1]))) return null;
    const three = (...n: string[]) => { const s = [...n].sort(); return `${s[0]}, ${s[1]} and ${s[2]}`; };
    return {
      text: `Both columns of this draft trial balance on 31 March 2026 add up to ${r(total)}. Still, three lines stand in the wrong column. Which three?`,
      tables: [table(['Account', 'Debit', 'Credit'], rng.shuffle(lines).map(([n, x, d]) => [n, d ? r(x) : '—', d ? '—' : r(x)]))],
      hints: ['Go down the list and ask for each account: asset or expense, or debt or income?'],
      working: [
        { title: 'Debit balances in the credit column', text: `${two[0]} ${r(x1)} and ${two[1]} ${r(x2)}, together ${r(y1)}` },
        { title: 'Credit balance in the debit column', text: `${credits[0]} ${r(y1)}` },
      ],
      explanation: 'The amounts on both sides are equal, so the errors hide each other.',
      correct: three(two[0], two[1], credits[0]),
      errors: [
        err(three(two[0], two[2], credits[0]), `Named ${two[2]} in place of ${two[1]}.`, `${two[2]} stands in the debit column, where it belongs.`, true),
        err(three(two[0], two[1], credits[1]), `Named ${credits[1]} in place of ${credits[0]}.`, `${credits[1]} stands in the credit column, where it belongs.`),
        err(three(two[1], two[2], credits[2]), `Named ${two[2]} and ${credits[2]}.`, 'Both stand where they belong.'),
      ],
    };
  },
  check(q) {
    const wrong = rowsOf(q).filter((x) => { const debit = isDebit(x[0] ?? '') || x[0] === 'Stock, 1 April 2025'; return (x[1] !== '—') !== debit; }).map((x) => x[0] ?? '').sort();
    return `${wrong[0]}, ${wrong[1]} and ${wrong[2]}`;
  },
});

export const figureTemplates: Template[] = [byCode, wrongCodes, newCode, openingCapital, expenseTransfer, supplier, creditBalances, adjustedPurchases, purchasesBehind, adjustedTotal, redraft, misplaced].map((t) => twoMarks(t as Template));
