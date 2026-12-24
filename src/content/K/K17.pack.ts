/**
 * K17 Product life cycle costing: the topic pack. The phases, cost that is settled long before it is paid, price and
 * volume over the life, design and date, one statement for all years, the way out, and the value of time.
 */
import { toDecimals } from '@/engine/math/round';
import { lifeResult, runningTotals, turnsPositive } from '@/engine/strategic/lifeCycle';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';

const T = 'K17';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'The phases of a product’s life', oneLiner: 'Development, introduction, growth, maturity, decline and closing down, each with its own cost and profit.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Settled early, paid later', oneLiner: 'The design settles most of the life cost while little has been paid.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Price and volume over the life', oneLiner: 'Judge a price plan by what all years bring together: start high, start low or stay level.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'Design, date and length of life', oneLiner: 'A dearer design or extra staff can pay if repairs fall or the launch stays on time.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'One statement for all years', oneLiner: 'Development, all phases and the last costs in one sum show whether a product pays.', links: ['c1', 'c7'] },
  { id: 'c6', title: 'Withdraw or give it new life', oneLiner: 'Go on as long as a product brings more than the cost that would end with it.', links: ['c5', 'c3'] },
  { id: 'c7', title: 'Last costs and the value of time', oneLiner: 'Closing down must be earned early, and late money is worth less than early money.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Tarini Toys plans a talking map. Amounts in ₹ lakh, units in thousands. */
export const MAP = {
  before: 90, after: 14,
  phases: [
    { units: 5, price: 20, variable: 12, other: 50 },
    { units: 20, price: 18, variable: 11, other: 45 },
    { units: 30, price: 15, variable: 10, other: 60 },
    { units: 10, price: 13, variable: 10, other: 12 },
  ],
} as const;
export const LIFE = lifeResult(MAP.before, MAP.phases, MAP.after);
export const PROFITS = MAP.phases.map((p) => p.units * (p.price - p.variable) - p.other);
export const FLOWS = [-MAP.before, ...PROFITS, -MAP.after];
export const TOTALS = runningTotals(FLOWS);
const NAMES = ['Introduction', 'Growth', 'Maturity', 'Decline'];
const sg = (x: number) => (x < 0 ? `−${-x}` : String(x));
/** Value today at 10% if each phase were one year; development now, last costs in year 5. */
export const FACTORS = [0.909, 0.826, 0.751, 0.683, 0.621] as const;
export const TODAY = -MAP.before + PROFITS.reduce((a, p, i) => a + p * (FACTORS[i] ?? 0), 0) - MAP.after * FACTORS[4];

const curve =
  '<svg viewBox="0 0 360 200" role="img" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor"><path d="M40 170H345M40 170V20" stroke-width="1"/><path d="M40 168C70 80 100 48 150 42S300 32 335 30" stroke-width="2.5"/><path d="M40 168C100 162 130 150 170 128S290 50 335 30" stroke-width="2" stroke-dasharray="6 4"/><path d="M130 170V30" stroke-width="1" stroke-dasharray="2 4"/></g><g fill="currentColor" font-size="11"><text x="160" y="36">Settled cost</text><text x="215" y="118">Paid cost</text><text x="52" y="186">Design</text><text x="180" y="186">Making, selling, service</text><text x="4" y="16">Share of life cost</text></g></svg>';

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The report on the talking map for its growth phase shows a profit of ₹ 95 lakh. The sales head asks for a bonus, as “the map has earned its development of ₹ 90 lakh back”. Is this right?',
    conventions: ['Before the growth phase, the introduction brought a loss of ₹ 10 lakh.'],
    hints: ['Keep a running total from the start.'],
    working: '−90 − 10 + 95 = −₹ 5 lakh at the end of the growth phase.',
    explanation: 'Not yet. ₹ 5 lakh are still missing at the end of the growth phase. The maturity brings them.',
    choices: [
      ['Yes, since ₹ 95 lakh is more than ₹ 90 lakh', 'Forgot the loss of the introduction.', 'The map had cost ₹ 100 lakh by the time growth began.', 'key'],
      'No, since ₹ 5 lakh are still missing',
      ['No, since development is never earned back', 'Took development for lost money.', 'A good product earns it back, and more.'],
      ['Yes, since development was charged to earlier years', 'Followed the books and not the life.', 'In which year a cost was booked does not matter for the life.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In its decline, the talking map brings a contribution of ₹ 30 lakh. ₹ 12 lakh of fixed cost would end with it. It is also charged with ₹ 25 lakh of the firm’s general overhead. Should the firm stop making it now?',
    hints: ['What would the firm really save?'],
    working: '₹ 30 lakh − ₹ 12 lakh = ₹ 18 lakh more with the map than without it.',
    explanation: 'No. Without the map the firm would lose ₹ 18 lakh, since the general overhead stays.',
    choices: [
      ['Yes, it makes a loss of ₹ 7 lakh', 'Counted the general overhead as saved.', 'The ₹ 25 lakh would have to be borne by other products.', 'key'],
      ['Yes, sales will never rise again', 'Took falling sales for a reason to stop.', 'As long as it brings more than it causes, it helps the firm.'],
      'No, it still brings ₹ 18 lakh a year',
      ['No, it still brings ₹ 30 lakh a year', 'Forgot the cost that ends with it.', '₹ 12 lakh would be saved by stopping.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A mango tree costs money before it bears**',
      'You buy the plant, water it for five years, then pick mangoes for twenty, and at last pay for having it cut down. Nobody would judge the tree by its third year. A product is the same. **Product life cycle costing** puts all its years into one statement:',
      '- **before the sale:** research, design, tests, tools, launch,',
      '- **during the sale:** making, selling, repairs under guarantee,',
      '- **after the sale:** spare parts, taking back old units, clearing the line.',
      '',
      'Yearly accounts cut this life into slices and mix it with other products. The life view asks instead: **does this product earn back all that it causes?**',
      '',
      '**The phases differ.** In the **introduction**, sales are few and a loss is normal. In the **growth**, sales jump, unit cost falls and rivals appear. In the **maturity**, sales are high but flat, and price is under pressure. In the **decline**, sales fall, and the firm plans its way out.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a talking map',
    md: [
      `Tarini Toys plans a talking map for children. Development costs ₹ ${MAP.before} lakh. Closing down and taking back old maps will cost ₹ ${MAP.after} lakh. The table gives units in thousands, price and variable cost in hundreds of rupees, so units × rupees come out in ₹ lakh.`,
      '',
      `The four phases bring ${PROFITS.map(sg).join(' + ').replace('−10', '(−10)')} = ₹ ${PROFITS.reduce((a, b) => a + b, 0)} lakh. Less ${MAP.before} and ${MAP.after}, the **life profit is ₹ ${LIFE.profit} lakh**, or ${toDecimals((100 * LIFE.profit) / LIFE.sales, 1)}% of sales of ₹ ${LIFE.sales} lakh. The best report, that of the maturity, would have shown ${toDecimals((100 * (PROFITS[2] ?? 0)) / 450, 0)}%.`,
      '',
      `Running total (₹ lakh): ${TOTALS.map(sg).join(', ')}. The money is back only in phase ${turnsPositive(FLOWS)}, the maturity.`,
    ].join('\n'),
    table: {
      caption: 'Plan for the life (₹ lakh)',
      head: ['Phase', 'Units (’000)', 'Price (₹ ’00)', 'Variable (₹ ’00)', 'Other cost', 'Profit'],
      rows: MAP.phases.map((p, i) => [NAMES[i] ?? '', String(p.units), String(p.price), String(p.variable), String(p.other), sg(PROFITS[i] ?? 0)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  { type: 'diagram', svg: curve, alt: 'Two rising curves of the share of life cost. The curve of settled cost rises steeply during design and is then nearly flat. The curve of paid cost stays low during design and rises evenly later. Both meet at the end.' },
  {
    type: 'why',
    md: [
      '**Why look so early?**',
      'With the last line of the drawing, 70 to 85% of the life cost is often settled: which parts, which tools, how many steps, how often it breaks. This is **committed cost**. Hardly any of it is **incurred** or paid. Cost control that starts with production works on the small rest.',
      '',
      'So a dearer design can be the cheaper product. A better hinge for ₹ 6 lakh pays if it saves 3,000 repairs at ₹ 300 each. And a month that is saved before the launch can be worth more than a budget that is kept: early buyers pay the best price, and the first in the market shapes it.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Which price plan fits?',
      head: ['Plan', 'How it runs', 'Fits when'],
      rows: [
        ['Skimming', 'High at first, lower later', 'New, hard to copy, few units at first, eager buyers'],
        ['Penetration', 'Low from the start', 'Easy to copy, cost falls with volume, buyers follow each other'],
        ['One price for the life', 'Life cost ÷ life units, plus profit', 'Contracts and catalogues that run for years'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Working on a life cycle question',
    steps: [
      { title: 'Draw the time line', md: 'Before the first sale, each year or phase, after the last sale. Put every cost at its place.' },
      { title: 'Work out each year', md: 'Units × (price − variable cost) − fixed cost that belongs to the product. Repairs follow the units sold with a delay.' },
      { title: 'Add up the life', md: 'Take off development and the last costs. Leave out general overhead that would be there anyway.' },
      { title: 'Bring in time, if a rate is given', md: `Multiply by the factors. If each phase of the map were a year, its life would be worth ₹ ${toDecimals(TODAY, 2)} lakh today at 10%, and not ₹ ${LIFE.profit} lakh.` },
      { title: 'Decide and look round', md: 'Compare the choices, then name what the figures leave out: rivals, the cost to users, the deepest point of the cash curve, safety.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The way out**',
      'Each year ask one question: does the product bring more **contribution** than the fixed cost that would **end with it**? If so, it stays. A share of general overhead is no reason to stop.',
      '',
      'A **relaunch** gives new life through new uses, new buyers or a better version. Count only the **extra** units, and take off what the firm’s other products lose. This loss is called **cannibalisation**. A firm that spends little on an old product and takes its cash is **harvesting** it.',
      '',
      '**Limits.** Phases are clear only in looking back. Sales and prices of later years are guesses, so show what happens if they are 10% lower. A firm that believes too firmly in the decline may cause it by ending its advertising.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Product life cycle costing', 'Collecting all costs and sales of one product over all its years, from the first idea to the last cost after the sale.', 'A talking map from its first sketch to the last map taken back.', 'Looking at the years of sale only.'),
  card('c1', 'Introduction', 'Few sales, heavy launch cost, often a loss.', 'A globe that sold 900 units in half a year.', 'Taking the first loss as a sign of failure.'),
  card('c1', 'Growth', 'Sales rise fast, unit cost falls, rivals enter.', '4,000, then 11,000, then 26,000 units.', 'Building capacity as if growth had no end.'),
  card('c1', 'Maturity', 'High, nearly flat sales, pressure on the price. Cost control matters most.', 'Pressure cookers, wall clocks.', 'Starting a price war that all rivals join.'),
  card('c1', 'Decline', 'Sales fall year after year. Spend little and plan the end.', 'Ink ribbons, photo albums.', 'Dropping a product that still brings cash.'),
  card('c2', 'Committed cost', 'Cost that a decision has settled, although it is paid later.', 'A drawing that needs nine screws settles nine screws in each unit.', 'Mixing it up with incurred cost.'),
  card('c2', 'Incurred cost', 'Cost already caused by work that has been done.', 'Salaries of the designers up to today.', 'Starting cost control when it begins to rise.'),
  card('c3', 'Price skimming', 'Start with a high price and come down later.', 'A new purifier for hospitals first, for homes later.', 'Using it for a product that anyone can copy.'),
  card('c3', 'Penetration pricing', 'Start with a low price to win many buyers early.', 'An app that friends use together.', 'Using it when the plant can make only a few units.'),
  card('c3', 'Price that earns a profit on life sales', 'Life cost of one unit ÷ (1 − profit as a share of sales).', '₹ 800 ÷ 0.80 = ₹ 1,000.', 'Adding 20% to the cost.'),
  card('c4', 'On time or on budget?', 'Compare extra development cost with sales and price lost by a late start.', '₹ 10 lakh of extra staff against ₹ 45 lakh of lost sales.', 'Looking at the budget only.'),
  card('c4', 'Dearer design', 'Pays if savings in making and repairs over all units exceed its extra cost.', '20,000 units × ₹ 60 against ₹ 8 lakh.', 'Counting the units of one year.'),
  card('c5', 'Life statement', 'Sales of all phases less development, phase costs and last costs.', '₹ 193 lakh − 90 − 14 = ₹ 89 lakh.', 'Adding up yearly percentages.'),
  card('c5', 'Repairs under guarantee', 'Units sold in each year × the rate for their age × cost of a repair.', 'Year 3: units of year 3 and of year 2.', 'Taking the units of the same year only.'),
  card('c5', 'Year in which the money is back', 'The first year in which the running total is no longer negative.', '−90, −100, −5, +85.', 'Taking the first year with a profit.'),
  card('c6', 'When to stop', 'When contribution falls below the fixed cost that would end with the product.', '₹ 30 lakh against ₹ 12 lakh: go on.', 'Counting general overhead as saved.'),
  card('c6', 'Cannibalisation', 'New sales that take the place of the firm’s own other sales.', '20% of the new packs replace old packs.', 'Counting all new sales as a gain.'),
  card('c6', 'Harvesting', 'Taking the cash of an old product while spending little on it.', 'No more advertising, spares for loyal buyers.', 'Doing it to a product that could still grow.'),
  card('c7', 'Last costs', 'Closing the line, taking back units, spare parts. All units sold must carry them.', '25% of units back at ₹ 80 = ₹ 20 for each unit sold.', 'Dividing by the units that come back.'),
  card('c7', 'Working capital in a life', 'It goes out at the start and comes back at the end, but later money is worth less.', '₹ 20 lakh back in year 4 × 0.683.', 'Forgetting that it comes back.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A board game costs ₹ 6 lakh to develop. It sells 10,000 copies at ₹ 400 with a variable cost of ₹ 250. Storing and pulping the unsold rest costs ₹ 1 lakh at the end. What is the life profit?',
    hints: ['Contribution of all copies, less what is paid once.'],
    working: '10,000 × ₹ 150 = ₹ 15 lakh. Less ₹ 6 lakh and ₹ 1 lakh = ₹ 8 lakh.',
    explanation: '₹ 8 lakh, after what came before the first copy and what came after the last.',
    choices: [
      ['₹ 9 lakh', 'Left out the cost at the end.', 'Storing and pulping cost ₹ 1 lakh more.', 'key'],
      ['₹ 14 lakh', 'Left out the development.', 'The copies must earn it back.'],
      '₹ 8 lakh',
      ['₹ 15 lakh', 'Stopped at the contribution.', '₹ 7 lakh of costs are paid once.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A headlamp costs ₹ 500 a unit in variable cost. At ₹ 1,000 it would sell 10,000 units in year 1 and 4,000 in year 2, when rivals attracted by the high price have come. At ₹ 800 it would sell 14,000 units in year 1 and 14,000 in year 2, since rivals would stay away. Which start earns more over the two years, and by how much?',
    hints: ['Add up both years for each price.'],
    working: '₹ 1,000: 14,000 × ₹ 500 = ₹ 70 lakh. ₹ 800: 28,000 × ₹ 300 = ₹ 84 lakh.',
    explanation: 'The low price, by ₹ 14 lakh. In year 1 alone the high price is better: ₹ 50 lakh against ₹ 42 lakh.',
    choices: [
      ['The high price, by ₹ 8 lakh', 'Looked at year 1 only.', 'In year 2 rivals take most of the buyers.', 'key'],
      'The low price, by ₹ 14 lakh',
      ['The low price, by ₹ 84 lakh', 'Gave the whole contribution.', 'The high price would bring ₹ 70 lakh.'],
      ['The high price, by ₹ 56 lakh', 'Compared the plans as if units were equal.', 'Units differ: 14,000 against 28,000.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A kettle sells 30,000 units over its life. A safer lid adds ₹ 5 lakh to the design and ₹ 12 to each unit. It cuts the share of units sent back from 9% to 3%. Each unit sent back costs ₹ 700. Does the lid pay?',
    hints: ['How many units fewer come back?'],
    working: 'Saved: 30,000 × 6% × ₹ 700 = ₹ 12,60,000. Cost: ₹ 5,00,000 + 30,000 × ₹ 12 = ₹ 8,60,000.',
    explanation: 'Yes, it gains ₹ 4,00,000 over the life, apart from burns that are avoided.',
    choices: [
      ['Yes, it gains ₹ 7,60,000', 'Left out the ₹ 12 on each unit.', 'Making costs ₹ 3,60,000 more.', 'key'],
      ['Yes, it gains ₹ 10,30,000', 'Counted all returns as avoided.', '3% of the units still come back.'],
      ['No, it loses ₹ 8,60,000', 'Left out the returns that are avoided.', 'They are worth ₹ 12,60,000.'],
      'Yes, it gains ₹ 4,00,000',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A mine must be filled up again in year 10 at a cost of ₹ 50 lakh. The factor for year 10 at 12% is 0.322. The mine will yield 1,00,000 tonnes, all sold in year 1. How much must each tonne earn **in year 1** for the filling, if the money can be invested at 12%?',
    conventions: ['The factor for year 1 at 12% is 0.893. Round to the nearest rupee.'],
    hints: ['Which sum in year 1 grows to ₹ 50 lakh by year 10?'],
    working: 'Value today: 50,00,000 × 0.322 = ₹ 16,10,000. Value in year 1: 16,10,000 ÷ 0.893 = ₹ 18,02,912, or ₹ 18 a tonne.',
    explanation: '₹ 18 a tonne. Set aside in year 1, it grows for nine years until the bill comes.',
    choices: [
      ['₹ 50', 'Left out the interest.', 'Money set aside in year 1 grows for nine years.', 'key'],
      ['₹ 16', 'Stopped at the value of today.', 'The tonnes are sold in year 1, one year later.'],
      '₹ 18',
      ['₹ 14', 'Multiplied by the factor of year 1.', 'Moving a sum from today to year 1 means dividing by the factor.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'At the end of the design, 78% of the life cost of a tractor is settled and 9% is paid. The board has ₹ 10 lakh for work on cost. Where will it probably do most good **for the next model**?',
    hints: ['Where is cost decided?'],
    working: 'Most cost is settled during design. Only 22% is still open afterwards.',
    explanation: 'With the designers, before the drawing is final. Later work reaches only the 22% that is still open.',
    choices: [
      ['In production, where most of the cost is paid', 'Followed the money and not the decision.', 'What is paid there was settled on the drawing board.', 'key'],
      ['In purchasing, once all contracts have run out', 'Came late.', 'Better contracts help, but the parts are fixed by then.'],
      'In design, while the drawing is still open',
      ['In accounting, by booking cost in later years', 'Moved cost between years.', 'This saves nothing over the life.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: from the first sketch to the last cost'),
  cardsLevel(T, 2, 'Cards: phases, prices, last costs'),
  questionLevel(T, 3, 'recognition', 'Know the phases', 10, 0.8, { templateIds: ['K17.phase-behind-the-figures', 'K17.match-life-terms', 'K17.true-of-the-phases', 'K17.cost-settled-but-not-yet-paid'] }),
  questionLevel(T, 4, 'practice', 'First life statements', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Price, units and repairs', 8, 0.7, { templateIds: ['K17.price-that-earns-the-life-profit', 'K17.units-that-recover-the-life-cost', 'K17.repairs-in-one-year', 'K17.dearer-design-over-the-life'], handwrittenIds: hwIds(T, 3) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Yearly reports and the whole life', 10, 0.7, { templateIds: ['K17.margin-behind-the-yearly-reports', 'K17.year-in-which-the-money-is-back', 'K17.what-the-life-view-would-show', 'K17.tf-cost-fixed-early'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 7, 'medium', 'Late years and last costs', 10, 0.7, { templateIds: ['K17.last-year-worth-making-it', 'K17.last-costs-carried-by-each-unit', 'K17.three-statements-on-price-and-time', 'K17.repairs-in-one-year', 'K17.units-that-recover-the-life-cost'] }),
  questionLevel(T, 8, 'complex', 'Choices over a whole life', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Product life cycle costing', definition: 'Collecting all costs and sales of a product over its whole life in one statement.' },
  { term: 'Committed cost', definition: 'Cost that is settled by a decision but will be paid later. Also called locked-in cost.' },
  { term: 'Incurred cost', definition: 'Cost that work already done has caused.' },
  { term: 'Life cycle budget', definition: 'A plan of sales and costs for all years of a product, drawn up before development.' },
  { term: 'Price skimming', definition: 'Starting with a high price and lowering it later.' },
  { term: 'Penetration pricing', definition: 'Starting with a low price to win many buyers early.' },
  { term: 'Time to market', definition: 'The time from the idea to the first sale.' },
  { term: 'Cannibalisation', definition: 'New sales of a firm that take the place of its own other sales.' },
  { term: 'Harvesting', definition: 'Taking the cash of an old product while spending as little as possible on it.' },
  { term: 'Relaunch', definition: 'An attempt to give an old product new life by changes, new uses or a campaign.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M3',
    unitTitle: 'Decision making techniques',
    title: 'Product life cycle costing',
    summary: 'The phases of a product and their figures; cost that is settled at the drawing board and paid years later; price and volume over all years; dearer designs and late launches; one statement for the whole life; when to stop or relaunch; last costs and the value of time.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
