/**
 * E08 word templates on pricing (c10): the pricing strategies of a firm, and the aims a firm may have besides
 * the highest profit.
 */
import { builders, type Label, type Scene, type StatementBank } from './E24.builders';

const { classify, pair, twoStatements } = builders('E08');

type Strategy = 'costPlus' | 'limit' | 'penetration' | 'discrimination' | 'psychological' | 'dynamic' | 'leadership' | 'target' | 'highLow' | 'marginal' | 'skimming';
const STRATEGIES: Record<Strategy, Label> = {
  costPlus: { name: 'Cost-plus pricing', why: 'Cost-plus pricing adds a percentage for profit to the cost of the product.' },
  limit: { name: 'Limit pricing', why: 'Limit pricing keeps the price low enough to make entry unattractive to new firms.' },
  penetration: { name: 'Penetration pricing', why: 'Penetration pricing starts low to win a share of the market and raises the price later.' },
  discrimination: { name: 'Price discrimination', why: 'Price discrimination charges different buyers different prices for the same product.' },
  psychological: { name: 'Psychological pricing', why: 'Psychological pricing picks a figure that feels smaller to the buyer than it is.' },
  dynamic: { name: 'Dynamic pricing', why: 'Dynamic pricing lets the price move from hour to hour, as online sellers do.' },
  leadership: { name: 'Price leadership', why: 'Under price leadership one large firm changes its price and the others follow.' },
  target: { name: 'Target pricing', why: 'Target pricing works back from the rate of return wanted on the money invested.' },
  highLow: { name: 'High-low pricing', why: 'High-low pricing keeps regular prices above those of rivals and cuts a few key items through offers.' },
  marginal: { name: 'Marginal-cost pricing', why: 'Marginal-cost pricing sets the price equal to the extra cost of one more unit.' },
  skimming: { name: 'Skimming pricing', why: 'Skimming pricing starts high for buyers who cannot wait and comes down later.' },
};
const s = (is: Strategy, near: Strategy, text: string, because: string, not?: readonly Strategy[]): Scene<Strategy> => ({ text, is, near, because, ...(not ? { not } : {}) });
export const STRATEGY_SCENES: Scene<Strategy>[] = [
  s('costPlus', 'target', 'A chair costs ₹ 800 to make. The maker adds 25% and sells it at ₹ 1,000.', 'A percentage has been added to the cost.'),
  s('costPlus', 'marginal', 'A caterer works out the cost of each plate and puts a fixed percentage on top for profit.', 'The price is the cost with a percentage added.'),
  s('limit', 'penetration', 'The only maker of a medicine keeps its price low, so that no other firm finds it worth starting production.', 'The low price is there to keep new firms out.'),
  s('limit', 'marginal', 'A sole supplier earns less than it could, because a higher price would tempt others to set up plants.', 'Profit is given up to discourage entry.'),
  s('penetration', 'limit', 'A new tea brand sells at half the usual price to win buyers, and plans to raise the price once they are used to it.', 'The price starts low to gain a share of the market.', ['highLow']),
  s('penetration', 'highLow', 'A new telecom firm offers very cheap plans for the first year to build up its customers, and charges more after that.', 'A low opening price wins customers and is raised later.', ['limit', 'dynamic']),
  s('discrimination', 'dynamic', 'A museum charges students ₹ 20 and other visitors ₹ 50 for the same ticket.', 'Two groups pay different prices for the same thing.'),
  s('discrimination', 'highLow', 'A bus company gives travellers above 60 the same seat for less than others pay.', 'The same service is sold at different prices to different groups.', ['dynamic']),
  s('psychological', 'highLow', 'A shoe shop marks a pair at ₹ 999 and not at ₹ 1,000.', 'The figure is chosen for how it feels to the buyer.'),
  s('psychological', 'penetration', 'A stall prices its juice at ₹ 49, since buyers see that as forty-something and not as fifty.', 'The price works on the mind of the buyer.', ['highLow']),
  s('dynamic', 'highLow', 'The fare on a taxi app changes from minute to minute as requests rise and fall.', 'Software keeps moving the price.', ['discrimination']),
  s('dynamic', 'highLow', 'A travel website raises and lowers its room rates many times a day with the number of searches.', 'The price is flexible and moves with demand online.', ['discrimination']),
  s('leadership', 'limit', 'The largest steel maker announces a new price, and the smaller makers charge the same within days.', 'One dominant firm leads and the rest follow.'),
  s('leadership', 'target', 'Four paint firms supply a country. Three of them wait for the biggest to move, and then copy its price.', 'The others follow the price of the leader.'),
  s('target', 'costPlus', 'A power company sets its tariff so that the planned output will earn 12% on the capital invested.', 'The price is worked back from the return wanted on investment.'),
  s('target', 'costPlus', 'A car maker picks the price that will bring a 15% return on its plant if 50,000 cars are sold.', 'The rate of return on investment decides the price.'),
  s('highLow', 'penetration', 'A supermarket is dearer than others on most days, but its weekly coupons make rice and oil very cheap.', 'Regular prices are high and a few items are cut through offers.', ['psychological']),
  s('marginal', 'costPlus', 'One more passenger adds ₹ 60 to the cost of a trip, and the ferry charges exactly ₹ 60.', 'The price equals the cost of one extra unit.', ['target']),
  s('skimming', 'penetration', 'A new games console sells at ₹ 60,000 to eager buyers, and the maker cuts the price a year later to reach the rest.', 'The price starts high and comes down later.', ['highLow', 'discrimination']),
  s('skimming', 'highLow', 'A phone maker prices each new model high at launch and lowers the price when a newer model is due.', 'A high opening price is followed by a lower one.', ['dynamic', 'discrimination']),
];
export const strategySceneTemplate = classify('pricing-strategy-in-a-scene', 'c10', 'easy', {
  ask: 'Which pricing strategy is this?',
  labels: STRATEGIES,
  scenes: STRATEGY_SCENES,
  hint: 'Ask what decides the price: cost, the wish to keep others out, a share of the market, a return on capital, or the way buyers think.',
});
export const strategyPairTemplate = pair('two-pricing-strategies', 'c10', 'complex', {
  ask: 'Name the pricing strategy in each case.',
  labels: STRATEGIES,
  scenes: STRATEGY_SCENES,
  hint: 'Settle the case you are surer of first, and strike out the options that do not match it.',
});

export const STRATEGY_FACTS: StatementBank = {
  trues: [
    ['Under penetration pricing, the price is raised after a share of the market is won', 'The low price is only for the start.'],
    ['Limit pricing is meant to keep new firms out of the market', 'A low price makes entry unattractive.'],
    ['Absorption pricing covers variable cost and a share of fixed cost', 'All costs are to be recovered in the price.'],
    ['Absorption pricing is a form of cost-plus pricing', 'It starts from the full cost of the product.'],
    ['Target pricing suits firms with a large capital investment', 'The price is set to earn a chosen return on that investment.'],
    ['Skimming pricing starts with a high price', 'The first buyers are those willing to pay most.'],
    ['Dynamic pricing is used mostly by firms that sell online', 'Software lets them change prices at once.'],
    ['Under price leadership, the leader is usually the dominant firm', 'The smaller firms follow the biggest.'],
  ],
  falses: [
    ['Penetration pricing starts high and falls as buyers lose interest', 'Reversed the order of the prices.', 'It starts low and rises later.'],
    ['Skimming pricing starts with a very low price', 'Took it for penetration pricing.', 'It starts high and comes down later.'],
    ['Limit pricing sets the highest price that buyers can bear', 'Read limit as an upper limit.', 'The price is held low to limit entry.'],
    ['Absorption pricing leaves fixed cost out of the price', 'Took it for marginal-cost pricing.', 'Each unit carries a share of the fixed cost.'],
    ['Marginal-cost pricing adds a percentage of profit to full cost', 'Took it for cost-plus pricing.', 'The price equals the cost of one extra unit.'],
    ['Target pricing copies the price of the largest rival', 'Took it for price leadership.', 'The price is worked out from a return on investment.'],
    ['Psychological pricing charges each buyer a different price', 'Took it for price discrimination.', 'It chooses one figure, such as ₹ 999, that seems low.'],
    ['High-low pricing keeps every item cheaper than at rival shops', 'Missed the high half of the strategy.', 'Regular prices are above those of rivals, and only a few items are cut.'],
  ],
};
export const strategyStatementsTemplate = twoStatements('pricing-two-statements', 'c10', 'medium', 'pricing strategies', 'Recall what each strategy starts from: cost, entry, market share, return or the buyer’s mind.', STRATEGY_FACTS);

type Aim = 'sales' | 'stable' | 'share' | 'target' | 'entry' | 'ethical';
const AIMS: Record<Aim, Label> = {
  sales: { name: 'Sales maximisation', why: 'Sales maximisation means selling as much as possible.' },
  stable: { name: 'Price stabilisation', why: 'Price stabilisation means avoiding frequent changes of price, so that plans can be made.' },
  share: { name: 'A larger market share', why: 'A larger market share means a bigger part of the total sales of the industry.' },
  target: { name: 'A target return on capital', why: 'A target return on capital is a set rate that must be above the cost of capital.' },
  entry: { name: 'Keeping competitors out', why: 'Keeping competitors out means setting a price so low that new firms are not tempted to enter.' },
  ethical: { name: 'Ethical pricing', why: 'Ethical pricing means moderate prices that keep a good public image.' },
};
const a = (is: Aim, near: Aim, text: string, because: string, not?: readonly Aim[]): Scene<Aim> => ({ text, is, near, because, ...(not ? { not } : {}) });
export const AIM_SCENES: Scene<Aim>[] = [
  a('sales', 'target', 'A biscuit maker wants to sell as many packets as it can this year, even if its profit is not the highest possible.', 'The aim is the largest sales.', ['share']),
  a('sales', 'stable', 'The managers of a publisher are judged by the number of copies sold, and they set prices to push that number up.', 'Volume of sales is what they aim at.', ['share']),
  a('stable', 'ethical', 'A cement firm changes its price only once a year, so that it can plan its stock, investment and finance.', 'Steady prices make forward planning possible.'),
  a('stable', 'target', 'A tyre maker lets small rises in cost pass, because frequent price changes upset its budgets.', 'The firm wants a price that does not keep changing.', ['ethical']),
  a('share', 'entry', 'A soap firm has 18% of all soap sales in the country, and its board wants 25% for the prestige it brings.', 'The aim is a bigger part of the whole market.', ['sales']),
  a('share', 'entry', 'A phone maker now third in the industry wants a bigger slice of total sales than its two rivals.', 'Its place among rivals is what it wants to raise.', ['sales']),
  a('target', 'sales', 'A firm’s capital costs it 10% a year, and it sets prices to earn 14% on that capital.', 'A chosen rate of return is the aim.'),
  a('target', 'stable', 'The board of a power firm asks for a price that brings a fixed percentage on the money invested.', 'The return on capital decides the price.'),
  a('entry', 'share', 'The only maker of a valve holds its price low, so that nobody else sets up a plant.', 'The purpose is to keep new firms away.', ['ethical']),
  a('entry', 'sales', 'An old firm lowers its price each time it hears that a newcomer is about to start.', 'The low price is meant to scare off entry.', ['share']),
  a('ethical', 'stable', 'A medicine firm charges a moderate price, because it wants to be thought well of by the public.', 'A good public image is the aim.'),
  a('ethical', 'entry', 'During a flood a water company could charge more, but keeps to a fair price to protect its good name.', 'Fairness and reputation decide the price.', ['stable']),
];
export const firmAimTemplate = classify('aim-behind-a-price', 'c10', 'medium', {
  ask: 'Which aim of the firm does this show?',
  labels: AIMS,
  scenes: AIM_SCENES,
  hint: 'Look for the reason the firm gives, not at whether the price is high or low.',
});
