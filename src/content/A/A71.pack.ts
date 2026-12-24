/** A71 Redemption of debentures: the topic pack. Reserve and deposit under the Rules, each way of redemption, own debentures, conversion and the sinking fund. */
import { marketPurchase, redemptionDeposit, redemptionReserve, sinkingFund } from '@/engine/accounting/debentures';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A71';

const concepts: Concept[] = [
  { id: 'c1', title: 'Debenture Redemption Reserve', oneLiner: 'Profits kept back: 10% of outstanding debentures, for unlisted companies outside banking and finance.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'The deposit before 30 April', oneLiner: 'Money kept ready: at least 15% of the debentures that mature by the next 31 March.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Lump sum and drawings', oneLiner: 'The debt moves to the holders, and the holders are paid.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Purchase in the open market', oneLiner: 'Take the interest out of the price first. What is left is the cost.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Own debentures as an investment', oneLiner: 'Until they are cancelled they exist, earn interest and can be sold.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Conversion', oneLiner: 'The sum due is paid with shares or new debentures at their issue price.', links: ['c3', 'c5'] },
  { id: 'c7', title: 'Sinking fund', oneLiner: 'A yearly sum, invested with its interest, that is ready on the day of redemption.', links: ['c1', 'c3'] },
];

// ---------------------------------------------------------------- the worked examples

export const OUTSTANDING = 40_00_000;
export const MATURING = 8_00_000;
export const RESERVE = redemptionReserve(OUTSTANDING);
export const DEPOSIT = redemptionDeposit(MATURING);
/** ₹ 2,00,000 of 12% debentures bought at ₹ 96, three months after the last interest date. */
const deal = { nominal: 2_00_000, price: 96, rate: 12, months: 3 } as const;
export const CUM = marketPurchase({ ...deal, quoted: 'cum-interest' });
export const EX = marketPurchase({ ...deal, quoted: 'ex-interest' });
export const FUND = sinkingFund(3_00_000, 10, 3);
/** What ₹ 1 set aside at each year end grows to in three years at 10%. */
export const TABLE = 3.31;

const m = (x: number) => (x === 0 ? '—' : r(x).replace('₹ ', ''));
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'An unlisted company that makes paper has debentures of ₹ 60,00,000. Of these, ₹ 10,00,000 mature in the year to 31 March 2027. What are the least reserve and the least deposit?',
    conventions: ['Use the Companies (Share Capital and Debentures) Rules, 2014, as in force in December 2026.'],
    hints: ['One percentage is taken of all outstanding debentures, and the other of those that mature first.'],
    working: 'Reserve: ₹ 60,00,000 × 10% = ₹ 6,00,000. Deposit: ₹ 10,00,000 × 15% = ₹ 1,50,000.',
    explanation: 'The reserve looks at the whole debt, and the deposit at the debentures that mature soon.',
    choices: [
      'Reserve ₹ 6,00,000 and deposit ₹ 1,50,000',
      ['Reserve ₹ 1,00,000 and deposit ₹ 9,00,000', 'Exchanged the two bases.', 'The reserve is worked on all outstanding debentures, and the deposit on those that mature.', 'key'],
      ['Reserve ₹ 9,00,000 and deposit ₹ 1,00,000', 'Exchanged the two percentages.', 'The reserve is 10% and the deposit 15%.'],
      ['Reserve ₹ 6,00,000 and deposit ₹ 9,00,000', 'Took all debentures for the deposit.', 'Only those that mature by 31 March 2027 count.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A company buys own 9% Debentures of ₹ 1,00,000 at ₹ 97 cum-interest, two months after the last interest date, and cancels them. What is the profit on cancellation?',
    hints: ['How much of the ₹ 97,000 is interest?'],
    working: 'Interest: ₹ 1,00,000 × 9% × 2/12 = ₹ 1,500. Cost: ₹ 97,000 − ₹ 1,500 = ₹ 95,500. Profit: ₹ 4,500.',
    explanation: 'The interest in the price is a cost of borrowing. The debentures themselves cost ₹ 95,500.',
    choices: [
      ['₹ 3,000', 'Took the whole price for the cost.', 'It contains ₹ 1,500 of interest.', 'key'],
      ['₹ 1,500', 'Added the interest to the price.', 'A cum-interest price contains it already.'],
      ['₹ 7,500', 'Took six months of interest out of the price.', 'Only two months have passed since the last interest date.'],
      '₹ 4,500',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two protections before the day comes**',
      'Holders of debentures wait years for their money. The Companies Act, 2013 and rule 18(7) of the Share Capital and Debentures Rules, 2014 protect them in two ways.',
      '',
      '- **Debenture Redemption Reserve.** Profits that could have been paid as dividend are kept back: **10% of the value of the outstanding debentures**. Debit Surplus in Statement of Profit and Loss, credit the reserve.',
      '- **Deposit or investment.** By **30 April** each year, at least **15% of the debentures that mature in the year to the next 31 March** is put into bank deposits or named safe securities. It may be used only for the redemption.',
      '',
      '**Who must do what?**',
      '- Unlisted companies outside banking and finance: **both**.',
      '- Listed companies, for debentures offered to the public: **only the deposit**.',
      '- Listed companies, for private placements: **neither**.',
      '- Unlisted non-banking finance and housing finance companies, for private placements: **neither**.',
      '- Banks and All India Financial Institutions: **neither**.',
      'Older books show a reserve of 25% and one for listed companies too. That changed in August 2019, and the deposit for private placements of listed companies was dropped in June 2020. For partly convertible debentures, only the part that is not converted counts.',
      '',
      `Example: an unlisted sugar company has debentures of ${r(OUTSTANDING)}, of which ${r(MATURING)} mature this year. Reserve: ${r(RESERVE)}. Deposit by 30 April: ${r(DEPOSIT)}.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Lump sum or drawings**',
      '- **Sum due:** debit Debentures, and Premium on Redemption if there is one. Credit Debentureholders.',
      '- **Payment:** debit Debentureholders, credit Bank.',
      '- **Reserve set free:** when the debentures are gone, debit Debenture Redemption Reserve and credit General Reserve.',
      'In drawings, a part is chosen by lot each year, and the same entries are made for that part.',
      '',
      '**Conversion.** The holder takes shares or new debentures. Divide the **sum due**, with any premium, by the **issue price** of the new paper. No money moves.',
      'Take care if the old debentures were issued at a discount and become shares **before** they are due. Shares may not be issued at a discount. So the shares are given only for the money that the debentures brought in, and not for their face value.',
      '',
      '**Purchase in the open market**',
      'A company may buy its own debentures, often below face value. Interest since the last interest date belongs to the seller, so ask how the price is quoted:',
      '- **Cum-interest:** the price contains this interest. Take it out to find the cost.',
      '- **Ex-interest:** the price leaves it out. It is paid on top.',
      'The interest is debited to Debenture Interest in either case.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the same ₹ 96, quoted in two ways',
    md: [
      'Interest on 12% Debentures is paid on 30 September and 31 March. On 31 December a company buys debentures of ₹ 2,00,000 at ₹ 96. Three months of interest have been earned: ₹ 6,000.',
      '',
      '**If they are cancelled:** debit Debentures ₹ 2,00,000, credit Bank with the cost, and credit the profit. The profit goes to **Capital Reserve**, as it does not come from trading.',
      '',
      '**If they are kept as an investment:** debit **Own Debentures** with the cost. The debentures still exist. On the next interest date, interest is charged on the whole issue. The part on own debentures is not paid out: credit **Interest on Own Debentures**. They can be sold again or cancelled later. Only the cancellation closes the debt.',
    ].join('\n'),
    table: {
      caption: 'Debentures of ₹ 2,00,000 bought at ₹ 96',
      head: ['Particulars', 'Cum-interest, ₹', 'Ex-interest, ₹'],
      rows: [
        ['Paid in all', m(CUM.paid), m(EX.paid)],
        ['Less: Interest for three months', m(CUM.interest), m(EX.interest)],
        ['**Cost of the debentures**', `**${m(CUM.cost)}**`, `**${m(EX.cost)}**`],
        ['Profit if cancelled', m(CUM.profit), m(EX.profit)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: a sinking fund over three years',
    md: [
      'A **sinking fund** joins the two ideas: profits are set aside, and the money is invested at once. Each year the interest is added to the fund and invested too.',
      '',
      `₹ 3,00,000 is set aside at the end of each year and invested at 10%. The first sum earns nothing in the first year.`,
      '',
      `**How much each year?** Tables show what ₹ 1 set aside at each year end grows to: ₹ ${TABLE} in three years at 10%. Divide the sum needed, with any premium on redemption, by this figure. Here ${r(FUND[2]!.closing)} ÷ ${TABLE} = ${r(FUND[0]!.contribution)}.`,
      '',
      '**In the last year** nothing new is invested. The investments are sold, and a profit or loss on the sale goes to the fund. The holders are paid out of the **bank**, not out of the fund. The fund is a reserve, and its balance moves to General Reserve when the debentures are gone.',
    ].join('\n'),
    table: {
      caption: 'Sinking Fund, ₹',
      head: ['Year', 'Opening balance', 'Interest at 10%', 'Set aside', 'Closing balance', 'Invested at the year end'],
      rows: FUND.map((x, i) => [String(i + 1), m(x.opening), m(x.interest), m(x.contribution), m(x.closing), m(x.invested)]),
    },
  },
  {
    type: 'why',
    md: [
      '**Why ask for a reserve and for a deposit as well?**',
      'Think of a family that wants to repay a loan next year. It decides to spend less than it earns: that is the reserve. But what was saved may have become a new scooter. On the day of repayment a scooter does not help, so the family also keeps some cash aside: that is the deposit. One rule limits what is taken out. The other makes sure that a part is there in money.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Debenture Redemption Reserve: how much', '10% of the value of outstanding debentures, out of profits available for dividend.', '₹ 40,00,000 outstanding: ₹ 4,00,000.', 'Using the 25% of older books.'),
  card('c1', 'Debenture Redemption Reserve: who needs it', 'Unlisted companies outside banking and finance. Listed companies and banks do not.', 'An unlisted sugar company needs it. A listed one does not.', 'Asking it of listed companies.'),
  card('c1', 'Debenture Redemption Reserve after redemption', 'Transferred to General Reserve.', 'Dr. Debenture Redemption Reserve, Cr. General Reserve ₹ 4,00,000.', 'Paying the holders out of the reserve.'),
  card('c2', 'Deposit or investment: how much and when', 'At least 15% of the debentures maturing by the next 31 March, by 30 April.', '₹ 8,00,000 mature: ₹ 1,20,000.', 'Taking 15% of all outstanding debentures.'),
  card('c2', 'Deposit: listed companies', 'Needed for debentures offered to the public. Not for private placements, since June 2020.', 'A listed cement company with a public issue: deposit, but no reserve.', 'Thinking that listed companies are free of both.'),
  card('c2', 'Where the 15% may be kept', 'Bank deposits, government securities and some other named securities, free of any charge.', 'A fixed deposit with a scheduled bank.', 'Using the money for daily business.'),
  card('c3', 'Entries on redemption', 'Dr. Debentures and Premium on Redemption, Cr. Debentureholders. Then Dr. Debentureholders, Cr. Bank.', '₹ 10,00,000 at 5% premium: holders get ₹ 10,50,000.', 'Debiting the reserve with the payment.'),
  card('c3', 'Drawings by lot', 'A part of the debentures is chosen by chance and redeemed each year.', 'One fifth a year for five years.', 'Stopping their interest before the day of the drawing.'),
  card('c4', 'Cum-interest price', 'Contains interest since the last interest date. Cost = price − interest.', '₹ 96 with ₹ 3 of interest: cost ₹ 93.', 'Taking the price for the cost.'),
  card('c4', 'Ex-interest price', 'Leaves interest out. Paid = price + interest.', '₹ 96 and ₹ 3 of interest: ₹ 99 paid, cost ₹ 96.', 'Adding the interest to the cost.'),
  card('c4', 'Profit on cancellation', 'Face value − cost without interest. It goes to Capital Reserve.', '₹ 2,00,000 − ₹ 1,86,000 = ₹ 14,000.', 'Crediting it to the profits of the year.'),
  card('c5', 'Own debentures as an investment', 'Recorded at cost without interest. They still exist and can be sold.', 'Dr. Own Debentures and Debenture Interest, Cr. Bank.', 'Closing Debentures Account on the day of purchase.'),
  card('c5', 'Interest on own debentures', 'Charged with the rest, and credited to Interest on Own Debentures. No money moves.', '₹ 2,00,000 at 12% for three months: ₹ 6,000.', 'Paying the company itself.'),
  card('c6', 'Conversion: number of shares', 'Sum due, with any premium ÷ issue price of a share.', '₹ 10,50,000 ÷ ₹ 35 = 30,000.', 'Dividing by the face value of a share.'),
  card('c6', 'Conversion before the due date: old discount', 'Shares are given only for the money that the debentures brought in.', 'Issued at ₹ 95: ₹ 95 of shares for each ₹ 100.', 'Giving shares for the full face value.'),
  card('c7', 'Sinking fund: the yearly sum', 'Sum needed, with the premium ÷ what ₹ 1 a year grows to.', '₹ 9,93,000 ÷ 3.31 = ₹ 3,00,000.', 'Dividing by the number of years.'),
  card('c7', 'Sinking fund: yearly entries', 'Transfer from profits and interest are credited to the fund. Both sums are invested.', 'Year 2: ₹ 30,000 interest and ₹ 3,00,000 set aside.', 'Giving interest to a sum in the year in which it is set aside.'),
  card('c7', 'Sinking fund in the last year', 'Nothing new is invested. The investments are sold. The balance goes to General Reserve.', 'Loss on the sale: debit the fund.', 'Paying the holders out of the fund.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'An unlisted company that makes cycles has debentures of ₹ 50,00,000 and a Debenture Redemption Reserve of ₹ 5,00,000. It redeems ₹ 20,00,000 of them. What reserve does it still need for the rest?',
    conventions: ['Use the Companies (Share Capital and Debentures) Rules, 2014, as in force in December 2026.'],
    hints: ['Look at what is outstanding after the redemption.'],
    working: '₹ 30,00,000 × 10% = ₹ 3,00,000.',
    explanation: 'The percentage is taken of the debentures outstanding, so the reserve needed falls with them.',
    choices: [
      ['₹ 5,00,000', 'Kept the reserve of the whole issue.', 'Two fifths of the debentures are gone.', 'key'],
      ['₹ 4,50,000', 'Used 15%.', 'That is the percentage of the deposit.'],
      '₹ 3,00,000',
      ['₹ 2,00,000', 'Worked on the debentures that were redeemed.', 'These need no protection any more.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Debentures of ₹ 12,00,000 are redeemed at a premium of 5%. The premium was recorded when they were issued. What is debited on the day of redemption to make the sum due to the holders?',
    hints: ['Two liabilities are closed.'],
    working: 'Debentures ₹ 12,00,000 and Premium on Redemption of Debentures ₹ 60,000. Credit Debentureholders ₹ 12,60,000.',
    explanation: 'The premium has been a liability since the issue, so it is closed with the face value.',
    choices: [
      ['Debentures ₹ 12,00,000 and Loss on Issue ₹ 60,000', 'Charged the premium a second time.', 'The loss was recorded at the time of issue.', 'key'],
      ['Debentures ₹ 12,60,000', 'Put the premium into the Debentures Account.', 'That account holds the face value only.'],
      'Debentures ₹ 12,00,000 and Premium on Redemption ₹ 60,000',
      ['Debenture Redemption Reserve ₹ 12,60,000', 'Paid a debt out of a reserve.', 'The reserve is profit kept back. The debt is closed by its own accounts.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A company has 12% Debentures of ₹ 10,00,000. It holds ₹ 2,00,000 of them as an investment, and has held these for more than a year. What is paid out, before tax, on a half-yearly interest date?',
    hints: ['To whom does the company owe interest?'],
    working: '₹ 8,00,000 × 12% × 6/12 = ₹ 48,000 is paid. ₹ 12,000 is credited to Interest on Own Debentures.',
    explanation: 'Interest is charged on ₹ 10,00,000. The part that belongs to the company is an entry only.',
    choices: [
      ['₹ 60,000', 'Paid interest on own debentures as well.', 'The company would be paying itself.', 'key'],
      '₹ 48,000',
      ['₹ 12,000', 'Gave the interest on own debentures.', 'That part is not paid out.'],
      ['₹ 96,000', 'Took a full year.', 'Six months are due.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Debentures with a face value of ₹ 10,00,000 were issued at a discount of 6%. Two years before they are due, all holders use a right to exchange them for equity shares of ₹ 100, issued at par. How many shares may the company give, so that no share is in effect issued at a discount?',
    hints: ['What did the company receive for these debentures?'],
    working: 'Money received: ₹ 10,00,000 × 94% = ₹ 9,40,000. Shares: ₹ 9,40,000 ÷ ₹ 100 = 9,400.',
    explanation: 'Shares of ₹ 10,00,000 for money of ₹ 9,40,000 would be shares at a discount, which section 53 does not allow. At the due date the full face value is owed, and the point does not arise.',
    choices: [
      ['10,000', 'Settled the full face value before it was due.', 'Shares of ₹ 10,00,000 would then stand against ₹ 9,40,000 received.', 'key'],
      ['10,600', 'Added the discount.', 'The company received less than the face value, not more.'],
      '9,400',
      ['600', 'Took the discount only.', 'Shares are given for the ₹ 9,40,000 that came in.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'On the day of redemption a Sinking Fund stands at ₹ 8,00,000 and its investments at ₹ 7,20,000, both after all entries for interest and the yearly transfer. The investments bring ₹ 7,50,000. Debentures of ₹ 8,00,000 are redeemed at par. What goes to General Reserve?',
    hints: ['Which of these events changes the fund?'],
    working: '₹ 8,00,000 + profit of ₹ 30,000 = ₹ 8,30,000.',
    explanation: 'The profit on the sale is added to the fund. Paying the holders changes the bank balance and the debt, not the fund.',
    choices: [
      ['₹ 30,000', 'Paid the holders out of the fund.', 'The fund is a reserve. The holders are paid from the bank.', 'key'],
      '₹ 8,30,000',
      ['₹ 7,70,000', 'Treated the profit as a loss.', 'The investments brought more than their cost.'],
      ['₹ 8,00,000', 'Left out the profit on the sale.', 'It belongs to the fund.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A listed company has privately placed debentures of ₹ 30,00,000 that mature on 31 December. What must it have done by 30 April before that day under the Share Capital and Debentures Rules?',
    conventions: ['Take the Rules as in force in December 2026. The company is not a bank.'],
    hints: ['Were the debentures offered to the public?'],
    working: 'Private placement by a listed company: no reserve and no deposit under rule 18(7).',
    explanation: 'Listed companies need no reserve. The deposit remains only for their public issues.',
    choices: [
      ['Deposited or invested ₹ 4,50,000', 'Used the rule for public issues.', 'Since June 2020 it does not cover private placements of listed companies.', 'key'],
      ['Transferred ₹ 3,00,000 to a reserve', 'Used the rule for unlisted companies.', 'Listed companies are free of the reserve.'],
      ['Transferred ₹ 3,00,000 and deposited ₹ 4,50,000', 'Used both duties of an unlisted company.', 'Neither is asked here.'],
      'Nothing: neither a reserve nor a deposit is asked for',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from the reserve to the last payment'),
  cardsLevel(T, 2, 'Cards: percentages, prices, entries'),
  questionLevel(T, 3, 'recognition', 'Ways to end the debt', 10, 0.8, { templateIds: ['A71.true-about-ways-of-redemption', 'A71.match-term-and-meaning', 'A71.tf-redemption'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A71.reserve-that-must-be-held', 'A71.least-deposit-before-30-april', 'A71.paid-to-holders-on-redemption', 'A71.money-paid-at-an-ex-interest-price'] }),
  questionLevel(T, 5, 'guided', 'Reserve and deposit, step by step', 8, 0.7, { templateIds: ['A71.which-companies-need-a-reserve-or-a-deposit', 'A71.transfer-still-needed-to-the-reserve', 'A71.entry-on-redemption'], handwrittenIds: hwIds(T, 1, 6) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Buying back in the market', 10, 0.7, { templateIds: ['A71.cost-of-debentures-at-a-cum-interest-price', 'A71.profit-on-cancellation', 'A71.statements-on-own-debentures'] }),
  questionLevel(T, 7, 'medium', 'Conversion and sinking fund', 10, 0.7, { templateIds: ['A71.shares-given-on-conversion', 'A71.sinking-fund-after-some-years', 'A71.yearly-sum-for-the-sinking-fund', 'A71.entry-on-redemption'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Redemption', definition: 'The end of a debt by payment, purchase or conversion.' },
  { term: 'Debenture Redemption Reserve', definition: 'Profits kept back until debentures are redeemed, so that they are not paid as dividend.' },
  { term: 'Drawing by lot', definition: 'Choosing by chance the debentures that are redeemed in a year.' },
  { term: 'Cum-interest price', definition: 'A price that contains the interest earned since the last interest date.' },
  { term: 'Ex-interest price', definition: 'A price that leaves out the interest earned since the last interest date.' },
  { term: 'Own debentures', definition: 'Debentures that a company has bought from their holders and not yet cancelled.' },
  { term: 'Cancellation', definition: 'Ending debentures that the company has bought, so that they are no longer a debt.' },
  { term: 'Conversion', definition: 'Settling debentures by an issue of shares or new debentures.' },
  { term: 'Sinking fund', definition: 'A fund built from yearly sums and their interest, invested until a debt falls due.' },
  { term: 'Capital Reserve', definition: 'A reserve for gains that do not come from ordinary business.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M1',
    unitTitle: 'Accounting for shares and debentures',
    title: 'Redemption of debentures',
    summary:
      'Which companies must keep a reserve or make a deposit before debentures mature, and how much. Then every way to end the debt: lump sum, drawings, purchase in the market with interest in or out of the price, own debentures, conversion, and a sinking fund.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
