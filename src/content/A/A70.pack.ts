/** A70 Debentures: the topic pack. Kinds and law, the entry for each kind of issue, issue for assets and as security, interest with tax, and the loss on issue. */
import { debentureInterest, debentureIssue, lessTax, outstandingEachYear, writeOff } from '@/engine/accounting/debentures';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A70';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a debenture is', oneLiner: 'A debt of the company in the form of paper, with interest that is due in good and bad years.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Issue for cash', oneLiner: 'At par, at a premium or at a discount. The Debentures Account always shows the face value.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Terms of redemption and loss on issue', oneLiner: 'A premium promised for the end is recorded on the first day.', links: ['c2', 'c7'] },
  { id: 'c4', title: 'Issue for assets or a business', oneLiner: 'The debt to the seller is divided by the issue price.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Issue as collateral security', oneLiner: 'A cover for a loan: no money, no interest, and no second debt.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Interest and tax', oneLiner: 'On the face value, for the months that have passed. Tax is held back for the holders.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Writing off the loss on issue', oneLiner: 'By equal amounts, or in the ratio of the debentures outstanding.', links: ['c3', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

/** ₹ 10,00,000 issued on six different terms: discount or premium on issue, premium on redemption. */
export const SIX = [
  { label: 'Par, redeemed at par', discount: 0, premium: 0, onRedemption: 0 },
  { label: 'Discount 5%, redeemed at par', discount: 5, premium: 0, onRedemption: 0 },
  { label: 'Premium 10%, redeemed at par', discount: 0, premium: 10, onRedemption: 0 },
  { label: 'Par, redeemed at premium 4%', discount: 0, premium: 0, onRedemption: 4 },
  { label: 'Discount 5%, redeemed at premium 4%', discount: 5, premium: 0, onRedemption: 4 },
  { label: 'Premium 10%, redeemed at premium 4%', discount: 0, premium: 10, onRedemption: 4 },
].map((t) => ({ ...t, ...debentureIssue({ nominal: 10_00_000, discount: t.discount, premium: t.premium, onRedemption: t.onRedemption }) }));

/** ₹ 12,00,000 at 10%: a half-year with 10% tax. */
export const HALF = debentureInterest(12_00_000, 10, 6);
export const TAXED = lessTax(HALF, 10);
/** A discount of ₹ 72,000; drawings of a third at the end of years 2, 3 and 4. */
export const DISCOUNT = 72_000;
export const DURING = outstandingEachYear(12_00_000, [0, 4_00_000, 4_00_000, 4_00_000]);
export const OFF = writeOff(DISCOUNT, DURING);

const m = (x: number) => (x === 0 ? '—' : r(x).replace('₹ ', ''));
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Debentures of ₹ 5,00,000 are issued at a premium of 8% and are redeemable at a premium of 6%. What is debited to Loss on Issue of Debentures?',
    conventions: ['The premium received is credited to Securities Premium.'],
    hints: ['Which of the two is a cost?'],
    working: '₹ 5,00,000 × 6% = ₹ 30,000. The ₹ 40,000 received goes to Securities Premium.',
    explanation: 'The premium payable at the end is a loss on issue. The premium received is not set against it.',
    choices: [
      ['Nothing, as the company gains 2%', 'Set the two premiums against each other.', 'They go to different accounts.', 'key'],
      ['₹ 40,000', 'Took the premium received.', 'That is credited to Securities Premium.'],
      '₹ 30,000',
      ['₹ 70,000', 'Added the two premiums.', 'Only the one that is payable is a cost.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In the example of the four years, what balance does Discount on Issue of Debentures show at the end of the second year?',
    conventions: ['The discount is written off in the ratio of the debentures outstanding.'],
    hints: ['Add what the third and the fourth year still have to bear.'],
    working: '₹ 72,000 − ₹ 24,000 − ₹ 24,000 = ₹ 24,000, which is ₹ 16,000 + ₹ 8,000.',
    explanation: 'The balance is what later years will bear.',
    choices: [
      ['₹ 36,000', 'Wrote it off by equal amounts.', 'Each of the first two years bears three parts out of nine.', 'key'],
      '₹ 24,000',
      ['₹ 48,000', 'Gave what has been written off, which is also the balance after one year.', 'Two years have passed and have borne ₹ 48,000.'],
      ['₹ 16,000', 'Gave the charge of the third year.', 'The fourth year has its part as well.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A loan cut into equal pieces**',
      'A company that needs a large loan can borrow from many people at once. It issues **debentures**: papers of a fixed face value, mostly ₹ 100 or more, that promise yearly interest and repayment. “10% Debentures” carry 10% a year on the face value. Bonds and debenture stock count as debentures too.',
      'A holder is a **creditor**, not a member. Interest is due even in a year of loss, and debentures carry no vote.',
      '',
      '- **Secured or unsecured:** with or without a charge on assets.',
      '- **Convertible or not:** all or a part of the value can become shares. This needs a special resolution.',
      '- **Registered or bearer:** paid to the person in the register, or to whoever holds the paper.',
      '',
      '**The law in short.** Section 71 of the Companies Act, 2013 asks for a **debenture trustee** before an offer to the public or to more than 500 members. Under rule 18 of the Share Capital and Debentures Rules, secured debentures must be redeemable within 10 years, or up to 30 years for infrastructure companies and some others. The ban on issue at a discount is for shares. Debentures may be issued below face value.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one issue on six different terms',
    md: [
      'Koyna Ltd issues debentures with a face value of ₹ 10,00,000. Look at what comes in, and at what the company has promised to pay back.',
      '',
      '- **Debentures Account** always shows the face value.',
      '- A **premium on issue** goes to Securities Premium.',
      '- A **premium on redemption** is certain from the first day. So it is recorded at once: debit Loss on Issue of Debentures, credit **Premium on Redemption of Debentures**, which is a liability.',
      '- If there is a discount as well, Loss on Issue holds both.',
      '',
      'In each row, Bank and Loss together equal the three credits.',
    ].join('\n'),
    table: {
      caption: 'Entry on issue, ₹',
      head: ['Terms', 'Dr. Bank', 'Dr. Loss or discount', 'Cr. Debentures', 'Cr. Securities Premium', 'Cr. Premium on Redemption'],
      rows: SIX.map((x) => [x.label, m(x.cash), m(x.loss), m(10_00_000), m(x.premium), m(x.onRedemption)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Money in instalments.** Application, allotment and calls work as for shares. The discount is recorded with the allotment. A premium is recorded with the instalment that contains it, and if nothing is said, with the allotment.',
      '',
      '**Debentures for an asset or a business**',
      'The seller takes debentures in place of money. Each one settles its **issue price**. A debt of ₹ 4,50,000 needs 5,000 debentures of ₹ 100 at a discount of 10%, because each settles ₹ 90. In the purchase of a business, compare the price with the net assets: more is **Goodwill**, less is **Capital Reserve**.',
      '',
      '**Debentures as collateral security**',
      'A bank may ask for a further cover for its loan, and the company may give it its own debentures. No money comes in for them and they carry no interest while the loan is in order. When the loan is repaid, they are returned. There are two ways to show them:',
      '- **No entry.** The note on the loan says that debentures are held as security.',
      '- **An entry.** Debit Debenture Suspense, credit Debentures. In the notes the suspense account is deducted from the debentures, so that only the loan remains.',
      '',
      '**Interest and tax**',
      'Interest is worked on the face value, not on the issue price. The company deducts tax and pays it to the government for the holders:',
      '- Debit Debenture Interest with the full interest. Credit Debentureholders with the net sum, and Tax Deducted at Source Payable with the tax.',
      `- Example: ₹ 12,00,000 at 10% for six months is ${r(HALF)}. With tax at 10%, ${r(TAXED.net)} goes to the holders and ${r(TAXED.tax)} to the government. The cost is ${r(HALF)}.`,
      '- At the year end, interest for the months since the last payment is a cost of the year and a current liability.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a discount written off over four years',
    md: [
      `Under the Accounting Standards, a discount or loss on issue may be taken against Securities Premium, if section 52(2) applies to the company. Otherwise it is spread over the life of the debentures.`,
      '',
      '- **All redeemed at the end:** equal amounts, as the same debt serves every year.',
      '- **Redeemed in parts:** the ratio of the debentures **outstanding during** each year.',
      '',
      'In the Statement of Profit and Loss the yearly part goes under **Finance Costs**, next to the interest. It is a cost of borrowing, and not depreciation or amortisation of an asset. In the Balance Sheet, the part of the next twelve months is another current asset, and the rest another non-current asset.',
      '',
      `Koyna Ltd has debentures of ₹ 12,00,000 and a discount of ${r(DISCOUNT)}. A third is redeemed at the end of the second, the third and the fourth year. The ratio is 3 : 3 : 2 : 1. A drawing at the end of a year changes only the next year.`,
      '',
      'For companies on Ind AS there is no such account. Ind AS 109 measures the debt at amortised cost, and the discount becomes part of the interest at the effective rate.',
    ].join('\n'),
    table: {
      caption: 'Discount written off, ₹',
      head: ['Year', 'Outstanding during the year', 'Part', 'Written off', 'Balance at the end'],
      rows: DURING.map((x, i) => [String(i + 1), m(x), `${x / 4_00_000}/9`, m(OFF[i] as number), m(DISCOUNT - OFF.slice(0, i + 1).reduce((a, b) => a + b, 0))]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why record on the first day a premium that is paid only years later?**',
      'Suppose a friend lends you ₹ 100 and you promise ₹ 104 after four years. The extra ₹ 4 does not suddenly arise on the last day. You agreed to it in order to have the money now. So the books show the promise as a debt from the start, and its cost is shared by the years that use the money. Without this, the last year would bear a cost that belongs to all four.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Debenture', 'Paper of a company that shows a debt, secured or not. Bonds and debenture stock are included.', '10% Debentures of ₹ 100: ₹ 10 of interest a year.', 'Taking its holder for a member of the company.'),
  card('c1', 'Convertible debentures', 'All or a part of the value can become shares on agreed terms. A special resolution is needed.', '₹ 100, of which ₹ 60 becomes shares after two years.', 'Thinking that the approval of the board is enough.'),
  card('c1', 'Debenture trustee: when needed', 'Before an offer to the public, or to more than 500 members.', 'An offer to 800 members needs a trustee.', 'Waiting for a default before appointing one.'),
  card('c1', 'Life of secured debentures', 'Up to 10 years. Up to 30 years for infrastructure companies and some others.', 'A road builder may borrow for 25 years.', 'Applying the longer limit to every company.'),
  card('c2', 'What Debentures Account shows', 'The face value, whatever the price of issue.', 'Issued at ₹ 95: Bank 95, Discount 5, Debentures 100.', 'Crediting only the money received.'),
  card('c2', 'Premium on issue of debentures', 'Credit Securities Premium.', '₹ 10,00,000 at 10%: ₹ 1,00,000.', 'Treating it as an income of the year.'),
  card('c2', 'Discount when money comes in instalments', 'Recorded with the allotment.', 'Allotment ₹ 40 and discount ₹ 5: credit Debentures ₹ 45.', 'Spreading it over all instalments.'),
  card('c3', 'Loss on Issue of Debentures', 'Discount on issue + premium payable on redemption.', '5% and 4% on ₹ 10,00,000: ₹ 90,000.', 'Setting a premium on issue against it.'),
  card('c3', 'Premium on Redemption of Debentures', 'A liability from the day of issue until redemption.', '4% on ₹ 10,00,000: ₹ 40,000 owed on top of the face value.', 'Recording it only at the end.'),
  card('c4', 'Number of debentures given to a seller', 'Sum to be settled ÷ issue price of one.', '₹ 4,50,000 ÷ ₹ 90 = 5,000.', 'Dividing by the face value.'),
  card('c4', 'Price of a business against its net assets', 'More: Goodwill. Less: Capital Reserve.', 'Paid ₹ 8,00,000 for ₹ 7,20,000: Goodwill ₹ 80,000.', 'Forgetting the creditors taken over.'),
  card('c5', 'Collateral security', 'A further cover for a loan. No money and no interest on it while the loan is in order.', 'Loan ₹ 15 lakh, own debentures of ₹ 20 lakh pledged: the debt is ₹ 15 lakh.', 'Adding both to the debts.'),
  card('c5', 'Debenture Suspense Account', 'Debited when collateral debentures are recorded, and deducted from them in the notes.', 'Debentures ₹ 20 lakh less suspense ₹ 20 lakh: nil.', 'Showing it as an asset with real value.'),
  card('c6', 'Interest on debentures', 'Face value × rate × months ÷ 12.', '₹ 12,00,000 × 10% × 6/12 = ₹ 60,000.', 'Working on the issue price.'),
  card('c6', 'Tax on debenture interest', 'Deducted by the company and paid to the government for the holders. The cost stays the full interest.', '₹ 60,000: ₹ 54,000 to holders, ₹ 6,000 tax.', 'Charging only the net sum.'),
  card('c6', 'Interest accrued at the year end', 'For the months since the last interest date: a cost of the year and a current liability.', 'Paid to 31 December: three months at 31 March.', 'Leaving it for the next year.'),
  card('c7', 'Loss on issue: all redeemed at the end', 'Equal amounts for each year, by months in the first year.', '₹ 90,000 over 5 years: ₹ 18,000 a year.', 'Charging a full year for a part of one.'),
  card('c7', 'Loss on issue: place in the Statement of Profit and Loss', 'Under Finance Costs, with the interest.', 'Interest ₹ 1,20,000 and loss written off ₹ 24,000: Finance Costs ₹ 1,44,000.', 'Putting it under Depreciation and Amortisation.'),
  card('c7', 'Loss on issue: redeemed in parts', 'Ratio of the debentures outstanding during each year.', '3 : 3 : 2 : 1 when drawings begin at the end of year 2.', 'Lowering the ratio in the year of the drawing.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company makes a loss of ₹ 3,00,000 before interest. It has 10% Debentures of ₹ 20,00,000. What interest is due for the year?',
    hints: ['Does the interest depend on the profit?'],
    working: '₹ 20,00,000 × 10% = ₹ 2,00,000.',
    explanation: 'Interest is a charge and not a share of profit, so the loss for the year becomes ₹ 5,00,000.',
    choices: [
      ['None, as there is no profit', 'Treated interest like a dividend.', 'Holders are creditors and are paid in any year.', 'key'],
      ['₹ 1,00,000, for the half-year before the loss was known', 'Tied the interest to news of the loss.', 'It runs for the whole year.'],
      '₹ 2,00,000',
      ['₹ 2,00,000, but only when profits return', 'Treated interest like a cumulative dividend.', 'It is due on the dates in the terms of issue.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Debentures of ₹ 8,00,000 are issued at a discount of 6% and are redeemable at a premium of 5%. Which accounts does the entry debit, and with how much?',
    conventions: ['The money is received at once.'],
    hints: ['Debits must reach ₹ 8,40,000.'],
    working: 'Bank: ₹ 7,52,000. Loss: ₹ 48,000 + ₹ 40,000 = ₹ 88,000. Credits: Debentures ₹ 8,00,000 and Premium on Redemption ₹ 40,000.',
    explanation: 'The loss holds the discount and the premium payable at the end.',
    choices: [
      'Bank ₹ 7,52,000 and Loss on Issue ₹ 88,000',
      ['Bank ₹ 7,52,000 and Loss on Issue ₹ 48,000', 'Left the premium on redemption for later.', 'It is recorded on the day of issue.', 'key'],
      ['Bank ₹ 8,00,000 and Loss on Issue ₹ 40,000', 'Forgot the discount.', 'Only ₹ 94 comes in for each ₹ 100.'],
      ['Bank ₹ 7,92,000 and Loss on Issue ₹ 48,000', 'Added the premium on redemption to the money.', 'It is payable at the end. It does not come in.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A company repays a bank loan of ₹ 10,00,000. The bank had held the company’s own debentures of ₹ 12,00,000 as collateral security, and these had been recorded in the books. What happens to the debentures?',
    hints: ['Reverse the entry made when they were given.'],
    working: 'Debit Debentures ₹ 12,00,000, credit Debenture Suspense ₹ 12,00,000.',
    explanation: 'The loan is gone, so the security is returned and its entry is reversed. No money moves for the debentures.',
    choices: [
      ['They are redeemed in cash for ₹ 12,00,000', 'Took them for a debt of their own.', 'No money was ever received for them.', 'key'],
      ['They are redeemed in cash for ₹ 2,00,000, the part above the loan', 'Took the extra cover for a debt.', 'It was only a margin of safety for the bank.'],
      ['They stay with the bank and begin to carry interest', 'Thought that the security outlives the loan.', 'There is nothing left to secure.'],
      'They are returned, and the suspense entry is reversed',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A company buys net assets of ₹ 9,00,000 and gives the seller 9,500 debentures of ₹ 100 each at a discount of 4%. What does the entry show for goodwill and for the discount?',
    hints: ['What does the seller receive at the issue price?'],
    working: 'Price: 9,500 × ₹ 96 = ₹ 9,12,000. Goodwill: ₹ 12,000. Discount: 9,500 × ₹ 4 = ₹ 38,000.',
    explanation: 'The price of the business is measured at the issue price. The discount is a cost of the debentures and is recorded apart.',
    choices: [
      ['Goodwill ₹ 50,000 and no discount', 'Took the debentures at face value.', 'The seller takes them at ₹ 96. The other ₹ 4 is a cost of the loan.', 'key'],
      'Goodwill ₹ 12,000 and discount ₹ 38,000',
      ['Goodwill ₹ 50,000 and discount ₹ 38,000', 'Counted the discount in the goodwill as well.', 'Debits would then be ₹ 9,88,000 against debentures of ₹ 9,50,000.'],
      ['Capital Reserve ₹ 12,000 and discount ₹ 38,000', 'Turned the difference round.', 'More is paid than the net assets are worth.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A company closes its books on 31 March. Interest on its 12% Debentures of ₹ 15,00,000 is paid on 30 June and 31 December. What does its Balance Sheet show for interest?',
    conventions: ['Ignore tax. All interest has been paid when due.'],
    hints: ['Count from the last interest date.'],
    working: '₹ 15,00,000 × 12% × 3/12 = ₹ 45,000.',
    explanation: 'Three months have passed since 31 December. Their interest belongs to this year, though it is paid on 30 June.',
    choices: [
      ['Nothing, as all interest has been paid when due', 'Looked at payment and not at time.', 'The debentures have been used for three more months.', 'key'],
      ['₹ 90,000 as a current liability', 'Took the full half-year.', 'Three of these months belong to the next year.'],
      '₹ 45,000 as a current liability',
      ['₹ 45,000 as a current asset', 'Took it for interest paid in advance.', 'It is owed and has not been paid.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Debentures of ₹ 10,00,000 are redeemed by two equal drawings, at the end of the second and of the fourth year. The loss on issue is ₹ 60,000. What does the third year bear?',
    conventions: ['The loss is written off in the ratio of the debentures outstanding during each year.'],
    hints: ['What is outstanding during the third year, and what during the fourth?'],
    working: 'Ratio: 10 : 10 : 5 : 5, or 2 : 2 : 1 : 1. Third year: ₹ 60,000 × 1/6 = ₹ 10,000.',
    explanation: 'No drawing takes place at the end of the third year, so the fourth year has the same debt as the third.',
    choices: [
      ['₹ 15,000', 'Wrote the loss off by equal amounts.', 'The debt is only half as large from the third year on.', 'key'],
      ['₹ 12,000', 'Used the ratio 2 : 2 : 1 and left out the fourth year.', 'Half of the debentures are still outstanding in that year.'],
      ['₹ 20,000', 'Used the debt before the first drawing.', 'Half was redeemed at the end of the second year.'],
      '₹ 10,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a loan cut into pieces'),
  cardsLevel(T, 2, 'Cards: kinds, entries, interest, loss'),
  questionLevel(T, 3, 'recognition', 'Know a debenture', 10, 0.8, { templateIds: ['A70.true-about-debentures', 'A70.match-term-and-meaning', 'A70.tf-debentures'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A70.cash-received-on-issue', 'A70.debentures-credited-on-allotment', 'A70.debentures-issued-for-an-asset', 'A70.interest-for-a-half-year', 'A70.interest-paid-after-tax'] }),
  questionLevel(T, 5, 'guided', 'The entry for each kind of issue', 8, 0.7, { templateIds: ['A70.entry-for-the-terms-of-issue', 'A70.loss-on-issue-of-debentures'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Law, business purchase and security', 10, 0.7, { templateIds: ['A70.true-about-the-law-on-debentures', 'A70.goodwill-or-capital-reserve', 'A70.true-about-collateral-security'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Interest of the year, and the loss on issue', 10, 0.7, { templateIds: ['A70.interest-accrued-at-the-year-end', 'A70.interest-of-a-year-with-a-new-issue', 'A70.loss-written-off-by-equal-amounts', 'A70.statements-on-the-loss-on-issue'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Debenture', definition: 'An instrument of a company that is evidence of a debt, whether or not it has a charge on assets.' },
  { term: 'Debenture trustee', definition: 'A person appointed to protect the interests of all holders of an issue of debentures.' },
  { term: 'Convertible debenture', definition: 'A debenture that can be changed, wholly or partly, into shares.' },
  { term: 'Zero-coupon debenture', definition: 'A debenture without yearly interest, issued far below the sum repaid.' },
  { term: 'Discount on issue of debentures', definition: 'The face value less the money received, when debentures are issued below face value.' },
  { term: 'Loss on issue of debentures', definition: 'The discount on issue and the premium payable on redemption, taken together.' },
  { term: 'Premium on redemption', definition: 'The sum payable above the face value when debentures are redeemed.' },
  { term: 'Collateral security', definition: 'A further cover for a loan. The lender may use it only if the borrower defaults.' },
  { term: 'Debenture suspense account', definition: 'The account debited when debentures given as collateral security are recorded.' },
  { term: 'Tax deducted at source', definition: 'Tax that a payer holds back from a payment and pays to the government for the receiver.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M1',
    unitTitle: 'Accounting for shares and debentures',
    title: 'Debentures: every kind of issue, interest and discount',
    summary:
      'What a debenture is and what the law asks for. The entry for an issue at par, premium or discount with every kind of redemption, debentures given for assets or as security for a loan, interest with tax, and how the loss on issue is spread over the years.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
