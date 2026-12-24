/**
 * A76 Cash flows under AS 3 and Ind AS 7: what goes where. The topic pack: who prepares the statement and what counts as cash, the group for each
 * kind of business, interest, dividends and tax, deals with two parts, deals without cash, foreign currency, and the two standards side by side.
 */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A76';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Who prepares it, and what is cash', oneLiner: 'Four kinds of company are excused. Cash equivalents are short, sure and known in amount.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'The group follows the business', oneLiner: 'Land is stock for a builder and a long-term asset for a hospital.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Interest, dividends and tax', oneLiner: 'Show each on its own line. A financial enterprise differs in all but dividends paid.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Deals with two parts', oneLiner: 'Divide the payment, and send each part to its own group.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Deals without cash, and whole businesses', oneLiner: 'Without cash: outside the statement. A business bought for cash: one line under investing.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Foreign currency', oneLiner: 'A flow takes the rate of its own day. The effect of new rates has a line of its own.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'AS 3 beside Ind AS 7', oneLiner: 'Same places for most flows. Ind AS 7 has more notes, and no extraordinary items.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example, in lakhs of rupees

export const EX = { generated: 96, tax: 24, landTax: 3, land: 40, plant: 52, forDebentures: 20, received: 4, loan: 30, repaid: 18, interest: 12, dividend: 10, overdraft: [6, 9], bank0: 22, rates: 1 } as const;
const e = EX;
export const operating = e.generated - (e.tax - e.landTax);
export const investing = e.land - e.landTax - e.plant + e.received;
const finance = e.loan - e.repaid - e.interest - e.dividend;
const odRise = e.overdraft[1] - e.overdraft[0];
/** Overdraft as a borrowing (AS 3 here), and as a part of cash (Ind AS 7). */
export const as3 = { financing: finance + odRise, opening: e.bank0, net: operating + investing + finance + odRise, closing: e.bank0 + operating + investing + finance + odRise + e.rates };
export const ind7 = { financing: finance, opening: e.bank0 - e.overdraft[0], net: operating + investing + finance, closing: e.bank0 - e.overdraft[0] + operating + investing + finance + e.rates };
const m = (x: number) => (x < 0 ? `(${-x})` : String(x));

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: `In the example, suppose that the company were a finance company under AS 3 and that all interest came from its lending business. What would its net cash from operating activities be, in lakhs of rupees?`,
    hints: ['Two lines would move to the operating group, one of them a receipt.'],
    working: `${operating} + ${e.received} − ${e.interest} = ${operating + e.received - e.interest}.`,
    explanation: 'Interest received and interest paid become operating. The dividend paid stays under financing for every kind of enterprise.',
    choices: [
      [String(operating + e.received - e.interest - e.dividend), 'Moved the dividend paid as well.', 'Dividends paid are financing for a finance company too.', 'key'],
      String(operating + e.received - e.interest),
      [String(operating - e.interest), 'Forgot the interest received.', 'For a lender it is revenue.'],
      [String(operating + e.received), 'Forgot the interest paid.', 'For a lender it is a cost of its main business.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: `In the example the two statements end at ${as3.closing} and at ${ind7.closing}. What explains the difference?`,
    hints: ['Look at what each statement counts as cash.'],
    working: `The closing overdraft is ${e.overdraft[1]}: ${as3.closing} − ${e.overdraft[1]} = ${ind7.closing}.`,
    explanation: 'Under Ind AS 7 this overdraft is a part of cash and cash equivalents. In the first column it is a borrowing.',
    choices: [
      ['The dollars held in the bank', 'Chose a line that is the same in both columns.', 'The effect of the rates is 1 in both.'],
      [`The rise of ${odRise} in the overdraft`, 'Took the change of the year for the balance.', 'The rise explains the difference in the net flow. The closing balances differ by the whole overdraft.', 'key'],
      ['The building taken over for debentures', 'Chose a deal without cash.', 'It is outside both statements.'],
      `The closing overdraft of ${e.overdraft[1]}`,
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Who has to prepare the statement?**',
      'Under the Companies Act a cash flow statement is a part of the financial statements. Four kinds of company may leave it out:',
      '- a **one person company**',
      '- a **small company**',
      '- a **dormant company**',
      '- a **private company that is a recognised start-up**, if it is not behind with its yearly filings',
      '',
      'A company on the Accounting Standards follows **AS 3**. A company on Ind AS follows **Ind AS 7**. Both allow the direct and the indirect method. SEBI asks listed companies to use the indirect method in the annual report.',
      '',
      '**What counts as cash?** Cash in hand and deposits on demand, and **cash equivalents**. These must be short-term, be ready to turn into a known sum, and bear hardly any risk of a change in value. As a rule they fall due within three months **of the day on which they were bought**. Shares fail the test, as nobody knows their price tomorrow.',
      '',
      '**Three questions settle nearly every case:**',
      '- Did cash or a cash equivalent of this company move? If not, the deal stays outside.',
      '- What was it for: the main business, a long-term asset or investment, or those who finance the company?',
      '- Does the sum have two parts? Then divide it.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The same kind of flow in two businesses, under AS 3',
      head: ['Flow', 'Manufacturer', 'Financial enterprise'],
      rows: [
        ['Interest paid', 'Financing', 'Operating'],
        ['Interest and dividends received', 'Investing', 'Operating'],
        ['Dividend paid', 'Financing', 'Financing'],
        ['Loan given', 'Investing', 'Operating'],
        ['Shares bought for dealing', 'Operating, if dealing is a business of the company', 'Operating'],
        ['Shares bought to be kept', 'Investing', 'Investing'],
        ['Building for own use', 'Investing', 'Investing'],
        ['Tax on trading profit', 'Operating', 'Operating'],
        ['Tax linked to the sale of land', 'Investing', 'Investing'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: one cash book, two statements',
    md: [
      'Malhar Tools Ltd makes hand tools. These are its cash flows of 2026-27, in lakhs of rupees.',
      `- Cash generated from operations ${e.generated}. Tax paid ${e.tax}, of which ${e.landTax} is identified as tax on the gain from land sold.`,
      `- Land sold for ${e.land}. Plant bought for cash ${e.plant}. A building worth ${e.forDebentures} was taken over for debentures.`,
      `- Interest received ${e.received}. Interest paid ${e.interest}, including 2 added to the cost of the plant. Dividend paid ${e.dividend}.`,
      `- Term loan taken ${e.loan}, and another repaid ${e.repaid}.`,
      `- Bank balance on 1 April 2026: ${e.bank0}. The overdraft went from ${e.overdraft[0]} to ${e.overdraft[1]}. It is repayable on demand and is a regular part of managing cash.`,
      `- A new exchange rate raised the value of dollars in the bank by ${e.rates}.`,
      '',
      'The first column treats the overdraft as a borrowing, which is common under AS 3. The second follows Ind AS 7. **Nothing else differs in the figures.** The building stays outside both.',
    ].join('\n'),
    table: {
      caption: 'Cash flow statement of Malhar Tools Ltd, 2026-27 (₹ in lakhs)',
      head: ['Particulars', 'AS 3', 'Ind AS 7'],
      rows: [
        ['Cash generated from operations', '96', '96'],
        ['Tax paid, except on land', m(-(e.tax - e.landTax)), m(-(e.tax - e.landTax))],
        ['**Operating activities**', `**${operating}**`, `**${operating}**`],
        ['Land sold, 40, less tax on the gain, 3', '37', '37'],
        ['Plant bought', '(52)', '(52)'],
        ['Interest received', '4', '4'],
        ['**Investing activities**', `**${m(investing)}**`, `**${m(investing)}**`],
        ['Term loan taken', '30', '30'],
        ['Term loan repaid', '(18)', '(18)'],
        ['Rise in overdraft', String(odRise), '–'],
        ['Interest paid', '(12)', '(12)'],
        ['Dividend paid', '(10)', '(10)'],
        ['**Financing activities**', `**${m(as3.financing)}**`, `**${m(ind7.financing)}**`],
        ['**Net change**', `**${as3.net}**`, `**${ind7.net}**`],
        ['Opening cash and cash equivalents', String(as3.opening), String(ind7.opening)],
        ['Effect of exchange rates', '1', '1'],
        ['**Closing cash and cash equivalents**', `**${as3.closing}**`, `**${ind7.closing}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: 'Why does the place of a flow matter, if the total is the same? Because readers judge each group in its own way. Operating cash shows whether the business can live on its customers. Investing shows what is put aside for the future. Financing shows how far the company leans on lenders and owners. One loan hidden in operating cash can make a weak business look strong.',
  },
  {
    type: 'steps',
    title: 'Deals that need a second look',
    steps: [
      { title: 'Interest added to an asset', md: 'AS 3 asks for the **total** interest paid, whether charged to profit or capitalised under AS 16. For a manufacturer it is financing.' },
      { title: 'Insurance money', md: 'It follows what was lost: goods to operating, plant and buildings to investing. If AS 3 applies and the event is extraordinary, say so on a separate line.' },
      { title: 'Lease payments of a lessee under Ind AS', md: 'The principal part of the lease liability is financing, and so is the interest part for a manufacturer. Rent of short-term and low-value leases outside the liability is operating.' },
      { title: 'Price paid in several ways', md: 'Show only what was paid in cash. Shares, debentures and loans taken over are described in the notes.' },
      { title: 'A business bought or sold', md: 'One separate line under investing. Purchases and sales are not set off. In consolidated accounts under Ind AS 7 the payment is shown net of the cash that came with the subsidiary.' },
      { title: 'Net figures', md: 'Gross is the rule. Net is allowed for flows on behalf of customers, such as rent collected for owners, and for items with quick turnover, large sums and short maturities, such as loans of up to three months.' },
      { title: 'Foreign currency', md: 'Take the rate of the day of the flow, or an average that comes close. Remove unrealised differences from profit. Show the effect of new rates on cash held after the three groups.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Where the two standards differ, for 2026-27',
      head: ['Matter', 'AS 3', 'Ind AS 7'],
      rows: [
        ['Extraordinary items', 'Disclosed separately in each group', 'No such items under Ind AS'],
        ['Overdraft repayable on demand', 'No rule', 'Part of cash, if it is a regular part of managing cash'],
        ['Shares in a subsidiary bought or sold while control is kept', 'No rule', 'Financing'],
        ['Subsidiary bought: cash it held', 'No rule on setting it off', 'Deducted from the payment, and disclosed'],
        ['Lease payments', 'No rule', 'Principal part is financing'],
        ['Change in liabilities from financing', 'No note', 'Note with cash and non-cash changes'],
        ['Supplier finance arrangements', 'No note', 'Terms, amounts and due dates disclosed, since years that began on 1 April 2025'],
        ['What can be investing', 'Spending on long-term assets and investments', 'Only spending that leads to a recorded asset'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Common ground.** Three groups, two methods, gross figures, tax under operating unless it is linked to another deal, deals without cash outside, and a comment on cash that the company cannot freely use. For interest and dividends, the Indian standards leave **no choice**: the places in the table above hold under both.',
      '',
      '**A supplier finance arrangement** means that a finance provider pays the suppliers of the company, and the company pays the provider later. Such sums can look like trade payables though they work like loans. Ind AS 7 therefore asks for their terms, their amounts and the range of due dates.',
      '',
      '**A change ahead.** For years that begin on or after 1 April 2027, Ind AS 118 replaces Ind AS 1, and Ind AS 7 changes with it. The indirect method will then start from **operating profit**. This topic follows the rules for 2026-27.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Companies that may leave out the cash flow statement', 'One person company, small company, dormant company, and a private company that is a recognised start-up.', 'An unlisted public company: has to prepare it.', 'Thinking that only listed companies prepare it.'),
  card('c1', 'Three months for a cash equivalent', 'Counted from the day of purchase, and not from the year-end.', 'Two-year deposit with one month left: not a cash equivalent.', 'Counting from 31 March.'),
  card('c1', 'Cash that cannot be freely used', 'It is disclosed, with a comment by the management.', 'Money of a foreign branch held back by exchange control.', 'Leaving it out without a word.'),
  card('c2', 'Main business decides the group', 'What the company sells or lends for a living is operating.', 'Land: operating for a builder of flats, investing for a hospital.', 'Sorting by the kind of asset alone.'),
  card('c2', 'When a net figure is allowed', 'Flows on behalf of customers, and items with quick turnover, large sums and short maturities.', 'Loans of 60 days taken and repaid again and again.', 'Setting plant sold off against plant bought.'),
  card('c2', 'Flows of a hedge', 'They go to the group of the item that is hedged.', 'Forward contract for a machine’s price: investing.', 'Sending every forward contract to financing.'),
  card('c3', 'Interest added to the cost of an asset', 'Include it in the total interest paid.', 'Charged 10 and capitalised 2, all paid: 12 lakh.', 'Showing it inside the payment for plant.'),
  card('c3', 'Tax linked to an investing deal', 'If it can be specifically identified, it goes with the deal. The total tax paid is disclosed.', 'Tax 24, of which 3 on land: 21 operating, 3 investing.', 'Splitting tax by guesswork.'),
  card('c3', 'Finance company: which flow does not move?', 'Dividend paid. It is financing for every enterprise.', 'Interest paid and received, dividends received: operating.', 'Moving all four.'),
  card('c4', 'Insurance claim after a disaster', 'Goods lost: operating. Plant or building lost: investing.', 'Stock 9, shed 14: 9 operating, 14 investing.', 'A fourth group for extraordinary items.'),
  card('c4', 'Lease payment under Ind AS 116', 'Principal: financing. Interest: financing for a manufacturer. Short-term lease rent: operating.', 'Liability 41, rate 10%, paid 9.1: principal 5.', 'All of it under operating as rent.'),
  card('c5', 'Price paid partly in shares', 'Show the cash part. Describe the rest in the notes.', 'Price 33, loan taken over 19, shares 5: show 9.', 'Showing the whole price as paid.'),
  card('c5', 'Subsidiary bought, consolidated accounts, Ind AS 7', 'Cash paid less cash held by the subsidiary on that day.', '54.0 − 7.6 = 46.4 lakh.', 'Adding the cash of the subsidiary.'),
  card('c6', 'Rate for a flow in foreign currency', 'The rate of the day of the flow, or an average that comes close to it.', 'US $ 13,600 received at ₹ 92: ₹ 12,51,200.', 'Using the closing rate.'),
  card('c6', 'Effect of rates on foreign cash', 'Closing balance at the closing rate − (opening + receipts − payments, each at its own rate).', '20.24 − 19.21 = 1.03 lakh.', 'Putting it under financing.'),
  card('c7', 'Overdraft in the two standards', 'Ind AS 7: part of cash if repayable on demand and a regular part of managing cash. AS 3: no rule.', 'Bank 80, overdraft 9: cash of 71 under Ind AS 7.', 'Saying that AS 3 has the same rule.'),
  card('c7', 'Notes that only Ind AS 7 asks for', 'Changes in liabilities from financing, and supplier finance arrangements.', 'Loans: opening, cash flows, conversions, exchange, closing.', 'Looking for them in AS 3.'),
  card('c7', 'More shares of a subsidiary, control unchanged', 'Ind AS 7: financing, as a deal between owners.', 'Stake raised from 60% to 75%.', 'Showing it as an investing payment.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'On 20 March 2027 a company buys a treasury bill that falls due on 25 May 2027. On the same day it renews a deposit for one year. Which of the two is a cash equivalent on 31 March 2027?',
    hints: ['Count the time from the day of purchase.'],
    working: 'Bill: 66 days from purchase, so within three months. Deposit: one year.',
    explanation: 'The bill is short-term, and its value is known. Money placed in the deposit is an investing payment.',
    choices: [
      ['Both of them', 'Overlooked the length of the deposit.', 'One year is far beyond the limit of about three months.'],
      ['Only the deposit', 'Turned the two round.', 'A bank deposit is safe, but this one is not short-term.'],
      'Only the treasury bill',
      ['Neither of them', 'Took only cash and current accounts.', 'Short-term, safe investments of a known amount are cash equivalents.', 'key'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A company builds and sells houses. In 2026-27 it paid ₹ 80 lakh for land to build houses on, ₹ 12 lakh for a crane, and ₹ 6 lakh for land on which it will put up its own head office. How much goes under investing activities?',
    hints: ['Ask for each payment: will the thing be sold in the course of business?'],
    working: 'Crane 12 + land for the head office 6 = ₹ 18 lakh.',
    explanation: 'Land for houses is stock in trade of this company, so its price is an operating payment.',
    choices: [
      ['₹ 98 lakh', 'Took all land as a long-term asset.', 'The land for houses will be sold with them.', 'key'],
      ['₹ 86 lakh', 'Took land as investing and the crane as operating.', 'The crane is used for years, and most of the land is stock.'],
      ['₹ 12 lakh', 'Took all land as stock.', 'The land for the head office will be kept.'],
      '₹ 18 lakh',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A company took a loan of US $ 50,000 in June 2026 at ₹ 86 a dollar. It repaid US $ 20,000 in January 2027 at ₹ 89. On 31 March 2027 the rate is ₹ 90. What does the financing group show for the repayment?',
    hints: ['Which rate decided how many rupees left the bank?'],
    working: '20,000 × 89 = ₹ 17,80,000.',
    explanation: 'The receipt of June is shown at ₹ 86. The change in the rupee value of what is still owed is no cash flow.',
    choices: [
      ['₹ 17,20,000', 'Used the rate of June.', 'The loan came in at that rate, but the repayment took place at another.', 'key'],
      ['₹ 18,00,000', 'Used the closing rate.', 'It serves for the US $ 30,000 still owed.'],
      '₹ 17,80,000',
      ['₹ 44,50,000', 'Took the whole loan as repaid.', 'Only US $ 20,000 was repaid.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A company under Ind AS holds 60% of a subsidiary. In 2026-27 it paid ₹ 35 lakh for another 15% of the shares. In the same year it paid ₹ 90 lakh for 80% of a second company, which held cash of ₹ 8 lakh. What does the consolidated cash flow statement show for the two deals?',
    hints: ['In which of the two deals did control change?'],
    working: 'First deal: control was there before, so ₹ 35 lakh is financing. Second deal: 90 − 8 = ₹ 82 lakh under investing.',
    explanation: 'Buying more shares of a controlled company is a deal between owners. Gaining control is an investing flow, net of the cash that comes with the company.',
    choices: [
      ['₹ 117 lakh under investing', 'Took both deals as investing.', 'Control did not change in the first deal, so it is financing.', 'key'],
      '₹ 35 lakh under financing, ₹ 82 lakh under investing',
      ['₹ 35 lakh under financing, ₹ 90 lakh under investing', 'Overlooked the cash of the second company.', 'It came into the group with the purchase.'],
      ['₹ 82 lakh under financing, ₹ 35 lakh under investing', 'Turned the two groups round.', 'Gaining control is investing.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A manufacturer under AS 3 paid these sums: ₹ 9 lakh of interest charged to profit, ₹ 3 lakh of interest added to the cost of a plant, ₹ 40 lakh to the suppliers of this plant, and ₹ 2 lakh of tax identified with the sale of an old plant. How much is paid under investing in all?',
    hints: ['Interest keeps its own place, even when it is added to the cost of an asset.'],
    working: '40 + 2 = ₹ 42 lakh.',
    explanation: 'All interest paid, ₹ 12 lakh, is shown under financing. The tax follows the sale of the old plant.',
    choices: [
      ['₹ 45 lakh', 'Left the capitalised interest with the plant.', 'AS 3 wants the total interest paid on its own line.', 'key'],
      ['₹ 40 lakh', 'Left the tax under operating.', 'It can be linked to an investing deal.'],
      ['₹ 54 lakh', 'Added up all the payments.', 'Interest paid by a manufacturer is financing.'],
      '₹ 42 lakh',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one cash book, two standards'),
  cardsLevel(T, 2, 'Cards: places and exceptions'),
  questionLevel(T, 3, 'recognition', 'Cash, groups and deals outside', 10, 0.8, { templateIds: ['A76.true-scope-and-cash', 'A76.cash-or-not', 'A76.match-deal-and-place', 'A76.true-deals-without-cash', 'A76.tf-groups'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A76.insurance-claims-after-a-flood', 'A76.building-paid-in-three-ways', 'A76.export-money-received', 'A76.match-deal-and-place'] }),
  questionLevel(T, 5, 'guided', 'Interest, tax and leases, step by step', 8, 0.7, { templateIds: ['A76.total-interest-paid', 'A76.operating-cash-when-tax-is-split', 'A76.lease-liability-repaid', 'A76.borrowings-explained'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What goes where', 10, 0.7, { templateIds: ['A76.group-by-kind-of-business', 'A76.payments-that-are-investing', 'A76.true-interest-dividends-and-tax', 'A76.total-interest-paid'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Foreign currency and the two standards', 10, 0.7, { templateIds: ['A76.true-foreign-currency', 'A76.which-standard-says-so', 'A76.rise-in-cash-with-an-overdraft', 'A76.borrowings-explained'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Cash equivalent', definition: 'A short-term, safe investment that can be turned into a known sum of cash at once.' },
  { term: 'Financial enterprise', definition: 'A bank, lender, insurer or similar business whose main work is with money.' },
  { term: 'Dormant company', definition: 'A company with no significant transactions that has obtained this status from the Registrar.' },
  { term: 'Extraordinary item', definition: 'Under the Accounting Standards, a rare event clearly apart from the ordinary business, such as an earthquake.' },
  { term: 'Capitalised interest', definition: 'Interest added to the cost of an asset that takes long to get ready.' },
  { term: 'Gross reporting', definition: 'Showing receipts and payments of a kind separately, without setting them off.' },
  { term: 'Unrealised exchange difference', definition: 'A change in the rupee value of a foreign balance that has not been settled.' },
  { term: 'Lease liability', definition: 'What a lessee under Ind AS still owes for the right to use an asset.' },
  { term: 'Liabilities from financing', definition: 'Loans, debentures, lease liabilities and similar sums whose flows belong to financing.' },
  { term: 'Supplier finance arrangement', definition: 'An arrangement in which a finance provider pays the suppliers of a company, which pays the provider later.' },
  { term: 'Consolidated accounts', definition: 'Accounts of a parent and its subsidiaries, drawn up as if they were one company.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M3',
    unitTitle: 'Cash flow statement',
    title: 'Cash flows under AS 3 and Ind AS 7: what goes where',
    summary:
      'The place of every flow: who prepares the statement, what counts as cash, how the main business decides the group, interest, dividends and tax, deals with two parts, deals without cash, businesses bought and sold, foreign currency, and where Ind AS 7 goes beyond AS 3.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
