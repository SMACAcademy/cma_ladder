/** A69 Redemption of preference shares: the topic pack. Conditions of section 55, Capital Redemption Reserve, the premium, the least new issue, bonus shares, unpaid calls and holders who are not found. */
import { formatRupees as r } from '@/engine/math/money';
import { fewestShares, reserveNeeded } from '@/generators/A/A69.shared';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A69';

const concepts: Concept[] = [
  { id: 'c1', title: 'Conditions of section 55', oneLiner: 'Authorised by the articles, fully paid, redeemed in time, out of profits or new shares.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Capital Redemption Reserve', oneLiner: 'Face value redeemed − face value of new shares, taken out of free profits.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Who bears the premium on redemption', oneLiner: 'Profits only for some companies. Profits or Securities Premium for the others.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The least new issue of shares', oneLiner: 'New shares cover what free profits cannot, after these have borne their part of the premium.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Entries and the bank balance', oneLiner: 'Capital moves to the holders, the holders are paid, and reserves move apart from the money.', links: ['c2', 'c7'] },
  { id: 'c6', title: 'Bonus shares after the redemption', oneLiner: 'The use that the law allows for Capital Redemption Reserve.', links: ['c2'] },
  { id: 'c7', title: 'Unpaid calls and holders not found', oneLiner: 'Partly paid shares wait. Holders who are not found remain creditors.', links: ['c1', 'c5'] },
];

// ---------------------------------------------------------------- the worked examples

export const REDEEM = 5_00_000;
export const PREMIUM = 50_000;
export const PROFITS = 3_20_000;
/** Case 1: Securities Premium covers the premium on redemption, and the new shares are issued at par. */
export const FIRST = fewestShares({ redeem: REDEEM, premium: PREMIUM, profits: PROFITS, securitiesPremium: 60_000, face: 10, usable: 0 });
export const RESERVE = reserveNeeded(REDEEM, FIRST * 10);
/** Case 2: Securities Premium is small, and the new shares carry a premium of ₹ 2. */
const SMALL = { redeem: REDEEM, premium: PREMIUM, profits: 2_93_000, securitiesPremium: 5000, face: 10, usable: 2 } as const;
export const SECOND = fewestShares(SMALL);
export const BORNE = PREMIUM - SMALL.securitiesPremium - SECOND * 2;

const m = (x: number) => (x === 0 ? '—' : r(x).replace('₹ ', ''));
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A toy company redeems preference shares of ₹ 7,00,000 at a premium of 5%. It issues 30,000 equity shares of ₹ 10 each at ₹ 14 for this purpose. What goes to Capital Redemption Reserve?',
    hints: ['Compare face values only.'],
    working: '₹ 7,00,000 − 30,000 × ₹ 10 = ₹ 4,00,000.',
    explanation: 'New share capital of ₹ 3,00,000 replaces a part. Locked-in profits replace the rest.',
    choices: [
      ['₹ 2,80,000', 'Deducted all the money raised.', 'The ₹ 4 above the face value is premium and not share capital.', 'key'],
      '₹ 4,00,000',
      ['₹ 4,35,000', 'Added the premium on redemption.', 'The reserve stands in for share capital, which is the face value.'],
      ['₹ 7,00,000', 'Left out the new issue.', 'It replaces ₹ 3,00,000 of capital.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Preference shares of ₹ 6,00,000 are to be redeemed at par. Free reserves are ₹ 4,50,000 and Securities Premium is ₹ 1,00,000. New equity shares of ₹ 10 each are issued at par. How many are needed at the least?',
    hints: ['Could the company pay a dividend out of Securities Premium?'],
    working: '(₹ 6,00,000 − ₹ 4,50,000) ÷ ₹ 10 = 15,000.',
    explanation: 'Only profits available for dividend and new share capital can stand behind the face value.',
    choices: [
      ['5,000', 'Used Securities Premium for the face value.', 'It is not a profit available for dividend.', 'key'],
      ['50,000', 'Used Securities Premium in place of free reserves.', 'It is the other way round: free reserves count here.'],
      ['60,000', 'Left out the free reserves.', 'They cover ₹ 4,50,000 through Capital Redemption Reserve.'],
      '15,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Share capital that may be paid back**',
      'Creditors rely on share capital: it stays in the company. Preference shares are an exception. The Companies Act, 2013 does not even allow preference shares that can never be redeemed. So section 55 sets conditions that keep the creditors as safe as before:',
      '',
      '- The **articles** authorise the issue of redeemable preference shares.',
      '- They are redeemed **within 20 years**. For infrastructure projects the Rules allow up to 30 years, with yearly redemption from the 21st year for holders who choose it.',
      '- Only **fully paid** shares are redeemed. If something is unpaid, it is called first.',
      '- The face value comes out of **profits available for dividend**, or out of a **fresh issue of shares** made for this purpose. Debentures or a loan do not count.',
      '- For the part redeemed out of profits, an equal sum goes to **Capital Redemption Reserve**.',
      '',
      `**Capital Redemption Reserve = face value redeemed − face value of the new shares**`,
      'Use General Reserve, the surplus and other free reserves for it. Securities Premium, Revaluation Reserve and Capital Reserve cannot be used. A premium on the new shares does not count either.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Who bears the premium on redemption?**',
      'The holders often get more than the face value. This premium must be provided for before the redemption:',
      '- Companies of a **prescribed class** that follow the accounting standards of section 133: out of **profits only**. For shares issued up to 1 April 2014, Securities Premium may be used too.',
      '- **All other** companies: out of **profits or Securities Premium**.',
      'Read the question for the source. If it does not say to which group the company belongs, choose one and state it as your assumption. If a premium is received on the new shares, it enters Securities Premium before the redemption and may be used in the same way.',
      '',
      '**Entries**',
      '- New issue: debit Bank, credit Equity Share Capital and Securities Premium.',
      '- Sum due: debit Preference Share Capital and Premium on Redemption, credit Preference Shareholders.',
      '- Premium: debit Securities Premium or the surplus, credit Premium on Redemption.',
      '- Reserve: debit General Reserve or the surplus, credit Capital Redemption Reserve.',
      '- Payment: debit Preference Shareholders, credit Bank.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the least new issue',
    md: [
      `A company redeems preference shares of ${r(REDEEM)} at a premium of 10%, or ${r(PREMIUM)}. It may use Securities Premium for this premium, and wants to issue as few equity shares of ₹ 10 each as possible.`,
      '',
      `**Case 1.** Free profits ${r(PROFITS)}, Securities Premium ₹ 60,000, new shares at par. Securities Premium bears the whole premium. New capital needed: ${r(REDEEM)} − ${r(PROFITS)} = ${r(FIRST * 10)}, or ${m(FIRST)} shares.`,
      '',
      `**Case 2.** Free profits ${r(SMALL.profits)}, Securities Premium ${r(SMALL.securitiesPremium)}, new shares at ₹ 12. Now Securities Premium may fall short, and each new share brings ₹ 2 more of it. Let N be the number of new shares:`,
      `- Profits bear ${r(PREMIUM)} − ${r(SMALL.securitiesPremium)} − ₹ 2 × N.`,
      `- ₹ 10 × N + ${r(SMALL.profits)} − (₹ 45,000 − ₹ 2 × N) = ${r(REDEEM)}.`,
      `- ₹ 12 × N = ₹ 2,52,000, so N = ${m(SECOND)}.`,
    ].join('\n'),
    table: {
      caption: 'Proof of both cases, ₹',
      head: ['Particulars', 'Case 1', 'Case 2'],
      rows: [
        ['Premium borne by Securities Premium', m(PREMIUM), m(PREMIUM - BORNE)],
        ['Premium borne by profits', m(0), m(BORNE)],
        ['Profits moved to Capital Redemption Reserve', m(RESERVE), m(SMALL.profits - BORNE)],
        ['Face value of the new shares', m(FIRST * 10), m(SECOND * 10)],
        ['**Face value redeemed**', `**${m(RESERVE + FIRST * 10)}**`, `**${m(SMALL.profits - BORNE + SECOND * 10)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Three points that change an answer**',
      '- **Unpaid calls.** Shares on which a call is unpaid are not fully paid. They stay until the call is received, or are forfeited. Redeem the others, and work the reserve on these only.',
      '- **Holders who cannot be found.** Their shares are redeemed with the rest, and the reserve includes them. Only the payment waits: the sum stays as a liability. If nobody claims it for seven years, it goes to the Investor Education and Protection Fund.',
      '- **Bonus shares.** Capital Redemption Reserve is locked like share capital. It may be used to give members fully paid bonus shares. Unless the question says otherwise, use it before General Reserve, so that dividends remain possible.',
      '',
      'What if a company cannot redeem on time? With the consent of holders of three-fourths in value and the approval of the Tribunal, it may issue further redeemable preference shares for the sum due, with unpaid dividends. The old shares then count as redeemed.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why lock profits in when capital is paid back?**',
      'Think of a water tank that a village shares with a farm. The rule is that the level may not fall below a line. If one family takes its share out, somebody must pour in the same amount, or the village must promise not to use as much of the water above the line. New shares are the water poured in. Capital Redemption Reserve is the promise: profits that could have left as dividend now have to stay.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Two sources for the face value', 'Profits available for dividend, or a fresh issue of shares made for the redemption.', 'New equity shares count. New debentures do not.', 'Counting a bank loan as a source.'),
  card('c1', 'Time limit for preference shares', '20 years from issue. Up to 30 years for infrastructure projects.', 'Issued in May 2026: redeemed by May 2046 at the latest.', 'Thinking that they may stay for ever.'),
  card('c1', 'Redemption that cannot be made on time', 'Further redeemable preference shares, with consent of three-fourths in value and approval of the Tribunal.', 'The new shares cover the sum due with unpaid dividends.', 'Asking only the directors.'),
  card('c2', 'Capital Redemption Reserve: how much', 'Face value redeemed − face value of the new shares.', '₹ 5,00,000 − ₹ 1,80,000 = ₹ 3,20,000.', 'Deducting the premium on the new shares.'),
  card('c2', 'Reserves that may be moved to it', 'Those that could be paid as dividend: General Reserve, surplus, Dividend Equalisation Reserve.', 'Dr. General Reserve, Cr. Capital Redemption Reserve.', 'Using Securities Premium or Revaluation Reserve.'),
  card('c2', 'Capital Redemption Reserve and money', 'The transfer moves no money. The bank changes only when holders pay or are paid.', '₹ 3,20,000 is transferred: the bank balance stays the same.', 'Crediting Bank with the transfer.'),
  card('c3', 'Premium on redemption: prescribed companies', 'Out of profits only, for shares issued after 1 April 2014.', 'Dr. Surplus, Cr. Premium on Redemption.', 'Using Securities Premium out of habit.'),
  card('c3', 'Premium on redemption: other companies', 'Out of profits or Securities Premium.', 'Using Securities Premium saves profits for the reserve.', 'Adding the premium to Capital Redemption Reserve.'),
  card('c4', 'Least new issue at par', '(Face value redeemed − free profits left) ÷ face value of a new share.', '(₹ 5,00,000 − ₹ 3,20,000) ÷ ₹ 10 = 18,000.', 'Using Securities Premium for the face value.'),
  card('c4', 'Least new issue when Securities Premium falls short', 'Let N be the number. Its premium bears a part of the premium on redemption, and profits bear the rest.', '₹ 12 × N = ₹ 2,52,000: N = 21,000.', 'Taking all the profits for the face value.'),
  card('c5', 'Sum due to preference shareholders', 'Dr. Preference Share Capital and Premium on Redemption, Cr. Preference Shareholders.', '₹ 5,00,000 and ₹ 50,000: ₹ 5,50,000.', 'Crediting Bank at once and losing sight of holders who are not paid.'),
  card('c5', 'Shares to raise a sum of money', 'Money needed ÷ issue price. For the reserve, the face value counts.', '₹ 2,40,000 at ₹ 12 a share: 20,000 shares.', 'Mixing the two tests.'),
  card('c6', 'Use of Capital Redemption Reserve', 'Fully paid bonus shares for members.', '10,000 bonus shares of ₹ 10 use ₹ 1,00,000.', 'Paying a dividend out of it.'),
  card('c6', 'Entries for bonus shares', 'Dr. Capital Redemption Reserve, Cr. Bonus to Shareholders. Then Dr. Bonus to Shareholders, Cr. Equity Share Capital.', '1 for 5 on 1,00,000 shares: 20,000 shares, ₹ 2,00,000.', 'Leaving out the shares issued for the redemption when they take part.'),
  card('c7', 'Shares with an unpaid call', 'Not fully paid, so not redeemed until the call is received.', '200 of 5,000 shares unpaid: 4,800 are redeemed.', 'Deducting only the unpaid call.'),
  card('c7', 'Holders who cannot be found', 'The shares are redeemed. The sum due stays as a liability.', '100 shares at ₹ 110: ₹ 11,000 remains due.', 'Leaving these shares in the share capital.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Preference shares of ₹ 8,00,000 are redeemed at a premium of ₹ 40,000. Free profits are ₹ 5,00,000 and Securities Premium is ₹ 1,00,000. New shares are issued at par. How much more new capital is needed if the premium must come out of profits than if Securities Premium may bear it?',
    hints: ['Find the new issue in each case.'],
    working: 'With Securities Premium: ₹ 8,00,000 − ₹ 5,00,000 = ₹ 3,00,000. Out of profits: ₹ 8,00,000 − ₹ 4,60,000 = ₹ 3,40,000. Difference: ₹ 40,000.',
    explanation: 'Each rupee of profit used for the premium is missing for the face value.',
    choices: [
      ['Nothing', 'Thought that the premium does not touch the new issue.', 'It does as soon as profits bear it.', 'key'],
      '₹ 40,000',
      ['₹ 1,00,000', 'Gave the whole Securities Premium.', 'Only ₹ 40,000 of it would have been used.'],
      ['₹ 60,000', 'Gave the Securities Premium that would be left.', 'That balance does not matter for the face value.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'Preference shares of ₹ 3,00,000 fall due for redemption at a premium of 10%. Which account is credited with ₹ 3,30,000 before any cheque is sent?',
    hints: ['Who has a claim to the money from that day?'],
    working: 'Dr. Preference Share Capital ₹ 3,00,000 and Premium on Redemption ₹ 30,000. Cr. Preference Shareholders ₹ 3,30,000.',
    explanation: 'The holders are no longer members with these shares. They are owed a sum of money.',
    choices: [
      ['Capital Redemption Reserve', 'Mixed the claim of the holders with the reserve.', 'The reserve is made out of profits and holds at most the face value.', 'key'],
      ['Bank', 'Recorded the payment before it was made.', 'Bank is credited when the cheques are sent.'],
      'Preference Shareholders',
      ['Securities Premium', 'Credited the account that may bear the premium.', 'If it bears the premium, it is debited with ₹ 30,000.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'After a redemption a company has 50,000 equity shares of ₹ 10 each and a Capital Redemption Reserve of ₹ 1,20,000. It gives one fully paid bonus share for every five held, out of this reserve. What does the share capital become, and what is left of the reserve?',
    hints: ['Ten thousand shares are given.'],
    working: 'Bonus: 50,000 ÷ 5 × ₹ 10 = ₹ 1,00,000. Capital: ₹ 6,00,000. Reserve: ₹ 20,000.',
    explanation: 'The sum moves from the reserve to share capital. Equity in total does not change.',
    choices: [
      'Capital ₹ 6,00,000 and reserve ₹ 20,000',
      ['Capital ₹ 5,00,000 and reserve ₹ 20,000', 'Changed the reserve only.', 'The bonus shares are share capital from now on.', 'key'],
      ['Capital ₹ 6,00,000 and reserve ₹ 1,20,000', 'Changed the capital only.', 'The reserve paid for the shares.'],
      ['Capital ₹ 6,20,000 and reserve nil', 'Turned the whole reserve into capital.', 'Only 10,000 shares of ₹ 10 are given.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A company has 4,000 preference shares of ₹ 100 each. A call of ₹ 20 is unpaid on 200 of them, and holders of 100 fully paid shares cannot be found. It redeems what it may redeem, at par, out of profits. What goes to Capital Redemption Reserve?',
    hints: ['Which of the two groups is redeemed?'],
    working: '(4,000 − 200) × ₹ 100 = ₹ 3,80,000.',
    explanation: 'Shares with an unpaid call wait. Shares of holders who are not found are redeemed, although the payment waits.',
    choices: [
      ['₹ 3,70,000', 'Left out both groups.', 'The shares of holders who are not found are fully paid, and they are redeemed.', 'key'],
      ['₹ 3,96,000', 'Deducted only the unpaid calls.', 'A share that is not fully paid is not redeemed at all.'],
      ['₹ 3,90,000', 'Left out the wrong group.', 'The unpaid call stops a redemption. A holder who is not found does not.'],
      '₹ 3,80,000',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A company wants to redeem preference shares of ₹ 5,00,000 and has no free reserves. Which step makes the redemption possible under section 55 of the Companies Act, 2013?',
    hints: ['What counts as new capital?'],
    working: 'Section 55(2) names two sources: profits available for dividend, and a fresh issue of shares made for the redemption.',
    explanation: 'Without free profits, new shares must replace the whole face value.',
    choices: [
      ['An issue of debentures of ₹ 5,00,000', 'Took new debt for new capital.', 'It brings money, but creditors lose the protection of share capital.', 'key'],
      'An issue of equity shares with a face value of ₹ 5,00,000',
      ['A transfer of ₹ 5,00,000 from Revaluation Reserve', 'Used a gain that has not been realised.', 'It is not available for dividend.'],
      ['A sale of land for ₹ 5,00,000 at its book value', 'Took money for a source in law.', 'The sale brings cash, but neither profits nor share capital.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'For a redemption at par, the reserve test asks for at least 15,000 new shares of ₹ 10 each. The company also lacks ₹ 2,00,000 in the bank. The shares are issued at ₹ 12.50, in full thousands. How many must it issue?',
    hints: ['Both tests must be met.'],
    working: 'Money: ₹ 2,00,000 ÷ ₹ 12.50 = 16,000. Reserve test: 15,000. The larger number meets both.',
    explanation: 'One test looks at face value, the other at money. The issue must be large enough for each of them.',
    choices: [
      ['15,000', 'Looked at the reserve test only.', 'They bring ₹ 1,87,500, which is ₹ 12,500 too little.', 'key'],
      ['20,000', 'Divided the money by the face value.', 'Each share brings ₹ 12.50.'],
      ['31,000', 'Added the two numbers.', 'The same shares serve both tests.'],
      '16,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: capital out, capital in'),
  cardsLevel(T, 2, 'Cards: conditions, sums, entries'),
  questionLevel(T, 3, 'recognition', 'What the law asks for', 10, 0.8, { templateIds: ['A69.true-about-the-conditions', 'A69.match-term-and-meaning', 'A69.tf-redemption'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A69.paid-to-preference-shareholders', 'A69.transfer-to-capital-redemption-reserve', 'A69.call-before-the-redemption'] }),
  questionLevel(T, 5, 'guided', 'Reserves and entries, step by step', 8, 0.7, { templateIds: ['A69.reserves-that-may-be-transferred', 'A69.reserve-when-the-proceeds-are-given', 'A69.entry-on-redemption'], handwrittenIds: hwIds(T, 5) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Premium and new shares', 10, 0.7, { templateIds: ['A69.premium-that-profits-must-bear', 'A69.fewest-shares-at-par', 'A69.statements-on-the-premium', 'A69.true-about-the-law'] }),
  questionLevel(T, 7, 'medium', 'Bonus shares and missing holders', 10, 0.7, { templateIds: ['A69.reserve-left-after-a-bonus-issue', 'A69.paid-when-some-holders-are-not-found', 'A69.entry-on-redemption'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Redeemable preference shares', definition: 'Preference shares whose capital is paid back to the holders on the terms agreed at the issue.' },
  { term: 'Capital Redemption Reserve', definition: 'Free profits locked in to take the place of preference share capital that was repaid.' },
  { term: 'Premium on redemption', definition: 'The sum paid to the holders above the face value of their shares.' },
  { term: 'Profits available for dividend', definition: 'Realised profits and free reserves that a company may pay out to its members.' },
  { term: 'Fresh issue', definition: 'New shares issued, here for the purpose of a redemption.' },
  { term: 'Fully paid share', definition: 'A share on which the whole face value has been called and received.' },
  { term: 'Bonus share', definition: 'A share given to members without payment, out of reserves of the company.' },
  { term: 'Preference Shareholders Account', definition: 'The account that shows what is owed to holders of redeemed shares until they are paid.' },
  { term: 'Investor Education and Protection Fund', definition: 'A public fund that receives sums which investors have not claimed for seven years.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M1',
    unitTitle: 'Accounting for shares and debentures',
    title: 'Redemption of preference shares',
    summary:
      'The conditions of section 55, the transfer to Capital Redemption Reserve, and who bears the premium on redemption. Then the least new issue of shares, the entries and the bank balance, bonus shares afterwards, unpaid calls and holders who cannot be found.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
