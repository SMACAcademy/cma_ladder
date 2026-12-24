/** C33 word templates: what a change does to a cost (c1), differential against marginal cost (c2), profits over several years (c5), and which system serves which purpose (c7). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C22.shared';

type Change = 'added' | 'saved' | 'same' | 'past';
const whatChanges = classifyTemplate<Change>({
  id: 'C33.what-the-change-does-to-a-cost',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    added: { label: 'A cost that the change adds', means: 'This would be paid only if the change is made.' },
    saved: { label: 'A cost that the change saves', means: 'This would be paid only if the change is not made.' },
    same: { label: 'A future cost that is the same either way', means: 'This would still be paid, in the same amount, with or without the change.' },
    past: { label: 'A cost already spent', means: 'This was paid before the choice came up, and nothing can alter it.' },
  },
  ask: 'A bakery packs bread by hand and may hire a packing machine. What is this item in that choice?',
  hints: ['Is the money still to be paid? Would the change alter it?'],
  items: [
    item('The monthly hire of the packing machine', 'added', 'same', 'No machine is hired if packing stays as it is.'),
    item('Electricity used by the packing machine', 'added', 'same', 'Hand packing uses no power of this kind.'),
    item('Special film that only the machine can use', 'added', 'saved', 'It is bought only if the machine comes.'),
    item('Piece wages of the people who pack by hand', 'saved', 'same', 'They are paid by the loaf packed by hand.'),
    item('Paper bags, which only hand packing needs', 'saved', 'added', 'No more bags are bought once the machine is in use.'),
    item('Loaves crushed in hand packing, which the machine would avoid', 'saved', 'past', 'This loss goes on only if hand packing goes on.'),
    item('Rent of the bakery for the coming year', 'same', 'past', 'It is still to be paid, and it is the same for both ways of packing.'),
    item('Flour and yeast for next month’s bread', 'same', 'added', 'The same bread is baked, however it is packed.'),
    item('Next month’s salary of the bakery manager', 'same', 'saved', 'The manager is needed in either case.'),
    item('The fee paid last month for a report on packing machines', 'past', 'added', 'The report is paid for, whatever is now decided.'),
    item('The price paid two years ago for the hand-packing tables', 'past', 'same', 'The money has gone. Only what the tables would fetch now could matter.'),
    item('The cost of a trial of the machine held in the last quarter', 'past', 'added', 'The trial is over and paid for.'),
  ],
});

type Idea = 'marginal' | 'differential' | 'both' | 'neither';
const whichCost = classifyTemplate<Idea>({
  id: 'C33.marginal-or-differential-cost',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    marginal: { label: 'Marginal cost only', means: 'This would mean that it does not hold for differential cost.' },
    differential: { label: 'Differential cost only', means: 'This would mean that it does not hold for marginal cost.' },
    both: { label: 'Both of them', means: 'This would mean that the two ideas agree on this point.' },
    neither: { label: 'Neither of them', means: 'This would mean that the point belongs to some other idea of cost.' },
  },
  ask: 'Is this true of marginal cost, of differential cost, of both or of neither?',
  hints: ['One is the variable cost of a unit. The other is the change in total cost between two choices.'],
  items: [
    item('It never holds any fixed cost.', 'marginal', 'both', 'Differential cost takes in fixed cost that changes with the choice.'),
    item('It can be the value placed on stock in the accounts of a costing system.', 'marginal', 'neither', 'Marginal costing values stock at variable cost. Differential cost is worked out outside the accounts.'),
    item('It is the variable cost of one unit, taken as the same for every unit.', 'marginal', 'both', 'Differential cost is a total for a whole step, and may include a jump in fixed cost.'),
    item('It includes the salary of an extra supervisor hired for a second shift.', 'differential', 'both', 'The salary is fixed, but it comes with the second shift.'),
    item('It is the total cost of one plan less the total cost of another.', 'differential', 'neither', 'That difference is its very meaning.'),
    item('It can compare two methods that make the same number of units.', 'differential', 'marginal', 'No extra unit is made, so there is no question of the variable cost of one more.'),
    item('It includes the material used up in extra units.', 'both', 'marginal', 'Extra material is a variable cost and also a part of the change in total cost.'),
    item('It helps to decide on extra output within present capacity.', 'both', 'differential', 'If no fixed cost changes, the two give the same figure.'),
    item('It leaves out a factory rent that stays the same.', 'both', 'marginal', 'The rent is not variable, and it does not differ between the choices.'),
    item('It is the total cost divided by the units made.', 'neither', 'both', 'That is average cost, which holds a share of all fixed cost.'),
    item('It charges each unit with a share of the present rent.', 'neither', 'differential', 'That is done in absorption costing.'),
    item('It is found by adding a normal profit to full cost.', 'neither', 'marginal', 'That gives a price, not a cost.'),
  ],
});

const DIFFERENTIAL: Fact[] = [
  fact('Differential cost is worked out from total costs, not from costs per unit.', 'Differential cost is worked out from costs per unit, not from total costs.', 'A cost per unit falls when fixed cost is spread wider, and that hides the change in the total.'),
  fact('Differential cost can be found under marginal costing and under absorption costing alike.', 'Differential cost can be found only where marginal costing is in use.', 'It compares two totals, however the accounts are kept.'),
  fact('Differential cost may include a fixed cost that changes with the choice.', 'Differential cost takes in variable cost and never any fixed cost.', 'What counts is whether the total differs between the choices.'),
  fact('A choice pays when differential revenue is more than differential cost.', 'A choice pays when differential revenue is more than the total cost of the chosen plan.', 'Only the changes in revenue and cost are compared.'),
  fact('Differential costs are not entered in the books as costs of products.', 'Differential costs are entered in the books as costs of products.', 'They are worked out for one decision and serve no purpose after it.'),
  fact('When output falls, the drop in total cost is called decremental cost.', 'When output falls, the drop in total cost is called opportunity cost.', 'It is differential cost read downwards.'),
  fact('Differential cost looks at the future, though past figures may help to estimate it.', 'Differential cost looks at the past, and future figures have no place in it.', 'It is the difference that a choice still to be made will bring.'),
  fact('With no change in fixed cost, differential cost equals the marginal cost of the extra units.', 'With no change in fixed cost, differential cost equals the full cost of the extra units, fixed overhead included.', 'Then only variable cost can move.'),
  fact('An extra sale can pay even if its price is below the average cost.', 'An extra sale can pay only if its price is above the average cost.', 'The average holds fixed cost that would be paid in any case.'),
];

const YEARS_FACTS: Fact[] = [
  fact('Over a period in which stock starts and ends at nil, both systems show the same total profit.', 'Over a period in which stock starts and ends at nil, absorption costing shows the higher total profit.', 'All the overhead has then been charged under both.'),
  fact('With steady prices and costs, marginal costing profit moves with sales.', 'With steady prices and costs, marginal costing profit moves with output.', 'Each unit sold adds the same contribution, and the fixed cost is charged in full each year.'),
  fact('Under absorption costing, profit can rise in a year when sales fall.', 'Under absorption costing, profit cannot rise in a year when sales fall.', 'If much is made for stock, more overhead is carried forward than the lost sales would have earned.'),
  fact('Overhead held in closing stock is charged in the year when that stock is sold.', 'Overhead held in closing stock is charged in the year when that stock is made.', 'That is why the gap between the two profits turns round later.'),
  fact('With steady unit costs, absorption costing shows the lower profit when stock falls.', 'With steady unit costs, absorption costing shows the higher profit when stock falls.', 'Overhead of earlier years is then charged along with that of this year.'),
  fact('If the overhead rate changes from year to year, opening and closing stock carry different rates.', 'If the overhead rate changes from year to year, all stock is restated at the newest rate.', 'Stock keeps the cost at which it was made.'),
  fact('When output equals sales and unit costs do not change, the two systems agree on the profit of the year.', 'When output equals sales and unit costs do not change, marginal costing shows the lower profit for the year.', 'The overhead brought in with opening stock equals that taken out with closing stock.'),
  fact('Output below normal leaves some fixed overhead under-absorbed.', 'Output below normal leaves some fixed overhead over-absorbed.', 'The rate was set to recover all of it at normal output.'),
];

const CHOICE: Fact[] = [
  fact('Published accounts value stock with a fair share of fixed production overhead.', 'Published accounts value stock at variable cost only.', 'The accounting standard on inventories asks for the full cost of production.'),
  fact('A bonus tied to absorption costing profit can tempt a manager to make goods for stock.', 'A bonus tied to marginal costing profit can tempt a manager to make goods for stock.', 'Only absorption costing lets unsold units carry overhead forward and lift the profit.'),
  fact('Even where stock is small, absorption costing may mislead on a single extra order.', 'Where stock is small, absorption costing is a safe guide to a single extra order.', 'The full cost of a unit includes overhead that the order does not change.'),
  fact('In the long run, prices must cover fixed cost, which marginal cost alone does not show.', 'In the long run, prices need cover marginal cost only.', 'A firm that never recovers its fixed cost cannot go on.'),
  fact('In a trade with stock built up for a season, marginal costing can show heavy losses in the quiet months.', 'In a trade with stock built up for a season, marginal costing spreads the profit evenly over the months.', 'The fixed cost of each month is charged at once, though the sales come later.'),
  fact('Splitting costs into fixed and variable takes judgement, and marginal costing depends on it.', 'Splitting costs into fixed and variable takes judgement, but marginal costing does not depend on it.', 'A poor split gives a wrong contribution.'),
  fact('As machines replace piece workers, variable cost becomes a smaller part of total cost.', 'As machines replace piece workers, variable cost becomes a larger part of total cost.', 'Machines bring fixed cost, so a statement of variable cost alone tells less.'),
  fact('Under marginal costing no fixed overhead is under-absorbed, as none is absorbed at all.', 'Under marginal costing the under-absorbed fixed overhead is charged to the profit and loss.', 'It is charged to the period as a whole.'),
  fact('A product line can be judged by its contribution less the fixed cost that it alone causes.', 'A product line can be judged only by its profit after a share of all fixed cost.', 'The shared cost would remain without the line.'),
];

type Need = 'marginal' | 'absorption' | 'differential' | 'opportunity';
const whichStatement = classifyTemplate<Need>({
  id: 'C33.which-figures-the-manager-needs',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    marginal: { label: 'A contribution statement', means: 'It shows contribution, and charges fixed cost to the period.' },
    absorption: { label: 'A full cost with overhead absorbed', means: 'It gives each unit a share of fixed production overhead.' },
    differential: { label: 'A comparison of total costs and revenues', means: 'It sets out only what changes between two plans.' },
    opportunity: { label: 'The benefit given up elsewhere', means: 'It is the value of the best use that has to be passed over.' },
  },
  ask: 'Which figures does this task need most?',
  hints: ['Is the task about stock, about how profit follows sales, about a change of plan, or about a use given up?'],
  items: [
    item('Valuing the closing stock of finished goods for the published balance sheet', 'absorption', 'marginal', 'The accounting standard on inventories asks for a share of fixed production overhead.'),
    item('Finding the full production cost of a job for a customer who pays cost plus 10%', 'absorption', 'differential', 'The agreed price rests on full cost.'),
    item('Setting a rate that recovers the year’s factory overhead from normal output', 'absorption', 'marginal', 'Recovering overhead from units is what absorption means.'),
    item('Showing the board how each product line adds to one common pool of fixed cost', 'marginal', 'absorption', 'Contribution by product shows this, with no sharing of the pool.'),
    item('Reporting monthly profits that rise and fall only with sales', 'marginal', 'absorption', 'With fixed cost charged to the month, changes in stock cannot move the profit.'),
    item('Explaining how much a fall of 100 units in sales takes off the profit', 'marginal', 'opportunity', 'Each lost unit takes away its contribution.'),
    item('Choosing between 60% and 80% of capacity, with one more supervisor at 80%', 'differential', 'marginal', 'A fixed cost changes too, so the two totals must be compared.'),
    item('Deciding whether to stop serving a town, which would save a van and a driver', 'differential', 'absorption', 'Revenue lost is set against all the costs saved.'),
    item('Comparing a hand method with a machine method for the same output', 'differential', 'marginal', 'Variable and fixed costs both differ between the methods.'),
    item('Charging a new plan with the rent the firm could get by letting its empty shed', 'opportunity', 'differential', 'The rent is given up if the plan takes the shed.'),
    item('Counting the profit lost on another product when its skilled workers are moved', 'opportunity', 'marginal', 'The contribution of the other product is the use passed over.'),
    item('Valuing steel in store that could be sold today at a price above its book cost', 'opportunity', 'absorption', 'Using the steel means giving up its present price.'),
  ],
});

export const wordTemplates: Template[] = [
  ...[
    whatChanges,
    whichCost,
    whichStatement,
    factTemplate({ id: 'C33.true-differential-cost', conceptId: 'c2', difficulty: 'easy', about: 'differential cost', facts: DIFFERENTIAL, hints: ['It is the change in total cost between two choices.'] }),
    factTemplate({ id: 'C33.true-two-systems-over-years', conceptId: 'c5', difficulty: 'medium', about: 'profits under the two systems', facts: YEARS_FACTS, hints: ['Follow the overhead that is held in stock.'] }),
    factTemplate({ id: 'C33.true-which-system', conceptId: 'c7', difficulty: 'medium', about: 'the uses and limits of the two systems', facts: CHOICE, hints: ['What does each system do with fixed production overhead?'] }),
    statementsTemplate({ id: 'C33.three-statements-differential', conceptId: 'c2', difficulty: 'complex', about: 'differential cost', facts: DIFFERENTIAL, hints: ['Take each statement by itself.'] }),
    statementsTemplate({ id: 'C33.three-statements-two-systems', conceptId: 'c7', difficulty: 'complex', about: 'marginal and absorption costing', facts: [...YEARS_FACTS, ...CHOICE], hints: ['Ask where the fixed production overhead goes.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'C33.tf-over-years', conceptId: 'c6', difficulty: 'medium', facts: YEARS_FACTS, hints: ['What happens to the overhead in opening and closing stock?'] }),
];
