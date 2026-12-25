/**
 * A87 Earnings per share, Ind AS 33 and AS 20: the topic pack. Earnings for equity holders, weighted average shares, bonus and rights,
 * options and convertibles, the order of testing, and the differences between the two standards.
 */
import { dilution, exRightsPrice, freeShares, weightedShares } from '@/engine/accounting/earningsPerShare';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A87';

const concepts: Concept[] = [
  { id: 'c1', title: 'Two figures, two standards', oneLiner: 'Basic and diluted earnings per share, under Ind AS 33 and AS 20.', links: ['c2', 'c8'] },
  { id: 'c2', title: 'Earnings for equity holders', oneLiner: 'Profit after tax, less this year’s dividend on preference shares classified as equity.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Weighted average number of shares', oneLiner: 'Each share counts for the part of the year in which its money worked in the company.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Bonus issues and splits', oneLiner: 'More shares and no new money: carried back to the earliest year shown.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Rights issues', oneLiner: 'Partly a cash issue and partly a bonus. A factor takes the bonus part back.', links: ['c4', 'c3'] },
  { id: 'c6', title: 'Options and warrants', oneLiner: 'Only the shares given for nothing dilute.', links: ['c8', 'c7'] },
  { id: 'c7', title: 'Convertible debentures and shares', oneLiner: 'Add the shares, and add back the interest after tax or the dividend.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'The order of testing', oneLiner: 'Lowest earnings per extra share first. What would raise the figure stays out.', links: ['c6', 'c7'] },
];

// ---------------------------------------------------------------- the worked examples

/** Vaigai Ltd, year ended 31 March 2027. */
export const V = {
  profit: 4_780_000, open: 400_000, issue: 120_000, months: 6,
  prefShares: 20_000, prefRate: 9, prefInto: 1,
  options: 60_000, exercise: 90, market: 120,
  debentures: 20_000, debRate: 10, debInto: 3, tax: 25,
} as const;
export const prefDividend = V.prefShares * V.prefRate;
export const earnings = V.profit - prefDividend;
export const shares = weightedShares(V.open, [{ shares: V.issue, months: V.months }]);
export const free = freeShares(V.options, V.exercise, V.market);
export const interestSaved = (V.debentures * V.debRate * (100 - V.tax)) / 100;
export const result = dilution(earnings, shares, [
  { id: 'Preference shares', earnings: prefDividend, shares: V.prefShares * V.prefInto },
  { id: 'Debentures', earnings: interestSaved, shares: V.debentures * V.debInto },
  { id: 'Options', earnings: 0, shares: free },
]);
export const RIGHTS = { market: 60, price: 35, offered: 1, held: 4 } as const;
export const exPrice = exRightsPrice(RIGHTS);
export const lastYear = (8.4 * exPrice) / RIGHTS.market;

const n = (x: number) => r(x).replace('₹ ', '');
const p = (x: number) => r(x, { paise: true });
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Suppose Vaigai Ltd had also given 1 bonus share for every 4 shares held on 1 January 2027, to old and new shares alike. What would its basic earnings per share be?',
    hints: ['Did the bonus bring in any money?', 'Raise the weighted average of 4,60,000 by the bonus.'],
    working: 'Shares: 4,60,000 × 5/4 = 5,75,000. Basic: ₹ 46,00,000 ÷ 5,75,000 = ₹ 8.00.',
    explanation: 'The bonus is carried back over the whole year, so it raises the time-weighted number of shares.',
    choices: [
      ['₹ 9.34', 'Weighed the bonus shares for three months.', 'Bonus shares bring in no money, so time does not matter.', 'key'],
      '₹ 8.00',
      ['₹ 10.00', 'Left out the bonus.', 'The same earnings now belong to more shares.'],
      ['₹ 7.08', 'Took all 6,50,000 shares of the year-end.', 'The cash issue still counts from 1 October.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'In the example, suppose each preference share could be turned into 2 equity shares and not 1. What would diluted earnings per share be?',
    hints: ['What would the preference shares add for each extra share?', 'Compare it with ₹ 8.88.'],
    working: 'For an extra share: ₹ 1,80,000 ÷ 40,000 = ₹ 4.50, below ₹ 8.88. (₹ 47,50,000 + ₹ 1,80,000) ÷ (5,35,000 + 40,000) = ₹ 8.57.',
    explanation: 'At ₹ 4.50 for an extra share the preference shares now lower the figure, so they are taken in.',
    choices: [
      ['₹ 8.88', 'Left the preference shares out as before.', 'They now add only ₹ 4.50 for each extra share.', 'key'],
      ['₹ 8.26', 'Added the shares, and left the dividend deducted.', 'After conversion no preference dividend is owed.'],
      '₹ 8.57',
      ['₹ 10.00', 'Gave the basic figure.', 'Options, debentures and preference shares all lower it.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const step = (id: string) => result.steps.find((s) => s.id === id)!;

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two figures for one share**',
      'Earnings per share says how much of the profit of a period belongs to one equity share. A company shows two figures in its statement of profit and loss, with equal prominence, and shows them for a loss too.',
      '- **Basic earnings per share** = earnings for equity holders ÷ weighted average number of equity shares.',
      '- **Diluted earnings per share** is the lower figure that would result if options, convertible debentures and the like had been shares already.',
      '',
      'Companies under Ind AS follow **Ind AS 33**. Others follow **AS 20**. The working is nearly the same.',
      '',
      '**The earnings**',
      'Start from profit after tax. Deduct the dividends on preference shares that are classified as equity:',
      '- **Cumulative:** the dividend for this year, declared or not. Arrears of older years that are paid now do not count.',
      '- **Non-cumulative:** only a dividend that was declared for the year.',
      '',
      'If preference shares are classified as a liability, their dividend is a finance cost and has lowered the profit already. The equity dividend is never deducted. It is paid out of these earnings.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Changes in the number of shares in a year',
      head: ['Change', 'How it counts', 'Reason'],
      rows: [
        ['Issue for cash at the market price', 'From its date', 'Money comes in on that date'],
        ['Buy-back at the market price', 'Taken off from its date', 'Money goes out on that date'],
        ['Partly paid shares', 'As a fraction, as far as they take part in dividends', '100 shares paid up to ₹ 4 of ₹ 10 are like 40 shares'],
        ['Bonus issue, split, consolidation', 'Carried back to the earliest year shown', 'No money comes in or goes out'],
        ['Rights issue below the market price', 'The bonus part is carried back, the rest counts from its date', 'It is part cash issue and part bonus'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Rights issues**',
      'First find the theoretical price after the issue. A holder has 4 shares quoted at ₹ 60 and gets 1 new share for ₹ 35. The 5 shares together are worth 240 + 35 = ₹ 275, so each is worth ₹ 55.',
      '- The **factor** is 60/55. The number of shares before the issue is multiplied by it, in this year and in earlier years.',
      `- Last year’s figure of ₹ 8.40 becomes 8.40 × 55/60 = **${p(lastYear)}**.`,
      '- The number after the issue is not multiplied. It holds the bonus already.',
      '',
      '**Potential shares**',
      '- **Options.** Take the money that they would bring, and see how many shares it would buy at the average market price of the year. Only the rest are free, and only these are added. Earnings do not change.',
      '- **Convertible debentures.** Add the new shares. Add back the interest, less the tax saved on it.',
      '- **Convertible preference shares.** Add the new shares. Add back the dividend in full, as a dividend saves no tax.',
      '- They count from the first day of the year, or from their issue if that is later.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: from basic to diluted',
    md: [
      `Vaigai Ltd has a profit after tax of ${r(V.profit)} for 2026-27, and the tax rate is ${V.tax}%. It had ${n(V.open)} equity shares on 1 April 2026 and issued ${n(V.issue)} more for cash at the market price on 1 October. All year it also had:`,
      `- ${n(V.prefShares)} cumulative preference shares of ₹ 100 at ${V.prefRate}%, classified as equity, each convertible into ${V.prefInto} equity share;`,
      `- ${n(V.debentures)} debentures of ₹ 100 at ${V.debRate}%, each convertible into ${V.debInto} equity shares;`,
      `- options on ${n(V.options)} shares at ₹ ${V.exercise}, with an average market price of ₹ ${V.market}.`,
      '',
      `- **Earnings:** 47,80,000 − ${n(prefDividend)} = ${n(earnings)}.`,
      `- **Shares:** 4,00,000 + 1,20,000 × 6/12 = ${n(shares)}.`,
      `- **Basic:** 46,00,000 ÷ 4,60,000 = **${p(result.basic)}**.`,
      `- **Free shares under option:** 60,000 − 60,000 × 90/120 = ${n(free)}.`,
      `- **Interest saved:** 2,00,000 × 75% = ${n(interestSaved)}, or ₹ 2.50 for each of the 60,000 new shares.`,
      '- **Preference dividend saved:** ₹ 9.00 for each of the 20,000 new shares.',
    ].join('\n'),
    table: {
      caption: 'Testing from the lowest to the highest',
      head: ['Step', 'For an extra share', 'Earnings ₹', 'Shares', 'Per share', 'Taken in?'],
      rows: [
        ['Basic', '—', n(earnings), n(shares), p(result.basic), '—'],
        ['Options', 'Nil', n(step('Options').totalEarnings), n(step('Options').totalShares), p(step('Options').eps), 'Yes'],
        ['Debentures', '₹ 2.50', n(step('Debentures').totalEarnings), n(step('Debentures').totalShares), p(step('Debentures').eps), 'Yes'],
        ['Preference shares', '₹ 9.00', '—', '—', '—', 'No: 9.00 is above 8.88'],
        ['**Diluted**', '—', `**${n(result.earnings)}**`, `**${n(result.shares)}**`, `**${p(result.diluted)}**`, '—'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The order of testing**',
      'Each kind of potential share is tested by itself. For each, divide the earnings that it adds by the shares that it adds. Begin with the lowest. Take a kind in only if it lowers the figure reached so far.',
      '',
      'In the example the preference shares add ₹ 9.00 for each extra share. That is below the basic figure of ₹ 10.00, and still they stay out, because the figure has already come down to ₹ 8.88. A potential share that would raise the figure is **anti-dilutive**.',
      '',
      'The test is made on profit from continuing operations. If these make a loss, extra shares would make the loss per share smaller. So options are left out in such a year.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why is a bonus carried back, and a cash issue not?**',
      'Suppose a company earns ₹ 10,00,000 on 1,00,000 shares in both years. In the second year it gives one bonus share for each share. Nothing else has changed. With no restatement, the figure would fall from ₹ 10.00 to ₹ 5.00, and readers would think that the business had lost half of its strength.',
      'With both years on 2,00,000 shares, the figure is ₹ 5.00 and ₹ 5.00, and that is the truth.',
      'A cash issue is different. New money works in the business from that day, and should earn more profit. So the new shares count only from that day.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Ind AS 33 and AS 20 compared',
      head: ['Point', 'Ind AS 33', 'AS 20'],
      rows: [
        ['Diluted figure', 'Asked of every company under Ind AS with equity shares', 'Small and medium-sized companies may leave it out'],
        ['Continuing operations', 'Figures per share for them, and for total profit', 'Used for the test of dilution, with no figure of its own'],
        ['Extraordinary items', 'Do not exist under Ind AS', 'Figures also without such items'],
        ['Loan turned into shares', 'Shares count from the day on which interest stops', 'Shares count from the date of conversion'],
        ['Compulsory conversion', 'In the basic figure from the date of the contract', 'No rule of its own'],
        ['Application money used in the business before allotment', 'No rule of its own', 'Treated like dilutive potential shares'],
        ['Expense charged to a reserve', 'Deducted from earnings', 'No rule of its own'],
        ['Potential shares left out as anti-dilutive', 'Named in a note', 'No such note'],
        ['Face value of the shares', 'Not asked for by the standard', 'Disclosed with the figures'],
      ],
    },
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Basic earnings per share', 'Earnings for equity holders ÷ weighted average number of equity shares.', '46,00,000 ÷ 4,60,000 = ₹ 10.00.', 'Dividing by the number of shares at the year-end.'),
  card('c1', 'Diluted earnings per share', 'The lower figure that would result if dilutive potential shares had been shares already.', '47,50,000 ÷ 5,35,000 = ₹ 8.88.', 'Thinking that it is a forecast.'),
  card('c1', 'Relief under AS 20 for small companies', 'A small and medium-sized company may leave out the diluted figure. The basic figure is asked of all.', 'A small private company with convertible debentures.', 'Taking it as a full exemption, or as a relief under Ind AS 33.'),
  card('c1', 'Loan turned into shares: from which day?', 'Ind AS 33: from the day on which interest stops. AS 20: from the date of conversion.', 'Interest ends on 1 January, shares come on 1 March.', 'Using one date under both.'),
  card('c2', 'Earnings for equity holders', 'Profit after tax − dividends on preference shares classified as equity.', '47,80,000 − 1,80,000 = ₹ 46,00,000.', 'Deducting the equity dividend.'),
  card('c2', 'Cumulative preference dividend', 'This year’s dividend is deducted, declared or not. Arrears paid now are not.', '9% on ₹ 20,00,000: ₹ 1,80,000 each year.', 'Deducting what was paid.'),
  card('c2', 'Preference shares classified as a liability', 'Their dividend is a finance cost within profit. It is not deducted again.', 'Shares that must be redeemed in cash.', 'Deducting it twice.'),
  card('c3', 'Issue for cash during the year', 'New shares × months left ÷ 12.', '1,20,000 × 6/12 = 60,000.', 'Using the months before the issue.'),
  card('c3', 'Buy-back during the year', 'Take off shares bought back × months left ÷ 12.', '48,000 × 2/12 = 8,000 off.', 'Taking them off for the whole year.'),
  card('c3', 'Partly paid shares', 'Counted as a fraction of a share, as far as they take part in dividends.', '1,80,000 shares with ₹ 3 of ₹ 10 paid = 54,000.', 'Counting each as a full share.'),
  card('c4', 'Bonus issue or split', 'Restate all years shown, as if it had happened at the start of the earliest one.', '₹ 47.60 after 1 for 4: × 4/5 = ₹ 38.08.', 'Weighing bonus shares by time.'),
  card('c4', 'Bonus after the year-end, before approval', 'The new number is used for all years shown, and this is disclosed.', 'Year-end 31 March, bonus 20 May, approval 10 June.', 'Leaving it for the next year. That is right for a cash issue only.'),
  card('c5', 'Theoretical price after a rights issue', '(Old shares × market price + new shares × issue price) ÷ all shares.', '(4 × 60 + 1 × 35) ÷ 5 = ₹ 55.', 'Taking the middle of the two prices.'),
  card('c5', 'Factor of a rights issue', 'Market price before ÷ theoretical price. It multiplies the shares before the issue only.', '60/55.', 'Multiplying the shares after the issue as well.'),
  card('c6', 'Free shares under option', 'Options × (average market price − option price) ÷ average market price.', '60,000 × 30/120 = 15,000.', 'Using the closing price, or adding all shares under option.'),
  card('c7', 'Convertible debentures', 'Add the new shares, and the interest less tax.', '2,00,000 × 75% = 1,50,000, and 60,000 shares.', 'Adding the interest before tax.'),
  card('c7', 'Convertible preference shares', 'Add the new shares, and the whole dividend.', '1,80,000, and 20,000 shares.', 'Taking tax off the dividend.'),
  card('c8', 'Order of testing', 'From the lowest earnings per extra share to the highest. Stop when the figure would rise.', 'Options nil, debentures 2.50, preference shares 9.00.', 'Testing each kind against the basic figure only.'),
  card('c8', 'Anti-dilutive', 'Its conversion would raise earnings per share, or lower a loss per share. It is left out.', 'Options in a year of loss.', 'Taking in every contract that may become a share.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A company had 3,00,000 equity shares on 1 April 2026 and issued 80,000 more for cash at the market price on 1 July 2026. Earnings for equity holders for the year to 31 March 2027 are ₹ 23,40,000. What is basic earnings per share?',
    hints: ['For how many months were the new shares there?'],
    working: 'Shares: 3,00,000 + 80,000 × 9/12 = 3,60,000. ₹ 23,40,000 ÷ 3,60,000 = ₹ 6.50.',
    explanation: 'The money for the new shares worked in the company for nine months.',
    choices: [
      ['₹ 6.16', 'Divided by the shares at the end of the year.', 'The new shares count for nine months only.', 'key'],
      ['₹ 7.80', 'Divided by the shares at the start of the year.', 'New shares came in on 1 July.'],
      ['₹ 7.31', 'Counted the new shares for the three months before the issue.', 'They count for the nine months after it.'],
      '₹ 6.50',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A share is quoted at ₹ 90. The company offers 1 new share for every 2 held, at ₹ 60. By what factor is the number of shares before the issue multiplied?',
    hints: ['Find the theoretical price after the issue.'],
    working: '(2 × ₹ 90 + 1 × ₹ 60) ÷ 3 = ₹ 80. Factor: 90/80.',
    explanation: 'The factor is the market price before the issue over the theoretical price after it.',
    choices: [
      ['90/60', 'Compared the market price with the issue price.', 'The price of ₹ 60 is paid for the new shares only.', 'key'],
      ['3/2', 'Treated the issue as a bonus.', 'The new shares are paid for in part.'],
      '90/80',
      ['80/90', 'Turned the factor round.', 'It has to raise the number of shares. For last year’s figure per share this fraction would be right.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Basic earnings per share are ₹ 12.00, on 5,00,000 shares. Options on 1,00,000 shares at ₹ 150 were outstanding all year. The average market price was ₹ 140 and the closing price ₹ 170. What is diluted earnings per share?',
    hints: ['Would a holder pay ₹ 150 for something that costs ₹ 140 on average?'],
    working: 'The option price is above the average market price, so no share would be given for nothing. Diluted = basic = ₹ 12.00.',
    explanation: 'The average price of the period decides, and not the closing price. Both figures are still shown.',
    choices: [
      ['₹ 11.72', 'Used the closing price of ₹ 170.', 'Ind AS 33 uses the average market price of the period.', 'key'],
      ['₹ 10.00', 'Added all shares under option.', 'The options would bring in more than the market price, so none is free.'],
      '₹ 12.00',
      ['No figure is shown', 'Left the diluted figure out.', 'It is shown even if it equals the basic figure.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company has earnings of ₹ 36,00,000 for equity holders on 6,00,000 shares. On 1 October 2026 it issued 20,000 debentures of ₹ 100 at 12%, each convertible into 5 equity shares. The tax rate is 30%. What is diluted earnings per share for the year to 31 March 2027?',
    hints: ['From which day could the debentures have been shares?', 'For how many months was interest charged?'],
    working: 'Interest: ₹ 20,00,000 × 12% × 6/12 = ₹ 1,20,000, or ₹ 84,000 after tax. Shares: 6,00,000 + 1,00,000 × 6/12 = 6,50,000. ₹ 36,84,000 ÷ 6,50,000 = ₹ 5.67.',
    explanation: 'Potential shares issued in the year count from their issue, and so does their interest.',
    choices: [
      ['₹ 5.26', 'Took the debentures as shares from 1 April.', 'They were issued on 1 October, so they count for six months.', 'key'],
      ['₹ 5.72', 'Added back the interest before tax.', 'Without the interest the tax would be higher.'],
      '₹ 5.67',
      ['₹ 5.54', 'Added the shares, and left the interest charged.', 'Debentures that are taken as shares carry no interest.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Basic earnings per share are ₹ 7.00, on 10,00,000 shares. Debentures would add ₹ 6,00,000 to earnings after tax and 2,00,000 shares. Preference shares would add ₹ 13,40,000 and 2,00,000 shares. What is diluted earnings per share?',
    hints: ['Find what each adds for one extra share.', 'Test the second against the figure after the first.'],
    working: 'Debentures: ₹ 3.00 a share. (₹ 70,00,000 + ₹ 6,00,000) ÷ 12,00,000 = ₹ 6.33. Preference shares: ₹ 6.70 a share, above ₹ 6.33, so they stay out.',
    explanation: 'The preference shares are below the basic figure, but they would raise the figure that stands after the debentures.',
    choices: [
      ['₹ 6.39', 'Took in the preference shares as well.', 'At ₹ 6.70 for an extra share they raise the figure of ₹ 6.33.', 'key'],
      ['₹ 6.95', 'Took in the preference shares and not the debentures.', 'The kind that adds the least for a share comes first.'],
      '₹ 6.33',
      ['₹ 7.00', 'Took in nothing.', 'The debentures add only ₹ 3.00 for an extra share.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: basic and diluted'),
  cardsLevel(T, 2, 'Cards: earnings, shares, dilution'),
  questionLevel(T, 3, 'recognition', 'Know the terms and dates', 10, 0.8, { templateIds: ['A87.match-terms', 'A87.when-do-shares-count', 'A87.tf-earnings-per-share', 'A87.basic-earnings-per-share'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A87.average-shares-after-an-issue', 'A87.earnings-per-share-after-a-bonus', 'A87.price-after-a-rights-issue', 'A87.shares-for-no-consideration'] }),
  questionLevel(T, 5, 'guided', 'Earnings and shares, step by step', 8, 0.7, { templateIds: ['A87.earnings-for-equity-holders', 'A87.average-shares-after-a-buy-back', 'A87.partly-paid-shares'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Bonus, split and rights', 10, 0.7, { templateIds: ['A87.last-year-after-a-bonus-or-a-split', 'A87.last-year-after-a-rights-issue', 'A87.compared-with-as-20'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 7, 'medium', 'Diluted figures', 10, 0.7, { templateIds: ['A87.diluted-with-options', 'A87.diluted-with-convertible-debentures', 'A87.diluted-with-convertible-preference-shares', 'A87.true-of-dilution'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Basic earnings per share', definition: 'Earnings for equity holders for a period, divided by the weighted average number of equity shares.' },
  { term: 'Diluted earnings per share', definition: 'Earnings per share worked as if all dilutive potential shares had been shares already.' },
  { term: 'Potential equity share', definition: 'A contract that may give its holder an equity share, such as an option or a convertible debenture.' },
  { term: 'Dilution', definition: 'A fall in earnings per share, or a rise in a loss per share, that a conversion would bring.' },
  { term: 'Anti-dilutive', definition: 'Said of a potential share whose conversion would raise earnings per share. It is left out.' },
  { term: 'Weighted average number of shares', definition: 'Shares of a period, each counted for the part of the period in which it was outstanding.' },
  { term: 'Bonus element', definition: 'The part of a rights issue that is given for nothing, as the price is below the market price.' },
  { term: 'Theoretical ex-rights price', definition: 'The worth of one share just after a rights issue: old shares at the market price and new ones at the issue price, spread over all.' },
  { term: 'Exercise price', definition: 'The price at which the holder of an option may take a share.' },
  { term: 'Restate', definition: 'To work an earlier year’s figure again, so that it can be compared with this year’s.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M5',
    unitTitle: 'Accounting standards',
    title: 'Earnings per share: Ind AS 33 and AS 20',
    summary:
      'Earnings for equity holders and the weighted average number of shares. Issues, buy-backs and partly paid shares. Bonus and rights issues, with the earlier year restated. Diluted figures with options and convertibles, and the order of testing. Where Ind AS 33 and AS 20 differ.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
