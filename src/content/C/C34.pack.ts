/**
 * C34 Pricing decisions and special orders: the topic pack. The floor and the ceiling of a price, cost-plus and
 * return-on-capital prices, price and demand, special orders with lost sales and overtime, rival offers,
 * export prices, and prices in a slump.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C34';

const concepts: Concept[] = [
  { id: 'c1', title: 'The floor and the ceiling of a price', oneLiner: 'Cost sets the floor, value to the buyer sets the ceiling, and rivals and demand decide where between them.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Cost-plus prices', oneLiner: 'Full cost plus a percentage. Watch whether the percentage is on cost or on price, and how overhead was shared.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'A price for a return on capital', oneLiner: 'Work out the profit that the money invested calls for, and spread it over the expected units.', links: ['c2'] },
  { id: 'c4', title: 'Price and demand', oneLiner: 'Each price brings its own number of units. Choose the price with the largest total contribution.', links: ['c1'] },
  { id: 'c5', title: 'Special orders', oneLiner: 'Take an order that adds more than it costs, counting only what changes because of it.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Lost sales, overtime and rival offers', oneLiner: 'An order too big for spare capacity can be refused, cut down, met by lost sales or met by overtime. Compare them all.', links: ['c5'] },
  { id: 'c7', title: 'Export and separate markets', oneLiner: 'A lower price for one group of buyers works only if the markets stay apart and the law allows it.', links: ['c5', 'c8'] },
  { id: 'c8', title: 'Prices in hard times', oneLiner: 'For a short time, any price that beats closing down is worth taking.', links: ['c1', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Neela Bottles: capacity 20,000 bottles a year, 14,000 sold at 300, variable cost 180, fixed cost 12,60,000. */
export const NOW = { capacity: 20_000, units: 14_000, price: 300, variable: 180, fixed: 1_260_000, capital: 3_500_000, commission: 8 } as const;
const each = NOW.price - NOW.variable;
export const PROFIT = NOW.units * each - NOW.fixed;
export const fullCost = (units: number) => NOW.variable + NOW.fixed / units;
/** An exporter wants 8,000 bottles at 225, with special packing at 13 and no commission. */
export const ORDER = { units: 8000, price: 225, packing: 13, overtime: 35, guard: 20_000 } as const;
export const GAIN = ORDER.price - (NOW.variable - NOW.commission + ORDER.packing);
const spare = NOW.capacity - NOW.units;
const short = ORDER.units - spare;
export const CHOICES = {
  refuse: 0,
  lostSales: ORDER.units * GAIN - short * each,
  overtime: ORDER.units * GAIN - short * ORDER.overtime - ORDER.guard,
  part: spare * GAIN,
} as const;
/** What shops expect to sell at five prices. */
export const DEMAND = [[280, 16_500], [300, 14_000], [310, 13_400], [320, 12_600], [330, 11_500]] as const;
export const DEMAND_CONTRIBUTION = DEMAND.map(([p, u]) => (p - NOW.variable) * u);
/** In a slump: 8,000 bottles at a cut price, or close, save 3,00,000 and pay 1,00,000 for closing and opening again. */
export const SLUMP = { units: 8000, saved: 300_000, closing: 100_000 } as const;
export const SLUMP_FLOOR = NOW.variable + (SLUMP.saved - SLUMP.closing) / SLUMP.units;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Demand for the bottles falls to 10,000 a year. The accountant keeps to the rule “full cost, with profit at 10% of the price”. What does the rule now suggest?',
    hints: ['What happens to fixed cost per bottle?'],
    working: 'Full cost is now ₹ 180 + ₹ 126 = ₹ 306, so the rule asks for ₹ 306 ÷ 90% = ₹ 340.',
    explanation: 'A rise in price to ₹ 340, just when buyers are fewer. That may drive still more of them away.',
    choices: [
      ['A cut in price, to win back the lost buyers', 'Expected the rule to look at demand.', 'The rule looks at cost only, and cost per bottle has gone up.', 'key'],
      ['No change, since total cost is much the same', 'Looked at the total and not at the unit.', 'The rule works on the cost of a unit, which rises as output falls.'],
      'A rise in price, since each bottle carries more fixed cost',
      ['A price of ₹ 180, the variable cost of a bottle', 'Mixed up the rule with the lowest price.', 'The rule adds a share of fixed cost and a profit.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Suppose no overtime is possible, and the exporter will not take less than 8,000 bottles. What is the lowest price at which the order leaves profit unchanged?',
    hints: ['Which usual sales are given up, and what did they contribute?'],
    working: 'Cost of the order: ₹ 180 − ₹ 8 + ₹ 13 = ₹ 185. Lost contribution: 2,000 × ₹ 120 = ₹ 2,40,000, or ₹ 30 on each of 8,000 bottles.',
    explanation: '₹ 215: the order’s own cost of ₹ 185, and ₹ 30 to make up for the usual sales it drives out.',
    choices: [
      ['₹ 185', 'Left out the usual sales given up.', 'With 2,000 bottles too few in spare capacity, usual buyers lose out.', 'key'],
      '₹ 215',
      ['₹ 270', 'Took the full cost.', 'The fixed cost is paid whether or not the order is taken.'],
      ['₹ 305', 'Added the lost contribution to every bottle in full.', 'The ₹ 120 is lost on 2,000 bottles and spread over 8,000.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

// ---------------------------------------------------------------- the picture: from floor to ceiling

const ladderOfPrices = (() => {
  const marks = [
    [185, 'Order cost: floor with idle capacity'],
    [205, 'Slump: close below this'],
    [215, 'Order cost with lost sales'],
    [270, 'Full cost at 14,000 bottles'],
    [300, 'Present price: 12% on capital'],
    [320, 'Best price from the demand table'],
  ] as const;
  const y = (p: number) => 330 - (p - 175) * 2;
  const body = [
    `<line x1="60" y1="${y(180)}" x2="60" y2="${y(330)}" stroke="currentColor" stroke-width="3"/>`,
    ...marks.map(([p, text]) => `<line x1="53" y1="${y(p)}" x2="67" y2="${y(p)}" stroke="currentColor" stroke-width="2"/><text x="46" y="${y(p) + 4}" text-anchor="end">₹ ${p}</text><text x="76" y="${y(p) + 4}">${text}</text>`),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 335"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
})();

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Where does a price come from?**',
      'Three things pull on it. **Cost** says what the firm cannot afford to go below. **Buyers** say how much they will pay, and how many they will take at each price. **Rivals** decide how much choice the firm has at all.',
      '',
      'Which cost sets the floor depends on time. Over the years, prices must cover all cost and a fair profit, or the plant will never be replaced. For one order, with machines standing idle, only the costs that the order itself brings matter.',
      '',
      'So a good answer on pricing starts with two questions. Is this a lasting price or a single deal? Is there spare capacity?',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Neela Bottles sets its price',
    md: [
      `Neela Bottles can make ${n(NOW.capacity)} steel bottles a year and sells ${n(NOW.units)}. The variable cost is ${r(NOW.variable)} a bottle and fixed cost is ${r(NOW.fixed)} a year. Capital of ${r(NOW.capital)} is invested.`,
      '',
      `**From cost.** Full cost is ₹ 180 + ₹ 90 = ${r(fullCost(NOW.units))}. For a profit of 10% **of the price**, divide by 90%: ₹ 300. Adding 10% **to the cost** would give only ₹ 297.`,
      '',
      `**From capital.** A return of 12% calls for ${r(PROFIT)} a year, or ₹ 30 a bottle. The price is again ₹ 300. The two rules meet only because the figures were chosen so.`,
      '',
      `**From demand.** The table shows what shops expect to sell. Sales value is highest at ₹ 280, yet total contribution is highest at **₹ 320**. Neither cost rule could have told the firm that.`,
    ].join('\n'),
    table: {
      caption: 'Five prices and what they earn',
      head: ['Price (₹)', 'Bottles', 'Sales (₹)', 'Contribution (₹)'],
      rows: DEMAND.map(([p, u], i) => [n(p), n(u), n(p * u), p === 320 ? `**${n(DEMAND_CONTRIBUTION[i] as number)}**` : n(DEMAND_CONTRIBUTION[i] as number)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'An order that is too big for the spare capacity',
    steps: [
      { title: 'The offer', md: `An exporter wants ${n(ORDER.units)} bottles at ${r(ORDER.price)}, well below the full cost of ₹ 270. They need special packing at ${r(ORDER.packing)}. No selling commission, which is ₹ 8 of the ₹ 180, would be paid. Spare capacity is ${n(spare)} bottles.` },
      { title: 'What a bottle of the order adds', md: `Its cost is ₹ 180 − ₹ 8 + ₹ 13 = ₹ 185, so it adds ${r(GAIN)}. The fixed cost does not move, so it stays out.` },
      { title: 'Choice 1: turn usual buyers away', md: `The order needs 2,000 bottles more than there is room for. Gain: 8,000 × ₹ 40 − 2,000 × ₹ 120 = ${r(CHOICES.lostSales)}.` },
      { title: 'Choice 2: work overtime', md: `Overtime adds ₹ 35 a bottle on 2,000 bottles, and ₹ 20,000 for supervision. Gain: ₹ 3,20,000 − ₹ 70,000 − ₹ 20,000 = ${r(CHOICES.overtime)}.` },
      { title: 'Choice 3: offer 6,000 only', md: `Gain: 6,000 × ₹ 40 = ${r(CHOICES.part)}, the best of all. The last 2,000 bottles bring ₹ 80,000 and cost ₹ 90,000 more in overtime. If the exporter wants all or nothing, choose overtime.` },
      { title: 'Before saying yes', md: 'Will usual buyers hear of the price? Will this buyer expect it every year? Is a rule or a contract in the way? Could a better offer come for the same capacity?' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'diagram',
    svg: ladderOfPrices,
    alt: 'A vertical price scale for one bottle. From the bottom: ₹ 185, the cost of the export order when capacity is idle; ₹ 205, the price below which it is cheaper to close in a slump; ₹ 215, the cost of the order when usual sales are lost; ₹ 270, full cost at 14,000 bottles; ₹ 300, the present price, which earns 12% on capital; ₹ 320, the best price from the demand table.',
  },
  {
    type: 'example',
    title: 'Other prices you may be asked for',
    md: [
      '**Export price with percentages in it.** An agent takes 10% of the export price, and an incentive of 5% of it is received. The firm keeps 95%. If it must be left with ₹ 247, the price is ₹ 247 ÷ 95% = ₹ 260.',
      `**A slump.** Neela Bottles could sell only ${n(SLUMP.units)} bottles at a cut price. Closing for the year would save ${r(SLUMP.saved)} of fixed cost, but closing and opening again would cost ${r(SLUMP.closing)}. Working must therefore contribute ₹ 2,00,000, or ₹ 25 a bottle. Below ${r(SLUMP_FLOOR)} it is cheaper to close.`,
      '**Two overhead bases.** On labour hours, a job with much machine work looks cheap. On machine hours it looks dear. A firm on the wrong basis wins the jobs it has priced too low and loses the rest.',
      '**Working capital that grows with sales.** If capital is ₹ 10,00,000 of plant plus 25% of sales, a return of 20% means profit of ₹ 2,00,000 + 5% of sales. Then 95% of sales = cost + ₹ 2,00,000.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**When may a price fall below variable cost?**',
      'Hardly ever, since each sale then adds to the loss. A good answer can still give some cases: goods that would spoil or go out of fashion, a short launch of a new product, an item that brings buyers in for others, and keeping skilled workers together for a few weeks.',
      'Each case needs a limit in time. Many countries put a duty on imports sold below their home price. Indian law also acts against a firm in a strong position that sells below cost to push rivals out.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why use cost-plus at all?**',
      'It is quick, it can be explained to a buyer, and it suits contracts where nobody knows the cost beforehand. It also reminds sellers of fixed cost.',
      'Its faults are plain too. It ignores demand and rivals. It goes round in a circle, because the price decides the output, and the output decides the unit cost. And it passes waste on to the buyer. Use it as a first figure, then test it against the market.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Floor of a price: short and long run', 'For one deal with idle capacity: the costs that the deal brings. For lasting prices: all cost and a fair profit.', '₹ 185 for the export order; ₹ 270 or more for usual sales.', 'Using one floor for both.'),
  card('c1', 'Factors in a price', 'Cost, demand, rivals, the stage of the product’s life, the aim of the firm, and the law.', 'A new medicine may start high. Salt sells at the going rate.', 'Naming cost alone.'),
  card('c2', 'Mark-up on cost and margin on price', 'Mark-up: price = cost × (1 + rate). Margin: price = cost ÷ (1 − rate).', 'Cost ₹ 270 and margin 10%: ₹ 300. Mark-up 10%: ₹ 297.', 'Adding a margin on price to the cost.'),
  card('c2', 'Weak points of cost-plus', 'It ignores demand and rivals, depends on assumed output, and rests on how overhead is shared.', 'Output falls, unit cost rises, and the rule asks for a higher price.', 'Calling the price “right” because it covers cost.'),
  card('c2', 'Overhead basis and quoted prices', 'Labour hours favour jobs heavy in machine work, and machine hours favour jobs heavy in labour.', 'The same job at ₹ 5,000 or ₹ 6,200.', 'Mixing the rate of one basis with the hours of the other.'),
  card('c3', 'Price for a return on capital', '(Total cost + capital × rate) ÷ expected units.', '(₹ 37,80,000 + 12% of ₹ 35,00,000) ÷ 14,000 = ₹ 300.', 'Taking the rate on cost.'),
  card('c3', 'Return when working capital follows sales', 'Let sales be S. S = cost + rate × (plant + x% of S). Solve for S.', 'Rate 20%, x = 25: 95% of S = cost + 20% of plant.', 'Taking the percentage on cost.'),
  card('c4', 'Best price from a demand table', 'Work out units × (price − variable cost) at each price and take the largest.', '12,600 × ₹ 140 = ₹ 17,64,000 at ₹ 320.', 'Choosing the largest sales value.'),
  card('c4', 'A limit on sales value', 'If only so much value may be sold, the higher price wins: fewer units have to be made.', 'Limit ₹ 10,00,000: 5,000 units at ₹ 200 or 4,000 at ₹ 250.', 'Keeping the units and raising the value.'),
  card('c5', 'Cost of a special order', 'Variable cost, less any part not incurred, plus anything special to the order.', '₹ 180 − ₹ 8 + ₹ 13 = ₹ 185.', 'Adding a share of present fixed cost.'),
  card('c5', 'Order price for an overall profit', '(Profit wanted − present profit) ÷ units of the order + the order’s own variable cost.', '₹ 60,000 more on 3,000 units: ₹ 20 above its cost.', 'Spreading all fixed cost over the order.'),
  card('c6', 'Order larger than spare capacity', 'Compare: refuse, take a part, give up usual sales, or pay for overtime.', '+₹ 80,000, +₹ 2,30,000 or +₹ 2,40,000.', 'Stopping at the first choice that shows a gain.'),
  card('c6', 'Choosing one of several offers', 'Total gain = units × (price − variable cost) − cost special to that offer. Take the largest, or none if all lose.', '10,000 at a gain of ₹ 9 beats 4,000 at ₹ 20.', 'Choosing the highest price a unit.'),
  card('c7', 'Selling cheaply abroad', 'Works with idle capacity, if goods cannot come back and home buyers stay. The importing country may add a duty.', 'Home ₹ 300, export ₹ 225.', 'Forgetting freight, agent and packing.'),
  card('c7', 'Percentages in an export price', 'Price = sum to be left ÷ (1 − agent’s rate + incentive rate).', '₹ 247 ÷ 95% = ₹ 260.', 'Adding the net percentage to the cost.'),
  card('c8', 'Lowest price in a slump', 'Variable cost + (fixed cost saved by closing − cost of closing and reopening) ÷ units.', '₹ 180 + ₹ 2,00,000 ÷ 8,000 = ₹ 205.', 'Stopping at variable cost.'),
  card('c8', 'Selling below variable cost', 'Only for a limited time and purpose: goods about to spoil, a launch, a product that sells others, or keeping skilled staff.', 'A printer sold cheaply for the sake of its cartridges.', 'Treating it as a way to gain volume.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A soap maker with idle machines can sell to a hotel chain at a price above variable cost and below full cost. Which fact would be the strongest reason to refuse?',
    hints: ['Which fact would cost the firm contribution it earns now?'],
    working: 'If shops ask for the same price, contribution is lost on the usual sales, which may far outweigh the gain on the deal.',
    explanation: 'The shops that buy now would learn of the price and ask for it. The other facts do not lower profit.',
    choices: [
      ['The price does not cover a share of the factory rent', 'Used full cost for a one-off deal.', 'The rent is paid with or without the deal.', 'key'],
      ['The hotels want small cakes of soap in plain paper', 'Took a detail of the order for a reason to refuse.', 'If the price covers any extra cost, it does no harm.'],
      'Shops that buy now would ask for the same price',
      ['The deal would use machines that now stand idle', 'Took a point in favour for one against.', 'Idle machines are what makes a low price possible.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A cut in price from ₹ 100 to ₹ 95 raised a firm’s sales value by 14%. The variable cost is ₹ 70 a unit. What happened to its contribution?',
    hints: ['Find the units first. Sales value rose by 14% though each unit sells for less.'],
    working: 'Say 100 units were sold: sales ₹ 10,000 and contribution ₹ 3,000. New sales ₹ 11,400 ÷ ₹ 95 = 120 units, contributing 120 × ₹ 25 = ₹ 3,000.',
    explanation: 'It did not change. The extra units only made up for the thinner contribution on each.',
    choices: [
      ['It rose by 14%, in step with sales', 'Took contribution to move with sales value.', 'The P/V ratio fell from 30% to about 26%.', 'key'],
      ['It rose by 20%, in step with units', 'Took the contribution of a unit as unchanged.', 'Each unit now contributes ₹ 25, not ₹ 30.'],
      ['It fell by 5%, in step with the price', 'Left out the extra units.', 'More units were sold, and each brings a contribution.'],
      'It stayed the same',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A workshop absorbs all overhead on labour hours, though most of its overhead comes from machines. It bids at cost plus 20%. What is likely to happen to its bids?',
    hints: ['Which jobs look cheaper than they are?'],
    working: 'A job with many machine hours and few labour hours is charged too little overhead. Its bid is too low, so it is won often and earns little. Labour-heavy jobs are priced too high.',
    explanation: 'It will win machine-heavy jobs at prices that are too low, and lose labour-heavy ones.',
    choices: [
      ['It will win labour-heavy jobs and lose machine-heavy ones', 'Got the effect the wrong way round.', 'Labour-heavy jobs carry too much overhead and are priced too high.', 'key'],
      ['It will lose most bids, as all are priced too high', 'Thought that the basis changes the total overhead.', 'The total is the same. Some jobs carry too much and others too little.'],
      'It will win machine-heavy jobs and earn too little on them',
      ['It will win and lose as before, as the 20% is the same', 'Looked at the percentage only.', 'The cost it is added to is wrong for each kind of job.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A printer has free machine time this week. A school asks for 1,000 booklets at ₹ 18 each. Paper, ink and piece wages come to ₹ 15 a booklet, and the usual full cost is ₹ 22. The school will not come back. What should the printer do?',
    hints: ['What changes if the job is taken?'],
    working: '₹ 18 − ₹ 15 = ₹ 3 on each of 1,000 booklets.',
    explanation: 'Take the job. It adds ₹ 3,000 that idle machines would not earn.',
    choices: [
      ['Refuse, as it loses ₹ 4 on each booklet', 'Compared the price with full cost.', 'The ₹ 7 of fixed cost in it is paid in any case.', 'key'],
      'Accept, as it adds ₹ 3,000 to profit',
      ['Accept, as it adds ₹ 18,000 to profit', 'Took the sales value as gain.', 'Paper, ink and wages have to be paid.'],
      ['Refuse, unless the price is raised to ₹ 22', 'Asked for full cost on a one-off job with idle machines.', 'Anything above ₹ 15 leaves the printer better off.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A shoe factory is told that in a slump it should go on working as long as price covers variable cost. Closing for six months would save the pay of its salaried staff, at little cost. What is missing from the advice?',
    hints: ['Working must beat closing. What does closing save?'],
    working: 'If closing saves salaries, the sales must contribute at least that much. A price just above variable cost would not.',
    explanation: 'The price must also bring in the fixed cost that closing would save.',
    choices: [
      'The price must also cover the fixed cost that closing would save',
      ['The price must cover the full cost of a pair, slump or no slump', 'Asked for costs that go on in any case.', 'Rent and other cost that would go on after closing does not count in this choice.', 'key'],
      ['The price must cover the cost of closing and of opening again', 'Counted a cost of closing against working.', 'That cost is avoided by working, so it makes a lower price acceptable.'],
      ['Nothing, as fixed cost never matters in a short-term choice', 'Took every fixed cost as beyond control.', 'Here part of it depends on the choice.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: where a price comes from'),
  cardsLevel(T, 2, 'Cards: prices, orders and offers'),
  questionLevel(T, 3, 'recognition', 'Know the basis and the danger', 10, 0.8, {
    templateIds: ['C34.how-the-price-was-set', 'C34.what-the-warning-is-about', 'C34.true-floor-and-ceiling', 'C34.tf-hard-times'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First prices', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 5, 'guided', 'From cost to price', 8, 0.7, {
    templateIds: ['C34.price-for-a-margin-on-sales', 'C34.price-for-a-return-on-capital', 'C34.price-after-costs-rise', 'C34.price-on-a-machine-hour-basis'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Orders and export prices', 10, 0.7, {
    templateIds: ['C34.order-price-for-an-overall-profit', 'C34.result-with-the-order', 'C34.export-price-with-agent-and-incentive', 'C34.true-special-orders'],
  }),
  questionLevel(T, 7, 'medium', 'Demand and hard times', 10, 0.7, {
    templateIds: ['C34.lower-price-for-the-same-profit', 'C34.lowest-price-in-a-slump', 'C34.price-after-costs-rise', 'C34.true-special-orders'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Cost-plus price', definition: 'A price found by adding a percentage or a sum to cost.' },
  { term: 'Mark-up', definition: 'Profit as a percentage of cost.' },
  { term: 'Margin on price', definition: 'Profit as a percentage of the selling price.' },
  { term: 'Target return price', definition: 'A price that gives a chosen return on the capital invested, at the expected sales.' },
  { term: 'Going-rate price', definition: 'A price that follows the prices of rivals.' },
  { term: 'Special order', definition: 'A single order outside the usual trade, often at a price of its own.' },
  { term: 'Spare capacity', definition: 'Output that the plant and staff could make but do not make now.' },
  { term: 'Export incentive', definition: 'A sum paid by the government to an exporter, often a percentage of the export value.' },
  { term: 'Dumping', definition: 'Selling abroad at a price below that charged at home.' },
  { term: 'Launch price', definition: 'A low price for a short time, meant to bring a new product to many buyers.' },
  { term: 'Loss leader', definition: 'An item sold at or below cost to draw buyers to other goods.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M4',
    unitTitle: 'Marginal costing in short-term decisions',
    title: 'Pricing decisions and special orders',
    summary:
      'The floor and ceiling of a price, cost-plus and return-on-capital prices, overhead bases in quotations, the best price from a table of demand, special orders with lost sales or overtime, a choice among offers, export prices with agents and incentives, and how low a price may go in a slump.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
