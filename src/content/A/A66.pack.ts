/**
 * A66 Rights issue, bonus issue and sweat equity: the topic pack. Offers to present holders, the value of a right, reserves that
 * may pay up shares and the order of their use, partly paid shares, and shares given for know-how.
 */
import { drawInOrder, rightsValue, sweatEquityEntry } from '@/engine/accounting/shareCapital';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A66';

const concepts: Concept[] = [
  { id: 'c1', title: 'Rights issue: who is offered what', oneLiner: 'New shares go first to present holders, in proportion, for a price. They may pass the offer on.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Value of a right', oneLiner: 'Price after the issue − price of the rights share.', links: ['c1'] },
  { id: 'c3', title: 'Bonus issue and its conditions', oneLiner: 'Reserves become share capital. No money moves, and nobody gains a larger part.', links: ['c4', 'c1'] },
  { id: 'c4', title: 'Reserves for a bonus, and their order', oneLiner: 'Free reserves, securities premium and capital redemption reserve, never a revaluation gain.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Partly paid shares made fully paid', oneLiner: 'The call is met from free reserves only.', links: ['c4', 'c3'] },
  { id: 'c6', title: 'Sweat equity shares: the rules', oneLiner: 'For directors or employees, for know-how or value added, even at a discount.', links: ['c7'] },
  { id: 'c7', title: 'Sweat equity shares in the accounts', oneLiner: 'Fair value = cash + asset received + employee cost.', links: ['c6'] },
];

// ---------------------------------------------------------------- the worked examples

export const RIGHT = { held: 4, fresh: 1, market: 140, price: 90 } as const;
export const right = rightsValue(RIGHT);
/** 40,000 shares fully paid and 20,000 with ₹ 8 paid; then one bonus share for every three. */
export const BONUS = { full: 40_000, partly: 20_000, unpaid: 2, crr: 50_000, sp: 80_000, gr: 300_000 } as const;
export const call = BONUS.partly * BONUS.unpaid;
export const need = ((BONUS.full + BONUS.partly) / 3) * 10;
export const drawn = drawInOrder(need, [['crr', BONUS.crr], ['sp', BONUS.sp], ['gr', BONUS.gr - call]] as const);
export const sweat = sweatEquityEntry({ shares: 5000, face: 10, fair: 60, price: 20, asset: 120_000 });

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In the rights issue of Penna Ltd, Omkar holds 200 shares, takes no new shares and sells all the rights at their theoretical value. How much does Omkar receive?',
    hints: ['How many new shares could Omkar have taken?'],
    working: 'New shares offered: 200 ÷ 4 = 50. Each right: ₹ 130 − ₹ 90 = ₹ 40. Received: 50 × ₹ 40 = ₹ 2,000.',
    explanation: 'The price of the 200 shares held falls by ₹ 10 each, or ₹ 2,000 in all. The sale makes up for it.',
    choices: [
      ['₹ 2,500', 'Used the price before the issue.', 'A new share is worth ₹ 130, not ₹ 140, once the issue is made.', 'key'],
      '₹ 2,000',
      ['₹ 8,000', 'Counted one right for each share held.', 'It takes four shares to get one new one.'],
      ['₹ 500', 'Used the fall of ₹ 10 for each new share.', 'That is the value of the right for one share held.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Penna Ltd’s accountant wants to debit the ₹ 40,000 for the partly paid shares to Securities Premium, to save the General Reserve. Why is this not allowed?',
    hints: ['What does section 52 say about bonus shares?'],
    working: 'Section 52 lets the premium pay up new shares that are issued as fully paid bonus shares. The 20,000 shares were issued long ago.',
    explanation: 'A call on shares already issued is not among the uses of securities premium.',
    choices: [
      ['The premium is needed for the bonus issue', 'Took the plan of this company for a rule.', 'Even if there were premium to spare, it could not pay the call.', 'key'],
      ['Reserves may never be used to pay a call', 'Went too far.', 'Free reserves may be used.'],
      'The premium may pay up only new shares that are given fully paid',
      ['The holders have to agree to it first', 'Looked for a consent.', 'Consent does not add a use to section 52.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Rights issue**',
      'When a company wants to sell more shares, section 62 of the Companies Act tells it to ask its present equity shareholders first, in proportion to what they hold. This protects them: they can keep the same part of the company. The notice keeps the offer open for at least 7 days and at most 30. (The section itself speaks of 15 days or a shorter time set by the rules, and the rules now say 7.) A member may take the shares, let the offer lapse, or **renounce** it, which means passing it on to someone else. Unless the articles forbid that, the notice must say so. Shares left over are disposed of by the Board in a way that does not harm the members or the company.',
      '',
      'A company can go to outsiders or employees first, but only after a special resolution and, for outsiders, a price set by a registered valuer.',
      '',
      'The entries are those of any issue for cash: debit Bank, credit Equity Share Capital with the face value and Securities Premium with the rest.',
      '',
      '**What a right is worth**',
      'The new shares are sold below the market price, so the price of all shares falls. The **theoretical price after the issue** is the value of the old shares plus the new money, divided by all the shares.',
      '- Right to one new share = price after the issue − price of the rights share.',
      '- Right that goes with one share held = price before − price after.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Penna Ltd makes two issues',
    md: [
      `**Rights.** A share sells at ₹ ${RIGHT.market}. The company offers one new share for every four held at ₹ ${RIGHT.price}.`,
      `Price after the issue = (4 × 140 + 1 × 90) ÷ 5 = 650 ÷ 5 = **₹ ${right.exRights}**. The right to one new share is worth 130 − 90 = **₹ ${right.perFreshShare}**. For each share held that is ₹ 10, the same as the fall from ₹ 140 to ₹ 130.`,
      '',
      `**Bonus.** Take a later year. Penna Ltd has ${n(BONUS.full)} equity shares of ₹ 10 fully paid and ${n(BONUS.partly)} with ₹ 8 paid. Its reserves are Capital Redemption Reserve ${n(BONUS.crr)}, Securities Premium ${n(BONUS.sp)} and General Reserve ${n(BONUS.gr)}. It makes all shares fully paid and then gives one bonus share for every three held. It wants to keep as much of its free reserves as it can.`,
      '',
      `Call on the partly paid shares: 20,000 × 2 = ${r(call)}, from **General Reserve**.`,
      `Bonus: 60,000 ÷ 3 = 20,000 shares, or ${r(need)}. Capital Redemption Reserve gives ${n(BONUS.crr)}, Securities Premium ${n(BONUS.sp)}, and General Reserve the last ${n(70_000)}.`,
      `General Reserve left: 3,00,000 − 40,000 − 70,000 = **${r(190_000)}**.`,
    ].join('\n'),
    table: {
      caption: 'Journal of Penna Ltd: partly paid shares and bonus',
      head: ['Particulars', 'Dr. ₹', 'Cr. ₹'],
      rows: [
        ['General Reserve A/c Dr.', n(call), '—'],
        ['To Bonus to Shareholders A/c', '—', n(call)],
        ['Share Final Call A/c Dr. (20,000 × 2)', n(call), '—'],
        ['To Equity Share Capital A/c', '—', n(call)],
        ['Bonus to Shareholders A/c Dr.', n(call), '—'],
        ['To Share Final Call A/c', '—', n(call)],
        ['Capital Redemption Reserve A/c Dr.', n(drawn[0]![1]), '—'],
        ['Securities Premium A/c Dr.', n(drawn[1]![1]), '—'],
        ['General Reserve A/c Dr.', n(drawn[2]![1]), '—'],
        ['To Bonus to Shareholders A/c', '—', n(need)],
        ['Bonus to Shareholders A/c Dr.', n(need), '—'],
        ['To Equity Share Capital A/c (20,000 × 10)', '—', n(need)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Bonus issue: the conditions**',
      'A bonus issue gives fully paid shares to the present members for nothing. Section 63 lists what must be in place:',
      '- The articles allow it, and the members approve it in general meeting on the advice of the Board.',
      '- The company is not in default on deposits, on debt securities, or on dues of its employees such as provident fund and gratuity.',
      '- Partly paid shares, if any, are made fully paid.',
      '- It is not given in place of a dividend.',
      'Once the Board has announced its advice, the company cannot withdraw the issue.',
      '',
      '**Which reserves**',
      'Section 63 names three sources: free reserves, securities premium and capital redemption reserve. A reserve made by revaluing assets is barred. The law sets no order. Companies often use capital redemption reserve and securities premium first, as those can do little else, and keep the free reserves for dividends. If a question states an order, follow it.',
      '',
      'A **Capital Reserve** needs a closer look. Many questions let it pay for a bonus if the profit in it was received in cash, such as the profit on a reissue of forfeited shares. State this as your assumption. A capital profit that has not been received in cash is left out.',
      '',
      'To pay up shares that are **partly paid**, only free reserves will do. The other two may pay up new shares issued as fully paid, and nothing else in this field.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Sweat equity shares**',
      'Section 54 lets a company reward its directors or employees with shares. The price may be below face value, or the shares may pay for know-how, rights in an intellectual property, or other value added. The rules for unlisted companies are:',
      '- A special resolution, good for allotments within 12 months.',
      '- In one year, at most 15% of the paid-up equity capital or shares with an issue value of ₹ 5 crore, **whichever is higher**. In all, not more than 25% of the paid-up equity capital at any time. A start-up has a wider limit for some years.',
      '- Shares and know-how valued by a registered valuer.',
      '- The shares locked in for three years from allotment.',
      'Listed companies follow the regulations of SEBI.',
      '',
      '**In the accounts**',
      'The shares are recorded at fair value. Take 5,000 shares of ₹ 10 each with a fair value of ₹ 60, issued at ₹ 20 to an engineer who also hands over a process valued at ₹ 1,20,000.',
      `- Value given: 5,000 × 60 = ${r(sweat.value)}.`,
      `- Cash: ${r(sweat.cash)}. Asset, at the valuer’s amount: ${r(sweat.asset)}.`,
      `- The rest, ${r(sweat.expense)}, is **employee cost** in the Statement of Profit and Loss.`,
      `- Credit Equity Share Capital with ${r(sweat.capital)} and Securities Premium with ${r(sweat.premium)}.`,
      'If the engineer brings no asset that can be recorded, everything above the cash is employee cost.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does a bonus issue leave a shareholder no richer?**',
      'Suppose you hold 3 shares out of 300 in a company worth ₹ 30,000. Your part is ₹ 300. After a bonus of one for three you hold 4 shares out of 400. The company still has the same machines, stock and cash, so it is still worth ₹ 30,000 and your part is still ₹ 300. Only the price of one share has changed, from ₹ 100 to ₹ 75.',
      'A rights issue is different in one way: money comes in. The holder who pays gets value for it. The holder who neither pays nor sells the right loses, because others buy new shares for less than they are worth.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Rights issue', 'New shares offered first to present equity holders, in proportion to their paid-up capital, for a price.', 'One new share for every four held at ₹ 90.', 'Mixing it up with a bonus issue, which asks for no money.'),
  card('c1', 'Time for a rights offer', 'At least 7 days and at most 30 days.', 'Offer from 3 June to 24 June.', 'Letting the Board set any time it likes.'),
  card('c1', 'Renouncing a right', 'Passing the offer to another person, for a price or not. Allowed unless the articles forbid it.', 'Selling 50 rights at ₹ 40.', 'Thinking that the company buys the right back.'),
  card('c2', 'Theoretical price after a rights issue', '(Old shares × market price + new shares × rights price) ÷ all shares.', '(4 × 140 + 90) ÷ 5 = ₹ 130.', 'Taking the plain average of the two prices.'),
  card('c2', 'Value of the right to one new share', 'Price after the issue − rights price.', '130 − 90 = ₹ 40.', 'Using the price before the issue.'),
  card('c2', 'Value of the right for one share held', 'Price before − price after the issue.', '140 − 130 = ₹ 10.', 'Using it for each new share.'),
  card('c3', 'Bonus issue', 'Fully paid shares given to present holders without a payment. Reserves are debited and share capital credited, at face value.', '20,000 shares: ₹ 2,00,000 from reserves.', 'Recording it at the market price.'),
  card('c3', 'Conditions for a bonus issue', 'Articles, Board’s advice, general meeting, no default on deposits, debt securities or staff dues, all shares fully paid.', 'Partly paid shares are first made full.', 'Giving bonus shares in place of a dividend.'),
  card('c3', 'Effect of a bonus issue', 'More shares, lower price, same total funds, same part for each holder.', 'One for one: the price halves in theory.', 'Counting the new shares as a gain.'),
  card('c4', 'Sources of fully paid bonus shares', 'Free reserves, securities premium, capital redemption reserve.', 'CRR 50,000, premium 80,000, General Reserve 70,000.', 'Using a revaluation reserve.'),
  card('c4', 'Capital Reserve as a source of a bonus', 'Usually accepted if the profit was received in cash. State it as an assumption.', 'Profit on a reissue of forfeited shares.', 'Using a capital profit that exists only on paper.'),
  card('c4', 'Order of the reserves', 'Free choice of the company. Usual: capital redemption reserve, securities premium, then free reserves.', 'The first two cannot pay a dividend.', 'Calling the usual order a rule of law.'),
  card('c5', 'Partly paid shares made full', 'A final call is made and met from free reserves through Bonus to Shareholders Account.', '20,000 × ₹ 2 = ₹ 40,000.', 'Using securities premium or capital redemption reserve.'),
  card('c6', 'Sweat equity shares', 'Shares for directors or employees at a discount or for know-how, rights in a property or value added. Section 54.', 'Shares to a chemist for a formula.', 'Thinking that section 53 forbids the discount.'),
  card('c6', 'Limits on sweat equity shares', 'A year: 15% of paid-up equity capital or ₹ 5 crore of issue value, whichever is higher. In all: 25%.', '₹ 2 crore capital: ₹ 5 crore of value may be higher.', 'Taking the lower of the two.'),
  card('c6', 'Lock-in of sweat equity shares', 'Three years from allotment for an unlisted company.', 'Allotted 1 May 2026, free from 1 May 2029.', 'Counting from the date of the resolution.'),
  card('c7', 'Employee cost of sweat equity shares', 'Fair value of the shares − cash received − value of an asset received.', '3,00,000 − 1,00,000 − 1,20,000 = ₹ 80,000.', 'Adding the cost to the asset.'),
  card('c7', 'Asset received for sweat equity shares', 'Recorded at the amount of the valuer’s report, then written off over its life.', 'Process at ₹ 1,20,000 over 6 years.', 'Recording it at the value of the shares.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company makes a rights issue at a price below the market price. Bhuvan, a small shareholder, does nothing. What happens to Bhuvan?',
    hints: ['What do the new shares do to the price of the old ones?'],
    working: 'The number of shares held stays the same, the price of each falls, and the total number of shares grows.',
    explanation: 'The offer has a value only if it is taken up or sold.',
    choices: [
      ['Bhuvan’s holding keeps its value, as no share was taken away', 'Counted shares and not their price.', 'New shares sold below the market price bring the price down.', 'key'],
      'Bhuvan’s part of the company and the value of the holding both fall',
      ['Bhuvan is paid the value of the rights by the company', 'Expected money from the company.', 'Rights are sold to other people, not to the company.'],
      ['Bhuvan’s part of the company grows, as others have paid', 'Turned the effect round.', 'Those who take the new shares get a larger part.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Shares sell at ₹ 220. The company offers two new shares for every five held at ₹ 150. What is the theoretical value of the right that goes with **one share held**?',
    hints: ['How far does the price of a share held fall?'],
    working: 'Price after: (5 × 220 + 2 × 150) ÷ 7 = 1,400 ÷ 7 = ₹ 200. For one share held: 220 − 200 = ₹ 20.',
    explanation: 'Check: the right to one new share is worth 200 − 150 = ₹ 50, and 2 × 50 ÷ 5 = ₹ 20.',
    choices: [
      ['₹ 50', 'Gave the value of the right to one new share.', 'Five shares held carry two such rights.', 'key'],
      ['₹ 70', 'Took the gap between the two prices.', 'The price does not stay at ₹ 220.'],
      ['₹ 28', 'Shared the full gap of ₹ 70 over the shares held.', 'Two rights at ₹ 50, not at ₹ 70, go with five shares.'],
      '₹ 20',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A company has Capital Redemption Reserve of ₹ 3,00,000, Securities Premium of ₹ 1,00,000, Revaluation Reserve of ₹ 4,00,000 and General Reserve of ₹ 2,50,000. All its 90,000 shares of ₹ 10 each are fully paid. Which is the largest bonus issue that it can make?',
    hints: ['Leave out the reserve that section 63 bars.'],
    working: 'Usable: 3,00,000 + 1,00,000 + 2,50,000 = ₹ 6,50,000. One for two needs ₹ 4,50,000. Two for three needs ₹ 6,00,000. Three for four needs ₹ 6,75,000.',
    explanation: 'Two for three takes ₹ 6,00,000, which is within ₹ 6,50,000. Three for four is not.',
    choices: [
      ['One new share for every two held', 'Stopped too early.', '₹ 2,00,000 would be left, enough for a larger issue.'],
      ['One new share for each share held', 'Used the Revaluation Reserve.', 'It may not pay up bonus shares.', 'key'],
      'Two new shares for every three held',
      ['Three new shares for every four held', 'Overlooked that ₹ 25,000 is missing.', 'It would need ₹ 6,75,000.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A company issues 2,000 sweat equity shares of ₹ 10 each at ₹ 30. The fair value is ₹ 100. The holder also brings a design valued at ₹ 90,000, which is recorded as an asset. How much is credited to Securities Premium if the shares are recorded at fair value?',
    hints: ['The credit side has share capital and premium. Their total is the fair value of the shares.'],
    working: 'Fair value: 2,000 × ₹ 100 = ₹ 2,00,000. Share capital: ₹ 20,000. Premium: ₹ 1,80,000.',
    explanation: 'Debits: Bank ₹ 60,000, design ₹ 90,000, employee cost ₹ 50,000.',
    choices: [
      ['₹ 40,000', 'Used the price paid in cash.', 'The shares are recorded at fair value, of which the cash is a part.', 'key'],
      '₹ 1,80,000',
      ['₹ 1,40,000', 'Took the fair value above the cash.', 'That gap is split between the design and employee cost.'],
      ['₹ 50,000', 'Gave the employee cost.', 'That is a debit.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A company has 50,000 shares of ₹ 10 each and reserves of ₹ 12,00,000, all free. It gives two bonus shares for every five held. Then it makes a rights issue of one new share for every seven held after the bonus, at ₹ 25. All is taken up. What are capital and reserves together after both issues?',
    hints: ['Which of the two issues brings in money?'],
    working: 'Before: 5,00,000 + 12,00,000 = ₹ 17,00,000. The bonus changes nothing in total. Shares: 70,000. Rights: 10,000 × ₹ 25 = ₹ 2,50,000. After: ₹ 19,50,000.',
    explanation: 'The bonus moves ₹ 2,00,000 from reserves to capital. The rights issue adds cash.',
    choices: [
      ['₹ 21,50,000', 'Added the bonus shares to the total.', 'They came out of the reserves.', 'key'],
      ['₹ 18,00,000', 'Left out the premium on the rights shares.', 'It is part of the money received.'],
      ['₹ 17,50,000', 'Deducted the bonus shares.', 'What the reserves lose, the capital gains.'],
      '₹ 19,50,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: three ways to issue more shares'),
  cardsLevel(T, 2, 'Cards: rights, bonus and sweat equity'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, { templateIds: ['A66.match-the-issue', 'A66.which-step-was-taken', 'A66.pick-the-reserve', 'A66.tf-bonus-issues'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A66.money-raised-by-a-rights-issue', 'A66.price-after-a-rights-issue', 'A66.sum-capitalised-by-a-bonus', 'A66.sweat-equity-for-services'] }),
  questionLevel(T, 5, 'guided', 'Rights and reserves, step by step', 8, 0.7, { templateIds: ['A66.rights-sold-by-a-holder', 'A66.reserves-open-to-a-bonus', 'A66.general-reserve-after-a-bonus', 'A66.partly-paid-shares-made-full'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rights and bonus issues', 10, 0.7, { templateIds: ['A66.true-on-rights-issues', 'A66.statements-on-bonus-issues', 'A66.rights-sold-by-a-holder', 'A66.general-reserve-after-a-bonus', 'A66.reserves-open-to-a-bonus'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Sweat equity shares', 10, 0.7, { templateIds: ['A66.true-on-sweat-equity', 'A66.sweat-equity-allowed-in-a-year', 'A66.sweat-equity-with-an-asset', 'A66.partly-paid-shares-made-full'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Rights issue', definition: 'An issue offered first to present equity shareholders, in proportion to their holdings, for a price.' },
  { term: 'Renunciation', definition: 'Passing a rights offer on to another person.' },
  { term: 'Cum-right price', definition: 'The market price of a share while the right to a new issue still goes with it.' },
  { term: 'Theoretical price after a rights issue', definition: 'The total value of old shares and new money, divided by the number of all shares.' },
  { term: 'Bonus issue', definition: 'An issue of fully paid shares to present holders, paid up from reserves.' },
  { term: 'Capitalisation of reserves', definition: 'Turning reserves into share capital.' },
  { term: 'Free reserves', definition: 'Reserves that the company could distribute as dividend. Unrealised gains and gains on revaluation are left out.' },
  { term: 'Capital Redemption Reserve', definition: 'A reserve set up when shares are redeemed or bought back out of profits. It may be used for fully paid bonus shares.' },
  { term: 'Bonus to Shareholders Account', definition: 'The account that holds the sum taken from reserves until the shares are given.' },
  { term: 'Sweat equity shares', definition: 'Shares given to directors or employees at a discount or for know-how, rights in an intellectual property, or value added.' },
  { term: 'Registered valuer', definition: 'A person registered under the Companies Act to value shares, assets and other property.' },
  { term: 'Lock-in period', definition: 'The time during which a holder may not sell the shares.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M1',
    unitTitle: 'Accounting for shares and debentures',
    title: 'Rights issue, bonus issue and sweat equity',
    summary:
      'Three ways to issue shares that are not a sale to the public. A rights issue offers new shares to present holders for a price. A bonus issue turns reserves into shares. Sweat equity shares reward know-how. What each needs under the law, what a right is worth, which reserves may be used, and the entries.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
