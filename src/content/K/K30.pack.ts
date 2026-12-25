/**
 * K30 Sales and profit variances in marginal and absorption costing: the topic pack. One month in both systems when more
 * is made than sold, mix at profit and at contribution, market size and share, and how to judge an offer or a bonus.
 */
import { salesVariances } from '@/engine/costing/overheadSales';
import { formatRupees as r } from '@/engine/math/money';
import { twoSystems } from '@/engine/strategic/twoSystems';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K30';

const concepts: Concept[] = [
  { id: 'c1', title: 'Profit or contribution a unit?', oneLiner: 'The price variance is the same in both systems. The volume variance is not.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Overheads in the two systems', oneLiner: 'Marginal costing keeps only the expenditure variance of fixed overheads.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'More made than sold', oneLiner: 'Sales volume follows the units sold, overhead volume the units made. The gap lies in stock.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Mix and quantity', oneLiner: 'At contribution the mix variance shows the real gain or loss. At profit it can point the wrong way.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Market size and market share', oneLiner: 'They split the quantity variance into what the market did and what the firm did.', links: ['c4'] },
  { id: 'c6', title: 'Judging an offer or a bonus', oneLiner: 'Read price, volume and selling cost together, at contribution, and beware of gains that lie in stock.', links: ['c3', 'c4'] },
];

// ---------------------------------------------------------------- the worked examples

/** Tista Ceramics, April: more dinner sets made than planned, and fewer sold. */
export const APRIL = twoSystems({ budgeted: 5000, made: 5400, sold: 4800, price: 400, actualPrice: 410, variableCost: 240, fixedRate: 100, fixedActual: 512_000 });

/** Two products: 100 customers change from bowls to jars, with the same total. */
const JAR = { price: 250, variable: 160, fixed: 60 };
const BOWL = { price: 180, variable: 120, fixed: 10 };
const lines = (full: boolean) => [
  { budgeted: 600, sold: 700, ...JAR }, { budgeted: 400, sold: 300, ...BOWL },
].map((l) => ({ budgeted: l.budgeted, sold: l.sold, price: l.price, actualPrice: l.price, cost: l.variable + (full ? l.fixed : 0) }));
export const [MIX_PROFIT, MIX_CONTRIBUTION] = [salesVariances(lines(true)).margin.mix, salesVariances(lines(false)).margin.mix];

const n = (x: number) => r(x).replace('₹ ', '');
const way = (x: number) => `${r(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const col = (x: number) => `${n(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In May Tista Ceramics makes 4,600 sets and sells 5,200, among them the 600 from stock. In which system is the profit of May higher?',
    hints: ['What happens to the overheads that were put into stock in April?'],
    working: 'Stock shrinks by 600 sets. Absorption costing charges their ₹ 60,000 of April overheads in May, on top of those of May.',
    explanation: 'In marginal costing, by 600 × ₹ 100 = ₹ 60,000. What absorption costing put off in April comes back in May. Over both months the two systems show the same profit.',
    choices: [
      ['In absorption costing, by ₹ 60,000, as in April', 'Kept the direction of April.', 'In April stock grew. In May it shrinks.', 'key'],
      ['In absorption costing, as more sets were sold than planned', 'Looked at sales alone.', 'Both systems count the same sales. The change of stock makes the gap.'],
      'In marginal costing, by ₹ 60,000, as stock shrinks',
      ['In neither: once the stock is sold, both are equal', 'Took May for the two months together.', 'Both months together are equal. May alone is not.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the example of jars and bowls the mix variance is ₹ 2,000 adverse at profit and ₹ 3,000 favourable at contribution. The sales office asks whether it should go on selling jars in place of bowls. The works have free capacity. What do you say?',
    hints: ['Do the fixed overheads of the firm rise when a jar takes the place of a bowl?'],
    working: 'A jar brings ₹ 90 after its variable cost, and a bowl ₹ 60. The fixed overheads stay the same.',
    explanation: 'Yes. Each change brings ₹ 30 more. The higher overheads of a jar are only a larger share of a sum that is spent in any case. It would be different if jars took scarce hours.',
    choices: [
      'Yes: each jar in place of a bowl brings ₹ 30 more, and fixed overheads stay the same',
      ['No: each jar in place of a bowl costs the firm ₹ 20 of profit', 'Took shared overheads for money spent.', 'The ₹ 60 of a jar are a share of a fixed sum. They do not grow with one more jar.', 'key'],
      ['It makes no difference, as the total number of pieces is the same', 'Looked at quantity alone.', 'The two products bring different contributions.'],
      ['Nobody can say, as the two methods disagree', 'Took both methods for equally fit.', 'For a decision with free capacity, contribution is the right margin.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two systems, two margins**',
      'You know the sales variances from Sales variances: value and margin, and the statement of profit from Reconciling profit, working back and reading variances. There, all that was made was sold. Now output and sales go apart.',
      '',
      '- **Absorption costing** charges fixed overheads to each unit. Its margin is the **profit** a unit.',
      '- **Marginal costing** takes fixed overheads as one sum for the month. Its margin is the **contribution** a unit.',
      '',
      'What does this change?',
      '- **Sales price variance**: nothing. Units sold × (actual − standard price).',
      '- **Sales volume variance**: the units are the same, but the margin is larger in marginal costing.',
      '- **Variable cost variances**: nothing.',
      '- **Fixed overheads**: both have the expenditure variance. Only absorption costing has the volume variance, with its efficiency and capacity parts.',
      '',
      '**Other names.** Some books speak of the profit price, profit volume, profit mix and profit sub-volume (or quantity) variance. These are the sales price, margin volume, mix and quantity variances. The **sales value** variances use the price in place of the margin.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a good month for the store',
    md: [
      'Tista Ceramics plans to make and sell 5,000 dinner sets in April at ₹ 400. Variable cost is ₹ 240 and fixed overheads are ₹ 5,00,000, so ₹ 100 a set. Budgeted profit: 5,000 × ₹ 60 = ₹ 3,00,000.',
      '',
      'Demand is weak. Only **4,800** sets are sold, at ₹ 410. But the works make **5,400**. Fixed overheads come to ₹ 5,12,000, and variable costs are as planned.',
      '',
      'Work each volume variance on its own units: sales on the units **sold**, overheads on the units **made**.',
    ].join('\n'),
    table: {
      caption: 'From budgeted to actual profit in April (₹)',
      head: ['Line', 'Absorption costing', 'Marginal costing'],
      rows: [
        ['Budgeted profit', n(APRIL.budget), n(APRIL.budget)],
        ['Sales volume, 200 fewer × ₹ 60 or ₹ 160', col(APRIL.absorption.salesVolume), col(APRIL.marginal.salesVolume)],
        ['Sales price, 4,800 × ₹ 10', col(APRIL.salesPrice), col(APRIL.salesPrice)],
        ['Fixed overhead expenditure', col(APRIL.expenditure), col(APRIL.expenditure)],
        ['Fixed overhead volume, 400 more × ₹ 100', col(APRIL.absorption.fixedVolume), 'Does not arise'],
        ['Actual profit', n(APRIL.absorption.profit), n(APRIL.marginal.profit)],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**What does the gap mean?**',
      `Absorption costing shows ${r(APRIL.inStock)} more. It is the change of stock × the rate: 600 sets × ₹ 100. These overheads were spent in April, but they wait in the store until the sets are sold.`,
      '',
      `Look at the favourable ${r(APRIL.absorption.fixedVolume)} for overhead volume. Nobody has bought these sets yet. If they are not sold later, the gain was none. So before you praise a high profit, ask: **did stock grow?**`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: mix at profit and at contribution',
    md: [
      'A pottery plans to sell 600 jars and 400 bowls. It sells 700 jars and 300 bowls. The total is the same, so there is no quantity variance: 100 customers took a jar in place of a bowl.',
      '',
      `At profit the mix variance is 100 × (₹ 30 − ₹ 50) = **${way(MIX_PROFIT)}**. At contribution it is 100 × (₹ 90 − ₹ 60) = **${way(MIX_CONTRIBUTION)}**.`,
    ].join('\n'),
    table: {
      head: ['A unit (₹)', 'Jar', 'Bowl'],
      rows: [
        ['Price', n(JAR.price), n(BOWL.price)], ['Variable cost', n(JAR.variable), n(BOWL.variable)], ['Contribution', n(JAR.price - JAR.variable), n(BOWL.price - BOWL.variable)],
        ['Fixed overheads', n(JAR.fixed), n(BOWL.fixed)], ['Profit', n(JAR.price - JAR.variable - JAR.fixed), n(BOWL.price - BOWL.variable - BOWL.fixed)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'How to work a question on both systems',
    steps: [
      { title: 'Write three numbers of units side by side', md: 'Budgeted, made, sold. Most slips come from taking the wrong one.' },
      { title: 'Work the lines that are the same', md: 'Sales price, variable cost variances and fixed overhead expenditure.' },
      { title: 'Work sales volume twice', md: '(Sold − budgeted) × profit a unit, and × contribution a unit. With several products, split it into mix and quantity.' },
      { title: 'Split quantity, if the market is given', md: 'Size: (actual − expected market) × planned share × average margin. Share: (sold − planned share of the actual market) × average margin. Some books value both at the average **price**. Then they split the quantity variance of the value method. Say which margin you use.' },
      { title: 'Add overhead volume to absorption costing only', md: '(Made − budgeted) × rate. If hours are given, split it into efficiency and capacity.' },
      { title: 'Prove the gap', md: 'Change of stock × fixed overhead rate = profit of absorption less profit of marginal costing.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Judging what the sales office did',
      head: ['Decision', 'Read together', 'Do not forget'],
      rows: [
        ['Price cut', 'Price variance on all units sold + volume at contribution', 'Units that were only bought earlier'],
        ['Commission', 'Volume at contribution − commission on all units', 'It is a variable cost'],
        ['Push for one product', 'Mix at contribution', 'Contribution per hour, if hours are scarce'],
        ['Bonus on profit', 'Profit in both systems', 'Overheads that went into stock'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why keep both systems?**',
      'The published accounts need stock at full production cost, so absorption costing cannot be dropped. But its profit answers to two things at once: how much was sold and how much was made. A manager who is paid by it can lift it by filling the store.',
      '',
      'Marginal costing answers to sales alone. So many firms use contribution for their monthly reports, offers and bonuses, and add one line at the end: fixed overheads in the change of stock. With it both profits are explained, and nobody is praised for sets that stand on a shelf.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Sales volume variance in the two systems', 'Absorption: (sold − budgeted) × profit a unit. Marginal: (sold − budgeted) × contribution a unit.', '200 fewer: × 60 = ₹ 12,000, or × 160 = ₹ 32,000 adverse.', 'Mixing one margin with the overhead lines of the other system.'),
  card('c1', 'Sales price variance in the two systems', 'The same: units sold × (actual − standard price). Also called profit price variance.', '4,800 × ₹ 10 = ₹ 48,000 favourable.', 'Working it on the budgeted units.'),
  card('c1', 'Profit volume, profit mix, profit sub-volume', 'Other names for the margin volume, mix and quantity variances. Sub-volume = quantity.', 'Mix + sub-volume = volume.', 'Taking profit volume for the fixed overhead volume variance.'),
  card('c2', 'Overhead variances in marginal costing', 'Variable overhead expenditure and efficiency, and fixed overhead expenditure.', 'Fixed efficiency and capacity fall away.', 'Dropping the fixed overhead expenditure variance too.'),
  card('c2', 'On which units is the fixed overhead volume variance worked?', 'On the units made: (made − budgeted) × rate.', '(5,400 − 5,000) × ₹ 100 = ₹ 40,000 favourable.', 'Using the units sold.'),
  card('c3', 'Profit in absorption less profit in marginal costing', 'Change of stock × fixed overhead rate. Above zero when stock grows.', '600 × ₹ 100 = ₹ 60,000.', 'Multiplying by the contribution a unit.'),
  card('c3', 'Why can profit rise when sales fall?', 'In absorption costing, units made for stock take fixed overheads out of the charge of the month.', 'Sales 200 fewer, output 400 more.', 'Praising the month before looking at the store.'),
  card('c3', 'What happens when the stock is sold?', 'Absorption costing then charges the old overheads as well and shows the lower profit. Over both months the totals agree.', 'April + ₹ 60,000, May − ₹ 60,000.', 'Thinking that the first gain stays.'),
  card('c4', 'Which margin for the mix variance?', 'Contribution, if you want to know what the change did to the profit of the firm with free capacity.', 'Jar for bowl: + ₹ 30 at contribution, − ₹ 20 at profit.', 'Following the profit a unit after shared overheads.'),
  card('c4', 'Mix and quantity', 'Mix: (sold − sold in the budgeted mix) × margin. Quantity: (sold in the budgeted mix − budgeted) × margin.', '1,000 sold in a mix of 6 : 4: 600 and 400.', 'Using the sold mix as the basis.'),
  card('c4', 'Mix when hours are scarce', 'Judge it by contribution per hour, not per unit.', '₹ 90 in 3 hours is less than ₹ 60 in 1 hour.', 'Praising a shift to a slow product.'),
  card('c5', 'Market size and market share', 'Size: (actual − expected market) × planned share × average margin. Share: (sold − planned share of the actual market) × average margin.', 'Together they give the quantity variance.', 'Working size at the share that was reached.'),
  card('c5', 'Average margin', 'Budgeted margin in all ÷ budgeted units in all, so weighted by the budgeted mix.', '(600 × 90 + 400 × 60) ÷ 1,000 = ₹ 78.', 'Taking the plain average of the products.'),
  card('c5', 'Share that keeps the planned units', 'Planned units ÷ actual market.', '6,000 ÷ 50,000 = 12%.', 'Changing the share by the percentage of the market.'),
  card('c6', 'Units that cover a price cut', 'Present units × cut ÷ (contribution − cut).', '1,000 × ₹ 10 ÷ (₹ 60 − ₹ 10) = 200 more.', 'Forgetting that the new units are sold with the cut too.'),
  card('c6', 'A bonus on absorption profit', 'Can be earned by filling the store. Use contribution, or limit the stock.', '600 sets in stock lift the profit by ₹ 60,000.', 'Paying before the stock has been looked at.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A lamp sells for ₹ 500. Its variable cost is ₹ 350 and its share of fixed overheads ₹ 170. The firm sells 100 lamps more than planned, with free capacity. How do the two systems show this?',
    hints: ['What is the margin of a lamp in each system?'],
    working: 'Absorption: 500 − 520 = − ₹ 20 a lamp, so ₹ 2,000 adverse. Marginal: 500 − 350 = ₹ 150 a lamp, so ₹ 15,000 favourable.',
    explanation: 'At profit the lamp makes a loss, so more sales look bad. At contribution each lamp brings ₹ 150. As the overheads are there in any case, the second view is right for this decision.',
    choices: [
      ['Both show a favourable volume variance, as more was sold', 'Looked at the units alone.', 'The sign also hangs on the margin, and the profit a unit is below zero here.', 'key'],
      ['Both show an adverse volume variance, as the lamp makes a loss', 'Took the loss a unit for both systems.', 'Marginal costing leaves the fixed overheads out of the unit.'],
      'Adverse in absorption costing, favourable in marginal costing',
      ['Favourable in absorption costing, adverse in marginal costing', 'Turned the systems round.', 'The fixed overheads are in the unit in absorption costing.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A statement in marginal costing ends ₹ 18,000 above the actual profit in the books, which are also kept in marginal costing. It holds these lines: sales volume at contribution, sales price, variable cost variances, fixed overhead expenditure, and fixed overhead volume ₹ 18,000 favourable. What is wrong?',
    hints: ['Which line cannot arise in this system?'],
    working: 'Without absorption there is no volume variance for fixed overheads. Without this line the statement agrees with the books.',
    explanation: 'The fixed overhead volume variance does not belong there. Marginal costing charges the whole sum of the month, however much is made.',
    choices: [
      ['Sales volume should be worked at profit', 'Changed the line that is right.', 'In marginal costing the margin is the contribution.'],
      'The fixed overhead volume variance does not belong there',
      ['The fixed overhead expenditure variance does not belong there', 'Took out the wrong line.', 'More or less may be spent than budgeted in every system. And its amount is not the gap of ₹ 18,000.', 'key'],
      ['The books must be wrong, as all variances are listed', 'Trusted the list.', 'A line from another system has slipped in.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A maker of fans sold 11,000 units, against a plan of 10,000. The market grew from 50,000 to 62,500 units. The sales manager asks for a bonus. What does the split of the quantity variance show, at ₹ 200 contribution a fan?',
    hints: ['How many fans is 20% of the real market?'],
    working: 'Planned share 20%. 20% of 62,500 = 12,500. Size: 2,500 × ₹ 200 = ₹ 5,00,000 favourable. Share: 1,500 × ₹ 200 = ₹ 3,00,000 adverse.',
    explanation: 'The market gave ₹ 5,00,000, and the firm lost ₹ 3,00,000 of it to its rivals. Its share fell to 17.6%. More was sold, but this is no reason for a bonus.',
    choices: [
      ['₹ 2,00,000 favourable, all earned by the sales office', 'Stopped at the quantity variance.', 'The market has grown, so a part of it came by itself.', 'key'],
      ['Size ₹ 3,00,000 adverse and share ₹ 5,00,000 favourable', 'Exchanged the two.', 'The market grew, so its size is favourable.'],
      ['Size ₹ 5,00,000 favourable and share nil, as more was sold', 'Left out the loss of share.', '11,000 of 62,500 is less than 20%.'],
      'Size ₹ 5,00,000 favourable and share ₹ 3,00,000 adverse',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A firm sold 8,000 units at a contribution of ₹ 50 and a profit of ₹ 15 a unit. It then cut the price by ₹ 5 and sold 9,200. There is free capacity. The accountant uses absorption costing and calls the cut a failure. What is right?',
    hints: ['Work price and volume together, at both margins.'],
    working: 'Price: 9,200 × ₹ 5 = ₹ 46,000 adverse. Volume at profit: 1,200 × ₹ 15 = ₹ 18,000. Volume at contribution: 1,200 × ₹ 50 = ₹ 60,000. Net ₹ 28,000 adverse or ₹ 14,000 favourable.',
    explanation: 'The cut brought ₹ 14,000. In absorption costing the sales lines alone show a loss of ₹ 28,000, but the 1,200 units also absorb ₹ 42,000 more overheads, if they were made in addition. This stands in another line of the statement.',
    choices: [
      'It brought ₹ 14,000: the 1,200 units bring ₹ 50 each before the cut',
      ['It cost ₹ 28,000, as the accountant says', 'Used the profit a unit.', 'Fixed overheads do not rise with the 1,200 units.', 'key'],
      ['It brought ₹ 60,000, the volume variance at contribution', 'Left out the price variance.', 'All 9,200 units were sold for ₹ 5 less.'],
      ['It brought ₹ 20,000, as the cut was given on 8,000 units', 'Took the cut on the old units only.', 'The new units are sold at the lower price too.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'The profit of a branch in absorption costing rose from ₹ 4,00,000 to ₹ 4,30,000. Sales, prices and costs were as in the month before. Only output rose, from 6,000 to 6,500 units, against sales of 6,000 in both months. What does the ₹ 30,000 tell you?',
    hints: ['Where are the 500 units?'],
    working: '500 units went into stock. ₹ 30,000 ÷ 500 = ₹ 60 of fixed overheads a unit. In marginal costing the profit is ₹ 4,00,000 in both months.',
    explanation: 'It is the fixed overheads in 500 unsold units, ₹ 60 each. The branch is not better off: it has also spent the variable cost of 500 units on stock.',
    choices: [
      ['The works became more efficient and saved ₹ 30,000', 'Took absorbed overheads for a saving.', 'Costs were as in the month before.'],
      ['The branch earned ₹ 30,000 more in cash', 'Took profit for cash.', 'No unit more was sold, and 500 units had to be paid for.', 'key'],
      ['Each of the 500 units has a contribution of ₹ 60', 'Took the rate for the contribution.', 'The gap comes from fixed overheads. The contribution comes only with a sale.'],
      'It is ₹ 60 a unit of fixed overheads, kept in 500 units of stock',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: one month in two systems'),
  cardsLevel(T, 2, 'Cards: margins, stock and market'),
  questionLevel(T, 3, 'recognition', 'Which line, which system?', 10, 0.8, {
    templateIds: ['K30.in-which-statement', 'K30.true-profit-or-contribution', 'K30.match-the-names', 'K30.true-stock-and-profit'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Made and sold', 8, 0.7, {
    templateIds: ['K30.the-profit-in-the-other-system', 'K30.fixed-overhead-volume-when-sales-differ', 'K30.overhead-variances-that-stay', 'K30.marginal-profit-with-stock', 'K30.fewer-sold-and-more-made'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Profit in both systems', 10, 0.7, {
    templateIds: ['K30.marginal-profit-with-stock', 'K30.fewer-sold-and-more-made', 'K30.true-stock-and-profit', 'K30.in-which-statement', 'K30.match-the-names'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Mix, market and offers', 10, 0.7, {
    templateIds: ['K30.share-needed-in-a-smaller-market', 'K30.units-that-cover-a-price-cut', 'K30.true-mix-and-market', 'K30.tf-reading-the-report'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Profit price variance', definition: 'Another name for the sales price variance: units sold × (actual price − standard price).' },
  { term: 'Profit volume variance', definition: 'Another name for the sales margin volume variance: units sold less units budgeted × standard margin.' },
  { term: 'Profit mix variance', definition: 'The part of the volume variance that comes from selling the products in another mix than budgeted.' },
  { term: 'Profit sub-volume variance', definition: 'Another name for the sales quantity variance: the total units sold, in the budgeted mix, against the budget.' },
  { term: 'Sales value variance', definition: 'Actual sales less budgeted sales in rupees. Its parts use the price in place of the margin.' },
  { term: 'Absorption costing', definition: 'A system that charges each unit with a share of the fixed production overheads.' },
  { term: 'Marginal costing', definition: 'A system that charges units with variable costs only and takes fixed overheads as a sum of the period.' },
  { term: 'Market size variance', definition: 'The change in contribution or profit because the whole market was larger or smaller than expected.' },
  { term: 'Market share variance', definition: 'The change in contribution or profit because the firm sold more or less than its planned share of the real market.' },
  { term: 'Average margin', definition: 'The budgeted margin of all products ÷ all budgeted units.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M5',
    unitTitle: 'Evaluating performance',
    title: 'Sales and profit variances in marginal and absorption costing',
    summary:
      'The same month in marginal and in absorption costing when more or less is made than sold: which variances stay, which change and what lies in stock. Mix and quantity at profit and at contribution, market size and share, and how to judge a price cut, a commission or a bonus.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
