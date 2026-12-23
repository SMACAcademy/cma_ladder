/**
 * A02 Capital and revenue: the topic pack. Expenditure, receipts, profits and losses, the cost of an asset, the effect
 * of a wrong class on the profit, and deferred revenue expenditure as the current standards (AS 26) treat it.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, Question } from '../types';

const T = 'A02';
const HW = 'hw';

const TF_ASK = 'State whether the statement is true or false, and give a reason.';
const FY_END = 'The financial year ends on 31 March.';
const WHOLE_RUPEES = 'Give the answer in whole rupees.';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c1',
    title: 'Capital and revenue expenditure',
    oneLiner: 'Spending that buys or improves an asset for future years is capital; spending that keeps the business running this year is revenue.',
    links: ['c2', 'c9'],
  },
  {
    id: 'c9',
    title: 'What goes into the cost of an asset',
    oneLiner: 'Every cost of getting an asset and making it ready for use is capital, even if its name (wages, repairs, carriage) sounds like a running cost.',
    links: ['c1', 'c11'],
  },
  {
    id: 'c2',
    title: 'Capital and revenue receipts',
    oneLiner: 'Money earned in the normal course of business is a revenue receipt; money from selling fixed assets, borrowing or the owner is a capital receipt.',
    links: ['c1'],
  },
  {
    id: 'c10',
    title: 'Capital and revenue profits and losses',
    oneLiner: 'A gain or loss on goods and customers is revenue; a gain or loss on a fixed asset or on raising capital is capital.',
    links: ['c2', 'c11'],
  },
  {
    id: 'c11',
    title: 'What a wrong class does to the profit',
    oneLiner: 'Capital spending charged as an expense makes profit too low; an expense shown as an asset makes profit too high.',
    links: ['c1', 'c9'],
  },
  {
    id: 'c3',
    title: 'Deferred revenue expenditure',
    oneLiner: 'Revenue spending with a long benefit was once spread over several years; the present standards charge it when it is incurred.',
    links: ['c1', 'c11'],
  },
];

// ---------------------------------------------------------------- lesson

const lessonChecks: Question[] = [
  {
    id: 'lesson:A02:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c11',
    kind: 'numeric',
    difficulty: 'easy',
    marks: 2,
    prompt: {
      text: `On 1 October 2025, Bhavani Stores bought a billing machine for ${r(60000)} and put it to use at once, but debited the amount to the Repairs A/c. By how much is the profit for the year ended 31 March 2026 understated?`,
    },
    conventions: [
      'Depreciation on the machine is charged at 10% a year on cost, on the straight-line method.',
      'Depreciation is charged for the months the asset is in use.',
      'No depreciation has yet been charged on the amount wrongly debited.',
      FY_END,
      WHOLE_RUPEES,
    ],
    hints: ['The whole cost was charged; only six months of depreciation should have been.'],
    working: [
      { title: 'Depreciation that should be charged', text: `${r(60000)} × 10% × 6/12 = ${r(3000)}.` },
      { title: 'Understatement', text: `${r(60000)} − ${r(3000)} = ${r(57000)}.` },
    ],
    explanation: `Profit bore ${r(60000)} instead of ${r(3000)} of depreciation, so it is understated by ${r(57000)}.`,
    unit: 'rupees',
    answer: 57000,
    tolerance: 0,
    display: r(57000),
    errors: [
      { value: 60000, mistake: 'Forgot the depreciation that should still be charged.', why: 'Once the machine is capitalised, six months of depreciation is still an expense.', key: true },
      { value: 54000, mistake: 'Charged a full year’s depreciation.', why: 'The machine was in use for six months only.' },
    ],
  },
  {
    id: 'lesson:A02:03',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c10',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: `Meera Electricals sold an old van with a book value of ${r(90000)} for ${r(104000)}. What kind of result is the ${r(14000)}?` },
    conventions: [],
    hints: ['Is selling vans the trade of an electrical shop?'],
    working: [{ title: 'Two questions', text: 'It is a gain. It comes from an asset kept for use, not from goods, so it is capital.' }],
    explanation: `The van was a fixed asset, so the gain of ${r(14000)} is a capital profit.`,
    options: [
      { id: 'a', text: 'A revenue profit' },
      { id: 'b', text: 'A capital profit' },
      { id: 'c', text: 'A revenue receipt' },
      { id: 'd', text: 'A capital loss' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Treated a gain on a fixed asset as a trading gain.', why: 'The shop earns revenue profit from the goods it sells, not from its own van.', key: true },
      { value: 'c', mistake: 'Mixed up the gain with the money received.', why: `The receipt is the whole ${r(104000)}, and it is capital too.` },
      { value: 'd', mistake: 'Took a gain for a loss.', why: 'The van sold for more than its book value.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: 'Kaveri Traders buys a delivery van, pays for its registration, fills its tank and later mends a puncture. Some of this spending will help the business for years; some is used up straight away. Sorting each item into capital or revenue decides what reaches this year’s profit and what stays in the Balance Sheet. Receipts, profits and losses are sorted in the same way.',
  },
  {
    type: 'table',
    table: {
      caption: 'Capital or revenue: the quick test',
      head: ['Item', 'Capital', 'Revenue'],
      rows: [
        ['Expenditure', 'Buys an asset, adds to its capacity, or brings it into use (price, freight, installation)', 'Keeps the business running or the asset in its usual condition (wages, rent, repairs, fuel)'],
        ['Receipt', 'Sale of a fixed asset, a loan, the owner’s fresh capital, a claim for a destroyed fixed asset', 'Sales, interest, rent, commission, dividend, a claim for destroyed stock'],
        ['Profit or loss', 'On a fixed asset sold or destroyed; premium on an issue of shares', 'On goods sold; bad debts; discounts allowed and received'],
        ['Where it goes', 'Balance Sheet (an asset, liability or capital)', 'Trading or Profit and Loss Account'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Deciding the class of any spending',
    steps: [
      { title: 'Look past the name', md: 'Wages, repairs, carriage, legal fees and interest can each fall on either side. Ask what the money was spent on.' },
      { title: 'Does it bring in an asset?', md: 'The price, and every cost up to the moment the asset is ready for use, is capital. An overhaul of a used machine before its first run belongs here.' },
      { title: 'Does it improve an asset already in use?', md: 'More output, a longer life or a new use: capital. Back to its usual condition: revenue.' },
      { title: 'Otherwise', md: 'It keeps the business running this year, so it is revenue, however large the amount.' },
    ],
  },
  {
    type: 'example',
    title: 'Sorting out the results of a year',
    md: `Lotus Garments sold goods costing ${r(400000)} for ${r(520000)} and wrote off bad debts of ${r(15000)}. It also sold land with a book value of ${r(300000)} for ${r(360000)}, and an old machine with a book value of ${r(50000)} for ${r(42000)}. The goods and the bad debts belong to trade: revenue profit ${r(120000)} − ${r(15000)} = ${r(105000)}. The land and the machine were fixed assets: capital profit ${r(60000)} − ${r(8000)} = ${r(52000)}. Adding the two together would make the trade look better than it was.`,
  },
  {
    type: 'why',
    md: 'Why charge a launch campaign at once, even when it helps sales for years? Firms used to call it deferred revenue expenditure, write off a part each year and show the rest as an asset. But the business owns nothing it could use or sell: the campaign is over. So the present standards charge advertising, training, start-up costs and research to profit when they are incurred. A patent or a software licence is different, because the business controls it.',
  },
  { type: 'check', question: lessonChecks[0] as Question },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = (id: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `${T}.card${String(id).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

const cards: Card[] = [
  card(1, 'c1', 'Capital expenditure', 'Spending that buys a fixed asset, adds to its capacity or life, or brings it into use. It goes to the Balance Sheet and reaches profit only through depreciation.', `A ${r(250000)} lathe plus ${r(15000)} installation: ${r(265000)} is capitalised.`, 'Charging installation or freight on an asset to profit because no asset is bought with it.'),
  card(2, 'c1', 'Revenue expenditure', 'Spending whose benefit is used up within the year, or that only keeps an asset in its usual condition. It is charged to the Trading or Profit and Loss Account.', `Repairs of ${r(18000)} after a van breaks down are charged to profit in full.`, 'Treating a large repair bill as capital because of its size.'),
  card(3, 'c11', 'Effect of charging capital expenditure to revenue', 'Profit is understated by the cost less the depreciation that should have been charged, and assets are understated by the same amount.', `A ${r(120000)} machine at 10% charged to repairs for a full year: profit understated by ${r(108000)}.`, 'Forgetting that depreciation is still charged once the item is capitalised.'),
  card(4, 'c1', 'Repair or improvement', 'A repair restores an asset to its usual condition (revenue); an improvement adds capacity, life or a new use (capital), and fees for carrying it out go with it.', `Re-roofing a leak ${r(25000)} is revenue; an extra storey ${r(800000)} plus architect’s fees ${r(40000)} is capital.`, 'Calling every replacement of a part an improvement.'),
  card(5, 'c2', 'Capital receipt', 'Money from selling a fixed asset, borrowing, the owner’s fresh capital, or a claim for a destroyed fixed asset. It is not income.', `A bank loan of ${r(500000)} is a capital receipt, not profit.`, 'Treating any cash coming in as income.'),
  card(6, 'c2', 'Revenue receipt', 'Money earned in the normal course of business: sales, interest, rent, commission, dividends, discounts received. It is credited as income.', `Interest of ${r(12000)} on a fixed deposit is a revenue receipt.`, 'Calling a dividend capital because it comes from an investment.'),
  card(7, 'c2', 'Insurance claims: which class?', 'A claim takes the class of what it replaces: for a destroyed machine it is a capital receipt; for destroyed stock it is a revenue receipt.', `Claim for burnt stock ${r(80000)}: revenue. Claim for a burnt machine ${r(150000)}: capital.`, 'Treating every insurance claim the same way.'),
  card(8, 'c3', 'Deferred revenue expenditure under the current standards', 'Revenue spending whose benefit may last several years, such as a launch campaign, is written off in the year it is incurred, unless a standard specifically allows an asset.', `A ${r(900000)} launch campaign is charged in full to this year’s profit.`, 'Spreading the campaign over the years it is expected to help.'),
  card(9, 'c3', 'Spending charged at once although it helps later', 'Research, start-up costs, training, advertising and moving to new premises are charged to profit when incurred. A patent or licence that is bought is an asset.', `Research ${r(200000)}: expense. A patent bought for ${r(600000)}: asset.`, 'Treating any long benefit as proof of an asset.'),
  card(18, 'c9', 'Cost of an asset', 'The price plus every cost needed before the asset can be used: carriage, transit insurance, installation, legal fees, trial run. Costs of using it are not included.', `Machine ${r(200000)}, carriage ${r(6000)}, fixing ${r(9000)}, first-year insurance ${r(5000)}: cost ${r(215000)}.`, 'Adding the first year’s insurance to the cost.'),
  card(19, 'c9', 'Repairs to a second-hand asset', 'Repairs made before the first use are part of the cost, because the asset could not work without them. Later repairs are revenue.', `Used van ${r(180000)} overhauled for ${r(25000)} before its first trip: cost ${r(205000)}.`, 'Charging every repair to profit because of its name.'),
  card(20, 'c9', 'Wages: capital or revenue?', 'Wages for building or fixing an asset are part of its cost, even when paid to the firm’s own workers. All other wages are a running cost.', `Of a wage bill of ${r(300000)}, ${r(20000)} was for building a shed: capitalise ${r(20000)}.`, 'Leaving all wages in the Trading Account.'),
  card(21, 'c9', 'Interest on a loan for a new plant', 'Interest up to the day the plant is ready is part of its cost. Interest after that day is an expense of the year.', `Interest of ${r(40000)} before the plant is ready is capital; ${r(60000)} afterwards is revenue.`, 'Capitalising interest for as long as the loan lasts.'),
  card(22, 'c10', 'Capital profit', 'A gain that does not come from trade: a fixed asset sold above its book value, or shares issued at a premium. It is kept apart from the trading result.', `Land with a book value of ${r(300000)} sold for ${r(360000)}: capital profit ${r(60000)}.`, 'Calling the whole sale price a profit.'),
  card(23, 'c10', 'Capital loss and revenue loss', 'A loss on a fixed asset, sold or destroyed, is a capital loss. A loss on goods or customers, such as bad debts, is a revenue loss.', `Furniture sold ${r(4000)} below book value: capital loss. Bad debts ${r(7000)}: revenue loss.`, 'Calling bad debts a capital loss because the debt was an asset.'),
  card(24, 'c11', 'Effect of showing an expense as an asset', 'Profit is overstated, and so are the assets, because the cost never reached the Profit and Loss Account.', `Servicing of ${r(12000)} debited to Machinery A/c: profit ${r(12000)} too high.`, 'Thinking the profit is unaffected because the cash was paid.'),
];

// ---------------------------------------------------------------- hand-written questions

const hwBase = (n: number, conceptId: string) => ({
  id: `${HW}:${T}:${String(n).padStart(2, '0')}`,
  templateId: HW,
  topicId: T,
  conceptId,
});

const handwritten: Question[] = [
  {
    ...hwBase(1, 'c1'),
    kind: 'tf',
    difficulty: 'easy',
    marks: 2,
    prompt: { text: `${TF_ASK}\n\nWages of ${r(22000)} paid by Arjun Traders to its own workers for installing a new machine are revenue expenditure, because wages are a running cost.` },
    conventions: [],
    hints: ['Ask what the wages were paid for.'],
    working: [{ title: 'Check the statement', text: 'The wages bring the machine into working condition, so they are part of its cost.' }],
    explanation: 'False. Wages spent on installing an asset are capital expenditure and are added to the cost of the machine.',
    answer: false,
    reason: 'Wages spent on installing a new machine are part of the cost of bringing it into use, so they are capital expenditure.',
    errors: [{ value: true, mistake: 'Treated all wages as revenue expenditure.', why: 'The purpose of the spending, not its name, decides the class.', key: true }],
  },
  {
    ...hwBase(3, 'c3'),
    kind: 'tf',
    difficulty: 'easy',
    marks: 2,
    prompt: { text: `${TF_ASK}\n\nNilgiri Bakers spends ${r(300000)} on research into a sugar-free recipe. Under AS 26 this research cost is charged to profit in the year it is incurred.` },
    conventions: ['Apply the current Accounting Standards.'],
    hints: ['Does the firm have anything it can use or sell once the search is over?'],
    working: [{ title: 'Check the statement', text: 'AS 26 requires research costs to be expensed when incurred.' }],
    explanation: 'True. At the research stage no asset can be shown to arise, so the cost is expensed.',
    answer: true,
    reason: 'AS 26 requires research costs to be expensed when incurred, because no future benefit can yet be shown.',
    errors: [{ value: false, mistake: 'Expected a long benefit to make research an asset.', why: 'Research may lead to nothing, so there is no asset to show yet.', key: true }],
  },
  {
    ...hwBase(5, 'c2'),
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'Which one of the following receipts of Patil Printing Press is a revenue receipt?' },
    conventions: [],
    hints: ['Look for money earned in the normal course of business.'],
    working: [{ title: 'Classify', text: 'Commission earned on orders arranged for another firm is income of the year.' }],
    explanation: 'Commission earned is a revenue receipt; the other items come from selling an asset, borrowing or the owner.',
    options: [
      { id: 'a', text: 'Proceeds from selling an old printing machine' },
      { id: 'b', text: 'Commission earned on orders arranged for another firm' },
      { id: 'c', text: 'A loan received from a bank' },
      { id: 'd', text: 'Additional capital brought in by the proprietor' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Treated money from selling a fixed asset as income.', why: 'Selling a fixed asset gives a capital receipt.', key: true },
      { value: 'c', mistake: 'Treated borrowed money as income.', why: 'A loan creates a liability that must be repaid.' },
      { value: 'd', mistake: 'Treated the owner’s investment as income.', why: 'Capital brought in is not earned by the business.' },
    ],
  },
  {
    ...hwBase(9, 'c9'),
    kind: 'numeric',
    difficulty: 'medium',
    marks: 2,
    prompt: {
      text: 'During the year ended 31 March 2026, Vindhya Tiles spent the amounts below on its kiln. How much should be charged to the Profit and Loss Account?',
      tables: [
        {
          head: ['Item', 'Amount'],
          rows: [
            ['Relining the kiln with heat-saving bricks that raise its output by a fifth', r(240000)],
            ['Fitting charges for the new lining', r(18000)],
            ['Replacing a cracked burner with an identical one', r(14000)],
            ['Annual servicing of the kiln', r(9000)],
          ],
        },
      ],
    },
    conventions: ['Spending that improves the asset or adds to its capacity is capital; spending that keeps it in its usual condition is revenue.', FY_END, WHOLE_RUPEES],
    hints: ['Mark each item as an improvement or as upkeep.', 'Fitting charges for an improvement go with the improvement.'],
    working: [
      { title: 'Capital', text: `${r(240000)} + ${r(18000)} = ${r(258000)}.` },
      { title: 'Revenue', text: `${r(14000)} + ${r(9000)} = ${r(23000)}.` },
    ],
    explanation: `Only the like-for-like replacement and the servicing, ${r(23000)}, are revenue expenditure.`,
    unit: 'rupees',
    answer: 23000,
    tolerance: 0,
    display: r(23000),
    errors: [
      { value: 281000, mistake: 'Charged all spending on the kiln to profit.', why: 'The relining raises output and, with its fitting charges, is capital.', key: true },
      { value: 41000, mistake: 'Treated the fitting charges as revenue.', why: 'Fitting charges for an improvement are part of its cost.' },
      { value: 9000, mistake: 'Treated the burner replacement as an improvement.', why: 'An identical replacement only restores the kiln to its usual condition.' },
    ],
  },
  {
    ...hwBase(13, 'c9'),
    kind: 'mcq',
    difficulty: 'complex',
    marks: 1,
    prompt: { text: `Arjun Traders took a loan to put up a cold store. Interest was ${r(8000)} a month. Work began on 1 April 2025, the store was ready on 1 October 2025, and the loan was still unpaid on 31 March 2026. Building costs were ${r(900000)}. At what cost is the store recorded?` },
    conventions: [],
    hints: ['Interest changes its class on the day the store is ready.'],
    working: [{ title: 'Add the interest up to 1 October', text: `${r(900000)} + 6 × ${r(8000)} = ${r(948000)}` }],
    explanation: `Six months of interest, ${r(48000)}, was a cost of getting the store ready. The other six months are an expense of the year.`,
    options: [
      { id: 'a', text: r(996000) },
      { id: 'b', text: r(900000) },
      { id: 'c', text: r(908000) },
      { id: 'd', text: r(948000) },
    ],
    answer: 'd',
    errors: [
      { value: 'a', mistake: 'Capitalised the interest of the whole year.', why: 'After 1 October the store was in use, so later interest is a running cost.', key: true },
      { value: 'b', mistake: 'Left all interest out of the cost.', why: 'Interest up to the day the asset is ready is part of its cost.' },
      { value: 'c', mistake: 'Added the interest of one month only.', why: 'The work took six months.' },
    ],
  },
  {
    ...hwBase(14, 'c10'),
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: { text: `Kaveri Traders bought a shop for ${r(700000)}. Its book value was ${r(620000)} when the shop was sold for ${r(780000)}. What is the capital profit?` },
    conventions: [],
    hints: ['Compare the price with the figure in the books on the day of sale.'],
    working: [{ title: 'Price less book value', text: `${r(780000)} − ${r(620000)} = ${r(160000)}` }],
    explanation: `The gain is measured from the book value, so it is ${r(160000)}.`,
    options: [
      { id: 'a', text: r(80000) },
      { id: 'b', text: r(160000) },
      { id: 'c', text: r(780000) },
      { id: 'd', text: r(240000) },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Measured the gain from the original cost.', why: 'Part of the cost has already been written off, so the gain is measured from the book value.', key: true },
      { value: 'c', mistake: 'Took the whole price as profit.', why: 'The price is a capital receipt; only the excess over book value is profit.' },
      { value: 'd', mistake: 'Added the depreciation to the gain a second time.', why: `The book value of ${r(620000)} is already after depreciation.` },
    ],
  },
  {
    ...hwBase(15, 'c11'),
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: { text: `Ganga Roadways debited ${r(30000)} for routine servicing of its trucks to the Trucks A/c. No depreciation has been charged on it. What is the effect on the accounts of the year?` },
    conventions: [],
    hints: ['Which figure never received the cost, and which figure is too large?'],
    working: [{ title: 'Follow the wrong debit', text: 'The expense is missing, so profit is too high. The asset carries the cost, so assets are too high.' }],
    explanation: `Servicing is an expense. Leaving it in an asset account makes both the profit and the assets ${r(30000)} too high.`,
    options: [
      { id: 'a', text: 'Profit and assets are both too high' },
      { id: 'b', text: 'Profit is too low and assets are too high' },
      { id: 'c', text: 'Profit and assets are both too low' },
      { id: 'd', text: 'Profit is too high and assets are unaffected' },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Thought a debit always lowers the profit.', why: 'The debit went to an asset account, so it never reached the profit.', key: true },
      { value: 'c', mistake: 'Reversed the effect.', why: 'This would be true if an asset had been charged as an expense.' },
      { value: 'd', mistake: 'Looked at the profit only.', why: 'The Trucks A/c shows an amount that is not an asset.' },
    ],
  },
  {
    ...hwBase(16, 'c1'),
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: { text: 'Deccan Diagnostics spent money on its generator this year. Which of these is capital expenditure?' },
    conventions: [],
    hints: ['Which one leaves the generator better than it was before?'],
    working: [{ title: 'Look for an improvement', text: 'The gas kit gives the generator a second fuel, which it did not have before.' }],
    explanation: 'The kit gives the generator a new use, so it is an improvement. The others keep it as it was.',
    options: [
      { id: 'a', text: 'A new battery in place of a dead one' },
      { id: 'b', text: 'A yearly check by the maker' },
      { id: 'c', text: 'A kit that lets it also run on gas' },
      { id: 'd', text: 'Fuel for a long power cut' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Took a like-for-like replacement for an improvement.', why: 'A battery of the same kind only puts the generator back in order.', key: true },
      { value: 'b', mistake: 'Treated routine upkeep as capital.', why: 'A yearly check keeps the generator working; it adds nothing new.' },
      { value: 'd', mistake: 'Linked a running cost to the asset.', why: 'Fuel is used up as the generator runs.' },
    ],
  },
];

// ---------------------------------------------------------------- ladder

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: capital or revenue?'),
  cardsLevel(T, 2, 'Cards: tests and rules'),
  questionLevel(T, 3, 'recognition', 'Spot the class', 10, 0.8, {
    kinds: ['tf', 'mcq'],
    difficulty: ['easy'],
    handwrittenIds: hw(1, 3, 5),
  }),
  questionLevel(
    T,
    4,
    'guided',
    'Guided practice',
    6,
    0.7,
    { kinds: ['tf', 'mcq', 'numeric'], difficulty: ['medium'], handwrittenIds: hw(9, 16) },
    { hintsOpen: true },
  ),
  questionLevel(T, 5, 'practice', 'Receipts and the cost of an asset', 8, 0.7, {
    templateIds: [
      'A02.mcq-same-spending-two-classes',
      'A02.mcq-cost-of-asset',
      'A02.num-repair-or-improvement-mcq',
      'A02.num-revenue-receipts',
      'A02.mcq-capital-receipts-total',
      'A02.tf-capital-revenue-receipts',
    ],
    handwrittenIds: hw(9),
  }),
  questionLevel(T, 6, 'medium', 'Profits, losses and wrong classes', 8, 0.7, {
    kinds: ['mcq', 'numeric'],
    difficulty: ['easy', 'medium'],
    conceptIds: ['c3', 'c10', 'c11'],
    handwrittenIds: hw(14, 15),
  }),
  questionLevel(T, 7, 'complex', 'Harder problems', 6, 0.7, {
    difficulty: ['complex'],
    handwrittenIds: hw(13),
  }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 10, 0.7, {
    kinds: ['tf', 'mcq', 'numeric'],
    difficulty: ['easy', 'medium', 'complex'],
  }),
  questionLevel(T, 9, 'challenge', 'Challenge', 10, 0.6, {
    kinds: ['mcq', 'numeric'],
    difficulty: ['medium', 'complex'],
  }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Capital expenditure', definition: 'Spending that buys a fixed asset, improves it, or brings it into use, with benefit beyond the current year.' },
  { term: 'Revenue expenditure', definition: 'Spending whose benefit is used up within the year, or that keeps an asset in its usual condition.' },
  { term: 'Capital receipt', definition: 'Money that is not earned in the normal course of business, such as a loan, fresh capital or the sale proceeds of a fixed asset.' },
  { term: 'Revenue receipt', definition: 'Money earned in the normal course of business, such as sales, interest, rent or commission.' },
  { term: 'Deferred revenue expenditure', definition: 'Revenue spending that helps for several years. It was once written off in parts; the present standards charge it when incurred.' },
  { term: 'Capital profit', definition: 'A gain that does not come from trade, such as a fixed asset sold above its book value.' },
  { term: 'Revenue profit', definition: 'A gain from everyday trade, such as goods sold for more than they cost.' },
  { term: 'Capital loss', definition: 'A loss on a fixed asset, or on another item that is not part of trade.' },
  { term: 'Revenue loss', definition: 'A loss from everyday trade, such as bad debts or goods sold below cost.' },
  { term: 'Capitalise', definition: 'To add a cost to an asset in the books instead of charging it to profit.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M1',
    unitTitle: 'Accounting fundamentals',
    title: 'Capital and revenue',
    summary:
      'Sorting spending, receipts, profits and losses into capital and revenue; what goes into the cost of an asset; how a wrong class changes the profit; and what became of deferred revenue expenditure.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
