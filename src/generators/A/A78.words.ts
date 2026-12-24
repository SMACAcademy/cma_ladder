/** A78 word templates: the schedules of a bank's accounts, where each item stands, bank books, appropriation, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './company.shared';

const numbers = matchTemplate({
  id: 'A78.match-schedule-numbers',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each item of a bank’s accounts with the schedule that shows it.',
  heads: ['Item', 'Schedule'],
  pairs: [
    ['Statutory Reserve', '2, Reserves and Surplus'],
    ['Savings accounts of customers', '3, Deposits'],
    ['Loan taken from the Reserve Bank', '4, Borrowings'],
    ['Cash in hand', '6, Cash and Balances with the Reserve Bank'],
    ['Government securities held', '8, Investments'],
    ['Overdrafts of customers', '9, Advances'],
    ['Office building', '10, Fixed Assets'],
    ['Interest paid on fixed deposits', '15, Interest Expended'],
    ['Salaries of the staff', '16, Operating Expenses'],
  ],
  hints: ['Liabilities have the numbers 1 to 5, assets 6 to 11.'],
});

type I = 'int' | 'oth' | 'exp' | 'prov';
const income = classifyTemplate<I>({
  id: 'A78.place-in-the-profit-and-loss-account',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    int: { label: 'Interest Earned', means: 'Schedule 13 holds what borrowers and issuers of securities pay for the use of money.' },
    oth: { label: 'Other Income', means: 'Schedule 14 holds income from services, from dealings and from the bank’s own property.' },
    exp: { label: 'Operating Expenses', means: 'Schedule 16 holds the costs of running the bank.' },
    prov: { label: 'Provisions and Contingencies', means: 'This line holds provisions for bad loans, on standard advances and for tax.' },
  },
  ask: 'Under which head of a bank’s Profit and Loss Account does this item stand?',
  hints: ['Is it a price for money, a price for a service, a running cost or a provision?'],
  items: [
    item('Discount on bills purchased', 'int', 'oth', 'Discount is interest that is taken in advance.'),
    item('Interest received on government securities', 'int', 'oth', 'Income on investments belongs to Schedule 13.'),
    item('Interest on a balance kept with another bank', 'int', 'oth', 'Schedule 13 has a line for balances with the Reserve Bank and other banks.'),
    item('Interest on cash credit accounts', 'int', 'oth', 'It is paid for money lent.'),
    item('Commission on letters of credit', 'oth', 'int', 'The bank lends its name, not its money.'),
    item('Rent of safe deposit lockers', 'oth', 'int', 'It is taken with commission as income from a service.'),
    item('Profit on sale of investments', 'oth', 'int', 'It comes from a dealing. Only interest on investments stands in Schedule 13.'),
    item('Dividend from a subsidiary company', 'oth', 'int', 'Schedule 14 has a line for income from subsidiaries and joint ventures.'),
    item('Profit on dealings in foreign currency', 'oth', 'int', 'It is a line of Schedule 14.'),
    item('House rent allowance of the staff', 'exp', 'prov', 'Payments to employees include their allowances.'),
    item('Depreciation on the head office building', 'exp', 'prov', 'Depreciation on the bank’s property is a line of Schedule 16.'),
    item('Premium paid to insure the deposits', 'exp', 'prov', 'Insurance is a running cost.'),
    item('Fee of the statutory auditors', 'exp', 'prov', 'Schedule 16 names auditors’ fees and expenses.'),
    item('Amount set aside for doubtful advances', 'prov', 'exp', 'Provisions for bad loans are shown apart from running costs.'),
    item('Provision for income tax', 'prov', 'exp', 'Tax has no line of its own in Form B. It is a part of this head.'),
    item('Increase in the general provision on standard advances', 'prov', 'exp', 'Even a general provision is a provision.'),
  ],
});

type L = 'dep' | 'bor' | 'oth' | 'cont';
const liabilities = classifyTemplate<L>({
  id: 'A78.place-among-the-liabilities',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    dep: { label: 'Deposits', means: 'Schedule 3 holds the money that customers and other banks have placed on deposit.' },
    bor: { label: 'Borrowings', means: 'Schedule 4 holds loans that the bank has taken, for instance from the Reserve Bank and other banks.' },
    oth: { label: 'Other Liabilities and Provisions', means: 'Schedule 5 holds bills payable, interest accrued, unexpired discount and the like.' },
    cont: { label: 'Contingent Liabilities', means: 'Schedule 12 holds what the bank may have to pay if something happens.' },
  },
  ask: 'Under which head does a bank show this item?',
  hints: ['Did a customer place it, did the bank borrow it, or is it something else that is owed or may be owed?'],
  items: [
    item('Balances on current accounts of customers', 'dep', 'oth', 'They are demand deposits.'),
    item('Fixed deposits of other banks', 'dep', 'bor', 'Deposits from banks are a line of Schedule 3.'),
    item('A fixed deposit that matured last week and has not been claimed', 'dep', 'oth', 'It is now a demand deposit.'),
    item('Refinance obtained from the Reserve Bank', 'bor', 'dep', 'It is a loan to the bank.'),
    item('Money taken from another bank at call', 'bor', 'dep', 'It is borrowed for a few days.'),
    item('Interest accrued on fixed deposits and not yet due', 'oth', 'dep', 'Until it is due it is no part of the deposit.'),
    item('Rebate on bills discounted', 'oth', 'cont', 'It is discount received that is not yet earned.'),
    item('Demand drafts issued and not yet presented', 'oth', 'cont', 'They are bills payable, a sure liability.'),
    item('General provisions on standard advances', 'oth', 'cont', 'They are shown under Others in Schedule 5.'),
    item('Dividend declared earlier and not claimed', 'oth', 'dep', 'The bank owes it to shareholders. It is not a deposit.'),
    item('Guarantees given on behalf of customers', 'cont', 'oth', 'The bank pays only if the customer fails to.'),
    item('Bills accepted for customers', 'cont', 'oth', 'The customer should pay. The bank has to if the customer does not.'),
    item('A claim against the bank that it disputes in court', 'cont', 'oth', 'It is not acknowledged as a debt.'),
    item('Forward contracts to buy foreign currency', 'cont', 'bor', 'Outstanding forward exchange contracts are a line of Schedule 12.'),
  ],
});

type A = 'cash' | 'bank' | 'adv' | 'oth';
const assets = classifyTemplate<A>({
  id: 'A78.place-among-the-assets',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    cash: { label: 'Cash and Balances with the Reserve Bank', means: 'Schedule 6 holds cash in hand and the accounts with the Reserve Bank.' },
    bank: { label: 'Balances with Banks and Money at Call and Short Notice', means: 'Schedule 7 holds balances with other banks and money lent for a few days.' },
    adv: { label: 'Advances', means: 'Schedule 9 holds bills, cash credits, overdrafts and loans.' },
    oth: { label: 'Other Assets', means: 'Schedule 11 holds interest accrued, tax paid in advance, stationery and property taken over for debts.' },
  },
  ask: 'Under which head does a bank show this asset?',
  hints: ['Who owes the money, and for how long?'],
  items: [
    item('Foreign currency notes in the vault', 'cash', 'bank', 'Cash in hand includes foreign currency notes.'),
    item('Current account that the bank keeps with the Reserve Bank', 'cash', 'bank', 'The Reserve Bank has its own line with the cash.'),
    item('Current account that the bank keeps with a bank in London', 'bank', 'cash', 'Schedule 7 has a part for balances outside India.'),
    item('Money lent to another bank for seven days', 'bank', 'adv', 'Loans in the call and notice market are money at call and short notice.'),
    item('Overdraft given to a trader', 'adv', 'oth', 'It is a loan repayable on demand.'),
    item('Bills discounted for customers', 'adv', 'oth', 'They are the first line of Schedule 9.'),
    item('Loan to a member of the staff to buy a house, repayable in ten years', 'adv', 'oth', 'It bears interest and is a loan like others.'),
    item('Interest accrued on government securities', 'oth', 'adv', 'Interest accrued is a line of Schedule 11.'),
    item('Stock of cheque books and stamps', 'oth', 'cash', 'Stationery and stamps are a line of Schedule 11.'),
    item('Shop taken over from a borrower in settlement of a loan', 'oth', 'adv', 'Non-banking assets acquired in satisfaction of claims stand in Schedule 11. The loan is gone.'),
    item('Tax deducted at source from interest that the bank received', 'oth', 'cash', 'It is tax paid in advance.'),
  ],
});

const books: readonly Fact[] = [
  fact('Under the slip system clerks post the ledgers from vouchers that customers or staff have filled in.', 'Under the slip system clerks post the ledgers from a sales day book.', 'Pay-in slips, cheques and withdrawal forms serve as vouchers, so posting is quick and no day book has to be copied.'),
  fact('Two clerks who work apart from each other post the personal ledgers and the day books of a bank.', 'One clerk posts both the personal ledgers and the day books of a bank.', 'Agreement between the two records shows an error at once.'),
  fact('A bank prepares its Balance Sheet in Form A of the Third Schedule to the Banking Regulation Act.', 'A bank prepares its Balance Sheet in the form of Schedule III to the Companies Act.', 'Section 29 of the Banking Regulation Act prescribes Form A, and Form B for the Profit and Loss Account.'),
  fact('A bank’s Balance Sheet does not split items into current and non-current.', 'A bank’s Balance Sheet splits all items into current and non-current.', 'Form A goes by kind of item, such as deposits and advances. Periods of maturity are given in a note.'),
  fact('A bank’s Balance Sheet lists cash first and other assets last.', 'A bank’s Balance Sheet lists fixed assets first and cash last.', 'Form A goes from Schedule 6, cash, to Schedule 11, other assets.'),
  fact('A bank may not lend against the security of its own shares.', 'A bank may lend against its own shares up to half of their value.', 'Section 20 of the Banking Regulation Act rules out such loans, whatever the value of the shares.'),
  fact('A bank balances its trial balance every day.', 'A bank balances its trial balance once a year.', 'Mistakes in the money of customers have to be found on the same day.'),
  fact('The general ledger of a bank holds control accounts for its personal ledgers.', 'The general ledger of a bank holds an account for every depositor.', 'The accounts of depositors are in the personal ledgers. The totals are in the general ledger.'),
  fact('Principal accounting policies are disclosed in Schedule 17 of a bank’s accounts.', 'Principal accounting policies are disclosed in Schedule 12 of a bank’s accounts.', 'Schedule 17 has the accounting policies and Schedule 18 the notes to accounts. Schedule 12 has contingent liabilities.'),
];
const booksTrue = factTemplate({ id: 'A78.true-on-bank-books', conceptId: 'c1', difficulty: 'medium', about: 'the books and forms of a bank', facts: books, hints: ['A bank handles thousands of small payments a day. What does that call for?'] });

const profit: readonly Fact[] = [
  fact('The Act asks a banking company to transfer at least 20% of its yearly profit to a reserve fund.', 'The Act asks a banking company to transfer at least 10% of its yearly profit to a reserve fund.', 'That is section 17 of the Banking Regulation Act. The Reserve Bank directs commercial banks to transfer 25%.'),
  fact('The Reserve Bank directs commercial banks to transfer at least 25% of net profit to Statutory Reserve.', 'The Reserve Bank directs commercial banks to transfer at least 25% of deposits to Statutory Reserve.', 'The percentage is worked on the net profit of the year, before any appropriation.'),
  fact('Provision for tax is a part of Provisions and Contingencies in Form B.', 'Provision for tax is an appropriation of profit in Form B.', 'It is charged before the net profit is found.'),
  fact('Appropriations are shown in the Profit and Loss Account itself, below the net profit.', 'Appropriations are shown only in a separate account that is not published.', 'Form B has four parts: income, expenditure, profit or loss, and appropriations.'),
  fact('A dividend proposed after the year end is not a liability on the date of the Balance Sheet.', 'A dividend proposed after the year end is a liability on the date of the Balance Sheet.', 'Under AS 4 it is disclosed in the notes. It becomes a liability when it is declared.'),
  fact('A bank pays no dividend until it has written off its capitalised expenses.', 'A bank may pay a dividend while preliminary expenses still stand among its assets.', 'Section 15 of the Banking Regulation Act asks for it. Such expenses are no real assets.'),
  fact('A bank needs the approval of the Reserve Bank before it draws on its Statutory Reserve.', 'A bank may draw on its Statutory Reserve for any purpose without asking.', 'The Reserve Bank wants to know of it in advance.'),
  fact('Statutory Reserve is shown in Schedule 2 with the other reserves.', 'Statutory Reserve is shown in Schedule 5 with the provisions.', 'It belongs to the owners and is no liability to others.'),
  fact('A transfer to Statutory Reserve does not lower the net profit of the year.', 'A transfer to Statutory Reserve lowers the net profit of the year.', 'It is an appropriation, made after the net profit is known.'),
];
const profitStatements = statementsTemplate({ id: 'A78.statements-on-profit-and-reserves', conceptId: 'c5', difficulty: 'medium', about: 'the profit of a commercial bank and its use', facts: profit, hints: ['Charge or appropriation? The first comes before net profit, the second after.'] });

const sheet: readonly Fact[] = [
  fact('Schedule 9 shows the same total of advances analysed in three ways.', 'Schedule 9 shows three groups of advances that are added up to one total.', 'The three ways are by kind, by security and by sector. Each gives the same total.'),
  fact('A term deposit that has matured is shown among demand deposits.', 'A term deposit that has matured is shown among term deposits until it is renewed.', 'It is now payable on demand.'),
  fact('Money lent to another bank for seven days is money at short notice.', 'Money lent to another bank for seven days is a term loan.', 'It stands in Schedule 7, not among advances.'),
  fact('Provisions on standard advances are shown under Others in Schedule 5.', 'Provisions on standard advances are deducted from advances in Schedule 9.', 'Only provisions for non-performing advances are deducted.'),
  fact('Interest accrued on deposits that is not yet due stands in Schedule 5.', 'Interest accrued on deposits that is not yet due is added to deposits in Schedule 3.', 'Schedule 5 has a line for interest accrued.'),
  fact('Bills for collection are stated separately, outside the total of the Balance Sheet.', 'Bills for collection are included in advances.', 'They belong to customers. The bank only collects the money.'),
  fact('A building that a bank took over for a bad loan stands under Other Assets.', 'A building that a bank took over for a bad loan stands under Fixed Assets.', 'It is a non-banking asset, held to be sold. Fixed assets are those the bank uses.'),
  fact('Unclaimed dividend stands in Schedule 5.', 'Unclaimed dividend stands in Schedule 2.', 'It is owed to shareholders, so it is no reserve.'),
];
const sheetTf = tfTemplate({ id: 'A78.tf-the-balance-sheet', conceptId: 'c7', difficulty: 'easy', facts: sheet, hints: ['Think of who owns the item, and when it can be claimed.'] });
const sheetTrue = factTemplate({ id: 'A78.true-on-the-balance-sheet', conceptId: 'c6', difficulty: 'medium', about: 'a bank’s Balance Sheet', facts: sheet, hints: ['Think of who owns the item, and when it can be claimed.'] });

const scenes: Scene[] = [
  {
    stem: 'A bank accepted a bill of ₹ 40 lakh for a customer. On the due date the customer could not pay, and the bank paid the holder of the bill. How does this appear in the accounts afterwards?',
    correct: 'As an advance to the customer',
    wrong: [err('As an acceptance among contingent liabilities', 'Left it as it was before the due date.', 'The bank has paid. Nothing is contingent any more.', true), err('As a loss of the year in full', 'Wrote the money off at once.', 'The customer still owes it. A provision may be needed, by its class.'), err('As a bill for collection', 'Took it for a customer’s bill.', 'The bank does not collect this bill. It has paid it.')],
    why: 'When the bank pays, its contingent liability ends and the customer becomes a debtor of the bank.',
  },
  {
    stem: 'A customer hands in bills of ₹ 25 lakh. The bank is to collect the money when they fall due and credit it then. How does the bank treat the bills today?',
    correct: 'It notes them and states the total below the Balance Sheet',
    wrong: [err('It adds them to bills purchased and discounted', 'Took collection for discounting.', 'The bank has paid nothing for them.', true), err('It credits the customer and shows an advance', 'Credited money that has not come in.', 'The customer is credited after collection.'), err('It adds them to contingent liabilities in Schedule 12', 'Took them for a liability of the bank.', 'If a bill is not paid, the loss is the customer’s.')],
    why: 'Bills for collection belong to the customer. The bank keeps a record of them and states the total outside the Balance Sheet.',
  },
  {
    stem: 'The accountant of a bank has deducted provisions of ₹ 60 lakh for doubtful advances and of ₹ 18 lakh on standard advances from the figure of advances. What should be changed?',
    correct: 'The ₹ 18 lakh should stand in Schedule 5 instead',
    wrong: [err('The ₹ 60 lakh should stand in Schedule 5 instead', 'Moved the wrong provisions.', 'Provisions for bad loans are rightly deducted.', true), err('Both should stand in Schedule 5 instead', 'Showed gross advances.', 'Schedule 9 is after provisions for non-performing advances.'), err('Nothing, as both lower the value of advances', 'Treated both kinds alike.', 'The general provision is not tied to any loan.')],
    why: 'Provisions for non-performing advances come off in Schedule 9. The general provision on standard advances is shown as a liability.',
  },
  {
    stem: 'A bank discounted a bill on 1 March 2026 and credited the whole discount to Discount Account. The bill falls due on 30 May 2026. Its year ends on 31 March 2026. What has to be done at the year end?',
    correct: 'Carry the discount for 60 days forward as a liability',
    wrong: [err('Carry the discount for 30 days forward as a liability', 'Took the days that have passed.', 'Those 30 days have been earned.', true), err('Leave the whole discount in income of this year', 'Took cash for income.', 'A part of it is for days in the next year.'), err('Carry the discount for 60 days forward as an asset', 'Took it for income still to come.', 'The bank has received it already, so it is a liability.')],
    why: 'April has 30 days and May 30 up to the due date, 60 in all. The discount for them is not yet earned.',
  },
  {
    stem: 'A fixed deposit of ₹ 12 lakh matured on 20 March 2026, with interest of ₹ 1 lakh that has become due. The depositor has not come to the bank. Where do these sums stand on 31 March 2026?',
    correct: 'Both among demand deposits',
    wrong: [err('Both among term deposits', 'Left the deposit where it was.', 'Its term is over. The depositor can claim it any day.', true), err('The deposit among demand deposits, the interest as accrued in Schedule 5', 'Took the interest for one that is not yet due.', 'It became due with the deposit.'), err('Both under Other Liabilities and Provisions', 'Took them for unclaimed sums.', 'They remain deposits of a customer.')],
    why: 'A matured deposit is payable on demand, and interest that has become due goes with it. Only interest that is accrued and not due stands in Schedule 5.',
  },
  {
    stem: 'A bank earned a net profit of ₹ 800 lakh and had ₹ 200 lakh of profit brought forward. Its board transferred ₹ 160 lakh to Statutory Reserve, saying that the Act asks for 20%. Is this enough for a commercial bank?',
    correct: 'No, the Reserve Bank asks for ₹ 200 lakh',
    wrong: [err('Yes, ₹ 160 lakh is what the law requires', 'Looked only at the Act.', 'The Act sets the least. The Reserve Bank’s directions ask for 25%.', true), err('No, ₹ 250 lakh is needed', 'Took 25% of both profits.', 'The profit brought forward has had its transfer in earlier years.'), err('Yes, the transfer is left to the board', 'Took it for a free choice.', 'It is a duty while the bank earns a profit.')],
    why: '25% of the net profit of ₹ 800 lakh is ₹ 200 lakh. The profit brought forward does not count.',
  },
  {
    stem: 'A bank lent ₹ 50 lakh to a small firm against machinery worth ₹ 35 lakh. Nobody has given a guarantee. How does Schedule 9 show the loan when it analyses advances by security?',
    correct: '₹ 35 lakh secured and ₹ 15 lakh unsecured',
    wrong: [err('₹ 50 lakh secured by tangible assets', 'Took any security as full cover.', 'Only the part that the machinery covers is secured.', true), err('₹ 50 lakh unsecured', 'Took a shortfall for no security.', 'The machinery covers ₹ 35 lakh.'), err('₹ 35 lakh secured, and ₹ 15 lakh as a provision', 'Mixed up security and provision.', 'The loan is good. The missing security calls for no such provision.')],
    why: 'The part covered by tangible assets is secured, and the rest is unsecured.',
  },
  {
    stem: 'A bank opened an office in a building that it had bought for ₹ 90 lakh. In the same year it took over a shop worth ₹ 14 lakh from a borrower who could not pay. How do the two appear in its Balance Sheet?',
    correct: '₹ 90 lakh as Fixed Assets, ₹ 14 lakh as Other Assets',
    wrong: [err('₹ 104 lakh as Fixed Assets', 'Took both for premises.', 'The bank does not use the shop. It holds it to be sold.', true), err('₹ 90 lakh as Fixed Assets, ₹ 14 lakh as Advances', 'Left the shop with the loan.', 'The loan has been settled by the shop.'), err('₹ 90 lakh as Fixed Assets, ₹ 14 lakh as Investments', 'Took the shop for an investment.', 'Property taken over for a debt has a line of its own in Schedule 11.')],
    why: 'Premises are for the bank’s own use. Property taken over in settlement of a debt is a non-banking asset in Schedule 11.',
  },
  {
    stem: 'A bank declared no dividend in its accounts to 31 March 2026. On 20 May 2026 its board proposed a dividend of ₹ 75 lakh. How do the accounts to 31 March 2026 treat it?',
    correct: 'They mention it in the notes only',
    wrong: [err('They show it as a liability in Schedule 5', 'Took a proposal for a debt.', 'On 31 March nothing was owed to the shareholders.', true), err('They charge it under Provisions and Contingencies', 'Took a dividend for an expense.', 'A dividend is a use of profit, not a cost.'), err('They show it as a contingent liability in Schedule 12', 'Took it for a promise to a customer.', 'Schedule 12 is for obligations that existed on 31 March.')],
    why: 'Under AS 4 a dividend that is proposed after the date of the Balance Sheet is disclosed in the notes. It becomes a liability once it is declared.',
  },
];
const judged = sceneTemplate({ id: 'A78.judge-the-presentation', conceptId: 'c8', difficulty: 'complex', scenes, hints: ['Who owes what to whom on the date of the Balance Sheet?'] });

export const wordTemplates: Template[] = [numbers, income, liabilities, assets, booksTrue, profitStatements, sheetTrue, judged].map(twoMarks);
export const tfTemplates: Template[] = [sheetTf].map(twoMarks);
