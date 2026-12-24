/** A34 word templates: what enters the provision account, rules for both discount provisions, late news about customers, entries, and presentation. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A29.shared';

// ---------------------------------------------------------------- c1

const inTheAccount = classifyTemplate({
  id: 'A34.what-enters-the-provision-account',
  conceptId: 'c1',
  difficulty: 'easy',
  ask: 'How does this enter the Provision for Doubtful Debts Account?',
  hints: ['A provision against debtors has a credit balance. What uses it up, and what fills it?'],
  conventions: ['The firm charges bad debts to the provision. Recoveries of old debts have an account of their own.'],
  cats: {
    debit: { label: 'As a debit during the year or on 31 March', means: 'Debits use the provision up or reduce it.' },
    credit: { label: 'As a credit during the year or on 31 March', means: 'Credits fill the provision.' },
    fixes: { label: 'It decides the balance carried down', means: 'The balance carried down follows the debtors that remain, and the doubts about them.' },
    none: { label: 'It does not enter the account', means: 'The account has room only for doubtful debts and their cover.' },
  },
  items: [
    item('The total of the Bad Debts Account at the year end', 'debit', 'none', 'The provision was made to meet these losses.'),
    item('A balance written off after the trial balance was drawn up', 'debit', 'fixes', 'It is a bad debt of the year like the others, and reaches the provision through the Bad Debts Account.'),
    item('An excess of the provision that goes back to profit', 'debit', 'credit', 'The provision is reduced, and the Profit and Loss Account is credited.'),
    item('The balance brought forward from last year', 'credit', 'fixes', 'The account begins with the cover that was built up before.'),
    item('The charge to the Profit and Loss Account', 'credit', 'debit', 'Profit refills the provision to the level that is needed.'),
    item('The rate of 5% on the debtors that remain', 'fixes', 'credit', 'It gives the amount that has to be there on 31 March.'),
    item('A new doubt on 31 March about one large customer', 'fixes', 'debit', 'The debt is not lost yet. The provision needed becomes larger.'),
    item('Cash received from customers for this year’s sales', 'none', 'credit', 'It is entered in the cash book and in the customers’ accounts.'),
    item('Cash discount allowed to customers who paid early', 'none', 'debit', 'It is the price of early payment and not a debt that failed.'),
    item('A payment for a debt written off two years ago', 'none', 'credit', 'This firm credits it to a Bad Debts Recovered Account.'),
  ],
});

// ---------------------------------------------------------------- c2

const PROVISIONS: Fact[] = [
  fact('A provision for discount on debtors is worked out after the provision for doubtful debts has been deducted.', 'A provision for discount on debtors is worked out before the provision for doubtful debts has been deducted.', 'A customer who does not pay takes no discount.'),
  fact('Further bad debts are taken out of debtors before the rate of the provision is applied.', 'Further bad debts are taken out of debtors after the rate of the provision has been applied.', 'A lost debt needs no provision.'),
  fact('A provision for doubtful debts leaves the accounts of the customers as they are.', 'A provision for doubtful debts is credited to the accounts of the customers.', 'The firm still claims the full amount from each of them.'),
  fact('A provision for doubtful debts is also needed in a year with a loss.', 'A provision for doubtful debts is needed only in a year with a profit.', 'It depends on the debtors and not on the result of the year.'),
  fact('A new rate of provision, chosen after new experience, is a change of estimate.', 'A new rate of provision, chosen after new experience, is a change of accounting policy.', 'The firm judges the same kind of debts with better knowledge, so earlier years stay as they are.'),
  fact('Bad debts that stand in the trial balance have already been taken out of debtors.', 'Bad debts that stand in the trial balance have still to be taken out of debtors.', 'The customers were credited when the debts were written off.'),
  fact('A provision for discount on debtors is meant for discounts that customers will take after the year end.', 'A provision for discount on debtors is meant for discounts that customers took during the year.', 'The sale belongs to this year, and so does the cost of collecting its price early.'),
  fact('A provision made for one named customer is taken out before a general rate is applied.', 'A provision made for one named customer is left in the total to which a general rate is applied.', 'The same doubt would otherwise be provided for twice.'),
];

const provisions = factTemplate({ id: 'A34.true-provisions-on-debtors', conceptId: 'c2', difficulty: 'easy', about: 'provisions on debtors', facts: PROVISIONS, hints: ['Which debts are still open, and how much of them will come in?'] });

// ---------------------------------------------------------------- c4

const CREDITORS: Fact[] = [
  fact('The Provision for Discount on Creditors Account has a debit balance.', 'The Provision for Discount on Creditors Account has a credit balance.', 'The account reduces a liability, so its balance stands on the other side.'),
  fact('A first provision for discount on creditors raises the profit of the year.', 'A first provision for discount on creditors lowers the profit of the year.', 'The Profit and Loss Account is credited with a discount that is expected.'),
  fact('A provision for discount on creditors takes in an income before it is earned.', 'A provision for discount on creditors takes in only income that has been earned.', 'The discount is earned when the firm pays in time. For this reason many firms make no such provision.'),
  fact('An advance paid to a supplier is shown among the assets.', 'An advance paid to a supplier is deducted from the amounts owed to other suppliers.', 'One supplier’s goods or money cannot settle a debt to another.'),
  fact('No discount is expected on a purchase whose last day for discount has passed.', 'A discount is still expected on a purchase whose last day for discount has passed.', 'The firm has lost its right to pay less.'),
  fact('A provision for discount on creditors is deducted from creditors in the Balance Sheet.', 'A provision for discount on creditors is added to debtors in the Balance Sheet.', 'It shows that the debts can be settled for less than their full amount.'),
  fact('If the provision for discount on creditors is too large at the year end, the excess is debited to the Profit and Loss Account.', 'If the provision for discount on creditors is too large at the year end, the excess is credited to the Profit and Loss Account.', 'Too much income was taken in last year, and it is given back.'),
  fact('Discount received may be credited to the Provision for Discount on Creditors Account.', 'Discount received has to be debited to the Provision for Discount on Creditors Account.', 'The provision was made in expectation of these discounts, so they use it up.'),
];

const creditors = tfTemplate({ id: 'A34.tf-discount-on-creditors', conceptId: 'c4', difficulty: 'easy', facts: CREDITORS, hints: ['Everything stands on the side opposite to that of the provisions on debtors.'] });

const ENTRIES: [string, string][] = [
  ['Provision for discount on creditors is raised', 'Provision for Discount on Creditors Dr. To Profit and Loss'],
  ['Provision for discount on creditors is reduced', 'Profit and Loss Dr. To Provision for Discount on Creditors'],
  ['Discount received is set against the provision', 'Discount Received Dr. To Provision for Discount on Creditors'],
  ['Provision for discount on debtors is raised', 'Profit and Loss Dr. To Provision for Discount on Debtors'],
  ['Discount allowed is set against the provision', 'Provision for Discount on Debtors Dr. To Discount Allowed'],
  ['Bad debts are set against the provision', 'Provision for Doubtful Debts Dr. To Bad Debts'],
  ['Provision for doubtful debts is too large', 'Provision for Doubtful Debts Dr. To Profit and Loss'],
  ['A debt written off last year is received', 'Bank Dr. To Bad Debts Recovered'],
  ['A balance owed is set off against a balance due from the same person', 'Creditors Dr. To Debtors'],
];

const entries = matchTemplate({ id: 'A34.match-entries-for-the-provisions', conceptId: 'c4', difficulty: 'medium', intro: 'Match each event with its journal entry.', heads: ['Event', 'Entry'], hints: ['Provisions on debtors have credit balances. The provision on creditors has a debit balance.'], pairs: ENTRIES });

// ---------------------------------------------------------------- c3

const SCENES: Scene[] = [
  {
    stem: 'A customer of a company was in serious trouble in March and is declared insolvent on 20 April. The accounts for the year to 31 March are approved in June. What is done?',
    correct: 'The loss is provided for in the accounts of 31 March',
    wrong: [
      err('The loss is entered in April only', 'Looked at the date of the news only.', 'The trouble was there on 31 March. The news of April confirms it.', true),
      err('The loss is mentioned in a note only', 'Treated the news like an event of the new year.', 'A note is enough only if the cause arose after 31 March.'),
      err('The customer’s sales are cancelled', 'Mixed a lost debt with a lost sale.', 'The goods were sold. Only the payment fails.'),
    ],
    why: 'Under AS 4, later news about a state of affairs that existed on the balance sheet date is used for the estimate.',
  },
  {
    stem: 'A customer of a company was sound on 31 March. On 12 April a flood destroys the uninsured goods of the customer, who can pay nothing. The accounts to 31 March are approved in June. What is done?',
    correct: 'The provision stays as it is, and a large loss is reported to the owners',
    wrong: [
      err('The debt is written off in the accounts of 31 March', 'Took back a loss of the new year.', 'On 31 March there was no reason for doubt.', true),
      err('The debt is taken out of the sales of March', 'Cancelled a sale that took place.', 'The goods were sold and delivered.'),
      err('The rate of the provision is raised for all customers', 'Spread one event over all debtors.', 'The flood says nothing about the others.'),
    ],
    why: 'The cause arose after the balance sheet date. The loss belongs to the new year.',
  },
  {
    stem: 'A balance of ₹ 9,000 was written off last year. The customer now promises in a letter to pay it in two years. What is entered today?',
    correct: 'Nothing, until the money is received',
    wrong: [
      err('Customer Dr. ₹ 9,000, To Bad Debts Recovered ₹ 9,000', 'Took a promise for an income.', 'The payment is still quite uncertain.', true),
      err('Bank Dr. ₹ 9,000, To Bad Debts Recovered ₹ 9,000', 'Entered money that has not come.', 'The bank balance is the same as before.'),
      err('Customer Dr. ₹ 9,000, To Capital ₹ 9,000', 'Took the promise straight to capital.', 'The payment is uncertain, and a recovery would go through profit.'),
    ],
    why: 'An uncertain gain is not entered before it is realised.',
  },
  {
    stem: 'A clerk writes off the balance of Harini in May. In June of the same year it turns out that Harini had paid in April and that the receipt was credited to another customer. What is right?',
    correct: 'Debit the other customer and credit Bad Debts',
    wrong: [
      err('Debit Bank and credit Bad Debts Recovered', 'Entered the receipt a second time.', 'The money was entered in April, with a wrong name.', true),
      err('Debit Bad Debts and credit the other customer', 'Turned the entry round.', 'The other customer got a credit that was not due, and there was no bad debt.'),
      err('Debit Harini and credit Bad Debts', 'Brought back a debt that has been paid.', 'Harini owes nothing. The other customer owes the amount.'),
    ],
    why: 'Harini’s account is closed as it should be. The bad debt never happened, and the other customer still owes the amount.',
  },
  {
    stem: 'Rohit, whose balance was written off last year, buys on credit again and now sends a cheque “for the old debt”. Where is it credited?',
    correct: 'To Bad Debts Recovered',
    wrong: [
      err('To the present account of Rohit', 'Used the money for the new purchases.', 'Rohit names the old debt, so the new balance stays open.', true),
      err('To Sales', 'Took the receipt for a sale.', 'The old sale was recorded long ago.'),
      err('To the Bad Debts Account of last year', 'Went back to a closed account.', 'The account was closed to profit last year.'),
    ],
    why: 'The old debt is no longer in the books, so the receipt is an income of this year.',
  },
  {
    stem: 'A customer cannot pay ₹ 15,000 in money. The firm takes over a table and shelves worth ₹ 6,000 for its own office, and gives up the rest. What is debited?',
    correct: 'Furniture ₹ 6,000 and Bad Debts ₹ 9,000',
    wrong: [
      err('Purchases ₹ 6,000 and Bad Debts ₹ 9,000', 'Took the furniture for goods.', 'It is kept for use in the office and not for resale.', true),
      err('Bad Debts ₹ 15,000', 'Left out what was received.', 'A part of the debt was settled in kind.'),
      err('Furniture ₹ 15,000', 'Hid the loss in the furniture.', 'It is worth ₹ 6,000.'),
    ],
    why: 'The debt is settled in part with an asset. Only the rest is lost.',
  },
  {
    stem: 'After a hard year the owner wants a provision of 20%, although 5% is a fair estimate. The owner says: “Next year will look better then.” What is the problem?',
    correct: 'Profit would be moved from this year to the next',
    wrong: [
      err('The customers would have to pay more', 'Thought that a provision changes the claims.', 'The accounts of the customers stay as they are.', true),
      err('The debtors would be shown too high', 'Confused the direction.', 'A provision that is too large shows them too low.'),
      err('Nothing, since a provision can never be too large', 'Took prudence for a reason to hide profit.', 'A provision is an honest estimate and not a secret reserve.'),
    ],
    why: 'The excess is released next year and makes that year look better than it was.',
  },
  {
    stem: 'A firm raises its provision from 3% to 6%, since customers have paid badly this year. The accountant asks whether the accounts of last year have to be changed. What is right?',
    correct: 'No, the whole difference is charged this year',
    wrong: [
      err('Yes, as the old rate was an error', 'Took an estimate for an error.', 'The old rate was a fair estimate with the knowledge of that time.', true),
      err('No, and the difference is charged to capital', 'Kept the loss out of profit.', 'The larger provision is a charge on the profit of this year.'),
      err('Yes, as the accounting policy has changed', 'Took a new estimate for a new policy.', 'The method is the same. Only the judgement has changed.'),
    ],
    why: 'A new rate is a change of estimate, and works from now on.',
  },
];

const news = sceneTemplate({ id: 'A34.news-about-a-customer', conceptId: 'c3', difficulty: 'medium', scenes: SCENES, hints: ['Ask when the cause arose, and what is still in the books.'] });

// ---------------------------------------------------------------- c6

const EFFECTS: Fact[] = [
  fact('Money received for a debt written off last year leaves the present debtors unchanged.', 'Money received for a debt written off last year reduces the present debtors.', 'That debt left the books when it was written off.'),
  fact('A provision that is no longer needed goes back to the Profit and Loss Account.', 'A provision that is no longer needed goes back to the accounts of the customers.', 'It came from profit, and the customers were never credited.'),
  fact('Over the whole life of a firm, a higher rate of provision leaves the total charge for bad debts the same.', 'Over the whole life of a firm, a higher rate of provision makes the total charge for bad debts larger.', 'In the end only the debts that really failed are charged. The rate moves the charge from one year to another.'),
  fact('A provision of last year that proves too small is made good from the profit of this year.', 'A provision of last year that proves too small is made good from the opening capital.', 'It was an estimate, and an estimate that turns out differently is not an error.'),
  fact('Writing off a debt closes the customer’s account, and a provision does not.', 'Making a provision closes the customer’s account, and writing off does not.', 'The provision only shows a doubt. The claim stays in the books in full.'),
  fact('Writing off a debt against an equal provision made for it leaves the net debtors as they were.', 'Writing off a debt against an equal provision made for it lowers the net debtors once more.', 'Debtors and provision fall by the same amount.'),
  fact('A debt set off against a balance owed to the same person is not at risk.', 'A debt set off against a balance owed to the same person needs a provision in full.', 'It is settled without any payment.'),
  fact('If bad debts are charged to the provision, profit bears them through the transfer that refills it.', 'If bad debts are charged to the provision, profit never bears them.', 'The transfer is larger by every debt that has used up the provision.'),
];

const effects = statementsTemplate({ id: 'A34.statements-on-profit-and-balance-sheet', conceptId: 'c6', difficulty: 'complex', about: 'debtors, provisions and profit', facts: EFFECTS, hints: ['Think of the entry behind each statement, and of the year it touches.'] });

export const wordTemplates: Template[] = [inTheAccount, provisions, creditors, entries, news, effects].map((t) => twoMarks(t as Template));
