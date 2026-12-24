/**
 * V01 Project cash flows: the topic pack. The whole firm with and without the project, working capital that follows
 * sales, losses and the date of the tax, accelerated depreciation (MACRS), replacement by differences, loans and grants.
 */
import { pvFactors } from '@/engine/finance/investment';
import { MACRS, cashOfSale, leftForTax, macrsCharges, workingCapitalFlows, worthToday, yearlyTax } from '@/engine/investment/projectFlows';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { flowPicture } from './V01.drawing';

const T = 'V01';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Cash that changes, and cash that does not', oneLiner: 'Compare the whole firm with the project and without it. Only the difference counts.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Chances given up and sales lost', oneLiner: 'Rent, land and buyers that the project takes away are costs, after tax.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Working capital that follows sales', oneLiner: 'Cash goes in before the sales of a year. Only changes are flows, and what is left comes back.', links: ['c4'] },
  { id: 'c4', title: 'Losses, and the date of the tax', oneLiner: 'A loss saves tax at once or has to wait. Tax counts on the day it is paid.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Accelerated depreciation: MACRS', oneLiner: 'Fixed percentages of the full cost save the same tax, but sooner.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Replacement, by differences', oneLiner: 'New machine less old one, today, in each year and on the last day.', links: ['c2', 'c5'] },
  { id: 'c7', title: 'Loans, grants and a sheet put right', oneLiner: 'The discount rate pays the lenders. A grant counts when it comes, with its tax effect.', links: ['c1', 'c4'] },
];

// ---------------------------------------------------------------- the worked example, in thousands of rupees

export const RATE = 10;
export const FACTORS = pvFactors(RATE, 3, 3);
const TAX = 25;
const SALES = [2000, 3000, 2400];
const COST = 1200;
const FIXED = 150;
const LOST = 100;
const RENT = 50;
export const STOCK = workingCapitalFlows(SALES, 20);
export const CASH = SALES.map((s) => s * 0.4 - FIXED - LOST - RENT);
export const TAXES = yearlyTax(CASH.map((c) => c - COST / 3), TAX, 'at once');
export const SALE = cashOfSale(100, 0, TAX);
export const FLOWS = STOCK.map((w, i) => (i === 0 ? w - COST : w + (CASH[i - 1] as number) - (TAXES[i - 1] as number) + (i === 3 ? SALE : 0)));
export const NPV = Math.round(worthToday(FLOWS, FACTORS) * 1000);
export const STOCK_COST = Math.round(-worthToday(STOCK, FACTORS) * 1000);

const r = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const c = (x: number) => (x === 0 ? '—' : x < 0 ? `(${(-x).toLocaleString('en-IN')})` : x.toLocaleString('en-IN'));
const f = (n: number) => toDecimals(FACTORS[n - 1] ?? 0, 3);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The sales head of Rimjhim Umbrellas says: “The working capital comes back in full. You can leave the line out.” What would happen to the net present value?',
    hints: ['Put the four figures of the line on their factors: 1.000, 0.909, 0.826 and 0.751.'],
    working: `In thousands: −400 − 200 × 0.909 + 120 × 0.826 + 480 × 0.751 = −${STOCK_COST / 1000}.`,
    explanation: `The line adds up to nil, but not in money of today. Leaving it out would raise the figure by ${r(STOCK_COST)}, nearly half of the net present value.`,
    choices: [
      ['Nothing: the four figures of the line add up to nil', 'Added sums of different dates.', 'The cash goes in early and comes back late.', 'key'],
      `It would be too high by ${r(STOCK_COST)}`,
      [`It would be too low by ${r(STOCK_COST)}`, 'Took the direction the wrong way round.', 'The line is a cost in money of today, so leaving it out makes the project look better.'],
      ['It would be too high by ₹ 6,00,000', 'Counted what goes in and forgot what comes back.', '₹ 6,00,000 is put in, and ₹ 6,00,000 comes back later.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'An old machine can be sold today for ₹ 2,00,000 or in four years for ₹ 50,000. A new one could be sold in four years for ₹ 3,00,000. Leave tax aside. Which figures belong to the replacement?',
    hints: ['What does the firm have on both days, with the new machine and with the old one?'],
    working: 'Today: + 2,00,000. Year 4: 3,00,000 − 50,000 = + 2,50,000.',
    explanation: 'The sale of today lowers the outlay. Whoever sells the old machine today cannot sell it once more in four years, so the ₹ 50,000 is given up.',
    choices: [
      ['₹ 2,00,000 today and ₹ 3,00,000 in year 4', 'Left out the later sale of the old machine.', 'Without the replacement, the firm would have ₹ 50,000 in year 4.', 'key'],
      ['Nothing today and ₹ 2,50,000 in year 4', 'Left out today’s sale.', 'The old machine is sold only because it is replaced.'],
      '₹ 2,00,000 today and ₹ 2,50,000 in year 4',
      ['₹ 1,50,000 today and ₹ 3,00,000 in year 4', 'Took the later price off today’s price.', 'The two sales are four years apart, so they take different factors.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two films of the same firm**',
      'Imagine two films. In the first, the firm carries the project out. In the second, it does not. Stop both films on the same day and count the cash. The **difference** is the flow of the project on that day. Nothing else belongs in the sheet.',
      '',
      'This one test settles the hard cases:',
      '- **Sunk cost** and sums owed under a signed contract are the same in both films: leave them out.',
      '- **Shared overheads** stay the same: leave them out. A clerk hired for the project is new: count the pay.',
      '- **Opportunity cost:** a hall that would be let, land that would be sold. The cash is only in the second film, so it is a cost of the project, after tax.',
      '- **Cannibalisation:** buyers who leave your old product for the new one cost you their contribution. Buyers whom a rival would take anyway are lost in both films.',
      '',
      'You know the basic flows from the topic “Capital budgeting: the process and the cash flows”. Here they begin to move.',
    ].join('\n'),
  },
  { type: 'diagram', svg: flowPicture(), alt: 'Three boxes on a time line. Today: asset in place, first stock, old asset sold, use given up. Each year: sales less costs, tax when paid, more or less stock, old sales lost. Last day: asset sold and taxed, stock turned to cash, the old asset’s sale lost, tax still to come.' },
  {
    type: 'example',
    title: 'Worked example: folding umbrellas',
    md: [
      'Rimjhim Umbrellas can buy a machine for ₹ 12,00,000. It is written off for tax by equal amounts over 3 years and then sold for ₹ 1,00,000. Sales are planned at ₹ 20, 30 and 24 lakh, with a contribution of 40%. New fixed costs are ₹ 1,50,000 a year. The firm loses a contribution of ₹ 1,00,000 a year on its long umbrellas, and a rent of ₹ 50,000 for the hall. Before each year, 20% of its sales must be in stock and debtors. Tax is 25%, and money costs 10%.',
      '',
      '**Cash before tax, year 1:** 40% of 20,00,000 − 1,50,000 − 1,00,000 − 50,000 = ₹ 5,00,000.',
      '**Tax, year 1:** 25% of (5,00,000 − 4,00,000) = ₹ 25,000.',
      '**Working capital:** ₹ 4,00,000 today. At the end of year 1 it rises by 20% of the extra ₹ 10 lakh. At the end of year 2 sales fall, and ₹ 1,20,000 comes back. The rest follows on the last day.',
      '**Sale:** the machine is fully written off, so the whole price is a gain: 1,00,000 less 25%.',
      '',
      `**Net present value:** ${c(FLOWS[1] as number)} × ${f(1)} + ${c(FLOWS[2] as number)} × ${f(2)} + ${c(FLOWS[3] as number)} × ${f(3)} − ${c(-(FLOWS[0] as number))}, in thousands, which is **${r(NPV)}**.`,
    ].join('\n'),
    table: {
      caption: 'Flows in thousands of rupees (minus figures in brackets)',
      head: ['Line', 'Today', 'Year 1', 'Year 2', 'Year 3'],
      rows: [
        ['Machine', c(-COST), '—', '—', c(SALE)],
        ['Working capital', ...STOCK.map(c)],
        ['Cash before tax', '—', ...CASH.map(c)],
        ['Tax', '—', ...TAXES.map((x) => c(-x))],
        ['**Flow**', ...FLOWS.map((x) => `**${c(x)}**`)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why does the date of the tax matter so much?**',
      'Tax is a payment like any other, so it is discounted from the day it is paid. If tax is paid a year after the profit, the last tax falls **after** the project has ended.',
      '',
      'A tax loss is a claim that has to be used. A firm with other profits sets it off at once. A new firm **carries it forward**, and the same saving comes years later. So one project can pay for a large firm and not for a new one. Always look in the question for the words on losses and on the day of payment.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Replacement: new less old',
    steps: [
      { title: 'Today', md: 'Price of the new machine and extra working capital, less what the old machine brings after tax. If the old machine is part of a block of assets that goes on, its sale gives no gain or loss today.' },
      { title: 'Each year', md: 'Extra contribution and savings in cost, after tax. Add the tax saved by the **extra** depreciation: the new charge less the old one that stops.' },
      { title: 'Costs that fall away', md: 'An overhaul that only the old machine would need is saved, in the year in which it would come.' },
      { title: 'Last day', md: 'Sale of the new machine after tax and return of working capital, less the later sale of the old machine, which is now given up.' },
      { title: 'Turn the question round', md: 'If savings are uncertain, work out the **least saving** that pays: (net outlay ÷ annuity factor − extra tax shield) ÷ (1 − tax rate). Then ask whether the works can reach it.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'MACRS: percentages of the full cost, with half a year in the first year',
      head: ['Tax year', '3-year class', '5-year class'],
      rows: MACRS[5].map((p, i) => [`Year ${i + 1}`, MACRS[3][i] === undefined ? '—' : `${toDecimals(MACRS[3][i] as number, 2)}%`, `${toDecimals(p, 2)}%`]),
    },
  },
  {
    type: 'text',
    md: [
      '**Reading the MACRS table**',
      'The Modified Accelerated Cost Recovery System belongs to the tax law of the United States. Each asset falls in a class. The percentages are taken of the **full cost** each year, and the value at the end is ignored. An asset counts as bought in the middle of its first year (**half-year convention**), so the 5-year class runs into a sixth year. In the year of a sale, again only half of the percentage is allowed. A question gives the percentages. American law can also allow far more in the first year (**bonus depreciation**), at present often the whole cost. Then the table plays no part, so follow the question.',
      '',
      'India does it in another way: a rate on the falling value of a whole block of assets. In both systems depreciation is no payment. It only saves tax. A faster method saves the same total, but sooner.',
      '',
      '**Loans and grants**',
      'Leave interest, repayments and dividends out of the flows. The discount rate pays lenders and owners. If you are asked for the **owners’** view, take off interest after tax and repayments, and compare with the money that the owners put in, at their own rate. The return on it is the equity IRR, and that on the whole outlay the project IRR. A grant counts when it is received. Where it lowers the cost for tax, it also takes tax savings away.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Test for a flow of a project', 'Would the firm’s cash on that day differ without the project?', 'Pay of a clerk hired for it: yes. Share of rent: no.', 'Taking all that the accounts charge to it.'),
  card('c1', 'Committed cost', 'A sum owed in any case. Treat it like a sunk cost, though it is not yet paid.', 'A signed contract for training.', 'Counting it because the bill is still to come.'),
  card('c1', 'Idle workers in a project', 'Their pay counts only from the day on which they would have left.', 'Paid anyway for 2 years: count from year 3.', 'Charging them from the first day.'),
  card('c2', 'Land the firm owns', 'Charge what a sale would bring after tax, less the later sale after tax in money of today.', '20 lakh now, 25 lakh × 0.5 later: 7.5 lakh.', 'Charging the price once paid.'),
  card('c2', 'Cannibalisation', 'Sales the new product takes from the firm’s own old one. Charge the contribution after tax.', 'Liquid soap for bar soap.', 'Charging sales that a rival would take anyway.'),
  card('c3', 'Working capital as a % of sales', 'Flow at the end of a year = % × (sales of this year − sales of the next).', '20% × (20 − 30) lakh = ₹ 2 lakh goes in.', 'Putting in the full need every year.'),
  card('c3', 'Working capital that comes back in full', 'Still a cost in money of today, because it comes late.', '₹ 50 lakh for 6 years at 14% costs about ₹ 27 lakh.', 'Leaving it out since it adds up to nil.'),
  card('c4', 'Loss with other profits', 'Saves tax in the same year: loss × tax rate comes in.', '10 lakh × 30% = 3 lakh in year 1.', 'Writing nil tax for the year.'),
  card('c4', 'Loss carried forward', 'No tax until later profits have used it up.', '−10, +6, +9 lakh: tax on 5 lakh in year 3.', 'Taking the whole loss off once more in year 3.'),
  card('c4', 'Tax paid a year later', 'Move every tax payment one year. The last one comes after the project.', 'Profits in years 1 to 3, tax in years 2 to 4.', 'Stopping the sheet in the last year of the project.'),
  card('c5', 'MACRS', 'Accelerated tax depreciation of the United States: fixed percentages of full cost by class.', '5-year class: 20, 32, 19.2, 11.52, 11.52, 5.76%.', 'Applying them to the value that is left.'),
  card('c5', 'MACRS and the end value', 'Ignored. The whole cost is written off, and a later sale price is a gain above the value left.', 'Cost 10 lakh: write off 10 lakh, not 9.', 'Taking the end value off first.'),
  card('c5', 'Sale during the MACRS years', 'Half of that year’s percentage, then gain = price less value left.', 'Year 3 of 5-year class: 20 + 32 + 9.6 = 61.6% gone, 38.4% left.', 'Taking the full percentage.'),
  card('c5', 'Worth of faster depreciation', 'Cost × tax rate × sum of (difference in % × factor). The total tax is the same.', 'Cash of year 1 and 2 instead of 3 and 4.', 'Saying that it saves more tax.'),
  card('c6', 'Extra depreciation', 'New charge less the old charge that stops.', '2,00,000 − 50,000 = 1,50,000.', 'Taking the whole new charge.'),
  card('c6', 'Later sale of the old machine', 'Given up if it is sold today. Take it off on the last day, after tax.', 'New one 3 lakh, old one 0.5 lakh: 2.5 lakh.', 'Forgetting it.'),
  card('c6', 'Least saving that pays', '(Net outlay ÷ annuity factor − extra depreciation × t) ÷ (1 − t).', '(3,00,000 − 60,000) ÷ 0.7 = ₹ 3,42,857.', 'Leaving it after tax.'),
  card('c7', 'Interest in the flows', 'Left out: the discount rate already pays the lenders.', 'Flow before any loan, judged at the cost of capital.', 'Charging for the loan twice.'),
  card('c7', 'Project IRR and equity IRR', 'Return on the whole outlay, and return on the owners’ money after interest and repayments.', '18% on the project, loan at 12%: owners earn more than 18%.', 'Comparing the equity IRR with the overall cost of capital.'),
  card('c7', 'Grant toward an asset', 'Count it on the day it comes. Check whether it lowers the cost for tax.', '₹ 10 lakh in year 1 at 10%: 9.09 lakh today.', 'Taking its full name value today.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A clinic paid ₹ 3,00,000 for a study of a new ward. It has also signed for a lift that costs ₹ 8,00,000, due next month. The lift will be built with the ward or without it. Beds and fittings for the ward cost ₹ 20,00,000. A room that would become a part of the ward is let to a pharmacy. The pharmacy would have to leave at once, and the clinic would pay it ₹ 1,50,000. What is the outlay of today for the ward? Leave tax and later rent aside.',
    hints: ['Take the four sums one by one. Which of them would not be paid without the ward?'],
    working: '20,00,000 + 1,50,000 = ₹ 21,50,000. The study is sunk, and the lift is owed in any case.',
    explanation: '₹ 21,50,000. The payment to the pharmacy is made only because of the ward. The lost rent of later years would be counted in those years.',
    choices: [
      ['₹ 29,50,000', 'Counted the lift.', 'It is not paid yet, but no choice about the ward can stop it.', 'key'],
      ['₹ 20,00,000', 'Left out the payment to the pharmacy.', 'It is made only if the ward is built.'],
      ['₹ 24,50,000', 'Counted the study.', 'It is paid already.'],
      '₹ 21,50,000',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'An American branch buys a truck for ₹ 40,00,000. It is written off in the 5-year class of MACRS (20%, 32%, 19.2%, 11.52%, 11.52%, 5.76%) and sold at the end of year 2 for ₹ 28,00,000. In the year of sale, half of the percentage is allowed. The tax rate is 25%. What does the sale bring after tax?',
    hints: ['20% and half of 32% are written off.'],
    working: 'Written off: 36%, left: 64% of 40,00,000 = ₹ 25,60,000. Gain ₹ 2,40,000, tax ₹ 60,000.',
    explanation: '₹ 27,40,000. With the full 32%, only ₹ 19,20,000 would be left, and the tax would look larger than it is.',
    choices: [
      ['₹ 25,80,000', 'Took the full percentage of year 2.', 'In the year of sale only half is allowed, so ₹ 25,60,000 is left and not ₹ 19,20,000.', 'key'],
      '₹ 27,40,000',
      ['₹ 28,00,000', 'Left out the tax.', 'The price lies above the value for tax.'],
      ['₹ 21,00,000', 'Taxed the whole price.', 'Only the part above ₹ 25,60,000 is a gain.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A project has a taxable profit of ₹ 4,00,000 in each of two years. Tax is 30%. At 12% the factors are 0.893, 0.797 and 0.712 for years 1 to 3. How much is it worth to the firm that the tax is paid one year after the profit, and not at the end of the same year?',
    hints: ['The same two payments move by one year.'],
    working: 'Tax 1,20,000 a year. At once: 1,20,000 × (0.893 + 0.797) = 2,02,800. Later: 1,20,000 × (0.797 + 0.712) = 1,81,080.',
    explanation: '₹ 21,720. In effect only the first payment is put off by two years: 1,20,000 × (0.893 − 0.712).',
    choices: [
      '₹ 21,720',
      ['₹ 11,520', 'Moved only the first payment, and by one year.', 'Both payments move. 1,20,000 × (0.893 − 0.797) is just the first of them.', 'key'],
      ['₹ 72,400', 'Took the profit and not the tax.', 'Only 30% of the profit is paid later.'],
      ['Nothing, since the same ₹ 2,40,000 is paid', 'Forgot the time.', 'The firm can use the money for a year longer.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A printer saves ₹ 1,60,000 a year before tax over the old one. Its depreciation for tax is ₹ 1,50,000 a year for 4 years. The old printer still has ₹ 50,000 a year for the same 4 years, which stops if it is sold. Tax is 30%. The net outlay is ₹ 4,30,000. At 12% the annuity factor for 4 years is 3.037. Neither printer has a value at the end. What do you advise?',
    hints: ['Extra depreciation first, then the extra cash flow of a year.'],
    working: 'Extra depreciation ₹ 1,00,000. Flow: 1,60,000 × 70% + 1,00,000 × 30% = ₹ 1,42,000. × 3.037 = ₹ 4,31,254. NPV = ₹ 1,254.',
    explanation: 'Replace, but it is a close call. If the saving falls by only about ₹ 600 a year, the gain is gone. So the first question is how sure the saving is.',
    choices: [
      ['Replace: NPV is ₹ 46,809', 'Took the whole new depreciation.', 'The ₹ 50,000 of the old printer would have saved tax as well.', 'key'],
      ['Keep: NPV is −₹ 89,856', 'Left out the tax saved by depreciation.', '30% of the extra ₹ 1,00,000 is saved each year.'],
      'Replace: NPV is ₹ 1,254, so test the saving well',
      ['Keep: NPV is −₹ 3,02,446', 'Stopped at the profit after tax.', 'Depreciation is no payment. It has to be added back.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A project costs ₹ 10,00,000 and brings ₹ 11,60,000 after one year, after all taxes on it. Half of the outlay is a loan at 10%, repaid after the year. Interest is allowed for tax at 30%. What are the return on the project and the return on the owners’ own ₹ 5,00,000?',
    hints: ['What do the owners have to pay back out of the ₹ 11,60,000, and what does the interest save in tax?'],
    working: 'Project: 16%. Owners receive 11,60,000 − 5,00,000 − 50,000 + 15,000 = ₹ 6,25,000 on ₹ 5,00,000: 25%.',
    explanation: '16% and 25%. The loan costs only 7% after tax, and the project earns 16% on it. The difference of 9% goes to the owners, on a loan as large as their own money.',
    choices: [
      ['16% and 22%', 'Left out the tax saved by the interest.', 'The interest of ₹ 50,000 saves ₹ 15,000 of tax.', 'key'],
      ['16% and 16%', 'Took both returns for the same.', 'The lenders receive less than the project earns. The rest goes to the owners.'],
      ['16% and 32%', 'Gave the owners all of the ₹ 1,60,000.', 'The interest has to be paid first.'],
      '16% and 25%',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: two films of the same firm'),
  cardsLevel(T, 2, 'Cards: flows, tax dates, MACRS'),
  questionLevel(T, 3, 'recognition', 'In or out of the sheet', 10, 0.8, { templateIds: ['V01.what-to-do-with-this-line', 'V01.true-of-chances-given-up', 'V01.match-project-terms', 'V01.overheads-that-count'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Idle hands, own land, lost sales', 8, 0.7, { templateIds: ['V01.workers-who-are-idle-now', 'V01.sales-lost-to-the-new-product', 'V01.cost-of-land-already-owned', 'V01.working-capital-in-one-year'], handwrittenIds: hwIds(T, 1) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Losses, dates and MACRS', 10, 0.7, { templateIds: ['V01.a-loss-that-has-to-wait', 'V01.three-statements-on-dates', 'V01.tf-depreciation-for-tax', 'V01.tax-saved-by-a-fixed-percentage', 'V01.tax-after-a-loss'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'New less old, loans and grants', 10, 0.7, { templateIds: ['V01.new-machine-that-also-makes-more', 'V01.last-day-of-a-replacement', 'V01.cash-left-for-the-owners', 'V01.grant-toward-the-machine'] }),
  questionLevel(T, 8, 'complex', 'Whole sheets and faults in them', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Incremental cash flow', definition: 'The difference between the cash of the firm with a project and without it, on the same day.' },
  { term: 'Sunk cost', definition: 'Money spent, or owed in any case, that no choice of today can change.' },
  { term: 'Opportunity cost', definition: 'What the best other use of an asset would bring, after tax.' },
  { term: 'Cannibalisation', definition: 'Sales that a new product takes from other products of the same firm.' },
  { term: 'Allocated overhead', definition: 'A share of a cost of the whole firm that the accounts charge to a project. It counts only as far as the total changes.' },
  { term: 'Carry forward of losses', definition: 'Setting a tax loss against the profits of later years.' },
  { term: 'MACRS', definition: 'Modified Accelerated Cost Recovery System: tax depreciation of the United States by fixed percentages of cost for each class of asset.' },
  { term: 'Half-year convention', definition: 'A rule that an asset counts as bought, and as sold, in the middle of the tax year.' },
  { term: 'Tax shield', definition: 'The tax saved by a cost that is allowed as a deduction, such as depreciation.' },
  { term: 'Value for tax', definition: 'Cost of an asset less the depreciation that tax has allowed so far.' },
  { term: 'Terminal cash flow', definition: 'Cash of the last day of a project: sale of assets after tax and return of working capital.' },
  { term: 'Equity IRR', definition: 'The rate of return on the money that the owners put into a project, after interest and repayments of its loans.' },
  { term: 'Project IRR', definition: 'The rate of return on the whole outlay of a project, whoever pays for it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M1',
    unitTitle: 'Investment decisions, project planning and control',
    title: 'Project cash flows: tax, working capital and replacement',
    summary: 'The cash of the firm with a project and without it: sunk and shared costs, chances given up, sales lost to a new product; working capital that follows sales; losses and the date of the tax; accelerated depreciation (MACRS); replacement by differences; loans, grants and a wrong sheet put right.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});

/** Figures the tests check against the text. */
export const TRUCK = cashOfSale(28_00_000, leftForTax(40_00_000, macrsCharges(40_00_000, MACRS[5], 2)), 25);
