/**
 * A40 word templates: what incomplete records lack (c1), the statement of affairs (c2), the comparison of
 * capitals (c3), adjustments made once (c4), hidden drawings and capital (c5) and partners (c7). Every bank is
 * our own.
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './A38.shared';

// ---------------------------------------------------------------- c1

const RECORD_FACTS: Fact[] = [
  fact('In incomplete records some transactions have both effects entered, some one, and some none.', 'In incomplete records every transaction has exactly one of its two effects entered.', 'The name “single entry” misleads. The records are a mixture.'),
  fact('A trader with incomplete records usually keeps a cash book and accounts of customers and suppliers.', 'A trader with incomplete records usually keeps accounts of expenses and assets, and no cash book.', 'Money and debts are watched first. The other accounts are left out.'),
  fact('No trial balance can be drawn up from incomplete records.', 'A trial balance drawn up from incomplete records proves that they are right.', 'Many accounts are missing, so debits and credits cannot be compared.'),
  fact('Comparing two capitals gives the profit, but not the sales or the expenses.', 'Comparing two capitals gives the profit together with the sales and the expenses.', 'It uses balances of two days only, and no figure of what happened between them.'),
  fact('A company may not keep its books on single entry.', 'A company may keep its books on single entry if it is small.', 'The Companies Act, 2013 asks every company for accrual and double entry.'),
  fact('Fraud is harder to find in incomplete records than under double entry.', 'Fraud is easier to find in incomplete records than under double entry.', 'There is no second entry against which a figure can be checked.'),
  fact('Two traders with incomplete records are hard to compare, as every trader keeps books in a different way.', 'Two traders with incomplete records are easy to compare, as single entry follows one set of rules.', 'There is no set of rules. Each trader notes what seems useful.'),
];

const trueRecords = factTemplate({
  id: 'A40.true-incomplete-records', conceptId: 'c1', difficulty: 'easy', about: 'incomplete records', facts: RECORD_FACTS,
  hints: ['Think of a small shop: what does its owner write down, and what is never written?'],
});

const tfRecords = tfTemplate({ id: 'A40.tf-incomplete-records', conceptId: 'c1', difficulty: 'easy', facts: RECORD_FACTS, hints: ['What can be known when many accounts were never opened?'] });

// ---------------------------------------------------------------- c2

const whichStatement = classifyTemplate<'affairs' | 'sheet' | 'both' | 'none'>({
  id: 'A40.statement-of-affairs-or-balance-sheet',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    affairs: { label: 'The statement of affairs only', means: 'This is for what goes with incomplete records: listed and estimated balances, and a capital that is found as the difference.' },
    sheet: { label: 'The balance sheet only', means: 'This is for what goes with double entry: balances of a ledger, and a capital that has an account.' },
    both: { label: 'Both of them', means: 'This is for what the two statements have in common.' },
    none: { label: 'Neither of them', means: 'This is for figures of a whole year, such as sales. Both statements show one day.' },
  },
  ask: 'Of which statement is this true?',
  conventions: ['The balance sheet is drawn up from a full set of double entry books, and the statement of affairs from incomplete records.'],
  hints: ['Where do the figures come from, and how is the capital found?'],
  items: [
    item('Its capital is found only as a difference, as no account of the owner’s capital was kept.', 'affairs', 'both', 'Without a capital account, assets less liabilities are the only way to the capital.'),
    item('Some of its figures come from a count or an estimate, as there is no ledger account for them.', 'affairs', 'sheet', 'Many accounts were never kept.'),
    item('An asset that everybody forgot would go unnoticed, as the two sides agree anyway.', 'affairs', 'both', 'The capital takes up any difference, so a mistake stays hidden.'),
    item('Its figures are the balances that are left in the ledger after the final accounts.', 'sheet', 'affairs', 'That needs a full ledger.'),
    item('Its two sides agree because every entry was made twice.', 'sheet', 'both', 'The agreement is a check here, and not a matter of filling a gap.'),
    item('Its capital agrees with an account that shows profit and drawings.', 'sheet', 'affairs', 'A capital account is part of a full set of books.'),
    item('It lists what the business owns and owes on one day.', 'both', 'affairs', 'Both show a position, and not a period.'),
    item('Debtors are shown in it as an asset.', 'both', 'sheet', 'What customers owe belongs to the business in either case.'),
    item('It names a date, and not a period, in its heading.', 'both', 'affairs', 'Balances are true for one day.'),
    item('It shows the sales of the year.', 'none', 'sheet', 'Sales belong to a period. They are found in a Trading Account.'),
    item('It shows how much rent was charged for the year.', 'none', 'sheet', 'An expense of the year belongs to the Profit and Loss Account.'),
    item('It shows the rate of gross profit.', 'none', 'affairs', 'That rate comes from sales and their cost, which are figures of a period.'),
  ],
});

// ---------------------------------------------------------------- c3

const matchFormula = matchTemplate({
  id: 'A40.match-missing-figure',
  conceptId: 'c3',
  difficulty: 'medium',
  intro: 'The capitals of a trader are compared. One figure is missing each time. Match it with the way to find it.',
  heads: ['Missing figure', 'How it is found'],
  pairs: [
    ['Profit', 'Closing capital + drawings − fresh capital − opening capital'],
    ['Loss', 'Opening capital + fresh capital − drawings − closing capital'],
    ['Drawings, when there was a profit', 'Opening capital + fresh capital + profit − closing capital'],
    ['Opening capital, when there was a profit', 'Closing capital + drawings − fresh capital − profit'],
    ['Closing capital, when there was a profit', 'Opening capital + fresh capital + profit − drawings'],
    ['Fresh capital, when there was a loss', 'Closing capital + drawings + loss − opening capital'],
    ['Closing capital, when there was a loss', 'Opening capital + fresh capital − loss − drawings'],
  ],
  hints: ['Write the capital account: opening + fresh + profit − drawings = closing. Then move the terms.'],
});

const COMPARE_FACTS: Fact[] = [
  fact('Drawings are added to the closing capital when the profit is found by comparison.', 'Drawings are deducted from the closing capital when the profit is found by comparison.', 'What was taken out had been earned or owned first, and it made the closing capital smaller.'),
  fact('Fresh capital is deducted when the profit is found by comparison.', 'Fresh capital is added when the profit is found by comparison.', 'It made the closing capital larger without being earned.'),
  fact('An asset forgotten in both statements, at the same amount, does not change the profit.', 'An asset forgotten in both statements, at the same amount, lowers the profit.', 'Both capitals are too low by the same amount, so their difference is right.'),
  fact('A liability forgotten in the closing statement makes the profit too high.', 'A liability forgotten in the closing statement makes the profit too low.', 'The closing capital is too high by that amount.'),
  fact('A liability forgotten in the opening statement makes the profit too low.', 'A liability forgotten in the opening statement makes the profit too high.', 'The opening capital is too high, so less seems to have been added in the year.'),
  fact('A trader can make a loss although the capital has grown.', 'A trader whose capital has grown has made a profit.', 'Fresh capital may be larger than the loss and the drawings together.'),
  fact('Opening stock valued too low makes the profit of the year too high.', 'Opening stock valued too low makes the profit of the year too low.', 'The opening capital is too low, so more seems to have been added in the year.'),
];

const threeCompare = statementsTemplate({
  id: 'A40.three-statements-comparison', conceptId: 'c3', difficulty: 'complex', about: 'a profit found by comparing two capitals', facts: COMPARE_FACTS,
  hints: ['Profit = closing + drawings − fresh − opening. See which term each statement changes.'],
});

// ---------------------------------------------------------------- c4

const oneAdjustment = classifyTemplate<'less' | 'add' | 'drawings' | 'none'>({
  id: 'A40.adjust-the-closing-capital',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    less: { label: 'Deduct it from the closing capital', means: 'This is for an asset that is worth less, or a debt that was left out.' },
    add: { label: 'Add it to the closing capital', means: 'This is for an asset that was left out, or a debt that was shown too high.' },
    drawings: { label: 'Leave the closing capital, and add to drawings', means: 'This is for private spending that has left the business already.' },
    none: { label: 'Make no change at all', means: 'This is for items that the draft shows rightly, or that turn one asset into another.' },
  },
  ask: 'What is done with this item when the profit is worked out?',
  conventions: ['A closing statement of affairs has been drafted from a count of the assets and debts on 31 March 2026. Money that had left the business by then is not in it.'],
  hints: ['Is the draft wrong on 31 March, or was something taken out before that day?'],
  items: [
    item('The machine stands in the draft at its cost. A year’s depreciation has to be charged.', 'less', 'none', 'The machine is worth less than the draft says.'),
    item('Rent for March was not paid, and the draft does not mention it.', 'less', 'drawings', 'It is a debt of the business on 31 March.'),
    item('A customer in the list of debtors has become insolvent and will pay nothing.', 'less', 'none', 'The debtors are worth less than the list says.'),
    item('Insurance for April to June was paid in March, and the draft does not show it.', 'add', 'less', 'It is a prepaid expense, and so an asset on 31 March.'),
    item('A creditor in the draft has allowed a reduction for bad goods, which nobody noted.', 'add', 'less', 'The debt is smaller than the draft says.'),
    item('Interest earned on a business deposit is due, and is not in the draft.', 'add', 'none', 'It is an asset that was left out.'),
    item('School fees of the trader’s children were paid from the shop’s bank account in July.', 'drawings', 'less', 'The bank balance in the draft is lower for them already. They have to be counted as drawings.'),
    item('The trader took goods for the household all through the year.', 'drawings', 'less', 'The goods are not in the stock that was counted. Their cost is drawings.'),
    item('The trader’s life insurance premium was paid by a business cheque in May.', 'drawings', 'less', 'It is private, and the bank balance in the draft is lower for it already.'),
    item('Stock in the draft was valued at cost, which is lower than its market price.', 'none', 'add', 'Cost is the right value here, so nothing is changed.'),
    item('A debtor in the draft has accepted a bill of exchange, which was not noted.', 'none', 'add', 'One asset takes the place of another of the same amount.'),
    item('Wages due on 31 March are in the draft as a liability.', 'none', 'less', 'They were taken into account when the draft was made. A second deduction would count them twice.'),
  ],
});

// ---------------------------------------------------------------- c5

const drawnOrBrought = classifyTemplate<'drawings' | 'capital' | 'business' | 'outside'>({
  id: 'A40.drawings-or-fresh-capital',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    drawings: { label: 'Drawings', means: 'This is for business money or goods that went to the trader’s private use.' },
    capital: { label: 'Fresh capital', means: 'This is for private money or property that went into the business.' },
    business: { label: 'Neither, but it belongs in the business records', means: 'This is for dealings of the business with others, such as loans and debts.' },
    outside: { label: 'Nothing to do with the business', means: 'This is for private money spent on private things.' },
  },
  ask: 'What is this for the business of the trader?',
  hints: ['Whose money was it, and whose purpose did it serve?'],
  items: [
    item('Repairs to the trader’s house are paid from the shop’s bank account.', 'drawings', 'outside', 'Business money served a private purpose.'),
    item('A customer pays a debt into the trader’s private savings account.', 'drawings', 'business', 'Money that belongs to the business has gone to the trader.'),
    item('The daughter’s college fees are taken from the shop’s till.', 'drawings', 'outside', 'Business cash served a private purpose.'),
    item('The trader sells a private scooter and puts the money into the shop’s account.', 'capital', 'business', 'Private property was turned into business money. It was not earned by the shop.'),
    item('A supplier of the shop is paid from the trader’s private savings.', 'capital', 'outside', 'Private money settled a debt of the business.'),
    item('A maturing life policy of the trader is paid into the business account.', 'capital', 'business', 'The policy was private. The business is richer without having earned anything.'),
    item('The trader’s own computer is moved to the shop for good.', 'capital', 'outside', 'Private property has become an asset of the business.'),
    item('The shop takes a loan from a bank and repays a part of it.', 'business', 'capital', 'The lender is not the owner. A loan is a debt of the business.'),
    item('The trader’s brother lends money to the shop at 8% a year.', 'business', 'capital', 'A loan from a relative is still a loan, and has to be paid back.'),
    item('A new counter is bought from the shop’s account.', 'business', 'drawings', 'One asset of the business takes the place of another.'),
    item('A family holiday is paid from the trader’s private savings.', 'outside', 'drawings', 'The business neither paid nor received anything.'),
    item('The trader’s spouse pays the household bills out of a salary earned elsewhere.', 'outside', 'capital', 'Money and purpose are both private.'),
  ],
});

// ---------------------------------------------------------------- c7

const PARTNER_FACTS: Fact[] = [
  fact('The profit of the firm can be found from the combined capitals of the partners at both ends.', 'The profit of the firm can be found only when the closing capital of each partner is known.', 'The profit belongs to the firm first. It is shared only after it has been found.'),
  fact('Salaries due to partners are charged when the profit is divided, and do not change the profit found by comparison.', 'Salaries due to partners make the profit found by comparison smaller, as they are expenses of the firm.', 'They are a way to share the profit, and are credited to the partners themselves.'),
  fact('A salary that a partner has drawn in cash is counted among the drawings.', 'A salary that a partner has drawn in cash is deducted from the closing capital.', 'The money has left the firm already. It is added back to find what was earned.'),
  fact('Interest on the loan of a partner is charged before the divisible profit is found.', 'Interest on the loan of a partner is a part of the division of profit, like interest on capital.', 'As a lender, the partner is paid like any other lender.'),
  fact('After the profit has been shared, the capitals of the partners add up to the combined closing capital.', 'After the profit has been shared, the capitals of the partners add up to more than the combined closing capital.', 'Sharing does not create anything. This makes a good check.'),
  fact('Interest on the drawings of partners raises the profit that is to be divided.', 'Interest on the drawings of partners raises the combined closing capital of the firm.', 'It is charged to one partner and shared by all, and no asset changes.'),
];

const truePartners = factTemplate({
  id: 'A40.true-partners-profit', conceptId: 'c7', difficulty: 'medium', about: 'the profit of partners who keep incomplete records', facts: PARTNER_FACTS,
  hints: ['First the profit of the firm as a whole, and then its division.'],
});

export const wordTemplates: Template[] = [trueRecords, tfRecords, whichStatement, matchFormula, threeCompare, oneAdjustment, drawnOrBrought, truePartners].map((t) => twoMarks(t as Template));
