/** C38 word templates: the aims of a transfer price, the methods and when each suits, negotiation, and what goes wrong when a price is unfair or imposed. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';
import { twoMarks } from './C38.shared';

const AIM_FACTS: Fact[] = [
  fact('A transfer price is income to one division and cost to another.', 'A transfer price is a cost to both of the divisions concerned.', 'The division that sells records it as income, and the one that buys as cost.'),
  fact('With the same goods made and sold, a new transfer price leaves the company’s profit as it was.', 'With the same goods made and sold, a higher transfer price raises the company’s profit.', 'What one division gains, the other loses.'),
  fact('A transfer price can change the company’s profit by changing what managers decide.', 'A transfer price can never change the company’s profit in any way.', 'It moves no profit by itself, but it may lead a manager to buy outside, refuse an order or sell fewer units.'),
  fact('Goal congruence means that a choice good for the division is good for the company as well.', 'Goal congruence means that every division earns the same rate of profit.', 'It is about choices that point the same way, not about equal results.'),
  fact('Transfer prices are needed where divisions are judged on their own profit and deal with one another.', 'Transfer prices are needed only where a company sells part of its goods abroad.', 'The price shares out the profit on goods that pass inside the company.'),
  fact('A fair transfer price lets each division’s profit show how well it has been run.', 'A fair transfer price gives the larger share of profit to the larger division.', 'If the price is unfair, the reported profit says little about the manager.'),
  fact('Divisional autonomy is the freedom of a manager to decide for the division.', 'Divisional autonomy is the duty of a division to buy from its own company.', 'A manager who is free to decide can also be held to account for the result.'),
  fact('Transfers between divisions cancel out when the company’s total sales are worked out.', 'Transfers between divisions are added to the company’s sales to outside customers.', 'The company has sold nothing until goods go to someone outside it.'),
  fact('A transfer price may be charged for a service, such as repairs or computer work.', 'A transfer price may be charged for goods, but never for a service.', 'Any division that serves another can charge for what it provides.'),
];

const METHOD_FACTS: Fact[] = [
  fact('Under actual cost, waste in the supplying division is passed on to the buying division.', 'Under actual cost, waste in the supplying division stays in its own results.', 'The buyer pays whatever was spent, so the supplier has little reason to save.'),
  fact('Under standard cost, savings and waste stay with the supplying division.', 'Under standard cost, savings and waste are passed on to the buying division.', 'The price is fixed in advance, so any variance is left in the division that caused it.'),
  fact('A transfer at variable cost leaves the supplying division to bear its fixed cost.', 'A transfer at variable cost gives the supplying division its fixed cost and a profit.', 'The price covers variable cost only, so nothing is left for fixed cost.'),
  fact('With idle capacity in the supplier, a price near variable cost leads the buyer to choices that suit the company.', 'With idle capacity in the supplier, a price at full cost leads the buyer to choices that suit the company.', 'The company gives up only variable cost, and the buyer should see the same figure.'),
  fact('To the buying division, a price at full cost makes the supplier’s fixed cost look like a variable cost.', 'To the buying division, a price at full cost shows which of the supplier’s costs are fixed.', 'Each unit bought brings a charge for fixed cost, though the company’s fixed cost has not moved.'),
  fact('A market price suits an intermediate product that has a competitive outside market.', 'A market price suits an intermediate product that no one outside makes or buys.', 'There has to be a real price, open to both divisions, for the method to work.'),
  fact('A market price is often reduced by the selling costs that a transfer saves.', 'A market price is often raised by the selling costs that a transfer saves.', 'Commission, packing and bad debts are avoided, so the supplier is no worse off at a lower price.'),
  fact('Cost-based prices are common where the part has no outside market.', 'Cost-based prices are used only where the part has a good outside market.', 'With no market price to look at, cost is the figure at hand.'),
  fact('A mark-up on cost lets the supplying division show a profit on its transfers.', 'A mark-up on cost makes the buying division show a profit on its transfers.', 'The mark-up is income to the supplier and an added cost to the buyer.'),
];

const TALK_FACTS: Fact[] = [
  fact('A negotiated price keeps the managers’ freedom to decide.', 'A negotiated price is fixed by the head office for both divisions.', 'The two managers bargain and agree on it themselves.'),
  fact('A negotiated price may depend on the skill of the managers more than on the facts.', 'A negotiated price always splits the gain between the divisions in equal parts.', 'The better bargainer may get the larger share, whoever earned it.'),
  fact('Negotiation can take a great deal of the managers’ time.', 'Negotiation is the quickest way to settle a transfer price.', 'Each side needs figures and may argue over every one of them.'),
  fact('If managers cannot agree, the head office may act as a go-between.', 'If managers cannot agree, the transfer has to be stopped for good.', 'Help from an arbitrator keeps a useful transfer going.'),
  fact('An agreed price should lie between the least the supplier can accept and the most the buyer would pay.', 'An agreed price should lie above the most that the buyer would pay outside.', 'Outside those limits, one of the two is better off without the transfer.'),
  fact('Negotiation suits a product with no clear market price.', 'Negotiation suits a product with one market price known to all.', 'Where the market gives a clear price there is little to bargain about.'),
  fact('Bargaining works better if both managers may also deal outside.', 'Bargaining works better if one of the managers must deal inside.', 'A manager with no other choice has no strength in the talks.'),
  fact('Bargaining over prices can leave ill feeling between divisions.', 'Bargaining over prices removes all conflict between divisions.', 'Each manager’s own profit is at stake, so the talks may turn sour.'),
];

const PAIR_FACTS: Fact[] = [
  fact('Under dual pricing the two divisions record the same transfer at different prices.', 'Under dual pricing the two divisions record the same transfer at one agreed price.', 'The supplier is credited with one price and the buyer charged with another.'),
  fact('Under dual pricing the divisional profits add up to more than the company’s profit.', 'Under dual pricing the divisional profits add up to exactly the company’s profit.', 'The gap between the two prices is credited to one division and charged to no one.'),
  fact('Under a two-part charge the buyer pays variable cost for each unit and a fee for the year.', 'Under a two-part charge the buyer pays full cost for each unit and variable cost at the year end.', 'The first part guides choices about quantity. The second covers fixed cost and a return.'),
  fact('The yearly fee in a two-part charge does not change with the units taken.', 'The yearly fee in a two-part charge rises with each unit that is taken.', 'It pays for capacity kept ready, not for units.'),
  fact('Dual pricing can weaken the wish of both managers to control cost.', 'Dual pricing makes both managers more careful about cost.', 'Both look good on paper, since one receives a high price and the other pays a low one.'),
  fact('In a two-part charge the next unit costs the buyer what it costs the company, if capacity is idle.', 'In a two-part charge the next unit costs the buyer the full cost of making it.', 'Only variable cost is charged for a further unit, so the buyer’s choices suit the company.'),
  fact('Two sets of prices for one transfer mean extra work in the accounts.', 'Two sets of prices for one transfer mean less work in the accounts.', 'The gap must be taken out again when the company’s own profit is worked out.'),
];

const FREEDOM_FACTS: Fact[] = [
  fact('A price ordered by the head office takes away part of the managers’ freedom.', 'A price ordered by the head office adds to the freedom of the managers.', 'The managers are then judged on a figure they did not decide.'),
  fact('A manager should be judged on results that the manager can control.', 'A manager should be judged on all the results of the company.', 'A profit made by someone else’s choice of price says nothing about the manager.'),
  fact('One transfer price may guide choices well and yet measure a division’s results badly.', 'A transfer price that guides choices well always measures a division’s results well.', 'Variable cost gives the right signal when capacity is idle, but leaves the supplier with a loss.'),
  fact('Forcing a transfer may raise the company’s profit for now and still weaken the system of divisions.', 'Forcing a transfer is the usual way to run a company that has free divisions.', 'If orders from above become a habit, the managers are no longer running their divisions.'),
  fact('A manager who buys outside may raise the division’s profit and lower the company’s.', 'A manager who raises the division’s profit always raises the company’s as well.', 'The outside price leaves the company, while a transfer price does not.'),
  fact('A supplier paid variable cost only has no reason to hurry or to improve the goods.', 'A supplier paid variable cost only has the strongest reason to improve the goods.', 'It earns nothing from the transfer, however well it is done.'),
  fact('The same transfer price can suit the company in one year and mislead managers in the next.', 'A transfer price that suits the company in one year will suit it in every other year.', 'Capacity and outside prices change, and the true cost of a transfer changes with them.'),
];

type Method = 'variable' | 'actual' | 'standard' | 'plus' | 'market' | 'agreed' | 'dual' | 'two';
const whichMethod = classifyTemplate<Method>({
  id: 'C38.name-the-method',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    variable: { label: 'Variable cost', means: 'The buyer is charged only what each unit adds to cost.' },
    actual: { label: 'Actual full cost', means: 'The buyer is charged all the cost really incurred, with no profit.' },
    standard: { label: 'Standard full cost', means: 'The buyer is charged the cost set in advance.' },
    plus: { label: 'Full cost plus a mark-up', means: 'The buyer is charged all the cost and a profit on top.' },
    market: { label: 'Market price', means: 'The buyer is charged what the goods fetch outside.' },
    agreed: { label: 'Negotiated price', means: 'The two managers bargain over the price.' },
    dual: { label: 'Dual pricing', means: 'The buyer and the supplier record different prices.' },
    two: { label: 'Two-part charge', means: 'The buyer pays variable cost and a fixed fee.' },
  },
  ask: 'Which transfer pricing method is this?',
  hints: ['Ask what figure the buyer is charged, and who fixes it.'],
  items: [
    item('A foundry charges the machine shop ₹ 84 a casting. That is just the metal, power and wages that one more casting takes.', 'variable', 'actual', 'Only the costs that one more casting adds are charged.'),
    item('A yarn division bills the weaving division for material, piece wages and power. Its rent and salaries stay in its own books.', 'variable', 'two', 'Fixed costs such as rent are not charged on.'),
    item('At the year end the printing division adds up all it has spent, divides by the units, and charges that sum to the packing division.', 'actual', 'standard', 'The charge is what was really spent, with no profit.'),
    item('The laundry of a hotel group passes on the whole of its cost each month, whatever it comes to.', 'actual', 'plus', 'All cost is passed on as it arises, and nothing is added.'),
    item('Before the year starts, a dairy sets a cost of ₹ 41 a litre for cream. The sweets division pays that sum even if the dairy spends more.', 'standard', 'actual', 'The figure is set in advance and does not follow actual spending.'),
    item('The transfer price of a gear is the cost it should take at normal working. Any variance is left with the gear division.', 'standard', 'actual', 'Cost at normal working, fixed in advance, is standard cost.'),
    item('A tool room adds 15% to its total cost when it bills other divisions.', 'plus', 'actual', 'There is a profit on top of the cost.'),
    item('The bottle division charges its cost and enough over it to earn 18% on its capital.', 'plus', 'market', 'A return on capital is one way of fixing the mark-up.'),
    item('A coffee estate charges its café division the day’s auction rate for beans.', 'market', 'agreed', 'The auction rate is what others outside would pay.'),
    item('Paper pulp passes to the paper mill at the rate quoted by outside sellers, less the freight that is saved.', 'market', 'standard', 'It starts from the outside rate. The freight is only an adjustment.'),
    item('The heads of the tyre and tractor divisions meet each April and settle a price after some hard talking.', 'agreed', 'market', 'The two managers bargain and agree.'),
    item('The seat division asks ₹ 640 and the bus division offers ₹ 560. After two meetings they shake hands on ₹ 595.', 'agreed', 'dual', 'The price comes out of bargaining.'),
    item('The battery division is credited with ₹ 900 a unit, while the torch division is charged ₹ 620 for the same unit.', 'dual', 'two', 'Two prices are used for one transfer.'),
    item('In the books of the supplier each lens is sold at the market price. In the books of the buyer it comes in at variable cost.', 'dual', 'market', 'The two divisions record different prices.'),
    item('The camera division pays ₹ 210 for each sensor and ₹ 6,00,000 a year for the capacity kept ready for it.', 'two', 'dual', 'There is a price for each unit and a fee for the year.'),
    item('Each month a workshop charges the bus division for oil and parts used on each bus, along with a fixed sum for its bays and staff.', 'two', 'actual', 'The charge has a part that moves with work and a part that does not.'),
  ],
});

type Suits = 'market' | 'less' | 'standard' | 'talk' | 'two';
const whichSuits = classifyTemplate<Suits>({
  id: 'C38.method-that-suits',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    market: { label: 'The full market price', means: 'This suits goods with a competitive market, when a transfer saves nothing in selling cost.' },
    less: { label: 'The market price less costs saved', means: 'This suits goods with a competitive market, when selling inside avoids some costs.' },
    standard: { label: 'Standard cost', means: 'This suits a supplier that is judged only on keeping its cost down.' },
    talk: { label: 'A price settled by the two managers', means: 'This suits free divisions with no clear market price and few transfers.' },
    two: { label: 'Variable cost and a yearly fee', means: 'This suits a supplier judged on profit that keeps capacity for one buyer, with no outside market.' },
  },
  ask: 'Which transfer price suits the case best?',
  hints: ['Is there an outside market? What is the supplier judged on?'],
  items: [
    item('Raw rubber has a busy market with one known price. Selling it inside or outside costs the plantation the same, and it sells all it grows.', 'market', 'talk', 'A known price that both could get outside, with nothing saved on a transfer, needs no change.'),
    item('Cotton lint trades daily at a price that no single seller can move. The ginning unit works at full capacity, and a transfer costs it as much in selling as an outside sale does.', 'market', 'standard', 'Each kilogram sent inside gives up a sale at the market price.'),
    item('Cement has a steady market price. On sales to the group’s own builders, the cement unit pays no dealer and has no bad debts.', 'less', 'market', 'The dealer’s cut and bad debts are avoided, so the price can fall by that much.'),
    item('A chemicals unit sells acid outside in drums. To its sister unit the acid flows through a pipe, with no drums and no lorry. Both units work in a competitive market.', 'less', 'two', 'Drums and lorry cost are saved on a transfer.'),
    item('A brewery’s bottle works sells most bottles outside through agents. Its own brewery takes the rest from the gate, and agents get nothing on those.', 'less', 'talk', 'No agent is paid on a transfer, so a price a little below the market is fair to both.'),
    item('A machine shop makes parts for the assembly line only. Its foreman answers for cost, not for profit.', 'standard', 'talk', 'A cost centre needs no profit. A cost set in advance keeps its waste in its own results.'),
    item('A steam plant serves three production departments and sells to no one else. It is run as a cost centre, and waste has been passed on to users for years.', 'standard', 'market', 'With a cost set in advance, waste stays with the plant that causes it.'),
    item('The design division makes a one-time test rig for the engine division. No one outside makes such a rig, and both heads answer for profit.', 'talk', 'market', 'A rare transfer with no market price is best settled between the two heads.'),
    item('A film unit and a television unit of one group both answer for profit. Now and then one lends a studio to the other, and rents outside vary widely.', 'talk', 'less', 'There is no one market price, and such loans are few, so bargaining is practical.'),
    item('A division makes a special chip for one sister division only. Nobody else buys or makes it. Half the plant stands ready for that work all year, and the division is judged on profit.', 'two', 'standard', 'Variable cost guides the buyer on quantity, and the fee pays for the plant kept ready.'),
    item('A cold store holds a third of its rooms for the group’s fish division. No other store is near, and the store is judged on profit.', 'two', 'talk', 'The fee pays for the rooms, and a small charge per crate covers cost that moves with use.'),
  ],
});

type Hurt = 'congruence' | 'measure' | 'freedom' | 'effort';
const whatIsHurt = classifyTemplate<Hurt>({
  id: 'C38.aim-that-is-missed',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    congruence: { label: 'Choices that suit the company as a whole', means: 'This aim is missed when a manager’s own gain leads to a loss for the company.' },
    measure: { label: 'A fair measure of each division’s results', means: 'This aim is missed when the reported profit does not show how well a division did.' },
    freedom: { label: 'Freedom of managers to decide', means: 'This aim is missed when the head office takes the choice away.' },
    effort: { label: 'Effort to keep cost down', means: 'This aim is missed when a division gains nothing by saving, or loses nothing by waste.' },
  },
  ask: 'Which aim of a good transfer price is most clearly missed here?',
  hints: ['Is the trouble a poor choice, an unfair report, an order from above, or careless spending?'],
  items: [
    item('A manager buys valves at ₹ 70 outside to avoid a transfer price of ₹ 78. The sister division has idle machines and could make them for ₹ 50.', 'congruence', 'freedom', 'The division saves ₹ 8 a valve, while the company loses ₹ 20.'),
    item('A division turns down an order that would have earned the company ₹ 2 lakh, because the transfer price leaves nothing for the division.', 'congruence', 'measure', 'The choice is right for the division and wrong for the company.'),
    item('Because each part is charged at full cost, the buying division sets a high price and sells far fewer units than would suit the company.', 'congruence', 'effort', 'The price of the part misleads the manager about the best quantity.'),
    item('A well-run division shows a loss every year, since it must supply all its output at variable cost.', 'measure', 'congruence', 'The loss comes from the price and not from the way the division is run.'),
    item('Two divisions improve equally, but one shows double the profit because it charges the other above the market price.', 'measure', 'freedom', 'The reports reward the price, not the work.'),
    item('The buying division’s results look brilliant only because its parts come in at half the market rate.', 'measure', 'effort', 'Part of its profit was really earned by the supplier.'),
    item('The head office fixes every transfer price by circular, though both divisions are supposed to answer for their profit.', 'freedom', 'measure', 'Managers answer for a profit that depends on a price they had no say in.'),
    item('Two managers had agreed on ₹ 310, but the finance director struck it out and ordered ₹ 270.', 'freedom', 'congruence', 'The agreement was set aside from above.'),
    item('A division found a better supplier outside, but a standing order bars it from buying anywhere but inside, whatever the price.', 'freedom', 'measure', 'The manager may not choose, even with good reason.'),
    item('The supplying division passes on whatever it spends, so nobody there asks why scrap has doubled.', 'effort', 'measure', 'The cost of waste falls on the buyer.'),
    item('Since the price is actual cost plus 10%, a division earns more when it spends more.', 'effort', 'congruence', 'A mark-up on actual cost rewards higher cost.'),
    item('A division gets variable cost and no more, late or early, good or bad. Its foreman sees no reason to improve.', 'effort', 'freedom', 'Nothing is gained by better work when the price only returns the cost.'),
  ],
});

const methodMatch = matchTemplate({
  id: 'C38.match-method-and-weakness',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each transfer pricing method with its main weakness.',
  heads: ['Method', 'Weakness'],
  pairs: [
    ['Actual full cost', 'Waste of the supplier is charged to the buyer'],
    ['Variable cost', 'The supplier is left with its fixed cost uncovered'],
    ['Market price', 'It may not exist for a special part'],
    ['Negotiated price', 'It takes time and depends on bargaining skill'],
    ['Dual pricing', 'Divisional profits add up to more than the company’s'],
    ['Price ordered by the head office', 'Managers lose their freedom to decide'],
  ],
  hints: ['Start with the pair you are surest of.'],
});

const wrong = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'A paint division buys resin from its sister division at full cost plus 20%. The resin division has idle capacity. An outside firm offers resin at a price above the sister division’s variable cost but below the transfer price. What is the best first step for the company?',
    correct: 'Let the managers agree on a price below the outside offer',
    wrong: [
      wrong('Let the paint division buy its resin from the outside firm', 'Looked at the saving of one division only.', 'The company would pay more for the resin than it costs to make with idle plant.', true),
      wrong('Order the paint division to pay the present transfer price', 'Kept the transfer but at a price that is unfair to the buyer.', 'The division would pay more than it needs to, and its manager would lose the freedom to choose.'),
      wrong('Close the resin division, since it cannot match the offer', 'Took the transfer price as the cost of making resin.', 'It can match the offer and still earn something above its variable cost.'),
    ],
    why: 'Making the resin costs the company only variable cost. Any price between that and the outside offer leaves both divisions better off, and the managers can settle it themselves.',
  },
  {
    stem: 'A division that is judged on profit supplies half its output to a sister division at variable cost. Its manager says that the reported loss is unfair. What would answer the complaint and still give the buyer the right signal on quantity?',
    correct: 'Add a yearly fee for the capacity kept for the buyer',
    wrong: [
      wrong('Raise the price of each unit to full cost plus a mark-up', 'Solved the complaint by changing the price of each unit.', 'The buyer would then see a cost per unit above what the company bears, and may take too few.', true),
      wrong('Move the loss to the head office and leave prices alone', 'Hid the loss without paying for the service.', 'The division would still earn nothing for good work.'),
      wrong('Send the buyer to outside firms for half of its needs', 'Cut the transfers to cut the loss.', 'The fixed cost would remain, and the company would pay outsiders as well.'),
    ],
    why: 'The fee covers fixed cost and a return, so the supplier can show a profit. Each further unit still costs the buyer only variable cost.',
  },
  {
    stem: 'A company changes its transfer prices from actual cost to standard cost. In the next year the supplying division shows a loss, though the company’s profit is as before. What is the most likely reason?',
    correct: 'Its waste is no longer paid for by the buying division',
    wrong: [
      wrong('Standard cost leaves out the fixed cost of the division', 'Took standard cost for variable cost.', 'Standard full cost includes fixed cost at normal output.', true),
      wrong('The buying division has started to buy from outsiders', 'Guessed at a change that the facts do not support.', 'Then the profit of the company would hardly have stayed the same.'),
      wrong('A new method of pricing always lowers one division’s sales', 'Took the method as the cause of lower sales.', 'The number of units has not changed. Only the price of each has.'),
    ],
    why: 'Under actual cost every excess was passed on. Under standard cost it stays where it arises, so the loss shows spending above standard or output below normal.',
  },
  {
    stem: 'Under dual pricing a spinning division is credited with the market price, and the weaving division is charged variable cost. Both report record profits, yet the company’s profit has fallen. What should the head office look at first?',
    correct: 'Whether the low charge has made both divisions careless',
    wrong: [
      wrong('Whether the two reported profits were added up correctly', 'Expected divisional profits to add up to the company’s profit.', 'Under dual prices they never do. The gap must be taken out.', true),
      wrong('Whether the weaving division should be charged nothing at all', 'Went further in the direction that caused the trouble.', 'A free supply would leave even less reason to use the yarn with care.'),
      wrong('Whether the market price of yarn has been set too low', 'Looked at a price that affects only the credit to one division.', 'A higher credit would raise the reported profit and not the real one.'),
    ],
    why: 'With both sides looking good on paper, neither feels pressure to save. That is the known danger of two prices for one transfer.',
  },
  {
    stem: 'The market price of an intermediate product has dropped for a few weeks because one maker is clearing old stock. The buying division wants its transfer price cut to that level at once. What is the soundest reply?',
    correct: 'A price that will not last is a poor guide for transfers',
    wrong: [
      wrong('The transfer price must follow the lowest price on any day', 'Took any outside price as the market price.', 'A short clearance sale is not the price at which goods can be had all year.', true),
      wrong('Market prices should play no part in transfers of goods', 'Threw out the method with the bad figure.', 'A steady market price is a good base. This one is not steady.'),
      wrong('The supplier may never charge less than its full cost', 'Set a rule that has nothing to do with the question.', 'With idle capacity a price below full cost can suit the company.'),
    ],
    why: 'A market price should be one at which the division could go on buying and selling. A distress price would only unsettle both divisions.',
  },
  {
    stem: 'For one large order, the president of a company forces its busy casting division to supply a sister division far below the market price. The order adds to the company’s profit. What is the main cost of doing this often?',
    correct: 'Managers are judged on results they do not control',
    wrong: [
      wrong('The company’s profit falls each time a transfer is forced', 'Contradicted the facts given.', 'This order adds to the company’s profit. The harm lies elsewhere.', true),
      wrong('The casting division’s outside customers pay a lower price', 'Moved the effect to people who are not part of the transfer.', 'The outside price does not depend on the transfer.'),
      wrong('The sister division shows a loss on each unit it receives', 'Turned the effect round.', 'It gains from the low price. The casting division loses.'),
    ],
    why: 'One forced transfer may pay. As a habit it makes the profit of each division a product of orders from above, and free divisions exist in name only.',
  },
  {
    stem: 'Two divisions of a company have agreed on a transfer price for a new part. One manager has twenty years of experience and the other has just been appointed. Within a month the new manager wants to reopen the talks. Which weakness of negotiated prices does this show?',
    correct: 'The result may depend on who bargains better',
    wrong: [
      wrong('The price has to be the same as the market price', 'Gave a rule that does not belong to negotiation.', 'Bargaining is used most where there is no clear market price.', true),
      wrong('The head office must approve each price agreed', 'Took the method for one that is run from above.', 'The strength of negotiation is that the managers decide.'),
      wrong('The price has to cover the supplier’s full cost', 'Gave a rule of cost-based pricing.', 'An agreed price may lie below full cost if capacity is idle.'),
    ],
    why: 'Managers seldom bargain from equal positions. A price that reflects skill in talking and not the facts is soon felt to be unfair.',
  },
  {
    stem: 'A transport division is run as a cost centre and serves four other divisions of one company. It charges them actual cost at the end of each quarter. Users complain that they cannot plan. Which change helps most?',
    correct: 'Charge a standard rate per trip, set before the year',
    wrong: [
      wrong('Charge actual cost at the end of each month instead', 'Made the same charge more often.', 'Users would still learn the rate after using the service.', true),
      wrong('Charge the four divisions equal sums for the year', 'Fixed the charge without regard to use.', 'Users could plan, but none would have a reason to use fewer trips.'),
      wrong('Charge actual cost and add a profit for the division', 'Added a profit to the figure that causes the trouble.', 'A cost centre needs no profit, and the charge would still be unknown in advance.'),
    ],
    why: 'A rate known in advance lets users plan, and the transport division answers for any spending above it.',
  },
  {
    stem: 'A transfer price of variable cost has led the buying division to exactly the output that suits the company. The supplying division has no other customer and is judged on profit. Why may the arrangement still fail?',
    correct: 'The supplier is bound to show a loss in every year',
    wrong: [
      wrong('The buying division will soon cut down its output', 'Expected a poor choice from a price that guides choices well.', 'The buyer gains by keeping to this output.', true),
      wrong('The company’s fixed cost will rise with each unit', 'Confused the price with the behaviour of cost.', 'The fixed cost does not depend on the transfer price.'),
      wrong('The company as a whole earns less than it could', 'Contradicted the facts given.', 'The output is the one that suits the company best.'),
    ],
    why: 'The price is right for choices and wrong for measuring results: nothing is left to cover the supplier’s fixed cost.',
  },
];

const scenes = sceneTemplate({ id: 'C38.what-is-behind-the-trouble', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['Look at the company first, then at each manager.'] });

export const wordTemplates: Template[] = [
  ...[
    whichMethod,
    whichSuits,
    whatIsHurt,
    methodMatch,
    scenes,
    factTemplate({ id: 'C38.true-aims', conceptId: 'c1', difficulty: 'easy', about: 'transfer prices', facts: AIM_FACTS, hints: ['Think of the company first, then of each division.'] }),
    factTemplate({ id: 'C38.true-negotiation', conceptId: 'c4', difficulty: 'easy', about: 'negotiated transfer prices', facts: TALK_FACTS, hints: ['Picture two managers, each judged on the profit of a division.'] }),
    factTemplate({ id: 'C38.true-methods', conceptId: 'c3', difficulty: 'medium', about: 'market-based and cost-based transfer prices', facts: METHOD_FACTS, hints: ['Who bears the waste, and who covers the fixed cost?'] }),
    statementsTemplate({ id: 'C38.three-statements-two-prices', conceptId: 'c5', difficulty: 'complex', about: 'dual prices and two-part charges', facts: PAIR_FACTS, hints: ['Follow one unit through the books of both divisions.'] }),
    statementsTemplate({ id: 'C38.three-statements-freedom', conceptId: 'c7', difficulty: 'complex', about: 'divisions, their managers and transfer prices', facts: [...FREEDOM_FACTS, ...AIM_FACTS.slice(2, 4)], hints: ['Take each statement by itself.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'C38.tf-methods', conceptId: 'c2', difficulty: 'medium', facts: METHOD_FACTS, hints: ['Who bears the waste, and who covers the fixed cost?'] }),
];
