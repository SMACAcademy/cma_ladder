/** K30 word templates: which line belongs to which system (c2), the two margins and their names (c1), stock (c3), mix and market (c4), decisions (c6). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './K27.shared';

type Line = 'both' | 'absorption' | 'other' | 'marginal';
const whichSystem = classifyTemplate<Line>({
  id: 'K30.in-which-statement',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    both: { label: 'In both, with the same amount', means: 'This is for lines that have nothing to do with the absorption of fixed overheads.' },
    absorption: { label: 'Only in absorption costing', means: 'This is for lines that arise when fixed overheads are charged to units.' },
    marginal: { label: 'Only in marginal costing', means: 'This is for lines that treat the fixed overheads as one sum for the period.' },
    other: { label: 'In both, but with different amounts', means: 'This is for lines worked with the margin of a unit or with the value of stock.' },
  },
  ask: 'More was made than was sold. In which statement from budgeted to actual profit does this line stand?',
  hints: ['Does the line depend on how fixed overheads are treated?'],
  items: [
    item('Sales price variance', 'both', 'other', 'It is units sold × the change in price. No cost comes into it.'),
    item('Material usage variance', 'both', 'absorption', 'Material is a variable cost and is charged to units in both systems.'),
    item('Labour rate variance', 'both', 'other', 'Hours paid × the change in the rate do not depend on overheads.'),
    item('Variable overhead efficiency variance', 'both', 'absorption', 'Variable overheads are charged to units in both systems.'),
    item('Fixed overhead expenditure variance', 'both', 'absorption', 'The money spent can differ from the budget, however it is charged.'),
    item('Fixed overhead volume variance', 'absorption', 'both', 'Only a system that absorbs fixed overheads can absorb too many or too few.'),
    item('Fixed overhead capacity variance', 'absorption', 'both', 'It is a part of the fixed overhead volume variance.'),
    item('Fixed overhead efficiency variance', 'absorption', 'both', 'It is a part of the fixed overhead volume variance.'),
    item('Budgeted fixed overheads, taken in one sum off the budgeted contribution', 'marginal', 'both', 'In the other system they are inside the standard cost of the units.'),
    item('Contribution of the actual sales at standard, before fixed overheads', 'marginal', 'both', 'The other system stops at the profit after fixed overheads.'),
    item('Sales margin volume variance, when sales differ from the budget', 'other', 'both', 'One system uses the contribution a unit, and the other the profit a unit.'),
    item('Actual profit of the month', 'other', 'both', 'The fixed overheads in the change of stock make the two profits differ.'),
    item('Sales mix variance of products with different fixed overheads', 'other', 'both', 'Each product has another margin in each system.'),
  ],
});

const MARGIN: Fact[] = [
  fact('The sales price variance is the same in marginal and in absorption costing.', 'The sales price variance is larger in marginal costing, as the contribution is larger than the profit.', 'It is units sold × the difference between two prices.'),
  fact('Marginal costing works the sales volume variance at the contribution a unit.', 'Marginal costing works the sales volume variance at the profit a unit.', 'Fixed overheads are a sum of the period there, and not a cost of a unit.'),
  fact('If a product has a profit a unit, its sales volume variance is larger in marginal costing than in absorption costing.', 'If a product has a profit a unit, its sales volume variance is smaller in marginal costing than in absorption costing.', 'The contribution a unit is the profit and the fixed overheads together.'),
  fact('“Profit price variance” is another name for the sales price variance.', '“Profit price variance” is another name for the material price variance.', 'A change in the selling price changes the profit by the same sum.'),
  fact('“Profit volume variance” is another name for the sales margin volume variance.', '“Profit volume variance” is another name for the fixed overhead volume variance.', 'Units more or fewer × the margin of a unit.'),
  fact('The value method shows the change in sales value, and the margin method shows the change in profit.', 'The value method shows the change in profit, and the margin method shows the change in sales value.', 'The value method leaves out what the units cost.'),
  fact('The profit quantity variance is called profit sub-volume variance in some books.', 'The profit quantity variance is called profit price variance in some books.', 'With the mix variance it makes up the volume variance.'),
  fact('A sales volume variance is worked at standard margins.', 'A sales volume variance is worked at the margins that were really earned.', 'Changes of price and cost have variances of their own.'),
  fact('The budgeted profit is the same in both systems if the plan is to sell all that is made.', 'The budgeted profit is always higher in absorption costing, whatever is planned.', 'Without a change of stock, both charge the same fixed overheads.'),
  fact('A product with a loss a unit after fixed overheads can still have a contribution.', 'A product with a loss a unit after fixed overheads never has a contribution.', 'The contribution is taken before the fixed overheads.'),
  fact('For a product with a contribution but a loss a unit, more sales give opposite signs in the two systems.', 'For a product with a contribution but a loss a unit, more sales give an adverse volume variance in both systems.', 'The margin is above zero in one system and below zero in the other.'),
  fact('All sales variances together, at contribution, show how the sales changed the contribution, with costs at standard.', 'All sales variances together, at contribution, show how the variable costs differed from the standard.', 'Cost variances are worked apart.'),
];
const marginFacts = factTemplate({
  id: 'K30.true-profit-or-contribution',
  conceptId: 'c1',
  difficulty: 'easy',
  about: 'sales variances in marginal and in absorption costing',
  hints: ['What is the margin of a unit in each system?'],
  facts: MARGIN,
});

const match = matchTemplate({
  id: 'K30.match-the-names',
  conceptId: 'c1',
  difficulty: 'medium',
  intro: 'Some books use other names. Match each name with the way in which it is worked.',
  heads: ['Name', 'Worked as'],
  pairs: [
    ['Profit price variance', 'Units sold × (actual price − standard price)'],
    ['Profit volume variance', '(Units sold − budgeted units) × standard margin'],
    ['Profit mix variance', '(Units sold − units sold in the budgeted mix) × standard margin'],
    ['Profit sub-volume variance', '(Units sold in the budgeted mix − budgeted units) × standard margin'],
    ['Sales value volume variance', '(Units sold − budgeted units) × standard price'],
    ['Market size variance', '(Actual market − expected market) × planned share × average margin'],
    ['Market share variance', '(Units sold − planned share of the actual market) × average margin'],
    ['Fixed overhead volume variance', '(Units made − budgeted units) × fixed overheads a unit'],
  ],
  hints: ['Look for the units first, then for the rupees.'],
});

const STOCK: Fact[] = [
  fact('If stock grows, absorption costing shows the higher profit.', 'If stock grows, marginal costing shows the higher profit.', 'A part of the fixed overheads waits in stock and is not charged in this month.'),
  fact('If stock shrinks, marginal costing shows the higher profit.', 'If stock shrinks, absorption costing shows the higher profit.', 'Absorption costing then charges overheads of earlier months as well.'),
  fact('The fixed overhead volume variance follows the units made.', 'The fixed overhead volume variance follows the units sold.', 'Units take up their overheads in the works.'),
  fact('The sales volume variance follows the units sold.', 'The sales volume variance follows the units made.', 'A unit in stock has not earned anything yet.'),
  fact('With absorption costing, profit can rise in a month in which sales fall.', 'With absorption costing, profit always falls in a month in which sales fall.', 'It is enough that much more is made than sold.'),
  fact('Over a long time, with little change of stock, the profits of both systems come close to each other.', 'Over a long time the gap between the profits of the two systems grows without end.', 'What is left in stock in one month is charged in a later one.'),
  fact('The gap between the two profits is the change of stock × the fixed overhead rate.', 'The gap between the two profits is the change of stock × the contribution a unit.', 'Only the fixed overheads are treated in different ways.'),
  fact('A favourable volume variance on units that nobody buys is no gain for the firm.', 'A favourable volume variance on units that nobody buys is a gain in cash.', 'The money for material and wages has gone out, and nothing has come in.'),
  fact('If all that is made is sold and there is no opening stock, both systems show the same profit.', 'If all that is made is sold and there is no opening stock, absorption costing shows the lower profit.', 'All fixed overheads are then charged in the month in both.'),
  fact('The fixed overhead expenditure variance has the same amount in both systems.', 'The fixed overhead expenditure variance does not exist in marginal costing.', 'The budgeted sum and the sum spent do not depend on the system.'),
  fact('To show the actual profit of absorption costing, the volume variance of fixed overheads must be in the statement.', 'To show the actual profit of absorption costing, only the expenditure variance of fixed overheads must be in the statement.', 'More or fewer units made mean that another sum was absorbed than budgeted.'),
  fact('In marginal costing stock is valued without fixed overheads.', 'In marginal costing stock is valued with a share of the fixed overheads.', 'They are charged in full in the month in which they arise.'),
];
const stockFacts = factTemplate({
  id: 'K30.true-stock-and-profit',
  conceptId: 'c3',
  difficulty: 'medium',
  about: 'profit variances when output and sales differ',
  hints: ['Think of a month in which much is made and little is sold.'],
  facts: STOCK,
});

const MARKET: Fact[] = [
  fact('A shift to a product with a higher contribution gives a favourable mix variance in marginal costing.', 'A shift to a product with a higher price always gives a favourable mix variance in marginal costing.', 'Price alone says nothing about what is left after variable costs.'),
  fact('The mix variance at profit and the one at contribution can have opposite signs.', 'The mix variance at profit and the one at contribution always have the same sign.', 'The product with the higher contribution may carry much more of the fixed overheads.'),
  fact('With free capacity, the mix variance at contribution shows what the firm gained or lost.', 'With free capacity, only the mix variance at profit shows what the firm gained or lost.', 'The fixed overheads of the month stay the same, whichever product is sold.'),
  fact('Market size and market share split the quantity variance.', 'Market size and market share split the mix variance.', 'Both look at the total number of units, in the budgeted mix.'),
  fact('The sales office answers for market share more than for market size.', 'The sales office answers for market size more than for market share.', 'The size of the whole market depends mostly on the economy and on fashion.'),
  fact('A firm may lose share and still sell more than planned.', 'A firm that loses share sells less than planned.', 'The market may have grown more than the share fell.'),
  fact('An adverse volume variance with a favourable share variance points to a weak market.', 'An adverse volume variance with a favourable share variance points to a weak sales office.', 'The firm did better than its rivals in a market that shrank.'),
  fact('For three products, the units sold are split in the budgeted mix before the mix variance is worked.', 'For three products, the units sold are split into three equal parts before the mix variance is worked.', 'The plan gives the mix that is used to compare.'),
  fact('If a scarce machine limits output, the mix has to be judged by contribution per machine hour.', 'If a scarce machine limits output, the mix has to be judged by the profit a unit.', 'A shift to a slow product may take hours from two quick ones.'),
  fact('The market share variance needs a figure for the real market, often from a trade body.', 'The market share variance can be worked from the books of the firm alone.', 'The books show only what the firm itself has sold.'),
  fact('Products that do not replace each other should not be put into one mix variance.', 'All products of a firm should be put into one mix variance, whatever they are.', 'A mix has a meaning only if customers choose between the products.'),
  fact('Adding the mix and the quantity variance gives the volume variance.', 'Adding the mix and the price variance gives the volume variance.', 'Both compare units at standard margins.'),
];
const marketFacts = factTemplate({
  id: 'K30.true-mix-and-market',
  conceptId: 'c4',
  difficulty: 'medium',
  about: 'sales mix, market size and market share',
  hints: ['What stays the same when customers change from one product to another?'],
  facts: MARKET,
});

const statements = statementsTemplate({
  id: 'K30.three-statements-two-systems',
  conceptId: 'c6',
  difficulty: 'complex',
  about: 'sales and profit variances in the two systems',
  hints: ['Take each statement by itself, with a small example.'],
  facts: [...MARGIN, ...STOCK, ...MARKET],
});

const tf = tfTemplate({
  id: 'K30.tf-reading-the-report',
  conceptId: 'c6',
  difficulty: 'medium',
  hints: ['What did the decision change in the cash of the firm?'],
  facts: [
    fact('To judge a price cut, the price variance and the volume variance have to be read together.', 'To judge a price cut, the price variance alone is enough.', 'The cut lowers the price in order to sell more units.'),
    fact('With free capacity, additional units bring their contribution, and not only their profit a unit.', 'With free capacity, additional units bring only their profit a unit.', 'The fixed overheads are paid already.'),
    fact('A sales commission belongs to the variable costs when an offer is judged.', 'A sales commission is a fixed cost when an offer is judged.', 'It grows with each unit or with each rupee sold.'),
    fact('A bonus on the profit of absorption costing may reward a manager for filling the store.', 'A bonus on the profit of absorption costing can never reward a manager for filling the store.', 'Each unit made for stock takes fixed overheads out of the charge of the month.'),
    fact('For a decision on next month’s output, marginal costing gives the clearer picture.', 'For a decision on next month’s output, a favourable fixed overhead volume variance gives the clearer picture.', 'Orders and contribution count, and not how much has been absorbed.'),
    fact('Under absorption costing a cut in output to sell old stock lowers the profit of the month.', 'Under absorption costing a cut in output to sell old stock raises the profit of the month.', 'Fewer overheads are absorbed, although the firm does the right thing.'),
    fact('A sales manager should not be praised for a favourable fixed overhead volume variance.', 'A sales manager should be praised for a favourable fixed overhead volume variance.', 'It comes from the units made, and not from the units sold.'),
    fact('A higher sales value can go with a lower contribution.', 'A higher sales value always goes with a higher contribution.', 'This happens when much more is sold at a price that is hardly above the variable cost.'),
    fact('A test in one region should be compared with the plan and with a region without the offer.', 'A test in one region proves its success as soon as sales there are higher than before.', 'Sales may have risen everywhere, with or without the offer.'),
    fact('Units bought early because of an offer may be missing in the next month.', 'Units bought early because of an offer always come on top of the sales of later months.', 'Customers may only have filled their own store.'),
    fact('Published accounts need stock values with a share of the fixed production overheads.', 'Published accounts need stock values without any fixed production overheads.', 'So absorption costing is kept for the accounts, even if the reports to managers use contribution.'),
    fact('If a firm changes its system, the profits of earlier months should be shown again on the new basis.', 'If a firm changes its system, the profits of earlier months can be compared as they are.', 'If not, a change of method looks like a change of performance.'),
  ],
});

export const wordTemplates: Template[] = [...[whichSystem, marginFacts, match, stockFacts, marketFacts, statements].map(twoMarks), twoMarks(tf)];
