/**
 * A82 Accounts of a life insurance company: the topic pack. Kinds of policies, premium with bonus set against it, benefits, the life
 * fund and its correction, the valuation, and the surplus with its split.
 */
import { claimsIncurred, surplusSplit } from '@/engine/accounting/insuranceAccounts';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A82';

const concepts: Concept[] = [
  { id: 'c1', title: 'Life business and its policies', oneLiner: 'A fixed sum on death or at the end of a term, promised for many years.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Premium of the year', oneLiner: 'First year, renewal and single premiums, with any bonus set against them, less reinsurance.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Benefits paid', oneLiner: 'Claims by death and maturity, annuities, surrenders and bonuses, less reinsurance.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Revenue Account and the life fund', oneLiner: 'The old fund, plus premium and income, less benefits, commission and expenses.', links: ['c2', 'c3', 'c5'] },
  { id: 'c5', title: 'Correcting the life fund', oneLiner: 'What was left out raises the fund, lowers it, or does both at once.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Valuation and surplus', oneLiner: 'Life fund less net liability under the policies. An actuary finds the liability.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Bonus and the split of the surplus', oneLiner: 'At least 90% for policies with profits. Interim bonus comes off this share.', links: ['c6', 'c2'] },
];

// ---------------------------------------------------------------- the worked example

/** Prabhat Life, in lakhs of rupees. */
export const S = { fund: 5000, cash: 1180, reduction: 20, po: 60, pc: 100, ceded: 40, interest: 400, claimsPaid: 520, co: 50, cc: 80, surrenders: 60, annuities: 30, interim: 40, commission: 60, expenses: 140, liability: 5340 } as const;
export const premium = S.cash + S.reduction + S.pc - S.po - S.ceded;
export const claims = claimsIncurred(S.claimsPaid, { opening: S.co, closing: S.cc });
export const benefits = claims + S.surrenders + S.annuities + S.reduction + S.interim;
export const added = premium + S.interest - benefits - S.commission - S.expenses;
export const fund = S.fund + added;
export const split = surplusSplit({ fund, liability: S.liability, interimBonus: S.interim, share: 90 });

const n = (x: number) => x.toLocaleString('en-IN');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Suppose claims of ₹ 30 lakh had been reported to Prabhat Life by 31 March 2026 and were left out of its accounts. Reinsurers will bear ₹ 10 lakh of them. What is the correct life fund, before the valuation?',
    hints: ['How much of the claims does the insurer bear itself?'],
    working: '5,700 − 30 + 10 = ₹ 5,680 lakh.',
    explanation: 'The claims lower the fund, and the share of the reinsurers raises it again by a third.',
    choices: [
      ['₹ 5,670 lakh', 'Left out the share of the reinsurers.', 'They bear ₹ 10 lakh of the loss.', 'key'],
      ['₹ 5,700 lakh', 'Waited until the claims are paid.', 'Claims that have been reported are provided for.'],
      ['₹ 5,720 lakh', 'Added the net claims.', 'Claims lower the fund.'],
      '₹ 5,680 lakh',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Suppose the accountant of Prabhat Life had forgotten the bonus of ₹ 20 lakh set against premiums, both in premium and in benefits. By how much would the life fund be wrong?',
    hints: ['Look at both lines together.'],
    working: 'Premium too low by 20, benefits too low by 20. Difference: 20 − 20 = 0.',
    explanation: 'The fund would be right, but premium and benefits would both be shown too low.',
    choices: [
      ['It would be ₹ 20 lakh too low', 'Looked at the premium only.', 'The benefits are too low by the same sum.', 'key'],
      'It would not be wrong',
      ['It would be ₹ 20 lakh too high', 'Looked at the benefits only.', 'The premium is too low by the same sum.'],
      ['It would be ₹ 40 lakh too low', 'Added the two errors.', 'They work in opposite directions.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A promise for thirty years**',
      'A fire policy ends after a year. A life policy may run for thirty. The insurer collects premiums year after year and pays a **fixed sum** when the insured person dies or when the term ends. There is no loss to be measured, as a life has no price.',
      '',
      '**Kinds of policies**',
      '- **Term policy**: pays only on death within the term.',
      '- **Whole life policy**: pays on death, whenever it comes.',
      '- **Endowment policy**: pays at the end of the term, or on earlier death.',
      '- **Annuity**: the customer pays a sum, and the insurer makes regular payments for life.',
      '',
      'Policies **with profits** share in the surplus of the insurer through a **bonus**. Policies **without profits** pay fixed sums and cost less.',
      '',
      '**Leaving early.** Someone who gives a policy up receives its **surrender value**. Someone who only stops paying may keep a **paid-up policy**: sum assured × premiums paid ÷ premiums payable. For ₹ 5,00,000 and 8 of 20 premiums this is ₹ 2,00,000.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The Revenue Account and the life fund**',
      'The money of the policyholders is kept in the **life fund**. The Revenue Account shows how it moves in the year.',
      '',
      '**Life fund at the end = life fund at the start + premium + income from investments − benefits − commission − expenses**',
      '',
      '**Premium** has three parts: first year, renewal and single premiums. Premiums outstanding are adjusted, and reinsurance ceded is deducted. Sums received for annuities are income too.',
      '',
      '**Benefits paid** are claims by death and by maturity, annuities, surrenders and bonuses. Claims that have been reported count even before they are admitted. The share of reinsurers is deducted.',
      '',
      '**Bonus in reduction of premium.** A policyholder may set a bonus against the next premium. A premium of ₹ 100 and a bonus of ₹ 15 bring in ₹ 85 in cash. The accounts show premium of ₹ 100 and a bonus of ₹ 15 under benefits. The fund changes by ₹ 85.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Revenue Account of Prabhat Life',
    md: [
      'All figures are in ₹ lakh. Life fund on 1 April 2025: 5,000. Premiums received 1,180, bonus set against premiums 20, premiums outstanding 60 at the start and 100 at the end, reinsurance ceded 40. Interest on the policyholders’ investments 400. Claims paid 520, outstanding 50 at the start and 80 at the end. Surrenders 60, annuities 30, interim bonus 40. Commission 60, expenses 140.',
      '',
      `Premium: 1,180 + 20 + 100 − 60 − 40 = ${n(premium)}. Claims: 520 + 80 − 50 = ${n(claims)}.`,
      `Benefits: ${n(claims)} + 60 + 30 + 20 + 40 = ${n(benefits)}.`,
    ].join('\n'),
    table: {
      caption: 'Revenue Account, year ended 31 March 2026 (₹ lakh)',
      head: ['Particulars', 'Schedule', 'Amount'],
      rows: [
        ['Premium (net)', '1', n(premium)],
        ['Income from investments', '—', n(S.interest)],
        ['**Total (A)**', '—', `**${n(premium + S.interest)}**`],
        ['Commission', '2', n(S.commission)],
        ['Operating expenses related to insurance business', '3', n(S.expenses)],
        ['Benefits paid (net), with the interim bonus', '4', n(benefits)],
        ['**Total (B)**', '—', `**${n(S.commission + S.expenses + benefits)}**`],
        ['**Added to the life fund (A − B)**', '—', `**${n(added)}**`],
        ['Life fund on 1 April 2025', '—', n(S.fund)],
        ['**Life fund on 31 March 2026**', '—', `**${n(fund)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**From the fund to the surplus**',
      'The ₹ 700 lakh added to the fund is not profit. Most of it is needed for claims to come. Once a year an **actuary** values the policies. The present value of future benefits and costs, less the present value of premiums still to come, is the **net liability**.',
      '',
      '**Surplus = life fund − net liability**',
      '',
      `The net liability of Prabhat Life is 5,340. The surplus shown is ${n(fund)} − 5,340 = ${split.shown}. An interim bonus of 40 has already left the fund, so it is added back: ${split.shown} + 40 = ${split.surplus}.`,
      '',
      '**Who gets it?** The Insurance Act (section 49) lets shareholders have at most **10%** of the surplus on policies with profits. The whole surplus on other policies may go to them.',
      `All policies of Prabhat Life are with profits. Policyholders: ${split.surplus} × 90% = ${split.policyholders}. They have had the interim bonus of 40, so ${split.bonusDue} is still due. Shareholders: ${split.shareholders}.`,
      '',
      'An older rule gave policyholders 95%. Use the ratio that the question states.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Kinds of bonus',
      head: ['Bonus', 'When it is paid'],
      rows: [
        ['Reversionary', 'Added to the policy each year, paid with the policy'],
        ['Interim', 'With a policy that falls due between two declarations'],
        ['Cash', 'In money, when it is declared'],
        ['In reduction of premium', 'Set against the next premium'],
        ['Terminal', 'Once, at the end of a policy that has run its term or a long time'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**The other accounts**',
      'The Revenue Account (form A-RA) belongs to the policyholders. The **Profit and Loss Account** (A-PL) belongs to the shareholders. It takes in their share of the surplus and the income of their own investments. The **Balance Sheet** (A-BS) shows the funds of both groups, and the investments of each on a line of their own.',
      '',
      'Once the valuation is at hand, the Revenue Account also charges the **change in the liability under the policies**. What is left is the surplus of the year. It goes to the shareholders, to bonus, or to **funds for future appropriations**.',
      '',
      '**In December 2026.** This topic teaches forms A-RA, A-PL and A-BS in Schedule II of the insurance regulator’s regulations of 2024. From the year 2026-27 the main statements of insurers follow **Ind AS**, some with a year more. For two years the figures in the forms of 2024 are still prepared and published beside them. The bonus rests on the surplus found by the actuary, not on the profit under Ind AS 117. Exam questions are built on A-RA, A-PL and A-BS, so use them unless a question says otherwise.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does a growing fund not mean a profit?**',
      'Think of a new insurer that sells policies to a thousand people aged thirty. For many years premiums pour in and hardly anyone dies. The fund grows each year. But all these people grow older, and one day every whole life policy has to be paid.',
      'The valuation asks how much must be there today, with the premiums still to come, so that every promise can be kept. Only what is above this amount is free to be shared.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Endowment policy', 'Pays the sum assured at the end of the term, or on earlier death.', '₹ 5,00,000 after 20 years.', 'Thinking that it pays only on death.'),
  card('c1', 'Annuity', 'Regular payments for life in return for a sum paid before.', '₹ 10 lakh now, a pension for life.', 'Taking the sum received for a loan.'),
  card('c1', 'Policies with and without profits', 'Only policies with profits share in the surplus, through a bonus.', 'Term policies are mostly without profits.', 'Giving a bonus to every policy.'),
  card('c2', 'Parts of premium', 'First year, renewal and single premiums, less reinsurance ceded.', '450 + 900 + 100 − 50 = 1,400.', 'Leaving out single premiums.'),
  card('c2', 'Bonus in reduction of premium', 'Add it to premium and show it under benefits. The fund does not change by it.', 'Cash 85, bonus 15: premium 100.', 'Showing only the cash.'),
  card('c3', 'Benefits paid', 'Claims by death and maturity, annuities, surrenders and bonuses, less the share of reinsurers.', '550 + 60 + 30 + 20 + 40 = 700.', 'Putting surrenders in expenses.'),
  card('c3', 'Paid-up value', 'Sum assured × premiums paid ÷ premiums payable.', '5,00,000 × 8 ÷ 20 = 2,00,000.', 'Using the premiums not paid.'),
  card('c3', 'Surrender value', 'What a policyholder receives for giving up the policy. A benefit paid.', 'The policy ends with the payment.', 'Mixing it up with a paid-up policy, which goes on.'),
  card('c4', 'Life fund at the end', 'Fund at the start + premium + investment income − benefits − commission − expenses.', '5,000 + 700 = 5,700.', 'Adding share capital.'),
  card('c4', 'Two accounts, two owners', 'Revenue Account: policyholders. Profit and Loss Account: shareholders.', 'Forms A-RA and A-PL.', 'Putting all investment income in one account.'),
  card('c5', 'What raises the life fund', 'Premiums outstanding, interest accrued and the share of reinsurers in claims.', 'Interest accrued 8: fund + 8.', 'Forgetting the commission due on outstanding premiums.'),
  card('c5', 'What lowers the life fund', 'Claims reported, expenses and commission unpaid, premium received in advance.', 'Claims 30, reinsurers 10: fund − 20.', 'Waiting until a claim has been admitted.'),
  card('c6', 'Net liability', 'Present value of future benefits and costs − present value of future premiums.', 'Found by an actuary once a year.', 'Leaving out the premiums still to come.'),
  card('c6', 'Valuation balance sheet', 'Life fund on one side, net liability on the other. The difference is the surplus or the deficit.', '5,700 − 5,340 = 360.', 'Taking the growth of the fund for the surplus.'),
  card('c7', 'Interim bonus in the split', 'Add it to the surplus shown. After the split deduct it from the policyholders’ share.', '360 + 40 = 400; 360 − 40 = 320 due.', 'Taking it from the surplus.'),
  card('c7', 'Limit for shareholders', 'At most 10% of the surplus on policies with profits. The whole surplus on other policies.', '400 × 10% = 40.', 'Using 10% for all policies.'),
  card('c7', 'Reversionary bonus', 'Added to the policy each year and paid with it. Declared for each ₹ 1,000 assured.', '₹ 40 for each ₹ 1,000, sum assured ₹ 2,00,000: ₹ 8,000 a year.', 'Taking it for a payment in cash.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A person wants a fixed sum at the age of 60 for a child’s wedding, and the same sum for the family in case of an earlier death. Which policy fits?',
    hints: ['It has to pay in both cases.'],
    working: 'An endowment policy pays at the end of the term or on earlier death.',
    explanation: 'It joins saving with cover, so its premium is higher than that of a term policy.',
    choices: [
      ['A term policy', 'Looked at the cover only.', 'It pays nothing to a person who lives to the end of the term.', 'key'],
      ['A whole life policy', 'Took a policy that pays on death.', 'It would not pay at the age of 60.'],
      'An endowment policy',
      ['An annuity', 'Took regular payments for one sum.', 'It pays year by year and not one fixed sum.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A life insurer shows premium of ₹ 640 lakh and, under benefits, bonus in reduction of premium of ₹ 40 lakh. No premiums were outstanding, and there was no reinsurance. How much premium did it receive in cash?',
    hints: ['What did the policyholders set against their premiums?'],
    working: '640 − 40 = ₹ 600 lakh.',
    explanation: 'The accounts show the full premium. The part met by the bonus never came in as money.',
    choices: [
      ['₹ 680 lakh', 'Added the bonus.', 'The premium shown already includes it.', 'key'],
      ['₹ 640 lakh', 'Took the premium shown.', 'A part of it was settled with the bonus.'],
      ['₹ 560 lakh', 'Deducted the bonus twice.', 'It was set against the premiums only once.'],
      '₹ 600 lakh',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A life fund rose from ₹ 2,000 lakh to ₹ 2,350 lakh. Premium was ₹ 700 lakh, investment income ₹ 180 lakh, commission ₹ 40 lakh and expenses ₹ 90 lakh. What were the benefits paid?',
    hints: ['The fund grew by 350.'],
    working: '700 + 180 − 40 − 90 − 350 = ₹ 400 lakh.',
    explanation: 'What came in and did not stay in the fund was paid out. Commission and expenses explain a part, benefits the rest.',
    choices: [
      ['₹ 530 lakh', 'Left out commission and expenses.', 'They were paid from the fund too.', 'key'],
      '₹ 400 lakh',
      ['₹ 220 lakh', 'Left out the investment income.', 'It is a part of what came in.'],
      ['₹ 750 lakh', 'Left out the growth of the fund.', '₹ 350 lakh of the income stayed in the fund.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Policyholders received an interim bonus of ₹ 60 lakh in the year. After the valuation another ₹ 480 lakh is due to them, which completes their share of 90%. No surplus is carried forward. What surplus does the valuation balance sheet show?',
    hints: ['First find the whole share of the policyholders.'],
    working: 'Share: 480 + 60 = 540. Surplus: 540 ÷ 90% = 600. Shown: 600 − 60 = ₹ 540 lakh.',
    explanation: 'The valuation balance sheet is drawn up after the interim bonus has left the fund.',
    choices: [
      ['₹ 600 lakh', 'Stopped at the surplus with the interim bonus.', 'The fund was already lower by ₹ 60 lakh when it was valued.', 'key'],
      ['₹ 473.33 lakh', 'Left the interim bonus out of the share.', 'It is a part of the 90%.'],
      '₹ 540 lakh',
      ['₹ 660 lakh', 'Added the interim bonus to the whole surplus.', 'It has to be deducted to come back to the surplus shown.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'People live longer than an actuary assumed. An insurer has sold only annuities for life. What does this do to its next valuation?',
    hints: ['For how long does the insurer have to pay?'],
    working: 'Longer lives mean more payments, so the net liability rises and the surplus falls.',
    explanation: 'For policies that pay on death it is the other way round: claims come later and more premiums come in.',
    choices: [
      ['Net liability falls, surplus rises', 'Thought of policies that pay on death.', 'An annuity is paid as long as the holder lives.', 'key'],
      'Net liability rises, surplus falls',
      ['Net liability rises, surplus rises', 'Let both move together.', 'The surplus is the fund less the net liability.'],
      ['Nothing, as the sums were received long ago', 'Looked at the past.', 'A valuation looks at the payments still to come.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the accounts of a life insurer'),
  cardsLevel(T, 2, 'Cards: fund, valuation and bonus'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, { templateIds: ['A82.match-terms', 'A82.kind-of-bonus', 'A82.tf-bonus'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A82.premium-of-the-year', 'A82.claims-of-the-year', 'A82.paid-up-value', 'A82.net-liability', 'A82.sum-paid-at-maturity'] }),
  questionLevel(T, 5, 'guided', 'The life fund, step by step', 8, 0.7, { templateIds: ['A82.premium-with-bonus-in-reduction', 'A82.benefits-paid', 'A82.life-fund-at-the-end', 'A82.life-fund-with-two-omissions'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rules and places', 10, 0.7, { templateIds: ['A82.place-of-an-item', 'A82.true-on-life-business', 'A82.effect-on-the-life-fund', 'A82.true-on-surplus'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 7, 'medium', 'Fund and surplus', 10, 0.7, { templateIds: ['A82.life-fund-with-two-omissions', 'A82.surplus-with-interim-bonus', 'A82.share-of-the-shareholders', 'A82.premium-with-bonus-in-reduction'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Life fund', definition: 'Premiums and income kept by a life insurer to meet the promises under its policies.' },
  { term: 'Sum assured', definition: 'Fixed amount that a life policy promises to pay.' },
  { term: 'Endowment policy', definition: 'Policy that pays at the end of a term or on earlier death.' },
  { term: 'Annuity', definition: 'Regular payments for life in return for a sum paid before.' },
  { term: 'Consideration for annuities granted', definition: 'What customers pay for annuities. It is income of the insurer.' },
  { term: 'Surrender value', definition: 'Sum paid to a policyholder who gives up the policy.' },
  { term: 'Paid-up policy', definition: 'Policy that goes on for a smaller sum without further premiums.' },
  { term: 'Actuary', definition: 'Expert who works out from ages, risks and interest what an insurer has promised.' },
  { term: 'Net liability', definition: 'Present value of future benefits and costs less the present value of future premiums.' },
  { term: 'Surplus', definition: 'What the life fund holds above the net liability under the policies.' },
  { term: 'Reversionary bonus', definition: 'Bonus added to a policy each year and paid together with it.' },
  { term: 'Interim bonus', definition: 'Bonus on a policy that falls due between two declarations.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M4',
    unitTitle: 'Accounts of banking, electricity and insurance companies',
    title: 'Accounts of a life insurance company',
    summary:
      'How the money of policyholders is kept and shared. Kinds of policies, premium and bonus set against it, benefits paid, the life fund and its correction, the valuation by an actuary, and the split of the surplus between policyholders and shareholders.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
