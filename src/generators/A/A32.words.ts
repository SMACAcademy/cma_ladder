/** A32 word templates: the stage at which an error is found, suspense, later years, and the effect on profit and on the balance sheet. */
import type { Template } from '../api';
import { err } from '../C/costing.shared';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A29.shared';

// ---------------------------------------------------------------- c1: the stage

const HOW = {
  note: { label: 'A note in the one account, without a journal entry', means: 'This serves for an error in a single account that is found before the trial balance is drawn up.' },
  journal: { label: 'A journal entry between the accounts concerned', means: 'This serves for an error in two accounts, in the year in which it was made.' },
  suspense: { label: 'A journal entry with the Suspense Account', means: 'This serves for an error in a single account once the difference stands in suspense.' },
  adjust: { label: 'An entry with the Profit and Loss Adjustment Account', means: 'This serves for an income or expense of a year whose accounts are closed.' },
} as const;

const how = classifyTemplate({
  id: 'A32.how-it-is-put-right',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: HOW,
  ask: 'How is the error put right?',
  hints: ['Ask two things: how many accounts are wrong, and what has been prepared by now?'],
  items: [
    item('In August the clerk sees that the purchases book for July was added ₹ 900 too high. No trial balance has been drawn up yet.', 'note', 'suspense', 'Only Purchases is wrong, and there is no Suspense Account yet, so a credit of ₹ 900 with a note is enough.'),
    item('Before the trial balance, it is found that a payment to Leela was entered in the cash book but not posted to the account of Leela.', 'note', 'journal', 'Only the account of Leela lacks a posting. It is debited, with a note that points to the cash book.'),
    item('Before the trial balance, the total of the discount column for June is found to be missing in Discount Allowed.', 'note', 'suspense', 'One account lacks one posting. It is made now, with a note of the reason.'),
    item('Before the trial balance, a purchase of office chairs is found in the purchases book.', 'journal', 'note', 'Furniture and Purchases are both wrong, so an entry moves the amount from one to the other.'),
    item('The trial balance has agreed, and the final accounts are not ready yet. Then a credit sale to Rohit is found in the account of Mohit.', 'journal', 'suspense', 'Two personal accounts are wrong by the same amount: Rohit is debited and Mohit is credited.'),
    item('The difference in the trial balance stands in suspense. Repairs are found in the Machinery Account. The final accounts are not ready yet.', 'journal', 'suspense', 'Repairs and Machinery are both wrong by the same amount, so the difference in the trial balance had another cause.'),
    item('The difference in the trial balance stands in suspense. The total of the sales returns book is then found to be missing in the ledger. The final accounts are not ready yet.', 'suspense', 'note', 'Sales Returns alone lacks a debit. The other half of the entry takes a part of the difference out of suspense.'),
    item('The difference in the trial balance stands in suspense. Cash received from Usha is then found on the debit side of the account of Usha. The final accounts are not ready yet.', 'suspense', 'journal', 'The account of Usha alone is wrong, by twice the amount, as the cash book is right.'),
    item('The difference in the trial balance stands in suspense. Interest received from the bank is then found in the cash book, with no posting to Interest Received. The final accounts are not ready yet.', 'suspense', 'journal', 'Interest Received alone lacks a credit, as the cash book is right.'),
    item('The accounts for 2024-25 are closed. In June 2025 wages of that year are found in the Buildings Account.', 'adjust', 'journal', 'The Wages Account of 2024-25 is closed. Its place is taken by the Profit and Loss Adjustment Account, and Buildings is credited.'),
    item('The accounts for 2024-25 are closed. In May 2025 it is found that a credit sale of March 2025 was never entered.', 'adjust', 'journal', 'The Sales Account of 2024-25 is closed, so the customer is debited and the Profit and Loss Adjustment Account is credited.'),
    item('The accounts for 2024-25 are closed. In July 2025 it is found that rent for March 2025 was neither paid nor recorded.', 'adjust', 'suspense', 'The expense belongs to the closed year. The Profit and Loss Adjustment Account is debited and Outstanding Rent is credited.'),
  ],
});

const AGREEMENT: Fact[] = [
  fact('A trial balance that agrees may hide a purchase that was never entered.', 'A trial balance that agrees proves that every purchase was entered.', 'A transaction left out has neither a debit nor a credit in the books, so the two totals still agree.'),
  fact('An asset debited to an expense account leaves the trial balance in agreement.', 'An asset debited to an expense account makes the debit total too high.', 'There is one debit and one credit of the same amount. Only the account is wrong.'),
  fact('A sale entered in the sales book with a wrong amount leaves the two totals equal.', 'A sale entered in the sales book with a wrong amount makes the two totals differ.', 'Both the customer and Sales are posted from the same wrong figure.'),
  fact('A credit posted as a debit makes a difference of twice its amount.', 'A credit posted as a debit makes a difference equal to its amount.', 'One side has the amount too much and the other has it too little.'),
  fact('Two errors of the same amount on opposite sides can cancel each other.', 'Two errors in the same trial balance always show up in its totals.', 'If the debits are too high by ₹ 500 through one error and the credits through another, the totals agree.'),
  fact('A total wrongly carried forward in the sales book affects Sales alone.', 'A total wrongly carried forward in the sales book affects each customer.', 'Customers are posted one by one from the entries. Only the total goes to Sales.'),
  fact('An error found before the trial balance needs no Suspense Account.', 'An error found before the trial balance is first moved to suspense.', 'Suspense holds the difference of a trial balance, and none has been drawn up yet.'),
  fact('An invoice entered twice in the purchases book leaves the trial balance in agreement.', 'An invoice entered twice in the purchases book makes the debit total too high.', 'Purchases gets a second debit and the supplier a second credit, so both totals rise.'),
  fact('A balance left out of the trial balance makes the two totals differ.', 'A balance left out of the trial balance leaves the two totals equal.', 'Its amount is missing on one side only.'),
];

const agreement = factTemplate({
  id: 'A32.true-what-agreement-shows',
  conceptId: 'c1',
  difficulty: 'easy',
  about: 'errors and the trial balance',
  facts: AGREEMENT,
  hints: ['For each statement ask: are the debits and credits posted still equal?'],
});

// ---------------------------------------------------------------- c2

const BOTH: Fact[] = [
  fact('Rent posted to Repairs is an error in two accounts.', 'Rent posted to Repairs is an error in one account.', 'Rent has too little and Repairs has too much.'),
  fact('A sales book added short is an error in one account.', 'A sales book added short is an error in two accounts.', 'Sales receives the wrong total, while the customers are posted entry by entry.'),
  fact('A return from a customer entered in the purchases returns book is corrected without suspense.', 'A return from a customer entered in the purchases returns book is corrected through suspense.', 'The wrong entry had a debit and a credit of the same amount, and so has the correction.'),
  fact('A receipt posted to the debit of the customer is corrected with twice the amount.', 'A receipt posted to the debit of the customer is corrected with the amount itself.', 'The wrong debit is cancelled, and the credit that is missing is made.'),
  fact('A credit purchase entered as ₹ 640 in place of ₹ 460 is an error in two accounts.', 'A credit purchase entered as ₹ 640 in place of ₹ 460 is an error in one account.', 'The purchases book feeds both Purchases and the supplier with the wrong figure.'),
  fact('A bill accepted by a customer but entered as a bill payable is corrected with a credit to the customer of twice its amount.', 'A bill accepted by a customer but entered as a bill payable needs no correction in the account of the customer.', 'The bills payable book debits the person named, while a bill received should credit that person.'),
  fact('Sales Returns not posted from the returns book is an error in one account.', 'Sales Returns not posted from the returns book is an error in two accounts.', 'The customers were credited from the entries in the book. Only the total is missing.'),
  fact('An old machine entered in the sales book makes both Sales and Machinery wrong.', 'An old machine entered in the sales book makes only Machinery wrong.', 'Sales got a credit that belongs to Machinery and to the result of the sale.'),
];

const sides = tfTemplate({
  id: 'A32.tf-one-account-or-two',
  conceptId: 'c2',
  difficulty: 'easy',
  facts: BOTH,
  hints: ['Which accounts are posted from the book in which the mistake was made?'],
});

const matching = matchTemplate({
  id: 'A32.match-error-and-correction',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'The errors were found after the trial balance. Match each error with the entry that puts it right.',
  heads: ['Error', 'Entry'],
  hints: ['Start with the errors that touch one account only.'],
  pairs: [
    ['Purchases book added too high', 'Suspense Dr. To Purchases'],
    ['Sales book added too low', 'Suspense Dr. To Sales'],
    ['Sales returns book added too low', 'Sales Returns Dr. To Suspense'],
    ['Purchase of furniture entered in the purchases book', 'Furniture Dr. To Purchases'],
    ['Repairs of a van debited to Vans', 'Repairs Dr. To Vans'],
    ['Purchase from a supplier not entered at all', 'Purchases Dr. To the supplier'],
    ['Return to a supplier not entered at all', 'The supplier Dr. To Purchases Returns'],
    ['Private expense of the owner debited to General Expenses', 'Drawings Dr. To General Expenses'],
    ['Interest received credited to Commission Received', 'Commission Received Dr. To Interest Received'],
    ['Cash paid to a supplier not posted to the supplier', 'The supplier Dr. To Suspense'],
  ],
});

// ---------------------------------------------------------------- c3

const SUSPENSE: Fact[] = [
  fact('A Suspense Account opens on the side of the trial balance that is short.', 'A Suspense Account opens on the side of the trial balance that is higher.', 'The difference is put where the total is too small, so that the two sides agree for the time being.'),
  fact('An error in two accounts of the same amount does not pass through suspense.', 'Every error found after the trial balance passes through suspense.', 'Such an error did not cause any of the difference.'),
  fact('A balance that stays in suspense shows that errors in one account remain.', 'A balance that stays in suspense is written off when the known errors are corrected.', 'The account closes by itself only when every one-sided error has been found.'),
  fact('A debit balance in suspense is shown on the assets side of a balance sheet.', 'A debit balance in suspense is shown as a loss in the Profit and Loss Account.', 'It is an open question and not a loss. The search goes on in the next year.'),
  fact('A Suspense Account with a nil balance does not prove that the books are free of errors.', 'A Suspense Account with a nil balance proves that all errors have been found.', 'Errors in two accounts, and errors that cancel, never reached the account.'),
  fact('A missing debit found later is corrected with a credit to suspense.', 'A missing debit found later is corrected with a debit to suspense.', 'The account concerned takes the debit, so suspense takes the credit.'),
  fact('Suspense can be brought forward to the next year.', 'Suspense must be closed on the last day of the year.', 'Accounts are prepared on time even if the errors have not been found, so a balance may stand at the year end.'),
  fact('If the credits exceed the debits, suspense opens with a debit balance.', 'If the credits exceed the debits, suspense opens with a credit balance.', 'The debit side is short, and the balance fills the gap.'),
];

const suspense = factTemplate({
  id: 'A32.true-suspense',
  conceptId: 'c3',
  difficulty: 'easy',
  about: 'the Suspense Account',
  facts: SUSPENSE,
  hints: ['Suspense fills the gap in a trial balance until the cause is found.'],
});

// ---------------------------------------------------------------- c5

const LATER: Fact[] = [
  fact('A mistake in Wages of the closed year is corrected through Profit and Loss Adjustment.', 'A mistake in Wages of the closed year is corrected through the Wages Account of this year.', 'The Wages Account of this year holds only the wages of this year.'),
  fact('The balance of the Profit and Loss Adjustment Account of a sole trader goes to capital.', 'The balance of the Profit and Loss Adjustment Account of a sole trader goes to sales.', 'The profit of the closed year was added to capital, so its correction goes there too.'),
  fact('An error between two customers in the closed year is corrected without Profit and Loss Adjustment.', 'An error between two customers in the closed year is corrected through Profit and Loss Adjustment.', 'Personal accounts are carried forward, and no income or expense is involved.'),
  fact('Rent of the closed year debited to Wages of that year now needs no entry.', 'Rent of the closed year debited to Wages of that year now needs two entries.', 'Both accounts are closed, and the net profit of that year was right.'),
  fact('A one-sided error in Sales of the closed year is corrected between suspense and Profit and Loss Adjustment.', 'A one-sided error in Sales of the closed year is corrected between suspense and the customers.', 'The missing or excess credit belonged to an income of that year, and the other half has been in suspense.'),
  fact('Closing stock of the closed year taken too high lowers the profit of this year if it is not corrected.', 'Closing stock of the closed year taken too high raises the profit of this year if it is not corrected.', 'It is the opening stock of this year, and so a cost that is too high.'),
  fact('A credit balance in Profit and Loss Adjustment means that the profit of the closed year was too low.', 'A credit balance in Profit and Loss Adjustment means that the profit of the closed year was too high.', 'Credits stand for income that was missed or expenses that were overcharged.'),
  fact('Drawings recorded as an expense last year are corrected with a debit to capital or drawings.', 'Drawings recorded as an expense last year are corrected with a debit to suspense.', 'The owner took the benefit. The credit goes to Profit and Loss Adjustment, as the expense was too high.'),
];

const later = factTemplate({
  id: 'A32.true-found-next-year',
  conceptId: 'c5',
  difficulty: 'medium',
  about: 'errors of a year whose final accounts are closed',
  facts: LATER,
  hints: ['Which accounts of the closed year are still open?'],
});

const PRIOR: Fact[] = [
  fact('Under AS 5, a prior period item is included in the profit or loss of the year in which it is found.', 'Under AS 5, a prior period item is added to reserves without entering the statement of profit and loss.', 'AS 5 asks for all items of income and expense recognised in a period to enter its profit or loss, unless a standard says otherwise.'),
  fact('Under AS 5, the nature and amount of prior period items are disclosed separately.', 'Under AS 5, prior period items are merged with the ordinary items of the year.', 'Readers should be able to see how they affect the profit of the current year.'),
  fact('Under AS 5, an expense of an earlier year left out by mistake is a prior period item.', 'Under AS 5, an expense of an earlier year left out by mistake is an extraordinary item.', 'It arises from an error or omission in the accounts of an earlier period, not from an unusual event.'),
  fact('Under AS 5, a new estimate of the life of a machine is not a prior period item.', 'Under AS 5, a new estimate of the life of a machine is a prior period item.', 'An estimate is revised because of new information. The old accounts were not wrong.'),
  fact('Under Ind AS 8, a material error of an earlier year is corrected by restating the earlier figures.', 'Under Ind AS 8, a material error of an earlier year is charged to the profit of the current year.', 'Comparative figures are shown as if the error had not been made, where that is practicable.'),
  fact('A bad debt that turns out larger than was expected last year is not a prior period item under AS 5.', 'A bad debt that turns out larger than was expected last year is a prior period item under AS 5.', 'The provision was an estimate made with what was known then, so the difference is an item of the current year.'),
  fact('Wages of last year unpaid and unrecorded are a prior period item for a company that follows AS 5.', 'Wages of last year unpaid and unrecorded are a contingent liability for a company that follows AS 5.', 'The liability existed and was left out by mistake.'),
  fact('A sole trader may carry corrections of last year to capital through Profit and Loss Adjustment.', 'A sole trader may carry corrections of last year only to the sales of this year.', 'The owner’s capital received the wrong profit, so it takes the correction.'),
];

const prior = statementsTemplate({
  id: 'A32.statements-prior-period-items',
  conceptId: 'c5',
  difficulty: 'complex',
  about: 'errors of earlier years in the accounts of companies and sole traders',
  facts: PRIOR,
  hints: ['A mistake and a new estimate are two different things.'],
});

// ---------------------------------------------------------------- c4, c6

const EFFECTS: Fact[] = [
  fact('Goods taken home by the owner and not recorded make the profit too low, while the closing capital is right.', 'Goods taken home by the owner and not recorded make both the profit and the closing capital too low.', 'Purchases are too high, and drawings are missing by the same amount. The two cancel in the capital.'),
  fact('Outstanding rent left out makes the profit too high and the liabilities too low.', 'Outstanding rent left out makes both the profit and the liabilities too high.', 'An expense and a debt are both missing.'),
  fact('Depreciation left out makes the profit and the assets too high.', 'Depreciation left out makes the profit too high and the assets too low.', 'The expense is missing, and the machine still stands at its old amount.'),
  fact('Cash from a customer credited to Sales makes the profit and the debtors too high.', 'Cash from a customer credited to Sales makes the profit too high and the debtors too low.', 'Sales is credited in place of the customer, whose balance is not reduced.'),
  fact('A machine debited to Purchases makes the profit and the assets too low.', 'A machine debited to Purchases makes the profit too low and the assets too high.', 'The cost is charged to the year and is missing among the assets.'),
  fact('Stationery debited to Purchases changes gross profit, but not net profit.', 'Stationery debited to Purchases changes net profit, but not gross profit.', 'It moves an expense from the Profit and Loss Account to the Trading Account.'),
  fact('A payment to one supplier debited to another leaves the total of the creditors right.', 'A payment to one supplier debited to another makes the total of the creditors too low.', 'One supplier is shown too high and the other too low, by the same amount.'),
  fact('An unrecorded credit purchase of goods that were counted in closing stock makes the profit too high.', 'An unrecorded credit purchase of goods that were counted in closing stock leaves the profit right.', 'The stock includes the goods, but their cost is in neither Purchases nor creditors.'),
  fact('A cash sale of old furniture credited to Sales makes the furniture in the balance sheet too high.', 'A cash sale of old furniture credited to Sales makes the furniture in the balance sheet too low.', 'The Furniture Account was not credited, so it still includes what was sold.'),
];

const effects = statementsTemplate({
  id: 'A32.statements-profit-and-balance-sheet',
  conceptId: 'c6',
  difficulty: 'complex',
  about: 'errors that are not corrected',
  facts: EFFECTS,
  hints: ['Write what was posted and what should have been posted, and follow each account to the final accounts.'],
});

const SHEET: Scene[] = [
  {
    stem: 'Accrued commission of ₹ 4,000 was not recorded at the year end. What is wrong in the balance sheet?',
    correct: 'Assets and capital are too low by ₹ 4,000',
    wrong: [
      err('Assets are too low and liabilities too high by ₹ 4,000', 'Took income due for a debt.', 'The firm will receive this money; it does not owe it.', true),
      err('Capital alone is too low by ₹ 4,000', 'Forgot the asset.', 'What is due from others is an asset.'),
      err('Nothing, as no cash has been received yet', 'Went by the receipt of cash.', 'Income counts when it is earned.'),
    ],
    why: 'The income is missing in the profit, and so in capital. The amount due is missing among the assets.',
  },
  {
    stem: 'A cheque of ₹ 9,000 from a customer was entered as ₹ 6,000 in the cash book and posted from there. What is wrong in the balance sheet?',
    correct: 'Bank is too low and debtors too high by ₹ 3,000',
    wrong: [
      err('Bank and debtors are both too low by ₹ 3,000', 'Moved the customer the wrong way.', 'The customer was credited with too little, so the debt shown is too large.', true),
      err('Bank and capital are both too low by ₹ 3,000', 'Took a receipt from a customer for income.', 'The income was recorded when the goods were sold.'),
      err('Debtors are too high by ₹ 6,000, and bank is right', 'Took the posted amount for the error.', 'The cash book holds the wrong figure as well.'),
    ],
    why: 'Bank got ₹ 3,000 too little, and the customer was credited with ₹ 3,000 too little.',
  },
  {
    stem: 'Interest of ₹ 5,000 due on a loan was not recorded at the year end. What is wrong in the balance sheet?',
    correct: 'Liabilities are too low and capital too high by ₹ 5,000',
    wrong: [
      err('Liabilities and capital are both too low by ₹ 5,000', 'Moved the capital the wrong way.', 'An expense left out makes the profit, and so the capital, too high.', true),
      err('Assets and capital are both too high by ₹ 5,000', 'Took the interest for an amount paid.', 'Nothing was paid, so no asset is wrong.'),
      err('Liabilities alone are too low by ₹ 5,000', 'Forgot the effect on profit.', 'The interest is an expense of the year.'),
    ],
    why: 'The debt is missing among the liabilities and the expense is missing in the profit. The total is the same.',
  },
  {
    stem: 'The private rent of the owner, ₹ 8,000, was paid by the firm and debited to Rent. What is wrong in the balance sheet?',
    correct: 'Nothing in the totals: lower profit is offset by missing drawings',
    wrong: [
      err('Capital is too low by ₹ 8,000, as the profit is too low', 'Stopped at the profit.', 'Drawings are missing by the same amount, and they lower the capital too.', true),
      err('Bank is too high by ₹ 8,000, as the rent was private', 'Thought that the payment was not recorded.', 'The money left the bank, and the cash book shows it.'),
      err('Capital is too high by ₹ 8,000, as drawings are missing', 'Looked at the drawings only.', 'The profit is too low by the same amount.'),
    ],
    why: 'The profit is ₹ 8,000 too low and the drawings are ₹ 8,000 too low, so the capital at the end is right.',
  },
  {
    stem: 'Goods of ₹ 7,000 bought on credit on 30 March were neither entered in the books nor counted in stock. What is wrong in the balance sheet?',
    correct: 'Stock and creditors are both too low by ₹ 7,000',
    wrong: [
      err('Creditors are too low and capital too high by ₹ 7,000', 'Forgot that the goods are missing in stock too.', 'The missing purchase and the missing stock cancel in the profit.', true),
      err('Nothing, as the two omissions cancel each other', 'Went by the profit alone.', 'The profit is right, but an asset and a debt are missing.'),
      err('Stock is too low and capital too low by ₹ 7,000', 'Overlooked the debt to the supplier.', 'The purchase was not entered, so the supplier is missing as well.'),
    ],
    why: 'Purchases and closing stock are both too low, so the profit is right. The stock and the supplier are missing in the balance sheet.',
  },
  {
    stem: 'A loan of ₹ 20,000 given to a worker was debited to Wages. What is wrong in the balance sheet?',
    correct: 'Assets and capital are too low by ₹ 20,000',
    wrong: [
      err('Assets are too low and liabilities too low by ₹ 20,000', 'Took the loan for a debt of the firm.', 'The worker owes the money to the firm.', true),
      err('Assets are too high and capital too low by ₹ 20,000', 'Moved the assets the wrong way.', 'The amount due from the worker is missing.'),
      err('Nothing, as the payment is in the cash book', 'Went by the payment alone.', 'The other half of the entry is in the wrong account.'),
    ],
    why: 'The loan should stand among the assets. It was charged to profit, which reduced the capital.',
  },
  {
    stem: 'Advance rent of ₹ 6,000 received from a tenant for April was credited to Rent Received in March. What is wrong in the balance sheet on 31 March?',
    correct: 'Liabilities are too low and capital too high by ₹ 6,000',
    wrong: [
      err('Assets and capital are both too high by ₹ 6,000', 'Thought that the money had not been received.', 'The cash is there. What is missing is the duty to let the tenant stay in April.', true),
      err('Liabilities and capital are both too high by ₹ 6,000', 'Moved the liabilities the wrong way.', 'Rent received in advance is not shown at all.'),
      err('Nothing, as the rent has been received in cash', 'Went by the receipt of cash.', 'The rent belongs to April.'),
    ],
    why: 'Rent for April is no income of March. It should stand as income received in advance, a liability.',
  },
  {
    stem: 'A machine was sold for cash at its book value of ₹ 15,000. The cash book is right, but Sales was credited. What is wrong in the balance sheet?',
    correct: 'Machinery and capital are too high by ₹ 15,000',
    wrong: [
      err('Machinery is too low and capital too high by ₹ 15,000', 'Moved the machinery the wrong way.', 'The machine was not taken out of the books.', true),
      err('Cash and capital are too high by ₹ 15,000', 'Placed the error in the cash book.', 'The money was received and entered correctly.'),
      err('Machinery alone is too high by ₹ 15,000', 'Forgot the effect on profit.', 'Sales are too high, and so is the profit.'),
    ],
    why: 'Machinery still includes the machine that was sold, and the profit includes a sale of goods that never took place.',
  },
];

const sheet = sceneTemplate({
  id: 'A32.balance-sheet-items-that-are-wrong',
  conceptId: 'c6',
  difficulty: 'medium',
  scenes: SHEET,
  hints: ['Follow both halves of the entry to the balance sheet. Profit ends up in capital.'],
  conventions: ['The mistake has not been corrected. Capital is taken at the end of the year, with profit added and drawings deducted.'],
});

export const wordTemplates: Template[] = [how, agreement, sides, matching, suspense, later, prior, effects, sheet].map((t) => twoMarks(t as Template));
