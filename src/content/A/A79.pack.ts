/**
 * A79 Bank assets: income recognition, provisions and capital: the topic pack. When an advance stops performing, what happens to
 * its interest, the four classes and their provisions with and without a guarantee, and capital against risk-weighted assets.
 */
import { at, capitalRatio, doubtfulProvision, riskWeighted } from '@/engine/accounting/bankAccounts';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A79';

const concepts: Concept[] = [
  { id: 'c1', title: 'When an advance stops performing', oneLiner: 'Dues unpaid for more than 90 days, or an account out of order. It goes by borrower.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Interest: accrual or cash', oneLiner: 'Accrual while the loan performs. After that, only the cash received.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Sub-standard, doubtful and loss', oneLiner: 'Twelve months as sub-standard, then doubtful. A steep fall in security shortens the way.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Provisions on bad loans', oneLiner: '15% or 25% of a sub-standard loan. For a doubtful one, split off the secured part.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Security first, then the guarantee', oneLiner: 'A guarantee covers a part of what the security leaves open.', links: ['c4'] },
  { id: 'c6', title: 'Standard assets, net bad loans, charge', oneLiner: 'A small provision on sound loans too. The year is charged with what is missing.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Capital against risk', oneLiner: 'Tier 1 and Tier 2 capital as a percentage of assets weighted for risk.', links: ['c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Himadri Bank, in lakhs of rupees. */
export const HIMADRI = { standard: 40_000, sub: 600, bare: 200, d1: 400, d2: 300, loss: 50 } as const;
export const export1 = doubtfulProvision({ outstanding: 100, security: 40, cover: 50 }, 'oneToThree');
export const parts = [at(HIMADRI.standard, 0.4), at(HIMADRI.sub, 15), at(HIMADRI.bare, 25), at(HIMADRI.d1, 25), at(HIMADRI.d2, 40), HIMADRI.loss, export1.provision] as const;
export const needed = parts.reduce((s, x) => s + x, 0);
export const weighted = riskWeighted([{ amount: 5000, weight: 0 }, { amount: 4000, weight: 20 }, { amount: 8000, weight: 50 }, { amount: 30_000, weight: 100 }, { amount: 2400, weight: 100, conversion: 50 }]);
export const ratio = capitalRatio(2700 + 900, weighted);

const n = (x: number) => x.toLocaleString('en-IN');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Suppose the export credit of Himadri Bank had been doubtful for only eight months. What provision would it need?',
    hints: ['Only the rate on the secured part changes.'],
    working: 'Without cover: 100 − 40 = 60, less guarantee 30, leaves 30 at 100%. Secured: 40 × 25% = 10. Provision: ₹ 40 lakh.',
    explanation: 'Up to one year the secured part needs 25% in place of 40%.',
    choices: [
      ['₹ 46 lakh', 'Kept the rate of 40%.', 'That rate starts after one year in the doubtful class.', 'key'],
      ['₹ 25 lakh', 'Used 25% on the whole balance.', 'The part with neither security nor guarantee needs 100%.'],
      '₹ 40 lakh',
      ['₹ 30 lakh', 'Left out the secured part.', 'It needs 25%.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Himadri Bank, after the example, sells ₹ 1,000 lakh of its government securities and lends the money to companies. What are its risk-weighted assets then?',
    hints: ['One weight is nil, the other is 100%.'],
    working: '36,000 + 1,000 × 100% − 1,000 × 0% = ₹ 37,000 lakh.',
    explanation: 'Total assets stay the same, but risk rises, and the ratio falls from 10% to 9.73%.',
    choices: [
      ['₹ 36,000 lakh', 'Looked at total assets, which do not change.', 'The weight of the new asset is higher.', 'key'],
      '₹ 37,000 lakh',
      ['₹ 35,000 lakh', 'Deducted the securities sold.', 'They had a weight of nil, so nothing is deducted.'],
      ['₹ 38,000 lakh', 'Counted the change twice.', 'Only the new loans add to the weighted assets.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A loan that does not pay is not like other assets**',
      'Loans are the main asset of a bank. If interest is not paid, is it still income? And is the loan still worth what the books say? The Reserve Bank answers both questions with fixed rules, so that no bank can hide its bad loans. The rules below apply to commercial banks up to 31 March 2027.',
      '',
      '**When does an advance become non-performing?**',
      '- **Term loan or bill:** interest, an instalment or the bill is overdue for more than 90 days.',
      '- **Cash credit and overdraft:** the account is out of order. The balance stays above the limit or drawing power for 90 days, or there are no credits for 90 days, or the credits do not cover the interest of 90 days.',
      '- **Loans for growing crops:** two crop seasons for short duration crops, one for long duration crops.',
      '',
      'The class goes **by borrower**. If one loan is non-performing, all loans of that borrower are. Good security does not help. Advances against term deposits are exempt while the margin is adequate.',
      '',
      '**Interest**',
      'On a standard advance interest is income as it accrues. When the advance becomes non-performing, three things happen.',
      '- Interest credited earlier and not collected is **reversed**, that of past years too.',
      '- Further interest is only noted in a memorandum account.',
      '- From now on interest is income **when received**, and not if it was paid out of a new loan by the same bank.',
      '',
      'Some questions ask for the **interest suspense** method instead: the interest is debited to the borrower and credited to Interest Suspense Account, not to income. When the borrower pays a part, that part of the interest goes to income, and the lost part is set against the loan account.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Classes and provisions up to 31 March 2027',
      head: ['Class', 'When', 'Provision'],
      rows: [
        ['Standard', 'It performs', '0.25% farm credit, housing loans to individuals, micro and small enterprises; 1% commercial real estate (0.75% for its housing part); 0.40% others'],
        ['Sub-standard', 'Non-performing for up to 12 months', '15% of the balance; 25% if unsecured from the start, or 20% if it is also an infrastructure loan with an escrow account'],
        ['Doubtful', 'After 12 months as sub-standard', '100% of the part without security. Secured part: 25% up to 1 year, 40% for 1 to 3 years, 100% after that'],
        ['Loss', 'Known to be uncollectible, not yet written off', '100%, or write it off'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**A steep fall in security.** A non-performing loan may go straight to doubtful if its security has fallen below half of the value last assessed. If the security is worth less than 10% of the balance, the loan is a loss asset at once.',
      '',
      '**Guarantees.** For a doubtful advance covered by the Export Credit Guarantee Corporation or a credit guarantee trust, work in this order: balance, less security, less guarantee on the rest up to any limit. What is left needs 100%, and the secured part needs its own rate. A sub-standard advance gets no allowance for security or an export guarantee.',
      '',
      '**In the accounts.** Provisions on bad loans are deducted from advances in Schedule 9. Provisions on standard assets are not: they stand in Schedule 5. The year is charged only with what is missing: provision needed, less what is left of the old provision after write-offs.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: provisions of Himadri Bank',
    md: [
      'All figures are in ₹ lakh. The sub-standard and doubtful advances are secured except where the table says otherwise. The last line is an export credit of 100, doubtful for two years, with security of 40 and an export guarantee of 50%.',
      '',
      `For the export credit: 100 − 40 = 60 without security. Guarantee: 50% of 60 = ${export1.guaranteed}. So ${export1.bare} is left at 100%, and the secured 40 needs 40%, which is ${export1.onSecured}.`,
      `The bank needs ${n(needed)} in all. If it holds 420 after the write-offs of the year, ${n(needed - 420)} is charged under Provisions and Contingencies.`,
    ].join('\n'),
    table: {
      caption: 'Provisions needed (₹ lakh)',
      head: ['Class', 'Amount', 'Rate', 'Provision'],
      rows: [
        ['Standard, other loans', n(HIMADRI.standard), '0.40%', n(parts[0])],
        ['Sub-standard, secured', n(HIMADRI.sub), '15%', n(parts[1])],
        ['Sub-standard, unsecured from the start', n(HIMADRI.bare), '25%', n(parts[2])],
        ['Doubtful up to one year', n(HIMADRI.d1), '25%', n(parts[3])],
        ['Doubtful for one to three years', n(HIMADRI.d2), '40%', n(parts[4])],
        ['Loss', n(HIMADRI.loss), '100%', n(parts[5])],
        ['Export credit: 30 without cover, 40 secured', '100', '100% and 40%', n(parts[6])],
        ['Total', '—', '—', n(needed)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why reverse interest that is legally due?**',
      'The borrower still owes it, and the bank keeps a record of it. But profit can be paid out as dividend. A bank that counts unpaid interest as profit pays its shareholders with money that it never received, and that money comes from the depositors.',
      'The same thought explains provisions. If a loan of ₹ 100 lakh will probably bring back ₹ 40 lakh, the loss has already happened. Showing it now is honest. Waiting for the last court order would only push it into a later year.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Capital: the cushion for losses that nobody has seen yet**',
      'Provisions cover losses that are likely. Capital has to absorb the others. The more risk a bank takes, the more capital it needs, so each asset is multiplied by a **risk weight**: nil for cash and government securities, more for loans. Guarantees given are first turned into an amount of credit by a **conversion factor**.',
      '',
      '**Ratio = (Tier 1 + Tier 2) ÷ risk-weighted assets × 100**',
      '',
      '- **Common Equity Tier 1:** equity shares, their premium, statutory reserve and other free reserves.',
      '- **Additional Tier 1:** perpetual instruments that can bear losses while the bank goes on.',
      '- **Tier 2:** long-term subordinated debt, and general provisions up to a limit. Provisions on bad loans do not count.',
      '',
      'In December 2026 a commercial bank has to keep at least 5.5% in Common Equity Tier 1, 7% in Tier 1 and 9% in all, and a conservation buffer of 2.5% in Common Equity on top. A question gives the ratio and the weights to use.',
      '',
      'Himadri Bank has these assets in ₹ lakh: government securities 5,000 (0%), claims on banks 4,000 (20%), housing loans 8,000 (50%), loans to companies 30,000 (100%), and performance guarantees of 2,400 (conversion factor 50%, weight 100%).',
      `Risk-weighted assets: 0 + 800 + 4,000 + 30,000 + 1,200 = **${n(weighted)}**. With Tier 1 of 2,700 and Tier 2 of 900 the ratio is 3,600 ÷ 36,000 = **${ratio}%**.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**What changes on 1 April 2027**',
      'New directions of the Reserve Bank replace the fixed rates for commercial banks. Provisions will follow **expected credit losses** in three stages: losses of the next twelve months for sound loans, and losses over the whole life once the risk has clearly risen or the loan has gone bad. Minimum rates remain. The 90 days for a non-performing asset stay, and so do the names of its classes. For accounts up to 31 March 2027 use the table above. A question that names the classes and no date wants the same table.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Non-performing term loan', 'Interest or an instalment is overdue for more than 90 days.', 'Unpaid since 10 December: non-performing on 31 March.', 'Waiting for 180 days.'),
  card('c1', 'Cash credit out of order', 'For 90 days the balance is above the limit, or there are no credits, or credits do not cover the interest.', 'No credit since 5 December: out of order by 31 March.', 'Looking for an instalment. A running account has none.'),
  card('c1', 'Crop loans', 'Non-performing after two crop seasons for short duration crops, one for long duration crops.', 'Paddy: two seasons.', 'Using 90 days.'),
  card('c1', 'Class goes by borrower', 'One non-performing facility makes all facilities of that borrower non-performing.', 'Car loan paid on time, term loan overdue: both.', 'Classing each loan on its own.'),
  card('c2', 'Interest on a non-performing advance', 'Income only when it is received in cash from the borrower’s own money.', 'Due ₹ 50 lakh, received ₹ 8 lakh: income ₹ 8 lakh.', 'Accruing it and making a provision.'),
  card('c2', 'When an advance turns non-performing', 'Reverse all interest credited and not collected, of earlier years too. Note later interest in a memorandum account.', 'Credited 20 + 60, collected 10: reverse 70.', 'Reversing the current year only.'),
  card('c2', 'Interest Suspense Account', 'Holds doubtful interest that is debited to the borrower but not credited to income.', 'Part received: to income. Part lost: against the loan account.', 'Writing off lost interest as a bad debt.'),
  card('c3', 'Sub-standard asset', 'Non-performing for twelve months or less.', 'Overdue loan, bad for seven months.', 'Calling it doubtful because it is not paid.'),
  card('c3', 'Doubtful asset', 'It has been sub-standard for twelve months, or its security has fallen below half of the last assessed value.', 'Bad for twenty months, fully secured: doubtful.', 'Thinking that security keeps it sub-standard.'),
  card('c3', 'Loss asset', 'Known to be uncollectible, or with security below 10% of the balance, but not fully written off.', 'Security of 6% of the balance.', 'Waiting for three years.'),
  card('c4', 'Provision on a sub-standard advance', '15% of the whole balance. 25% if unsecured from the start.', '₹ 200 lakh secured: ₹ 30 lakh.', 'Deducting the security first.'),
  card('c4', 'Provision on a doubtful advance', '100% of the part without security. Secured part: 25%, 40% or 100% by its time as doubtful.', '100 with security 60, two years: 40 + 24 = 64.', 'Using one rate on the whole balance.'),
  card('c5', 'Order for a guaranteed doubtful advance', 'Balance less security, less guarantee on the rest. What is left needs 100%.', '100 − 40 = 60; 50% of 60 = 30; left 30.', 'Taking the guarantee on the whole balance.'),
  card('c5', 'Guarantee and a sub-standard advance', 'An export guarantee and security are ignored: 15% of the balance.', '₹ 80 lakh with 60% cover: ₹ 12 lakh.', 'Providing on the uncovered part only.'),
  card('c6', 'Provision on standard assets', 'Farm credit, small enterprises 0.25%; commercial real estate 1%; most others 0.40%. Up to 31 March 2027.', '₹ 10,000 lakh of other loans: ₹ 40 lakh.', 'Deducting it from advances. It stands in Schedule 5.'),
  card('c6', 'Net non-performing assets', 'Gross non-performing assets less provisions held on them. Net advances: gross advances less the same provisions.', '500 − 300 = 200.', 'Deducting provisions on standard assets.'),
  card('c6', 'Charge for provisions', 'Provision needed − (opening provision − write-offs).', '400 − (300 − 50) = 150.', 'Charging the whole provision needed.'),
  card('c7', 'Capital to risk-weighted assets ratio', '(Tier 1 + Tier 2) ÷ risk-weighted assets × 100.', '3,600 ÷ 36,000 = 10%.', 'Dividing by total assets.'),
  card('c7', 'Tier 1 and Tier 2', 'Tier 1: equity, free reserves and perpetual instruments. Tier 2: subordinated debt and general provisions within a limit.', 'Statutory reserve: Common Equity Tier 1.', 'Counting provisions for doubtful advances.'),
  card('c7', 'Off-balance items', 'Amount × conversion factor × risk weight.', 'Performance guarantee 2,400 × 50% × 100% = 1,200.', 'Leaving them out until the bank has to pay.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Interest of ₹ 9 lakh for the quarter to December 2025 was credited to income on a loan that became non-performing in February 2026. In March 2026 the borrower paid ₹ 4 lakh of it. No other interest is unpaid. Leave out interest that accrued from January. How much of the ₹ 9 lakh is income of 2025-26?',
    hints: ['Reverse first, then look at the cash.'],
    working: 'Credited 9, reversed 9 in February, received 4 in March: income ₹ 4 lakh.',
    explanation: 'For a non-performing advance the cash received decides.',
    choices: [
      ['₹ 9 lakh', 'Left the accrued interest in income.', 'What was not collected is reversed when the loan becomes non-performing.', 'key'],
      ['₹ 5 lakh', 'Took the part not received.', 'The part received is the income.'],
      '₹ 4 lakh',
      ['Nil', 'Took the reversal for the end of the matter.', 'Interest that comes in later is income when received.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A term loan has an instalment that fell due on 1 January 2026. It is still unpaid. On 31 March 2026 it has been overdue for 90 days, the due date included. How is it classed on that day?',
    conventions: ['Count the due date as the first day.'],
    hints: ['Is 90 days more than 90 days?'],
    working: 'January 31 + February 28 + March 31 = 90 days. The rule needs more than 90.',
    explanation: 'The loan becomes non-performing only on the next day if nothing is paid.',
    choices: [
      ['Sub-standard', 'Took 90 days as enough.', 'The dues have to be overdue for more than 90 days.', 'key'],
      ['Doubtful', 'Jumped over the first class.', 'Doubtful follows after twelve months as sub-standard.'],
      ['Loss', 'Took an unpaid instalment for a total loss.', 'Nothing shows that the loan cannot be collected.'],
      'Standard',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'An advance of ₹ 50 lakh became non-performing on 31 October 2024. Its security is worth ₹ 30 lakh and has kept its value. What provision is needed on 31 March 2026?',
    conventions: ['Doubtful advances: 100% of the part without security; on the secured part 25% up to one year, 40% for one to three years.'],
    hints: ['When did it become doubtful?'],
    working: 'Sub-standard for twelve months to 31 October 2025, so doubtful for five months. 20 × 100% + 30 × 25% = ₹ 27.5 lakh.',
    explanation: 'The time in the doubtful class starts only after the twelve months as sub-standard.',
    choices: [
      ['₹ 32 lakh', 'Counted the time from the day it became non-performing.', 'For seventeen months it has been non-performing, but doubtful for only five.', 'key'],
      ['₹ 7.5 lakh', 'Treated it as sub-standard.', 'Twelve months ended on 31 October 2025.'],
      '₹ 27.5 lakh',
      ['₹ 12.5 lakh', 'Used 25% on the whole balance.', 'The part without security needs 100%.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A bank had provisions of ₹ 80 lakh for bad loans on 1 April 2025. It wrote off loans of ₹ 30 lakh against them. At the end of the year it needs ₹ 95 lakh. What is charged to the Profit and Loss Account?',
    hints: ['What is left after the write-off?'],
    working: '95 − (80 − 30) = ₹ 45 lakh.',
    explanation: 'Provision for Bad Loans: opening 80, used 30, charged 45, closing 95.',
    choices: [
      ['₹ 15 lakh', 'Overlooked the write-off.', 'It used up ₹ 30 lakh of the provisions.', 'key'],
      '₹ 45 lakh',
      ['₹ 95 lakh', 'Charged the whole provision.', '₹ 50 lakh is still there.'],
      ['₹ 125 lakh', 'Added the write-off to the provision needed.', 'The ₹ 50 lakh that is left has to be deducted.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A bank has Tier 1 capital of ₹ 700 lakh, Tier 2 bonds of ₹ 150 lakh, and general provisions of ₹ 120 lakh. Risk-weighted assets are ₹ 8,000 lakh, all for credit risk. General provisions count in Tier 2 up to 1.25% of these assets. What is the ratio of total capital?',
    hints: ['How much of the general provisions may count?'],
    working: 'Limit: 8,000 × 1.25% = 100. Capital: 700 + 150 + 100 = 950. Ratio: 950 ÷ 8,000 = 11.875%, say 11.88%.',
    conventions: ['Round the ratio to two decimal places.'],
    explanation: 'The remaining ₹ 20 lakh of general provisions stays outside the capital.',
    choices: [
      ['12.13%', 'Counted all general provisions.', 'Only ₹ 100 lakh fits under the limit.', 'key'],
      ['10.63%', 'Left out the general provisions.', 'They count up to the limit.'],
      ['8.75%', 'Took Tier 1 only.', 'Total capital includes Tier 2.'],
      '11.88%',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: when a loan goes bad'),
  cardsLevel(T, 2, 'Cards: classes, rates and capital'),
  questionLevel(T, 3, 'recognition', 'Know the classes', 10, 0.8, { templateIds: ['A79.match-signs-of-a-bad-loan', 'A79.class-of-an-advance', 'A79.match-provision-rates', 'A79.what-to-do-with-interest', 'A79.tf-guarantees-and-security'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A79.interest-to-recognise', 'A79.provision-on-sub-standard-advances', 'A79.provision-on-standard-advances', 'A79.provision-coverage-ratio', 'A79.risk-weighted-assets'] }),
  questionLevel(T, 5, 'guided', 'Provisions, step by step', 8, 0.7, { templateIds: ['A79.provision-on-a-doubtful-advance', 'A79.provision-with-an-export-guarantee', 'A79.charge-for-the-year', 'A79.interest-to-reverse'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rules on income and classes', 10, 0.7, { templateIds: ['A79.pick-a-non-performing-account', 'A79.statements-on-interest-income', 'A79.true-on-the-classes', 'A79.true-on-provisions', 'A79.true-on-standard-assets'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 7, 'medium', 'Provisions and capital', 10, 0.7, { templateIds: ['A79.provision-with-an-export-guarantee', 'A79.charge-for-the-year', 'A79.risk-weight-outside-the-balance-sheet', 'A79.capital-to-risk-weighted-assets', 'A79.tier-of-capital'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Non-performing asset', definition: 'An asset that no longer earns income for the bank, in most cases because dues are unpaid for more than 90 days.' },
  { term: 'Out of order', definition: 'State of a cash credit or overdraft that is above its limit for 90 days, or has no credits, or too few to cover the interest of 90 days.' },
  { term: 'Overdue', definition: 'Not paid on the due date that the bank has fixed.' },
  { term: 'Drawing power', definition: 'The amount a borrower may draw at a time, worked out from the stock and debts that secure the account.' },
  { term: 'Standard asset', definition: 'An advance that performs and carries no more than normal risk.' },
  { term: 'Sub-standard asset', definition: 'An asset that has been non-performing for twelve months or less.' },
  { term: 'Doubtful asset', definition: 'An asset that has been sub-standard for twelve months, or whose security has lost more than half of its value.' },
  { term: 'Loss asset', definition: 'An asset that is known to be uncollectible but has not been written off in full.' },
  { term: 'Unsecured exposure', definition: 'An advance whose security was worth not more than 10% of it from the start.' },
  { term: 'Memorandum account', definition: 'A record outside the books of account. Here it holds interest that a defaulting borrower owes but the bank does not count.' },
  { term: 'Provisioning coverage ratio', definition: 'Provisions for bad loans as a percentage of gross non-performing assets.' },
  { term: 'Risk weight', definition: 'The percentage of an asset that counts when the capital of a bank is measured.' },
  { term: 'Credit conversion factor', definition: 'The percentage of an undertaking outside the Balance Sheet that counts as credit.' },
  { term: 'Tier 1 capital', definition: 'Capital that bears losses while the bank goes on: equity, free reserves and perpetual instruments.' },
  { term: 'Tier 2 capital', definition: 'Capital that bears losses if the bank fails: long-term subordinated debt and general provisions within a limit.' },
  { term: 'Expected credit loss', definition: 'The loss that a lender expects on average, worked out in advance. Commercial banks provide for it from 1 April 2027.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M4',
    unitTitle: 'Accounts of banking, electricity and insurance companies',
    title: 'Bank assets: income recognition, provisions and capital',
    summary:
      'When a loan becomes non-performing and what then happens to its interest. The four classes of advances and the provision for each, with security and guarantees. The charge for the year, net bad loans, and how much capital a bank needs for the risks it takes.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
