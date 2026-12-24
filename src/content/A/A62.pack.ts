/**
 * A62 AS 12, government grants: the topic pack. When a grant is recorded, grants for assets by two methods,
 * grants for expenses, capital reserve and promoters' contribution, refund, and how Ind AS 20 differs.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A62';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a grant is, and when to record it', oneLiner: 'Help in cash or kind, recorded once its conditions and its receipt are reasonably certain.', links: ['c2', 'c4', 'c5'] },
  { id: 'c2', title: 'Asset grants: deduct from cost', oneLiner: 'The asset is carried at net cost, and lower depreciation passes on the grant.', links: ['c3', 'c6'] },
  { id: 'c3', title: 'Asset grants: deferred income', oneLiner: 'The asset stays at full cost. The grant is released in the proportion of depreciation.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Grants for expenses, and gifts in kind', oneLiner: 'Income goes with the related cost. Free assets stand at a nominal value.', links: ['c1'] },
  { id: 'c5', title: 'Capital reserve', oneLiner: 'For promoters’ contribution, and for land with no conditions when grants are not deducted from assets.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'When a grant has to be refunded', oneLiner: 'Undo what was done: raise the asset, use the deferred balance, or reduce the reserve.', links: ['c2', 'c3', 'c7'] },
  { id: 'c7', title: 'AS 12 beside Ind AS 20', oneLiner: 'No credit direct to reserves, fair value allowed, and past depreciation made good at once on refund.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Saveri Ltd's machine, bought on 1 April 2026 with a grant. After two years the grant is refunded. */
export const PLANT = { cost: 30_00_000, grant: 6_00_000, life: 10, used: 2 } as const;
export const net = PLANT.cost - PLANT.grant;
export const netCharge = net / PLANT.life;
export const release = PLANT.grant / PLANT.life;
export const left = PLANT.life - PLANT.used;
export const bookAfter = net - PLANT.used * netCharge + PLANT.grant;
export const newCharge = bookAfter / left;
export const excess = PLANT.grant - (PLANT.grant - PLANT.used * release);
const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Saveri Ltd keeps its grant of ₹ 6,00,000 as deferred income. In the first year it takes ₹ 60,000 to income. A manager asks why the rest of the money, which is in the bank, is not income too. What is the best answer?',
    hints: ['Which cost is the grant meant to meet?'],
    working: 'The grant helps to pay for a machine that is charged to profit over ten years. A tenth of the machine is charged this year, so a tenth of the grant is income.',
    explanation: 'A grant is matched with the cost that it helps to meet. The rest waits for the depreciation of later years.',
    choices: [
      ['The state may still ask for the money to be returned', 'Took the chance of a refund as the reason.', 'If a refund were likely, no part would be recorded as a grant.', 'key'],
      'It will meet the depreciation of the years to come',
      ['The rest belongs to capital reserve in shareholders’ funds', 'Mixed it up with promoters’ contribution.', 'The balance is deferred income, kept apart from shareholders’ funds.'],
      ['Income is taken only when the bank has cleared the money', 'Looked at cash.', 'The money is there. Receipt is not the test.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Saveri Ltd had deducted the grant from the cost of its machine. After two years it has to refund ₹ 6,00,000. What does AS 12 ask it to do?',
    hints: ['The grant lowered the cost. What does the refund do?'],
    working: 'Book value: ₹ 24,00,000 less two years at ₹ 2,40,000 = ₹ 19,20,000. With the refund: ₹ 25,20,000, over 8 years = ₹ 3,15,000.',
    explanation: 'The refund is added to the book value of the machine, and the new amount is written off over the eight years that are left.',
    choices: [
      ['Charge ₹ 6,00,000 to profit and loss at once', 'Took the refund as a loss of the year.', 'It is a cost of the machine that comes back, so it goes to the machine.', 'key'],
      ['Charge ₹ 1,20,000 at once and add ₹ 4,80,000 to the machine', 'Used the rule of Ind AS 20.', 'AS 12 does not make good the past at once.'],
      ['Deduct ₹ 6,00,000 from capital reserve', 'Used the rule for promoters’ contribution.', 'This grant never went to capital reserve.'],
      'Add ₹ 6,00,000 to the machine and depreciate over 8 years',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What is a government grant?**',
      'It is help from the state, in **cash or in kind**, given because a company has met or will meet certain conditions. It goes by many names: subsidy, incentive, duty drawback. Help on which no value can be placed, and ordinary sales to a ministry, are not grants.',
      '',
      'Record a grant only when there is **reasonable assurance** of two things:',
      '- the company will meet the conditions, and',
      '- the money will be received.',
      '',
      'Having the money in the bank is not proof enough. If the conditions may not be met, it may have to go back.',
      '',
      '**Then ask what the grant was given for**',
      '- For an **asset that is depreciated**: deduct it from the cost, or keep it as deferred income.',
      '- For **expenses**: take it to income along with those expenses. Show it as other income, or deduct it from the expense.',
      '- For the **project as a whole**, measured by total investment, with no repayment expected: it is like money put in by the promoters. Credit **capital reserve**. It can never be paid out as dividend.',
      '- For a **loss already suffered**, or for immediate support: income when it becomes receivable, as an extraordinary item if it is one.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one machine, two methods',
    md: [
      `On 1 April 2026 Saveri Ltd buys a machine for ${r(PLANT.cost)} and gets a grant of ${r(PLANT.grant)}. The machine lasts 10 years and has no residual value.`,
      '',
      `If the grant is **deducted**, the cost is ${r(net)} and depreciation is ${r(netCharge)}. If it is **deferred**, depreciation is ${r(PLANT.cost / PLANT.life)}, and ${r(release)} of the grant is income. The net charge is ${r(netCharge)} either way.`,
      '',
      'Only the balance sheet looks different. Had the machine been written off by a reducing balance, the release would have fallen from year to year with the depreciation.',
    ].join('\n'),
    table: {
      caption: 'At the end of the first year',
      head: ['Item', 'Deducted (₹)', 'Deferred (₹)'],
      rows: [
        ['Depreciation', n(netCharge), n(PLANT.cost / PLANT.life)],
        ['Income from the grant', '—', n(release)],
        ['Net charge to profit', n(netCharge), n(netCharge)],
        ['Machine in the balance sheet', n(net - netCharge), n(PLANT.cost - PLANT.cost / PLANT.life)],
        ['Deferred grant in the balance sheet', '—', n(PLANT.grant - release)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Land, gifts and concessions',
    steps: [
      { title: 'A grant for land', md: 'Land is not depreciated, so there is no charge to match. A company that does not deduct grants from its assets credits such a grant to **capital reserve**. One that deducts them takes the grant off the cost of the land.' },
      { title: 'A grant for land with a duty', md: 'Suppose ₹ 10,00,000 is given for land on condition that a hostel is built on it. The hostel lasts 25 years. The grant is income over the period that bears the cost of the duty: ₹ 40,000 a year for 25 years.' },
      { title: 'An asset given free', md: 'Record it at a **nominal value**, so that it stays in sight.' },
      { title: 'An asset given at a low price', md: 'Record it at what the company **paid**. The benefit appears by itself, as lower depreciation.' },
      { title: 'A grant for nearly the whole cost', md: 'If it is deducted, show the asset at a nominal value.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**When a condition is broken: the refund**',
      'Under AS 12 a refund is an **extraordinary item**. It goes back the way the grant came in.',
      `- **Grant deducted from the asset:** add the refund to the book value. For Saveri Ltd after two years, ${r(net - 2 * netCharge)} + ${r(PLANT.grant)} = ${r(bookAfter)}. Over the 8 years left, depreciation is ${r(newCharge)}. Past years are left alone.`,
      `- **Grant kept as deferred income:** use up the deferred balance of ${r(PLANT.grant - 2 * release)}. The other ${r(excess)} has been taken to income already, so it is charged to profit and loss.`,
      '- **Grant for expenses:** the same. First the deferred balance, then profit and loss.',
      '- **Promoters’ contribution, or a grant for land that went to capital reserve:** reduce capital reserve.',
      '',
      'If a refund is only possible, and not probable, it is a contingent liability.',
      '',
      '**In the notes**',
      'State the accounting policy, with the way in which grants are shown, and the nature and extent of the grants recorded. Assets given free or at a low price are included.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'AS 12 and Ind AS 20',
      head: ['Point', 'AS 12', 'Ind AS 20'],
      rows: [
        ['Promoters’ contribution', 'Credited to capital reserve', 'No direct credit to shareholders’ funds; income on a systematic basis'],
        ['Grant for a depreciable asset', 'Deduct from cost, or defer', 'The same choice, for periods beginning on or after 1 April 2018'],
        ['Asset given free', 'Nominal value', 'Fair value, or a nominal amount'],
        ['Refund', 'Extraordinary item', 'Change in an accounting estimate'],
        ['Refund of a grant for an asset', 'New book value over the years left', 'Missed depreciation of past years charged at once'],
        ['Loan below the market rate', 'No rule', 'The benefit is a grant'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why does one grant go to profit and another to reserve?**',
      'Ask what would have happened without it. Without a grant for wages, the company would have borne more expense, so its profit would have been lower. The grant belongs where the wages are. Without a grant for the project as a whole, the owners would have had to bring in more capital. That grant stands in the place of capital, so it belongs with the capital.',
      '**Then why does Ind AS 20 not agree?** It holds that a grant comes from someone other than the owners, and that it is seldom free: the company earns it by meeting conditions. So it should pass through profit, in step with the costs that it helps to meet.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Government grant under AS 12', 'Help from the state in cash or kind, for past or future compliance with conditions.', 'A subsidy of 20% on the price of a machine.', 'Including ordinary sales to a ministry.'),
  card('c1', 'Two tests before a grant is recorded', 'Reasonable assurance that the conditions will be met, and that the grant will be received.', 'A scheme only announced fails both tests.', 'Taking receipt as proof enough.'),
  card('c2', 'Grant for a machine: deduction method', 'Cost less grant is the gross value. Depreciate the net cost.', '₹ 30,00,000 − ₹ 6,00,000 = ₹ 24,00,000; ÷ 10 = ₹ 2,40,000.', 'Deducting the grant from the profit of the year.'),
  card('c2', 'Grant that equals nearly the whole cost', 'Under the deduction method the asset is shown at a nominal value.', 'Plant costing ₹ 50,00,000 with a grant of ₹ 49,90,000.', 'Leaving the asset out of the books.'),
  card('c3', 'Grant for a machine: deferred income method', 'Asset at full cost. Release the grant in the proportion in which depreciation is charged.', '₹ 6,00,000 ÷ 10 = ₹ 60,000 a year.', 'Spreading it evenly when depreciation is on a reducing balance.'),
  card('c3', 'Two methods for asset grants: what differs?', 'The size of the asset and the presentation. The net effect on profit is the same.', 'Net charge of ₹ 2,40,000 either way.', 'Thinking that one method gives more profit.'),
  card('c3', 'Where the deferred grant is shown', 'As deferred income, disclosed separately in the balance sheet. It is not a part of shareholders’ funds.', '₹ 5,40,000 left after the first year.', 'Adding it to reserves.'),
  card('c4', 'Grant for expenses', 'Income over the periods that bear the related cost. Shown as other income, or deducted from the expense.', 'Half the training cost falls in this year: half the grant is income.', 'Taking all of it on receipt.'),
  card('c4', 'Grant for a loss already suffered', 'Income of the period in which it becomes receivable, as an extraordinary item if it is one.', 'Relief for last year’s cyclone, agreed this year.', 'Restating last year.'),
  card('c4', 'Asset given free, and asset given at a low price', 'Free: nominal value. Low price: the price paid.', 'A boiler worth ₹ 9,00,000 bought for ₹ 2,00,000 is recorded at ₹ 2,00,000.', 'Using market value under AS 12.'),
  card('c5', 'Promoters’ contribution', 'Grant measured by total investment or capital outlay, with no repayment ordinarily expected. Credited to capital reserve.', '15% of the investment in a new unit.', 'Treating it as deferred income.'),
  card('c5', 'Capital reserve from a grant: may it be distributed?', 'No. It is a part of shareholders’ funds that cannot be paid out as dividend.', 'A subsidy of ₹ 20,00,000 stays in the business.', 'Counting it as free reserve.'),
  card('c5', 'Grant for land with a duty attached', 'Income over the period in which the cost of meeting the duty is charged.', '₹ 10,00,000 over the 25 years of the hostel: ₹ 40,000 a year.', 'Crediting it to capital reserve.'),
  card('c6', 'Refund: grant had been deducted from the asset', 'Add it to the book value, and depreciate over the residual life. No arrears.', '₹ 25,20,000 ÷ 8 = ₹ 3,15,000.', 'Charging it to profit at once.'),
  card('c6', 'Refund: grant had been deferred', 'First use the unamortised balance. Charge the excess to profit and loss.', '₹ 6,00,000 − ₹ 4,80,000 = ₹ 1,20,000.', 'Charging the whole refund.'),
  card('c6', 'Refund of promoters’ contribution', 'Reduce capital reserve by the amount refundable.', 'Debit Capital Reserve, credit Grant Refundable.', 'Charging it to profit and loss.'),
  card('c6', 'Refund of a grant for land without conditions', 'If it was credited to capital reserve, reduce the reserve. If it was deducted from the land, add it back to the land.', 'Debit Capital Reserve or Land, credit Grant Refundable.', 'Charging it to profit and loss.'),
  card('c4', 'Disclosure under AS 12', 'The accounting policy with the method of presentation, and the nature and extent of grants, including assets given free or at a concession.', '“Grants for machines are deducted from cost.”', 'Leaving out assets received free.'),
  card('c7', 'Refund of an asset grant under Ind AS 20', 'Raise the carrying amount, and charge the missed depreciation of past years at once.', '₹ 60,000 × 2 years = ₹ 1,20,000.', 'Spreading it over the years left, as in AS 12.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company received ₹ 25,00,000 in March 2027 for opening a unit that must employ 200 local people within a year. It now doubts that it can ever employ more than 60. If fewer than 200 are employed, all the money goes back. How is it shown on 31 March 2027?',
    hints: ['Is there reasonable assurance about the conditions?'],
    working: 'The money is in the bank, but the condition will probably not be met. A sum that will have to be returned is owed.',
    explanation: 'It is a liability. Receipt does not prove that the conditions have been or will be fulfilled.',
    choices: [
      ['As income, as the money has been received', 'Took receipt as the test.', 'Assurance about the conditions is needed as well.', 'key'],
      ['As capital reserve, as it is for a new unit', 'Went straight to the kind of grant.', 'First ask whether a grant can be recorded at all.'],
      'As a liability, as the condition may not be met',
      ['As income for 60 of the 200 people, and the rest as a liability', 'Shared it by numbers.', 'All the money goes back if fewer than 200 are employed.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A company credited a subsidy of ₹ 30,00,000 to capital reserve. It was fixed at 15% of the investment in a new unit. Profits are low this year, and a director suggests paying a dividend from this reserve. What is the position under AS 12?',
    hints: ['Whose money does this subsidy stand in place of?'],
    working: 'The subsidy is in the nature of promoters’ contribution. It is treated like capital, not like profit.',
    explanation: 'The reserve cannot be distributed as dividend, and it cannot be moved to income as deferred income either.',
    choices: [
      'It can be neither paid as dividend nor taken to income',
      ['It can be paid as dividend, as it has been received in cash', 'Looked at the cash.', 'Cash in hand does not turn capital into profit.', 'key'],
      ['It can be paid as dividend after passing through profit', 'Took a detour.', 'AS 12 does not let it be treated as deferred income.'],
      ['It can be paid as dividend, but only to the promoters', 'Took the name of the grant word for word.', 'No dividend may be paid from it to anyone.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A machine costs ₹ 20,00,000 and a grant of ₹ 5,00,000 is kept as deferred income. Depreciation is by the reducing balance method at 20%. What are the depreciation and the release in the second year?',
    hints: ['Both fall in the same proportion.'],
    working: 'Machine: ₹ 16,00,000 × 20% = ₹ 3,20,000. Grant: ₹ 4,00,000 × 20% = ₹ 80,000.',
    explanation: 'The net charge is ₹ 2,40,000. The deduction method gives the same: ₹ 15,00,000 × 80% × 20%.',
    choices: [
      ['Depreciation ₹ 3,20,000 and release ₹ 1,00,000', 'Kept the release of the first year.', 'The release falls with depreciation.', 'key'],
      ['Depreciation ₹ 4,00,000 and release ₹ 1,00,000', 'Gave the figures of the first year.', 'In the second year the balances are 80% of the first.'],
      ['Depreciation ₹ 2,40,000 and release ₹ 80,000', 'Deducted the grant from the machine and released it as well.', 'Under this method the machine stays at full cost.'],
      'Depreciation ₹ 3,20,000 and release ₹ 80,000',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The state pays half the freight of a company in a hill district. Freight for the year was ₹ 12,00,000. By 31 March ₹ 4,00,000 of the subsidy had been received. The claim for the rest is in order and will be paid in May. What reaches the profit of this year?',
    hints: ['Match the subsidy with the freight, not with the cash.'],
    working: 'Half of ₹ 12,00,000 = ₹ 6,00,000. The ₹ 2,00,000 not yet received is a receivable.',
    explanation: 'The conditions are met and receipt is reasonably certain, so the full ₹ 6,00,000 goes with the freight of the year.',
    choices: [
      ['₹ 4,00,000, the sum received by 31 March', 'Went by cash.', 'Accounts are kept on the accrual basis.', 'key'],
      '₹ 6,00,000, of which ₹ 2,00,000 is receivable',
      ['₹ 2,00,000, the sum that is still to come', 'Counted only the claim.', 'The part received belongs to this year too.'],
      ['Nil, until the whole subsidy has been received', 'Waited for the last payment.', 'Reasonable assurance is enough.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'The state gives two companies like plots of land, free of cost, each worth ₹ 80,00,000. A follows AS 12 and B follows Ind AS 20. How may they record the land?',
    hints: ['One of the two sets allows a choice.'],
    working: 'AS 12: a non-monetary asset given free is recorded at a nominal value. Ind AS 20: fair value for the asset and the grant, or a nominal amount for both.',
    explanation: 'A has to use a nominal value. B may choose between ₹ 80,00,000 and a nominal amount.',
    choices: [
      ['Both have to use ₹ 80,00,000', 'Took fair value for both.', 'AS 12 does not allow it for an asset given free.', 'key'],
      ['A at ₹ 80,00,000, B at a nominal amount', 'Exchanged the two.', 'It is AS 12 that insists on the nominal value.'],
      'A at a nominal value, B at either of the two',
      ['Both have to use a nominal value', 'Forgot the choice under Ind AS 20.', 'Ind AS 20 allows fair value as well as a nominal amount.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from assurance to refund'),
  cardsLevel(T, 2, 'Cards: AS 12 point by point'),
  questionLevel(T, 3, 'recognition', 'What kind of grant is it?', 10, 0.8, { templateIds: ['A62.how-is-it-treated', 'A62.true-recognition', 'A62.match-terms', 'A62.tf-ind-as'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Two methods, step by step', 8, 0.7, { templateIds: ['A62.depreciation-with-the-grant-deducted', 'A62.grant-released-in-the-first-year', 'A62.book-value-after-two-years', 'A62.deferred-grant-with-reducing-balance'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Expenses and capital reserve', 10, 0.7, {
    templateIds: ['A62.pick-by-treatment', 'A62.grants-for-expenses', 'A62.grant-matched-with-training-cost', 'A62.true-capital-reserve', 'A62.credited-to-capital-reserve'],
    handwrittenIds: hwIds(T, 2, 4),
  }),
  questionLevel(T, 7, 'medium', 'Assets and refunds', 10, 0.7, {
    templateIds: ['A62.true-asset-grants', 'A62.refund-of-a-grant-for-expenses', 'A62.refund-under-ind-as', 'A62.book-value-after-a-refund', 'A62.depreciation-after-a-refund', 'A62.refund-under-the-deferred-method'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Government grant', definition: 'Help from the state in cash or kind for past or future compliance with conditions.' },
  { term: 'Reasonable assurance', definition: 'The degree of certainty about conditions and receipt that is needed before a grant is recorded.' },
  { term: 'Deferred government grant', definition: 'The part of a grant that waits to be matched with costs of later periods.' },
  { term: 'Deduction method', definition: 'Showing an asset at its cost less the grant received for it.' },
  { term: 'Promoters’ contribution', definition: 'A grant measured by the total investment in a project, with no repayment ordinarily expected.' },
  { term: 'Nominal value', definition: 'A token amount, such as ₹ 1, at which an asset given free is recorded.' },
  { term: 'Concessional rate', definition: 'A price below the market price, allowed by the state as a form of help.' },
  { term: 'Unamortised balance', definition: 'What is left in the deferred account after the yearly releases.' },
  { term: 'Extraordinary item', definition: 'Income or expense from events clearly distinct from ordinary activities, not expected to recur often. Under AS 5 it is shown separately.' },
  { term: 'Residual useful life', definition: 'The years of use that an asset still has.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M9',
    unitTitle: 'Accounting standards',
    title: 'AS 12: government grants',
    summary:
      'What a government grant is and when it is recorded, grants for depreciable assets by deduction and as deferred income, grants for expenses, for land and in kind, promoters’ contribution in capital reserve, the refund of a grant under each method, and the comparison with Ind AS 20.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
