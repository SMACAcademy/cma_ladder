/**
 * V11 Sensitivity and scenario analysis: the topic pack. The margin of one factor, switching values, rate and life, tax,
 * whole scenarios, the limits of both methods, and what to do with a ranking.
 */
import { annuityFactor } from '@/engine/finance/investment';
import { expectedNpv, marginOf, planNpv, valueBehind, type Factor, type Plan } from '@/engine/investment/sensitivity';
import { toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { marginLines } from './V11.drawing';

const T = 'V11';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'The margin of one factor', oneLiner: 'NPV ÷ present value of the sum that moves with the factor.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Switching values and ranking', oneLiner: 'The value at which the NPV is nil, for price, units, cost and outlay.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Rate, life and delay', oneLiner: 'Room up to the IRR, down to the discounted payback, and the price of a late start.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Margins after tax', oneLiner: 'The state bears a part of each change, so set the NPV after tax against sums after tax.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'Scenarios', oneLiner: 'A few whole stories in which all factors move together.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'What the methods cannot show', oneLiner: 'One tests factors singly, the other looks at a few points. Neither gives the chance of a loss by itself.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Acting on the result', oneLiner: 'Set each margin beside the change that may really happen, then protect the weak spots.', links: ['c2', 'c6'] },
];

/** The kettle plan: ₹ lakh, 50,000 kettles a year at ₹ 200 with variable costs of ₹ 120. */
const FACTOR = annuityFactor(10, 5, 3);
export const PLAN: Plan = { outlay: 100, sales: 100, variable: 60, fixed: 10, annuity: FACTOR };
export const TAXED: Plan = { ...PLAN, taxPct: 25, years: 5 };
export const NPV = planNpv(PLAN);
export const WORST = planNpv({ ...PLAN, outlay: 105, sales: 79.8, variable: 50.4 });
export const BEST = planNpv({ ...PLAN, sales: 112, variable: 67.2 });
export const MEAN = expectedNpv([{ chance: 25, npv: WORST }, { chance: 50, npv: NPV }, { chance: 25, npv: BEST }]);
const d2 = (x: number) => `${x < 0 ? '−' : ''}${toDecimals(Math.abs(x), 2)}`;
const row = (name: string, sum: string, f: Factor, way: string, critical: string) => [name, `${sum}: ${d2(valueBehind(PLAN, f))}`, `${way} of ${d2(marginOf(PLAN, f))}%`, critical];
/** Prices and quantities at which the NPV is nil. */
export const CRITICAL = {
  price: 200 * (1 - marginOf(PLAN, 'price') / 100),
  units: 50_000 * (1 - marginOf(PLAN, 'units') / 100),
  variable: 120 * (1 + marginOf(PLAN, 'variable') / 100),
  outlay: 100 + NPV,
};

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'In the kettle plan, material makes up ₹ 45 of the variable cost of ₹ 120 per kettle. The NPV is ₹ 13.73 lakh. What is the margin of the **material cost** alone?',
    conventions: ['50,000 kettles a year, annuity factor 3.791. Tax is left out.'],
    hints: ['What is the present value of the material alone?'],
    working: 'Material: 50,000 × ₹ 45 = ₹ 22.50 lakh a year, present value 22.50 × 3.791 = 85.30. 13.73 ÷ 85.30 = 16.10%.',
    explanation: '16.10%. The NPV is set against the sum that moves, and only the material moves here.',
    choices: [
      ['6.04%', 'Set the NPV against all variable costs.', 'Wages and power stay as planned.', 'key'],
      ['61.02%', 'Set the NPV against the material of one year.', 'The NPV covers five years, so the material must too.'],
      '16.10%',
      ['3.62%', 'Set the NPV against the sales receipts.', 'This is the margin of the price.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The kettle firm fears a slump in which the price falls by 5% and the units by 16%. The margins are 3.62% for the price and 9.05% for the units. A director says: “Then we need only look at the worse of the two.” What is right?',
    hints: ['What is left of the NPV after the first change?'],
    working: 'Each margin was found with everything else as planned. In a slump both changes come together, so the case must be worked out as a whole.',
    explanation: 'Work out the case as a whole. A slump is a scenario: both changes hit the same project at the same time.',
    choices: [
      ['The director is right, since the smaller margin always decides', 'Took a test of one factor for a test of all.', 'The second change adds its own loss.', 'key'],
      'Both changes come together, so the whole case must be worked out',
      ['Add 5% and 16% and compare the sum with 9.05%', 'Added changes of different sums.', 'A per cent of price and a per cent of units are worth different amounts.'],
      ['Take the average of the two margins', 'Mixed two single tests.', 'An average of margins has no meaning for the NPV.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**How wrong may we be?**',
      'You plan to catch a train at 9:00. The way to the station takes 40 minutes, and you leave at 8:00. Your plan has room for a delay of 20 minutes. If you leave at 8:18, two red lights are enough to miss the train. The plan looks the same on paper, but it is much weaker.',
      '',
      'An NPV is a plan too. It rests on guesses: price, units, costs, life, rate. **Sensitivity analysis** asks of each guess: how far may it go wrong before the NPV is nil? **Scenario analysis** asks: what is the NPV if several guesses go wrong together, as they would in a slump?',
      '',
      'The topic “NPV, IRR and other DCF measures” showed what an NPV is. Here you learn how firmly it stands.',
      '',
      '**Margin of a factor = NPV ÷ present value of the sum that moves with it**',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: electric kettles',
    md: [
      `Kirtana Kettles would spend ₹ 100 lakh on a line that runs for 5 years. It expects to sell 50,000 kettles a year at ₹ 200. The variable cost is ₹ 120 each, and fixed costs are ₹ 10 lakh a year. At 10%, ₹ 1 a year for 5 years is worth ₹ ${toDecimals(FACTOR, 3)}.`,
      '',
      `**NPV:** yearly cash = 100 − 60 − 10 = ₹ 30 lakh. 30 × ${toDecimals(FACTOR, 3)} − 100 = **₹ ${d2(NPV)} lakh**.`,
      `**Price:** the sales receipts are worth 100 × ${toDecimals(FACTOR, 3)} = ₹ ${d2(valueBehind(PLAN, 'price'))} lakh today. ${d2(NPV)} ÷ ${d2(valueBehind(PLAN, 'price'))} = **${d2(marginOf(PLAN, 'price'))}%**. So the NPV is nil at a price of 200 × (1 − 0.0362) = ₹ ${d2(CRITICAL.price)}. This is the **switching value**.`,
      `**Units:** with each kettle that is not sold, the firm also saves ₹ 120. Only the contribution of ₹ 40 lakh a year is lost. ${d2(NPV)} ÷ (40 × ${toDecimals(FACTOR, 3)}) = **${d2(marginOf(PLAN, 'units'))}%**.`,
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The kettle plan, ranked (₹ lakh)',
      head: ['Factor', 'Present value that moves', 'NPV is nil after', 'Switching value'],
      rows: [
        row('Selling price', 'Sales receipts', 'price', 'a fall', `₹ ${d2(CRITICAL.price)}`),
        row('Variable cost per kettle', 'Variable costs', 'variable', 'a rise', `₹ ${d2(CRITICAL.variable)}`),
        row('Units sold', 'Contribution', 'units', 'a fall', `about 45,470 a year`),
        row('Outlay', 'Outlay', 'outlay', 'a rise', `₹ ${d2(CRITICAL.outlay)} lakh`),
        row('Fixed costs', 'Fixed costs', 'fixed', 'a rise', `₹ ${d2(10 * (1 + marginOf(PLAN, 'fixed') / 100))} lakh a year`),
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'diagram',
    svg: marginLines(NPV, [{ label: 'selling price', margin: marginOf(PLAN, 'price') }, { label: 'units sold', margin: marginOf(PLAN, 'units') }, { label: 'outlay', margin: marginOf(PLAN, 'outlay') }]),
    alt: `Three falling lines start at the planned NPV of ${d2(NPV)} lakh rupees. The line for the selling price reaches nil after a change of 3.6%, that for the units after 9.1%, that for the outlay after 13.7%. The steeper the line, the smaller the margin.`,
  },
  {
    type: 'text',
    md: [
      '**Net cash, rate, life and tax**',
      `- **Yearly net cash flow.** Many questions give only an outlay and one net cash flow. The net cash is worth 30 × ${toDecimals(FACTOR, 3)} = ₹ ${d2(100 + NPV)} lakh today. ${d2(NPV)} ÷ ${d2(100 + NPV)} = **${d2((100 * NPV) / (100 + NPV))}%**. If the net cash falls short by this share in every year, the NPV is nil.`,
      '- **Cost of capital.** The NPV is nil at the IRR. Here the IRR is about 15.24%, so the rate may rise by 5.24 points, or 52% of itself.',
      '- **Life.** The NPV is nil when the life equals the discounted payback period. The outlay of 100 needs a factor of 100 ÷ 30 = 3.333. This lies between 4 years (3.170) and 5 years (3.791), at about 4.26 years. The life may fall short by about 15%.',
      `- **Tax.** With tax at 25% and the outlay written off over 5 years, the NPV is only ₹ ${d2(planNpv(TAXED))} lakh. A lower price also lowers tax, so the firm bears only 75% of the loss. Set the NPV against receipts **after tax**: ${d2(planNpv(TAXED))} ÷ (100 × 0.75 × ${toDecimals(FACTOR, 3)}) = ${d2(marginOf(TAXED, 'price'))}%.`,
      `- **Outlay with tax.** A dearer machine saves more tax. Each rupee of outlay costs 1 − 0.25 × ${toDecimals(FACTOR, 3)} ÷ 5 = ₹ ${toDecimals(valueBehind(TAXED, 'outlay') / 100, 4)}. Margin: ${d2(planNpv(TAXED))} ÷ ${d2(valueBehind(TAXED, 'outlay'))} = ${d2(marginOf(TAXED, 'outlay'))}%.`,
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is the price nearly always the weakest spot?**',
      'The price moves the largest sum of all, the sales receipts, and nothing is saved when it falls. Every other sum in the plan is only a part of the receipts. So a ranking that puts the price first tells the board little that is new.',
      '',
      'The useful question comes after the ranking: **which factor may really move further than its margin?** A price fixed by contract is safe with a margin of 3%. The price of an imported metal can be dangerous with a margin of 20%.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'From single factors to whole stories',
    steps: [
      { title: 'Tell the story', md: 'Slump: tourists stay away, hotels buy fewer kettles and press for a lower price, and the builder is late. A scenario starts with a story, not with “everything 10% worse”.' },
      { title: 'Translate it into figures', md: '42,000 kettles at ₹ 190, outlay ₹ 105 lakh. Cash: 79.8 − 50.4 − 10 = ₹ 19.4 lakh a year.' },
      { title: 'Work out each case', md: `Slump: 19.4 × ${toDecimals(FACTOR, 3)} − 105 = **−₹ ${d2(-WORST)} lakh**. Plan: ₹ ${d2(NPV)} lakh. Boom with 56,000 kettles: 34.8 × ${toDecimals(FACTOR, 3)} − 100 = **₹ ${d2(BEST)} lakh**.` },
      { title: 'Weigh the cases if you can', md: `With chances of 25%, 50% and 25% the expected NPV is ₹ ${d2(MEAN)} lakh. This is about half of the planned figure. The plan is the most likely case, not the average.` },
      { title: 'Ask what follows', md: 'Can the firm bear the slump? What would it do then: sell the line, cut the wages, hire out the hall? What could it agree now to make the slump milder?' },
      { title: 'Know the limits', md: 'Sensitivity analysis moves one factor and leaves out links. Scenario analysis shows a few points out of many. Neither tells how likely a loss is, unless someone puts chances on the cases. For that there is simulation, the next topic.' },
    ],
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Sensitivity analysis', 'It finds, for one factor at a time, the change that brings the NPV to nil.', 'The price may fall by 3.62%.', 'Changing two factors in one test.'),
  card('c1', 'Margin of a factor', 'NPV ÷ present value of the sum that moves with it.', '13.73 ÷ 379.10 = 3.62%.', 'Dividing everything by the outlay.'),
  card('c1', 'Margin of the yearly net cash flow', 'NPV ÷ present value of the net cash flows.', '13.73 ÷ 113.73 = 12.07%.', 'Dividing by the outlay. That is the margin of the outlay.'),
  card('c1', 'Small margin or large margin?', 'A small margin means danger: little has to go wrong.', '3% is weak, 60% is firm.', 'Taking the largest percentage for the largest risk.'),
  card('c1', 'Another way to test', 'Move each factor by the same share, for example 10%, and compare the new NPVs.', 'Price −10%: NPV falls by 37.91.', 'Moving each factor by a different share and ranking the effects.'),
  card('c2', 'Switching value', 'The value of a factor at which the NPV is nil and the decision turns. Also called critical value.', 'Price: 200 × (1 − 0.0362) = ₹ 192.76.', 'Moving it to the side that helps the firm.'),
  card('c2', 'Margin of the units', 'NPV ÷ present value of **contribution**.', '13.73 ÷ 151.64 = 9.05%.', 'Using sales receipts. Fewer units also save variable costs.'),
  card('c2', 'Lowest price straight from the plan', 'Variable cost + (outlay ÷ annuity factor + fixed costs) ÷ units.', '120 + (26.38 + 10) lakh ÷ 50,000 = 192.76.', 'Dividing the outlay by the number of years.'),
  card('c2', 'Margin of working capital', 'NPV ÷ [capital × (1 − factor of the last year)].', 'Capital 20, factor 0.6: divide by 8.', 'Forgetting that the capital comes back.'),
  card('c3', 'Room in the cost of capital', '(IRR − cost of capital) ÷ cost of capital.', '(15.24 − 10) ÷ 10 = 52%.', 'Giving the IRR itself as the margin.'),
  card('c3', 'Room in the life', '(Planned life − discounted payback) ÷ planned life.', '(5 − 4.26) ÷ 5 = 15%.', 'Using the payback period without interest.'),
  card('c3', 'All receipts one year late', 'Present value of the receipts × one-year factor − outlay.', '113.73 × 0.909 − 100 = 3.38.', 'Discounting the outlay as well.'),
  card('c4', 'Price margin after tax', 'NPV after tax ÷ present value of receipts × (1 − tax rate).', '4.25 ÷ 284.33 = 1.50%.', 'Setting an NPV after tax against receipts before tax.'),
  card('c4', 'Outlay margin after tax', 'NPV after tax ÷ (outlay − present value of the tax it saves).', '4.25 ÷ 81.05 = 5.25%.', 'Using the bare outlay.'),
  card('c4', 'Tax rate at which the NPV is nil', 'NPV without tax ÷ present value of the taxed profits.', '13.73 ÷ (10 × 3.791) = 36.22%.', 'Taxing the cash flow without taking off depreciation.'),
  card('c5', 'Scenario analysis', 'The NPV of a few whole cases, such as worst, base and best, in which all factors fit together.', 'Slump: fewer units, lower price, late builder.', 'Putting a high price and high units into one case without a reason.'),
  card('c5', 'Two changes at once', 'Multiply: receipts × (1 − a) × (1 + b). Variable costs × (1 + b).', 'Price −5%, units +20%: 0.95 × 1.20 = 1.14.', 'Adding up the two separate effects.'),
  card('c5', 'Expected NPV of the cases', 'Sum of chance × NPV. It can lie far from the base case.', '0.25 × (−31.45) + 0.5 × 13.73 + 0.25 × 31.93 = 6.98.', 'Taking the base case for the average.'),
  card('c6', 'Limits of sensitivity analysis', 'One factor at a time, no links between factors, no chances.', 'Fuel and price both follow crude oil.', 'Reading a margin of 5% as a chance of 5%.'),
  card('c6', 'Limits of scenario analysis', 'Only a few points, chosen by people. The worst case is only the worst they thought of.', 'A flood that nobody had in mind.', 'Believing that nothing worse can happen.'),
  card('c7', 'Which factor can end the project?', 'The one whose possible change is larger than its margin.', 'Margin 9%, possible 25%: danger.', 'Looking at margins alone.'),
  card('c7', 'What to do about a weak factor', 'Check the estimate, fix it by contract, insure it, share it, or keep a way out.', 'A two-year price agreement with a buyer.', 'Raising the estimate until the margin looks good.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A project has an NPV of ₹ 6 lakh. Its wages have a present value of ₹ 48 lakh, its outlay is ₹ 75 lakh. By how much may wages rise before the NPV is nil?',
    hints: ['Which sum moves?'],
    working: '6 ÷ 48 = 12.5%.',
    explanation: 'By 12.5%. Wages move, so the NPV is set against the present value of the wages.',
    choices: [
      ['8%', 'Set the NPV against the outlay.', 'The outlay stays as planned.', 'key'],
      ['11.11%', 'Divided by the wages after the rise.', 'The change is measured on the plan: 6 ÷ 48.'],
      '12.5%',
      ['4.88%', 'Set the NPV against wages and outlay together.', 'Only the wages move.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A shop plans to sell 8,000 umbrellas a year at ₹ 250 with a variable cost of ₹ 150. The outlay divided by the annuity factor is ₹ 5,00,000 a year, and fixed costs are ₹ 1,00,000 a year. By how many per cent may the units fall short before the NPV is nil?',
    hints: ['How much contribution a year is needed?'],
    working: 'Needed: 6,00,000 a year. ₹ 100 a unit: 6,000 units. (8,000 − 6,000) ÷ 8,000 = 25%.',
    explanation: 'By 25%. 6,000 umbrellas bring the contribution of ₹ 6 lakh that covers fixed costs and the outlay with its cost of capital.',
    choices: [
      ['33.33%', 'Measured the shortfall on 6,000 units.', 'The plan is 8,000 units, so this is the base.', 'key'],
      ['37.5%', 'Left out the fixed costs.', 'They have to be covered as well: 6,000 units and not 5,000.'],
      ['70%', 'Divided the money needed by the price.', 'Each umbrella brings ₹ 100, since ₹ 150 is spent on it.'],
      '25%',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A toll bridge costs ₹ 40 crore. Its receipts are worth ₹ 46 crore today. The bridge is paid for at once, but opens **one year late**, so that all receipts come one year later. The cost of capital is 10% (factor 0.909). What is the NPV now?',
    hints: ['Which of the two sums moves?'],
    working: '46 × 0.909 − 40 = 41.81 − 40 = 1.81.',
    explanation: '₹ 1.81 crore. The delay takes ₹ 4.19 crore, although every rupee of the receipts still arrives.',
    choices: [
      ['₹ 5.45 crore', 'Moved the whole NPV by a year.', 'The outlay is paid at once and does not move.', 'key'],
      ['₹ 6 crore', 'Left the NPV as planned.', 'Later receipts are worth less today.'],
      '₹ 1.81 crore',
      ['₹ 9.64 crore', 'Discounted the outlay in place of the receipts.', 'The receipts are late, not the outlay.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'After tax at 30%, a project has an NPV of ₹ 7 lakh. The present value of its power costs **before tax** is ₹ 50 lakh. The firm pays tax on other profits as well. By how much may the price of power rise before the NPV is nil?',
    hints: ['What does ₹ 1 more for power cost the firm after tax?'],
    working: '50 × 0.70 = 35. 7 ÷ 35 = 20%.',
    explanation: 'By 20%. Dearer power lowers the tax bill, so the firm bears 70 paise of each extra rupee.',
    choices: [
      ['14%', 'Set an NPV after tax against costs before tax.', 'The state bears 30% of the rise.', 'key'],
      '20%',
      ['46.67%', 'Set the NPV against the tax saved.', 'The firm bears 70%, not 30%.'],
      ['9.8%', 'Took tax off the NPV once more.', 'The NPV is already after tax. The power costs are not.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Sales receipts have a present value of ₹ 200 lakh, variable costs of ₹ 120 lakh, fixed costs and outlay together ₹ 70 lakh. A price cut of 10% would lift the units by 25%. What would the NPV be?',
    hints: ['Receipts depend on both changes, variable costs on one.'],
    working: 'Receipts: 200 × 0.9 × 1.25 = 225. Variable costs: 120 × 1.25 = 150. 225 − 150 − 70 = 5.',
    explanation: '₹ 5 lakh, half of the planned ₹ 10 lakh. The cut takes more than the extra units bring.',
    choices: [
      ['₹ 10 lakh', 'Added two separate effects: −20 and +20.', 'The extra units are also sold at the lower price.', 'key'],
      ['₹ 35 lakh', 'Left the variable costs as planned.', 'More units need more material.'],
      ['₹ 30 lakh', 'Left out the price cut.', 'Without it: 250 − 150 − 70 = 30.'],
      '₹ 5 lakh',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A board has seen margins for all factors and three scenarios. It still wants to know: “What is the chance that we lose money?” What is the best answer?',
    hints: ['Did anybody put chances on the factors?'],
    working: 'Margins are distances. Three cases are three points. A chance of loss needs chances for the inputs and very many mixtures of them.',
    explanation: 'Give the uncertain factors ranges and chances, and run a simulation. Then count the share of runs with a loss.',
    choices: [
      ['It is the smallest margin, 4%', 'Read a distance as a chance.', 'A margin says how far, not how likely.', 'key'],
      ['It is one third, since one of three cases shows a loss', 'Gave all cases the same chance.', 'Nobody said that the cases are equally likely, and other results lie between them.'],
      'Neither method shows it; a simulation with chances for each factor would',
      ['It is nil, since the base case has a positive NPV', 'Looked at the plan alone.', 'The worst case shows that a loss is possible.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: how firmly does an NPV stand?'),
  cardsLevel(T, 2, 'Cards: margins, cases, limits'),
  questionLevel(T, 3, 'recognition', 'Know the margin and the method', 10, 0.8, { templateIds: ['V11.method-for-the-question', 'V11.true-of-a-margin', 'V11.match-factor-and-sum', 'V11.margin-of-one-factor', 'V11.margin-of-the-yearly-net-cash-flow'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First margins and cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Price, units and cost', 8, 0.7, { templateIds: ['V11.lowest-price-that-still-pays', 'V11.fall-in-units-that-ends-the-npv', 'V11.factor-to-watch-when-the-price-is-fixed'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rate, life, delay and tax', 10, 0.7, { templateIds: ['V11.room-in-the-cost-of-capital', 'V11.share-of-the-life-that-may-be-lost', 'V11.npv-when-receipts-start-late', 'V11.margin-of-the-price-after-tax', 'V11.tf-tax-rate-and-life'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Cases and their average', 8, 0.7, { templateIds: ['V11.npv-of-the-worst-or-best-case', 'V11.outlay-the-average-case-can-bear', 'V11.npv-when-two-factors-move-together'], handwrittenIds: hwIds(T, 6) }),
  questionLevel(T, 8, 'complex', 'Tax shields, linked changes, advice', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Sensitivity analysis', definition: 'A test of how far one factor may move before the NPV is nil, with all others as planned. Also called what-if analysis.' },
  { term: 'Margin (sensitivity)', definition: 'The change of a factor, as a share of its planned value, that brings the NPV to nil.' },
  { term: 'Switching value', definition: 'The value of a factor at which the NPV is nil. Also called critical or break-even value.' },
  { term: 'Factor', definition: 'An input of the NPV that may turn out different: price, units, cost, outlay, life, rate or tax.' },
  { term: 'Contribution', definition: 'Sales receipts less variable costs.' },
  { term: 'Annuity factor', definition: 'Present value of ₹ 1 a year for a number of years.' },
  { term: 'Scenario', definition: 'A story of the future with a full set of figures that fit together.' },
  { term: 'Base case', definition: 'The scenario with the planned or most likely figures.' },
  { term: 'Worst case', definition: 'A scenario in which things go badly in a way that could really happen.' },
  { term: 'Expected NPV', definition: 'The average of the NPVs of all cases, each weighed with its chance.' },
  { term: 'Tax shield', definition: 'Tax saved because a cost, such as depreciation, lowers the taxed profit.' },
  { term: 'Discounted payback period', definition: 'Time until the present value of the receipts has paid back the outlay.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M2',
    unitTitle: 'Evaluation of risky proposals',
    title: 'Sensitivity and scenario analysis',
    summary: 'How far price, units, cost, net cash flow, outlay, working capital, rate, life and tax may move before the NPV is nil; switching values and ranking; margins after tax; a late start; whole scenarios and their average; two changes at once; which factor can really end a project; and what the two methods cannot show.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
