/**
 * A81 Accounts of a general insurance company: the topic pack. Net premium and premium earned, the reserve for unexpired risk,
 * claims incurred, commission and reinsurance, the Revenue Accounts and what follows them.
 */
import { claimsIncurred, netOfReinsurance, premiumEarned, unearnedPremium } from '@/engine/accounting/insuranceAccounts';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A81';

const concepts: Concept[] = [
  { id: 'c1', title: 'The business and its accounts', oneLiner: 'Cover for a year against loss. One Revenue Account each for fire, marine and miscellaneous.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Net premium and reinsurance', oneLiner: 'Direct premium, plus reinsurance accepted, less reinsurance ceded.', links: ['c1', 'c3', 'c5'] },
  { id: 'c3', title: 'Reserve for unexpired risk', oneLiner: 'Premium for cover after the year end is kept back. The old reserve is set free.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Claims incurred', oneLiner: 'Losses of the year with their costs, whether paid or not, less what reinsurers bear.', links: ['c2', 'c6'] },
  { id: 'c5', title: 'Commission and expenses', oneLiner: 'Commission goes to whoever brings the business. Ceded business brings it in.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Revenue Account and operating profit', oneLiner: 'Premium earned and income on policy funds, less claims, commission and expenses.', links: ['c3', 'c4', 'c5', 'c7'] },
  { id: 'c7', title: 'Profit and Loss Account, Balance Sheet', oneLiner: 'Results of all classes, income of the shareholders’ funds, then tax.', links: ['c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Fire department of Suraksha General, in lakhs of rupees. */
export const S = { direct: 1100, accepted: 180, ceded: 280, opening: 440, paid: 420, accClaims: 60, recovered: 90, fees: 10, oc: 70, cc: 100, commission: 110, accCom: 18, cedCom: 28, expenses: 150, interest: 60 } as const;
export const net = netOfReinsurance(S);
export const closing = net / 2;
export const earned = premiumEarned(net, { opening: S.opening, closing });
export const claims = claimsIncurred(S.paid + S.accClaims - S.recovered + S.fees, { opening: S.oc, closing: S.cc });
export const commission = S.commission + S.accCom - S.cedCom;
export const profit = earned + S.interest - claims - commission - S.expenses;
/** A policy of ₹ 73,000 with 146 days to run. */
export const byDays = unearnedPremium(73_000, 146);

const n = (x: number) => x.toLocaleString('en-IN');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Suppose Suraksha General also decided to keep an additional reserve of 10% of the net premium on 31 March 2026. What would the operating profit of the fire department be?',
    hints: ['The reserve keeps back more of the premium.'],
    working: 'Additional reserve: 1,000 × 10% = 100. Profit: 320 − 100 = ₹ 220 lakh.',
    explanation: 'The ₹ 100 lakh is not lost. It becomes income of the next year.',
    choices: [
      ['₹ 420 lakh', 'Added the additional reserve.', 'A larger closing reserve lowers premium earned.', 'key'],
      '₹ 220 lakh',
      ['₹ 270 lakh', 'Worked 10% on the closing reserve of 500.', 'The percentage is of the net premium.'],
      ['₹ 320 lakh', 'Thought that a reserve does not touch the profit.', 'This reserve is charged in the Revenue Account.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'Why are the surveyors’ fees of ₹ 10 lakh added to the claims of the fire department, and not to its operating expenses?',
    hints: ['What caused the fees?'],
    working: 'Fees that arise from claims are a part of claims incurred.',
    explanation: 'Without the fire there would have been no survey.',
    choices: [
      ['They are paid by the reinsurers', 'Thought of reinsurance.', 'The insurer pays them itself.', 'key'],
      ['They are too small for a line of their own', 'Looked at the size.', 'The nature of the cost decides.'],
      'They arise directly from the claims',
      ['They are paid to people outside the company', 'Looked at who is paid.', 'Auditors come from outside too, and their fee is an operating expense.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The price comes first, the cost later**',
      'A factory knows the cost of its goods before it sells them. An insurer sells cover for a year at a fixed price and learns the cost only when losses happen. So two questions stand behind all its accounts. How much of the premium is for this year? And which losses belong to this year?',
      '',
      '**Classes of business.** General insurance is everything except life insurance. Its accounts have three classes, each with a **Revenue Account** of its own: **fire**, **marine** (ships and goods on their way) and **miscellaneous** (motor, health, burglary and the rest).',
      '',
      '**Principles of the contract**',
      '- **Utmost good faith.** Both sides have to state all facts that matter. A customer who hides one may lose the cover.',
      '- **Insurable interest.** Only someone who would lose by the event may insure against it.',
      '- **Indemnity.** The insurer makes good the loss and no more. Life insurance is different, as it pays a fixed sum.',
      '- **Subrogation.** After paying, the insurer takes over the rights of the customer against whoever caused the loss.',
      '- **Contribution.** If two insurers cover the same loss, they share it.',
      '- **Proximate cause.** The insurer looks at the cause that really led to the loss. It pays only if the policy covers this cause.',
      '- **Mitigation of loss.** Customers have to keep the loss small, as if they were not insured.',
      '',
      '**Reinsurance.** An insurer may find a risk too large. It passes a part of it on to another insurer, with a part of the premium. For the first insurer this is **reinsurance ceded**. For the second it is **reinsurance accepted**. The second bears its share of each loss, and pays the first a commission for the business.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Net figures in the Revenue Account',
      head: ['Line', 'Direct business', 'Reinsurance accepted', 'Reinsurance ceded'],
      rows: [
        ['Premium', 'Add', 'Add', 'Deduct'],
        ['Claims', 'Add', 'Add', 'Deduct what is recovered'],
        ['Commission', 'Add what is paid', 'Add what is paid', 'Deduct what is received'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Premium earned**',
      'Policies are sold all through the year and run for twelve months. On 31 March many of them still have months to go. Premium for that time is kept back in the **reserve for unexpired risk**.',
      '',
      '**Premium earned = net premium + opening reserve − closing reserve**',
      '',
      'There are two ways to find the reserve. One takes a **percentage** of the net premium, for instance 50%, and 100% for marine hull. A question gives the percentage. The other goes **by days**, policy by policy: premium × days still to run ÷ 365.',
      `A policy of ₹ 73,000 with 146 days to run has an unearned premium of 73,000 × 146 ÷ 365 = ₹ ${n(byDays)}.`,
      '',
      'The management may keep an **additional reserve** on top. It is treated in the same way. Make one only if the question asks for it.',
      '',
      'In the books only the **change** is entered. A rise from 440 to 500: Fire Revenue Account Dr. 60, to Reserve for Unexpired Risk 60. A fall is entered the other way round.',
      '',
      '**Claims incurred**',
      '**Claims incurred = net claims paid + claims outstanding at the end − claims outstanding at the start**',
      '- Claims that have been reported count, even if the insurer has not accepted them yet.',
      '- Losses that have happened and have not been reported are estimated and added.',
      '- Fees of surveyors and lawyers for claims are a part of claims.',
      '- Salvage and the share of reinsurers are deducted.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Fire Revenue Account of Suraksha General',
    md: [
      'All figures are in ₹ lakh. Premium: direct 1,100, accepted 180, ceded 280. The reserve for unexpired risk was 440 on 1 April 2025 and is to be 50% of the net premium. Claims paid: direct 420, on reinsurance accepted 60, recovered from reinsurers 90, surveyors’ fees 10. Net claims outstanding: 70 at the start, 100 at the end. Commission: agents 110, accepted 18, received on ceded business 28. Expenses 150. Interest on the policyholders’ funds 60.',
      '',
      `Net premium: 1,100 + 180 − 280 = ${n(net)}. Premium earned: ${n(net)} + 440 − ${closing} = ${earned}.`,
      `Claims: 420 + 60 − 90 + 10 = 400 paid, + 100 − 70 = ${claims}. Commission: 110 + 18 − 28 = ${commission}.`,
    ].join('\n'),
    table: {
      caption: 'Fire Revenue Account, year ended 31 March 2026 (₹ lakh)',
      head: ['Particulars', 'Schedule', 'Amount'],
      rows: [
        ['Premium earned (net)', '1', n(earned)],
        ['Interest, dividend and rent (gross)', '—', n(S.interest)],
        ['**Total (A)**', '—', `**${n(earned + S.interest)}**`],
        ['Claims incurred (net)', '2', n(claims)],
        ['Commission (net)', '3', n(commission)],
        ['Operating expenses of the insurance business', '4', n(S.expenses)],
        ['**Total (B)**', '—', `**${n(claims + commission + S.expenses)}**`],
        ['**Operating profit (A − B)**', '—', `**${n(profit)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**From the Revenue Accounts to the Balance Sheet**',
      'The **Profit and Loss Account** collects the operating profits and losses of the classes. It adds the income on the **shareholders’ funds** and deducts expenses that have nothing to do with insurance, and then tax. The law asks for separate funds of policyholders and shareholders, so the income of each fund goes its own way.',
      '',
      'In the **Balance Sheet** claims outstanding are current liabilities. The reserve for unexpired risk stands under provisions. The largest asset is investments, as premiums are invested until claims have to be paid.',
      '',
      '**Forms in December 2026.** This topic teaches the forms in Schedule II of the insurance regulator’s regulations of 2024: **B-RA** (Revenue Account), **B-PL** (Profit and Loss Account) and **B-BS** (Balance Sheet). From the year 2026-27 the main statements of insurers follow **Ind AS**, with Ind AS 117 for insurance contracts. Some insurers have a year more. For two years the figures in the forms of 2024 are still prepared and published beside them, and a Revenue Account for the policyholders remains under Ind AS too.',
      'Exam questions are built on B-RA, B-PL and B-BS. Use these forms unless a question says otherwise. An insurer also prepares a **Receipts and Payments Account**, its cash flow statement by the direct method.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply count the cash?**',
      'Think of an insurer that starts on 1 March and sells policies for ₹ 120 lakh in its first month. By 31 March there has been no loss. On a cash basis it has earned ₹ 120 lakh. But it has promised cover for eleven more months. If it paid the money out as dividend, nothing would be left for the losses to come.',
      'The reserve for unexpired risk and the claims outstanding stop this. The first keeps premium for losses that may happen. The second keeps money for losses that have happened.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Three classes of general insurance', 'Fire, marine and miscellaneous. Each has its own Revenue Account.', 'Motor and health are miscellaneous.', 'Putting goods in transit under fire.'),
  card('c1', 'Forms B-RA, B-PL and B-BS', 'Revenue Account, Profit and Loss Account and Balance Sheet of a general insurer in the regulations of 2024.', 'One B-RA each for fire, marine and miscellaneous.', 'Using Schedule III to the Companies Act.'),
  card('c1', 'Accounts of insurers from 2026-27', 'Main statements under Ind AS, with one year more for some insurers. For two years also figures in the forms of 2024.', 'Ind AS 117: insurance contracts.', 'Thinking that the Revenue Account has gone.'),
  card('c1', 'Principle of indemnity', 'General insurance makes good the loss and no more. Nobody should gain from a loss.', 'Cover 10 lakh, loss 3 lakh: 3 lakh is paid.', 'Applying it to life insurance, which pays a fixed sum.'),
  card('c1', 'Insurable interest', 'Only someone who would lose by the event may insure against it.', 'An owner may insure a shop, a passer-by may not.', 'Thinking that anyone may insure anything.'),
  card('c2', 'Net premium', 'Direct premium + reinsurance accepted − reinsurance ceded.', '1,100 + 180 − 280 = 1,000.', 'Exchanging accepted and ceded.'),
  card('c2', 'Reinsurance ceded', 'A part of a risk and its premium passed on to another insurer.', 'The reinsurer bears its share of each loss.', 'Adding it to premium.'),
  card('c3', 'Premium earned', 'Net premium + opening reserve for unexpired risk − closing reserve.', '1,000 + 440 − 500 = 940.', 'Adding the closing reserve.'),
  card('c3', 'Reserve for unexpired risk', 'Premium kept back for cover after the year end.', '50% of a net premium of 1,000: 500.', 'Taking it for a free reserve.'),
  card('c3', 'Unearned premium by days', 'Premium × days still to run ÷ 365.', '73,000 × 146 ÷ 365 = 29,200.', 'Using the days that have passed.'),
  card('c3', 'Additional reserve', 'An extra reserve for unexpired risk that the management may decide to keep. It is set free next year.', '10% on top of 50%.', 'Carrying it on when the question does not ask for it.'),
  card('c4', 'Claims incurred', 'Net claims paid + claims outstanding at the end − claims outstanding at the start.', '400 + 100 − 70 = 430.', 'Taking the claims paid.'),
  card('c4', 'Incurred but not reported', 'Losses that have happened but of which the insurer has not heard. An estimate is a part of claims.', 'A fire on 28 March, reported on 6 April.', 'Leaving it to the next year.'),
  card('c4', 'Costs of claims', 'Fees of surveyors and lawyers for claims are added to claims.', 'Survey after a fire: ₹ 10 lakh.', 'Putting them in operating expenses.'),
  card('c5', 'Commission on reinsurance ceded', 'Received by the insurer that passes on the business. It lowers net commission.', '110 + 18 − 28 = 100.', 'Adding it to the cost.'),
  card('c5', 'Commission on reinsurance accepted', 'Paid to the insurer that sent the business. It is a cost.', 'Accepted premium 180, commission 18.', 'Taking it for income.'),
  card('c6', 'Operating profit', 'Premium earned + income on policyholders’ funds − claims − commission − operating expenses.', 'Income 1,000, costs 680: 320.', 'Adding income of the shareholders’ funds.'),
  card('c6', 'Incurred claims ratio', 'Net claims incurred ÷ premium earned × 100.', '430 ÷ 940 = 45.74%.', 'Dividing claims paid by net premium.'),
  card('c7', 'Profit and Loss Account of an insurer', 'Operating results of all classes + income of shareholders’ funds − other expenses − tax.', 'Fire 320, marine −40: 280 together.', 'Leaving out a class that made a loss.'),
  card('c7', 'Where the reserve stands', 'The reserve for unexpired risk is under provisions. Claims outstanding are current liabilities.', '500 and 100.', 'Adding both to reserves and surplus.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Insurer A passes on 40% of a risk to insurer B, with premium of ₹ 24 lakh. What is this premium called in the books of B?',
    hints: ['B takes the risk over.'],
    working: 'A cedes the business. B accepts it.',
    explanation: 'The same transaction has two names, one for each side.',
    choices: [
      ['Reinsurance ceded', 'Took the name used by A.', 'A gives the business away. B takes it.', 'key'],
      'Reinsurance accepted',
      ['Direct premium', 'Took B for the seller of the policy.', 'The customer has a contract with A only.'],
      ['Commission received', 'Took premium for commission.', 'B pays commission to A for the business.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Marine business had a net premium of ₹ 260 lakh in 2024-25 and ₹ 300 lakh in 2025-26. The reserve for unexpired risk is 100% of the net premium of the year in both years. What is the premium earned in 2025-26?',
    hints: ['The opening reserve is the premium of last year.'],
    working: '300 + 260 − 300 = ₹ 260 lakh.',
    explanation: 'With a reserve of 100% the whole premium of one year becomes income of the next.',
    choices: [
      ['₹ 300 lakh', 'Took the net premium.', 'The change in the reserve has to be deducted.', 'key'],
      ['₹ 340 lakh', 'Added the increase in the reserve.', 'A growing reserve lowers the premium earned.'],
      ['Nil', 'Left out the opening reserve.', 'It is set free in this year.'],
      '₹ 260 lakh',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Claims incurred for the year are ₹ 310 lakh. Claims paid were ₹ 290 lakh, and claims outstanding on 1 April 2025 were ₹ 45 lakh. What was outstanding on 31 March 2026?',
    hints: ['Turn the usual sum round.'],
    working: '310 = 290 + closing − 45, so closing = 310 − 290 + 45 = ₹ 65 lakh.',
    explanation: 'The insurer paid less than it incurred, so the sum outstanding grew by ₹ 20 lakh.',
    choices: [
      ['₹ 25 lakh', 'Let the sum outstanding fall by ₹ 20 lakh.', 'Losses were higher than payments, so it rose.', 'key'],
      ['₹ 20 lakh', 'Left out the opening sum.', 'It is the start of the count.'],
      '₹ 65 lakh',
      ['₹ 45 lakh', 'Took the opening sum.', 'It would be the same only if payments and losses were equal.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'An insurer paid agents ₹ 48 lakh. On reinsurance ceded of ₹ 90 lakh it receives commission of 20%, and on reinsurance accepted of ₹ 60 lakh it pays 15%. What is its net commission?',
    hints: ['One is received, the other paid.'],
    working: '48 + 60 × 15% − 90 × 20% = 48 + 9 − 18 = ₹ 39 lakh.',
    explanation: 'Commission received on ceded business lowers the cost.',
    choices: [
      ['₹ 57 lakh', 'Exchanged the two commissions.', 'The one on ceded business is received.', 'key'],
      '₹ 39 lakh',
      ['₹ 75 lakh', 'Added both commissions.', 'Only the one on accepted business is a cost.'],
      ['₹ 30 lakh', 'Left out the commission on accepted business.', 'The insurer has to pay it.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'In its first year the fire department has a net premium of ₹ 800 lakh, claims paid of ₹ 190 lakh, claims outstanding of ₹ 50 lakh, net commission of ₹ 70 lakh and expenses of ₹ 120 lakh. It keeps a reserve for unexpired risk of 50% of the net premium. What is the operating result?',
    hints: ['There is no opening reserve in the first year.'],
    working: 'Premium earned: 800 − 400 = 400. Claims: 190 + 50 = 240. Result: 400 − 240 − 70 − 120 = − 30.',
    explanation: 'A young insurer often shows a loss, as half of the premium is kept back and all costs of selling fall in the first year.',
    choices: [
      ['Profit of ₹ 370 lakh', 'Left out the reserve for unexpired risk.', 'Half of the premium is for cover still to come.', 'key'],
      ['Loss of ₹ 430 lakh', 'Left out the premium earned.', 'Half of the net premium is income of this year.'],
      ['Profit of ₹ 20 lakh', 'Left out the claims outstanding.', 'The losses have happened.'],
      'Loss of ₹ 30 lakh',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the accounts of a general insurer'),
  cardsLevel(T, 2, 'Cards: premium, reserve and claims'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, { templateIds: ['A81.match-terms', 'A81.match-principles', 'A81.class-of-insurance', 'A81.tf-commission-and-expenses'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A81.net-premium', 'A81.reserve-by-percentage', 'A81.claims-incurred', 'A81.net-commission', 'A81.claims-ratio'] }),
  questionLevel(T, 5, 'guided', 'Premium and claims, step by step', 8, 0.7, { templateIds: ['A81.premium-earned', 'A81.claims-with-reinsurance', 'A81.unearned-premium-by-days', 'A81.operating-profit'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rules and places', 10, 0.7, { templateIds: ['A81.place-of-an-item', 'A81.true-on-unexpired-risk', 'A81.statements-on-claims', 'A81.true-on-commission-and-expenses', 'A81.place-in-the-balance-sheet'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'From premium to profit', 10, 0.7, { templateIds: ['A81.premium-from-cash', 'A81.premium-earned', 'A81.operating-profit', 'A81.profit-after-tax'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'General insurance', definition: 'Insurance other than life insurance, such as fire, marine, motor and health.' },
  { term: 'Premium', definition: 'Price that a customer pays for insurance cover.' },
  { term: 'Premium earned', definition: 'The part of the premium that belongs to the risk carried in the year.' },
  { term: 'Reinsurance', definition: 'Insurance of an insurer: a part of a risk is passed on to another insurer.' },
  { term: 'Reinsurer', definition: 'Insurer that takes over a part of the risk of another insurer.' },
  { term: 'Reserve for unexpired risk', definition: 'Amount kept back at the year end for cover that policies still give afterwards.' },
  { term: 'Claims incurred', definition: 'Cost of the losses of a year, whether paid or not, after the share of reinsurers.' },
  { term: 'Claim intimated', definition: 'A claim that has been reported to the insurer.' },
  { term: 'Surveyor', definition: 'Expert who inspects a loss and assesses its amount.' },
  { term: 'Indemnity', definition: 'Making good a loss, so that the insured person is as well off as before and no better.' },
  { term: 'Subrogation', definition: 'Passing of the customer’s rights against whoever caused the loss to the insurer that has paid.' },
  { term: 'Salvage', definition: 'What remains of damaged property, or the money that it brings in.' },
  { term: 'Marine hull', definition: 'Insurance of a ship itself, as against its cargo.' },
  { term: 'Revenue Account', definition: 'Account that shows the result of one class of insurance business. An insurer’s name for its trading result.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M4',
    unitTitle: 'Accounts of banking, electricity and insurance companies',
    title: 'Accounts of a general insurance company',
    summary:
      'How an insurer finds the premium and the losses that belong to a year. Reinsurance, the reserve for unexpired risk, claims incurred, commission, the Revenue Accounts for fire, marine and miscellaneous business, and the way from there to the Profit and Loss Account and the Balance Sheet.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
