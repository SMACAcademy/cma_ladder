/**
 * A75 Division II of Schedule III, for companies on Ind AS: the topic pack. The statements and their order, financial items, debt under
 * Ind AS, profit and other comprehensive income, the two groups of its items, changes in equity, and Division I against Division II.
 */
import { formatRupees } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A75';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const n = (x: number) => (x < 0 ? `(${formatRupees(-x).replace('₹ ', '')})` : x === 0 ? '–' : formatRupees(x).replace('₹ ', ''));

const concepts: Concept[] = [
  { id: 'c1', title: 'The statements of Division II', oneLiner: 'Assets first, then equity, then liabilities, and a Statement of Changes in Equity.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Financial or not', oneLiner: 'Cash under a contract makes an item financial. Goods, services and taxes do not.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Borrowings under Ind AS', oneLiner: 'What must be repaid is debt, whatever its name. The right on the last day decides its class.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Profit and total comprehensive income', oneLiner: 'Profit for the period, then other comprehensive income after tax, then the total.', links: ['c5', 'c3'] },
  { id: 'c5', title: 'Reclassified later, or never', oneLiner: 'Bonds, hedges and foreign operations come back to profit. Land, gratuity and chosen shares do not.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Statement of Changes in Equity', oneLiner: 'Part A for share capital, and part B with a column for every reserve.', links: ['c5', 'c1'] },
  { id: 'c7', title: 'Division I and Division II compared', oneLiner: 'Two forms, because the standards behind them differ.', links: ['c1', 'c3'] },
];

// ---------------------------------------------------------------- the worked example, in lakhs of rupees

export const TILE = {
  profit: 240, dividend: 60, transfer: 20, premium: 45, face: 30, capital0: 300,
  gratuity: -8, gratuityTax: 2, land: 40, landTax: -10, bonds: 12, bondsTax: -3,
  open: { premium: 80, general: 110, retained: 210, land: 50, bonds: 6 },
};
const X = TILE;
export const oci = { never: X.gratuity + X.gratuityTax + X.land + X.landTax, later: X.bonds + X.bondsTax };
export const tci = X.profit + oci.never + oci.later;
type Row = [string, number, number, number, number, number];
export const changes: Row[] = [
  ['Balance on 1 April 2026', X.open.premium, X.open.general, X.open.retained, X.open.land, X.open.bonds],
  ['Profit for the year', 0, 0, X.profit, 0, 0],
  ['Other comprehensive income, after tax', 0, 0, X.gratuity + X.gratuityTax, X.land + X.landTax, X.bonds + X.bondsTax],
  ['Premium on shares issued', X.premium, 0, 0, 0, 0],
  ['Dividend', 0, 0, -X.dividend, 0, 0],
  ['Transfer to General Reserve', 0, X.transfer, -X.transfer, 0, 0],
];
export const closing = [1, 2, 3, 4, 5].map((c) => changes.reduce((s, row) => s + (row[c] as number), 0));
const across = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: `In the example, suppose that the bonds are sold next year for exactly their present value. What happens to the balance of ₹ ${closing[4]} lakh in the bonds column?`,
    hints: ['Bonds and shares are treated differently here.'],
    working: 'The gain that has gathered in the column is taken out of equity and included in profit or loss of the year of sale.',
    explanation: 'For debt instruments measured at fair value through other comprehensive income, the gain is reclassified to profit or loss on sale.',
    choices: [
      ['It moves to retained earnings, without touching profit or loss', 'Used the rule for shares.', 'That is possible for shares for which the company chose other comprehensive income. Bonds are debt instruments.', 'key'],
      ['It stays in the column for ever', 'Kept a balance for an asset that has gone.', 'Once the bonds are sold, the gain is realised and leaves the column.'],
      'It is moved to profit or loss of the year of sale',
      ['It is added to equity share capital', 'Mixed up gains with money from owners.', 'Only an issue of shares adds to equity share capital.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: `In the example, suppose that no transfer to General Reserve had been made. What would other equity on 31 March 2027 be?`,
    hints: ['Which columns would change, and by how much together?'],
    working: `Retained earnings would be 20 higher and General Reserve 20 lower. The total stays at ${across(closing)}.`,
    explanation: 'A transfer between two reserves moves a sum from one column to another. The total is not affected.',
    choices: [
      [`₹ ${across(closing) + X.transfer} lakh`, 'Looked at retained earnings alone.', 'General Reserve would be lower by the same sum.', 'key'],
      [`₹ ${across(closing) - X.transfer} lakh`, 'Looked at General Reserve alone.', 'Retained earnings would be higher by the same sum.'],
      [`₹ ${across(closing) - 2 * X.transfer} lakh`, 'Deducted the transfer from both columns.', 'It leaves one column and enters the other.'],
      `₹ ${across(closing)} lakh, as before`,
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A second form for companies on Ind AS**',
      'A company that applies Ind AS uses **Division II** of Schedule III. Its set has a Balance Sheet, a Statement of Profit and Loss, a **Statement of Changes in Equity**, a Statement of Cash Flows and notes.',
      '',
      '**The Balance Sheet begins with assets:**',
      '- **Non-current assets:** property, plant and equipment; capital work-in-progress; **investment property**; **goodwill**; other intangible assets; intangible assets under development; biological assets other than bearer plants; **financial assets**; deferred tax assets; other non-current assets',
      '- **Current assets:** inventories; **financial assets** (investments, trade receivables, cash and cash equivalents, other bank balances, loans, others); **current tax assets**; other current assets',
      '- **Equity:** equity share capital; other equity',
      '- **Non-current liabilities:** **financial liabilities** (borrowings, **lease liabilities**, trade payables, others); provisions; deferred tax liabilities; other non-current liabilities',
      '- **Current liabilities:** **financial liabilities** in the same order; other current liabilities; provisions; current tax liabilities',
      '',
      '**Is an item financial?** Ask whether a contract gives a right or a duty to pay **cash**. Trade receivables, a refundable deposit and interest accrued pass the test. Prepaid insurance, an advance for goods and GST do not: they end in services, goods or a tax set-off.',
      '',
      '**Debt goes by its substance.** Preference shares that the company must redeem are a borrowing, and their dividend is a finance cost. Convertible debentures are split into a liability and an equity component.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The same matter in the two Divisions',
      head: ['Matter', 'Division I, with AS', 'Division II, with Ind AS'],
      rows: [
        ['Order', 'Equity and liabilities first', 'Assets first'],
        ['Changes in reserves', 'Note on Reserves and Surplus', 'Statement of Changes in Equity'],
        ['Extraordinary items', 'A line of their own', 'Not allowed'],
        ['Other comprehensive income', 'None', 'After the profit for the period'],
        ['Material error of an earlier year', 'In this year’s profit, shown separately', 'Earlier figures are restated'],
        ['Redeemable preference shares', 'Share capital', 'Borrowing, if they must be redeemed'],
        ['Refundable security deposit given', 'Other non-current assets', 'Other financial assets'],
        ['Interest accrued on borrowings', 'Other current liabilities', 'Other financial liabilities'],
        ['Current maturities of long-term borrowings', 'Short-term borrowings', 'Current borrowings'],
        ['Item of income or expense disclosed above', '1% of revenue or ₹ 1,00,000, whichever is higher', '1% of revenue or ₹ 10,00,000, whichever is higher'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: from profit to other equity',
    md: [
      `Sarita Tiles Ltd follows Ind AS. In 2026-27, in lakhs of rupees, its profit after tax is ${X.profit}. The other items, with tax at 25%, are:`,
      `- Loss of ${-X.gratuity} on remeasuring its gratuity obligation: ${-X.gratuity} − ${X.gratuityTax} = ${-(X.gratuity + X.gratuityTax)} after tax`,
      `- Rise of ${X.land} on revaluing land: ${X.land} − ${-X.landTax} = ${X.land + X.landTax} after tax`,
      `- Gain of ${X.bonds} on bonds measured at fair value through other comprehensive income: ${X.bonds} − ${-X.bondsTax} = ${X.bonds + X.bondsTax} after tax`,
      '',
      `**Other comprehensive income.** Never reclassified: ${X.land + X.landTax} − ${-(X.gratuity + X.gratuityTax)} = ${oci.never}. To be reclassified: ${oci.later}. **Total comprehensive income:** ${X.profit} + ${oci.never} + ${oci.later} = ${tci}.`,
      '',
      `In the year the company issued shares with a face value of ${X.face} at a premium of ${X.premium}, paid a dividend of ${X.dividend} and moved ${X.transfer} to General Reserve. Equity share capital goes from ${X.capital0} to ${X.capital0 + X.face} in part A of the statement. Part B follows.`,
    ].join('\n'),
    table: {
      caption: 'Statement of Changes in Equity, part B: other equity (₹ in lakhs)',
      head: ['Particulars', 'Securities Premium', 'General Reserve', 'Retained earnings', 'Revaluation surplus', 'Bonds, through OCI', 'Total'],
      rows: [
        ...changes.map((row) => [row[0], ...row.slice(1).map((x) => n(x as number)), n(across(row.slice(1) as number[]))]),
        ['**Balance on 31 March 2027**', ...closing.map((x) => `**${n(x)}**`), `**${n(across(closing))}**`],
      ],
    },
  },
  {
    type: 'why',
    md: 'Why have other comprehensive income at all? A rise in the value of land, or a change in the forecast for gratuity, says little about how well the year’s business was run. Mixed into profit it would hide the real trend. Left out of the statements it would be hidden altogether. A place of its own, just below profit, avoids both.',
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'The Statement of Profit and Loss in Division II, from top to bottom',
    steps: [
      { title: 'Profit before tax', md: 'Income less expenses by nature, and then exceptional items. There is no line for extraordinary items.' },
      { title: 'Continuing operations', md: 'Deduct current and deferred tax.' },
      { title: 'Discontinued operations', md: 'Add the result of a part that was sold or closed, after its own tax. This gives the **profit for the period**.' },
      { title: 'Items never reclassified', md: 'Revaluation surplus, remeasurement of defined benefit plans, and shares for which the company made the choice, less tax on them.' },
      { title: 'Items to be reclassified', md: 'Bonds held for interest and for sale, translation of a foreign operation, and the effective part of a cash flow hedge, less tax on them.' },
      { title: 'Total comprehensive income', md: 'Profit for the period plus both groups.' },
      { title: 'Earnings per share', md: 'Basic and diluted: for continuing operations, for discontinued operations, and for both. They are based on profit alone.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Is a loan current? Look at the last day of the year**',
      'Under Ind AS 1 a loan is non-current only if the company has, **on the reporting date**, the right to put off payment for at least twelve months.',
      '- A material condition was broken before the year-end, and the lender agreed only afterwards not to ask for the money: **current**. This has been the rule for years that begin on or after 1 April 2026.',
      '- The lender gave a period of grace of twelve months or more **by** the year-end: non-current.',
      '- An existing facility lets the company roll the loan over for twelve months or more: non-current.',
      '- A new loan was agreed after the year-end to replace the old one: the old loan is current.',
      '- A condition has to be met only after the year-end: it does not change the class, but the notes explain the risk.',
      '',
      'Under Division I with AS, an agreement by the lender before the accounts are approved still keeps the loan non-current.',
      '',
      '**A change ahead.** For years that begin on or after 1 April 2027, Ind AS 118 replaces Ind AS 1 and changes the layout of the statement of profit and loss. This topic follows the rules for 2026-27.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Order of the Balance Sheet in Division II', 'Non-current assets, current assets, equity, non-current liabilities, current liabilities.', 'Property, plant and equipment is the first line.', 'Starting with share capital, as in Division I.'),
  card('c1', 'Lines that Division I does not have', 'Investment property, goodwill, biological assets, financial assets and liabilities, lease liabilities, current tax.', 'A building let out: investment property.', 'Putting a let-out building under property, plant and equipment.'),
  card('c1', 'Equity in Division II', 'Equity share capital + other equity. Accumulated losses are deducted.', 'Share capital 45, reserves 8.2, losses 4: 45 + 8.2 − 4 = 49.2 lakh.', 'Adding preference shares that must be redeemed.'),
  card('c2', 'Test for a financial asset', 'Cash, a share in another company, or a contractual right to receive cash or another financial asset.', 'Refundable deposit: yes. Prepaid rent: no.', 'Calling every current asset but stock financial.'),
  card('c2', 'Not financial liabilities', 'Advances for goods, statutory dues, provisions and deferred tax.', 'GST payable: other current liabilities.', 'Listing GST with other financial liabilities.'),
  card('c3', 'Redeemable preference shares under Ind AS', 'A borrowing, if the company has to redeem them. The dividend is a finance cost.', '10% on ₹ 50 lakh: profit falls by ₹ 5 lakh.', 'Deducting the dividend from retained earnings.'),
  card('c3', 'Convertible debentures under Ind AS', 'Liability: payments discounted at the rate for similar debt without conversion. Equity: the rest of the issue price.', 'Issue 40.00, liability 35.21: equity 4.79 lakh.', 'Showing all of it as a borrowing.'),
  card('c3', 'Loan condition broken before the year-end', 'Current under Ind AS 1, unless the lender gave at least twelve months’ grace by the year-end.', 'Agreement in April: too late for 31 March.', 'Using the AS rule, which accepts an agreement before approval.'),
  card('c4', 'Total comprehensive income', 'Profit for the period + other comprehensive income after tax.', '240 + 24 + 9 = 273 lakh.', 'Deducting the dividend.'),
  card('c4', 'Earnings per share in Division II', 'For continuing, discontinued, and both operations, each basic and diluted. Based on profit.', '₹ 38 lakh ÷ 2 lakh shares = ₹ 19.', 'Using total comprehensive income.'),
  card('c5', 'Never reclassified to profit or loss', 'Revaluation surplus, remeasurement of defined benefit plans, and shares for which the company chose other comprehensive income.', 'Such shares sold at a gain: nothing in profit or loss.', 'Moving the gain on these shares to profit.'),
  card('c5', 'Reclassified to profit or loss later', 'Bonds at fair value through OCI, translation of a foreign operation, effective part of a cash flow hedge.', 'Bonds sold: the gain leaves OCI and enters profit.', 'Leaving the gain on sold bonds in equity.'),
  card('c6', 'Two parts of the Statement of Changes in Equity', 'Part A: equity share capital. Part B: other equity, with a column for each reserve.', 'Issue at ₹ 25: ₹ 10 in part A, ₹ 15 in part B.', 'Putting the premium in part A.'),
  card('c6', 'Error of an earlier year under Ind AS 8', 'If it is material, restate the earlier figures. The statement shows the restated opening balance.', '32.00 − 1.35 = 30.65 lakh on 1 April.', 'Charging it to this year’s profit, as under AS 5.'),
  card('c7', 'Extraordinary items', 'A line in Division I. Not allowed under Ind AS 1.', 'Rare flood under Ind AS: an expense, perhaps exceptional.', 'Carrying the line into Division II.'),
  card('c7', 'Limit for showing an item separately', 'Division I: 1% of revenue or ₹ 1,00,000. Division II: 1% of revenue or ₹ 10,00,000. The higher applies.', 'Revenue ₹ 9 crore, Division II: ₹ 10,00,000.', 'Using the sum of Division I.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company that follows Ind AS owns three buildings: a factory, a block of flats let to outsiders, and a warehouse still under construction for its own use. On how many lines of its Balance Sheet do they appear?',
    hints: ['Think of the use of each building, and of its stage.'],
    working: 'Factory: property, plant and equipment. Flats: investment property. Warehouse: capital work-in-progress. Three lines.',
    explanation: 'Division II separates property in use, property under construction and property held for rent.',
    choices: [
      ['One: property, plant and equipment', 'Went by the kind of asset and not by its use.', 'Use and stage decide the line.'],
      ['Two: property, plant and equipment, and capital work-in-progress', 'Overlooked investment property.', 'Property let out has a line of its own in Division II.', 'key'],
      'Three: one for each building',
      ['Two: property, plant and equipment, and investment property', 'Took the unfinished warehouse as in use.', 'It is capital work-in-progress until it is ready.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A company bought shares for ₹ 6 lakh and bonds for ₹ 6 lakh, and measures both at fair value through other comprehensive income. Two years later it sells each for ₹ 7 lakh. What does profit or loss of that year show from the two sales, apart from interest and dividends? Ignore tax and expected credit losses.',
    hints: ['For which of the two is the gain reclassified?'],
    working: 'Bonds: the gain of ₹ 1 lakh is reclassified to profit or loss. Shares: nothing.',
    explanation: 'The choice for shares is final. The company may only move the gain within equity.',
    choices: [
      ['₹ 2 lakh', 'Reclassified both gains.', 'The gain on shares under this choice never enters profit or loss.', 'key'],
      ['Nothing', 'Kept both gains out of profit.', 'For bonds the gain is reclassified on sale.'],
      '₹ 1 lakh, from the bonds',
      ['₹ 1 lakh, from the shares', 'Turned the two round.', 'It is the debt instrument whose gain is reclassified.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'On 31 March a company owes: ₹ 4 lakh to a machine maker, payable in May; ₹ 2 lakh of income tax deducted from salaries; and ₹ 3 lakh to a customer who paid in advance for goods. What are its other current financial liabilities under Division II?',
    hints: ['Which of the three will be settled in cash under a contract?'],
    working: 'Only the ₹ 4 lakh owed to the machine maker. It is not a trade payable, as the machine is a capital asset.',
    explanation: 'Tax deducted arises from a law, and the advance will be settled in goods. Both are other current liabilities.',
    choices: [
      ['₹ 9 lakh', 'Took every sum owed as financial.', 'Tax and advances for goods are not financial liabilities.'],
      '₹ 4 lakh',
      ['₹ 6 lakh', 'Included the tax deducted.', 'It will be paid in cash, but it arises from a law and not from a contract.', 'key'],
      ['₹ 7 lakh', 'Included the customer’s advance.', 'It will be settled by delivering goods.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Under AS a company reports a profit after tax of ₹ 50 lakh. The same year it had: a loss of ₹ 4 lakh on remeasuring gratuity, charged to profit under AS 15; and a dividend of ₹ 3 lakh on preference shares that must be redeemed, deducted from Surplus. What would its profit for the year be under Ind AS? Ignore tax on these items and all other differences.',
    hints: ['One of the items leaves profit, and the other enters it.'],
    working: '50 + 4 − 3 = ₹ 51 lakh.',
    explanation: 'Under Ind AS the remeasurement moves to other comprehensive income, and the dividend on shares that are a liability becomes a finance cost.',
    choices: [
      ['₹ 54 lakh', 'Left the dividend as a distribution.', 'The shares are a liability under Ind AS, so their dividend is a finance cost.', 'key'],
      ['₹ 47 lakh', 'Left the gratuity loss in profit.', 'Under Ind AS 19 the remeasurement goes to other comprehensive income.'],
      '₹ 51 lakh',
      ['₹ 43 lakh', 'Deducted both items.', 'The gratuity loss has been deducted already, and under Ind AS it is added back.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A company broke a material condition of a five-year loan in December 2026. The lender could then ask for the money at once. On 20 March 2027 the lender agreed in writing not to do so before 31 December 2027. How does Ind AS 1 classify the loan on 31 March 2027?',
    hints: ['How long is the period of grace, counted from 31 March 2027?'],
    working: 'The agreement was made by the year-end, but it lasts nine months. A period of grace of at least twelve months after the reporting date is needed. The loan is current.',
    explanation: 'Two things are needed: the grace is given by the reporting date, and it lasts for at least twelve months after it.',
    choices: [
      ['Non-current, as the lender agreed before the year-end', 'Checked the date of the agreement and not its length.', 'Nine months of grace do not give a right to put off payment for twelve months.', 'key'],
      ['Non-current, as the loan was given for five years', 'Went by the original term.', 'The breach made it payable on demand.'],
      ['Contingent, as the lender may or may not ask', 'Took a debt for a contingency.', 'The loan is owed. Only its class is in question.'],
      'Current, as the grace ends within twelve months',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the form for companies on Ind AS'),
  cardsLevel(T, 2, 'Cards: lines, tests and groups'),
  questionLevel(T, 3, 'recognition', 'Know the form', 10, 0.8, { templateIds: ['A75.true-the-statements-of-division-ii', 'A75.match-line-and-item', 'A75.financial-or-not', 'A75.tf-division-ii'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A75.total-equity', 'A75.profit-with-a-discontinued-operation', 'A75.total-comprehensive-income', 'A75.financial-or-not'] }),
  questionLevel(T, 5, 'guided', 'Lists and columns, step by step', 8, 0.7, { templateIds: ['A75.total-of-financial-assets', 'A75.non-current-borrowings-and-leases', 'A75.closing-retained-earnings', 'A75.closing-other-equity'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Profit, or other comprehensive income?', 10, 0.7, { templateIds: ['A75.where-a-gain-or-loss-is-shown', 'A75.items-never-reclassified', 'A75.statements-on-profit-and-loss', 'A75.earnings-per-share-of-continuing-operations'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Equity, debt and the two Divisions', 10, 0.7, { templateIds: ['A75.statements-on-changes-in-equity', 'A75.closing-other-equity', 'A75.equity-component-of-convertible-debentures', 'A75.true-the-two-divisions-compared'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Other comprehensive income', definition: 'Income and expense that Ind AS keep out of profit or loss. Short form: OCI.' },
  { term: 'Total comprehensive income', definition: 'Profit or loss for the period plus other comprehensive income.' },
  { term: 'Reclassification', definition: 'Moving to profit or loss a gain or loss that was in other comprehensive income before.' },
  { term: 'Other equity', definition: 'All equity but equity share capital: reserves, retained earnings and similar balances.' },
  { term: 'Retained earnings', definition: 'Profits kept in the business, after dividends and transfers to reserves.' },
  { term: 'Financial asset', definition: 'Cash, a share in another company, or a contractual right to receive cash or another financial asset.' },
  { term: 'Financial liability', definition: 'A contractual duty to deliver cash or another financial asset.' },
  { term: 'Investment property', definition: 'Land or a building held to earn rent, for a rise in value, or both.' },
  { term: 'Lease liability', definition: 'The present value of the lease payments that a lessee has still to make.' },
  { term: 'Compound financial instrument', definition: 'One that has both a liability and an equity component, such as certain convertible debentures.' },
  { term: 'Remeasurement', definition: 'A change in a gratuity or pension obligation that comes from revised forecasts and from actual results that differ from them.' },
  { term: 'Discontinued operation', definition: 'A major part of the business that has been disposed of or is held for sale.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M2',
    unitTitle: 'Statement of profit and loss and balance sheet (Schedule III)',
    title: 'Division II of Schedule III, for companies on Ind AS',
    summary:
      'The form for companies that apply Ind AS: assets first, financial items on lines of their own, borrowings by substance, profit and other comprehensive income with its two groups, the Statement of Changes in Equity, and where the form differs from Division I.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
