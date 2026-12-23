/** C24 word templates: which costs matter for a choice (c1), the basis for ranking products (c2), and rules for buying, special orders, closing down and dropping a line. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C22.shared';

const RULE_FACTS: Fact[] = [
  fact('A cost already spent has no bearing on what to do next.', 'A cost already spent should be recovered before anything new is tried.', 'No choice can change it, so it is the same whatever is decided.'),
  fact('Only costs and revenues that differ between the choices matter.', 'Every cost in the books matters to a choice.', 'What is the same either way cancels out.'),
  fact('A fixed cost that would be saved by a choice counts in that choice.', 'A fixed cost never counts in a short-term choice.', 'The test is whether it changes, not what it is called.'),
  fact('Contribution given up on other work is a cost of a choice.', 'Contribution given up on other work can be ignored, since nothing is paid.', 'The firm is worse off by that sum, though no bill arrives.'),
  fact('Depreciation on a machine already owned does not matter to its use on a new order.', 'Depreciation on a machine already owned must be charged to a new order.', 'It spreads a price already paid. It matters only if the order wears the machine out sooner.'),
  fact('Material in stock with no other use costs a job only what it could be sold for.', 'Material in stock costs a job the price at which it was bought.', 'The purchase price is spent. What is given up is the sale.'),
  fact('Material in stock that is used all the time costs a job its price of replacement.', 'Material in stock that is used all the time costs a job nothing.', 'What the job takes must be bought again for other work.'),
  fact('With spare capacity, any choice that adds contribution adds to profit.', 'With spare capacity, a choice adds to profit only if it covers full cost.', 'Fixed cost is met in any case, so extra contribution is extra profit.'),
];

type CostKind = 'extra' | 'sunk' | 'committed' | 'given';
const whichCost = classifyTemplate<CostKind>({
  id: 'C24.costs-that-matter',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    extra: { label: 'It counts: an extra payment caused by the order', means: 'This is money that would be paid only if the order is taken.' },
    given: { label: 'It counts: income given up for the order', means: 'This is income that the firm would lose by taking the order.' },
    sunk: { label: 'It does not count: already spent', means: 'This is money paid before the choice arose.' },
    committed: { label: 'It does not count: it must be paid anyway', means: 'This is a future payment that is the same with or without the order.' },
  },
  ask: 'A firm is thinking of taking a one-time order. How does this item enter the choice?',
  hints: ['Would the sum change if the order were refused?'],
  items: [
    item('Material that has to be bought for the order.', 'extra', 'committed', 'Without the order, it would not be bought.'),
    item('Overtime pay to workers for the hours spent on the order.', 'extra', 'committed', 'The overtime is worked only because of the order.'),
    item('Special packing that the customer asks for.', 'extra', 'given', 'It is bought for this customer only.'),
    item('Hire of a mould needed for this order alone.', 'extra', 'sunk', 'The mould is not hired if the order is refused. That it is a fixed sum makes no difference.'),
    item('Rent that a neighbour would pay for the space the order will fill.', 'given', 'extra', 'If the order is taken, the space cannot be let.'),
    item('Contribution on regular goods that would have to be dropped to make room.', 'given', 'committed', 'Those sales are lost only because of the order.'),
    item('The price a dealer offers for old stock that the order would use up.', 'given', 'sunk', 'By using the stock the firm loses this sale.'),
    item('The sum paid last year for a machine that the order will use.', 'sunk', 'committed', 'It was paid long ago and cannot be changed.'),
    item('Fees paid last month to study whether the order could be made.', 'sunk', 'extra', 'The study is done and paid for, whatever is decided now.'),
    item('The purchase price of cloth bought two years ago, for which there is no other use.', 'sunk', 'extra', 'The money is spent. Only what the cloth could fetch now would count.'),
    item('Next month’s salary of the works manager, who will also watch over the order.', 'committed', 'extra', 'The salary is the same with or without the order.'),
    item('The factory rent for the coming quarter, under a lease that cannot be ended.', 'committed', 'given', 'It has to be paid whatever is decided.'),
    item('A share of head-office cost that the books would charge to the order.', 'committed', 'extra', 'Only the sharing changes. The total paid by the firm does not.'),
  ],
});

type Basis = 'unit' | 'labour' | 'machine' | 'material' | 'ratio';
const whichBasis = classifyTemplate<Basis>({
  id: 'C24.how-to-rank-products',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    unit: { label: 'Contribution per unit', means: 'This suits a limit on the number of units that can be made or sold in all.' },
    labour: { label: 'Contribution per labour hour', means: 'This suits a shortage of workers or of their time.' },
    machine: { label: 'Contribution per machine hour', means: 'This suits a shortage of machine time.' },
    material: { label: 'Contribution per kg of material', means: 'This suits a shortage of the material.' },
    ratio: { label: 'P/V ratio', means: 'This suits a limit on total sales in rupees.' },
  },
  ask: 'By which figure should the firm rank its products?',
  hints: ['Name the thing that is short. Then ask what each unit of it earns.'],
  items: [
    item('Trained welders are hard to find, and there are orders enough for every product.', 'labour', 'machine', 'Welders’ time is the key factor.'),
    item('Many workers are away for the harvest, while machines stand idle.', 'labour', 'machine', 'Hours of labour limit output, not hours of machines.'),
    item('The union has agreed to no more overtime, and all products need hand finishing.', 'labour', 'unit', 'The hours of the workers are the limit.'),
    item('One moulding press shapes all products and already runs day and night.', 'machine', 'labour', 'The hours of the press are the key factor.'),
    item('The oven is full at all hours. Workers often wait for it.', 'machine', 'labour', 'Oven time is short, and labour is not.'),
    item('Power cuts leave the looms only five working hours a day.', 'machine', 'material', 'Loom hours limit what can be woven.'),
    item('Copper is rationed, and every product uses some of it.', 'material', 'machine', 'Each kilogram of copper should earn as much as it can.'),
    item('A flood has cut the supply of cane pulp by half, and the mill could make far more.', 'material', 'labour', 'The pulp is the key factor.'),
    item('Import rules allow only 4 tonnes of resin a month.', 'material', 'ratio', 'Resin is what is short.'),
    item('The firm’s dealers together can spend no more than ₹ 50 lakh on its goods this season.', 'ratio', 'unit', 'The limit is on sales value, so each rupee of sales should bring the most contribution.'),
    item('A licence caps the total sales value of the firm for the year.', 'ratio', 'material', 'Contribution per rupee of sales decides the order.'),
    item('The only van can carry 900 boxes a week, and every product fills one box.', 'unit', 'machine', 'The number of units is the limit, so each unit should earn the most.'),
    item('The shop has stands for 60 bicycles. Any model takes one stand.', 'unit', 'ratio', 'Each stand holds one unit, so rank by what a unit contributes.'),
  ],
});

const BUY_ORDER_FACTS: Fact[] = [
  fact('Buy a part when its price is below the cost that would be saved by not making it.', 'Buy a part when its price is below its full cost of making.', 'Full cost holds fixed cost that goes on after the part is bought.'),
  fact('If the space set free by buying can be used, its earnings count in favour of buying.', 'The use of the space set free has nothing to do with the choice to buy.', 'Making the part means giving up those earnings.'),
  fact('Quality, steady supply and secrecy may outweigh a small saving from buying.', 'The lower cost settles a choice between making and buying.', 'A late or poor part can stop the whole line, and that cost is not in the figures.'),
  fact('With no spare capacity, making a part has to bear the contribution of the work it displaces.', 'With no spare capacity, making a part costs only its variable cost.', 'The displaced work would have earned contribution.'),
  fact('A special order can be sold below full cost if there is spare capacity.', 'A special order must always be priced above full cost.', 'Any price above the extra cost of the order leaves something towards fixed cost.'),
  fact('A low price for one buyer may spoil the price paid by regular buyers.', 'A low price for one buyer has no effect on regular buyers.', 'If they hear of it they may ask for the same, so the markets must be kept apart.'),
  fact('For export, duty refunds and other benefits reduce the lowest price that can be quoted.', 'For export, duty refunds and other benefits raise the lowest price that can be quoted.', 'They are income that comes only with the order.'),
  fact('The lowest price for a special order is its extra cost plus any contribution lost elsewhere.', 'The lowest price for a special order is the regular price less a discount.', 'Below that sum the firm would be better off refusing.'),
  fact('Commission saved on a direct order lowers the cost of that order.', 'Commission is charged to every order, direct or not.', 'Only costs that the order itself causes are counted.'),
];

const CLOSE_FACTS: Fact[] = [
  fact('A firm may do better to work at a loss than to close, if contribution covers the fixed cost saved by closing.', 'A firm that works at a loss should always close.', 'After closing, some fixed cost still has to be paid, and it is a loss without any contribution.'),
  fact('The shut-down point lies below the break-even point.', 'The shut-down point lies above the break-even point.', 'Contribution has to cover only the fixed cost that closing would save, not all of it.'),
  fact('Costs of closing and opening again count against a short closure.', 'Costs of closing and opening again are the same as other fixed cost and do not count.', 'They arise only if the plant is closed.'),
  fact('A product with positive contribution may be worth keeping though the books show a loss on it.', 'A product that shows a loss in the books should be dropped.', 'The loss may come only from fixed cost that would be paid in any case.'),
  fact('Dropping a product saves only the fixed cost that belongs to it alone.', 'Dropping a product saves all the fixed cost charged to it.', 'Shared fixed cost simply falls on the products that remain.'),
  fact('A product with low contribution may be kept because it brings buyers for others.', 'Each product should be judged as though the others did not exist.', 'If its sales pull others along, dropping it loses their contribution too.'),
  fact('Trained workers who may not return are a reason to keep a plant running.', 'The only point in a closure is the figures of the closed months.', 'Losing skilled people and customers can cost more than the months saved.'),
  fact('A higher level of output is worth while as long as extra revenue is above extra cost.', 'A higher level of output is worth while as long as cost per unit falls.', 'If the price must fall too, a lower unit cost may still mean less profit.'),
  fact('The book value of an old machine does not count in the choice to replace it.', 'An old machine should be kept until its book value is nil.', 'It is money already spent. What the machine can be sold for does count.'),
];

const METHOD_FACTS: Fact[] = [
  fact('Below the indifference point, the method with the lower fixed cost is cheaper.', 'Below the indifference point, the method with the lower variable cost is cheaper.', 'At low output there are too few units to win back the higher fixed cost.'),
  fact('Above the indifference point, the method with the lower variable cost is cheaper.', 'Above the indifference point, the method with the lower fixed cost is cheaper.', 'Each extra unit widens its advantage.'),
  fact('At the indifference point, two methods have the same total cost.', 'At the indifference point, both methods just break even.', 'The point compares costs with each other, not with sales.'),
  fact('A method with higher fixed cost loses more when output falls short.', 'A method with higher fixed cost loses less when output falls short.', 'Its fixed cost goes on while contribution drops.'),
  fact('If one method has both lower fixed and lower variable cost, there is no indifference point.', 'Any two methods have an indifference point.', 'One of them is then cheaper at every output.'),
  fact('With the same price, the method that costs less in all earns more.', 'With the same price, the method that breaks even first always earns more.', 'A low break-even point says nothing about profit at high output.'),
  fact('The surer a firm is of high output, the better a costly machine with low running cost looks.', 'The less sure a firm is of its output, the better a costly machine with low running cost looks.', 'The machine pays only if enough units share its fixed cost.'),
  fact('The indifference point is the difference in fixed cost ÷ the difference in variable cost per unit.', 'The indifference point is the sum of the fixed costs ÷ the difference in variable cost per unit.', 'The extra fixed cost must be won back by the saving on each unit.'),
];

export const wordTemplates: Template[] = [
  ...[
    whichCost,
    whichBasis,
    factTemplate({ id: 'C24.true-relevant-cost', conceptId: 'c1', difficulty: 'easy', about: 'the costs that matter for a choice', facts: RULE_FACTS, hints: ['What would be different if the choice went the other way?'] }),
    factTemplate({ id: 'C24.true-buying-and-orders', conceptId: 'c3', difficulty: 'medium', about: 'make-or-buy choices and special orders', facts: BUY_ORDER_FACTS, hints: ['Compare what is paid with what is saved.'] }),
    factTemplate({ id: 'C24.true-choice-of-method', conceptId: 'c7', difficulty: 'medium', about: 'choosing between two methods of production', facts: METHOD_FACTS, hints: ['One method costs more to set up and less to run.'] }),
    statementsTemplate({ id: 'C24.three-statements-closing', conceptId: 'c5', difficulty: 'complex', about: 'closing down, dropping a product and changing the level of output', facts: CLOSE_FACTS, hints: ['Ask which costs would really stop.'] }),
    statementsTemplate({ id: 'C24.three-statements-decisions', conceptId: 'c4', difficulty: 'complex', about: 'short-term decisions', facts: [...BUY_ORDER_FACTS, ...RULE_FACTS, ...METHOD_FACTS], hints: ['Take each statement by itself.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'C24.tf-dropping-and-closing', conceptId: 'c6', difficulty: 'medium', facts: CLOSE_FACTS, hints: ['Which costs go on after the change?'] }),
];
