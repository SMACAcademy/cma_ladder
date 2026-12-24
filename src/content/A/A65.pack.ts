/**
 * A65 Issue of shares: the topic pack. Kinds of capital, issues at par and at a premium, over-subscription and pro-rata allotment,
 * calls in arrears and in advance, forfeiture, reissue, shares for assets, and the uses of securities premium.
 */
import { forfeitureEntry, reissueEntry, sharesAppliedFor, splitApplicationMoney } from '@/engine/accounting/shareCapital';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A65';

const concepts: Concept[] = [
  { id: 'c1', title: 'Kinds of capital and the issue price', oneLiner: 'Capital is permitted, offered, taken, called and paid. No share is issued below its face value.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Securities premium and its uses', oneLiner: 'The part of the price above face value has its own account and a short list of uses.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Over-subscription and pro-rata allotment', oneLiner: 'Each applicant gets a part of what was asked for. The excess money waits for later dues.', links: ['c4', 'c5'] },
  { id: 'c4', title: 'Calls in arrears and in advance', oneLiner: 'Late money costs the shareholder interest. Early money costs the company interest.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Forfeiture of shares', oneLiner: 'The holder loses the shares. The company keeps the money received.', links: ['c6', 'c2'] },
  { id: 'c6', title: 'Reissue and capital reserve', oneLiner: 'Profit on the shares sold again = sum forfeited on them − discount allowed.', links: ['c5'] },
  { id: 'c7', title: 'Shares issued for assets or services', oneLiner: 'Number of shares = price agreed ÷ issue price.', links: ['c1', 'c2'] },
];

// ---------------------------------------------------------------- the worked example

/** Koyna Ltd offers 10,000 shares of ₹ 10 at a premium of ₹ 2; Jaya, with 200 of them, pays only on application. */
export const ISSUE = { face: 10, premium: 2, application: 3, allotment: 4, call: 5, all: 20_000, refused: 5000, shares: 10_000, hers: 200, again: 150, price: 8 } as const;
const group = { applied: ISSUE.all - ISSUE.refused, allotted: ISSUE.shares };
const terms = { application: ISSUE.application, allotment: ISSUE.allotment, calls: [ISSUE.call] };
export const split = splitApplicationMoney(group, terms, false);
export const herPaid = sharesAppliedFor(ISSUE.hers, group) * ISSUE.application;
export const herLate = ISSUE.hers * ISSUE.allotment - (herPaid - ISSUE.hers * ISSUE.application);
export const gone = forfeitureEntry({ shares: ISSUE.hers, calledUp: ISSUE.face, capitalReceived: herPaid, premiumNotReceived: ISSUE.hers * ISSUE.premium });
export const sold = reissueEntry({ shares: ISSUE.again, price: ISSUE.price, paidUp: ISSUE.face, forfeitedPerShare: herPaid / ISSUE.hers });

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'In the issue of Koyna Ltd, Rohan had applied for 600 shares and was in the group that shared pro rata. How much cash does Rohan pay on allotment?',
    hints: ['How many shares does Rohan get, and how much excess money is with the company?'],
    working: 'Allotted: 600 × 10,000 ÷ 15,000 = 400. Due: 400 × ₹ 4 = ₹ 1,600. Excess: 200 × ₹ 3 = ₹ 600. To pay: ₹ 1,000.',
    explanation: 'The money sent for the 200 shares not allotted meets a part of the allotment.',
    choices: [
      ['₹ 1,600', 'Left out the excess application money.', 'It was kept to be used on allotment.', 'key'],
      ['₹ 1,800', 'Counted 600 shares and deducted the excess.', 'Only 400 shares were allotted.'],
      '₹ 1,000',
      ['₹ 200', 'Left out the premium of ₹ 2 a share.', 'It is payable with the allotment money.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Suppose Koyna Ltd had reissued all 200 of Jaya’s shares at ₹ 8 each. How much would go to Capital Reserve?',
    hints: ['₹ 900 had been forfeited on the 200 shares.'],
    working: '₹ 900 − 200 × ₹ 2 = ₹ 500.',
    explanation: 'The whole sum forfeited is now free, and the discount of ₹ 400 is met from it.',
    choices: [
      ['₹ 900', 'Left out the discount on the reissue.', '₹ 2 a share is needed to make the shares fully paid.', 'key'],
      '₹ 500',
      ['₹ 375', 'Took the profit on 150 shares.', 'Here all 200 are reissued.'],
      ['₹ 400', 'Gave the discount.', 'The reserve takes what is left after it.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Capital in steps**',
      'The memorandum fixes the most that a company may issue: its **authorised** capital. The part offered to investors is **issued**, and the part they take is **subscribed**. The company may ask for the money in stages: with the application, on allotment, and in one or more calls. What it has asked for so far is **called up**, and what has come in is **paid up**.',
      '',
      '**The price**',
      'A share has a face value, such as ₹ 10. It may be issued at that price, which is an issue at par, or above it, at a **premium**. It may not be issued below it. Section 53 of the Companies Act makes shares issued at a discount void, and the money must go back with interest at 12% a year. There are two exceptions: sweat equity shares under section 54, and shares given to lenders for their debt under a resolution plan or restructuring scheme that follows the rules of the Reserve Bank.',
      '',
      'The entries follow the stages. Money received goes to an application, allotment or call account. Each account is debited when the money falls due, with Share Capital credited for the face value and Securities Premium for the premium.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: too many applications, and one holder who does not pay',
    md: [
      `Koyna Ltd offers ${n(ISSUE.shares)} equity shares of ₹ ${ISSUE.face} at a premium of ₹ ${ISSUE.premium}. ₹ ${ISSUE.application} is payable on application, ₹ ${ISSUE.allotment} on allotment with the premium, and ₹ ${ISSUE.call} on the call. Applications come for ${n(ISSUE.all)} shares. Those for ${n(ISSUE.refused)} are refused, and the rest share the issue **pro rata**, 2 shares for every 3 applied for. Excess money is kept for allotment and counts as share capital.`,
      '',
      `**Application.** Received ${n(ISSUE.all * ISSUE.application)}, returned ${n(ISSUE.refused * ISSUE.application)}. The shares allotted need ${n(split.onApplication)}, so ${r(split.excess)} is left for allotment.`,
      `**Allotment.** Due ${n(split.allotmentDue)} less ${n(split.excess)} = ${r(split.allotmentLeft)}.`,
      '',
      `**Jaya** gets ${ISSUE.hers} shares, so Jaya had applied for 300 and sent ${r(herPaid)}. Jaya pays nothing more. Allotment money unpaid: ${ISSUE.hers} × 4 − 100 × 3 = **${r(herLate)}**. Unpaid on the call: ${r(ISSUE.hers * ISSUE.call)}. The shares are forfeited, and ${ISSUE.again} of them are reissued as fully paid at ₹ ${ISSUE.price}.`,
      '',
      `Each forfeited share carries 900 ÷ 200 = ₹ 4.50. **Capital Reserve** gets ${ISSUE.again} × (4.50 − 2) = **${r(sold.capitalReserve)}**. The other 50 shares keep ${r(225)} in Forfeited Shares.`,
    ].join('\n'),
    table: {
      caption: 'Journal of Koyna Ltd: forfeiture and reissue',
      head: ['Particulars', 'Dr. ₹', 'Cr. ₹'],
      rows: [
        ['Equity Share Capital A/c Dr. (200 × 10)', n(gone.capital), '—'],
        ['Securities Premium A/c Dr. (200 × 2, never received)', n(gone.premium), '—'],
        ['To Calls in Arrears A/c (500 + 1,000)', '—', n(gone.unpaid)],
        ['To Forfeited Shares A/c', '—', n(gone.forfeited)],
        ['Bank A/c Dr. (150 × 8)', n(sold.bank), '—'],
        ['Forfeited Shares A/c Dr. (150 × 2)', n(sold.discount), '—'],
        ['To Equity Share Capital A/c', '—', n(sold.capital)],
        ['Forfeited Shares A/c Dr.', n(sold.capitalReserve), '—'],
        ['To Capital Reserve A/c', '—', n(sold.capitalReserve)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Several groups of applicants**',
      'A company may allot in full to small applicants, one share for two to others, and one for ten to the largest. Work out each group by itself. Excess money goes first to allotment. Whether it may then be kept for calls depends on the terms of the issue. If it is kept, it goes to **Calls in Advance**. The rest is returned. The excess of one group never pays the dues of another. If fewer shares are applied for than offered, there is nothing to share out: every valid applicant gets the number asked for, once the minimum subscription is reached.',
      '',
      '**Late and early money**',
      'Money called but not paid is a **call in arrears**. It is deducted from called-up capital. Money paid before it is called is a **call in advance**. It is a current liability, and section 50 allows it only if the articles do.',
      '- The articles may fix the interest on both.',
      '- If they are silent, Table F of the Act applies unless it is excluded: at most **10%** a year on calls in arrears, and at most **12%** on calls in advance unless a general meeting decides otherwise. The Board may charge less on arrears, or nothing.',
      '- Interest on arrears runs from the due date to the date of payment. Interest on advances runs from the day the money comes in until the call falls due.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Uses of securities premium under section 52',
      head: ['Use', 'Most companies: section 52(2)', 'Prescribed class: section 52(3)'],
      rows: [
        ['Fully paid bonus shares', 'Yes', 'Yes, equity shares'],
        ['Buy-back under section 68', 'Yes', 'Yes'],
        ['Expenses, commission or discount on an issue', 'Yes, shares and debentures', 'Equity shares only'],
        ['Preliminary expenses', 'Yes', 'No'],
        ['Premium on redemption of debentures or preference shares', 'Yes', 'No'],
        ['Dividend, or a call on partly paid shares', 'No', 'No'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      'Section 52(3) is for companies of a class to be prescribed, whose accounts follow the accounting standards laid down for that class. It is usually read as covering companies on Ind AS. A question should tell you which list applies.',
      '',
      '**Forfeiture**',
      'If the articles allow it, and after the notice they ask for, the company can take back shares on which a call is unpaid. The entry undoes what was credited:',
      '- **Debit Share Capital** with the sum called up, even if that is less than the face value.',
      '- **Debit Securities Premium** only with a premium that was called but not received. A premium received stays where it is.',
      '- **Credit Calls in Arrears** with what is unpaid, and **Forfeited Shares** with the capital received.',
      '',
      '**Reissue**',
      'The company may sell the shares again at any price, so long as the sum forfeited and the new price together reach the paid-up value. A discount is debited to Forfeited Shares. A price above the paid-up value adds to Securities Premium. The profit on the shares reissued goes to **Capital Reserve**. The balance for shares not yet reissued stays in Forfeited Shares, and is shown under Share Capital.',
      '',
      'A holder who cannot pay may also **surrender** the shares, if the articles allow it. The holder gives them back of free will, so no notice of forfeiture is needed. The entries are the same.',
      '',
      '**Shares not issued for cash**',
      'If shares pay for an asset or a business, divide the agreed price by the issue price. Record the premium as in an issue for cash. If they pay promoters for forming the company, the cost is an expense, as AS 26 does not allow start-up costs to be carried as an asset. The notes to accounts state how many shares were issued other than for cash in the last five years.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the profit on a reissue wait until the shares are sold?**',
      'The money received from Jaya looks like a gain on the day of forfeiture. But the company now holds shares that have no owner, and it may have to sell them at a discount. The sum kept is the cover for that discount. When 150 shares are sold, the company knows how much of their ₹ 675 was needed, and only then is the rest a profit.',
      'It is a capital profit because it comes from dealing in the company’s own shares, not from its trade.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Authorised, issued, subscribed capital', 'What the memorandum permits, what is offered, and what investors take.', '50,000 permitted, 30,000 offered, 28,000 taken.', 'Showing authorised capital as money received.'),
  card('c1', 'Called-up and paid-up capital', 'What has been asked for, and what has come in. The difference is calls in arrears.', '₹ 8 called on 1,000 shares, ₹ 7,700 received.', 'Using the face value when a part is uncalled.'),
  card('c1', 'Issue at a discount', 'Void under section 53. Exceptions: sweat equity, and debt turned into shares under a resolution plan or restructuring scheme that follows Reserve Bank rules.', 'A share of ₹ 10 offered at ₹ 9 to the public.', 'Thinking that members can approve it.'),
  card('c2', 'Securities premium', 'Issue price less face value. Credited when it falls due to an account of its own.', '₹ 10 share at ₹ 14: ₹ 4.', 'Adding it to Share Capital.'),
  card('c2', 'Uses of securities premium, section 52(2)', 'Fully paid bonus shares, preliminary expenses, costs and discount on issues, premium on redemption, buy-back.', 'Discount on debentures written off.', 'Paying a dividend out of it.'),
  card('c2', 'Uses of securities premium, section 52(3)', 'For the prescribed class: fully paid equity bonus shares, costs of an equity issue, buy-back.', 'Commission on equity shares, yes. Preliminary expenses, no.', 'Using the longer list for every company.'),
  card('c3', 'Pro-rata allotment', 'Shares allotted ÷ applications that share in the issue, the same for everyone in the group.', '10,000 for 15,000: 2 for every 3.', 'Counting refused applications in the ratio.'),
  card('c3', 'Use of excess application money', 'First allotment, then calls if the terms allow, and the rest is returned.', '₹ 15,000 kept against allotment of ₹ 40,000.', 'Setting one group’s excess against another’s dues.'),
  card('c3', 'Allotment money unpaid after pro rata', 'Allotment due on the shares − excess application money on them.', '200 × 4 − 100 × 3 = ₹ 500.', 'Taking the full ₹ 800 as unpaid.'),
  card('c4', 'Interest on calls in arrears', 'From the due date to the date of payment, at the rate in the articles. Under Table F, at most 10% a year.', '₹ 6,000 × 10% × 3 ÷ 12 = ₹ 150.', 'Using the 12% meant for advances.'),
  card('c4', 'Interest on calls in advance', 'From the day the money comes in until the call falls due. Under Table F, at most 12% a year unless a general meeting decides otherwise.', '₹ 6,000 × 12% × 2 ÷ 12 = ₹ 120.', 'Paying it only if there is a profit.'),
  card('c4', 'Calls in advance in the Balance Sheet', 'Other Current Liabilities, until the call is made.', '₹ 900 received early on 30 shares.', 'Adding them to Share Capital.'),
  card('c5', 'Entry on forfeiture', 'Debit Share Capital with the sum called up. Credit Calls in Arrears with the unpaid part and Forfeited Shares with the capital received.', '2,000 = 1,100 unpaid + 900 kept, at par.', 'Debiting the face value when it is not fully called.'),
  card('c5', 'Premium on forfeited shares', 'Received: leave it in Securities Premium. Called but not received: debit Securities Premium.', '200 × ₹ 2 unpaid: debit ₹ 400.', 'Moving a premium received to Forfeited Shares.'),
  card('c6', 'Lowest price on reissue', 'Paid-up value − capital received on the share before.', '₹ 10 − ₹ 4.50 = ₹ 5.50.', 'Thinking that it may not be below face value.'),
  card('c6', 'Profit on reissue', 'Shares reissued × (sum forfeited on each − discount on each), to Capital Reserve.', '150 × (4.50 − 2) = ₹ 375.', 'Transferring the balance of all the forfeited shares.'),
  card('c6', 'Balance of Forfeited Shares', 'The sum received on shares not yet reissued. Shown as an addition to Share Capital.', '50 × 4.50 = ₹ 225.', 'Showing it as a reserve.'),
  card('c7', 'Shares issued for an asset', 'Number = agreed price ÷ issue price. Face value to Share Capital, the rest to Securities Premium.', '₹ 1,20,000 ÷ ₹ 12 = 10,000 shares.', 'Dividing by the face value.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A company has called ₹ 7 on its shares of ₹ 10 each, issued at par. It forfeits 400 shares on which ₹ 3 a share was received. With how much is Share Capital debited?',
    hints: ['How much had been credited to it for these shares?'],
    working: '400 × ₹ 7 = ₹ 2,800.',
    explanation: 'The debit cancels what was credited so far: the sum called up.',
    choices: [
      ['₹ 4,000', 'Used the face value.', '₹ 3 a share has never been called or credited.', 'key'],
      ['₹ 1,200', 'Used the money received.', 'That is credited to Forfeited Shares.'],
      '₹ 2,800',
      ['₹ 1,600', 'Used the money that is unpaid.', 'That is credited to Calls in Arrears.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A company receives applications for 9,000 of the 10,000 shares it offers. The issue has a premium, and the minimum subscription has been reached. Which statement is right?',
    hints: ['Is there anything to share out?'],
    working: '9,000 shares are allotted. Issued capital covers 10,000 shares and subscribed capital 9,000.',
    explanation: 'With fewer applications than shares, valid applicants get all the shares that they asked for.',
    choices: [
      ['Each applicant is allotted 10 shares for every 9 applied for', 'Shared the issue pro rata.', 'Nobody can be given more shares than were asked for.', 'key'],
      'Each valid applicant is allotted the number applied for',
      ['The company allots 10,000 shares and shows 1,000 as calls in arrears', 'Took shares without a buyer as shares unpaid.', 'Arrears are owed by a holder. These shares have none.'],
      ['Issued capital falls to the 9,000 shares applied for', 'Mixed up issued and subscribed capital.', 'All 10,000 shares were offered.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A company’s articles adopt Table F. Esha paid a call of ₹ 24,000 five months late. Omkar paid a call of ₹ 30,000 four months early. The Board charges and pays the full rates that Table F allows without a general meeting. What is the net effect on the company’s profit?',
    conventions: ['Interest is simple and is worked by the month.'],
    hints: ['The two rates are not the same.'],
    working: 'Esha: ₹ 24,000 × 10% × 5 ÷ 12 = ₹ 1,000, income. Omkar: ₹ 30,000 × 12% × 4 ÷ 12 = ₹ 1,200, an expense. Net: ₹ 200 less profit.',
    explanation: 'Table F has 10% as the upper rate for arrears and 12% for advances.',
    choices: [
      ['₹ 200 more profit', 'Used 12% on the arrears and 10% on the advance.', 'It is the other way round: 10% on arrears and 12% on advances.', 'key'],
      ['Nil', 'Used 10% for both calls.', 'The upper rate on advances is 12%.'],
      ['₹ 2,200 less profit', 'Added the two sums of interest.', 'One is received and the other is paid.'],
      '₹ 200 less profit',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A company bound by the narrower list in section 52(3) has ₹ 5,00,000 in Securities Premium. It has paid ₹ 40,000 as commission on equity shares, ₹ 25,000 as commission on debentures and ₹ 30,000 as preliminary expenses. How much of this can it charge to the premium?',
    hints: ['Only one kind of security is on the narrower list.'],
    working: 'Commission on equity shares: ₹ 40,000. The other two are only in section 52(2).',
    explanation: 'The narrower list allows the costs of an issue of equity shares, and nothing for debentures or formation.',
    choices: [
      ['₹ 95,000', 'Used the longer list.', 'It is for companies outside the prescribed class.', 'key'],
      ['₹ 65,000', 'Allowed the commission on debentures too.', 'Section 52(3) names equity shares only.'],
      ['₹ 70,000', 'Allowed the preliminary expenses too.', 'They are in section 52(2) alone.'],
      '₹ 40,000',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Kabir held 100 shares of ₹ 10 each, issued at a premium of ₹ 5 payable on allotment. Kabir paid ₹ 2 on application and ₹ 9 on allotment, but not the call of ₹ 4. The shares were forfeited and reissued as fully paid at ₹ 12 each. How much goes to Capital Reserve?',
    hints: ['Split the ₹ 11 received into capital and premium.'],
    working: 'Capital received: ₹ 2 + ₹ 4 = ₹ 6 a share, or ₹ 600. No discount was given on the reissue, so ₹ 600 goes to Capital Reserve. The extra ₹ 200 is securities premium.',
    explanation: 'The first premium stays in Securities Premium, and so does the ₹ 2 a share above face value on the reissue.',
    choices: [
      ['₹ 1,100', 'Counted the premium on the first issue.', 'It was received and stays in Securities Premium.', 'key'],
      ['₹ 800', 'Added the excess on the reissue.', 'A price above the face value is a premium on the shares.'],
      '₹ 600',
      ['₹ 400', 'Took the unpaid call.', 'That was credited to the arrears.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A company buys a building for ₹ 9,00,000. It pays ₹ 1,50,000 in cash and the rest in equity shares of ₹ 100 each, issued at ₹ 125. What is credited to Share Capital?',
    hints: ['How many shares make up ₹ 7,50,000?'],
    working: '₹ 7,50,000 ÷ ₹ 125 = 6,000 shares. Capital: 6,000 × ₹ 100 = ₹ 6,00,000. Premium: ₹ 1,50,000.',
    explanation: 'The shares pay for the asset at their issue price, and capital takes only the face value.',
    choices: [
      ['₹ 7,50,000', 'Credited the premium to Share Capital.', '₹ 25 a share goes to Securities Premium.', 'key'],
      '₹ 6,00,000',
      ['₹ 7,20,000', 'Left out the cash.', 'Only ₹ 7,50,000 is paid in shares.'],
      ['₹ 9,00,000', 'Credited the cost of the building.', 'A part was paid in cash, and a part is premium.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from application to reissue'),
  cardsLevel(T, 2, 'Cards: capital, premium, calls and forfeiture'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, { templateIds: ['A65.match-kind-of-capital', 'A65.true-on-the-issue-price', 'A65.entry-for-the-event', 'A65.tf-forfeited-shares'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A65.shares-issued-for-an-asset', 'A65.shares-applied-for', 'A65.interest-on-a-late-call', 'A65.sum-forfeited-at-par', 'A65.lowest-reissue-price'] }),
  questionLevel(T, 5, 'guided', 'Allotment and forfeiture, step by step', 8, 0.7, { templateIds: ['A65.cash-on-allotment', 'A65.sum-forfeited-when-the-premium-was-paid', 'A65.capital-reserve-when-a-part-is-reissued', 'A65.premium-in-shares-issued-to-a-seller'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Premium, calls and capital', 10, 0.7, { templateIds: ['A65.pick-a-use-of-the-premium', 'A65.statements-on-securities-premium', 'A65.statements-on-calls', 'A65.interest-on-calls-paid-early', 'A65.share-capital-in-the-balance-sheet'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 7, 'medium', 'Forfeiture and reissue', 10, 0.7, { templateIds: ['A65.true-on-forfeiture', 'A65.sum-forfeited-when-the-premium-was-paid', 'A65.capital-reserve-when-a-part-is-reissued', 'A65.cash-on-allotment'], handwrittenIds: hwIds(T, 6) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Face value', definition: 'The value printed on a share, at which it enters Share Capital.' },
  { term: 'Issue at a premium', definition: 'Issue of shares at a price above their face value.' },
  { term: 'Securities Premium Account', definition: 'The account that holds the part of the issue price above face value. The law lists its uses.' },
  { term: 'Allotment', definition: 'The Board’s decision to give shares to those who applied for them.' },
  { term: 'Pro-rata allotment', definition: 'Allotment in the same proportion to every applicant of a group when too many shares are applied for.' },
  { term: 'Minimum subscription', definition: 'The least amount that investors must apply for before a company may allot shares offered by a prospectus.' },
  { term: 'Calls in arrears', definition: 'Allotment or call money that has fallen due and has not been paid.' },
  { term: 'Calls in advance', definition: 'Money that a shareholder pays before it is called.' },
  { term: 'Table F', definition: 'The model articles in the Companies Act for a company limited by shares. They apply so far as the company’s own articles do not differ.' },
  { term: 'Forfeiture', definition: 'Taking shares away from a holder who has not paid a call. The money received is kept.' },
  { term: 'Surrender of shares', definition: 'A holder who cannot pay a call gives the shares back of free will. If the articles allow it, the entries are those of a forfeiture.' },
  { term: 'Follow-on public offer', definition: 'A further offer of shares to the public by a company that is already listed.' },
  { term: 'Reissue', definition: 'Sale of forfeited shares to a new holder.' },
  { term: 'Capital Reserve', definition: 'A reserve made of capital profits, such as the profit on the reissue of forfeited shares.' },
  { term: 'Book building', definition: 'Finding the issue price from the bids that investors make within a price band.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M1',
    unitTitle: 'Accounting for shares and debentures',
    title: 'Issue of shares: applications, calls, forfeiture and reissue',
    summary:
      'How a company records an issue of shares, from the applications to the last call. What happens when too many people apply, when a shareholder pays late or early, and when shares are forfeited and sold again. Also what the law allows a company to do with the premium.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
