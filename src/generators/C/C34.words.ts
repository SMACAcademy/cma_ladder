/** C34 word templates: how a price was built (c2), what to check before a cheap sale (c7), and facts on price limits (c1), special orders (c5) and prices in hard times (c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C22.shared';

type Basis = 'full' | 'marginal' | 'capital' | 'market';
const pricingBasis = classifyTemplate<Basis>({
  id: 'C34.how-the-price-was-set',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    full: { label: 'Full cost plus a percentage', means: 'It starts from cost with a share of fixed cost in it.' },
    marginal: { label: 'Variable cost plus a contribution', means: 'It starts from variable cost and adds what the market will bear.' },
    capital: { label: 'Return on capital', means: 'It adds the profit that the money invested calls for.' },
    market: { label: 'Going rate in the market', means: 'It takes the price of rival goods as the starting point.' },
  },
  ask: 'On which basis was this price set?',
  hints: ['Where does the working start: from all cost, from variable cost, from the money invested, or from rivals?'],
  items: [
    item('Material, wages and a share of all overhead came to ₹ 800, and 15% was added.', 'full', 'marginal', 'The share of all overhead makes it full cost.'),
    item('A repair shop charges what a job costs, with rent and salaries spread over jobs, and a tenth more.', 'full', 'market', 'Rent and salaries are spread over the jobs, so the price rests on full cost.'),
    item('The contract pays all cost shown by the books, fixed overhead included, and a fee of 8% on it.', 'full', 'capital', 'The fee is worked out on cost, not on the money invested.'),
    item('Material, piece wages and power came to ₹ 500. The seller added ₹ 140 towards rent and profit.', 'marginal', 'full', 'Only costs that vary were counted first. The rest is one sum towards fixed cost and profit.'),
    item('A hotel lets a room at a low rate late at night, as long as it pays for linen and breakfast and leaves something.', 'marginal', 'market', 'The rate starts from the extra cost of one more guest.'),
    item('Seats left empty before a flight are sold for any sum above the cost of carrying one more person.', 'marginal', 'full', 'The cost of one more passenger is the starting point.'),
    item('The price is cost plus ₹ 45, since ₹ 45 on each of 10,000 units gives 18% on the ₹ 25 lakh put into the plant.', 'capital', 'full', 'The ₹ 45 comes from the money invested, not from a percentage on cost.'),
    item('The owners want ₹ 6 lakh a year on their investment, so that sum was spread over the expected units and added to cost.', 'capital', 'full', 'The profit was fixed from the investment first.'),
    item('Prices were raised because the present ones earn only 9% on the money tied up in the works, and the aim is 14%.', 'capital', 'market', 'The aim is stated as a percentage of the money tied up.'),
    item('A new tea stall charges what the other stalls on the street charge.', 'market', 'marginal', 'The price follows that of rivals.'),
    item('A maker of plain nails sells at the price of the trade, since buyers would go elsewhere for a rupee.', 'market', 'marginal', 'Goods that are all alike sell at one price.'),
    item('A shop looks at three rival websites each morning and sets its price a little under the lowest.', 'market', 'marginal', 'Rival prices are the starting point.'),
  ],
});

type Check = 'leak' | 'room' | 'law' | 'habit';
const cheapSale = classifyTemplate<Check>({
  id: 'C34.what-the-warning-is-about',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    leak: { label: 'Usual buyers may hear of the price', means: 'This would be about the markets not staying apart.' },
    room: { label: 'There may be no spare capacity', means: 'This would be about usual sales being pushed out.' },
    law: { label: 'The price may break a rule or a promise', means: 'This would be about law or contract.' },
    habit: { label: 'The low price may become the normal one', means: 'This would be about fixed cost never being recovered.' },
  },
  ask: 'A firm thinks of selling a lot at a price below full cost. What is this warning about?',
  hints: ['Is the danger in the other buyers, in the works, in the law, or in the years to come?'],
  items: [
    item('The buyer has a shop in the same street as our best customer.', 'leak', 'habit', 'The goods and their price would be seen by those who pay more.'),
    item('Goods sold cheaply to the export buyer could be brought back and sold here.', 'leak', 'law', 'If goods can return, the two markets are not separate.'),
    item('We print our list prices, and dealers compare notes every week.', 'leak', 'habit', 'Dealers would ask for the same terms.'),
    item('Our machines are booked until the end of the season.', 'room', 'habit', 'The lot could be made only by giving up usual sales.'),
    item('We would have to turn away regular orders in March to finish this one.', 'room', 'leak', 'The contribution of those regular orders is a cost of this one.'),
    item('The skilled workers for this job already work two shifts.', 'room', 'law', 'Without spare hours, other work is given up or overtime is paid.'),
    item('The other country may put an extra duty on goods sold there for less than at home.', 'law', 'leak', 'Many countries act against goods sold below their home price.'),
    item('Our contract with the largest buyer says that nobody else will get a better price.', 'law', 'leak', 'Selling for less would break that promise.'),
    item('We hold most of the market, and rivals could complain that we mean to drive them out.', 'law', 'habit', 'The law on competition acts against a strong firm that prices below cost to remove rivals.'),
    item('This buyer will want the same price next year, and the year after.', 'habit', 'room', 'A sale that repeats has to bear its share of fixed cost.'),
    item('If a third of our output goes at such prices, nobody will be paying for the factory.', 'habit', 'law', 'Contribution from cheap sales alone may not cover fixed cost.'),
    item('We did this “just once” last year, and the year before.', 'habit', 'leak', 'An exception made every year is a policy.'),
  ],
});

const LIMITS: Fact[] = [
  fact('In a short spell of idle capacity, variable cost is the usual floor for a price.', 'In a short spell of idle capacity, full cost is the usual floor for a price.', 'Fixed cost is paid in any case, so a price above variable cost leaves the firm better off.'),
  fact('Over the long run, the prices of all products together must cover all cost and a fair profit.', 'Over the long run, the prices of all products together must cover variable cost only.', 'Otherwise the owners will not renew the plant when it wears out.'),
  fact('The value that buyers see in a product sets the ceiling for its price.', 'The full cost of a product sets the ceiling for its price.', 'Buyers do not know the cost. They compare the price with what the goods are worth to them.'),
  fact('A firm in a market with many sellers of the same goods must take the going price.', 'A firm in a market with many sellers of the same goods can set any price above its cost.', 'Buyers can turn to another seller at once.'),
  fact('A full cost per unit depends on the output that is assumed.', 'A full cost per unit is the same at any output.', 'Fixed cost is divided by that output.'),
  fact('A mark-up of 25% on cost is a margin of 20% on price.', 'A mark-up of 25% on cost is a margin of 25% on price.', 'A profit of 25 on a cost of 100 is 25 on a price of 125.'),
  fact('A price fixed on full cost can push sales down further when demand is weak.', 'A price fixed on full cost helps sales to recover when demand is weak.', 'Fewer units carry more fixed cost each, so the rule asks for a higher price at the worst time.'),
  fact('A return-on-capital price holds good only if the expected units are sold.', 'A return-on-capital price holds good however many units are sold.', 'Both the fixed cost and the profit were spread over the expected units.'),
  fact('Two firms with the same costs may quote different prices if they absorb overhead on different bases.', 'Two firms with the same costs will quote the same price, whatever basis they use to absorb overhead.', 'A job that uses many machine hours looks dear on one basis and cheap on the other.'),
];

const ORDERS: Fact[] = [
  fact('If a special order pushes out usual sales, their lost contribution is a cost of the order.', 'If a special order pushes out usual sales, their lost sales value is a cost of the order.', 'The variable cost of the lost sales is saved, so only their contribution is lost.'),
  fact('Special packing for an order is counted in its cost, even if the usual goods do not need it.', 'Special packing for an order is left out of its cost, if the usual goods do not need it.', 'It is spent only because of the order.'),
  fact('A selling commission that will not be paid on an order is left out of its cost.', 'A selling commission that will not be paid on an order is still a part of its cost.', 'Only costs that the order brings count.'),
  fact('Part of an order can earn more than the whole, if the rest needs costly overtime.', 'The whole of an order always earns more than a part of it, if its price is above variable cost.', 'Units made in overtime may cost more than they bring in.'),
  fact('Among offers of which only one can be taken, the largest total gain decides.', 'Among offers of which only one can be taken, the highest price a unit decides.', 'A small lot at a high price can add less than a large lot at a lower one.'),
  fact('An offer below average cost can still raise profit when capacity is idle.', 'An offer below average cost must lower profit, even when capacity is idle.', 'The average holds fixed cost that the order does not add to.'),
  fact('A machine bought for one order is a cost of that order, less what it will fetch or save later.', 'A machine bought for one order is a fixed cost, so it is left out of the choice.', 'It would not be bought without the order.'),
  fact('An export incentive raises what the seller keeps from an export price.', 'An export incentive raises the cost of making goods for export.', 'It is received on top of the price paid by the buyer.'),
];

const HARD: Fact[] = [
  fact('In a slump a firm may sell below full cost for a time and still be better off than if it closed.', 'In a slump a firm that sells below full cost is always worse off than if it closed.', 'Some fixed cost goes on after closing, and closing has costs of its own.'),
  fact('Selling below variable cost loses more with each unit sold.', 'Selling below variable cost loses the same sum however many units are sold.', 'Each unit brings in less than it adds to cost.'),
  fact('Goods that will soon spoil may be sold below their cost, as any price beats throwing them away.', 'Goods that will soon spoil should be held until a price above cost is offered.', 'Their cost is spent, and only what they fetch now can be saved.'),
  fact('A price below cost may be used for a short time to bring a new product to buyers.', 'A price below cost can never be right for a new product.', 'The aim is later sales. It must be limited in time and in law.'),
  fact('A firm may accept a price below variable cost to keep skilled workers together for a short time.', 'A firm should always accept a price below variable cost to keep skilled workers together.', 'It is a cost worth paying only if replacing them later would cost more.'),
  fact('A product sold below cost may bring in buyers for goods with a high contribution.', 'A product sold below cost can never help the sale of other goods.', 'A cheap printer can sell many cartridges. The two are judged together.'),
  fact('In a slump, costs that closing would save must also be covered by the price.', 'In a slump, only variable cost need be covered for working to beat closing.', 'If closing saves some fixed cost, the sales must contribute at least that much.'),
  fact('Price cuts in a slump may be hard to take back when demand recovers.', 'Price cuts in a slump end by themselves when demand recovers.', 'Buyers get used to the lower price.'),
];

export const wordTemplates: Template[] = [
  ...[
    pricingBasis,
    cheapSale,
    factTemplate({ id: 'C34.true-floor-and-ceiling', conceptId: 'c1', difficulty: 'easy', about: 'the limits of a price', facts: LIMITS, hints: ['What sets the lowest price, and what sets the highest?'] }),
    factTemplate({ id: 'C34.true-special-orders', conceptId: 'c5', difficulty: 'medium', about: 'special orders', facts: ORDERS, hints: ['Count only what the order brings and what it drives away.'] }),
    statementsTemplate({ id: 'C34.three-statements-prices', conceptId: 'c1', difficulty: 'complex', about: 'prices and cost', facts: LIMITS, hints: ['Take each statement by itself.'] }),
    statementsTemplate({ id: 'C34.three-statements-orders', conceptId: 'c6', difficulty: 'complex', about: 'special orders and low prices', facts: [...ORDERS, ...HARD], hints: ['Compare what happens with the sale and without it.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'C34.tf-hard-times', conceptId: 'c8', difficulty: 'medium', facts: HARD, hints: ['What would the firm save, and what would it lose, if it did not sell?'] }),
];
