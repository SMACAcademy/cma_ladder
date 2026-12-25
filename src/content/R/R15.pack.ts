/**
 * R15 Forward rates and covered interest arbitrage: the topic pack. Points and outright rates, the fair forward rate from
 * two interest rates, covered arbitrage in both directions, both sides of every rate, and contracts with an open day.
 */
import { borrowAbroad, borrowHome, fairForward, fairForwardYears, forwardBand, optionPeriodRate, outright } from '@/engine/markets/forwardRates';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { wayRound } from './R15.drawing';

const T = 'R15';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Points and outright rates', oneLiner: 'Forward rate = spot rate and points. Between two dates, go in a straight line.', links: ['c2'] },
  { id: 'c2', title: 'Add or take off?', oneLiner: 'Rising points are added, falling points are taken off. The spread must grow.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'The fair forward rate', oneLiner: 'Spot × growth of the rupee ÷ growth of the other currency.', links: ['c4', 'c8'] },
  { id: 'c4', title: 'Covered arbitrage with a loan at home', oneLiner: 'Forward dollar too dear: borrow rupees, lend dollars, sell them forward.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Covered arbitrage with a loan abroad', oneLiner: 'Forward dollar too cheap: borrow dollars, lend rupees, buy dollars forward.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'Both sides of every rate', oneLiner: 'Bid, ask, loan and deposit rates leave a range in which nobody gains.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'Forward with an option on the day', oneLiner: 'The customer chooses the day, and the bank takes the worse end of the period.', links: ['c2'] },
  { id: 'c8', title: 'Interest hidden in a forward rate', oneLiner: 'Spot, forward and one interest rate show the other one.', links: ['c3'] },
];

// ---------------------------------------------------------------- the worked examples

export const SPOT = { bid: 92, ask: 92.1 };
export const POINTS2 = { bid: 6000, ask: 6300 };
export const POINTS3 = { bid: 9100, ask: 9600 };
export const [F2, F3] = [outright(SPOT, POINTS2), outright(SPOT, POINTS3)];
export const OPEN = { sells: optionPeriodRate(F2, F3, true), buys: optionPeriodRate(F2, F3, false) };
export const FAIR = { quarter: fairForward(92, 8, 4, 0.25), year: fairForward(92, 8, 4, 1), three: fairForwardYears(92, 8, 4, 3) };
const single = (x: number) => ({ bid: x, ask: x });
const free = { spot: single(92), home: { loan: 8, deposit: 8 }, foreign: { loan: 4, deposit: 4 }, t: 1 };
export const GAINS = { home: borrowHome(92_00_000, { ...free, forward: single(96.2) }), abroad: borrowAbroad(1_00_000, { ...free, forward: single(94.8) }) * 94.8 };
export const BAND = forwardBand({ spot: SPOT, home: { loan: 8.4, deposit: 8 }, foreign: { loan: 4.4, deposit: 4 }, t: 1 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A bank quotes US $ per £: bid 1.3200, ask 1.3215 for spot delivery, and 48/42 points for three months. What is the full quotation for three months?',
    conventions: ['The quotation gives the US dollars for one pound. Bid and ask are the rates of the bank. One point is 0.0001 of the quotation.'],
    hints: ['The first figure is the larger one. What follows?'],
    working: 'The points fall: take off. 1.3200 − 0.0048 = 1.3152 and 1.3215 − 0.0042 = 1.3173.',
    explanation: 'Bid 1.3152, ask 1.3173. The spread has grown from 15 to 21 points, as it should.',
    choices: [
      ['bid 1.3248, ask 1.3257', 'Added the points.', 'The spread would shrink from 15 to 9 points. This is the sign of a wrong direction.', 'key'],
      ['bid 1.3158, ask 1.3167', 'Exchanged the two figures.', 'The first figure belongs to the bid.'],
      'bid 1.3152, ask 1.3173',
      ['bid 1.2720, ask 1.2795', 'Took a point for 0.001.', 'One point is 0.0001.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A dollar costs ₹ 90 spot and ₹ 92 for delivery in one year. Interest is 8% on rupees and 4% on dollars. A dealer wants a gain without risk. What comes first?',
    conventions: ['Loans and deposits have the same rate, and there are no charges.'],
    hints: ['Fair would be 90 × 1.08 ÷ 1.04.'],
    working: 'Fair: ₹ 93.46. The market asks ₹ 92, so forward dollars are cheap and are bought. Whoever buys dollars forward must owe dollars at the end.',
    explanation: 'Borrow dollars, change them into rupees and lend these. For each dollar, 90 × 1.08 = ₹ 97.20 comes in, and 1.04 × 92 = ₹ 95.68 is needed.',
    choices: [
      ['Borrow rupees, as they will be worth less in one year', 'Looked at the premium only.', 'A premium of 2.2% does not make up for 4% less interest.', 'key'],
      'Borrow dollars, as they are cheap for delivery in one year',
      ['Borrow nothing, as the higher rate on rupees is a pay for risk', 'Overlooked the cover.', 'The way back is fixed on the first day, so there is no risk of the rate.'],
      ['Buy dollars spot and wait, as they cost more in one year', 'Left the way back open.', 'The spot rate of next year is not known.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A rate for later, fixed today**',
      'A forward contract fixes today the rate, the sum and the day of a later exchange. Banks seldom name the full rate. They quote **points**, the gap to the spot rate. The full rate is called **outright**.',
      '',
      '**Add or take off?** Look at the two figures from left to right.',
      '- **They rise** (9,100/9,600): the base currency is at a premium. **Add.**',
      '- **They fall** (48/42): it is at a discount. **Take off.**',
      '- **Check:** the forward spread must be wider than the spot spread.',
      '- **How large is a point?** Here it is 0.0001 of the quotation, as on the screens of dealers. Many papers mean **paise** (0.01) for rates in rupees, or a unit of the last decimal that is printed. Read the note. If there is none, take the size that makes the premium fit the gap in interest.',
      '',
      '**Where do the points come from?** Not from a view of the future, but from two interest rates. Whoever wants dollars in one year can buy them forward. Or this person can buy them today and lend them until then. Both ways must cost the same, or dealers will use the gap.',
      '**Fair forward rate = spot × what a rupee grows to ÷ what a dollar grows to.** The currency of the price goes on top.',
      '',
      '**If the day is open.** A customer who knows the sum but not the day agrees on a period. The customer must deal, but chooses the day. The bank quotes the rate of the end of the period that is **worse for the customer**.',
      '- Premium: the bank buys at the rate of the **first** day and sells at that of the **last** day.',
      '- Discount: the bank buys at the rate of the **last** day and sells at that of the **first** day.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the forward card of a bank',
    md: [
      'The table gives ₹ per US $. One point is 0.0001. All points rise, so they are added.',
      '',
      '**1. An exporter gets US $ 50,000 in three months.** Bid: 92.0000 + 0.9100 = 92.9100. The firm gets **₹ 46,45,500**.',
      '**2. An importer pays in 75 days.** This is half-way between two and three months of 30 days. Asks: 6,300 and 9,600 points, so 7,950. Rate: 92.1000 + 0.7950 = **92.8950**.',
      '**3. An exporter gets the dollars on any day of the third month.** The bank buys at a premium, so it gives the premium of two months only: **92.6000**.',
      '**4. An importer pays on any day of the third month.** The bank sells at a premium, so it asks for that of three months: **93.0600**.',
      '**5. Is the premium in line with interest?** 0.91 ÷ 92 × 4 = 3.96% a year. With 8% on rupees and 4% on dollars, the fair rate is 92 × 1.02 ÷ 1.01 = 92.9109. Yes.',
    ].join('\n'),
    table: {
      caption: '₹ per US $',
      head: ['Delivery', 'Bid', 'Ask', 'Points', 'Outright'],
      rows: [
        ['Spot', '92.0000', '92.1000', '—', '—'],
        ['2 months', '—', '—', '6,000/6,300', '92.6000 to 92.7300'],
        ['3 months', '—', '—', '9,100/9,600', '92.9100 to 93.0600'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Covered interest arbitrage in five steps',
    steps: [
      { title: 'Work out the fair forward rate', md: 'For parts of a year with simple interest: 1 + rate × months ÷ 12. For several years: (1 + rate) to the power of the years. If the two currencies count 365 and 360 days, give each its own year.' },
      { title: 'Compare it with the market', md: 'Market **above** fair: dollars are dear forward, so **sell** them forward. Market **below** fair: dollars are cheap forward, so **buy** them forward.' },
      { title: 'Choose the loan', md: 'Whoever sells dollars forward must have dollars then: **borrow rupees, buy dollars, lend them**. Whoever buys dollars forward must owe dollars then: **borrow dollars, sell them, lend rupees**.' },
      { title: 'Cover capital and interest', md: 'The forward deal is for the **whole sum** that comes in or is owed in dollars, with its interest. All four deals are made on the first day.' },
      { title: 'Settle at the end', md: 'What comes in, less what is owed, is the gain. With two-way rates the dealer buys at asks, sells at bids, borrows at the loan rate and lends at the deposit rate.' },
    ],
  },
  { type: 'diagram', svg: wayRound, alt: 'A box with rupees on the left and dollars on the right, today above and one year later below. ₹ 92,00,000 is borrowed at 8% and changed into US $ 1,00,000 at 92.00. These are lent at 4% and become US $ 1,04,000. Sold forward at 96.20, they bring ₹ 1,00,04,800. ₹ 99,36,000 is owed. ₹ 68,800 is left.' },
  {
    type: 'example',
    title: 'Worked example: both directions, and a range without a gain',
    md: [
      'Spot is ₹ 92 for one US dollar. For one year, interest is 8% on rupees and 4% on dollars. Fair forward rate: 92 × 1.08 ÷ 1.04 = **₹ 95.5385**.',
      '',
      '**1. The market pays ₹ 96.20: too dear.** Borrow ₹ 92,00,000, buy US $ 1,00,000 and lend them. Sell US $ 1,04,000 forward: ₹ 1,00,04,800 comes in. Owed: ₹ 99,36,000. **Left: ₹ 68,800.**',
      '**2. The market asks ₹ 94.80: too cheap.** Borrow US $ 1,00,000, sell them and lend ₹ 92,00,000. This grows to ₹ 99,36,000. Buy the US $ 1,04,000 that is owed: ₹ 98,59,200. **Left: ₹ 76,800.**',
      '**3. Now with both sides.** Spot: bid 92.0000, ask 92.1000. Loans cost 8.4% and 4.4%, deposits bring 8% and 4%.',
      '- A loan in rupees pays above a forward bid of 92.10 × 1.084 ÷ 1.04 = **95.9965**.',
      '- A loan in dollars pays below a forward ask of 92.00 × 1.08 ÷ 1.044 = **95.1724**.',
      'Between the two, nobody gains. A gap of 30 paise to the fair rate means nothing here.',
      '',
      '**4. Three years.** 92 × (1.08 ÷ 1.04) to the power of 3 = **₹ 103.0289**. Simple interest would give a wrong figure.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does a dollar with a premium of 4% not mean that the rupee will fall by 4%?**',
      'Because the bank that quotes the premium has no view. Suppose it sells US $ 1,00,000 for delivery in one year. On the same day it borrows ₹ 92 for each dollar that it needs, buys the dollars and lends them. It pays 8% and earns 4%. The gap is its cost, and the forward rate passes this on.',
      'So the premium would be the same if every dealer in the room expected the rupee to rise. Only if the premium differed from the gap in interest would dealers act, and they would act on the difference, not on a forecast.',
      'Two lessons for a firm. An exporter who sells forward at a premium has not beaten the market: rupees could have earned the higher interest instead. And an importer who pays the premium has not lost it: the rupees stay in the bank for one more year and earn 8%.',
      'Whether forward rates are at least a good guess at later spot rates is another question. It belongs to the topic on parity relationships.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Outright forward rate', 'Spot rate plus or minus the points: the full rate at which the bank deals.', '92.0000 + 0.9100 = 92.9100.', 'Taking the points themselves for a rate.'),
  card('c1', 'Forward points', 'The gap between forward and spot rate, in units of the last decimal. Also called swap points or forward margin.', '9,100 points of 0.0001 are ₹ 0.91, just like 91 points of one paisa.', 'Forgetting to ask how large one point is.'),
  card('c1', 'Forward rate for a broken date', 'Go in a straight line between the points of the two dates around it.', 'Day 75 between 60 and 90: half of the way.', 'Taking the points of the nearer date.'),
  card('c2', 'Points rise from left to right', 'The base currency is at a premium. Add them: first figure to the bid, second to the ask.', '9,100/9,600.', 'Taking them off.'),
  card('c2', 'Points fall from left to right', 'The base currency is at a discount. Take them off.', '48/42: 1.3200 becomes 1.3152.', 'Exchanging the two figures.'),
  card('c2', 'Quick check of a forward quotation', 'Its spread must be wider than the spot spread.', '15 points spot, 21 forward: fine.', 'Accepting a spread that has shrunk.'),
  card('c3', 'Fair forward rate for months', 'Spot × (1 + home rate × t) ÷ (1 + foreign rate × t), with t as a part of the year.', '92 × 1.02 ÷ 1.01 = 92.9109 for three months at 8% and 4%.', 'Using the yearly rates for a quarter.'),
  card('c3', 'Fair forward rate for several years', 'Spot × ((1 + home rate) ÷ (1 + foreign rate)) to the power of the years.', '92 × (1.08 ÷ 1.04) to the power of 3 = 103.0289.', 'Adding up simple interest.'),
  card('c3', 'Which currency is at a forward premium?', 'The one with the lower interest rate.', '8% on rupees, 4% on dollars: the dollar.', 'Expecting it for the one with more interest.'),
  card('c3', 'Days in the year for interest', 'Rupees and pounds are mostly reckoned with 365 days, dollars and euros with 360. Each currency keeps its own year.', '180 days: 180/365 and 180/360.', 'Using one year for both.'),
  card('c4', 'Forward bid above the fair rate', 'Borrow rupees, buy dollars, lend them, sell capital and interest forward.', '96.20 against 95.5385.', 'Selling the capital only.'),
  card('c4', 'What “covered” means', 'The way back into the first currency is fixed on the first day.', 'US $ 1,04,000 is sold forward at once.', 'Waiting for the spot rate of the last day.'),
  card('c5', 'Forward ask below the fair rate', 'Borrow dollars, sell them, lend rupees, buy forward the dollars that will be owed.', '94.80 against 95.5385.', 'Buying forward without the interest.'),
  card('c5', 'Sum of the forward deal in covered arbitrage', 'Capital with interest of the foreign currency.', 'US $ 1,00,000 at 4%: US $ 1,04,000.', 'Using the interest of the home currency.'),
  card('c6', 'Which rates does a dealer meet?', 'Buys at the ask, sells at the bid, borrows at the loan rate, lends at the deposit rate.', 'Loan 8.4%, deposit 8%.', 'Taking the rates of the bank.'),
  card('c6', 'Range without a gain', 'From spot bid × home deposit ÷ foreign loan to spot ask × home loan ÷ foreign deposit, each with its growth.', '95.1724 to 95.9965.', 'Looking for a gain in every small gap.'),
  card('c7', 'Forward contract with an option on the day', 'The customer must deal, but may choose the day within a period.', '“On any day of June.”', 'Taking it for an option that may lapse.'),
  card('c7', 'Rate if the bank buys within a period', 'Premium: that of the first day. Discount: that of the last day.', 'Third month at a premium: points of two months.', 'Expecting the best end of the period.'),
  card('c7', 'Rate if the bank sells within a period', 'Premium: that of the last day. Discount: that of the first day.', 'Third month at a premium: points of three months.', 'Taking the average.'),
  card('c8', 'Implied interest rate', 'Growth of one currency = growth of the other × forward ÷ spot, or the reverse.', '92.9109 ÷ 92 × 1.01 = 1.02, so 8% a year.', 'Taking the premium itself for the rate.'),
  card('c8', 'Rule of thumb for the premium', 'Premium in per cent a year is about home rate − foreign rate.', '8% − 4% = 4%, exactly 3.96% for three months.', 'Using it where an exact rate is asked for.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Spot: ₹ per €: bid 104.0000, ask 104.2000. Points for two months: 5,500/6,000. An importer buys € 10,000 for delivery in two months. What will be paid?',
    conventions: ['The quotation gives the rupees for one euro. Bid and ask are the rates of the bank. One point is 0.0001 of the quotation. There are no other charges.'],
    hints: ['Which side, and which figure of the points?'],
    working: 'Ask: 104.20 + 0.60 = 104.80. 10,000 × 104.80 = 10,48,000.',
    explanation: '₹ 10,48,000. The bank sells, so the ask and the second figure of the points count.',
    choices: [
      ['₹ 10,45,500', 'Took the bid with its points.', 'The importer buys euros, so the bank sells at its ask.', 'key'],
      ['₹ 10,47,500', 'Took the ask with the points of the bid.', 'The second figure belongs to the ask.'],
      ['₹ 10,36,000', 'Took the points off.', 'They rise from left to right, so they are added.'],
      '₹ 10,48,000',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'The dollar costs ₹ 90 spot and ₹ 91.80 in six months. Dollars bring 4% a year. Which yearly rate on rupees fits?',
    conventions: ['Interest is simple, and six months are half a year. The forward rate is taken to be fair.'],
    hints: ['What does ₹ 90 become by way of the dollar?'],
    working: 'One dollar grows to 1.02 and brings 1.02 × 91.80 = 93.636. 93.636 ÷ 90 = 1.0404. In half a year 4.04%, so 8.08% a year.',
    explanation: '8.08%. The premium of 4% a year and the 4% on dollars add up to 8%, and the small rest is interest that is changed at the higher rate.',
    choices: [
      ['8.00%', 'Added premium and dollar rate.', 'The interest of 2% on the dollar is changed at ₹ 91.80 too, and this adds 0.08%.', 'key'],
      ['4.04%', 'Left the figure for half a year.', 'A yearly rate is asked for.'],
      '8.08%',
      ['4.00%', 'Gave the premium only.', 'The interest on dollars comes on top.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Spot: ₹ per US $: bid 92.0000, ask 92.2000. Points: 3,000/3,200 for one month and 6,200/6,500 for two months. An exporter may deliver dollars on any day of the second month. Which rate does the bank offer?',
    conventions: ['The quotation gives the rupees for one US dollar. Bid and ask are the rates of the bank. One point is 0.0001 of the quotation. The bank quotes the rate that is safe for it on each day of the period.'],
    hints: ['On which day is a dollar worth least to the bank?'],
    working: 'The bank buys at a premium. A dollar is worth least on the first day of the period: 92.00 + 0.30 = 92.30.',
    explanation: '₹ 92.30. If the exporter comes on the last day, the bank keeps the premium of the second month.',
    choices: [
      ['₹ 92.62', 'Took the last day.', 'The exporter could deliver a month earlier, and the bank would have paid too much.', 'key'],
      '₹ 92.30',
      ['₹ 92.46', 'Took the average of both dates.', 'The bank must be safe on each day.'],
      ['₹ 92.52', 'Took the ask.', 'The bank buys from the exporter, at its bid.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'For one year, the fair forward rate of the dollar at average rates is ₹ 95.60. With all spreads counted, a loan in rupees pays above ₹ 96.00 and a loan in dollars below ₹ 95.20. A bank quotes ₹ per US $: bid 95.30, ask 95.50 for one year. What follows?',
    conventions: ['The quotation gives the rupees for one US dollar. Bid and ask are the rates of the bank.'],
    hints: ['Which side of the bank does each way need?'],
    working: 'A loan in rupees needs a forward bid above 96.00, but it is 95.30. A loan in dollars needs a forward ask below 95.20, but it is 95.50.',
    explanation: 'Nobody gains. The quotation lies below the fair rate, but within the range that the spreads leave open.',
    choices: [
      ['A loan in dollars gains, as the ask of 95.50 is below 95.60', 'Compared with the fair rate only.', 'After spreads, the ask must fall below 95.20.', 'key'],
      ['A loan in rupees gains, as the bid of 95.30 is above 95.20', 'Used the limit of the other way.', 'For a loan in rupees, the bid must be above 96.00.'],
      ['Both ways gain, as the quotation lies between the two limits', 'Turned the meaning of the range round.', 'Between the limits, each way loses.'],
      'Neither way gains, as 95.30 is below 96.00 and 95.50 above 95.20',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Spot is ₹ 100 for one euro. Rupees bring 8% and euros 2%, compounded once a year. The Reserve Bank raises rates, and rupees bring 9% on the next morning. The spot rate stays at ₹ 100. What happens to the fair forward rate for two years?',
    conventions: ['Round to two decimal places.'],
    hints: ['Work it out twice.'],
    working: 'Before: 100 × (1.08 ÷ 1.02) × (1.08 ÷ 1.02) = 112.11. After: 100 × (1.09 ÷ 1.02) × (1.09 ÷ 1.02) = 114.20.',
    explanation: 'It rises from ₹ 112.11 to ₹ 114.20. More interest on rupees makes the euro dearer forward, although spot has not moved.',
    choices: [
      'It rises from ₹ 112.11 to ₹ 114.20',
      ['It falls from ₹ 112.11 to ₹ 110.04', 'Expected a stronger rupee.', 'A higher rate may lift the rupee today. The forward rate of the euro moves up against spot.', 'key'],
      ['It rises from ₹ 112.00 to ₹ 114.00', 'Reckoned with simple differences.', '2 × 6% and 2 × 7% are rough figures. Interest is compounded.'],
      ['It stays at ₹ 112.11, as spot has not moved', 'Tied the forward rate to spot only.', 'It depends on both interest rates as well.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a rate for later, fixed today'),
  cardsLevel(T, 2, 'Cards: points, interest and cover'),
  questionLevel(T, 3, 'recognition', 'Which sign, which contract?', 10, 0.8, { templateIds: ['R15.add-or-take-off', 'R15.which-contract-fits', 'R15.match-terms-of-forwards', 'R15.tf-points'] }),
  questionLevel(T, 4, 'practice', 'From points to rupees', 10, 0.7, { templateIds: ['R15.rupees-of-a-forward-deal', 'R15.fair-forward-rate-for-months', 'R15.outright-quotation-from-points'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Interest and forward rates', 8, 0.7, { templateIds: ['R15.fair-forward-rate-for-years', 'R15.interest-hidden-in-a-forward-rate', 'R15.premium-that-fits-two-interest-rates', 'R15.a-day-between-two-dates', 'R15.true-of-the-fair-rate'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Borrow here, lend there', 10, 0.7, { templateIds: ['R15.borrow-here-or-there', 'R15.gain-from-a-loan-in-rupees', 'R15.gain-from-a-loan-abroad', 'R15.sum-of-the-forward-deal', 'R15.three-statements-on-covered-arbitrage'] }),
  questionLevel(T, 7, 'medium', 'If the day is open', 10, 0.7, { templateIds: ['R15.price-of-an-open-day', 'R15.three-statements-on-the-open-day', 'R15.a-day-between-two-dates'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Both sides of every rate', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 230 }),
];

const glossary = [
  { term: 'Outright forward rate', definition: 'The full rate for delivery on a later day, as against points.' },
  { term: 'Forward points', definition: 'The gap between forward rate and spot rate, in units of the last decimal. Also called swap points or forward margin.' },
  { term: 'Broken date', definition: 'A day of delivery that lies between two dates for which points are quoted.' },
  { term: 'Fair forward rate', definition: 'The rate at which lending at home and lending abroad with cover bring the same.' },
  { term: 'Covered interest arbitrage', definition: 'Borrowing in one currency, lending in another and fixing the way back on the first day, to use a forward rate that does not fit the interest rates.' },
  { term: 'Cover', definition: 'A deal of today that fixes the rate of a later exchange.' },
  { term: 'Loan rate and deposit rate', definition: 'What a bank asks from borrowers and what it pays to lenders. The first is higher.' },
  { term: 'Range without a gain', definition: 'The forward rates for which covered arbitrage loses in both directions, because of spreads.' },
  { term: 'Option forward', definition: 'A forward contract in which the customer chooses the day of delivery within an agreed period. The deal itself is binding.' },
  { term: 'Implied interest rate', definition: 'The rate in one currency that follows from spot rate, forward rate and the rate in the other currency.' },
  { term: 'Reference rate', definition: 'A published interest rate to which loans and deposits are tied, such as an overnight rate of the market.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M15',
    unitTitle: 'Foreign exchange market',
    title: 'Forward rates and covered interest arbitrage',
    summary: 'Points and outright forward rates, when to add and when to take off, the fair forward rate from two interest rates, covered interest arbitrage in both directions with bid, ask, loan and deposit rates, and forward contracts with an option on the day.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
