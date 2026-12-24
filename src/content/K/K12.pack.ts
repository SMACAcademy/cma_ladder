/**
 * K12 Pricing decisions: the topic pack. Cost, market and demand looked at together: the range of a price,
 * prices from cost and capital, the volume a proposal needs, the best price on a demand line, steps and
 * limits, bids for a contract, and the questions to ask before a price is fixed.
 */
import { formatRupees as r } from '@/engine/math/money';
import { contributionAt, demandThrough, unitsAt } from '@/engine/strategic/linearDemand';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K12';

const concepts: Concept[] = [
  { id: 'c1', title: 'Three views of one price', oneLiner: 'Cost sets the floor, the worth to buyers sets the ceiling, and demand and rivals decide between them.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Prices from cost, capital and hours', oneLiner: 'Full cost plus a return on all capital, or the same contribution for each scarce hour.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The volume a proposal needs', oneLiner: 'Contribution wanted ÷ new contribution per unit. Then ask if buyers and the plant allow it.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The best price on a demand line', oneLiner: 'Sell until marginal revenue equals marginal cost, then read the price from the line.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Cost changes, limits and steps', oneLiner: 'Half of a cost rise goes into the price. A step in fixed cost needs a second comparison.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Bids for a contract', oneLiner: 'Find the lowest bid from what changes. Then weigh the gain against the chance of winning.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Judging a proposal', oneLiner: 'Look for the missing figure and the weak assumption before you trust a price.', links: ['c3', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Tamarind Mixers: 6,000 mixers at ₹ 2,400, or 7,000 at ₹ 2,200. */
export const MIX = { cost: 1400, fixed: 3_600_000, capacity: 7000, price: 2400, units: 6000, plant: 6_000_000, want: 2_700_000 } as const;
export const LINE = demandThrough(2400, 6000, 2200, 7000);
export const priceRow = (price: number) => {
  const units = unitsAt(LINE, price);
  const total = contributionAt(LINE, units, MIX.cost);
  return { price, units, each: price - MIX.cost, total, profit: total - MIX.fixed };
};
export const PRICE_ROWS = [2200, 2400, 2500, 2600, 2800].map(priceRow);

export interface Proposal { name: string; each: number; extra: number; verdict: string }
export const PROPOSALS: readonly Proposal[] = [
  { name: 'Campaign for ₹ 3,00,000', each: 1000, extra: 300_000, verdict: 'Possible, if it brings 600 buyers' },
  { name: 'Price cut to ₹ 2,300', each: 900, extra: 0, verdict: 'No: the line gives only 6,500' },
  { name: 'Better packing, ₹ 125 a mixer', each: 875, extra: 0, verdict: 'No: the plant makes only 7,000' },
];
export const needOf = (p: Proposal) => (MIX.want + MIX.fixed + p.extra) / p.each;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'The sales head of Tamarind Mixers now proposes ₹ 2,200. How many mixers must be sold at that price to keep the present profit of ₹ 24,00,000, and will buyers take them?',
    conventions: ['Variable cost is ₹ 1,400 a mixer and fixed cost ₹ 36,00,000 a year. The demand line is that of the lesson.'],
    hints: ['What does one mixer contribute at ₹ 2,200?'],
    working: 'Contribution wanted: ₹ 24,00,000 + ₹ 36,00,000 = ₹ 60,00,000. At ₹ 2,200 each mixer contributes ₹ 800. ₹ 60,00,000 ÷ ₹ 800 = 7,500. The line gives 7,000.',
    explanation: '7,500 are needed and only 7,000 would be sold. The proposal lowers the profit.',
    choices: [
      ['6,000 are needed, and buyers will take 7,000', 'Kept the old contribution of ₹ 1,000.', 'The lower price takes ₹ 200 from each mixer.', 'key'],
      '7,500 are needed, but buyers will take only 7,000',
      ['7,000 are needed, just what buyers will take', 'Took the units sold for the units needed.', 'One comes from the demand line, the other from the profit wanted.'],
      ['3,000 are needed, and buyers will take many more', 'Left out fixed cost.', 'Contribution must cover it before there is any profit.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Copper gets dearer, and the variable cost of a mixer rises from ₹ 1,400 to ₹ 1,500. The demand line stays the same. What is the best price now?',
    conventions: ['Demand: P = 3,600 − Q ÷ 5. The best price before the rise was ₹ 2,500.'],
    hints: ['Set 3,600 − 2Q ÷ 5 equal to the new cost.'],
    working: '3,600 − 2Q ÷ 5 = 1,500, so Q = 5,250. P = 3,600 − 5,250 ÷ 5 = ₹ 2,550.',
    explanation: '₹ 2,550: halfway between ₹ 1,500 and ₹ 3,600. Half of the rise goes into the price.',
    choices: [
      ['₹ 2,600, as the whole rise is passed on', 'Passed on all of the rise.', 'Too many buyers would leave at that price.', 'key'],
      ['₹ 2,500, as the demand line has not moved', 'Looked at demand alone.', 'The last mixers sold at ₹ 2,500 now cost more than they bring in.'],
      '₹ 2,550, as half of the rise is passed on',
      ['₹ 2,450, to win back the buyers lost', 'Moved the price the wrong way.', 'A higher cost calls for fewer units at a higher price.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Three people, three prices**',
      'Tamarind Mixers sells 6,000 kitchen mixers a year at ₹ 2,400. Each costs ₹ 1,400 to make and sell, and fixed cost is ₹ 36,00,000 a year. Three people look at the price:',
      '- **The accountant looks at cost.** Full cost is ₹ 1,400 + ₹ 600 = ₹ 2,000. Adding 20% gives ₹ 2,400.',
      '- **The sales head looks at the market.** Other mixers sell at ₹ 2,300. This one saves a usual buyer about ₹ 600 in power and repairs over its life, so it may be worth ₹ 2,900.',
      '- **The shops look at demand.** How many people will buy at each price?',
      '',
      'Each sees a part. While capacity is idle, no price below ₹ 1,400 makes sense: that is the **floor**. No usual buyer pays more than ₹ 2,900: that is the **ceiling**. Demand and rivals decide where between the two the price should be.',
      'If capacity is full, the floor rises by the contribution of the work that is pushed out.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'What cost can tell you',
    steps: [
      { title: 'A return on all capital', md: 'The mixers use a plant of ₹ 60,00,000. Three months of total cost are tied up in stock and debtors: ₹ 1,20,00,000 × 3/12 = ₹ 30,00,000. A return of 20% on ₹ 90,00,000 is ₹ 18,00,000, or ₹ 300 a mixer. The price is ₹ 2,000 + ₹ 300 = **₹ 2,300**.' },
      { title: 'It rests on a volume', md: 'If only 4,000 mixers are sold, fixed cost is ₹ 900 each. The formula then asks for a higher price just when buyers stay away. This is the weak point of every price that starts from full cost.' },
      { title: 'Short hours', md: 'When two models need the same scarce workers, price them so that an **hour** earns the same on both. If model A earns ₹ 200 in 4 hours, model B with 6 hours should earn ₹ 300.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: three proposals for more profit',
    md: [
      'The board of Tamarind Mixers wants a profit of ₹ 27,00,000, up from ₹ 24,00,000. So contribution must reach ₹ 36,00,000 + ₹ 27,00,000 = ₹ 63,00,000. The plant can make 7,000 mixers. A test showed that 7,000 would be sold at ₹ 2,200, against 6,000 at ₹ 2,400.',
      '',
      '**Volume needed = contribution wanted ÷ new contribution per unit.** For the campaign, its own cost is added: ₹ 66,00,000 ÷ ₹ 1,000 = 6,600.',
      '',
      'That is only the first half of the work. The second half asks two questions of each proposal: can the plant make so many, and will buyers take them? Two proposals fail there. The third depends on the campaign, so ask what earlier campaigns brought in.',
    ].join('\n'),
    table: {
      caption: 'Volume needed for a profit of ₹ 27,00,000',
      head: ['Proposal', 'Contribution per mixer (₹)', 'Mixers needed', 'Can it work?'],
      rows: PROPOSALS.map((p) => [p.name, n(p.each), `**${n(needOf(p))}**`, p.verdict]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the best price on a demand line',
    md: [
      '**Step 1: the line.** ₹ 200 off the price brings 1,000 more mixers, so each rupee brings 5. At ₹ 2,400 there are 6,000 buyers. All of them are gone when the price is 6,000 ÷ 5 = ₹ 1,200 higher, at ₹ 3,600. So **P = 3,600 − Q ÷ 5**.',
      '**Step 2: marginal revenue.** It falls twice as fast as the price: 3,600 − 2Q ÷ 5.',
      '**Step 3: the best output.** 3,600 − 2Q ÷ 5 = 1,400 gives Q = 5,500.',
      '**Step 4: the price.** 3,600 − 5,500 ÷ 5 = **₹ 2,500**. It lies halfway between ₹ 1,400 and ₹ 3,600. But only ₹ 2,200 and ₹ 2,400 have been seen in practice, so try ₹ 2,500 in one region first.',
      '',
      'Profit goes up by ₹ 50,000. Note how flat the top is: ₹ 100 more or less costs only ₹ 50,000. A small error in the line does little harm. Fixed cost is on every row, so it does not move the best price.',
    ].join('\n'),
    table: {
      caption: 'Profit of Tamarind Mixers at five prices',
      head: ['Price (₹)', 'Mixers', 'Contribution each (₹)', 'Contribution (₹)', 'Profit (₹)'],
      rows: PRICE_ROWS.map((x) => [n(x.price), n(x.units), n(x.each), n(x.total), x.price === 2500 ? `**${n(x.profit)}**` : n(x.profit)]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**When the plant is too small**',
      'Suppose the plant could make only 5,000 mixers. Then the best price is the one at which buyers want just 5,000: ₹ 2,600, with a contribution of ₹ 60,00,000. A further machine would allow 5,500 mixers and ₹ 60,50,000. So it is worth hiring only for less than ₹ 50,000 a year. Do not look at the ₹ 1,100 that each further mixer contributes: the price of all the others comes down as well.',
      '',
      '**A bid for a contract**',
      'A school board asks for one bid for 400 special mixers. There is no demand line now, just this one job.',
      '- Start from the **lowest bid**: costs that the job brings, plus what is given up for it.',
      '- Wages of a team that is paid in any case stay out. So does money already spent, such as an old bill for material.',
      '- Then weigh the gain against the chance. A bid that leaves ₹ 1,00,000 with a chance of 60% has an **expected contribution** of ₹ 60,000. A bid that leaves ₹ 1,80,000 with a chance of 40% has ₹ 72,000.',
      '- Look beyond the job: a very low bid may become the price that this buyer, and others, expect next time.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What to ask before you trust a price',
      head: ['The price rests on', 'Ask', 'What can go wrong'],
      rows: [
        ['Full cost and a volume', 'What if a fifth fewer are sold?', 'Fixed cost is not covered'],
        ['Two years of sales', 'Did anything else change between them?', 'A strike or a festival hides the effect of the price'],
        ['A test in one place', 'Are buyers alike elsewhere?', 'The line holds only for the people asked'],
        ['The saving of the buyer', 'Do buyers know and believe it?', 'They compare the first price only'],
        ['The price of a rival', 'What will the rival do next?', 'A cut is followed at once, and nobody gains'],
        ['Idle capacity', 'How long will it stay idle?', 'A cheap order pushes out usual sales later'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**If demand decides, why work out cost at all?**',
      'Cost answers questions that demand cannot. It shows which orders to refuse and which products deserve the scarce hours. It shows if the business as a whole pays for its plant. And without marginal cost, the best point on the demand line cannot be found.',
      'But cost does not know what buyers want. A price of cost plus 20% was ₹ 100 too low here. For another product it may be far too high, and the shelves stay full. So use cost to know your limits, and buyers to choose within them.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Floor and ceiling of a price', 'Floor: what the unit costs beyond present cost, plus what is given up. Ceiling: what it is worth to the buyer.', 'Mixer: ₹ 1,400 and ₹ 2,900.', 'Taking full cost as the floor of every order.'),
  card('c1', 'Worth to the buyer of a product that costs less to run', 'Price of the usual product + savings over its life − costs of changing over.', '₹ 2,300 + ₹ 600 = ₹ 2,900.', 'Counting the saving of one year only.'),
  card('c1', 'Floor when capacity is full', 'Marginal cost + contribution of the work that is pushed out.', '₹ 1,400 + ₹ 1,000 = ₹ 2,400 a mixer.', 'Using marginal cost alone in a full plant.'),
  card('c2', 'Price for a return on capital', 'Full cost + (plant used + working capital) × rate ÷ units.', '₹ 2,000 + 20% of ₹ 90,00,000 ÷ 6,000 = ₹ 2,300.', 'Leaving out stock and debtors.'),
  card('c2', 'Working capital given in months of cost', 'Total cost of the year × months ÷ 12.', '₹ 1,20,00,000 × 3/12 = ₹ 30,00,000.', 'Taking the cost of the whole year.'),
  card('c2', 'Two products and scarce hours: fair prices', 'Variable cost + hours × the same contribution per hour.', '₹ 200 for 4 hours goes with ₹ 300 for 6.', 'Giving both the same contribution per unit.'),
  card('c2', 'Weak point of cost-plus in a slump', 'Fewer units carry more fixed cost, so the formula asks for a higher price when demand is low.', '4,000 mixers: ₹ 900 of fixed cost each, not ₹ 600.', 'Following the formula up.'),
  card('c3', 'Units needed after a change in price or cost', '(Fixed cost + new fixed cost + profit wanted) ÷ new contribution per unit.', '₹ 63,00,000 ÷ ₹ 900 = 7,000.', 'Using the old contribution.'),
  card('c3', 'How far units may fall after a price rise', '1 − old contribution per unit ÷ new contribution per unit.', '₹ 1,000 to ₹ 1,100: a fall of up to 9.09%.', 'Dividing the rise by the old contribution.'),
  card('c3', 'Two tests after the units needed are found', 'Can the plant make them? Will buyers take them?', '7,200 needed, but capacity is 7,000.', 'Stopping at the number.'),
  card('c4', 'Demand line from two prices', 'k = change in units ÷ change in price. P = a − Q ÷ k, with a = price + units ÷ k.', '6,000 at ₹ 2,400, k = 5: a = ₹ 3,600.', 'Turning the ratio upside down.'),
  card('c4', 'Best output on the line P = a − Q ÷ k', 'a − 2Q ÷ k = marginal cost.', '3,600 − 2Q ÷ 5 = 1,400: Q = 5,500.', 'Setting the price itself equal to cost.'),
  card('c4', 'Best price on a straight demand line', 'Halfway between marginal cost and the price at which nobody buys.', '(₹ 1,400 + ₹ 3,600) ÷ 2 = ₹ 2,500.', 'Using full cost for the lower end.'),
  card('c5', 'Marginal cost rises: what happens to the best price?', 'It rises by half as much, if demand is a straight line.', '₹ 100 more cost: ₹ 2,500 becomes ₹ 2,550.', 'Passing on the whole rise.'),
  card('c5', 'Plant smaller than the best output', 'Charge the price at which demand just fills the plant.', '5,000 mixers: ₹ 2,600.', 'Keeping ₹ 2,500 and turning buyers away.'),
  card('c5', 'Is a further machine worth its hire?', 'Only if total contribution at the new best output, less that at the present limit, is more than the hire.', '₹ 60,50,000 − ₹ 60,00,000 = ₹ 50,000.', 'Multiplying the further units by their contribution.'),
  card('c6', 'Lowest bid for a contract', 'Costs that the contract brings + what is given up for it.', 'Team paid in any case: ₹ 0.', 'Adding a share of office cost.'),
  card('c6', 'Expected contribution of a bid', '(Bid − costs of the contract) × chance of winning.', '₹ 1,80,000 × 40% = ₹ 72,000.', 'Choosing the highest chance or the highest bid.'),
  card('c7', 'Two years of sales at two prices: what to ask', 'Did anything but the price change: rivals, income, a festival, a strike?', 'A rival’s strike hides the effect of a price rise.', 'Drawing the line without asking.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A hall lets 200 seats at a show. At ₹ 300 it sells 120 seats, and each ₹ 10 off the price sells 8 more. A guest costs ₹ 50 in snacks. Which price gives the highest contribution?',
    conventions: ['Demand is a straight line. The rent of the hall is fixed.'],
    hints: ['Each rupee off sells 0.8 of a seat. At what price does nobody come?'],
    working: 'Nobody comes at ₹ 300 + 120 ÷ 0.8 = ₹ 450. Halfway between ₹ 50 and ₹ 450 is ₹ 250. Seats sold: 120 + 40 = 160, within the 200.',
    explanation: '₹ 250. It leaves 40 seats empty: filling them would mean ₹ 200 a seat and a lower contribution.',
    choices: [
      ['₹ 200, as it fills the hall', 'Filled the hall at any price.', '200 seats × ₹ 150 = ₹ 30,000. At ₹ 250, 160 seats × ₹ 200 = ₹ 32,000.', 'key'],
      ['₹ 300, as each guest leaves more', 'Kept the present price.', '120 seats × ₹ 250 = ₹ 30,000, which is less than ₹ 32,000.'],
      '₹ 250, with 40 seats left empty',
      ['₹ 225, for the highest takings', 'Left out the snacks.', 'That is the price for the highest sales value. Each guest also costs ₹ 50.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A plant is full of work that contributes ₹ 80 a unit. A new buyer asks for units that take the same time as usual ones and cost ₹ 150 each to make. What is the least price the firm should take?',
    conventions: ['Usual sales would be given up for the new order.'],
    hints: ['What does the firm lose by each unit it makes for the new buyer?'],
    working: '₹ 150 + ₹ 80 = ₹ 230.',
    explanation: '₹ 230. Below that, the usual work is better.',
    choices: [
      ['₹ 150', 'Took marginal cost alone.', 'That is the floor only while capacity is idle.', 'key'],
      '₹ 230',
      ['₹ 80', 'Took the contribution alone.', 'The units also have to be made.'],
      ['₹ 310', 'Counted the lost contribution twice.', 'Each new unit pushes out one usual unit.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A firm prices two lamps at full cost plus 10%. Both cost ₹ 500. The desk lamp sells within a week. The garden lamp lies in stock for five months. Which weakness of the prices shows here?',
    hints: ['How much money does each lamp tie up?'],
    working: 'The same ₹ 50 of profit comes from very different capital: stock of a week against stock of five months.',
    explanation: 'The two lamps give very different returns on the money tied up in them. The garden lamp needs a higher price, or less stock.',
    choices: [
      ['The desk lamp earns too much for its cost', 'Judged the wrong lamp.', 'Its profit is the same. It is the garden lamp that earns little on its capital.', 'key'],
      ['Full cost should not hold any fixed cost', 'Found another point.', 'Whatever cost is used, the difference in stock remains.'],
      ['Both lamps should be sold at one price', 'Took equal prices for the aim.', 'They already have one price. That is where the trouble lies.'],
      'The formula takes no notice of capital',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A firm can bid ₹ 7,00,000 with a chance of 80%, or ₹ 7,80,000 with a chance of 50%. The contract would bring costs of ₹ 6,00,000. Which bid is better on average, and by how much?',
    hints: ['Take off the costs before you multiply.'],
    working: '₹ 1,00,000 × 80% = ₹ 80,000. ₹ 1,80,000 × 50% = ₹ 90,000.',
    explanation: 'The higher bid, by ₹ 10,000. The gap is small, so a firm that badly needs work may still prefer the safer bid.',
    choices: [
      ['₹ 7,00,000, better by ₹ 1,70,000', 'Multiplied the whole bid by the chance.', 'If the bid is lost, the costs do not arise either.', 'key'],
      ['₹ 7,00,000, better by 30 percentage points', 'Compared the chances alone.', 'What is won counts as well.'],
      ['₹ 7,80,000, better by ₹ 80,000', 'Compared what is left if won.', 'The higher bid is won less often.'],
      '₹ 7,80,000, better by ₹ 10,000',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A report says: “At ₹ 90 we sold 10,000 pens in March. At ₹ 80 we sold 14,000 in June, when schools open. So a cut of ₹ 10 brings 4,000 buyers.” What is the best comment?',
    hints: ['What else was different in June?'],
    working: 'Schools open in June, so more pens are sold in any case. The effect of the price is mixed with that of the season.',
    explanation: 'The figures must be compared with June of an earlier year, or tested in two groups of shops in the same month.',
    choices: [
      ['It is right, as both figures were counted', 'Trusted the numbers and not the reasoning.', 'Correct counts can still be compared in the wrong way.', 'key'],
      'The cut and the season cannot be told apart',
      ['The cut brought no buyers at all', 'Went too far.', 'Some buyers may have come for the price. The report cannot show how many.'],
      ['The price should go back to ₹ 90 at once', 'Drew a decision from an unclear figure.', 'Nothing shows that ₹ 90 is better.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: cost, market and demand together'),
  cardsLevel(T, 2, 'Cards: range, volume and best price'),
  questionLevel(T, 3, 'recognition', 'What moves a price', 10, 0.8, {
    templateIds: ['K12.floor-or-ceiling', 'K12.true-price-and-volume', 'K12.true-cost-and-capital', 'K12.match-proposal-and-missing-figure', 'K12.tf-limits-and-steps'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['K12.volume-for-a-proposal', 'K12.units-on-the-demand-line', 'K12.price-for-the-same-contribution-per-hour'],
  }),
  questionLevel(T, 5, 'guided', 'Best price, return and worth', 8, 0.7, {
    templateIds: ['K12.best-price-from-two-years', 'K12.price-for-a-return-with-working-capital', 'K12.most-a-buyer-would-accept', 'K12.fall-in-units-a-price-rise-can-bear'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Prices, volumes and bids', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 7, 'complex', 'Steps, bids and missed profit', 10, 0.7, {
    templateIds: ['K12.profit-missed-at-a-cost-plus-price', 'K12.best-price-with-a-capacity-step', 'K12.bid-with-a-chance-of-winning', 'K12.lowest-price-from-departmental-hours'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 8, 'complex', 'Advice on a price', 10, 0.7, { templateIds: ['K12.advice-on-a-price', 'K12.three-statements-best-price', 'K12.three-statements-bids'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 200 }),
];

const glossary = [
  { term: 'Floor of a price', definition: 'The least a firm can take without being worse off: cost that the unit brings, plus what is given up for it.' },
  { term: 'Ceiling of a price', definition: 'The most a buyer would pay: the point at which the next best choice is just as good.' },
  { term: 'Cost-plus price', definition: 'Full cost, or another cost, with a percentage added for profit.' },
  { term: 'Return on capital employed', definition: 'Yearly profit as a percentage of the plant and working capital used to earn it.' },
  { term: 'Demand line', definition: 'A straight line that shows how many units are sold at each price, written P = a − Q ÷ k.' },
  { term: 'Marginal revenue', definition: 'What one more unit adds to sales value, after the lower price on all other units.' },
  { term: 'Marginal cost', definition: 'What one more unit adds to total cost.' },
  { term: 'Stepped fixed cost', definition: 'A fixed cost that starts or rises when output passes a limit, such as the hire of a further machine.' },
  { term: 'Lowest bid', definition: 'The bid at which a firm is no better and no worse off if it wins the contract.' },
  { term: 'Expected contribution', definition: 'Contribution if a contract is won, multiplied by the chance of winning it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M3',
    unitTitle: 'Decision making techniques',
    title: 'Pricing decisions',
    summary:
      'How cost, market and demand together lead to a price: floor and ceiling, a return on all capital, the volume that a proposal needs, the best price on a demand line, limits and steps in capacity, bids for a contract, and the questions to ask before you trust a figure.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
