/**
 * V04 Inflation in capital budgeting: the topic pack. Money terms and real terms, the link of the two rates, a rise of its
 * own for each line, tax savings that stand still, working capital that grows with prices, and what a contract can do.
 */
import { toDecimals } from '@/engine/math/round';
import { pvFactors } from '@/engine/finance/investment';
import { afterTax, cashInMoney, moneyRate, risingFlows, workingCapitalFlows, worthToday } from '@/engine/investment/inflation';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'V04';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Money terms and real terms', oneLiner: 'Rupees paid on the date, or the same sum at the prices of today.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'The link between the two rates', oneLiner: '1 + money rate = (1 + real rate) × (1 + inflation). Both routes give one NPV.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'A rise of its own for each line', oneLiner: 'Take sales, wages and fuel forward one by one, and subtract only then.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'Depreciation stands still', oneLiner: 'The tax it saves is fixed in money, so inflation eats into it.', links: ['c6'] },
  { id: 'c5', title: 'Working capital that grows', oneLiner: 'Dearer stock ties up more money. Only the rise is a flow.', links: ['c6'] },
  { id: 'c6', title: 'The whole project', oneLiner: 'Flows and rate in the same terms, line by line, down to one NPV.', links: ['c2', 'c4', 'c5', 'c7'] },
  { id: 'c7', title: 'Contracts, waiting and doubt', oneLiner: 'What a fixed price costs, when to wait, and what a wrong guess does.', links: ['c6'] },
];

// ---------------------------------------------------------------- the worked example, in ₹ lakh

const REAL = 8;
const INFLATION = 5;
export const MONEY = moneyRate(REAL, INFLATION);
const two = (x: number) => Math.round(x * 100 + 1e-7) / 100;
const f = pvFactors(MONEY, 3, 3);
const fr = pvFactors(REAL, 3, 3);
const sales = risingFlows(90, 4, 3).map(two);
const costs = risingFlows(55, 8, 3).map(two);
const cash = cashInMoney([{ today: 90, rise: 4 }, { today: -55, rise: 8 }], 3).map(two);
const flows = afterTax(cash, [20, 20, 20], 30).map(two);
const needs = [10, 10.5, 11.03];
const stock = workingCapitalFlows(needs).map(two);
const pvFlows = two(worthToday(flows, f));
const pvStock = two((stock[0] as number) + worthToday(stock.slice(1), f));
const shortCut = two(worthToday([30.5, 30.5, 30.5], fr) - 60);
export const EXAMPLE = { f, fr, sales, costs, cash, flows, stock, pvFlows, pvStock, npv: two(pvFlows - 60 + pvStock), shortCut };
const E = EXAMPLE;
const d2 = (x: number) => `${x < 0 ? '−' : ''}${toDecimals(Math.abs(x), 2)}`;
const d3 = (x: number | undefined) => toDecimals(x ?? 0, 3);

const routes =
  '<svg viewBox="0 0 340 176" role="img" xmlns="http://www.w3.org/2000/svg"><defs><marker id="v04tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs><g fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="8" width="126" height="48" rx="6"/><rect x="4" y="120" width="126" height="48" rx="6"/><rect x="238" y="8" width="98" height="48" rx="6"/><path d="M130 32H235" marker-end="url(#v04tip)"/><path d="M40 56V117" marker-end="url(#v04tip)"/><path d="M130 144H287V59" marker-end="url(#v04tip)"/></g><g fill="currentColor" font-size="12"><text x="67" y="29" text-anchor="middle">Money of year 3</text><text x="67" y="46" text-anchor="middle" font-weight="700">₹ 1,000</text><text x="67" y="141" text-anchor="middle">Today’s prices</text><text x="67" y="158" text-anchor="middle" font-weight="700">₹ 863.84</text><text x="287" y="29" text-anchor="middle">Value today</text><text x="287" y="46" text-anchor="middle" font-weight="700">₹ 685.74</text><text x="183" y="22" text-anchor="middle">÷ 1.134³</text><text x="52" y="92">÷ 1.05³</text><text x="206" y="134" text-anchor="middle">÷ 1.08³</text></g></svg>';

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A plan shows ₹ 20 lakh a year for five years at today’s prices. The bank lends to the firm at 13.4%, and prices rise by 5% a year. The clerk discounts the ₹ 20 lakh at 13.4%. What does this do to the plan?',
    hints: ['Is inflation in the flows? Is it in the rate?'],
    working: 'The rate of 13.4% takes inflation off. The flows never had it in them. The fitting rate is 1.134 ÷ 1.05 − 1 = 8%.',
    explanation: 'It makes the plan look too poor. Flows at today’s prices need the real rate of 8%.',
    choices: [
      ['It makes the plan look too good', 'Missed the direction.', 'A rate that is too high makes later flows look too small.', 'key'],
      'It makes the plan look too poor',
      ['Nothing: a plan is always tested at the bank’s rate', 'Took one rate for all kinds of flows.', 'The bank’s rate is in money terms.'],
      ['Nothing: the rise in prices is the same for all firms', 'Looked at other firms.', 'What matters is whether flow and rate are in the same terms.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the example, sales and costs grow in rupees each year. Which of these lines must **not** be raised with prices?',
    hints: ['Which line comes from a price that has been paid already?'],
    working: `The outlay of 60 is written off by 20 a year. This saves 30% of 20 = ₹ 6 lakh of tax each year, in rupees that buy less and less.`,
    explanation: 'Depreciation. It is a share of the price paid at the start.',
    choices: [
      ['The working capital, as the quantity sold is the same', 'Looked at goods, not at money.', 'The same stock costs more each year.', 'key'],
      ['The wages, as they are agreed for a year at a time', 'Mixed up a year and a project.', 'Pay is agreed anew, at higher rates.'],
      'The depreciation, as it is a share of the first price',
      ['The tax, as its rate of 30% does not change', 'Mixed up rate and amount.', 'The rate stays, but the tax grows with profit.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A rupee of year 3 is not a rupee of today**',
      'A tea stall that sells 1,000 cups a day will sell 1,000 cups in five years. But a cup will cost more by then, and so will milk and wages. A plan for a project has to say which prices it uses.',
      '- **Money terms** (also **nominal terms**): the rupees that will really change hands on the date.',
      '- **Real terms**: the same sum at the prices of today. Divide the money by the **price level** of its year.',
      '',
      'Rates come in the same two kinds. From “Time value of money, and growth rates” you know the real rate as a gain in buying power. For a project you need the link in both directions:',
      '**1 + money rate = (1 + real rate) × (1 + inflation)**',
      `With ${REAL}% and ${INFLATION}%: 1.08 × 1.05 − 1 = **${MONEY}%**, not 13%.`,
      '',
      '**The one rule:** money flows with the money rate, real flows with the real rate. Done properly, both routes end at the same value today. A cost of capital taken from market prices, or a bank’s rate, is a money rate.',
    ].join('\n'),
  },
  { type: 'diagram', svg: routes, alt: 'Two routes from ₹ 1,000 of year 3 to its value today. Straight across: divide by 1.134 cubed. Or down and round: divide by 1.05 cubed to get ₹ 863.84 at today’s prices, then by 1.08 cubed. Both give ₹ 685.74.' },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: a freezer line, in ₹ lakh',
    md: [
      `Himrekha Ices Ltd can buy a freezer line for 60. It lasts 3 years, is written off in equal parts, and is worth nothing at the end. At today’s prices it sells for 90 a year and costs 55 in cash. Sales prices rise by 4% a year, costs by 8%. Stocks and debts of customers tie up 10 now, and this grows by 5% a year. Tax is 30%. Owners want ${REAL}% in real terms, and general inflation is ${INFLATION}%.`,
      '',
      `**1. Rate.** The lines rise at different speeds, so work in money terms: ${MONEY}%.`,
      '**2. Yearly cash after tax.** Raise each line at its own rate. Depreciation stays at 20 a year. Year 1: 34.20 − 30% of (34.20 − 20) = 29.94.',
      `**3. Value today of the yearly cash:** ${E.flows.map((x, i) => `${d2(x)} × ${d3(E.f[i])}`).join(' + ')} = **${d2(E.pvFlows)}**.`,
      `**4. Working capital.** Pay in 10 now, 0.50 after a year and 0.53 after two. All 11.03 come back at the end: −10 − 0.50 × ${d3(E.f[0])} − 0.53 × ${d3(E.f[1])} + 11.03 × ${d3(E.f[2])} = **${d2(E.pvStock)}**.`,
      `**5. NPV** = ${d2(E.pvFlows)} − 60 − ${d2(-E.pvStock)} = **${d2(E.npv)}**, that is ₹ ${toDecimals(E.npv, 2)} lakh. The line is worth buying, but not by much.`,
      '',
      `**What a short cut would have said.** Take the first cash of 35 at today’s prices for all years, with 30.50 after tax, at the real rate of ${REAL}%, and forget working capital: ${d2(E.shortCut)}. That is more than three times the right figure. Costs run ahead of sales, the tax saving loses worth, and stock eats cash.`,
    ].join('\n'),
    table: {
      caption: 'Himrekha Ices: yearly cash in money terms (₹ lakh)',
      head: ['Line', 'Year 1', 'Year 2', 'Year 3'],
      rows: [
        ['Sales, +4% a year', ...E.sales.map(d2)],
        ['Costs, +8% a year', ...E.costs.map(d2)],
        ['Cash before tax', ...E.cash.map(d2)],
        ['Depreciation', '20.00', '20.00', '20.00'],
        ['Cash after 30% tax', ...E.flows.map(d2)],
        [`Factor at ${MONEY}%`, ...E.f.map((x) => d3(x))],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'How to work any project with inflation',
    steps: [
      { title: 'Mark the terms of each figure', md: 'Today’s prices, money of year 1, or fixed by contract? An amount at today’s prices has its first rise in year 1. An amount given for year 1 has it in year 2.' },
      { title: 'Choose the route', md: 'If all lines rise with general prices, today’s amounts and the **real rate** are the quick way. If the rises differ, or if there are tax savings, a fixed rent or a loan, work in **money terms**.' },
      { title: 'Raise each line at its own rate', md: 'This is **specific inflation**. **General inflation** serves only to move between money terms and real terms.' },
      { title: 'Leave fixed sums alone', md: 'Depreciation for tax, a rent or price fixed by contract, interest and repayments do not rise.' },
      { title: 'Work out what working capital adds', md: 'Find the need of each year. The rise is an outflow at the **start** of the year that needs it. The last level comes back.' },
      { title: 'Discount once', md: 'The NPV is in money of today. Do not divide it by a price level again.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'What inflation does to a project',
      head: ['Part of the project', 'Effect on NPV if the real rate stays the same'],
      rows: [
        ['Sales and costs that rise with general prices', 'None: higher flows and a higher rate cancel out'],
        ['A cost that rises faster than general prices', 'Lower'],
        ['Tax saved by depreciation', 'Lower, as the saving is fixed in rupees'],
        ['Working capital', 'Lower, as more and more money is tied up'],
        ['A selling price fixed by contract', 'Lower'],
        ['A rent or a wage fixed by contract', 'Higher, as the firm pays with cheaper rupees'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Contracts and doubt**',
      'A price that is fixed for years puts all the risk of dearer inputs on the seller. Before signing, find the price at which NPV is nil: value today of the outlay and of the rising costs, divided by the sum of the factors. A **price clause** that follows an index shares the risk.',
      '',
      'Inflation is a forecast. If it changes from year to year, multiply the growth factors: 1.04 × 1.06 × 1.09, not 1.09³. And ask at which rise of the main cost the NPV would be nil. If that lies inside what has been seen before, say so.',
      '',
      'When machines with **unequal lives** are compared while prices rise, find the equal yearly cost at the **real rate**. At the money rate you would get a sum that stays level in rupees, although each new machine is dearer than the last.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does inflation hurt a sound project at all, if the rate makes up for it?**',
      'Think of ₹ 100 of sales and ₹ 60 of cash costs. If both double, the ₹ 40 become ₹ 80, and these buy what ₹ 40 bought before. Nothing is lost.',
      'Now add tax. The machine was bought at old prices, so depreciation stays at, say, ₹ 20. Taxable profit was ₹ 20 and is now ₹ 60: three times as much, while prices have only doubled. The State takes a larger share of the real cash. The same happens with stock: the shelves hold no more goods, but twice the money lies in them.',
      'So inflation works on a project through the sums that **cannot** move with prices.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Money terms (nominal terms)', 'Rupees that will really be paid on the date.', 'A rent fixed at ₹ 6 lakh a year.', 'Taking today’s price list for the money of year 5.'),
  card('c1', 'Real terms', 'A later sum at the prices of today: money ÷ price level of its year.', '₹ 1,000 of year 3 at 5%: ÷ 1.1576 = ₹ 863.84.', 'Multiplying by the price level.'),
  card('c1', 'The rule of matching', 'Money flows with the money rate, real flows with the real rate.', 'Today’s prices with 8%, money of each year with 13.4%.', 'Flows at today’s prices with a bank’s rate.'),
  card('c2', 'Money rate from the real rate', '(1 + real rate) × (1 + inflation) − 1.', '1.08 × 1.05 − 1 = 13.4%.', 'Adding: 13%.'),
  card('c2', 'Inflation that lies between two rates', '(1 + money rate) ÷ (1 + real rate) − 1.', '1.134 ÷ 1.08 − 1 = 5%.', 'Taking the plain difference of 5.4 points.'),
  card('c2', 'Real flows discounted at the money rate', 'NPV comes out too low. Inflation is taken off, but was never put in.', '₹ 20 lakh a year at today’s prices, at 13.4% instead of 8%.', 'Calling this “the careful way”.'),
  card('c2', 'Money flows discounted at the real rate', 'NPV comes out too high.', 'Sales raised by 5% a year, but discounted at 8%.', 'Believing that only the flows matter.'),
  card('c3', 'Specific and general inflation', 'Specific: the rise of one price. General: the rise of prices on average.', 'Wages +8%, all goods +5%.', 'Raising wages by general inflation although their own rate is known.'),
  card('c3', 'When may today’s amounts and the real rate be used?', 'When the line rises with general prices.', 'Sales at +5% while inflation is 5%.', 'Using the short cut for a line at +8%.'),
  card('c3', 'Margin with unequal rises', 'Take sales and costs forward one by one, and subtract then.', '90 at +4% less 55 at +8%: 34.20, 33.19, 31.95.', 'Raising the margin of 35 at one rate.'),
  card('c4', 'Depreciation when prices rise', 'It stays the same. Tax rules start from the price that was paid.', '60 over 3 years: 20 a year, every year.', 'Raising it with prices.'),
  card('c4', 'Which rate for the tax saved by depreciation?', 'The money rate, as the saving is a fixed number of rupees.', '₹ 6 lakh a year at 13.4%.', 'Using the real rate.'),
  card('c4', 'Why does inflation make tax heavier?', 'Profit rises with prices, but the depreciation taken off does not.', 'Prices double: taxable profit goes from 20 to 60.', 'Saying that the tax rate has gone up.'),
  card('c5', 'Working capital when prices rise', 'The need grows with prices. Only the rise is an outflow. The last level comes back.', '−10, −0.50, −0.53, then +11.03.', 'Getting back only the first 10.'),
  card('c5', 'When is the rise of working capital paid?', 'At the start of the year that needs it, which is the end of the year before.', 'For year 2: at the end of year 1.', 'Paying it at the end of year 2.'),
  card('c6', 'Whole project with inflation', 'Raise each line, take depreciation as it is, tax the rest, add working capital, discount at the money rate.', `Freezer line: NPV ${d2(E.npv)} lakh.`, 'Dividing the NPV by a price level at the end.'),
  card('c7', 'Lowest fixed price for a contract', 'Value today of outlay and rising costs ÷ sum of the factors, for each unit a year.', 'Cost of ₹ 100 rising by 8% needs more than ₹ 108.', 'Adding a margin to today’s cost.'),
  card('c7', 'Inflation that changes each year', 'Multiply the growth factors of all years.', '1.04 × 1.06 × 1.09 = 1.2016.', 'Using the last rate for all years.'),
  card('c7', 'Unequal lives while prices rise', 'Equal yearly costs are compared at the real rate, in today’s prices.', 'Pump of 3 years against pump of 7 years.', 'Spreading the cost at the money rate.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A theatre sells 40,000 tickets a year at ₹ 250. The number will stay the same, and the price will rise by 6% a year from year 1 on. General inflation is 6%. What are the sales of year 2 in real terms?',
    hints: ['At whose prices are real terms stated?'],
    working: 'In money: 1,00,00,000 × 1.06² = ₹ 1,12,36,000. In real terms: 1,12,36,000 ÷ 1.06² = ₹ 1,00,00,000.',
    explanation: '₹ 1,00,00,000. The ticket becomes dearer just as fast as all other goods, so nothing changes in real terms.',
    choices: [
      ['₹ 1,12,36,000', 'Gave the sales in money terms.', 'Real terms leave the rise in prices out.', 'key'],
      ['₹ 88,99,964', 'Took inflation off a sum that does not hold it.', 'The sales at today’s prices are real already.'],
      '₹ 1,00,00,000',
      ['₹ 1,06,00,000', 'Stopped half-way.', 'Two rises in price and two years of inflation cancel out.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'At today’s prices a mill earns ₹ 100 from a bag and pays ₹ 80 in cash for it. Its price rises by 5% a year and its cost by 7%. After how many years does the mill lose cash on a bag for the first time?',
    conventions: ['Both rises begin in year 1.'],
    hints: ['Price ÷ cost is 1.25 today. By how much does this ratio fall each year?'],
    working: 'Loss begins when 100 × 1.05ⁿ < 80 × 1.07ⁿ, that is (1.07 ÷ 1.05)ⁿ > 1.25. 1.01905¹¹ = 1.231 and 1.01905¹² = 1.254.',
    explanation: 'In year 12. In year 11 the bag still brings ₹ 171.03 against a cost of ₹ 168.39. In year 12 it brings ₹ 179.59 and costs ₹ 180.18.',
    choices: [
      ['In year 10', 'Divided the margin of 20 by a gap of 2 points a year.', 'The rates work on different bases, and on figures that have grown already.', 'key'],
      ['Never, as both rise', 'Looked at the direction only.', 'Costs start lower, but grow faster.'],
      ['In year 4', 'Worked with a cost that rises by ₹ 7 and a price that rises by nothing.', 'The price rises too.'],
      'In year 12',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Two write-off plans are allowed for a machine of ₹ 30 lakh: equal parts over 3 years, or ₹ 15 lakh, ₹ 10 lakh and ₹ 5 lakh. The tax rate is 30%. The factors at the money rate are 0.88, 0.78 and 0.69. By how much is the quick plan worth more?',
    hints: ['Look only at the differences from year to year.'],
    working: 'Difference of depreciation: +5, 0, −5 lakh. Tax: +1.5, 0, −1.5 lakh. 1.5 × 0.88 − 1.5 × 0.69 = 0.285 lakh.',
    explanation: '₹ 28,500. Both plans save ₹ 9 lakh of tax in all. The quick one saves it earlier, in rupees that buy more.',
    choices: [
      '₹ 28,500',
      ['₹ 95,000', 'Left out the tax rate.', 'Depreciation is no receipt. Only 30% of it is saved.', 'key'],
      ['Nil, as both plans write off ₹ 30 lakh', 'Added up money of different years.', 'Early savings are worth more.'],
      ['₹ 1,32,000', 'Counted the gain of year 1 only.', 'In year 3 the quick plan saves ₹ 1.5 lakh less.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A project needs ₹ 50 lakh of working capital at all times at today’s prices, for two years. The need grows with inflation of 8%, paid in at the start of each year. The money rate is 18.8% (factors 0.842 and 0.709). What does working capital cost the project today?',
    hints: ['Now −50. At the end of year 1 the need is 54.'],
    working: '−50 − 4 × 0.842 + 54 × 0.709 = −50 − 3.368 + 38.286 = −15.082 lakh.',
    explanation: '₹ 15,08,200. The ₹ 54 lakh comes back at the end of year 2, but two years without a return are costly at 18.8%.',
    choices: [
      ['₹ 14,55,000', 'Kept the need at ₹ 50 lakh.', '50 − 50 × 0.709. The need grows to ₹ 54 lakh in year 2.', 'key'],
      ['Nil, as all of it comes back', 'Added up sums of different dates.', 'The money earns nothing while it is tied up.'],
      '₹ 15,08,200',
      ['₹ 17,91,800', 'Took back only the first ₹ 50 lakh.', 'The addition of ₹ 4 lakh is set free as well.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A firm’s plan has ₹ 40 lakh of sales a year, all prices rise by 6%, and it is worked at a money rate of 16.6%. New forecasts put inflation at 4%. The owners want the same real return as before. At which rate should the plan now be worked, once its flows have been changed to a rise of 4%?',
    hints: ['Which real return lies behind 16.6%?'],
    working: '1.166 ÷ 1.06 = 1.10. 1.10 × 1.04 = 1.144.',
    explanation: '14.4%. The real return is 10%. If only the flows were changed, the plan would look worse than it is.',
    choices: [
      ['16.6%, as the owners want the same return', 'Mixed up the real and the money return.', 'The same real return needs a lower money rate when prices rise more slowly.', 'key'],
      '14.4%, as the real return behind it is 10%',
      ['14.6%, as inflation has fallen by two points', 'Subtracted the points.', 'The real gain is also made up for by less. The exact rate is 1.10 × 1.04 − 1.'],
      ['10%, as this is the real return', 'Used the real rate for money flows.', 'The flows still rise by 4% a year.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a project while prices rise'),
  cardsLevel(T, 2, 'Cards: terms, rates and sums that stand still'),
  questionLevel(T, 3, 'recognition', 'Money terms or real terms?', 10, 0.8, { templateIds: ['V04.money-terms-or-real-terms', 'V04.match-inflation-terms', 'V04.true-of-money-and-real'] }),
  questionLevel(T, 4, 'practice', 'Rates and single flows', 10, 0.7, { templateIds: ['V04.money-rate-for-a-wanted-gain', 'V04.inflation-between-two-rates', 'V04.receipts-of-a-later-year'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'A rise for each line', 8, 0.7, { templateIds: ['V04.cash-of-a-year-with-a-rise-for-each-line', 'V04.value-today-of-a-cost-that-rises', 'V04.npv-of-flows-at-todays-prices', 'V04.three-statements-on-rises-that-differ'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What stands still, and what grows', 10, 0.7, { templateIds: ['V04.tax-saved-by-depreciation-that-stays-put', 'V04.working-capital-added-in-a-year', 'V04.buying-power-when-inflation-changes', 'V04.tf-tax-and-working-capital'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'What went wrong in the sheet?', 10, 0.7, { templateIds: ['V04.what-went-wrong-in-the-sheet', 'V04.npv-of-flows-at-todays-prices', 'V04.value-today-of-a-cost-that-rises', 'V04.working-capital-added-in-a-year'] }),
  questionLevel(T, 8, 'complex', 'Whole projects, contracts and waiting', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Money terms', definition: 'Stated in the rupees that will be paid on the date itself, with all rises in price. Also called nominal terms.' },
  { term: 'Real terms', definition: 'Stated at the prices of today, so that only changes in buying power are left.' },
  { term: 'Money rate', definition: 'A yearly return in rupees. It covers the wanted gain and the rise in prices. Also called nominal discount rate.' },
  { term: 'Real rate', definition: 'The yearly growth of buying power: (1 + money rate) ÷ (1 + inflation) − 1. Also called real discount rate.' },
  { term: 'General inflation', definition: 'The rise of prices on average, as measured by an index over many goods.' },
  { term: 'Specific inflation', definition: 'The rise in the price of one line of a plan, such as wages or gas.' },
  { term: 'Price level', definition: 'What the goods that cost ₹ 1 today will cost on a later date.' },
  { term: 'Tax shield of depreciation', definition: 'The tax that is not paid because depreciation lowers taxable profit. It is fixed in rupees.' },
  { term: 'Working capital need', definition: 'Money tied up in stock and in what customers owe, less what is owed to suppliers.' },
  { term: 'Price clause', definition: 'A term of a contract that lets the price move with an index or with the cost of an input. Also called escalation clause.' },
  { term: 'Demand-pull and cost-push inflation', definition: 'Rising prices because buyers want more than is made, or because inputs have become dearer.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M1',
    unitTitle: 'Investment decisions, project planning and control',
    title: 'Inflation in capital budgeting',
    summary: 'Projects while prices rise: flows and rates in money terms and in real terms and the link between them, a rate of its own for each line, tax savings that stand still, working capital that grows with prices, fixed-price contracts, and the mixtures of terms that turn an NPV wrong.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
