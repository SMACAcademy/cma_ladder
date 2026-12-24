/**
 * A59 GAAP, accounting standards and Ind AS, with AS 1: the topic pack. Who sets the standards, who applies which
 * set, convergence, the three assumptions, choosing, disclosing and changing policies, and the Ind AS comparison.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A59';

const concepts: Concept[] = [
  { id: 'c1', title: 'GAAP, and who sets the standards', oneLiner: 'ICAI recommends, NFRA examines, and the Central Government prescribes for companies.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Relief for small companies and entities', oneLiner: 'An SMC follows AS with some relief: turnover to ₹ 250 crore, borrowings to ₹ 50 crore.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Ind AS: convergence, not adoption', oneLiner: 'Ind AS stay close to IFRS, with a few differences for India.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Who applies Ind AS, and since when', oneLiner: 'Listing on the main board, or a net worth of ₹ 250 crore, brings a company in for good.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'The three fundamental assumptions', oneLiner: 'Going concern, consistency and accrual. Say so only if one is not followed.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Choosing accounting policies', oneLiner: 'Prudence, substance over form and materiality, all for a true and fair view.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Disclosing and changing policies', oneLiner: 'Disclose all significant policies in one place, and the effect of a material change.', links: ['c5', 'c6', 'c8'] },
  { id: 'c8', title: 'Compared with Ind AS', oneLiner: 'Ind AS look back and restate. AS put the effect in this year’s accounts.', links: ['c3', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Devagiri Ltd, 2026-27. */
export const CASE = { draft: 32_00_000, fifo: 8_40_000, average: 7_90_000, machine: 10_00_000, life: 10, used: 4, left: 4, rent: 40_000 } as const;
export const stockEffect = CASE.fifo - CASE.average;
export const oldCharge = CASE.machine / CASE.life;
export const newCharge = (CASE.machine - CASE.used * oldCharge) / CASE.left;
export const beforePrior = CASE.draft - stockEffect - (newCharge - oldCharge);
export const final = beforePrior - CASE.rent;
const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Devagiri Ltd is not listed and belongs to no group. It is a manufacturing company. Its net worth was ₹ 190 crore on 31 March 2025 and ₹ 258 crore on 31 March 2026. Which standards does it apply for 2026-27?',
    hints: ['The test is made at the end of a year. When do Ind AS follow?'],
    working: 'Net worth on 31 March 2026: ₹ 258 crore, above the limit of ₹ 250 crore.',
    explanation: 'Ind AS, from 2026-27, with figures of 2025-26 for comparison. There is no way back later.',
    choices: [
      ['AS, as it is not a listed company', 'Looked at the listing only.', 'An unlisted company comes in through its net worth.', 'key'],
      ['AS for one more year, and then Ind AS', 'Waited for a second test.', 'Ind AS follow in the very next year.'],
      'Ind AS, as its net worth has passed the limit',
      ['IFRS, as its net worth is above ₹ 250 crore', 'Mixed up two sets of standards.', 'Companies in India apply the notified Ind AS.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In 2027-28 Devagiri Ltd puts its provision for doubtful debts at 5% of debtors, against 3% before, since two large customers have failed. The accountant writes: “change of accounting policy”. What is wrong?',
    hints: ['Has the method changed, or the judgement?'],
    working: 'A provision for doubtful debts is a judgement about the future. New facts have come to light.',
    explanation: 'It is a change of estimate. It affects this year and later years, and its effect is disclosed if it is material.',
    choices: [
      ['Nothing, as the percentage is a policy of the company', 'Took a figure for a principle.', 'The policy is to provide for doubtful debts. The percentage is an estimate.', 'key'],
      'It is a change of estimate, since the facts have changed',
      ['It is an error of earlier years, to be put right now', 'Judged the past by later facts.', 'The 3% was right on what was known then.'],
      ['It should not be done, as consistency forbids any change', 'Stretched consistency.', 'Consistency is about policies. Estimates follow the facts.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why do accounts need common rules?**',
      'If every business chose its own way of measuring profit, no two accounts could be compared. So there are **Generally Accepted Accounting Principles (GAAP)**: the whole body of rules, standards and accepted practices. **Accounting standards** are its firmest part. They say when an item is recognised, at what amount, and how it is presented and disclosed. If a law and a standard differ, the law prevails.',
      '',
      '**Who sets them in India?**',
      '- **ICAI**, through its Accounting Standards Board, prepares and recommends them.',
      '- **NFRA** examines the recommendations made for companies.',
      '- **The Central Government** prescribes them for companies, under section 133 of the Companies Act, 2013.',
      '- For firms, sole traders and others, ICAI issues the standards itself.',
      '',
      '**Two sets are in force side by side:**',
      '- **AS**, by the Companies (Accounting Standards) Rules, 2021, for companies outside the Ind AS road map.',
      '- **Ind AS**, by the Companies (Indian Accounting Standards) Rules, 2015. They are **converged** with IFRS, the standards of the IASB. That means close to them, with some differences kept for India, called **carve-outs**. Taking IFRS over without change would be **adoption**.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Who must apply Ind AS (position in December 2026)',
      head: ['Kind of company', 'Net worth', 'Since'],
      rows: [
        ['Listed on the main board, or not listed', '₹ 500 crore or more', '1 April 2016'],
        ['Listed on the main board', 'Any', '1 April 2017'],
        ['Not listed', '₹ 250 crore or more', '1 April 2017'],
        ['NBFC, listed or not', '₹ 500 crore or more', '1 April 2018'],
        ['NBFC, listed', 'Below ₹ 500 crore', '1 April 2019'],
        ['NBFC, not listed', '₹ 250 crore or more', '1 April 2019'],
        ['Insurer', 'Any', '1 April 2026, or a year later if the regulator has agreed'],
        ['Scheduled commercial bank', 'Any', 'Put off until further notice'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Four more rules of the road map',
    steps: [
      { title: 'The group comes too', md: 'Holding companies, subsidiaries, joint ventures and associates of a covered company apply Ind AS as well.' },
      { title: 'The next year, with comparatives', md: 'A company that first meets the limit on 31 March applies Ind AS from the year that begins the next day.' },
      { title: 'No way back', md: 'Once applied, by duty or by choice, Ind AS are applied for ever. Other companies may choose them freely, but an NBFC below ₹ 250 crore may not.' },
      { title: 'What counts as a listing', md: 'Shares or debt securities, in India or abroad, already listed or in the process of being listed. A listing on an SME exchange does not count.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Relief for the small**',
      'A company that follows AS may be a **small and medium-sized company (SMC)**. Since 1 April 2021 it is one that:',
      '- is not listed or about to be listed, and is not a bank, financial institution or insurer;',
      '- had a turnover, without other income, of up to ₹ 250 crore in the year before;',
      '- had borrowings of up to ₹ 50 crore at any time in that year;',
      '- is not a holding company or subsidiary of a company that is not an SMC.',
      '',
      'It says in a note that it is an SMC. A company that newly falls within the limits waits two consecutive years for the relief.',
      '',
      'For entities that are **not companies**, ICAI has had two classes since 1 April 2024. An **MSME** has the same limits and some relief. A **Large** entity follows all the standards in full.',
      '',
      '**AS 1: what lies beneath every set of accounts**',
      '- **Going concern:** the business will go on.',
      '- **Consistency:** the policies stay the same from period to period.',
      '- **Accrual:** income and costs belong to the period in which they are earned or incurred.',
      '',
      'Readers take these three for granted. They are disclosed only if one of them is **not** followed. When policies are chosen, the aim is a **true and fair view**. Three considerations serve it: **prudence**, **substance over form** and **materiality**.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three changes in one year',
    md: [
      `Devagiri Ltd follows AS. Its draft profit for 2026-27 is ${r(CASE.draft)}. Three things have come up.`,
      `- **A policy:** the cost of goods will be found by weighted average in place of FIFO, as this gives a more appropriate presentation. The closing stock is ${r(CASE.average)} in place of ${r(CASE.fifo)}.`,
      `- **An estimate:** a machine bought for ${r(CASE.machine)} has been used for ${CASE.used} of its ${CASE.life} years. It is now expected to last ${CASE.left} years more, and not 6. The charge is ${r(CASE.machine - CASE.used * oldCharge)} ÷ ${CASE.left} = ${r(newCharge)}, in place of ${r(oldCharge)}.`,
      `- **An omission:** rent of ${r(CASE.rent)} for 2025-26 was left out of the books. This is a **prior period item**.`,
      '',
      `The notes state the new policy, and that it has reduced the profit and the inventories by ${r(stockEffect)}. They also give the effect of the new life of the machine. The old accounts are not reopened.`,
    ].join('\n'),
    table: {
      caption: 'Profit for 2026-27',
      head: ['Item', '₹'],
      rows: [
        ['Draft profit', n(CASE.draft)],
        ['Less: Lower closing stock', `−${n(stockEffect)}`],
        ['Less: Extra depreciation', `−${n(newCharge - oldCharge)}`],
        ['Profit before prior period item', n(beforePrior)],
        ['Less: Rent of 2025-26, shown separately', `−${n(CASE.rent)}`],
        ['Profit for the year', n(final)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'AS 1 and AS 5 compared with Ind AS',
      head: ['Point', 'AS', 'Ind AS'],
      rows: [
        ['What is disclosed', 'All significant accounting policies', 'Material accounting policy information'],
        ['Statement of compliance', 'An SMC says that it is one', 'Every company states that it complies with Ind AS'],
        ['Voluntary change of policy', 'Effect disclosed in the year of the change', 'Earlier figures restated, where practicable'],
        ['Error of an earlier year', 'Shown separately in this year’s profit and loss', 'Earlier figures restated, if material'],
        ['Extraordinary items', 'Shown separately', 'Not allowed by Ind AS 1'],
        ['Where the rules stand', 'AS 1 and AS 5', 'Ind AS 1 and Ind AS 8. For years beginning on or after 1 April 2027, Ind AS 118 replaces Ind AS 1, and the rules on disclosing policies move to Ind AS 8'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why say how you count, and not just give the count?**',
      'Suppose two friends tell you their walking distance for the week. One counts only the walks in the park. The other counts every step in the house as well. The numbers mean nothing until you know how each was counted.',
      'It is the same with profit. A company that uses FIFO and one that uses weighted average can hold the same goods and show different profits. **The policy is part of the figure.** That is why AS 1 wants the policies in one place, as a part of the statements.',
      '**And why can a note not cure a wrong method?** A friend who counts bus rides as walking does not become right by telling you so.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'GAAP in one sentence', 'The whole body of accepted accounting rules, standards and practices.', 'Law, accounting standards and long practice together.', 'Taking it for one single law.'),
  card('c1', 'Standards for companies: three steps', 'ICAI recommends, NFRA examines, the Central Government prescribes (section 133, Companies Act, 2013).', 'The change of March 2026 to AS 22 came by a notification of the Government.', 'Saying that ICAI makes them binding on companies.'),
  card('c1', 'A law against a standard', 'The law prevails.', 'If a law asks for another treatment, the accounts follow the law.', 'Following the standard against the law.'),
  card('c2', 'Limits of an SMC (since 1 April 2021)', 'Turnover without other income to ₹ 250 crore, and borrowings to ₹ 50 crore at any time in the year before.', 'Turnover ₹ 240 crore, other income ₹ 30 crore: within the limit.', 'Testing borrowings on the last day only.'),
  card('c2', 'Who can never be an SMC', 'A listed company, a bank, a financial institution, an insurer, or a holding company or subsidiary of a company that is not an SMC.', 'A tiny subsidiary of a listed company.', 'Judging by size alone.'),
  card('c2', 'Entities that are not companies (since 1 April 2024)', 'Two classes: MSME, with the limits of an SMC and some relief, and Large, with none.', 'A firm with a turnover of ₹ 300 crore is Large.', 'Using the four levels that applied before.'),
  card('c3', 'Convergence and adoption', 'Convergence: national standards close to IFRS, with some differences. Adoption: IFRS as issued.', 'India has converged through Ind AS.', 'Saying that India has adopted IFRS.'),
  card('c4', 'Ind AS for a company that is not listed', 'Net worth of ₹ 250 crore or more. In force since 1 April 2017. NBFCs came in later.', 'Net worth ₹ 258 crore on 31 March 2026: Ind AS from 2026-27.', 'Looking at turnover.'),
  card('c4', 'Ind AS for a company on the main board', 'At any net worth, since 1 April 2017.', 'A listed company with a net worth of ₹ 35 crore.', 'Using the limit of ₹ 250 crore.'),
  card('c4', 'Ind AS for insurers and banks (December 2026)', 'Insurers: from 1 April 2026, or a year later if their regulator has agreed. Banks: put off until further notice.', 'An insurer given a year more begins on 1 April 2027.', 'Applying the net worth limits to them.'),
  card('c4', 'Going back from Ind AS to AS', 'Not possible, even if the company falls below the limit or chose Ind AS freely.', 'Net worth falls to ₹ 140 crore: Ind AS go on.', 'Testing the limit again each year.'),
  card('c5', 'Three fundamental accounting assumptions', 'Going concern, consistency, accrual.', 'Wages of March paid in April are a cost of March: accrual.', 'Counting prudence among them.'),
  card('c5', 'When a fundamental assumption is disclosed', 'Only when it is not followed.', 'A company that will be closed says that it is not a going concern.', 'Stating all three every year as a duty.'),
  card('c6', 'Prudence', 'Profits are not anticipated. Known losses and liabilities are provided for, on a best estimate if need be.', 'Damages likely at ₹ 5,00,000: provide now.', 'Using it to make hidden reserves.'),
  card('c6', 'Substance over form', 'A transaction is treated by what it really is, and not merely by its legal form.', 'A sale with a duty to buy back at a higher price is a loan.', 'Waiting for the legal title.'),
  card('c6', 'Materiality', 'An item is material if knowledge of it might influence a reader’s decisions.', 'An unlawful loan of ₹ 3,00,000 to a director.', 'Judging by size alone.'),
  card('c7', 'What AS 1 asks for', 'All significant accounting policies, disclosed as a part of the statements, normally in one place.', 'A note headed “Accounting policies”.', 'Thinking that a note can cure a wrong treatment.'),
  card('c7', 'Change of policy or of estimate?', 'Policy: a principle or method. Estimate: a judgement made afresh on new facts. In doubt, it is an estimate.', 'FIFO to weighted average: policy. Life from ten years to seven: estimate.', 'Calling a new life of an asset a change of policy.'),
  card('c8', 'A voluntary change of policy under Ind AS 8', 'Applied to earlier periods as well, where practicable. The comparative figures are restated.', 'The opening balances change as if the policy had always been there.', 'Charging the whole effect to this year.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A student writes: “Accounting standards for companies in India are made binding by ICAI.” How should this be corrected?',
    hints: ['Who has the power under section 133 of the Companies Act, 2013?'],
    working: 'ICAI recommends. NFRA examines and advises. The Central Government prescribes.',
    explanation: 'For companies, the binding step is a notification of the Central Government.',
    choices: [
      ['No correction is needed', 'Took the framer of the standards for the lawmaker.', 'A recommendation of ICAI does not bind companies by itself.', 'key'],
      ['They are made binding by the IASB', 'Took the source of IFRS for an Indian lawmaker.', 'The IASB has no power over companies in India.'],
      'They are made binding by the Central Government',
      ['They are made binding by each stock exchange', 'Looked to the exchanges.', 'Most companies are not even listed.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A company’s notes list its policies, but say nothing about going concern, consistency and accrual. All three have been followed. Has the company broken AS 1?',
    hints: ['When are the fundamental assumptions disclosed?'],
    working: 'Their acceptance and use are assumed. Disclosure is necessary only if they are not followed.',
    explanation: 'No. Silence tells the reader that all three have been followed.',
    choices: [
      'No, as they are disclosed only when not followed',
      ['Yes, as all three must be stated every year', 'Took them for ordinary policies.', 'Readers take them for granted.', 'key'],
      ['Yes, as accrual at least must always be stated', 'Singled one out.', 'The rule is the same for all three.'],
      ['No, as AS 1 does not mention them at all', 'Overlooked a part of AS 1.', 'AS 1 names them, and says when they are disclosed.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In 2026-27 a company changes a policy. The change has no material effect this year, but is expected to raise costs greatly from 2028-29. What does AS 1 ask for?',
    hints: ['Would a reader want to be warned?'],
    working: 'No material effect now, but one reasonably expected later: disclose the fact of the change in the year of the change.',
    explanation: 'The fact of the change is disclosed in 2026-27.',
    choices: [
      ['Nothing now, and a disclosure in 2028-29', 'Waited for the effect.', 'The disclosure belongs to the year in which the change is made.', 'key'],
      ['Nothing at all, as the effect is not material', 'Looked at this year only.', 'A material effect is expected in later years.'],
      ['A provision now for the higher costs from 2028-29', 'Mixed up disclosure and provision.', 'Costs of later years are not costs of this one.'],
      'The fact of the change, disclosed in 2026-27',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A manufacturing company is not listed and belongs to no group. In 2025-26 its turnover was ₹ 245 crore and its other income ₹ 12 crore. Its borrowings rose to ₹ 58 crore in August 2025, and were ₹ 30 crore on 31 March 2026. Is it an SMC for 2026-27?',
    hints: ['Test the two limits one by one.'],
    working: 'Turnover ₹ 245 crore: within ₹ 250 crore. Borrowings ₹ 58 crore at one time: above ₹ 50 crore.',
    explanation: 'No. The limit on borrowings holds at any time in the year before. The turnover is within its limit, since other income is left out.',
    choices: [
      ['Yes, as both limits were met on 31 March 2026', 'Tested the borrowings on the last day only.', 'They were above ₹ 50 crore in August 2025.', 'key'],
      ['No, as its turnover with other income is above ₹ 250 crore', 'Counted other income.', 'Turnover is taken without it. The company fails on another ground.'],
      'No, as its borrowings were above ₹ 50 crore in the year',
      ['Yes, as its average borrowings were below ₹ 50 crore', 'Took an average.', 'The highest amount in the year decides.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Two companies change from FIFO to weighted average in 2026-27, for a more appropriate presentation. One follows AS and the other Ind AS. How do the figures shown for 2025-26 differ?',
    hints: ['Which set looks back?'],
    working: 'AS 5 with AS 1: effect disclosed in 2026-27. Ind AS 8: earlier periods restated, where practicable.',
    explanation: 'The company under Ind AS shows 2025-26 as if weighted average had been used then. The other leaves 2025-26 as it was.',
    choices: [
      ['Both restate 2025-26, as readers need to compare', 'Used the rule of Ind AS 8 for both.', 'AS ask for the effect to be disclosed, and do not restate the past.', 'key'],
      'Only the company under Ind AS restates 2025-26',
      ['Only the company under AS restates 2025-26', 'Exchanged the two sets.', 'It is Ind AS 8 that looks back.'],
      ['Neither restates 2025-26, as those accounts are closed', 'Used the rule of AS for both.', 'Under Ind AS the comparative figures are restated.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the rules behind the figures'),
  cardsLevel(T, 2, 'Cards: standards, Ind AS and AS 1'),
  questionLevel(T, 3, 'recognition', 'Who, and which assumption?', 10, 0.8, { templateIds: ['A59.which-body', 'A59.which-assumption', 'A59.match-terms', 'A59.tf-ind-as'], handwrittenIds: hwIds(T, 1, 2) }),
  questionLevel(T, 4, 'practice', 'First questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Tests of size, and accrual, step by step', 8, 0.7, { templateIds: ['A59.which-is-a-small-company', 'A59.cost-on-the-accrual-basis', 'A59.what-prudence-records', 'A59.true-smc'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Choosing and changing policies', 10, 0.7, {
    templateIds: ['A59.choosing-a-policy', 'A59.policy-estimate-or-error', 'A59.true-disclosure', 'A59.effect-of-a-new-stock-formula', 'A59.pick-by-assumption'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Which set of standards?', 10, 0.7, {
    templateIds: ['A59.true-road-map', 'A59.true-convergence', 'A59.which-is-a-small-company', 'A59.does-ind-as-apply', 'A59.net-worth-for-the-test'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'GAAP', definition: 'Generally Accepted Accounting Principles: the whole body of accepted accounting rules, standards and practices.' },
  { term: 'Accounting standard', definition: 'A written rule on how a kind of item is recognised, measured, presented and disclosed.' },
  { term: 'Ind AS', definition: 'Indian Accounting Standards, notified for companies and converged with IFRS.' },
  { term: 'IFRS', definition: 'International Financial Reporting Standards, issued by the IASB.' },
  { term: 'Convergence', definition: 'Bringing national standards close to IFRS, while keeping some differences.' },
  { term: 'Carve-out', definition: 'A point on which Ind AS departs from IFRS.' },
  { term: 'NFRA', definition: 'National Financial Reporting Authority: advises on standards for companies and monitors compliance.' },
  { term: 'SMC', definition: 'Small and medium-sized company, which has some relief from the accounting standards.' },
  { term: 'Net worth', definition: 'Share capital, securities premium and reserves made out of profits, less losses and expenditure not written off. Revaluation reserves are left out.' },
  { term: 'Accounting policies', definition: 'The accounting principles that a business has chosen, and its methods of applying them.' },
  { term: 'Accounting estimate', definition: 'A judged figure, such as the life of a machine, based on the latest facts.' },
  { term: 'Prior period item', definition: 'Income or expense of this year that comes from an error or omission in the accounts of earlier years.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M9',
    unitTitle: 'Accounting standards',
    title: 'GAAP, accounting standards and Ind AS; AS 1 on accounting policies',
    summary:
      'What GAAP and accounting standards are and who sets them in India, relief for small companies and other entities, convergence with IFRS, who applies Ind AS and since when, the three fundamental assumptions, how policies are chosen, disclosed and changed under AS 1 and AS 5, and the comparison with Ind AS.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
