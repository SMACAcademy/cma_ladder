/**
 * K06 Cost of quality: the topic pack. The four groups and the two halves, a report over several years with its ratios,
 * sales that never come back, how much to spend, testing or not, money put into quality over its life, and what a
 * report hides.
 */
import { toDecimals } from '@/engine/math/round';
import { factorTable } from '@/engine/operations/replacement';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';

const T = 'K06';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Good quality and poor quality', oneLiner: 'Prevention and appraisal keep faults away. Internal and external failures follow from them.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'A report over several years', oneLiner: 'Set each group against the sales of its own year.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Sales that never come back', oneLiner: 'Lost buyers and scarce hours cost contribution that no ledger shows.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'How much to spend', oneLiner: 'Go on as long as the next step saves more than it costs.', links: ['c1', 'c3', 'c6'] },
  { id: 'c5', title: 'To test or not to test', oneLiner: 'A test pays above a certain share of faults, and only for those it finds.', links: ['c4'] },
  { id: 'c6', title: 'Money put into quality', oneLiner: 'Savings start slowly and last for years. Bring them to today.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'What the report hides', oneLiner: 'Changed counts, delays, moved costs and silent buyers can mislead.', links: ['c2', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Prithvi Stoves, ₹ lakh, three years. */
export const SALES = [400, 440, 500] as const;
export const REPORT = [
  { name: 'Prevention', v: [2, 5.28, 9] },
  { name: 'Appraisal', v: [6, 7.04, 6.5] },
  { name: 'Internal failure', v: [14, 12.32, 8.5] },
  { name: 'External failure', v: [18, 13.2, 7] },
] as const;
export const TOTAL = [0, 1, 2].map((y) => Math.round(REPORT.reduce((a, g) => a + (g.v[y] as number), 0) * 100) / 100) as [number, number, number];
export const SHARE = TOTAL.map((t, y) => (100 * t) / (SALES[y] as number)) as [number, number, number];
/** What year 3 would have cost at the share of year 1. */
export const SAVED = (SALES[2] * SHARE[0]) / 100 - TOTAL[2];
/** 600 stoves sent back, 30% of the buyers lost, 2 stoves each, ₹ 1,500 of contribution. */
export const LOST = 600 * 0.3 * 2 * 1500;
const d2 = (x: number) => toDecimals(x, 2);
const p1 = (x: number) => `${toDecimals(x, 1)}%`;

export const FACTORS = factorTable(10, 5);
/** 40 lakh today, 3 lakh a year, saving 8, 14, 18, 18, 18. */
export const PLAN = { price: 40, yearly: 3, saves: [8, 14, 18, 18, 18] } as const;
export const PLAN_TODAY = PLAN.saves.reduce((a, s, i) => a + (s - PLAN.yearly) * (FACTORS[i] as number), 0);

/** The two parts of the cost and their sum over the level of effort t from 0 to 1. */
const spend = (t: number) => 10 + 75 * t * t;
const fail = (t: number) => 22 + 118 * (1 - t) ** 2.2;
const curve = (f: (t: number) => number) =>
  Array.from({ length: 21 }, (_, i) => i / 20).map((t) => `${toDecimals(40 + 190 * t, 1)},${toDecimals(180 - f(t), 1)}`).join(' ');
const low = Array.from({ length: 101 }, (_, i) => i / 100).reduce((a, t) => (spend(t) + fail(t) < spend(a) + fail(a) ? t : a), 0);
const lowX = toDecimals(40 + 190 * low, 1);
const picture =
  `<svg viewBox="0 0 360 230" role="img" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor"><path d="M40 20V180H236" stroke-width="1.5"/><polyline points="${curve((t) => spend(t) + fail(t))}" stroke-width="3"/><polyline points="${curve(fail)}" stroke-width="1.5"/><polyline points="${curve(spend)}" stroke-width="1.5" stroke-dasharray="6 4"/><path d="M${lowX} ${toDecimals(180 - spend(low) - fail(low), 1)}V180" stroke-width="1" stroke-dasharray="2 3"/></g><g fill="currentColor" font-size="11"><text x="20" y="13">Cost</text><text x="244" y="77" font-weight="bold">Total</text><text x="244" y="99">Prevention, tests</text><text x="244" y="162">Failures</text><text x="${lowX}" y="196" text-anchor="middle">Lowest total</text><text x="138" y="218" text-anchor="middle">More prevention and tests</text></g></svg>`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: `A director of Prithvi Stoves reads: “Prevention rose from ₹ 2 lakh to ₹ 9 lakh. This programme has cost us ₹ 7 lakh a year.” What is the best reply?`,
    hints: ['Which other lines of the report have changed, and what happened to sales?'],
    working: `At the share of year 1, year 3 would have cost ${p1(SHARE[0])} of ₹ 500 lakh = ₹ 50 lakh. It cost ₹ ${toDecimals(TOTAL[2], 0)} lakh.`,
    explanation: `All costs of quality together were ₹ ${toDecimals(SAVED, 0)} lakh lower in year 3 than at the old share of sales. The ₹ 7 lakh is part of this sum already.`,
    choices: [
      ['It has cost ₹ 7 lakh, but the good name of the firm is worth it', 'Looked at prevention alone.', 'Failures fell by far more than prevention rose.', 'key'],
      `Total quality cost is ₹ ${toDecimals(SAVED, 0)} lakh lower than at the old share`,
      [`It has saved ₹ ${toDecimals(TOTAL[0] - TOTAL[2], 0)} lakh, the fall from year 1 to year 3`, 'Forgot that sales have grown.', 'With 25% more sales, more faults would have been expected.'],
      ['It has saved ₹ 16.5 lakh, the fall in the two failure lines', 'Left out what prevention and tests cost more.', 'The total counts, and it must be set against the sales of the year.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Prithvi Stoves could test each knob on arrival for ₹ 1.50. A faulty knob that is built in costs ₹ 100. The test finds 90% of the faulty ones. At present, 1.2% of the knobs are faulty. Should it test?',
    hints: ['What does the test save on 100 knobs, and what does it cost?'],
    working: 'For 100 knobs: cost ₹ 150. Saved: 1.2 × 90% × ₹ 100 = ₹ 108. The test would pay from 1.50 ÷ 90 = 1.67% on.',
    explanation: 'No. The test costs ₹ 150 for 100 knobs and saves ₹ 108. It would pay only if more than 1.67% were faulty. Work with the supplier may bring more.',
    choices: [
      ['Yes, since a faulty knob costs ₹ 100 and a test only ₹ 1.50', 'Compared one fault with one test.', 'About 83 knobs must be tested to meet one faulty one.', 'key'],
      ['Yes, since the test saves ₹ 120 for each 100 knobs', 'Took the test for perfect and forgot its cost.', 'It saves ₹ 108 and costs ₹ 150.'],
      'No, since 100 tests cost ₹ 150 and save only ₹ 108',
      ['No, since a test that misses one in ten is worthless', 'Asked for a perfect test.', 'It would pay well if 3% of the knobs were faulty.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A tap that drips**',
      'A tap costs ₹ 5 more if its seal is good. If the seal is bad, the plumber comes for ₹ 400, the ceiling below is wet, and the owner buys another make next time. Most firms know the ₹ 5. Few know the rest.',
      '',
      'The topic “Total quality management and ISO standards” named four groups of quality cost. They form two halves:',
      '- **Cost of good quality**, also called cost of conformance or control cost: **prevention** (training, planning, better designs, help for suppliers) and **appraisal** (tests, inspectors, testing gear).',
      '- **Cost of poor quality**, also called cost of non-conformance or failure cost: **internal failure** (scrap less its sale value, rework, second tests, stopped lines) and **external failure** (returns, free repairs, recalls, damages, lost sales).',
      '',
      'To place a doubtful item, ask two questions. Would it be spent even if no fault ever occurred? If not, **where was the fault found**? Plates with a scratch that are sold cheaply in the works shop are an internal failure. A price cut that keeps an angry buyer is an external one.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three years of a quality report',
    md: [
      'Prithvi Stoves began a programme at the end of year 1. Sales were ₹ 400, 440 and 500 lakh.',
      '',
      `**Read it as shares of sales.** The total falls from ${p1(SHARE[0])} over ${p1(SHARE[1])} to **${p1(SHARE[2])}**. Prevention rises from 0.5% to 1.8%, failures fall from 8.0% to 3.1%.`,
      '',
      `**What was saved?** At the old share, year 3 would have cost 500 × ${p1(SHARE[0])} = ₹ 50 lakh. It cost ₹ ${toDecimals(TOTAL[2], 0)} lakh. The saving is **₹ ${toDecimals(SAVED, 0)} lakh**, not the ₹ ${toDecimals(TOTAL[0] - TOTAL[2], 0)} lakh between the two totals, as sales have grown.`,
      '',
      `**What is missing?** In year 3, 600 stoves came back. The sales office reckons that 30% of these buyers will not return, that each would have bought 2 more stoves, and that a stove brings ₹ 1,500 of contribution: 600 × 30% × 2 × 1,500 = **₹ ${LOST.toLocaleString('en-IN')}**. So the true external failures are ₹ ${d2(7 + LOST / 1_00_000)} lakh and not ₹ 7 lakh.`,
    ].join('\n'),
    table: {
      caption: 'Costs of quality (₹ lakh)',
      head: ['Group', 'Year 1', 'Year 2', 'Year 3'],
      rows: [...REPORT.map((g) => [g.name, ...g.v.map(d2)]), ['**Total**', ...TOTAL.map((t) => `**${d2(t)}**`)], ['Share of sales', ...SHARE.map(p1)]],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Contribution that never arrives**',
      'Two costs of poor quality have no bill:',
      '- **Lost buyers.** Count the sales that will not come, at their **contribution** and not at their price. What is not sold need not be made.',
      '- **Scarce hours.** If the press runs day and night, each minute of rework is taken from goods that could be sold. Rework then costs its material **and** the contribution of these goods. If the press has free hours, only the material counts.',
      '',
      'Such sums belong in the quality report as an estimate, with its basis. They are **not** taken off the reported profit again: the sales are missing there already.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: picture,
    alt: 'A graph of yearly cost against effort for quality. The line for prevention and tests climbs, the line for failures falls steeply and then flattens. Their total falls first and then rises. Its lowest point is marked.',
  },
  {
    type: 'why',
    md: [
      '**Is there a best level of faults, or is zero the aim?**',
      'The graph shows the older view: beyond the lowest total, the last faults cost more to avoid than they save. So test each step: **does it save more than it costs?** The level at which both halves are equal has no special meaning.',
      '',
      'The newer view, “quality is free”, aims at **zero defects**. It says that the graph leaves out too much. If lost buyers are counted, failures are far dearer. If designs get simpler and people learn, prevention gets cheaper year by year. Then the lowest point moves to the right, close to zero faults. Where lives depend on a part, nobody asks for the lowest total at all.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Three decisions on quality',
    steps: [
      { title: 'Which level of effort?', md: 'Take the steps one by one. Go on while the saving in failures is larger than the cost of the step. A step after a good one can be a bad one.' },
      { title: 'Test or not?', md: 'Cost of a test ÷ (harm of a fault × share that the test finds) = share of faults from which the test pays. For a choice of supplier, add up price, test and the harm of the faults that slip through.' },
      { title: 'Buy into quality?', md: `A plan costs ₹ 40 lakh today and ₹ 3 lakh a year. It saves ₹ 8, 14, 18, 18 and 18 lakh. At 10%, the net sums of 5, 11, 15, 15 and 15 are worth ₹ ${d2(PLAN_TODAY)} lakh today. It pays, by ₹ ${d2(PLAN_TODAY - PLAN.price)} lakh. After one year it had looked like a loss.` },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Before you trust a quality report**',
      '- **Same items?** If returns are counted for the first time, the share jumps, and nothing has got worse.',
      '- **Same base?** Higher prices lower the share. A fall in sales raises it, as inspectors are paid all the same. Use a second measure, such as failures for each 100 units.',
      '- **Delay?** Prevention is paid now, failures fall later. A cut in training looks good for a quarter.',
      '- **Real money?** Less scrap saves cash. Free hours are worth something only when they are used. A test passed on to a supplier comes back in the price.',
      '- **Hidden faults?** If scrap is punished, it is not reported. Buyers who say nothing may have left.',
      '',
      'Then use the report. The largest failure shows where to look for causes, and the cost belongs to the place that can remove the cause. This is the work of the topic “Quality in a competitive market, and total quality management”.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Cost of good quality', 'Prevention + appraisal. Also cost of conformance or control cost.', 'A course for welders, a test bench.', 'Adding rework, which follows from a fault.'),
  card('c1', 'Cost of poor quality', 'Internal + external failure. Also cost of non-conformance.', 'Scrap, second tests, returns, lost sales.', 'Leaving out what has no bill.'),
  card('c1', 'Goods destroyed in a test', 'Appraisal. They are used up by looking for faults.', '30 helmets of 10,000 are broken on purpose.', 'Entering them as scrap.'),
  card('c1', 'Seconds sold at a lower price', 'Internal failure, if the fault was found before the sale: the price given up.', 'Scratched plates at 40% off.', 'Calling it an external failure because a buyer gets them.'),
  card('c2', 'Quality cost ratio', 'Costs of quality ÷ sales of the same year.', '₹ 31 lakh ÷ ₹ 500 lakh = 6.2%.', 'Setting two years against one base.'),
  card('c2', 'Saving against the old share', 'Old share × new sales − actual costs of quality.', '10% × 500 − 31 = ₹ 19 lakh.', 'Subtracting one year’s amount from the other’s.'),
  card('c2', 'More tests, first effect', 'Internal failures rise, external failures fall.', 'Faults are caught before the buyer meets them.', 'Taking the rise for worse work.'),
  card('c3', 'Lost buyers', 'Sales that will not come × contribution of each.', '180 buyers × 2 stoves × ₹ 1,500 = ₹ 5,40,000.', 'Using the selling price.'),
  card('c3', 'Rework on a scarce machine', 'Material + contribution of the goods that the minutes could have made.', '6 minutes of 10: 0.6 of a unit’s contribution.', 'Counting the material only.'),
  card('c3', 'Lost sales and reported profit', 'They are missing in the profit already. Show them in the quality report only.', 'Profit stays; the report adds an estimate.', 'Taking them off the profit again.'),
  card('c4', 'When to stop spending on quality', 'Before the first step that costs more than it saves.', 'Step C costs ₹ 4 lakh and saves ₹ 2 lakh: stop at B.', 'Going on because the last step paid well.'),
  card('c4', 'Lowest total quality cost', 'The level at which spending and failures add up to the least.', '155 + 80 = 235 beats 100 + 175 = 275.', 'Picking the level at which both halves are equal.'),
  card('c4', '“Quality is free”', 'The view that right work the first time saves more than it costs, so that zero defects is the aim.', 'A simpler design is cheaper to make and fails less.', 'Reading it as “prevention costs nothing”.'),
  card('c5', 'Share of faults from which a test pays', 'Cost of a test ÷ (harm of a fault × share found).', '1.80 ÷ (60 × 80%) = 3.75%.', 'Taking the test for perfect.'),
  card('c5', 'Cost of a supplier', 'Price + test + harm of the faults that slip through.', '₹ 24.50 with 5.5% faulty can beat ₹ 26.50 with 1%.', 'Choosing by the lowest price or by the fewest faults.'),
  card('c6', 'Worth of a quality programme', 'Net savings of each year × their factors, less the price of today.', 'Savings of 8, 14, 18 build up slowly.', 'Judging it after the first year.'),
  card('c6', 'Saved hours', 'Money only if pay ends or the hours are used.', 'Rework ends, monthly pay goes on.', 'Entering them as a saving in cash.'),
  card('c7', 'Why the ratio can mislead', 'Sales, prices, the list of items or the mix of goods may have changed.', 'Prices up by 20%: 6% becomes 5% without better work.', 'Praising the works for it.'),
  card('c7', 'Failures by month of making', 'Show repairs by the month in which the goods were made.', 'Phones of year 1 fail in year 2.', 'Blaming the year in which the bill comes.'),
  card('c7', 'Who should bear a failure cost in the report?', 'The place that can remove its cause.', 'Rust from the store, not the paint shop that removes it.', 'Charging the place of the repair.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A bakery spends in a month: training of bakers ₹ 12,000; tasting of each batch ₹ 18,000; burnt bread thrown away ₹ 25,000; refunds to shops ₹ 15,000; tasting of batches that were baked again ₹ 5,000. What is its cost of poor quality?',
    hints: ['Which of these would vanish if no batch ever failed?'],
    working: '25,000 + 15,000 + 5,000 = ₹ 45,000. Training 12,000 and tasting 18,000 are the cost of good quality.',
    explanation: '₹ 45,000. The second tasting is needed only because the first batch failed, so it is an internal failure.',
    choices: [
      ['₹ 40,000', 'Took the second tasting for a normal test.', 'Without the fault, nothing would be tasted twice.', 'key'],
      ['₹ 63,000', 'Added the tasting of each batch.', 'It is done whether a batch is good or bad.'],
      '₹ 45,000',
      ['₹ 25,000', 'Counted only what was thrown away.', 'Refunds and second tastings come from faults too.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Costs of quality of a toy maker were ₹ 24 lakh on sales of ₹ 300 lakh. A year later they are ₹ 25.2 lakh on sales of ₹ 360 lakh. Of the growth in sales, ₹ 30 lakh comes from higher prices alone. By how much is quality cost lower than at the old share, if the effect of the price rise is taken out?',
    hints: ['Which sales would there be at the old prices?'],
    working: 'Old share: 24 ÷ 300 = 8%. Sales at old prices: 330. 8% × 330 = ₹ 26.4 lakh. 26.4 − 25.2 = ₹ 1.2 lakh.',
    explanation: '₹ 1.2 lakh. With the full ₹ 360 lakh it would look like ₹ 3.6 lakh, but two thirds of that come from dearer toys and not from better ones.',
    choices: [
      ['₹ 3.6 lakh', 'Used sales with the price rise in them.', 'Higher prices lower the share without better work.', 'key'],
      ['₹ 4.8 lakh', 'Took the old share of all the growth in sales.', 'This is the rise one would expect. What was really spent must still be compared with it.'],
      ['₹ 2.4 lakh', 'Took 8% of the price rise.', 'This is the part of the fall that is only a matter of prices.'],
      '₹ 1.2 lakh',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A press is fully booked. Each good door needs 12 minutes on it and brings a contribution of ₹ 600. A dented door can be pressed again in 4 minutes with ₹ 30 of material and then sells for its full price. Or it can be sold as it is for ₹ 170 less. What should be done with dented doors?',
    hints: ['What are 4 minutes of the press worth?'],
    working: 'Minute of the press: 600 ÷ 12 = ₹ 50. Rework: 4 × 50 + 30 = ₹ 230. Lower price: ₹ 170.',
    explanation: 'Sell them as they are: ₹ 170 is lost, against ₹ 230 for the rework. With free hours on the press, the rework would cost only ₹ 30 and would be right.',
    choices: [
      ['Press them again, since ₹ 30 is less than ₹ 170', 'Forgot what the minutes are worth.', 'The 4 minutes could earn ₹ 200 with other doors.', 'key'],
      'Sell them as they are, since the rework really costs ₹ 230',
      ['Sell them as they are, since the rework really costs ₹ 630', 'Charged a whole door.', 'The rework takes 4 of 12 minutes, a third of a door.'],
      ['Throw them away, since a dented door blocks the press', 'Gave up a sale.', 'Sold as they are, they bring almost the full price and need no minute.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A maker of radios can test each radio at the end of the line for ₹ 8. The test finds all faults. A fault found there costs ₹ 60, a fault at the buyer ₹ 460. At present, 3% of the radios are faulty. A better soldering tool would cut this to 1% for ₹ 5 a radio. Which plan costs least for 100 radios?',
    hints: ['Four plans: neither, test only, tool only, both.'],
    working: 'Neither: 3 × 460 = ₹ 1,380. Test: 800 + 3 × 60 = ₹ 980. Tool: 500 + 1 × 460 = ₹ 960. Both: 500 + 800 + 60 = ₹ 1,360.',
    explanation: 'The tool alone: ₹ 960. With so few faults left, the test would cost ₹ 800 to save ₹ 400. Prevention has made the test too dear.',
    choices: [
      ['The test alone', 'Took the first plan that beats the present.', 'It costs ₹ 980, slightly more than the tool.', 'key'],
      ['Both the tool and the test', 'Added two good ideas.', 'Together they cost ₹ 1,360. After the tool, little is left for the test to find.'],
      'The tool alone',
      ['Neither of the two', 'Saved the money for tool and test.', 'Three faults at buyers cost ₹ 1,380.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'New moulds for ₹ 9,00,000 would last three years and save ₹ 2,50,000, ₹ 4,00,000 and ₹ 5,00,000 of scrap. The factors at 10% are 0.909, 0.826 and 0.751. What do the moulds add to the worth of the firm in money of today?',
    hints: ['Discount each saving with its own factor.'],
    working: '2,27,250 + 3,30,400 + 3,75,500 = ₹ 9,33,150. Less ₹ 9,00,000 = ₹ 33,150.',
    explanation: '₹ 33,150. This is only just worth it. Without interest it would look like ₹ 2,50,000.',
    choices: [
      ['₹ 2,50,000', 'Did not discount.', 'The largest saving comes three years from now.', 'key'],
      '₹ 33,150',
      ['₹ 52,967', 'Discounted the average saving.', 'The savings start small, and the large ones come late.'],
      ['₹ 9,33,150', 'Forgot the price of the moulds.', 'It is paid today.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: what a fault really costs'),
  cardsLevel(T, 2, 'Cards: groups, ratios, decisions'),
  questionLevel(T, 3, 'recognition', 'Which cost belongs where', 10, 0.8, { templateIds: ['K06.group-of-a-doubtful-cost', 'K06.match-the-words-of-the-report', 'K06.true-of-the-quality-report', 'K06.share-of-good-or-poor-quality'] }),
  questionLevel(T, 4, 'practice', 'First figures of the report', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Savings, tests and levels', 8, 0.7, { templateIds: ['K06.saving-against-last-years-ratio', 'K06.full-cost-of-external-failure', 'K06.level-with-the-lowest-total', 'K06.fault-rate-from-which-tests-pay'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Programmes and real savings', 10, 0.7, { templateIds: ['K06.fewer-faults-that-pay-for-the-programme', 'K06.what-kind-of-saving', 'K06.tf-lost-sales-and-buyers', 'K06.saving-against-last-years-ratio'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 7, 'medium', 'Read the trend', 10, 0.7, { templateIds: ['K06.read-the-trend', 'K06.level-with-the-lowest-total', 'K06.full-cost-of-external-failure', 'K06.fault-rate-from-which-tests-pay', 'K06.what-kind-of-saving'] }),
  questionLevel(T, 8, 'complex', 'Scarce hours, suppliers and years', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Cost of quality', definition: 'All that is spent to avoid and find faults, and all that faults cost.' },
  { term: 'Cost of conformance', definition: 'Another name for the cost of good quality: prevention and appraisal. Also called control cost.' },
  { term: 'Cost of non-conformance', definition: 'Another name for the cost of poor quality: internal and external failure. Also called failure cost.' },
  { term: 'Rework', definition: 'Putting a faulty piece right so that it can be sold.' },
  { term: 'Scrap', definition: 'Goods too faulty to be put right, counted at cost less what they still bring.' },
  { term: 'Recall', definition: 'Calling sold goods back because they may be faulty.' },
  { term: 'Seconds', definition: 'Goods with a small fault, sold at a lower price.' },
  { term: 'Quality cost ratio', definition: 'Costs of quality as a percentage of sales, or of another base such as cost of production.' },
  { term: 'Zero defects', definition: 'The aim that each piece is right the first time, with no share of faults accepted as normal.' },
  { term: 'Lost contribution', definition: 'What sales that do not take place would have earned after their variable cost.' },
  { term: 'Warranty', definition: 'A promise to put faults right free of charge for a certain time.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M2',
    unitTitle: 'Quality cost management',
    title: 'Cost of quality',
    summary: 'The four groups of quality cost and their two halves; a report over several years with its ratios; contribution lost with buyers and with scarce hours; how much to spend, when a test pays and which supplier is cheapest; a quality programme judged over its life; and what a quality report can hide.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
