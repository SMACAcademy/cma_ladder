/**
 * F18 Capital budgeting, the process and the cash flows: the topic pack. One project, a noodle line, is followed from
 * the file of raw facts to its outlay, yearly cash, last day and net present value.
 */
import { toDecimals } from '@/engine/math/round';
import { annuityFactor, flowAfterTax, pvFactor, straightLine, wdvCharges } from '@/engine/finance/investment';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, McqQuestion, Question } from '../types';

const T = 'F18';

const concepts: Concept[] = [
  { id: 'c1', title: 'What capital budgeting decides', oneLiner: 'Large sums are spent now for benefits over many years, on one project, one of several rivals, or a list.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'The steps from idea to follow-up', oneLiner: 'Generation, evaluation, selection, execution, and a look back at the results.', links: ['c1'] },
  { id: 'c3', title: 'Which flows belong to a project', oneLiner: 'Only cash that changes because of the project. Sunk costs and shared overheads stay out.', links: ['c4', 'c5'] },
  { id: 'c4', title: 'Cash at the start', oneLiner: 'Price, freight, installation and working capital, less what a replaced asset brings in.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Yearly cash after tax', oneLiner: 'Profit after tax plus depreciation, with interest left out.', links: ['c3', 'c7'] },
  { id: 'c6', title: 'Cash at the end', oneLiner: 'Sale of the asset, tax on the gain or loss, and the release of working capital.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Tax depreciation on a block', oneLiner: 'Tax pools like assets. Purchases go in, sale prices come out, and a rate applies to the rest.', links: ['c5', 'c6', 'c8'] },
  { id: 'c8', title: 'Replacing an old asset', oneLiner: 'Judge the exchange by what changes: net outlay, savings in cost and extra depreciation.', links: ['c4', 'c7'] },
];

// ---------------------------------------------------------------- one noodle line, followed throughout

export const LINE = { price: 900_000, fixing: 100_000, wc: 100_000, years: 4, scrap: 200_000, sales: 1_000_000, costs: 550_000, lost: 50_000, tax: 30, rate: 12, survey: 60_000, share: 30_000, interest: 40_000 } as const;
const L = LINE;
const cost = L.price + L.fixing;
const cash = L.sales - L.costs - L.lost;
const dep = straightLine(cost, L.scrap, L.years);
const yearly = flowAfterTax(cash, dep, L.tax);
const [a, f] = [annuityFactor(L.rate, L.years, 3), pvFactor(L.rate, L.years, 3)];
export const FIGURES = {
  outlay: cost + L.wc, cash, dep, tax: ((cash - dep) * L.tax) / 100, yearly, end: L.scrap + L.wc,
  npv: yearly * a + (L.scrap + L.wc) * f - cost - L.wc,
  block: wdvCharges(cost, 20, 3),
} as const;
const F = FIGURES;
const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Sanjh Foods finds that the noodle line needs a store room. The company owns one, now let for ₹ 20,000 a year. The room was built years ago for ₹ 3,00,000. What should be charged to the project for the room each year, before tax?',
    hints: ['What would the company lose by using the room?'],
    working: 'The rent of ₹ 20,000 a year stops if the project uses the room. The cost of building it is the same either way.',
    explanation: '₹ 20,000. The rent given up is an opportunity cost. The building cost is sunk.',
    choices: [
      ['Nothing, as the company owns the room', 'Took an owned room for a free one.', 'Rent comes in now, and it would stop.', 'key'],
      '₹ 20,000, the rent that is given up',
      ['₹ 75,000, its cost over 4 years', 'Spread a sunk cost over the project.', 'The building cost does not depend on the project.'],
      ['₹ 95,000, the rent and a part of its cost', 'Added a sunk cost to the lost rent.', 'Only the rent changes with the decision.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `Suppose tax let the noodle line be written off by ₹ 2,50,000 a year in place of ${r(F.dep)}. The cash profit stays at ${r(F.cash)} and the tax rate at 30%. What happens to the yearly cash flow?`,
    conventions: ['The company has enough profit to use every deduction.'],
    hints: ['How much more tax is saved by ₹ 50,000 more depreciation?'],
    working: 'Extra tax saved: 30% of ₹ 50,000 = ₹ 15,000 a year.',
    explanation: 'It rises by ₹ 15,000. More depreciation brings no cash by itself. It lowers the tax.',
    choices: [
      ['It rises by ₹ 50,000', 'Took depreciation for cash received.', 'Only the tax on the extra depreciation is saved.', 'key'],
      ['It falls by ₹ 35,000', 'Followed the profit after tax.', 'Profit falls by that amount, but depreciation is then added back.'],
      'It rises by ₹ 15,000',
      ['It does not change', 'Left out the effect on tax.', 'A larger deduction means a smaller tax bill.'],
    ],
  },
];
const [checkSide, checkShield] = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Large sums, long years**',
      '**Capital budgeting** is deciding which long-term projects to put money into. The money goes out now, the benefits come over years, and a wrong choice is hard to undo. Three kinds of decision come up:',
      '- **Accept or reject**: one project, judged alone.',
      '- **Mutually exclusive**: several rivals for one job. Taking one shuts out the others.',
      '- **Capital rationing**: many sound projects, but not enough money for all.',
      '',
      'The work moves through **generation** of ideas, **evaluation** of their cash flows, **selection** by those who may approve, and **execution**. Last comes **follow-up**: comparing results with the forecast, so that the next forecast is better.',
      '',
      '**The one test for every figure**',
      'Picture the company with the project and without it. A cash flow belongs to the project only if it differs between the two. This makes it **incremental**.',
      '- **Sunk cost**: already spent. Leave it out.',
      '- **Opportunity cost**: what you give up by using something you own. Count it.',
      '- **Side effects**: sales lost or gained on other products. Count them.',
      '- **Shared overheads**: costs that go on in any case. Leave them out.',
      '- **Interest**: leave it out, as the discount rate already covers it.',
      '- **Price rises**: if the discount rate allows for them, the cash flows must include them too.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a noodle line for Sanjh Foods Ltd',
    md: [
      `The file says: price ${r(L.price)}, installation ${r(L.fixing)}, working capital ${r(L.wc)}. Life ${L.years} years, then a sale at ${r(L.scrap)}. Sales ${r(L.sales)} a year and cash costs ${r(L.costs)}. The company’s other snacks would lose ${r(L.lost)} a year of contribution. Tax is ${L.tax}%, and it allows equal depreciation down to ${r(L.scrap)}. The cost of capital is ${L.rate}%.`,
      `The file also shows a survey already paid for (${r(L.survey)}), a share of office costs that would not change (${r(L.share)} a year), and loan interest (${r(L.interest)} a year). **None of these three belongs in the flows.**`,
      '',
      `**Start:** ${n(L.price)} + ${n(L.fixing)} + ${n(L.wc)} = **${r(F.outlay)}** out.`,
      `**Each year:** see the table: **${r(F.yearly)}** in.`,
      `**End:** the sale is at the value for tax, so there is no gain. ${n(L.scrap)} + ${n(L.wc)} = **${r(F.end)}** in.`,
      `**NPV** = ${n(F.yearly)} × ${toDecimals(a, 3)} + ${n(F.end)} × ${toDecimals(f, 3)} − ${n(F.outlay)} = **${r(F.npv)}**. The line is worth having.`,
    ].join('\n'),
    table: {
      caption: 'Cash flow of one year (₹)',
      head: ['Item', 'Profit', 'Cash'],
      rows: [
        ['Sales less cash costs', n(L.sales - L.costs), n(L.sales - L.costs)],
        ['Contribution lost on other snacks', `(${n(L.lost)})`, `(${n(L.lost)})`],
        ['Depreciation', `(${n(F.dep)})`, 'not a payment'],
        ['Profit before tax', n(F.cash - F.dep), 'only for the tax sum'],
        [`Tax at ${L.tax}%`, `(${n(F.tax)})`, `(${n(F.tax)})`],
        ['**Result**', `**${n(F.cash - F.dep - F.tax)}**`, `**${n(F.yearly)}**`],
      ],
    },
  },
  { type: 'check', question: checkSide as McqQuestion },
  {
    type: 'steps',
    title: 'Three ways to the yearly cash, and the last day',
    steps: [
      { title: 'Yearly cash from sales', md: `Cash profit less tax. Tax is charged on cash profit less depreciation: ${n(F.cash)} − 30% of ${n(F.cash - F.dep)} = ${r(F.yearly)}.` },
      { title: 'Or from profit after tax', md: `Add depreciation back: ${n(F.cash - F.dep - F.tax)} + ${n(F.dep)} = ${r(F.yearly)}. If interest was taken off to reach the profit, add back interest less the tax it saved as well.` },
      { title: 'Or as two parts', md: `Cash profit after tax, ${n(F.cash)} × 70% = ₹ 2,80,000, plus the **tax shield** of depreciation, ${n(F.dep)} × 30% = ₹ 60,000. The sum is ${r(F.yearly)} again.` },
      { title: 'Cash at the end', md: 'If the asset stands alone for tax, compare the sale price with its **value for tax**. A gain costs tax. A loss saves tax, if there are gains to set it against. Then add the working capital that comes back. It is your own money, so it is not taxed.' },
    ],
  },
  { type: 'check', question: checkShield as McqQuestion },
  {
    type: 'text',
    md: [
      '**How Indian tax counts depreciation (December 2026)**',
      'Tax does not follow each machine. It puts assets of one class and rate into a **block** and gives a yearly percentage on the block’s **written-down value**. The rate is given in the question.',
      `- On ${r(cost)} at 20%, the charges are ${F.block.map(n).join(', ')}, and so on: always 20% of what is left.`,
      '- A purchase goes into the block at cost. In its first year it gets **half the rate** if it is used for less than 180 days.',
      '- A sale takes the **sale price** out of the block. While other assets remain, there is usually no gain or loss.',
      '- When the block is **empty** at the end of the year, no depreciation is allowed for that year. What the price does not cover is a short-term capital loss. A price above the block’s value is a short-term capital gain.',
      '- If a sale price is higher than the whole value of a block that goes on, the excess is a gain as well.',
      '',
      'Many sums make this simpler. They look at one machine by itself, write it off by equal amounts, and allow the charge of its last year too. Follow what the question says, and state it in your answer.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Replacing an old machine: count only what changes',
    md: [
      'A new machine costs ₹ 10,00,000. The old one can be sold for ₹ 2,00,000. Running costs fall by ₹ 3,00,000 a year. Both are in a block with other machines, at 20%. Tax is 30%.',
      '',
      '**Start:** 10,00,000 − 2,00,000 = **₹ 8,00,000** net. This is also the growth of the block.',
      '**Year 1:** saving after tax ₹ 2,10,000. Extra depreciation is 20% of ₹ 8,00,000 = ₹ 1,60,000, which saves ₹ 48,000 of tax. Extra cash: **₹ 2,58,000**.',
      '**Year 2:** extra depreciation is 20% of ₹ 6,40,000 = ₹ 1,28,000. Extra cash: ₹ 2,10,000 + ₹ 38,400 = **₹ 2,48,400**.',
      'What the old machine cost when it was new plays no part. If the old machine could also be sold later, that later price is given up, so take it off the end flows.',
      '',
      '**If the question looks at each machine by itself**, the old one has a value for tax of its own. Say that it is ₹ 2,60,000. The sale at ₹ 2,00,000 is then a loss of ₹ 60,000, which saves ₹ 18,000 of tax. The net outlay is 10,00,000 − 2,18,000 = **₹ 7,82,000**. The tax on a gain would raise the outlay in the same way. The extra depreciation is that of the new machine less that of the old one.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why cash and not profit?**',
      'You cannot pay a supplier with profit. Profit spreads the cost of a machine over its life and counts sales before customers pay. Its size depends on accounting choices. Cash has a date and an amount, and those are what discounting needs.',
      'Over the whole life, total cash and total profit come to the same sum, if the costs of finance are treated alike. What differs is the timing. The noodle line pays ₹ 11,00,000 on day one, while its books show a cost only bit by bit. Judging it by profit would hide how long the money is tied up.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Capital budgeting', 'Deciding which long-term projects to put money into.', 'A new plant, a replacement, a research programme.', 'Counting the weekly purchase of stock as one.'),
  card('c1', 'Mutually exclusive projects', 'Rivals for the same job or place. Taking one shuts out the others.', 'A gas boiler or an electric one.', 'Accepting both because both have a positive NPV.'),
  card('c1', 'Capital rationing', 'Sharing a limited sum among projects that are all worth having.', 'Sound projects need ₹ 9 crore, and there is ₹ 5 crore.', 'Calling it rationing when money is ample and projects are rivals.'),
  card('c2', 'Steps of capital budgeting', 'Generation, evaluation, selection, execution, follow-up.', 'Follow-up compares the results with the forecast.', 'Stopping once the board has approved.'),
  card('c3', 'Incremental cash flow', 'The company’s cash with the project, less its cash without it.', 'Extra contribution less the contribution lost on other products.', 'Looking at the project as if it were a separate company.'),
  card('c3', 'Sunk cost', 'Money already spent. No choice made now can change it, so leave it out.', 'A survey paid for last month.', 'Going on with a poor project to “save” the money spent.'),
  card('c3', 'Opportunity cost', 'What is given up by using something in the project. Count it, though nothing is paid.', 'Rent lost on a hall that the project will use.', 'Taking an owned asset as free.'),
  card('c4', 'Outlay at the start', 'Price + freight + installation + working capital.', `${n(L.price)} + ${n(L.fixing)} + ${n(L.wc)} = ${r(F.outlay)}.`, 'Leaving out the working capital.'),
  card('c4', 'Working capital in a project', 'Cash out when stock and debtors rise, and cash in when they are released. Each flow is the change in the level.', '₹ 1,00,000 out at the start, back in year 4.', 'Paying in the full level again each year.'),
  card('c5', 'Yearly cash after tax', 'Cash profit − tax on (cash profit − depreciation).', `${n(F.cash)} − 30% of ${n(F.cash - F.dep)} = ${r(F.yearly)}.`, 'Stopping at the profit after tax.'),
  card('c5', 'Why interest is left out', 'The cost of capital already includes what lenders are paid.', 'From net profit, add back interest × (1 − tax rate).', 'Adding back all of the interest and forgetting the tax it saved.'),
  card('c5', 'Depreciation tax shield', 'Depreciation × tax rate: tax that is not paid.', `${n(F.dep)} × 30% = ₹ 60,000 a year.`, 'Counting the whole depreciation as cash.'),
  card('c6', 'Cash at the end', 'Sale price − tax on a gain (or + tax saved by a loss) + working capital released.', `${n(L.scrap)} + ${n(L.wc)} = ${r(F.end)}, with no gain or loss.`, 'Taxing the working capital that comes back.'),
  card('c6', 'Gain or loss for tax', 'For an asset alone in its block: sale price − value for tax.', 'Price ₹ 90,000, value ₹ 60,000: gain ₹ 30,000.', 'Comparing the price with the original cost.'),
  card('c7', 'Block of assets', 'Assets of one class with one rate, treated by tax as a single sum.', 'Purchases go in at cost, and sales come out at the sale price.', 'Working out a gain on each machine sold.'),
  card('c7', 'Half rate in the first year', 'An asset bought and used for less than 180 days in the year gets half the rate for that year.', 'Rate 20%, used for 100 days: 10%.', 'Counting the days ÷ 365.'),
  card('c7', 'When a block becomes empty', 'No depreciation for that year. The value not covered by the price is a short-term capital loss.', 'Value ₹ 6,40,000, price ₹ 5,00,000: loss ₹ 1,40,000.', 'Charging depreciation in the year of the last sale.'),
  card('c8', 'Outlay for a replacement', 'New asset in place − sale of the old one ± change in working capital.', '10,00,000 − 2,00,000 = ₹ 8,00,000.', 'Taking off the book value in place of the sale price.'),
  card('c8', 'Old machine that is not part of a block going on', 'Its sale gives a gain or a loss for tax. The tax on a gain adds to the net outlay, and the tax saved by a loss lowers it.', '10,00,000 − 2,00,000 − 30% of 60,000 = ₹ 7,82,000.', 'Leaving the tax on the sale out of the outlay.'),
  card('c8', 'Extra yearly cash of a replacement', 'Saving in cost × (1 − tax rate) + extra depreciation × tax rate.', '2,10,000 + 30% of 1,60,000 = ₹ 2,58,000.', 'Taking depreciation on the new machine without allowing for the old one.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A company has approved a project and built it. Two years later, it compares the cash received with the forecast. What is the main use of this comparison?',
    hints: ['The outlay is already spent. What can still be improved?'],
    working: 'The past flows cannot be changed. The next forecasts, and the running of the project, can.',
    explanation: 'It shows where forecasts went wrong, which helps later decisions and the control of this project.',
    choices: [
      ['It lets the company take back the approval', 'Took a review for a new decision.', 'The money has been spent. A review can improve what comes next.', 'key'],
      ['It replaces the forecasts of later projects', 'Expected one project to stand for others.', 'Each project needs a forecast of its own.'],
      'It improves later forecasts and present control',
      ['It decides how much depreciation tax allows', 'Mixed up a review with the tax rules.', 'Tax follows the block of assets, and not the forecast.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A shop’s new branch needs ₹ 3,00,000 of stock. Suppliers will give credit for ₹ 1,20,000 of it. Customers pay at once. How much working capital goes into the outlay?',
    hints: ['Who pays for the part bought on credit, on the first day?'],
    working: '₹ 3,00,000 − ₹ 1,20,000 = ₹ 1,80,000.',
    explanation: '₹ 1,80,000. Credit from suppliers pays for a part of the stock.',
    choices: [
      ['₹ 3,00,000', 'Left out the credit from suppliers.', 'Working capital is stock and debtors less what is owed to suppliers.', 'key'],
      '₹ 1,80,000',
      ['₹ 4,20,000', 'Added the credit to the stock.', 'Credit lowers the cash that is needed.'],
      ['₹ 1,20,000', 'Took the credit for the need.', 'That is the part which the company does not have to find.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A machine is alone in its tax block, which stands at ₹ 1,00,000 after all depreciation allowed so far. It can be sold today for ₹ 1,00,000, or given to a school as a gift. Tax on gains and losses is 30%. In cash after tax, how much does the gift cost the company?',
    conventions: ['Take it that the sale would cause no loss or gain, and that a gift of the machine would lower no tax.'],
    hints: ['What would the sale leave after tax?'],
    working: 'The sale brings ₹ 1,00,000, with no gain and so no tax. The gift brings nothing.',
    explanation: 'It costs ₹ 1,00,000: the cash from the sale that is given up.',
    choices: [
      ['Nothing, as no payment is made', 'Looked only at payments.', 'Cash that could have come in is given up.', 'key'],
      ['₹ 70,000, as the sale would be taxed', 'Taxed the whole price.', 'The price equals the value for tax, so there is no gain.'],
      ['₹ 1,30,000, as a tax saving is lost as well', 'Added a saving that the sale does not bring.', 'The sale brings no loss, so it saves no tax.'],
      '₹ 1,00,000, the price that is given up',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A press bought four years ago for ₹ 12,00,000 can be sold for ₹ 3,00,000 now. A new press costs ₹ 9,00,000 and saves ₹ 2,00,000 a year in cash for 5 years. Then neither press has any value. At the cost of capital, the annuity factor for 5 years is 3.605. Ignoring tax, what should be done?',
    hints: ['Which of the three prices is sunk?', 'What does the exchange cost today, net?'],
    working: 'Net outlay: ₹ 9,00,000 − ₹ 3,00,000 = ₹ 6,00,000. Savings: ₹ 2,00,000 × 3.605 = ₹ 7,21,000. NPV = ₹ 1,21,000.',
    explanation: 'Replace it. The price paid four years ago plays no part, and the sale of the old press lowers the outlay.',
    choices: [
      ['Keep it, as NPV is −₹ 1,79,000', 'Left out the sale of the old press.', 'Its price of ₹ 3,00,000 comes in only if it is replaced.', 'key'],
      'Replace it, as NPV is ₹ 1,21,000',
      ['Keep it, as ₹ 9,00,000 would be lost on the old press', 'Counted a sunk cost.', 'The fall from ₹ 12,00,000 to ₹ 3,00,000 has happened already, and keeping the press would not undo it.'],
      ['Replace it, as NPV is ₹ 4,00,000', 'Did not discount the savings.', 'They come over five years, so they take the annuity factor.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A project brings in ₹ 1,00,000 of cash profit in its first year. Tax allows depreciation of ₹ 1,60,000 on it. The tax rate is 30%. The company has large profits from its other work. What is the project’s cash flow after tax for the year?',
    hints: ['The project shows a loss for tax. What does that loss do to the company’s tax bill?'],
    working: 'Loss for tax: ₹ 60,000. It saves ₹ 18,000 of tax on the other profits. Cash flow: ₹ 1,00,000 + ₹ 18,000 = ₹ 1,18,000.',
    explanation: '₹ 1,18,000. The loss is set against other profits, so the project lowers the company’s tax.',
    choices: [
      ['₹ 1,00,000', 'Let the loss save no tax.', 'That would be right for a company with no other profit. This one has large profits.', 'key'],
      ['₹ 82,000', 'Charged tax on a loss.', 'The project makes a loss for tax, so tax goes down.'],
      '₹ 1,18,000',
      ['₹ 1,48,000', 'Added the tax on the whole depreciation, and left out the tax on the cash profit.', 'The saving of ₹ 48,000 is there, but the cash profit brings ₹ 30,000 of tax.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a project from file to cash flows'),
  cardsLevel(T, 2, 'Cards: steps, relevant flows and tax'),
  questionLevel(T, 3, 'recognition', 'Does it belong to the project?', 10, 0.8, {
    templateIds: ['F18.kind-of-decision', 'F18.which-step', 'F18.does-it-count', 'F18.match-terms', 'F18.true-features', 'F18.tf-the-last-year'],
  }),
  questionLevel(T, 4, 'practice', 'Start, middle and end', 10, 0.7, {
    templateIds: ['F18.outlay-at-the-start', 'F18.yearly-cash-after-tax', 'F18.sale-after-tax', 'F18.does-it-count'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 5, 'guided', 'Tax, interest and depreciation', 8, 0.7, {
    templateIds: ['F18.cash-from-net-profit', 'F18.tax-saved-in-todays-money', 'F18.tax-saved-on-falling-value', 'F18.cash-of-the-last-day'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Relevant flows and working capital', 10, 0.7, {
    templateIds: ['F18.three-statements-steps', 'F18.three-statements-cash', 'F18.which-figure-belongs', 'F18.cost-of-working-capital', 'F18.cash-from-net-profit'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'Blocks and replacements', 8, 0.7, {
    templateIds: ['F18.depreciation-on-a-block', 'F18.tax-saved-on-falling-value', 'F18.outlay-for-a-replacement', 'F18.outlay-when-tax-sees-one-machine', 'F18.cash-of-the-last-day'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Capital budgeting', definition: 'Deciding which long-term projects a company should put its money into.' },
  { term: 'Incremental cash flow', definition: 'The change in a company’s cash that comes about only because of a project.' },
  { term: 'Sunk cost', definition: 'Money already spent, which no present choice can bring back.' },
  { term: 'Opportunity cost', definition: 'The cash given up when something is used in a project and not in its best other use.' },
  { term: 'Independent projects', definition: 'Projects that do not affect each other’s cash flows, so that any number of them may be taken.' },
  { term: 'Mutually exclusive projects', definition: 'Projects of which only one can be taken, as they do the same job or need the same place.' },
  { term: 'Capital rationing', definition: 'Choosing among sound projects when there is not enough money for all of them.' },
  { term: 'Tax shield', definition: 'Tax that is saved because an amount, such as depreciation, is taken off taxable profit.' },
  { term: 'Terminal cash flow', definition: 'Cash that arises at the end of a project: the sale of assets after tax, and the release of working capital.' },
  { term: 'Block of assets', definition: 'Assets of the same class and rate of depreciation, which income tax treats as one sum.' },
  { term: 'Written-down value', definition: 'The part of the cost that is left after the depreciation allowed so far.' },
  { term: 'Working capital', definition: 'Money tied up in stock and debtors, less what is owed to suppliers.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M5',
    unitTitle: 'Capital budgeting',
    title: 'Capital budgeting: the process and the cash flows',
    summary:
      'What capital budgeting decides and how a proposal moves from idea to follow-up. Which cash flows belong to a project, the outlay at the start, yearly cash after tax, the flows of the last year, tax depreciation on a block of assets, and the replacement of an old asset.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
