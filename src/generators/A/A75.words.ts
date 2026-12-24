/** A75 word templates: the statements of Division II, financial items, debt under Ind AS, the two groups of other comprehensive income, equity, and Division I against Division II. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A73.shared';

// ---------------------------------------------------------------- c1: the statements

const FORM: Fact[] = [
  fact('In Division II the Balance Sheet begins with assets.', 'In Division II the Balance Sheet begins with share capital, as in Division I.', 'Assets come first, and equity and liabilities follow.'),
  fact('Division II has a Statement of Changes in Equity.', 'Division II shows changes in reserves only in a note, as Division I does.', 'It is a statement of its own, with one part for share capital and one for other equity.'),
  fact('Investment property has a line of its own in Division II.', 'Investment property is shown under inventories in Division II.', 'Land or buildings held for rent or for a rise in value are shown apart from property that the company uses.'),
  fact('Goodwill is shown separately from other intangible assets in Division II.', 'Goodwill is included in investments in Division II.', 'Goodwill is tested for impairment and not amortised under Ind AS, so it is kept apart.'),
  fact('Current tax assets and current tax liabilities have lines of their own in Division II.', 'Tax payable is a part of trade payables in Division II.', 'Income tax is not a financial item, and it is shown apart from other sums.'),
  fact('Equity consists of equity share capital and other equity.', 'Equity consists of equity share capital, other equity and debentures.', 'All reserves are in other equity. Debentures are a financial liability.'),
  fact('Bank balances that are not cash equivalents have a line of their own.', 'A bank deposit of ten months is shown with cash and cash equivalents.', 'Cash equivalents have a short maturity, as a rule three months or less from the date they are acquired.'),
  fact('Trade receivables are one of the lines under financial assets.', 'Trade receivables are shown with inventories, as operating assets.', 'They are a contractual right to receive cash.'),
  fact('Deferred tax assets are shown under non-current assets.', 'Deferred tax assets that will be used next year are shown under current assets.', 'Ind AS 1 does not allow deferred tax to be shown as current.'),
];
const form = twoMarks(factTemplate({ id: 'A75.true-the-statements-of-division-ii', conceptId: 'c1', difficulty: 'easy', about: 'the financial statements under Division II of Schedule III', facts: FORM, hints: ['Think of the lines that you know from Division I, and of those that are new.'] }));

const headMatch = twoMarks(
  matchTemplate({
    id: 'A75.match-line-and-item',
    conceptId: 'c1',
    difficulty: 'easy',
    intro: 'Match each line of the Balance Sheet under Division II with an item that it holds.',
    heads: ['Line', 'Item'],
    pairs: [
      ['Investment property', 'Building let out to tenants'],
      ['Biological assets other than bearer plants', 'Dairy cattle'],
      ['Property, plant and equipment', 'Tea bushes, which are bearer plants'],
      ['Other intangible assets', 'Licence bought for ten years'],
      ['Other financial assets', 'Refundable security deposit'],
      ['Other current assets', 'Insurance paid in advance'],
      ['Other financial liabilities', 'Interest accrued on borrowings'],
      ['Other current liabilities', 'Advance received for goods'],
      ['Other equity', 'Retained earnings'],
      ['Borrowings', 'Preference shares that must be redeemed'],
    ],
    hints: ['Begin with the lines that Division I does not have.'],
  }),
);

// ---------------------------------------------------------------- c2: financial or not

type Four = 'fa' | 'oa' | 'fl' | 'ol';
const FOUR = {
  fa: { label: 'Financial asset', means: 'A financial asset is cash, a share in another company, or a contractual right to receive cash.' },
  oa: { label: 'Asset, but not financial', means: 'An asset that brings goods, services or a tax set-off, and not cash under a contract, is not financial.' },
  fl: { label: 'Financial liability', means: 'A financial liability is a contractual duty to pay cash or another financial asset.' },
  ol: { label: 'Liability, but not financial', means: 'A liability to be settled in goods or services, or one that arises from a law, is not financial.' },
} as const;
const FOUR_ITEMS: Item<Four>[] = [
  item('Bills receivable from customers', 'fa', 'oa', 'They are a contractual right to receive cash.'),
  item('Deposit with a landlord, to be refunded in cash when the lease ends', 'fa', 'oa', 'A contract gives a right to receive cash.'),
  item('Shares of a listed company', 'fa', 'oa', 'An equity instrument of another company is a financial asset.'),
  item('Rent paid in advance for the next quarter', 'oa', 'fa', 'It will bring the use of a building, and not cash.'),
  item('Advance to a supplier for steel', 'oa', 'fa', 'It will be settled in steel.'),
  item('GST input credit', 'oa', 'fa', 'It arises from a law and reduces a tax to be paid.'),
  item('Debentures issued by the company', 'fl', 'ol', 'The company has a contractual duty to pay interest and principal.'),
  item('Lease liability for an office', 'fl', 'ol', 'The lease contract requires payments in cash.'),
  item('Dividend declared by the company and not yet claimed', 'fl', 'ol', 'Once declared, it has to be paid in cash.'),
  item('Money received from customers for goods to be delivered next month', 'ol', 'fl', 'It will be settled in goods and not in cash.'),
  item('Tax deducted from salaries, to be paid to the government', 'ol', 'fl', 'It arises from a law and not from a contract.'),
  item('Provision for free repairs under a warranty on goods sold', 'ol', 'fl', 'The duty is met by repairing the goods.'),
];
const fourWay = twoMarks(classifyTemplate({ id: 'A75.financial-or-not', conceptId: 'c2', difficulty: 'easy', cats: FOUR, items: FOUR_ITEMS, ask: 'How is this classified under Ind AS?', hints: ['Is it owned or owed? Then ask: will it be settled in cash under a contract?'] }));

// ---------------------------------------------------------------- c3: debt under Ind AS

const DEBT: Scene[] = [
  {
    stem: 'In February 2027 a company broke a material condition of a long-term loan, so that the bank could ask for the money at once. In April 2027, before the accounts were approved, the bank agreed not to do so. How is the loan classified on 31 March 2027 under Ind AS 1?',
    correct: 'Current, as the company had no right to put off payment on 31 March',
    wrong: [
      err('Non-current, as the bank agreed before the accounts were approved', 'Used the rule that applied to earlier years.', 'For years that begin on or after 1 April 2026, an agreement after the reporting date no longer keeps the loan non-current.', true),
      err('Non-current, as the loan has a term of more than one year', 'Went by the original term.', 'The breach made the loan payable on demand.'),
      err('Current as to one half, as the matter was open on 31 March', 'Split the loan by a guess.', 'All of it was payable on demand.'),
    ],
    why: 'The right to put off payment for twelve months must exist at the end of the reporting period.',
  },
  {
    stem: 'A company broke a condition of a long-term loan in January 2027. In March 2027 the bank gave it time until June 2028 to put the matter right, and may not ask for the money before then. How is the loan classified on 31 March 2027 under Ind AS 1?',
    correct: 'Non-current, as the period of grace was given by the year-end and is longer than a year',
    wrong: [
      err('Current, as every breach makes a loan current', 'Overlooked the period of grace.', 'A grace period of twelve months or more, agreed by the reporting date, gives the right to put off payment.', true),
      err('Current, as the breach has not yet been put right', 'Looked at the breach and not at the right.', 'The bank cannot demand the money within twelve months.'),
      err('Non-current, but only if the bank confirms this before approval', 'Asked for a second agreement.', 'The agreement of March 2027 is enough.'),
    ],
    why: 'What counts is whether the lender could demand payment within twelve months after 31 March 2027. It could not.',
  },
  {
    stem: 'A loan is due in September 2027. Under the existing facility the company has the right to extend it to 2030, and no condition stands in the way. How is the loan classified on 31 March 2027 under Ind AS 1?',
    correct: 'Non-current, as the company has the right to roll it over',
    wrong: [
      err('Current, as it falls due within twelve months', 'Went by the date of payment alone.', 'The company can put off payment beyond twelve months under the facility that it already has.', true),
      err('Current, unless the board says that it will use the right', 'Made the class depend on a plan.', 'What counts is the right, and not whether the company expects to use it.'),
      err('Current, as the loan has not yet been extended', 'Waited for the right to be used.', 'It is enough that the right exists on the reporting date.'),
    ],
    why: 'A right to roll over a loan for at least twelve months under an existing facility makes it non-current.',
  },
  {
    stem: 'A company’s loan is due in July 2027. In April 2027, before the accounts were approved, it signed an agreement with a new bank to replace the loan by one of five years. How is the old loan classified on 31 March 2027?',
    correct: 'Current, with the new agreement disclosed in the notes',
    wrong: [
      err('Non-current, as it was refinanced before the accounts were approved', 'Used an event of April to classify a loan of March.', 'The right to put off payment did not exist on 31 March. Refinancing afterwards is a non-adjusting event.', true),
      err('Non-current, as the money will not in fact leave the company', 'Looked at the effect on cash.', 'The old loan has to be repaid in July, with whatever money.'),
      err('Neither, as the old loan is no longer a liability', 'Took the loan out of the books too early.', 'It was still owed on 31 March 2027.'),
    ],
    why: 'Refinancing agreed after the reporting date does not change the class of the loan on that date.',
  },
  {
    stem: 'A company has issued preference shares that it must redeem in cash after six years, with a dividend that it has to pay every year. How are they shown under Ind AS?',
    correct: 'As a borrowing, with the dividend as a finance cost',
    wrong: [
      err('As share capital, with the dividend deducted from reserves', 'Went by the legal name.', 'This is the treatment in Division I. Ind AS look at the duty to pay, which makes these shares a liability.', true),
      err('As other equity, with the dividend as a finance cost', 'Mixed the two treatments.', 'If the shares were equity, the dividend would be a distribution.'),
      err('As a borrowing, with the dividend deducted from retained earnings', 'Changed the shares and not the dividend.', 'The cost of a liability is a finance cost.'),
    ],
    why: 'The company cannot avoid paying cash, so the shares meet the definition of a financial liability.',
  },
  {
    stem: 'A company rents an office for five years. It measures the lease under Ind AS 116. What appears in its Balance Sheet under Division II?',
    correct: 'A right-of-use asset, and lease liabilities split into current and non-current',
    wrong: [
      err('Nothing, as the rent is an expense of each month', 'Treated the lease as an operating lease under AS 19.', 'Under Ind AS 116 a lessee records most leases, and only short leases and those of low value may be left out.', true),
      err('Only the lease liabilities, among trade payables', 'Left out the asset, and chose the wrong line.', 'The right to use the office is an asset. Lease liabilities have a line of their own among financial liabilities.'),
      err('The office as investment property, and a borrowing', 'Took the office as a property held for rent.', 'The company uses the office itself. Lease liabilities are shown apart from borrowings.'),
    ],
    why: 'Since April 2021, Division II has a separate line for lease liabilities, both non-current and current.',
  },
  {
    stem: 'A company issued debentures of ₹ 1 crore that the holders may convert into a fixed number of its shares, or keep until repayment. How does Ind AS treat the ₹ 1 crore?',
    correct: 'It is split into a liability and an equity component',
    wrong: [
      err('All of it is a borrowing until the debentures are converted', 'Used the treatment under AS.', 'The right to convert into a fixed number of shares has a value of its own, which is equity.', true),
      err('All of it is equity, as conversion is likely', 'Judged by what the holders may do.', 'The company has a duty to pay interest and principal as long as they do not convert.'),
      err('It is split equally between borrowings and share capital', 'Split it by a fixed ratio.', 'The liability is measured first, by discounting the payments, and the rest is equity.'),
    ],
    why: 'Such debentures are a compound instrument. The equity component has a column of its own in the Statement of Changes in Equity.',
  },
  {
    stem: 'A company’s loan agreement requires a certain current ratio on 30 September 2027. On 31 March 2027 the ratio is below that figure. The loan is due in 2031, and no condition has been broken so far. How is the loan classified on 31 March 2027 under Ind AS 1?',
    correct: 'Non-current, with the condition explained in the notes',
    wrong: [
      err('Current, as the ratio is too low already', 'Tested the condition before its date.', 'A condition that has to be met only after the reporting date does not affect the class on that date.', true),
      err('Current, as the ratio may still be too low in September', 'Classified by a forecast.', 'The class depends on the right that exists on 31 March 2027.'),
      err('Non-current, and nothing need be said about it', 'Left readers without a warning.', 'Where a condition within the next twelve months could make the loan repayable, the notes give information on it.'),
    ],
    why: 'On 31 March 2027 the company has the right to put off payment, as it has kept every condition that was due by then.',
  },
];
const debt = twoMarks(sceneTemplate({ id: 'A75.debt-under-ind-as', conceptId: 'c3', difficulty: 'complex', scenes: DEBT, hints: ['Ask what right the company had on the last day of the year. Later events and plans do not count.'] }));

// ---------------------------------------------------------------- c4 and c5: profit or loss, and the two groups

type Place = 'pl' | 'never' | 'later' | 'owners';
const PLACES = {
  pl: { label: 'Profit or loss', means: 'All income and expenses go to profit or loss unless an Ind AS says otherwise.' },
  never: { label: 'Other comprehensive income, never reclassified', means: 'This group holds gains and losses that stay in equity for good.' },
  later: { label: 'Other comprehensive income, to be reclassified', means: 'This group holds gains and losses that pass to profit or loss at a later date.' },
  owners: { label: 'Statement of Changes in Equity only', means: 'Dealings with owners as owners are neither income nor expense.' },
} as const;
const PLACE_ITEMS: Item<Place>[] = [
  item('Gain on shares held for trading', 'pl', 'never', 'The choice of other comprehensive income is not open for shares held for trading.'),
  item('Profit on the sale of an old machine', 'pl', 'later', 'It is a gain realised in the year.'),
  item('Expected credit loss on trade receivables', 'pl', 'later', 'Impairment of financial assets is an expense of the year.'),
  item('Rise in the value of land that the company uses, under the revaluation model', 'never', 'later', 'It goes to revaluation surplus, unless it makes good an earlier loss charged to profit or loss.'),
  item('Loss on remeasuring a gratuity plan', 'never', 'pl', 'Remeasurements of defined benefit plans are not moved to profit or loss later.'),
  item('Fall in the value of long-held shares, for which the company chose other comprehensive income', 'never', 'later', 'The choice is final, and on sale nothing goes to profit or loss.'),
  item('Gain on bonds that a company holds both for interest and for sale', 'later', 'never', 'For debt instruments of this kind the gain is reclassified when they are sold.'),
  item('Exchange difference on translating a foreign branch that has its own currency', 'later', 'pl', 'It is reclassified when the operation is disposed of.'),
  item('Effective part of the loss on a hedge of future sales', 'later', 'pl', 'It waits in equity until the hedged sales affect profit or loss.'),
  item('Dividend paid to equity shareholders', 'owners', 'pl', 'It is a distribution to the owners.'),
  item('Premium received on a fresh issue of shares', 'owners', 'never', 'It is money brought in by the owners.'),
  item('Buy-back of equity shares', 'owners', 'pl', 'Money goes back to the owners. No gain or loss is recorded on it.'),
];
const place = twoMarks(classifyTemplate({ id: 'A75.where-a-gain-or-loss-is-shown', conceptId: 'c5', difficulty: 'medium', cats: PLACES, items: PLACE_ITEMS, ask: 'Where does a company that follows Ind AS show this?', hints: ['Does it come from dealing with owners? If not, does an Ind AS send it to other comprehensive income?'] }));

const PROFIT: Fact[] = [
  fact('Total comprehensive income is profit or loss for the period plus other comprehensive income.', 'Total comprehensive income is revenue from operations plus other income.', 'The form adds the two on one line, after the profit for the period.'),
  fact('The Statement of Profit and Loss of Division II has no line for extraordinary items.', 'The Statement of Profit and Loss of Division II shows extraordinary items after exceptional items.', 'Ind AS 1 does not allow any item to be presented as extraordinary.'),
  fact('The result of a discontinued operation is shown separately, with its tax.', 'The result of a discontinued operation is left out of the profit for the period.', 'It has lines of its own, and is then added to the profit of continuing operations.'),
  fact('Earnings per share are given for continuing operations, for discontinued operations, and for both.', 'Earnings per share are given once, on total comprehensive income.', 'Each pair has a basic and a diluted figure. All are based on profit and not on comprehensive income.'),
  fact('Income tax on items of other comprehensive income is shown with those items.', 'Income tax on items of other comprehensive income is included in the tax expense of the period.', 'The form has a line for tax under each of the two groups.'),
  fact('Dividend on redeemable preference shares that are a liability is a finance cost.', 'Dividend on redeemable preference shares that are a liability is deducted from retained earnings.', 'The cost of a liability is charged in arriving at profit.'),
  fact('Other income is shown on a line apart from other comprehensive income.', 'Other income is another name for other comprehensive income.', 'Interest, dividends and similar gains are other income, and they are a part of profit.'),
  fact('Exceptional items are shown before profit before tax.', 'Exceptional items are shown in other comprehensive income.', 'They are a part of profit, shown apart because of their size or nature.'),
];
const profitFacts = twoMarks(statementsTemplate({ id: 'A75.statements-on-profit-and-loss', conceptId: 'c4', difficulty: 'medium', about: 'the Statement of Profit and Loss under Division II', facts: PROFIT, hints: ['Follow the form downwards: profit from continuing operations, discontinued operations, other comprehensive income, total.'] }));

// ---------------------------------------------------------------- c6: changes in equity

const EQUITY: Fact[] = [
  fact('Part A of the Statement of Changes in Equity shows equity share capital.', 'Part A of the Statement of Changes in Equity shows retained earnings.', 'Part B deals with other equity, with a column for each reserve.'),
  fact('Both parts have a line for the effect of errors of earlier periods, and then a restated opening balance.', 'Errors of earlier periods are corrected in the closing balance of the statement.', 'Under Ind AS 8 a material error is corrected by restating the earlier figures.'),
  fact('Share application money pending allotment has a column in part B.', 'Share application money pending allotment is shown as a current liability until allotment, even if no refund is due.', 'In Division II it is a part of other equity to the extent that it is not refundable.'),
  fact('The equity component of compound financial instruments has a column in part B.', 'The equity component of convertible debentures is included in equity share capital.', 'It is equity, but no shares have been issued for it.'),
  fact('A transfer to General Reserve moves a sum from one column of part B to another.', 'A transfer to General Reserve reduces the total of other equity.', 'The total does not change, as both columns are in other equity.'),
  fact('A negative balance of retained earnings is shown as a negative figure in other equity.', 'A negative balance of retained earnings is shown among other non-current assets.', 'An accumulated loss is not an asset. Even the total of other equity may be negative.'),
  fact('Dividends are shown as a deduction in part B.', 'Dividends are shown in part A, beside the shares on which they were paid.', 'They are paid out of retained earnings.'),
  fact('Total comprehensive income of the year is spread over the columns of part B to which its items belong.', 'Total comprehensive income of the year is added to equity share capital.', 'Profit goes to retained earnings, a rise on revaluation to revaluation surplus, and so on.'),
];
const equity = twoMarks(statementsTemplate({ id: 'A75.statements-on-changes-in-equity', conceptId: 'c6', difficulty: 'medium', about: 'the Statement of Changes in Equity', facts: EQUITY, hints: ['Part A has one kind of balance. Part B has a column for each reserve.'] }));

// ---------------------------------------------------------------- c7: the two Divisions compared

const COMPARE: Fact[] = [
  fact('Division I begins with equity and liabilities, and Division II with assets.', 'Both Divisions begin with equity and liabilities.', 'The order of the two halves is the first thing in which the forms differ.'),
  fact('Division I has lines for extraordinary items, and Division II has none.', 'Both Divisions have a line for extraordinary items.', 'AS 5 defines extraordinary items. Ind AS 1 does not allow them.'),
  fact('Only Division II has other comprehensive income.', 'Both Divisions show other comprehensive income after the profit for the year.', 'AS have no such idea. Under AS a rise on revaluation goes directly to a reserve.'),
  fact('An item of income or expense is disclosed above 1% of revenue or ₹ 1,00,000 in Division I, and above 1% of revenue or ₹ 10,00,000 in Division II.', 'The limit for disclosing an item of income or expense is the same sum in both Divisions.', 'In both cases the higher of the two sums is the limit.'),
  fact('Redeemable preference shares are share capital in Division I, and mostly a liability in Division II.', 'Redeemable preference shares are share capital in both Divisions.', 'Ind AS 32 goes by the duty to pay cash, and not by the legal name.'),
  fact('A material error of an earlier year is included in this year’s profit under AS 5, and corrected in the earlier figures under Ind AS 8.', 'A material error of an earlier year is included in this year’s profit under both sets of standards.', 'That is why the Statement of Changes in Equity has a line for the restated balance.'),
  fact('A security deposit given is another non-current asset in Division I and a financial asset in Division II.', 'A security deposit given is a trade receivable in both Divisions.', 'Division II puts it under other financial assets if it is refundable in cash.'),
  fact('In both Divisions, current maturities of long-term borrowings are shown under short-term or current borrowings.', 'Current maturities of long-term borrowings are shown under other liabilities in Division II.', 'The changes of March 2021 brought both forms to the same place.'),
  fact('Both Divisions ask for ageing schedules of trade receivables and trade payables.', 'Only Division I asks for ageing schedules of trade receivables and trade payables.', 'The disclosures added in March 2021 apply in both.'),
];
const compare = twoMarks(factTemplate({ id: 'A75.true-the-two-divisions-compared', conceptId: 'c7', difficulty: 'medium', about: 'Division I and Division II of Schedule III', facts: COMPARE, hints: ['For each pair ask what the standards behind the form say.'] }));

const SWITCH: Scene[] = [
  {
    stem: 'A company moves from AS to Ind AS. It uses one building as a factory, and lets out another to earn rent. What changes in the place of the second building?',
    correct: 'It gets a line of its own, as investment property',
    wrong: [
      err('Nothing, as it stays among non-current investments', 'Kept it where Division I puts it.', 'Division II has a separate line for land and buildings held for rent or for a rise in value.', true),
      err('It moves to inventories', 'Took the building as goods for sale.', 'It is held for rent and not for sale in the ordinary course of business.'),
      err('It joins the factory under property, plant and equipment', 'Overlooked the use of the building.', 'Property held for rent is outside property, plant and equipment under Ind AS 40.'),
    ],
    why: 'Investment property is a line of the Balance Sheet in Division II, between capital work-in-progress and goodwill.',
  },
  {
    stem: 'A flood that is rare in the region destroyed stock worth ₹ 40 lakh. One company follows AS 5, and another follows Ind AS 1. How does each show the loss?',
    correct: 'As extraordinary under AS 5, and as an expense or exceptional item under Ind AS',
    wrong: [
      err('As extraordinary under both, after any exceptional items and before profit before tax', 'Carried the AS 5 line into Division II.', 'Ind AS 1 forbids extraordinary items, in the statement and in the notes.', true),
      err('As exceptional under AS 5, and in other comprehensive income under Ind AS', 'Sent the loss out of profit.', 'Loss of stock is an expense. No Ind AS puts it in other comprehensive income.'),
      err('Under both, straight against reserves', 'Kept the loss out of both statements.', 'All losses of this kind go through profit or loss.'),
    ],
    why: 'Division I still has the line for extraordinary items, because AS 5 recognises them. Division II has none.',
  },
  {
    stem: 'A company under AS finds that depreciation of last year was too low by a material sum. A company under Ind AS finds the same. How do they correct the error?',
    correct: 'Under AS in this year’s profit, shown separately; under Ind AS by restating last year',
    wrong: [
      err('Under both in this year’s profit, shown separately with its nature and amount', 'Applied AS 5 to both.', 'Ind AS 8 asks for the earlier figures to be corrected.', true),
      err('Under both by restating last year', 'Applied Ind AS 8 to both.', 'Under AS 5 a prior period item is included in the profit of the current year.'),
      err('Under AS by restating last year; under Ind AS in this year’s profit', 'Turned the two round.', 'Restating belongs to Ind AS 8.'),
    ],
    why: 'The restated balance has a line in the Statement of Changes in Equity, which Division I does not have.',
  },
  {
    stem: 'A company revalues its land for the first time, from ₹ 80 lakh to ₹ 95 lakh. Where does the rise of ₹ 15 lakh go?',
    correct: 'To a reserve directly under AS, and through other comprehensive income under Ind AS',
    wrong: [
      err('To other income under both', 'Took an unrealised rise as profit.', 'The land has not been sold, and neither set of standards puts a first rise into profit.', true),
      err('Through other comprehensive income under both', 'Looked for other comprehensive income in Division I.', 'AS have no other comprehensive income.'),
      err('To other income of the year under AS, and directly to retained earnings under Ind AS', 'Missed the reserve in both.', 'In both cases the rise is kept in a revaluation reserve or surplus.'),
    ],
    why: 'The balance ends in a revaluation reserve in both cases. Only the road to it differs.',
  },
  {
    stem: 'A company under Ind AS earns interest of ₹ 12 lakh from customers for late payment and ₹ 3 lakh from a bank. Its revenue from operations is ₹ 9 crore. From what amount does Division II ask it to disclose an item of income separately?',
    correct: 'Above ₹ 10,00,000, which is higher than 1% of its revenue',
    wrong: [
      err('Above ₹ 9,00,000, which is 1% of its revenue', 'Used the percentage alone.', 'The limit is the higher of 1% of revenue and ₹ 10,00,000.', true),
      err('Above ₹ 1,00,000', 'Used the sum of Division I.', 'In Division II the fixed sum is ₹ 10,00,000.'),
      err('Above ₹ 19,00,000, which is the sum of its two separate limits', 'Added the two limits.', 'The higher of the two applies.'),
    ],
    why: 'One per cent of ₹ 9 crore is ₹ 9 lakh, which is less than ₹ 10 lakh.',
  },
  {
    stem: 'A company under Ind AS has cash credit of ₹ 20 lakh and term loan instalments of ₹ 8 lakh due within a year. Under which line do the instalments appear?',
    correct: 'Current borrowings, as current maturities',
    wrong: [
      err('Other financial liabilities, as current maturities', 'Used the place that Division II gave them before April 2021.', 'The amendment of March 2021 moved them to borrowings.', true),
      err('Other current liabilities', 'Took a loan as a non-financial sum.', 'A loan is a financial liability, and it is a borrowing.'),
      err('Non-current borrowings, with a remark in the notes', 'Kept the loan in one piece.', 'What is due within twelve months is current.'),
    ],
    why: 'In both Divisions the current part of long-term borrowings is now disclosed under short-term or current borrowings.',
  },
  {
    stem: 'A company that follows AS has investments in shares held for many years. Their market value has risen from ₹ 30 lakh to ₹ 42 lakh. What does Ind AS 109 change, if the shares are not of a subsidiary, associate or joint venture?',
    correct: 'They are shown at ₹ 42 lakh, and the rise is a part of total comprehensive income',
    wrong: [
      err('Nothing, as long-term investments stay at cost', 'Applied AS 13.', 'Cost is the rule for long-term investments under AS 13. Ind AS 109 measures such shares at fair value.', true),
      err('They are shown at ₹ 42 lakh, and the rise is taken directly to Capital Reserve', 'Chose a reserve that has no part in this.', 'The rise passes through profit or loss, or through other comprehensive income if the company made that choice.'),
      err('They are shown at ₹ 30 lakh, and the rise is shown only in the Statement of Changes in Equity', 'Recorded the gain without changing the asset.', 'The asset itself is carried at fair value.'),
    ],
    why: 'Shares of other companies are measured at fair value under Ind AS 109. The place of the gain depends on a choice made at the start.',
  },
  {
    stem: 'A company under Ind AS prepares its statements for 2026-27. Which statement does it need that a company under AS does not?',
    correct: 'A Statement of Changes in Equity',
    wrong: [
      err('A Cash Flow Statement', 'Took a common statement for a special one.', 'Companies under AS prepare it too, unless the Act exempts them.', true),
      err('Notes to accounts', 'Overlooked that both need notes.', 'Notes are a part of both sets.'),
      err('A Trading Account', 'Added a statement that neither form has.', 'Neither Division shows gross profit.'),
    ],
    why: 'Under Division I the same movements are shown in the note on Reserves and Surplus.',
  },
];
const change = twoMarks(sceneTemplate({ id: 'A75.from-division-i-to-division-ii', conceptId: 'c7', difficulty: 'complex', scenes: SWITCH, hints: ['Name the standard behind each form: AS for Division I, and Ind AS for Division II.'] }));

const formTf = twoMarks(tfTemplate({ id: 'A75.tf-division-ii', conceptId: 'c1', difficulty: 'easy', facts: [...FORM, ...PROFIT.slice(0, 4)], hints: ['Recall the order of the lines in Division II.'] }));

export const wordTemplates: Template[] = [form, headMatch, fourWay, debt, place, profitFacts, equity, compare, change, formTf];
