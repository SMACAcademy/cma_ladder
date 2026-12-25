/**
 * F20 NPV, IRR, profitability index and discounted payback: the topic pack. One project is carried through every
 * measure that discounts, and then through the modified measures.
 */
import { toDecimals } from '@/engine/math/round';
import {
  discountedPayback, internalRate, interpolatedRate, modifiedInternalRate, modifiedNpv, netPresentValue, payback, presentValue, profitabilityIndex, pvFactors, terminalValue,
} from '@/engine/finance/investment';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F20';

const concepts: Concept[] = [
  { id: 'c1', title: 'Discounting at the required rate', oneLiner: 'The cost of capital, fitted to the risk, turns later cash into today’s money.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Net present value', oneLiner: 'Present value of the inflows less that of the outlays. Above nil, the project adds value.', links: ['c1', 'c3', 'c5'] },
  { id: 'c3', title: 'Profitability index', oneLiner: 'Present value of the inflows for each rupee of outlay. Above 1 goes with a positive NPV.', links: ['c2'] },
  { id: 'c4', title: 'Finding the internal rate of return', oneLiner: 'The rate at which NPV is nil, found from an annuity factor or by trial and interpolation.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Reading the measures together', oneLiner: 'For one ordinary project, NPV, index and IRR agree. Odd cash flows can give two IRRs.', links: ['c2', 'c4', 'c7'] },
  { id: 'c6', title: 'Discounted payback', oneLiner: 'The time in which present values recover the outlay. It still leaves out later cash.', links: ['c2'] },
  { id: 'c7', title: 'Modified IRR and modified NPV', oneLiner: 'Both state openly the rate at which inflows are reinvested until the project ends.', links: ['c4', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

export const PRESS = { outlay: 200_000, flows: [70_000, 80_000, 60_000, 50_000], rate: 10, high: 14, reinvest: 8 } as const;
const { outlay, flows, rate, high, reinvest } = PRESS;
export const FIGURES = {
  pv: presentValue(rate, flows, 3),
  npv: netPresentValue(rate, outlay, flows, 3),
  npvHigh: netPresentValue(high, outlay, flows, 3),
  index: profitabilityIndex(presentValue(rate, flows, 3), outlay),
  irr: interpolatedRate(rate, netPresentValue(rate, outlay, flows, 3), high, netPresentValue(high, outlay, flows, 3)),
  exact: internalRate(outlay, flows) as number,
  plain: payback(outlay, flows) as number,
  discounted: discountedPayback(outlay, flows, rate, 3) as number,
  end: terminalValue(flows, rate),
  mirr: modifiedInternalRate(outlay, flows, rate),
  mnpv: modifiedNpv(outlay, flows, reinvest, rate, 3),
} as const;
const F = FIGURES;
const low3 = pvFactors(rate, 4, 3);
const high3 = pvFactors(high, 4, 3);
const pvs = flows.map((x, i) => x * (low3[i] as number));
const running = pvs.map((_, i) => pvs.slice(0, i + 1).reduce((a, b) => a + b, 0));

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Suppose the press could be bought for ₹ 1,80,000. Its inflows and the rate of 10% stay as they are. What are its NPV and index?',
    conventions: ['At 10%, the inflows are worth ₹ 2,08,920 today.'],
    hints: ['Only the outlay has changed.'],
    working: 'NPV: ₹ 2,08,920 − ₹ 1,80,000 = ₹ 28,920. Index: ₹ 2,08,920 ÷ ₹ 1,80,000 = 1.16.',
    explanation: 'A saving of ₹ 20,000 today adds ₹ 20,000 to NPV. The index rises to 1.16.',
    choices: [
      ['₹ 28,920 and 0.16', 'Divided NPV by the outlay for the index.', 'The index has the whole present value of the inflows above the line.', 'key'],
      '₹ 28,920 and 1.16',
      ['₹ 27,100 and 1.15', 'Discounted the saving for a year.', 'The press is paid for now, so the saving is worth all of ₹ 20,000.'],
      ['₹ 8,920 and 1.16', 'Left NPV at its old figure.', 'NPV rises by the fall in the outlay.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The cost of capital of Sona Press goes up from 10% to 13%. What happens to its IRR of about 12.2% and to the decision?',
    hints: ['What goes into the IRR?'],
    working: 'The IRR depends on the cash flows alone. It was above the cost of capital, and is now below it.',
    explanation: 'The IRR stays at about 12.2%. The press should now be turned down, as NPV at 13% is negative.',
    choices: [
      ['The IRR falls, and the press is still accepted', 'Let the cost of capital into the IRR.', 'The IRR is worked out from the flows alone.', 'key'],
      ['The IRR rises by 3 points, and the press is accepted', 'Added the change to the IRR.', 'The IRR is worked out from the flows alone.'],
      'The IRR stays the same, and the press is now rejected',
      ['The IRR stays the same, and the press is still accepted', 'Forgot to compare the IRR with the new cost.', 'At 13%, the money costs more than the press earns.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One question, four measures**',
      'A project takes money now and gives money back over some years. Is it worth it? You cannot just add up the cash, because ₹ 1 next year is worth less than ₹ 1 today. So first bring every flow back to today with a **present value factor**: 1 ÷ (1 + rate)ⁿ.',
      '',
      'The rate is the return that lenders and owners expect for a project of this risk. It is often the company’s weighted average cost of capital. Then four measures can be read from the same figures:',
      '- **Net present value (NPV)**: value of the inflows today, less the outlay. Accept if it is above nil.',
      '- **Profitability index**: value of the inflows today ÷ the outlay. Accept if it is above 1. (If someone gives you NPV ÷ the outlay, that is the index less 1, and its test is nil.)',
      '- **Internal rate of return (IRR)**: the rate that brings NPV to nil. Accept if it is above the cost of capital.',
      '- **Discounted payback**: the years needed to recover the outlay in today’s money. Accept if it is within the limit the company has set.',
      '',
      'In sums, the outlay is taken as paid now and each year’s cash as coming at the end of the year, unless you are told otherwise. Factors usually come from a table with three decimals. They are rounded, so your last few rupees may differ from a computer’s.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a press for Sona Press Ltd',
    md: [
      `The press costs ${r(outlay)}. Its after-tax inflows are in the table. The cost of capital is ${rate}%.`,
      '',
      `**NPV** = ${r(F.pv)} − ${r(outlay)} = **${r(F.npv)}**. It is above nil, so the press adds value.`,
      `**Index** = ${r(F.pv)} ÷ ${r(outlay)} = **${toDecimals(F.index, 2)}**.`,
      `**Discounted payback**: after 3 years, ${r(running[2] as number)} is back, and ${r(outlay - (running[2] as number))} is still missing. Year 4 brings ${r(pvs[3] as number)}. So the payback is 3 + ${n(outlay - (running[2] as number))} ÷ ${n(pvs[3] as number)} = **${toDecimals(F.discounted, 2)} years**. Without discounting it would be ${toDecimals(F.plain, 2)} years.`,
    ].join('\n'),
    table: {
      caption: `The press at ${rate}% and at ${high}%`,
      head: ['Year', 'Inflow (₹)', `Factor ${rate}%`, 'Present value (₹)', 'Running total (₹)', `Factor ${high}%`, 'Present value (₹)'],
      rows: flows.map((x, i) => [String(i + 1), n(x), toDecimals(low3[i] as number, 3), n(pvs[i] as number), n(running[i] as number), toDecimals(high3[i] as number, 3), n(x * (high3[i] as number))]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Finding the IRR',
    steps: [
      { title: 'Equal inflows: use the annuity factor', md: 'At the IRR, outlay = yearly cash × annuity factor. So the factor is outlay ÷ yearly cash. Look along the row for the life of the project until you meet it. A project of ₹ 3,79,100 that brings in ₹ 1,00,000 for 5 years needs a factor of 3.791, which stands under 10%.' },
      { title: 'Unequal inflows: try two rates', md: `Find a rate with NPV above nil and one with NPV below nil. For the press, NPV is ${r(F.npv)} at ${rate}%. At ${high}% the inflows are worth only ${r(outlay + F.npvHigh)}, so NPV is −${r(-F.npvHigh)}.` },
      { title: 'Interpolate', md: `NPV falls by ${n(F.npv)} + ${n(-F.npvHigh)} = ${n(F.npv - F.npvHigh)} over ${high - rate} points. To reach nil it must fall by ${n(F.npv)}. So IRR = ${rate} + ${n(F.npv)} ÷ ${n(F.npv - F.npvHigh)} × ${high - rate} = **${toDecimals(F.irr, 2)}%**.` },
      { title: 'Know that it is an estimate', md: `NPV falls along a curve, and you have drawn a straight line. A computer gives ${toDecimals(F.exact, 2)}%. The closer the two trial rates, the smaller the error. A different pair of rates gives a slightly different answer, so always show the pair you used.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**When do the measures agree?**',
      'Draw NPV against the rate, for one outlay now and inflows later. The line starts high and falls. It crosses nil at the IRR. So at any cost of capital below the IRR, NPV is above nil and the index is above 1. For **one project by itself**, the three always give the same verdict.',
      '',
      'They can part company in two cases:',
      '- **Flows that change sign more than once**, as when a mine must be closed at a cost. NPV may cross nil twice, and there are two IRRs. Then use NPV.',
      '- **A choice between projects.** The higher IRR may belong to the project with the lower NPV. That is a topic of its own.',
      '',
      '**Two finer points on NPV**',
      '- If the rate changes from year to year, pass each inflow back through every year at the rate of that year: ÷ 1.10, then ÷ 1.12, and so on.',
      '- If part of the outlay is paid later, discount that part too. The index is then the present value of the inflows ÷ the present value of all outlays.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Modified measures: what happens to the inflows?',
    md: [
      'Comparing projects by IRR treats each inflow as if it went on earning the IRR until the end. NPV treats it as earning the cost of capital. The modified measures state the reinvestment rate openly. They work in two steps.',
      '',
      `**Step 1.** Carry each inflow to the end of the last year at the reinvestment rate. This is the **terminal value**. The inflow of year 1 grows for 3 years and not for 4. At ${rate}%, the table gives ${r(F.end)}.`,
      `**Step 2, modified IRR.** At what rate does ${r(outlay)} grow to ${r(F.end)} in 4 years? The ratio is ${toDecimals(F.end / outlay, 4)}. Its fourth root (take the square root twice) is ${toDecimals(1 + F.mirr / 100, 4)}, so the rate is **${toDecimals(F.mirr, 2)}%**. It lies between the cost of capital and the IRR.`,
      'If more money goes out in later years, first bring those outlays to today, at the rate at which they are financed. The ratio is then the terminal value of the inflows ÷ the present value of all outlays.',
      `**Step 2, modified NPV.** Bring the terminal value back at the cost of capital and take off the outlay. If inflows can earn only ${reinvest}%, the terminal value is ${r(terminalValue(flows, reinvest))}. Then modified NPV = ${r(terminalValue(flows, reinvest))} × ${toDecimals(low3[3] as number, 3)} − ${r(outlay)} = **${r(F.mnpv)}**.`,
    ].join('\n'),
    table: {
      caption: `Terminal value at ${rate}%`,
      head: ['Year', 'Inflow (₹)', 'Years of growth', 'Growth', 'Value at the end (₹)'],
      rows: flows.map((x, i) => [String(i + 1), n(x), String(3 - i), String(Number(toDecimals(1.1 ** (3 - i), 3))), n(x * 1.1 ** (3 - i))]),
    },
  },
  {
    type: 'why',
    md: [
      '**Why does a positive NPV make owners richer?**',
      `Suppose Sona Press borrowed all of the ${r(outlay)} at ${rate}% and paid it back from the inflows. The lender would be paid in full, with interest. Something would be left at the end, and it would be worth ${r(F.npv)} today.`,
      'That is what NPV measures: the gain after everyone who supplied money has had the return they wanted. It is in rupees, so it says how much. An IRR says how fast. A fast return on a small sum may add less than a slower one on a large sum. This is why NPV comes first when the measures disagree.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Present value factor', '1 ÷ (1 + rate)ⁿ: the value today of ₹ 1 received at the end of year n.', '10%, year 2: 1 ÷ 1.21 = 0.826.', 'Using the factor of year 1 for cash received today, or for every year.'),
  card('c1', 'Which rate is used to discount a project?', 'The return that suppliers of money expect for its risk. Often the weighted average cost of capital.', 'Riskier projects take a higher rate.', 'Using the interest rate of the loan taken for the project.'),
  card('c1', 'Discounting when the rate changes each year', 'Divide by (1 + rate) of every year the cash waits through.', 'Year 2 cash at 10%, then 12%: ÷ (1.10 × 1.12).', 'Using the last year’s rate for all the years.'),
  card('c2', 'Net present value (NPV)', 'Present value of inflows − present value of outlays. Accept if it is above nil.', `${r(F.pv)} − ${r(outlay)} = ${r(F.npv)}.`, 'Stopping at the present value of the inflows.'),
  card('c2', 'NPV of level cash with an end value', 'Yearly cash × annuity factor + end value × factor of the last year − outlay.', 'Scrap in year 5 takes the single factor for year 5.', 'Using the annuity factor for the scrap.'),
  card('c2', 'What an NPV of nil means', 'The project gives investors just the return they require.', 'IRR is then equal to the cost of capital.', 'Saying that the project earns nothing.'),
  card('c3', 'Profitability index', 'Present value of inflows ÷ present value of outlays. Accept if it is above 1. Also called the benefit-cost ratio.', `${n(F.pv)} ÷ ${n(outlay)} = ${toDecimals(F.index, 2)}.`, 'Dividing NPV by the outlay. That gives the index less 1.'),
  card('c3', 'From index and NPV to the outlay', 'Outlay = NPV ÷ (index − 1).', 'NPV ₹ 60,000, index 1.20: ₹ 60,000 ÷ 0.20 = ₹ 3,00,000.', 'Dividing NPV by the index itself.'),
  card('c4', 'Internal rate of return (IRR)', 'The discount rate at which NPV is nil. Accept if it is above the cost of capital.', `About ${toDecimals(F.irr, 1)}% for the press, against ${rate}%.`, 'Thinking that the cost of capital goes into its calculation.'),
  card('c4', 'IRR by interpolation', 'Lower rate + NPV at lower rate ÷ (fall in NPV between the rates) × (gap between the rates).', `${rate} + ${n(F.npv)} ÷ ${n(F.npv - F.npvHigh)} × ${high - rate} = ${toDecimals(F.irr, 2)}%.`, 'Taking one NPV from the other without noticing that the second is negative.'),
  card('c4', 'IRR with equal yearly inflows', 'Find the annuity factor equal to outlay ÷ yearly inflow, and read off its rate.', '₹ 3,79,100 ÷ ₹ 1,00,000 = 3.791: 10% for 5 years.', 'Dividing the inflow by the outlay.'),
  card('c5', 'Do NPV, index and IRR agree on one project?', 'Yes, if it has one outlay now and inflows later.', 'NPV above nil, index above 1 and IRR above the cost of capital go together.', 'Expecting the same when projects are ranked against each other.'),
  card('c5', 'When a project may have two IRRs', 'When its cash flows change sign more than once.', 'Outlay, inflows, then a payment to restore the land. Use NPV.', 'Choosing the IRR that suits the project.'),
  card('c6', 'Discounted payback', 'Add up present values until they reach the outlay. Take a part of the last year in proportion.', `3 + ${n(outlay - (running[2] as number))} ÷ ${n(pvs[3] as number)} = ${toDecimals(F.discounted, 2)} years.`, 'Dividing by the undiscounted inflow of that year.'),
  card('c6', 'What discounted payback leaves out', 'All cash that comes after the outlay is recovered.', 'A project that pays late but well looks poor.', 'Treating the shortest payback as the highest NPV.'),
  card('c7', 'Modified IRR', '(Terminal value of the reinvested inflows ÷ outlay), to the power 1/n, less 1.', `${n(F.end)} ÷ ${n(outlay)}: fourth root ${toDecimals(1 + F.mirr / 100, 4)}, or ${toDecimals(F.mirr, 2)}%.`, 'Letting the inflow of year 1 grow for n years. It grows for n − 1.'),
  card('c7', 'Modified IRR when money goes out in more than one year', '(Value of all inflows at the end ÷ value of all outlays today), to the power 1/n, less 1.', 'Outlays: at the financing rate. Inflows: at the reinvestment rate.', 'Taking a later outlay off the inflows of its year. Outlays and inflows have a rate each.'),
  card('c7', 'Modified NPV', 'Terminal value at the reinvestment rate × factor at the cost of capital − outlay.', `${n(terminalValue(flows, reinvest))} × 0.683 − ${n(outlay)} = ${n(F.mnpv)}.`, 'Using one rate for both jobs when two are given.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Project A has an NPV of ₹ 40,000 and Project B of −₹ 15,000. Neither affects the other. A company can take both, one or none. What gives its owners the most value?',
    hints: ['NPVs of separate projects can be added.'],
    working: 'A alone adds ₹ 40,000. Both together add ₹ 25,000. B alone takes away ₹ 15,000.',
    explanation: 'Taking A alone. NPVs add up, and B would take ₹ 15,000 of the gain away.',
    choices: [
      ['Both, as together they add ₹ 25,000', 'Accepted a total above nil.', 'A alone adds more than the two together.', 'key'],
      ['Both, as together they add ₹ 55,000', 'Dropped the minus sign.', 'B has a negative NPV.'],
      'A alone, as it adds ₹ 40,000',
      ['Neither, as one of the two loses value', 'Let one project decide the other.', 'They do not affect each other, so each is judged alone.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A project has an NPV of ₹ 6,000 at 12% and ₹ 2,000 at 14%. It has one outlay now and inflows later. Taking NPV to keep falling in the same straight line, what is its IRR?',
    hints: ['How much does NPV fall for each point? How far is it still from nil?'],
    working: 'NPV falls by ₹ 4,000 over 2 points, or ₹ 2,000 a point. From ₹ 2,000 at 14%, it needs 1 more point.',
    explanation: 'About 15%. Both trial NPVs are positive, so the IRR lies above both rates.',
    choices: [
      ['13.5%', 'Added the two NPVs, as if the second were negative.', 'Both are positive, so nil does not lie between the two rates.', 'key'],
      ['13%', 'Took the middle of the two rates.', 'NPV is ₹ 4,000 there and not nil.'],
      '15%',
      ['17%', 'Took the whole fall from 12% to begin at 14%.', 'At 14%, only ₹ 2,000 is left, which is 1 point.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'All the cash of a project comes in one sum, at the end of its last year. How do its IRR and its modified IRR compare?',
    conventions: ['There is one outlay, paid now.'],
    hints: ['Which inflows are there to reinvest?'],
    working: 'The two rates differ only in what early inflows earn. Here there are no early inflows.',
    explanation: 'They are equal. The terminal value is the one inflow, whatever the reinvestment rate.',
    choices: [
      ['The modified IRR is lower, as it always must be', 'Turned a common result into a rule.', 'It is lower only if inflows are reinvested at less than the IRR.', 'key'],
      ['The modified IRR is higher, as the sum comes late', 'Took waiting for a gain.', 'Both rates allow for the same years of waiting.'],
      'The two are equal, as nothing is reinvested',
      ['They cannot be compared without a cost of capital', 'Asked for a rate that is not needed.', 'No inflow is reinvested, so the rate plays no part.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A company accepts projects that recover their outlay in present values within 4 years. Project K recovers it in 3.6 years. A closing payment is due in year 6, worth ₹ 90,000 today. At the end of year 4 the running total of present values, after the outlay, is ₹ 60,000. Years 5 and 6 bring in nothing more. What is right?',
    hints: ['What is the NPV over the whole life?'],
    working: 'NPV = ₹ 60,000 − ₹ 90,000 = −₹ 30,000.',
    explanation: 'Reject it. Discounted payback stops before the closing payment. NPV counts it and is −₹ 30,000.',
    choices: [
      ['Accept it, as 3.6 years is within the limit', 'Stopped at the payback.', 'The payback does not see the payment in year 6.', 'key'],
      ['Accept it, as NPV is ₹ 60,000 at the end of year 4', 'Took the running total for the NPV.', 'The life is not over until the closing payment is made.'],
      'Reject it, as its NPV is −₹ 30,000',
      ['Reject it, as its payback should be nearer to 6 years', 'Set a rule that does not exist.', 'A shorter payback is no fault. The payment after it is.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A company gets ₹ 1,00,000 from a customer now and must do work that costs it ₹ 1,20,000 at the end of the year. The IRR of these flows is 20%. Its cost of capital is 15%. Should it take the order, on these figures?',
    conventions: ['There are no other flows. Ignore tax.'],
    hints: ['Work out NPV at 15%. Who is lending to whom?'],
    working: 'NPV at 15%: ₹ 1,00,000 − ₹ 1,20,000 ÷ 1.15 = −₹ 4,348.',
    explanation: 'No. The cash comes first, so this is like borrowing at 20%. When the inflow comes before the outflow, a high IRR is bad.',
    choices: [
      ['Yes, as the IRR of 20% is above 15%', 'Used the rule for an outlay followed by inflows.', 'Here the inflow comes first, and 20% is what the money costs.', 'key'],
      ['Yes, as the cash comes in before it is spent', 'Took early cash as enough.', 'It has to be worth more than the later payment, and it is not.'],
      'No, as NPV at 15% is negative',
      ['No, as the IRR should be below nil', 'Set a rule that does not exist.', 'At a cost of 25%, NPV would be positive and the order worth taking.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what is the project worth today?'),
  cardsLevel(T, 2, 'Cards: NPV, index, IRR and payback'),
  questionLevel(T, 3, 'recognition', 'What does the figure say?', 10, 0.8, {
    templateIds: ['F20.what-a-figure-says', 'F20.what-a-change-does-to-npv', 'F20.match-terms', 'F20.true-npv-and-index', 'F20.tf-discounted-payback'],
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['F20.npv-of-uneven-flows', 'F20.index-from-npv', 'F20.irr-from-the-annuity-factor', 'F20.outlay-recovered-in-present-values'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 5, 'guided', 'End values, index and discounted payback', 8, 0.7, {
    templateIds: ['F20.npv-of-level-flows-and-end-value', 'F20.yearly-cash-that-just-pays', 'F20.outlay-from-index-and-npv', 'F20.discounted-payback-in-years'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Finding and reading the IRR', 10, 0.7, {
    templateIds: ['F20.irr-between-two-trial-rates', 'F20.irr-from-the-annuity-factor', 'F20.three-statements-irr', 'F20.reading-npv-at-many-rates'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Reinvested inflows', 8, 0.7, {
    templateIds: ['F20.modified-npv', 'F20.modified-irr', 'F20.modified-irr-with-a-later-outlay', 'F20.reading-npv-at-many-rates'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Present value', definition: 'What a sum received or paid later is worth today, at a given rate.' },
  { term: 'Discount factor', definition: 'The present value of ₹ 1 due at the end of a given year; also called the present value factor.' },
  { term: 'Annuity factor', definition: 'The present value of ₹ 1 a year for a number of years: the sum of the yearly factors.' },
  { term: 'Net present value', definition: 'The present value of a project’s inflows less the present value of its outlays.' },
  { term: 'Profitability index', definition: 'The present value of the inflows divided by the present value of the outlays; also called the benefit-cost ratio.' },
  { term: 'Internal rate of return', definition: 'The discount rate that brings a project’s net present value to nil.' },
  { term: 'Interpolation', definition: 'Estimating a value between two known results by taking the change between them as a straight line.' },
  { term: 'Discounted payback period', definition: 'The time in which the present values of the inflows add up to the outlay.' },
  { term: 'Terminal value', definition: 'The value of all inflows at the end of a project’s life, after each has been reinvested until then.' },
  { term: 'Modified internal rate of return', definition: 'The yearly rate at which the outlay would grow to the terminal value of the inflows.' },
  { term: 'Conventional cash flows', definition: 'One or more outlays at the start, followed only by inflows, so that the sign changes once.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M5',
    unitTitle: 'Capital budgeting',
    title: 'NPV, IRR, profitability index and discounted payback',
    summary:
      'Bringing the cash of a project back to today: net present value, the profitability index, the internal rate of return by annuity factor and by interpolation, discounted payback, and the modified measures that state what the inflows earn when they are reinvested.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
