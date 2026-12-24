/** C42 word templates: which variance an event shows in (c8), the two methods (c1), mix and quantity (c4, c6), the basis of the mix (c7), causes (c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C40.shared';

type Var = 'price' | 'mix' | 'quantity' | 'cost';
const shows = classifyTemplate<Var>({
  id: 'C42.which-variance-shows-it',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    price: { label: 'Sales price variance', means: 'This shows units sold for more or less than the budgeted price.' },
    mix: { label: 'Sales mix variance', means: 'This shows other proportions of the products within the same total of units.' },
    quantity: { label: 'Sales quantity variance', means: 'This shows more or fewer units in all, with the proportions unchanged.' },
    cost: { label: 'No sales variance', means: 'This would fit an event that changes only what the goods cost.' },
  },
  ask: 'A firm sells several products and compares each month with its budget. In which sales variance does the event show most directly?',
  hints: ['Did the price, the proportions, the total number of units or the cost change?'],
  items: [
    item('A rival cut its prices, and the firm had to match them to keep its orders.', 'price', 'quantity', 'The units were kept, but each was sold for less.'),
    item('Regular buyers were given a special discount that was not in the budget.', 'price', 'mix', 'The buyers paid less than the budgeted price.'),
    item('During a shortage the firm sold all its products at a premium.', 'price', 'quantity', 'Each unit brought more than budgeted.'),
    item('Buyers moved from the costly model to the cheap one, and the total number sold did not change.', 'mix', 'price', 'Only the proportions changed. Each model kept its price.'),
    item('Salespeople pushed the easy product and neglected the others, with the same total of units.', 'mix', 'quantity', 'The total stayed, and the shares of the products moved.'),
    item('A shortage of one product made buyers take another product of the firm in its place.', 'mix', 'quantity', 'One product took the place of the other in the same total.'),
    item('A new branch raised the sales of every product by the same percentage.', 'quantity', 'mix', 'More units were sold in the same proportions.'),
    item('A strike in the transport trade cut the sales of every product by a tenth.', 'quantity', 'price', 'Fewer units in all, with no change in the proportions.'),
    item('Demand in the whole trade fell, and all products of the firm lost in step.', 'quantity', 'mix', 'All products moved together, so the mix is as budgeted.'),
    item('The raw material used in all the products became dearer.', 'cost', 'price', 'The selling side is as budgeted. The change belongs to the material variances.'),
    item('Workers needed more hours than standard for the goods that were sold.', 'cost', 'quantity', 'Sales margins use standard cost, so this shows in the labour variances only.'),
  ],
});

const METHODS: Fact[] = [
  fact('The price variance is the same amount under the value method and the margin method.', 'The price variance is larger under the value method than under the margin method.', 'A rupee less on the price is a rupee less of sales and of profit.'),
  fact('By margin, a unit not sold loses only its budgeted profit.', 'By margin, a unit not sold loses its whole selling price.', 'Its cost is saved as well.'),
  fact('Margin variances fit into a statement that leads from budgeted to actual profit.', 'Value variances fit into a statement that leads from budgeted to actual profit.', 'A change in sales is not a change in profit.'),
  fact('For sales, an actual figure above the budget is favourable.', 'For sales, an actual figure above the budget is adverse.', 'This is the opposite of a cost.'),
  fact('Sales margins are worked at standard cost, even if the goods really cost more.', 'Sales margins are worked at actual cost, so that they show the true profit.', 'Changes in cost have variances of their own.'),
  fact('Price and volume variances add up to the total sales variance.', 'Price, volume and mix variances add up to the total sales variance.', 'The mix is already a part of volume.'),
  fact('Under marginal costing the margin of a unit is its contribution.', 'Under marginal costing the margin of a unit is its profit after fixed costs.', 'Fixed costs do not change with the units sold.'),
  fact('The price variance is worked on the units sold.', 'The price variance is worked on the units budgeted.', 'Nothing is gained or lost on units that nobody bought.'),
];
const methods = factTemplate({
  id: 'C42.true-two-methods',
  conceptId: 'c1',
  difficulty: 'easy',
  about: 'sales variances by value and by margin',
  hints: ['What happens to the profit if one unit less is sold?'],
  facts: METHODS,
});

const match = matchTemplate({
  id: 'C42.match-the-comparison',
  conceptId: 'c1',
  difficulty: 'medium',
  intro: 'Sales are analysed by value, and the mix is measured in units. Match each variance with the two amounts that it compares.',
  heads: ['Variance', 'Compares'],
  pairs: [
    ['Total sales variance', 'Actual sales with budgeted sales'],
    ['Price variance', 'Units sold at actual prices with the same units at budgeted prices'],
    ['Volume variance', 'Units sold with budgeted units, both at budgeted prices'],
    ['Mix variance', 'Units sold with the same total in the budgeted mix, at budgeted prices'],
    ['Quantity variance', 'The actual total in the budgeted mix with the budgeted units, at budgeted prices'],
  ],
  hints: ['Start with the variance in which prices differ.', 'Mix and quantity together make the volume variance.'],
});

const MIX: Fact[] = [
  fact('Mix and quantity variances add up to the volume variance.', 'Mix and price variances add up to the volume variance.', 'Volume compares units only, so price has no part in it.'),
  fact('A firm with one product has no mix variance.', 'A firm with one product has a mix variance equal to its volume variance.', 'There are no proportions that could change.'),
  fact('If all products sell 10% above the budget, there is a quantity variance and no mix variance.', 'If all products sell 10% above the budget, there is a mix variance and no quantity variance.', 'The proportions are as budgeted.'),
  fact('A move towards products with a low margin makes the margin mix variance adverse.', 'A move towards products with a low margin makes the margin mix variance favourable.', 'The same number of units earns less.'),
  fact('Sales can rise in rupees while the margin mix variance is adverse.', 'If sales rise in rupees, the margin mix variance cannot be adverse.', 'Costly products may carry a small margin.'),
  fact('The mix variances of single products, in units, always add up to nil.', 'The mix variances of single products, in units, add up to the change in total units.', 'What one product gains in the mix, others lose. Only the rupees differ.'),
  fact('With the budgeted margins of all products equal, the margin mix variance is nil.', 'With the budgeted prices of all products equal, the margin mix variance is nil.', 'It does not matter then which of them is sold.'),
  fact('The quantity variance can be found from the total units and the average budgeted margin.', 'The quantity variance can be found from the total units and the actual average margin.', 'The budgeted mix has the budgeted average.'),
];
const mixFacts = factTemplate({
  id: 'C42.true-mix-and-quantity',
  conceptId: 'c4',
  difficulty: 'medium',
  about: 'the mix and the quantity variance of sales',
  hints: ['Mix: the proportions. Quantity: the total.'],
  facts: MIX,
});

const tf = tfTemplate({
  id: 'C42.tf-basis-of-the-mix',
  conceptId: 'c7',
  difficulty: 'medium',
  hints: ['What is split in the budgeted ratio: units, or rupees at budgeted prices?'],
  facts: [
    fact('A mix measured in units and a mix measured in rupees can give two different mix variances.', 'A mix measured in units and a mix measured in rupees always give the same mix variance.', 'The budgeted ratio of units is not the budgeted ratio of rupees, unless the prices are equal.'),
    fact('The volume variance is the same whether the mix is measured in units or in rupees.', 'The volume variance changes when the mix is measured in rupees in place of units.', 'Volume needs no split. Only mix and quantity change places.'),
    fact('By value, with the mix measured in rupees, the total mix variance is nil.', 'By value, with the mix measured in rupees, the total mix variance equals the volume variance.', 'The same rupees are only shared out in another way.'),
    fact('Products sold in metres, litres and pieces are best mixed in rupees.', 'Products sold in metres, litres and pieces are best mixed in units.', 'Units of different kinds cannot be added.'),
    fact('An answer should state whether the mix is taken in units or in rupees.', 'An answer need not state the basis of the mix, since only one is in use.', 'Both are used, and they split the volume variance differently.'),
    fact('For a mix in rupees, actual units are valued at budgeted prices before the split.', 'For a mix in rupees, the actual sales at actual prices are split.', 'Otherwise a change in price would slip into the mix variance.'),
    fact('The price variance does not depend on how the mix is measured.', 'The price variance is larger when the mix is measured in rupees.', 'It compares prices, unit by unit.'),
    fact('If all budgeted prices are equal, a mix in units and a mix in rupees agree.', 'If all actual prices are equal, a mix in units and a mix in rupees agree.', 'Then the rupees at budgeted prices follow the units exactly.'),
  ],
});

const CAUSES: Fact[] = [
  fact('A fall in the whole market is not the fault of the sales team, but a fall in market share may be.', 'A fall in the whole market is the fault of the sales team, but a fall in market share is not.', 'The share shows how the firm did against its rivals.'),
  fact('Market size and market share variances split the quantity variance.', 'Market size and market share variances split the price variance.', 'Both explain why more or fewer units were sold.'),
  fact('An adverse price variance and a favourable volume variance may come from one price cut.', 'An adverse price variance and a favourable volume variance must have separate causes.', 'A lower price brings more buyers.'),
  fact('A commission on turnover may lead to a favourable value and an adverse margin mix.', 'A commission on turnover makes sure that the margin mix variance is favourable.', 'Salespeople then push dear products, whatever they earn.'),
  fact('Goods that could not be delivered make the sales volume variance adverse, though sellers did their work.', 'Goods that could not be delivered have no effect on the sales volume variance.', 'The works may have to explain a sales variance.'),
  fact('A poor quality of goods may show in sales variances as well as in cost variances.', 'A poor quality of goods can show in cost variances only.', 'Buyers ask for discounts or stay away.'),
  fact('A price cut is worth making if the margin gained on more units exceeds the adverse price variance.', 'A price cut is worth making if the sales gained on more units exceed the adverse price variance.', 'The extra units also bring extra costs.'),
  fact('A budget based on too large a market gives an adverse variance that says little about the sellers.', 'A budget based on too large a market gives a favourable market size variance.', 'The forecast was wrong, not the work.'),
];
const causes = statementsTemplate({
  id: 'C42.three-statements-causes',
  conceptId: 'c8',
  difficulty: 'complex',
  about: 'what lies behind sales variances',
  hints: ['Take each statement by itself.', 'Ask what the event does to price, to units and to margin.'],
  facts: [...CAUSES, ...MIX.slice(3, 5)],
});

export const wordTemplates: Template[] = [...[shows, methods, match, mixFacts, causes].map(twoMarks), twoMarks(tf)];
