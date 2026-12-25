/** K15 word templates: making room, outside offers, output, several divisions, conflicts and their remedies, tax and fair measures. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Scene } from '../C/costing.shared';
import { twoMarks } from './K14.shared';

const ROOM = [
  fact('A yearly cost that starts only because of a transfer belongs in the least price.', 'A yearly cost never belongs in the least price, as only variable cost counts there.', 'The cost would not arise without the transfer, so the transfer has to bring it back.'),
  fact('A seller that can work a night shift should compare its cost with the outside sales it would save.', 'A seller that can work a night shift should add its cost to the outside sales it would lose.', 'If the shift runs, the outside sales are kept. Only the cheaper way of making room counts.'),
  fact('The least price per unit may fall when a larger order spreads the cost of a new shift.', 'The least price per unit always rises when a larger order needs a new shift.', 'The cost of the shift is a yearly sum, so more units carry less of it each.'),
  fact('When hours are short, the product that earns least in an hour gives way first.', 'When hours are short, the product that earns least on a unit gives way first.', 'A unit with a high contribution may use many hours. Hours are what the transfer needs.'),
  fact('A large transfer may take hours from two products that earn different sums in an hour.', 'A large transfer takes all its hours from the one product that earns least, however many it needs.', 'The weakest product has only so many hours to give up. Then the next one gives way.'),
  fact('Overtime wages on some units of an order are spread over the whole order in the least price.', 'Overtime wages on some units of an order fall on every unit in full in the least price.', 'Only the units beyond normal hours cause the extra wages, and one price is charged for all.'),
  fact('If a division has unsold stock that will spoil, its least price may lie below marginal cost.', 'If a division has unsold stock that will spoil, its least price is still the cost of making it.', 'The cost of making the stock is past. What counts is what the stock would bring otherwise.'),
  fact('If idle space can be let, the rent less the cost of letting is given up by using it.', 'If idle space can be let, using it for a transfer costs nothing, for it is idle.', 'Space with another use is worth what that use would bring.'),
  fact('A transfer can be right for some of the units asked for and wrong for the rest.', 'A transfer is either right for all the units asked for or wrong for all of them.', 'The first units may use idle or weakly used hours, while later ones push out better work.'),
  fact('Sales that would be delayed and not lost cost the seller less than lost sales do.', 'Sales that would be delayed and not lost cost the seller as much as lost sales do.', 'The contribution still comes in, only later, so just the harm done by the delay counts.'),
  fact('The least price for next year can differ from this year’s if the order book changes.', 'The least price for next year equals this year’s if the marginal cost is the same.', 'What is given up depends on the orders that capacity could serve at the time.'),
  fact('A seller’s idle hours in slack months do not help with a transfer needed in busy months.', 'A seller’s idle hours in slack months make a transfer free, whenever it is needed.', 'Capacity counts at the time when the units must be made, unless they can be stocked.'),
];

const OFFERS = [
  fact('Buying a part inside may cost the buyer a discount on the rest of its outside order.', 'Buying a part inside leaves the price of the rest of an outside order untouched.', 'Many quotations hold only above a stated quantity, so a smaller order may be dearer.'),
  fact('A lump sum for carriage is saved only if nothing at all is bought outside.', 'A lump sum for carriage is saved in proportion to the units that move inside.', 'The lorry costs the same whether it brings many parts or few.'),
  fact('An outside price offered for one trial year is a weak reason to close an inside plant.', 'An outside price offered for one trial year is a good reason to close an inside plant.', 'The price may rise once the company can no longer make the part.'),
  fact('If the capacity set free has better work waiting, the company may gain when the buyer goes outside.', 'The company always loses when a buyer leaves a sister division that has the skill to supply it.', 'The new work may earn more than the transfers save.'),
  fact('A sister division may match an outside offer as long as it stays above its least price.', 'A sister division should match an outside offer even if it falls below its least price.', 'Below the least price the company does better when the buyer goes outside.'),
  fact('An outsider that buys from the group itself may take its orders away if it loses the supply.', 'An outsider that buys from the group itself has no effect on the choice of a supplier.', 'Its orders earn a contribution somewhere in the group, and that may be lost with the supply.'),
  fact('Outside parts of uneven quality cost more than their price if some must be made again.', 'Outside parts of uneven quality cost only their price, as faults are the supplier’s affair.', 'Testing, waiting and work done twice fall on the buyer.'),
  fact('Money lent to an outside supplier at no interest is a cost of buying outside.', 'Money lent to an outside supplier at no interest costs nothing if it is paid back.', 'The sum could have earned a return in the meantime.'),
  fact('An offer that requires a contract of three years must be weighed against changes in inside capacity.', 'An offer that requires a contract of three years is better than a yearly one, as the price is fixed.', 'If the inside plant falls idle next year, the company is still bound to buy outside.'),
  fact('Two offers can be compared only after both are taken to the same place and state of finish.', 'Two offers can be compared on price alone if both are for the same quantity.', 'Carriage, testing and work still to be done differ from one offer to the other.'),
  fact('A secret process may be a reason to make a part inside at a higher cost.', 'A secret process has no place in a choice between two suppliers.', 'An outside firm would have to be shown the process, and might use it for others.'),
  fact('Fixed cost of the inside plant that would really end if it closed belongs in the comparison.', 'Fixed cost of the inside plant stays out of the comparison, even if closing would end it.', 'What matters is whether the money would still be spent, not the name of the cost.'),
];

const OUTPUT = [
  fact('A manager who pays an idle sister division more than its marginal cost chooses an output that is too small for the group.', 'A manager who pays an idle sister division more than its marginal cost chooses an output that is too large for the group.', 'Each further unit looks dearer to the manager than it is for the group, so the last useful units are not made.'),
  fact('With an idle seller, a transfer price equal to its marginal cost makes the buyer choose the group’s best output.', 'With an idle seller, a transfer price equal to its full cost makes the buyer choose the group’s best output.', 'The buyer then sees just the cost that one more unit brings to the group.'),
  fact('A division’s best output is where its marginal revenue equals what one more unit costs it.', 'A division’s best output is where its selling price equals what one more unit costs it.', 'A lower price applies to all units, so one more unit adds less than its own price.'),
  fact('A yearly fee does not change the output that suits the buying division best.', 'A yearly fee makes the buying division sell less, so as to save a part of the fee.', 'The fee is the same at every output.'),
  fact('What a seller gains from a price above marginal cost can be less than what the buyer loses.', 'What a seller gains from a price above marginal cost is always equal to what the buyer loses.', 'The buyer also sells fewer units, and the profit on those is lost to both.'),
  fact('Net marginal revenue of a product is its marginal revenue less the buyer’s own marginal cost.', 'Net marginal revenue of a product is its marginal revenue less the seller’s marginal cost.', 'It shows the most that one more part is worth to the buying division.'),
  fact('An order from above on the quantity can give the best output, but the manager is then not free.', 'An order from above on the quantity gives the best output and keeps the manager free as well.', 'The quantity is decided elsewhere, so the manager can hardly be judged on the profit from it.'),
  fact('The best output for the group does not depend on the transfer price.', 'The best output for the group rises when the transfer price is raised.', 'It rests on what the units bring in and cost the group. The transfer price only affects what the manager does.'),
  fact('If two buying divisions compete for scarce units, one price that clears the output sends them where they are worth most.', 'If two buying divisions compete for scarce units, sharing them equally sends them where they are worth most.', 'At one price, each takes only the units that are worth at least that price to it.'),
  fact('When output is scarce, a price at marginal cost makes buyers ask for more than there is.', 'When output is scarce, a price at marginal cost makes buyers ask for just what there is.', 'The price then hides that each unit has another use.'),
  fact('A buyer with two sister suppliers may pick the dearer one for the group if charges do not follow marginal cost.', 'A buyer with two sister suppliers will pick the cheaper one for the group, whatever each charges.', 'The buyer compares charges, and those may hold different shares of fixed cost.'),
  fact('A division that makes the same part at a lower marginal cost should be filled first.', 'A division that makes the same part at a lower full cost should be filled first.', 'Fixed cost goes on in both, so only marginal cost differs with the choice.'),
];

const TAX = [
  fact('A higher price on goods sold by a low-tax division to a high-tax one lowers the tax of the group.', 'A higher price on goods sold by a low-tax division to a high-tax one raises the tax of the group.', 'Profit moves to the seller, where a smaller part of it goes in tax.'),
  fact('Moving profit for tax reasons can make a good manager’s results look poor.', 'Moving profit for tax reasons leaves the results of every manager as they were.', 'The division that gives up profit shows less, though its manager did nothing worse.'),
  fact('A group can keep one price for its accounts and another set of figures for judging managers.', 'A group has to judge its managers on the same price that it uses for tax.', 'Tax law governs the accounts. How managers are measured is for the group to decide.'),
  fact('Two sets of figures cost time and may lead tax officers to ask questions.', 'Two sets of figures cost nothing, as the second follows from the first by itself.', 'Both have to be kept, explained and defended.'),
  fact('A high price on imports from a sister division also raises import duty that is charged on value.', 'A high price on imports from a sister division lowers import duty that is charged on value.', 'Duty is worked out on the declared value, so it must be set against any saving in tax.'),
  fact('A change in the exchange rate can move profit between divisions although nobody works differently.', 'A change in the exchange rate leaves the profit of each division as it was if the price is fixed.', 'A price fixed in one currency buys a different sum in the other.'),
  fact('Group profit before tax stays the same when only the price between two countries changes.', 'Group profit before tax rises when the price between two countries is moved to save tax.', 'Income of one division is cost of the other. Only the tax on it differs.'),
  fact('A rule that limits money sent out of a country can make a high price on supplies to it attractive.', 'A rule that limits money sent out of a country can make a low price on supplies to it attractive.', 'Payment for goods may leave where dividends may not, so more money comes home.'),
  fact('A local partner with a share in a division loses if profit is moved out of that division.', 'A local partner with a share in a division gains if profit is moved out of that division.', 'The partner has a part of that division’s profit only, not of the group’s.'),
  fact('A price moved for tax reasons may lead the buying manager to order too little.', 'A price moved for tax reasons leaves the orders of the buying manager as they were.', 'The manager sees the higher price as a cost, unless the bonus rests on other figures.'),
  fact('A price for tax must stay within what the law of both countries allows.', 'A price for tax can be set as the group likes, if it is the same in both countries.', 'Both tax offices look at it, and each may put another price in its place.'),
  fact('A division in a low-tax country may look strong only because of the price it is paid.', 'A division in a low-tax country that looks strong is sure to be run well.', 'A generous transfer price gives it profit that was earned elsewhere.'),
];

type Clash = 'price' | 'measure' | 'freedom' | 'tax';
const clash = classifyTemplate<Clash>({
  id: 'K15.what-the-conflict-is-about',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    price: { label: 'The price gives the wrong signal', means: 'This fits a case in which a manager buys, makes or sells the wrong quantity because of the price.' },
    measure: { label: 'The measure of a division is unfair', means: 'This fits a case in which the choices are right, but a manager’s results do not show the work done.' },
    freedom: { label: 'Managers have lost their freedom to decide', means: 'This fits a case in which the head office decides for them.' },
    tax: { label: 'Tax and good management pull apart', means: 'This fits a case in which a price set to save tax harms something else.' },
  },
  ask: 'What is the conflict about?',
  hints: ['Ask what has gone wrong: a choice, a measure, the freedom to choose, or a price set for the tax office?'],
  items: [
    item('A door division turns down a builder’s order because it pays full cost for locks. The lock plant has idle machines.', 'price', 'measure', 'At marginal cost for the locks, the order would have been taken.'),
    item('A biscuit plant buys flour outside at ₹ 34 a kg. The group’s own mill, half empty, could make it for ₹ 27 but charges ₹ 36.', 'price', 'freedom', 'The charge of ₹ 36 sends the buyer away from the cheaper source.'),
    item('A division cuts its output, since each further unit bears a transfer price far above what the part costs the group.', 'price', 'tax', 'The manager sees a cost that the group does not have.'),
    item('A tool room supplies all sister divisions at marginal cost, as it should. Each year its report shows a loss, and its head gets no bonus.', 'measure', 'price', 'The quantities are right. Only the report on the tool room is poor.'),
    item('A power house makes all the power that its sister plants need, with room to spare, and is paid marginal cost. Its manager asks why it is called “the group’s worst division”.', 'measure', 'freedom', 'The low result comes from the rule for the price, not from the work.'),
    item('Two divisions agree on the right quantity. The price lets one of them show the whole gain, and the other manager feels cheated.', 'measure', 'price', 'The group earns all it can. The quarrel is about who shows the profit.'),
    item('The head office tells a yarn division each month how much to send to its sister, at what price and on which day.', 'freedom', 'measure', 'The manager has nothing left to decide.'),
    item('Every quarrel over a price goes to the managing director, who fixes it. Managers no longer talk to each other about prices.', 'freedom', 'price', 'The decision has moved upwards, and the managers have stopped deciding.'),
    item('A division may not buy outside, even when a sister division is late for weeks. Its manager still has to answer for the delay.', 'freedom', 'tax', 'The manager is bound to one source and yet is held responsible.'),
    item('To save tax, a unit abroad is paid a very high price. The buying unit at home now orders less than the group would like.', 'tax', 'price', 'The price was set for tax, and it misleads the manager who buys.'),
    item('To save tax, a division sells at a very low price to its sister in a low-tax country. Its profit has halved, and good people are leaving it.', 'tax', 'measure', 'The price saves tax and makes the seller look weak.'),
    item('A group sets its price to please two tax offices. The unit in the low-tax country looks excellent, though it is run badly.', 'tax', 'freedom', 'The price moves profit there, so nobody sees how poor the work is.'),
  ],
});

const remedies = matchTemplate({
  id: 'K15.match-conflict-and-remedy',
  conceptId: 'c6',
  difficulty: 'medium',
  intro: 'Match each trouble with the remedy that fits it best.',
  heads: ['Trouble', 'Remedy'],
  pairs: [
    ['Right quantities, but the idle seller shows a loss every year', 'Marginal cost for each unit and a yearly fee'],
    ['Two managers have talked for months without a result', 'A go-between who proposes a price'],
    ['A price set for tax makes one manager look weak', 'A second set of figures for judging managers'],
    ['The seller passes its waste on to the buyer', 'Standard cost in place of actual cost'],
    ['The price has not moved since the market fell', 'A fixed date for review'],
    ['Each manager looks only at one division', 'A bonus that rests in part on the group’s profit'],
    ['The buyer suspects that the seller overstates lost sales', 'Proof from the order book'],
    ['The seller knows that the buyer may not leave', 'The right to buy outside after a fair chance to match'],
  ],
  hints: ['Ask what causes the trouble: the price, the talks, the measure or a lack of choice.'],
});

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'A foundry with idle furnaces asks ₹ 640 for a casting. The pump division has an outside offer of ₹ 600. The foundry’s marginal cost is ₹ 450. The two managers do not speak to each other any more. What should the group’s accountant do first?',
    correct: 'Show both that any price from ₹ 450 to ₹ 600 leaves neither worse off',
    wrong: [
      w('Order the pump division to pay ₹ 640, as the group should support its own foundry', 'Forced a price above the buyer’s other choice.', 'The pump division would lose ₹ 40 on each casting, and its manager would have no say.', true),
      w('Let the pump division buy outside, as ₹ 600 is less than ₹ 640', 'Compared two charges.', 'The group would pay ₹ 600 for what costs it ₹ 450.'),
      w('Set the price at ₹ 620, halfway between the two figures', 'Split a difference that means nothing.', 'At ₹ 620 the pump division would still do better outside.'),
    ],
    why: 'The range shows that there is a gain of ₹ 150 a casting to be shared. Once both managers see it, they have a reason to talk.',
  },
  {
    stem: 'The head office settles every dispute on prices between divisions itself. Disputes have doubled in a year, and the managers blame the head office when results are poor. What would help most?',
    correct: 'Step back, and give the managers a go-between and the right to deal outside',
    wrong: [
      w('Hire more staff at the head office so that disputes are settled faster', 'Treated the number of disputes as the trouble.', 'Quicker orders are still orders. The managers would go on leaving the decision to others.', true),
      w('Judge the managers only on the profit of the whole group from now on', 'Removed the measure of each division.', 'Then nobody would see which division does well.'),
      w('Fix all transfer prices for three years, so that managers have nothing left to dispute', 'Ended the talk and not the trouble.', 'Costs and markets move, so the prices would soon mislead.'),
    ],
    why: 'Managers who can settle a price, and who can leave if talks fail, answer for their own results. A go-between helps without deciding for them.',
  },
  {
    stem: 'A motor division supplies two sister divisions. Fans can earn ₹ 900 on each motor they get, and pumps can earn ₹ 700. Motors are scarce, and each division is sent half of them. What is wrong with this?',
    correct: 'Motors in pumps would earn ₹ 200 more in fans',
    wrong: [
      w('Nothing, as an equal share is fair to both divisions', 'Took fairness as the aim of the plan.', 'Each motor moved to fans adds ₹ 200, as long as fans can use it.', true),
      w('Pumps should have them all, since they need more help', 'Supported the weaker user.', 'The group would lose ₹ 200 on each motor moved from fans to pumps.'),
      w('Neither should have any, as scarce motors should be sold outside', 'Made up an outside sale.', 'The case names no outside buyer. The motors are worth ₹ 900 or ₹ 700 inside.'),
    ],
    why: 'Scarce units should go where they earn the most. A transfer price just above ₹ 700 would bring this about without an order.',
  },
  {
    stem: 'A chemicals division in a low-tax country sells to a sister in a high-tax country. The group raises the price to save tax. The buying manager’s bonus vanishes, and orders to a cheaper outsider begin. What should the group do?',
    correct: 'Keep the price within the tax rules, and work out the bonus on other figures',
    wrong: [
      w('Go back to the old price, as a tax saving is never worth a quarrel', 'Gave up the saving too soon.', 'The saving is real. It is the measure of the manager that has to change.', true),
      w('Forbid the outside purchases and leave everything else as it is', 'Stopped the effect and kept its cause.', 'The manager would still lose the bonus for reasons outside the job.'),
      w('Raise the price again, so that the tax saved pays for the bonus', 'Made the wrong signal stronger.', 'The price must stay within the law, and orders would go outside even faster.'),
    ],
    why: 'The price for tax and the measure of a manager serve different aims. Two sets of figures let each do its own work.',
  },
  {
    stem: 'A packing division can buy cartons outside at ₹ 18. The group’s carton plant charges ₹ 21 and has a marginal cost of ₹ 19. The plant has idle time and no other work. The plant’s manager calls the outside purchase “disloyal”. Who is right?',
    correct: 'The buyer, as each carton made inside costs the group ₹ 1 more',
    wrong: [
      w('The plant, as idle time makes every inside order worth having', 'Took idle time as proof.', 'Even with idle time a carton costs ₹ 19 to make, and it can be had for ₹ 18.', true),
      w('The plant, as the profit of ₹ 2 a carton stays in the group', 'Counted a payment between divisions as profit.', 'The ₹ 2 comes out of the packing division’s pocket.'),
      w('Neither, as they should meet halfway at a price of ₹ 19.50', 'Looked for a price where there is no gain.', 'Below ₹ 19 the plant loses and above ₹ 18 the buyer does, so no price suits both.'),
    ],
    why: 'The least price of ₹ 19 is above the most of ₹ 18. The divisions should not trade, and there is no conflict to settle.',
  },
  {
    stem: 'A bonus scheme pays each manager 2% of divisional profit. Two managers have spent most of March on one transfer price that will not change any quantity. What should the group change?',
    correct: 'Let a part of the bonus depend on the profit of the group',
    wrong: [
      w('End the talks by using full cost in every case', 'Chose a price so as to have quiet.', 'Full cost could give wrong quantities later, and the managers would still fight for their share.', true),
      w('Raise the bonus to 4%, so that each manager gains more', 'Made the prize for arguing larger.', 'Each rupee on the price would then be worth twice as much to them.'),
      w('Take the transfer out of both divisions’ results', 'Hid the transfer.', 'The seller would show a cost without income, and the buyer a part without cost.'),
    ],
    why: 'The price only moves profit from one bonus to the other. If both managers share in the group’s profit, the argument is worth much less to them.',
  },
  {
    stem: 'A sensor plant is full. It drops an outside customer of ten years to serve a sister division, at a price that covers the contribution lost this year. What may the calculation have missed?',
    correct: 'Orders of later years that will not come back with the customer',
    wrong: [
      w('The fixed cost of the plant, which the sister division should share', 'Asked for a cost that does not change.', 'The fixed cost is the same whoever takes the sensors.', true),
      w('The profit that the sister division makes on its own product', 'Named a figure for the most price.', 'It limits what the buyer can pay. The question is what the seller gives up.'),
      w('The price that the customer paid in its first year', 'Looked back.', 'Past prices do not change with the decision.'),
    ],
    why: 'A lost customer may be lost for good. The least price for a lasting change should count the contribution of later years as well.',
  },
  {
    stem: 'A group’s glass plant quotes ₹ 95 for a pane to its window division. An outside firm offers ₹ 88, but only if the window division signs for five years. The marginal cost of a pane is ₹ 70. The glass plant is idle now, and expects large orders in the second year. What does this suggest?',
    correct: 'Buy inside now, and look again when the plant fills up',
    wrong: [
      w('Sign for five years, as ₹ 88 is below the quotation of ₹ 95', 'Compared the two prices alone.', 'While the plant is idle, a pane from it costs the group only ₹ 70.', true),
      w('Never buy outside, as the group owns a glass plant', 'Turned a choice into a rule.', 'Once the plant is full, an outside pane may cost the group less than a lost sale.'),
      w('Close the glass plant, since an outsider is cheaper', 'Went far beyond the facts.', 'The plant expects large orders and is cheap for the group while it is idle.'),
    ],
    why: 'What a pane costs the group will change when the plant fills up. A contract of five years would bind it through both states.',
  },
  {
    stem: 'A division’s manager says: “I sold my sister division 5,000 units below market price for the good of the group, and now I am told that my division is weak.” The sale was right for the group. What is the best answer?',
    correct: 'Show the contribution given up as a separate line in the division’s report',
    wrong: [
      w('Tell the manager that only the group’s profit matters', 'Brushed the complaint aside.', 'If the group measures the division, the measure has to be fair, or the next such sale will be refused.', true),
      w('Undo the sale and send the goods to the market', 'Reversed a sound decision.', 'The sale was right for the group. Only the report on it is wrong.'),
      w('Raise the division’s target, so that it works harder', 'Punished the manager twice.', 'The low profit came from the price and not from poor work.'),
    ],
    why: 'The decision and the measure are two things. A line that names the sum given up keeps the decision and mends the measure.',
  },
  {
    stem: 'A gear division and an axle division both make the same bracket for a sister division. The gear division’s marginal cost is ₹ 60 and it charges ₹ 90. The axle division’s is ₹ 75 and it charges ₹ 80. Both are idle. The buyer orders from the axle division. What should change?',
    correct: 'The charges, which should follow marginal cost',
    wrong: [
      w('Nothing, as the buyer found the lower price by itself', 'Judged by the charge.', 'The group spends ₹ 75 on a bracket that could cost it ₹ 60.', true),
      w('The buyer, who should be told to split the order equally', 'Shared the work and not the thought.', 'Half of the brackets would still cost ₹ 15 too much.'),
      w('The axle division, which should lower its charge to ₹ 60', 'Made the dearer source look cheaper.', 'The buyer would then stay with it, and the group would still spend ₹ 75.'),
    ],
    why: 'The buyer acts sensibly on the figures it sees. If charges follow marginal cost, the order goes to the gear division by itself.',
  },
  {
    stem: 'A home division pays its sister abroad in the sister’s currency. That currency becomes 12% dearer. The home manager’s profit falls, although all quantities are as planned. How should the manager be judged?',
    correct: 'At the exchange rate of the budget, with the rest shown apart',
    wrong: [
      w('On the profit as reported, since results are results', 'Judged the manager on what no one in the division controls.', 'The division did all that was planned. The fall comes from the exchange rate.', true),
      w('On sales alone, so that the cost of supplies does not matter', 'Threw away half of the measure.', 'The manager does control how many parts are used and wasted.'),
      w('On the profit of the sister abroad, which has gone up', 'Used the results of someone else.', 'They show nothing about the work of the home division.'),
    ],
    why: 'A manager should answer for what the division can influence. The budget rate keeps the change in the currency out of the measure.',
  },
  {
    stem: 'A bottling division takes 60% of a plant’s capacity. It asks for a low price because it is “the largest customer”. The plant is full, and outsiders pay ₹ 50 a unit after selling cost. Bottling can pay ₹ 54 at most. What is the right answer to the request?',
    correct: 'The price should stay between ₹ 50 and ₹ 54, whatever the size of the order',
    wrong: [
      w('A discount is due, as large customers always get one', 'Used the custom of the trade.', 'Outsiders would pay ₹ 50 for every one of these units, so a lower price loses money for the plant.', true),
      w('Marginal cost is the right price, as both belong to one group', 'Used the rule for an idle plant.', 'The plant is full, so each unit gives up ₹ 50.'),
      w('The price should be above ₹ 54, as the plant could sell elsewhere', 'Went past what the buyer can bear.', 'Above ₹ 54 the bottling division would stop, and the group would lose up to ₹ 4 a unit.'),
    ],
    why: 'What a unit is worth elsewhere does not depend on the size of the customer. The group gains ₹ 4 a unit, and any price in the range keeps that gain.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    clash,
    factTemplate({ id: 'K15.true-tax-and-measures', conceptId: 'c7', difficulty: 'easy', about: 'tax and the measure of managers', facts: TAX, hints: ['Follow the profit from one division to the other.'] }),
    factTemplate({ id: 'K15.true-making-room', conceptId: 'c1', difficulty: 'medium', about: 'capacity and the least transfer price', facts: ROOM, hints: ['What would the seller have earned or saved without the transfer?'] }),
    remedies,
    sceneTemplate({ id: 'K15.settling-a-conflict', conceptId: 'c6', difficulty: 'complex', scenes: SCENES, hints: ['First see what suits the group. Then ask what keeps the managers willing and free.'] }),
    statementsTemplate({ id: 'K15.three-statements-output', conceptId: 'c5', difficulty: 'complex', about: 'transfer prices, output and several divisions', facts: OUTPUT, hints: ['What does one more unit cost the manager, and what does it cost the group?'] }),
    statementsTemplate({ id: 'K15.three-statements-outside-offers', conceptId: 'c3', difficulty: 'complex', about: 'outside offers with conditions', facts: OFFERS, hints: ['What changes for the company as a whole if the offer is taken?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'K15.tf-output', conceptId: 'c4', difficulty: 'medium', facts: OUTPUT, hints: ['Compare what the manager sees with what the group pays.'] }),
];
