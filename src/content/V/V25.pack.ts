/**
 * V25 Net asset value, loads and returns: the topic pack. NAV from a statement, what moves it, loads and prices, returns
 * of a holding and for a year, reinvestment and bonus units, expenses and the return needed, and the two returns over
 * several years.
 */
import { afterExitLoad, navOf, rupeeWeighted, timeWeighted } from '@/engine/investment/navReturns';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { flowsPicture, navPicture } from './V25.drawing';

const T = 'V25';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Net asset value', oneLiner: 'All that the scheme owns today, less all that it owes, for one unit.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'What moves the NAV', oneLiner: 'Prices, income, costs and payouts do. Trades and new units at the right price do not.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Loads and prices of units', oneLiner: 'In India units are sold at the NAV. A load may be taken only when a holder leaves.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'Return of a holding', oneLiner: 'Change of the NAV and all payouts, on the first NAV, then brought to one year.', links: ['c1', 'c5', 'c7'] },
  { id: 'c5', title: 'Reinvestment and bonus units', oneLiner: 'Count units first, then multiply by the NAV of today.', links: ['c4'] },
  { id: 'c6', title: 'Expenses and the return needed', oneLiner: 'What a scheme costs must be earned before the holder gets anything.', links: ['c3', 'c4'] },
  { id: 'c7', title: 'Time weighted and rupee weighted return', oneLiner: 'One judges the fund, the other shows how the holder has fared.', links: ['c4'] },
];

// ---------------------------------------------------------------- the worked examples

const OWN = [868, 240, 9, 35] as const;
const OWE = [22, 5] as const;
const UNITS = 45;
export const NAV = navOf(OWN, OWE, UNITS);
export const LEAVES = afterExitLoad(NAV, 1);
export const AFTER_NEW = (NAV * UNITS + 5 * NAV) / (UNITS + 5);
export const AFTER_WRONG = (NAV * UNITS + 5 * 22) / (UNITS + 5);

/** NAVs at the start, after one year and after two; money put in at the start and after one year. */
export const NAVS = [25, 30, 27] as const;
export const PAID = [100_000, 300_000] as const;
export const HELD = [PAID[0] / NAVS[0], PAID[0] / NAVS[0] + PAID[1] / NAVS[1]] as const;
export const END = HELD[1] * NAVS[2];
export const BY_TIME = timeWeighted([{ start: NAVS[0], end: NAVS[1] }, { start: NAVS[1], end: NAVS[2] }]);
export const BY_RUPEE = rupeeWeighted([-PAID[0], -PAID[1], END]);
const inr = (x: number) => Math.round(x).toLocaleString('en-IN');
const d2 = (x: number, dp = 2) => toDecimals(Math.abs(x), dp);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The NAV of a scheme is ₹ 40, and there are 50 lakh units. On one day the scheme sells shares worth ₹ 300 lakh at the price at which they stood in the NAV, 10 lakh new units are sold at ₹ 40, and fees of ₹ 6 lakh are booked but not paid. What is the NAV after that?',
    hints: ['Which of the three changes net assets without a change of units in the same measure?'],
    working: 'Net assets: 50 × 40 + 10 × 40 − 6 = 2,394. Units: 60. 2,394 ÷ 60 = 39.90.',
    explanation: '₹ 39.90. The sale of shares only turns them into cash, and the new units bring in what they are worth. Only the fees count: ₹ 6 lakh on 60 lakh units.',
    choices: [
      ['₹ 40.00', 'Left the fees out because they have not been paid.', 'They are owed for days that have passed, so they lower the net assets.', 'key'],
      ['₹ 33.23', 'Counted the new units but not their money.', 'The 10 lakh units bring in ₹ 400 lakh.'],
      '₹ 39.90',
      ['₹ 34.90', 'Took the shares that were sold off the assets.', 'Cash has come in for them.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A scheme gained 30% in its first year and lost 10% in its second. Most holders came at the end of the first year. Which statement about the two returns for these two years is right?',
    hints: ['In which year was most of the money at work?'],
    working: 'One unit: 1.30 × 0.90 = 1.17, or 8.17% a year. Most of the money saw only the loss of 10%.',
    explanation: 'The time weighted return is about 8.2% a year. Taken over all holders, the rupee weighted return is lower, since the weak year weighs more.',
    choices: [
      ['Both are 10%, the average of +30% and −10%', 'Took the plain average.', 'Growth builds on growth: 1.30 × 0.90 = 1.17, which is 8.17% a year.'],
      'The rupee weighted return of all holders together lies below the time weighted one',
      ['The rupee weighted return lies above the time weighted one, as more money was invested', 'Took more money for more return.', 'More money at work makes a year count more, and this was the year of the loss.', 'key'],
      ['The time weighted return falls when new holders come in', 'Let the flows change the time weighted return.', 'It follows one unit, whoever comes or goes.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What is one unit worth tonight?**',
      'Holders come and go every day. Each of them has to pay or get exactly what a unit is worth. So the scheme takes stock every evening.',
      '',
      '**NAV = (investments at market or fair value + cash + income due − debts − expenses due) ÷ number of units**',
      '- **Income due:** interest for the days since the last coupon, and dividends on shares that are already quoted without them (ex-dividend). The day on which the company announced the dividend does not count.',
      '- **Expenses due:** fees for the days that have passed, even if the bill comes later.',
      '- **Cost** of the investments plays no part.',
      '',
      '**What moves it?**',
      '- **Up:** higher prices, income booked, exit loads credited to the scheme.',
      '- **Down:** lower prices, expenses booked, payouts, bonus units.',
      '- **Not at all:** buying or selling at market prices, new units or redemptions at the right NAV, paying a debt already booked.',
      '',
      'A NAV of ₹ 200 is not dearer than one of ₹ 20. It only says that each unit stands for more assets. How a fund works and who runs it is told in the topic “Mutual funds: parties, schemes and plans”.',
    ].join('\n'),
  },
  { type: 'diagram', svg: navPicture(), alt: 'Two columns of equal height. On the left, all that the scheme owns: shares and bonds at market prices, interest earned and cash. On the right, whose it is: debts and fees due at the top, and below them the net assets. Net assets divided by the number of units give the NAV.' },
  {
    type: 'example',
    title: 'Worked example: an evening at a fund',
    md: [
      'The table shows the books of Shaila Balanced Fund in ₹ lakh. There are 45 lakh units.',
      '',
      `**NAV:** (868 + 240 + 9 + 35 − 22 − 5) ÷ 45 = 1,125 ÷ 45 = **₹ ${d2(NAV)}**. The cost of the shares, ₹ 620 lakh, is not used.`,
      `**A buyer** pays this NAV: ₹ 1,00,000 buys ${inr(100_000 / NAV)} units. There is no load on top.`,
      `**A holder who leaves** within a year bears an exit load of 1% here and gets 25 × 0.99 = **₹ ${d2(LEAVES)}**. The 25 paise stay in the scheme.`,
      `**5 lakh new units at ₹ 25:** (1,125 + 125) ÷ 50 = ₹ ${d2(AFTER_NEW)}. The NAV has not moved.`,
      `**The same units, sold at ₹ 22 by mistake:** (1,125 + 110) ÷ 50 = **₹ ${d2(AFTER_WRONG)}**. The old holders lose 30 paise on each unit, and the new ones win ₹ 2.70.`,
    ].join('\n'),
    table: {
      caption: 'Books of the evening (₹ lakh)',
      head: ['Item', 'Amount'],
      rows: [['Shares, at market prices (cost 620)', '868'], ['Bonds, at market prices without interest due', '240'], ['Interest and dividends due', '9'], ['Cash', '35'], ['Payable for shares bought', '−22'], ['Fees due', '−5'], ['**Net assets**', '**1,125**']],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Loads: one way only**',
      'A **front load** is kept back when units are bought: price = NAV ÷ (1 − load). An **exit load** is kept back when units are given up: money = NAV × (1 − load).',
      '- In **India no mutual fund scheme may charge a load on a purchase**. These loads ended on 1 August 2009, and the rules in force from 1 April 2026 keep the ban. Units are sold at the NAV.',
      '- An **exit load** is allowed, up to 3% of the NAV for an open-ended scheme. It goes to the scheme and not to the manager. Bonus units and units from a reinvested payout are free of it.',
      '- Older sums still use a front load or “initial expenses”. Work them as the question says, and add that the rule has changed.',
      '',
      '**The return of a holding**',
      '- **Return = (closing NAV − opening NAV + all payouts) ÷ opening NAV.**',
      '- **For a year, simple:** × 365 ÷ days, or × 12 ÷ months. **Compound:** (1 + return)^(1 ÷ years) − 1.',
      '- **Reinvestment:** new units = old units × payout ÷ NAV after the payout. **Bonus** a:b: old units × (a + b) ÷ b. Then return = units now × NAV now ÷ money put in − 1.',
      '- **Work back** in the order of the events. If the last NAV is 20% above the first one, divide by 1.20.',
      '',
      '**What the fund must earn**',
      'The **expense ratio** is the yearly cost ÷ average net assets. The NAV already bears it. If a part of the money is also kept back at the start, the money at work has to earn: **wished return ÷ (1 − part kept back) + yearly expense ratio**.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a good fund and an unlucky holder',
    md: [
      'Savita puts ₹ 1,00,000 into a scheme at a NAV of ₹ 25. After a year the NAV is ₹ 30. Full of hope, Savita adds ₹ 3,00,000. After the second year the NAV is ₹ 27.',
      '',
      `**Units:** 1,00,000 ÷ 25 = ${inr(HELD[0])}, then + 3,00,000 ÷ 30 = **${inr(HELD[1])}**. Worth at the end: ${inr(HELD[1])} × 27 = **₹ ${inr(END)}**, against ₹ 4,00,000 paid in.`,
      `**Time weighted return:** 30 ÷ 25 = 1.20 and 27 ÷ 30 = 0.90. √(1.20 × 0.90) − 1 = **+${d2(BY_TIME)}% a year**.`,
      `**Rupee weighted return:** the rate r for which 1,00,000 × (1 + r)² + 3,00,000 × (1 + r) = ${inr(END)}. This gives 1 + r = 0.9556, so r = **−${d2(BY_RUPEE)}% a year**.`,
      '**What it means:** the scheme has gained. Savita has lost, because three quarters of the money came just before the weak year. The first figure judges the fund, the second one shows how the holder has fared.',
    ].join('\n'),
  },
  { type: 'diagram', svg: flowsPicture([100, 120, 420, 378]), alt: 'Worth of the holding of Savita in thousands of rupees. In year 1 it grows from 100 to 120, a rise of 20%. Then 300 is added. In year 2 it falls from 420 to 378, a fall of 10%. The fall hits a far larger sum than the rise did.' },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply compare the first and the last sum?**',
      'A holding can grow because the fund did well, or because more was paid in. The two have nothing to do with each other. The time weighted return cuts the years at each payment and links the growth of the pieces. So a payment changes the sum at work, but not the growth of one rupee.',
      '',
      'The manager cannot choose when holders come and go, so this is the fair measure for the **manager**. The holder did choose. For the **holder** the internal rate of return tells the full story. The method is the one of the topic “NPV against IRR, and the modified IRR”.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Net asset value (NAV)', '(Investments at market or fair value + cash + income due − debts − expenses due) ÷ units.', '1,125 lakh ÷ 45 lakh = ₹ 25.', 'Taking investments at cost.'),
  card('c1', 'Income due in the NAV', 'Interest for the days since the last coupon, and dividends from the ex-dividend day on, count before they are paid.', '₹ 300 lakh at 8%, 73 days: ₹ 4.8 lakh.', 'Waiting for the day of payment.'),
  card('c1', 'High NAV, low NAV', 'The size of the NAV says nothing about how dear a scheme is.', '₹ 1 lakh buys 5,000 units at ₹ 20 or 500 at ₹ 200.', 'Buying the scheme with the lower NAV as if it were cheap.'),
  card('c2', 'What leaves the NAV as it is', 'Trades at market prices, units issued or redeemed at the right NAV, paying a booked debt.', '(1,125 + 125) ÷ (45 + 5) = ₹ 25.', 'Letting the NAV fall because there are more units.'),
  card('c2', 'Units at a wrong price', 'New NAV = (old units × true NAV + new units × price) ÷ all units.', '(45 × 25 + 5 × 22) ÷ 50 = ₹ 24.70.', 'Taking the plain average of the two prices.'),
  card('c2', 'NAV after a payout', 'It falls by about the payout for each unit.', '₹ 54 less a payout of ₹ 4: about ₹ 50.', 'Buying just before the payout to catch it.'),
  card('c3', 'Load on a purchase in India', 'Not allowed for any mutual fund scheme. Units are sold at the NAV.', 'Ended on 1 August 2009; still so under the rules of 2026.', 'Adding a load to the price of an Indian scheme.'),
  card('c3', 'Exit load', 'Money for one unit = NAV × (1 − load). At most 3% for open-ended schemes. It goes to the scheme.', '25 × 0.99 = ₹ 24.75.', 'Taking it for income of the manager.'),
  card('c3', 'Front load', 'Price = NAV ÷ (1 − load). It appears in older sums and abroad.', '19 ÷ 0.95 = ₹ 20.', 'Multiplying the NAV by 1 + load.'),
  card('c4', 'Return of a holding', '(Closing NAV − opening NAV + payouts) ÷ opening NAV.', '(41 − 40 + 2) ÷ 40 = 7.5%.', 'Leaving out gains that were paid out.'),
  card('c4', 'Yearly rate, simple', 'Return × 365 ÷ days, or × 12 ÷ months.', '3% in 73 days: 15%.', 'Comparing returns over different times.'),
  card('c4', 'Yearly rate, compound', '(1 + return)^(1 ÷ years) − 1.', '21% in two years: 10%.', 'Dividing 21% by 2.'),
  card('c4', 'Units traded at a gap to the NAV', 'The return of the holder uses the two prices paid on the exchange, not the two NAVs.', 'Gap from −10% to −5%: better than the NAV.', 'Adding the change of the gap to the return.'),
  card('c5', 'Reinvestment', 'Units after = units × (1 + payout ÷ NAV after the payout).', '100 × (1 + 2 ÷ 25) = 108.', 'Dividing by the NAV before the payout.'),
  card('c5', 'Bonus units', 'a:b gives a new for every b held. The NAV falls in the same measure.', '1:3 on 600 units: 800.', 'Taking the second bonus on the first number of units.'),
  card('c5', 'Working back', 'Undo the last event first. Divide where the first way multiplied.', 'NAV 20% higher at ₹ 33.60: before ₹ 28.', 'Taking 20% off ₹ 33.60.'),
  card('c6', 'Expense ratio', 'Yearly expenses ÷ average net assets.', '3 ÷ average of 90 and 110 = 3%.', 'Taking the closing assets.'),
  card('c6', 'Return needed by the pool', 'Wished return ÷ (1 − part kept back at the start) + yearly expense ratio.', '18 ÷ 0.95 + 1.5 = 20.45%.', 'Adding up all three rates.'),
  card('c7', 'Time weighted return', 'Link the growth factors between flows and take the root for the periods.', '√(1.20 × 0.90) − 1 = 3.92%.', 'Averaging +20% and −10% to 5%.'),
  card('c7', 'Rupee weighted return', 'Internal rate of return of all payments and the last worth.', '−1,00,000, −3,00,000, +3,78,000: −4.44%.', 'Using it to judge a manager who has no say in the flows.'),
  card('c7', 'When both are equal', 'If no money moves between the first and the last day.', '100 grows to 144 in two years: both 20%.', 'Expecting them always to differ.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'The accounts clerk of a scheme gives a NAV of ₹ 31.00 for 20 lakh units. The trustees find two mistakes. Bonds were taken at their cost of ₹ 150 lakh, though the market values them at ₹ 138 lakh. And a dividend of ₹ 4 lakh was left out. It is not paid yet, but the shares are already quoted without it. What is the right NAV?',
    hints: ['Start with the net assets of the clerk, and put each mistake right.'],
    working: '20 × 31 = 620. 620 − 12 + 4 = 612. 612 ÷ 20 = 30.60.',
    explanation: '₹ 30.60. The bonds lower the net assets by ₹ 12 lakh, and the dividend adds ₹ 4 lakh.',
    choices: [
      '₹ 30.60',
      ['₹ 30.40', 'Put the bonds right and left the dividend out, as it has not been paid.', 'From the ex-dividend day on it belongs to the scheme, and so to the holders of today.', 'key'],
      ['₹ 31.20', 'Put the dividend right and left the bonds at cost.', 'Cost plays no part in the NAV.'],
      ['₹ 30.20', 'Took both corrections off.', 'The dividend is an asset that was missing, so it is added.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A large holder leaves a scheme with a NAV of ₹ 50 and gives up 10 lakh of its 40 lakh units. The scheme charges an exit load of 1%. What is the NAV of the 30 lakh units that are left, if nothing else changes?',
    hints: ['Where does the load go in India?'],
    working: 'Net assets 2,000 lakh. Paid out: 10 × 49.50 = 495. Left: 1,505. 1,505 ÷ 30 = 50.17.',
    explanation: 'About ₹ 50.17. The load of ₹ 5 lakh stays in the scheme and is shared by the units that are left.',
    choices: [
      ['₹ 50.00', 'Let the load go to the manager.', 'In India it is credited to the scheme.', 'key'],
      ['₹ 49.50', 'Took the load off the units that stay.', 'Only the one who leaves bears it.'],
      ['₹ 50.13', 'Shared the load among all 40 lakh units.', 'After the redemption only 30 lakh units are left.'],
      'About ₹ 50.17',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'An adviser writes: “Scheme X brought 6% in four months. Scheme Y brought 19% in one year. So Y is better by far.” Both have the same risk. What is the best comment?',
    hints: ['Bring both to one year. Does the result depend on simple or compound interest?'],
    working: 'X, simple: 6% × 3 = 18%. X, compound: 1.06³ − 1 = 19.10%.',
    explanation: 'The gap nearly vanishes: X stands at 18% simple and at about 19.1% compound. And four months are too short to say much about a year.',
    choices: [
      ['The adviser is right, as 19% is more than three times 6%', 'Compared returns over different times.', 'X had only a third of the time.', 'key'],
      ['X is better by far, as it reaches 24% a year', 'Multiplied by four.', 'A year has three times four months.'],
      'For one year X comes to about 18% to 19%, so there is hardly a difference',
      ['Nothing can be said, as payouts are missing', 'Looked for a gap in the data.', 'The returns are given, whatever they are made of.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Three friends each put ₹ 2,40,000 into options of the same portfolio at ₹ 24. Growth: nothing is paid out. Payout: ₹ 3 in cash when the NAV before the payout is ₹ 30. Bonus: 1 unit for every 4 held at the same time. After that the assets rise by 10%. What is true at the end? Leave tax out.',
    hints: ['Work out units × NAV for each friend, and do not forget the cash.'],
    working: '10,000 units each. Growth: 33.00 × 10,000 = 3,30,000. Bonus: 12,500 × 24 × 1.1 = 3,30,000. Payout: 27 × 1.1 × 10,000 = 2,97,000 and ₹ 30,000 in cash = 3,27,000.',
    explanation: 'Growth and bonus end at the same ₹ 3,30,000. The payout option has ₹ 3,000 less, as the cash of ₹ 30,000 missed the rise of 10%.',
    choices: [
      ['The bonus friend has the most, thanks to 2,500 free units', 'Took bonus units for a gift.', 'The NAV fell from ₹ 30 to ₹ 24 when they were given.', 'key'],
      ['The payout friend has the most, as ₹ 30,000 came on top', 'Forgot that the NAV fell by the payout.', 'Units and cash come to ₹ 3,27,000.'],
      ['All three have the same', 'Left out what happened after the payout.', 'The cash did not take part in the rise of 10%.'],
      'Growth and bonus are equal, and the payout option is a little behind',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A pool abroad keeps 6% of each payment for initial expenses and spends 2% of the money at work each year. Its shares earned 15% last year. An investor would be content with 12% on all the money paid in. Was the target reached?',
    hints: ['What must the money at work earn?'],
    working: '12 ÷ 0.94 + 2 = 14.77%. The pool earned 15%.',
    explanation: 'Yes, just: 14.77% were needed. Check: 94 × (15 − 2)% = 12.22 on ₹ 100 paid in.',
    choices: [
      ['No, as 12 + 6 + 2 = 20% were needed', 'Added up the rates.', 'The 6% are gone once. They make the base smaller, but do not fall due each year.', 'key'],
      'Yes, as 14.77% were needed',
      ['Yes, as 14% were needed', 'Left the initial expenses out.', 'The verdict is right, but the target is higher: the 12% must come from ₹ 94.'],
      ['No, as 15 − 2 = 13% on ₹ 94 is less than 12%', 'Slipped in the last step.', '13% of ₹ 94 is ₹ 12.22, which is more than ₹ 12.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: what one unit is worth and brings'),
  cardsLevel(T, 2, 'Cards: NAV, loads, returns'),
  questionLevel(T, 3, 'recognition', 'Terms and what moves the NAV', 10, 0.8, { templateIds: ['V25.match-terms-of-units-and-returns', 'V25.what-an-event-does-to-the-nav', 'V25.true-of-nav-and-loads'] }),
  questionLevel(T, 4, 'practice', 'First sums with a unit', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'NAV and loads step by step', 8, 0.7, { templateIds: ['V25.nav-with-interest-and-fees-of-the-days', 'V25.nav-after-units-at-a-wrong-price', 'V25.money-after-an-exit-load', 'V25.nav-behind-a-yearly-return'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Returns and units', 10, 0.7, { templateIds: ['V25.nav-behind-a-yearly-return', 'V25.return-on-a-fund-with-a-changing-gap', 'V25.scheme-with-the-best-yearly-yield', 'V25.return-when-payouts-buy-units', 'V25.worth-of-a-holding-after-two-bonus-issues'] }),
  questionLevel(T, 7, 'medium', 'Targets, costs and the two returns', 10, 0.7, { templateIds: ['V25.nav-for-a-wished-return-after-the-load', 'V25.return-the-pool-must-earn', 'V25.time-weighted-return-of-a-holding', 'V25.three-statements-on-the-two-returns', 'V25.tf-time-and-rupee-weighted'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'Working back and hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Net asset value (NAV)', definition: 'Assets of a scheme at today’s worth less all its debts, divided by the number of units.' },
  { term: 'Accrued income', definition: 'Income that has been earned by today but has not yet been received.' },
  { term: 'Accrued expenses', definition: 'Expenses for days that have passed, which have not yet been paid.' },
  { term: 'Front load', definition: 'A part of the price that is kept back when units are bought. Not allowed for mutual funds in India.' },
  { term: 'Exit load', definition: 'A part of the NAV that is kept back when units are redeemed. In India it is credited to the scheme.' },
  { term: 'Repurchase price', definition: 'What a holder gets for one unit from the scheme: the NAV less the exit load.' },
  { term: 'Holding period return', definition: 'Change of the NAV and all payouts of a period, on the NAV at its start.' },
  { term: 'Annualising', definition: 'Bringing a return over some days, months or years to one year, by simple or compound interest.' },
  { term: 'Reinvestment', definition: 'Using a payout at once to get new units at the NAV after the payout.' },
  { term: 'Bonus units', definition: 'New units that are given without payment, while the NAV falls in the same measure.' },
  { term: 'Expense ratio', definition: 'Yearly expenses charged to a scheme, divided by its average net assets.' },
  { term: 'Time weighted return', definition: 'The growth of one rupee that stays all the time, for one period. Payments in and out have no effect on it.' },
  { term: 'Rupee weighted return', definition: 'The internal rate of return of all payments of the holder and of the last worth. It is also called the money weighted return.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M7',
    unitTitle: 'Mutual funds',
    title: 'Net asset value, loads and returns',
    summary: 'The NAV from a statement of assets with accrued income and expenses; what trades, new units, payouts and wrong prices do to it; exit loads and the end of loads on purchases; the return of a holding and its yearly rate; reinvestment and bonus units; the expense ratio and the return a fund needs; and the time weighted against the rupee weighted return.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
