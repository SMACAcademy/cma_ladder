/** K16 word templates: the idea, the steps, the tools, the value index in words, and cases that need judgement. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './K16.shared';

const IDEA: Fact[] = [
  fact('Target costing begins with the price that buyers will pay.', 'Target costing begins with the cost that the engineers have estimated.', 'The estimate comes later, to see how large the gap is.'),
  fact('In target costing, cost is what remains when the profit wanted is taken from the price.', 'In target costing, profit is what remains when the cost is taken from the price.', 'Price and profit are set first, so that cost becomes a limit and not a result.'),
  fact('Target costing does most of its work before the product is made.', 'Target costing does most of its work once the product is on sale.', 'Design fixes the parts, the process and so the larger part of later costs.'),
  fact('Target costing suits markets in which a single firm has little say over the price.', 'Target costing suits a firm that can pass any cost on to its buyers.', 'If the price is given by the market, only the cost can be shaped.'),
  fact('A target cost covers design, making, selling and service.', 'A target cost covers material and labour alone.', 'The price must pay for everything that the product causes over its life.'),
  fact('A feature that neither buyers nor rules ask for should be left out, even if it is cheap.', 'A feature that neither buyers nor rules ask for should stay in, as long as it is cheap.', 'Any cost that adds nothing in the eyes of the buyer widens the gap.'),
  fact('Suppliers are drawn in while the design can still be changed.', 'Suppliers are drawn in when the drawings are final.', 'They often know a cheaper way to make a part, and this helps only as long as the part can be changed.'),
  fact('If the target cost cannot be reached, the right answer may be not to launch.', 'If the target cost cannot be reached, the right answer is to raise the price until it fits.', 'The price was set by what buyers will pay. A product that cannot earn its profit at that price should be stopped or thought through again.'),
  fact('Target costing can be used for services as well as for goods.', 'Target costing can be used for goods alone, not for services.', 'In a service, the way it is delivered takes the place of the product design.'),
  fact('Cost-plus pricing takes the cost as given and adds a profit to it.', 'Cost-plus pricing takes the price as given and works back to the cost.', 'To take the price as given and work back to the cost is price-led costing, another name for target costing.'),
  fact('A target cost is reached by designing the product again until the estimate fits.', 'A target cost is reached by moving costs to other products until the estimate fits.', 'Cost that is moved is still paid by the firm. Only a better design or process saves it.'),
  fact('The profit in a target cost follows from the plans of the firm and the return its owners want.', 'The profit in a target cost follows from the estimates of the design team.', 'The design team works towards the target. It does not set the profit.'),
];

const GAP: Fact[] = [
  fact('Allowable cost is the target price less the target profit.', 'Allowable cost is the estimated cost less the target profit.', 'It is what the market allows, and it does not depend on what the firm can do today.'),
  fact('The cost gap is the estimated cost less the allowable cost.', 'The cost gap is the target price less the estimated cost.', 'The gap shows how far today’s design and methods are from what the market allows.'),
  fact('The product-level target cost may lie above the allowable cost.', 'The product-level target cost can never lie above the allowable cost.', 'A firm may accept that a part of the gap cannot be closed before the launch.'),
  fact('The strategic cost-reduction challenge is the part of the gap that cannot be closed yet.', 'The strategic cost-reduction challenge is the part of the gap that the team has closed.', 'It reminds the firm that rivals may already work at the lower cost.'),
  fact('An estimated cost is also called the drifting cost, because it changes as the design goes on.', 'An allowable cost is also called the drifting cost, because it changes as the design goes on.', 'With each change of the design the estimate moves towards the target. The allowable cost stays where price and profit put it.'),
  fact('A profit of 20% on cost leaves more room for cost than a profit of 20% on price.', 'A profit of 20% on cost leaves less room for cost than a profit of 20% on price.', 'At a price of ₹ 120 the first leaves ₹ 100 for cost, and the second ₹ 96.'),
  fact('A larger volume can close a part of the gap without any change in the design.', 'A larger volume leaves the gap as it is unless the design is changed.', 'Fixed cost and the profit wanted are shared by more units.'),
  fact('Working capital belongs to the investment on which the product must earn a return.', 'Working capital is left out of the investment on which the product must earn a return.', 'Money tied up in stock and debtors has a cost like any other money.'),
  fact('A price cut by rivals lowers the allowable cost at once.', 'A price cut by rivals leaves the allowable cost unchanged.', 'The profit wanted stays, so the room for cost shrinks with the price.'),
  fact('If the return is wanted after tax, the profit taken from the price must be the one before tax.', 'If the return is wanted after tax, the profit taken from the price is the one after tax.', 'The price has to earn the tax too.'),
  fact('A saving in tools must be spread over all units made during the life of the product.', 'A saving in tools must be spread over the units of the first year alone.', 'The tools serve every unit that is made with them.'),
  fact('An overhead that merely moves to another product does not close the gap for the firm.', 'An overhead that moves to another product closes the gap for the firm.', 'The firm as a whole still pays it.'),
];

const INDEX: Fact[] = [
  fact('A value index below 1 marks a part that takes more of the cost than it gives of the value.', 'A value index below 1 marks a part that gives more of the value than it takes of the cost.', 'The index divides the share in value by the share in cost.'),
  fact('A part with a value index well above 1 may even deserve more money.', 'A part with a value index well above 1 should be the first to be made cheaper.', 'It gives buyers a lot for a small share of the cost. A saving there could hurt what they value.'),
  fact('The weights of the wishes come from buyers.', 'The weights of the wishes come from the cost of the parts.', 'If cost set the weights, every part would seem worth what it costs.'),
  fact('The dearest part need not be the one with the lowest index.', 'The dearest part is always the one with the lowest index.', 'A dear part may also carry most of what buyers want.'),
  fact('If the target cost is shared by value, some parts may be allowed to cost more than now.', 'If the target cost is shared by value, every part must be made cheaper.', 'A part with a high index gets a larger share of the target than of the present cost.'),
  fact('The shares of all parts in the value add up to 100%.', 'The shares of all parts in the value add up to the weight of the first wish.', 'All weights add up to 100%, and each wish is shared out fully among the parts.'),
  fact('An equal percentage cut on all parts takes no notice of what buyers value.', 'An equal percentage cut on all parts leaves the value to buyers unharmed.', 'It weakens good and poor parts alike.'),
  fact('A part that serves no wish of buyers may still be needed by law or for safety.', 'A part that serves no wish of buyers can be left out in every case.', 'The index is a pointer, not an order. Rules and safety come first.'),
  fact('Value can rise although the cost stays the same.', 'Value can rise only if the cost falls.', 'Value rises too when a part does its work better at the same cost.'),
  fact('The index should be worked out again when the wishes of buyers change.', 'The index stays right for the whole life of the product once it is worked out.', 'New weights change the share of each part in the value.'),
  fact('A value index near 1 means that the cost of a part fits its value.', 'A value index near 1 means that the cost of a part equals its price.', 'The index compares two shares. It says nothing of prices.'),
  fact('How far a part serves a wish is judged by engineers together with those who know the buyers.', 'How far a part serves a wish is read from the cost records of the firm.', 'Cost records show what a part costs, not what it does.'),
];

const TEAM: Fact[] = [
  fact('Kaizen costing works on a product that is already being made.', 'Kaizen costing works on a product that is still on the drawing board.', 'Before the launch, target costing shapes the design. Kaizen goes on from there in small steps.'),
  fact('Value engineering before the launch usually saves more than kaizen after it.', 'Kaizen after the launch usually saves more than value engineering before it.', 'Once tools and parts are fixed, only small steps are left.'),
  fact('The team for a target cost has people from sales, design, buying, production and cost accounting.', 'The team for a target cost has people from cost accounting alone.', 'Each of them can see savings that the others cannot.'),
  fact('Kaizen costing asks workers on the shop floor for ideas.', 'Kaizen costing leaves ideas to the design engineers.', 'Those who do the work see its small wastes every day.'),
  fact('A target cost is broken down until each part and each team has a target of its own.', 'A target cost is kept as one figure for the whole product, so that no team feels bound by it.', 'A figure that belongs to nobody is met by nobody.'),
  fact('Squeezing suppliers without helping them can harm quality and supply.', 'Squeezing suppliers has no effect on quality and supply as long as contracts are signed.', 'A supplier without a profit saves where the buyer sees it last.'),
  fact('Standard costs can serve to check actual cost after the launch, once the target has been met in the design.', 'Standard costs take the place of the target cost while the product is being designed.', 'Standards need a fixed design and process, and these exist only at the end of that stage.'),
  fact('Long development times are a risk of target costing.', 'Target costing always brings a product to the market sooner.', 'Round after round of redesign takes time, and rivals may be first.'),
  fact('Activity-based costing helps by showing what each extra part or batch causes in overhead.', 'Activity-based costing is of no use here, since overhead cannot be changed by design.', 'Fewer parts, suppliers and set-ups mean fewer activities.'),
  fact('Taking a rival’s product apart to study it is called a tear-down.', 'Taking a rival’s product apart to study it is called backflushing.', 'A tear-down shows how others reach their cost. Backflushing is a way of booking cost.'),
  fact('A cost saved for the maker but shifted to the user can cost sales.', 'A cost shifted from the maker to the user leaves sales as they are.', 'Buyers also look at power, repairs and spare parts.'),
  fact('Kaizen goals are set for each period anew, from the level just reached.', 'Kaizen goals are set once, at the launch, for the whole life of the product.', 'Each step starts where the last one ended.'),
];

const trueIdea = factTemplate({ id: 'K16.true-idea-of-target-costing', conceptId: 'c1', difficulty: 'easy', about: 'target costing', ask: 'either', facts: IDEA, hints: ['Which comes first here: price, profit or cost?'] });
const trueIndex = factTemplate({ id: 'K16.true-of-the-value-index', conceptId: 'c4', difficulty: 'medium', about: 'the value index of the parts of a product', ask: 'either', facts: INDEX, hints: ['Value index = share in value ÷ share in cost.'] });
const gapStatements = statementsTemplate({ id: 'K16.three-statements-on-the-gap', conceptId: 'c3', difficulty: 'medium', about: 'the target cost and the cost gap', facts: GAP, hints: ['Allowable cost = price less profit. Gap = estimated cost less allowable cost.'] });
const teamTf = tfTemplate({ id: 'K16.tf-people-and-steps', conceptId: 'c7', difficulty: 'medium', facts: TEAM, hints: ['Ask whether the design is still open or already fixed.'] });

const match = matchTemplate({
  id: 'K16.match-terms',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Allowable cost', 'Price that buyers will pay, less the profit wanted'],
    ['Drifting cost', 'Estimate for the present state of the design'],
    ['Cost gap', 'Estimate less what the market allows'],
    ['Strategic challenge', 'Part of the gap that must wait for later'],
    ['Product-level target', 'Cost that the team must reach at the launch'],
    ['Value index', 'Share in value divided by share in cost'],
    ['Kaizen costing', 'Small savings in every period after the launch'],
    ['Tear-down', 'Study of a rival’s product, piece by piece'],
    ['Value engineering', 'Search for a cheaper way to give the same function'],
    ['Cost-plus pricing', 'Price found by adding a profit to the cost'],
  ],
  hints: ['Begin with the pair you are sure of.'],
});

// ---------------------------------------------------------------- the steps

type Stage = 'set' | 'estimate' | 'close' | 'after';
const STAGES: Record<Stage, Category> = {
  set: { label: 'Setting the target', means: 'Here the price, the volume and the profit are fixed, and the target cost follows.' },
  estimate: { label: 'Estimating the present cost', means: 'Here the firm finds what the draft would cost with today’s parts and methods.' },
  close: { label: 'Closing the gap in the design', means: 'Here the draft is changed until the estimate fits the target.' },
  after: { label: 'Managing cost after the launch', means: 'Here the product is already being made or used.' },
};
const STEPS: Item<Stage>[] = [
  item('A maker of prams asks 400 parents what they would pay for one that folds with one hand.', 'set', 'close', 'The price comes from the market and is the start of the target.'),
  item('The finance head works out which profit the new kettle must earn on the money put into it.', 'set', 'estimate', 'The profit wanted is taken from the price to give the target cost.'),
  item('A fan maker forecasts how many units it could sell at each of three prices.', 'set', 'estimate', 'Price and volume belong together and are settled before the target.'),
  item('A bank deducts the margin it wants from the fee that customers accept for a home loan.', 'set', 'close', 'Fee less margin gives the target cost of the service.'),
  item('The cost office prices every part of the first drawing at today’s supplier rates.', 'estimate', 'set', 'This gives the drifting cost, which is then compared with the target.'),
  item('Activity rates are used to see how much set-up and inspection the drafted lamp would cause.', 'estimate', 'close', 'The overhead of the draft is being estimated. Nothing has been changed yet.'),
  item('Work-study staff judge how many minutes the drafted chair would take with the present tools.', 'estimate', 'after', 'The time of the draft is estimated before the product is made.'),
  item('The team replaces nine screws by three clips and prices the drawing again.', 'close', 'after', 'The design is still open, and the change brings the estimate nearer to the target.'),
  item('A supplier of cables proposes one plug for all models before the drawings are signed.', 'close', 'estimate', 'An idea from a supplier changes the draft and cuts its cost.'),
  item('A hospital plans the steps of a new check-up again, so that no patient waits twice.', 'close', 'after', 'In a service, the way of delivery is designed until it fits the target cost.'),
  item('Workers on the running line suggest a new place for the tool rack and save 40 seconds a unit.', 'after', 'close', 'The product is already being made. This is kaizen costing.'),
  item('Each month the cost of the pump now on sale is compared with its standard cost.', 'after', 'estimate', 'Actual cost is watched once the product is made.'),
  item('The service team studies why washing machines sold last year need so many repairs.', 'after', 'set', 'The cost during use is managed after the sale.'),
  item('Two years after the launch, the firm agrees a yearly price cut with the maker of its motors.', 'after', 'close', 'The product is on sale. Savings now come in small steps.'),
];
const stage = classifyTemplate({ id: 'K16.step-of-the-process', conceptId: 'c7', difficulty: 'easy', cats: STAGES, items: STEPS, ask: 'To which stage of target costing does this belong?', hints: ['Is the target already known? Is the design still open? Is the product already on sale?'] });

type Tool = 'value' | 'tear' | 'abc' | 'kaizen';
const TOOLS: Record<Tool, Category> = {
  value: { label: 'Value engineering', means: 'It asks what a part must do and looks for a cheaper way to do it.' },
  tear: { label: 'Tear-down of a rival’s product', means: 'It takes a rival’s product apart to learn how it is built.' },
  abc: { label: 'Activity-based costing', means: 'It shows which activities the design causes and what they cost.' },
  kaizen: { label: 'Kaizen costing', means: 'It lowers the cost of a running product in small steady steps.' },
};
const USES: Item<Tool>[] = [
  item('A maker of irons asks what the metal handle is for. It must stay cool and hold the weight, and a plastic one does both.', 'value', 'tear', 'The function is kept and a cheaper way to give it is found.'),
  item('A lock maker finds that a brass plate only covers a hole. It changes the casing, and the plate is not needed.', 'value', 'kaizen', 'The part had no function of its own once the casing was changed.'),
  item('Designers of a scooter list what the seat has to do and compare four ways to do it.', 'value', 'abc', 'Function first, cost second: this is value engineering.'),
  item('A caterer drops the printed box of a new meal, since its only task, keeping food warm, is done by the foil.', 'value', 'kaizen', 'The meal is new, and a part without a function of its own is left out.'),
  item('Engineers buy the best-selling juicer of another firm and count and weigh its 38 parts.', 'tear', 'value', 'They study a rival’s product to see how its cost is reached.'),
  item('A phone maker opens the models of three rivals and finds that all use one circuit board where it uses two.', 'tear', 'value', 'The finding comes from taking the products of others apart.'),
  item('A sofa firm cuts open a rival’s cushion to see what the filling is made of.', 'tear', 'abc', 'It learns from the way in which a rival has built the product.'),
  item('The team learns that each extra supplier causes ₹ 60,000 a year of ordering and checking.', 'abc', 'kaizen', 'The cost of an activity is traced to what causes it.'),
  item('A draft with 14 colours is priced again, this time with the cost of the set-ups that the colours cause.', 'abc', 'value', 'Overhead is charged by the activities that the design causes.'),
  item('A courier finds that parcels of odd shape take three times the sorting work, and charges the design of its new box with it.', 'abc', 'tear', 'The cost follows the activity and its driver.'),
  item('On a running line, the goal for this quarter is 1% less labour a unit than at the end of the last one.', 'kaizen', 'value', 'Small goals are set again in each period while the product is made.'),
  item('Packers of a tea that has been sold for years move the labels nearer and save four steps a box.', 'kaizen', 'abc', 'A small step in a process that is already running.'),
  item('A dyeing works lowers its use of steam a little each month for a cloth it has long made.', 'kaizen', 'value', 'The product stays as it is, and its cost falls bit by bit.'),
];
const tool = classifyTemplate({ id: 'K16.tool-that-is-at-work', conceptId: 'c5', difficulty: 'easy', cats: TOOLS, items: USES, ask: 'Which tool is being used?', hints: ['Is the product new or already running? Does the idea come from the function, from a rival or from an activity?'] });

// ---------------------------------------------------------------- cases

const MISTAKES: Scene[] = [
  {
    stem: 'Mango pulp in tins sells at ₹ 180. Suhani Foods estimates the cost of its new tin at ₹ 170, adds 15% and prints ₹ 195.50 on the label. Its manager calls this target costing. What is wrong?',
    correct: 'The price was built up from the cost, though the market had already set it',
    wrong: [
      err('The profit should have been taken as 15% of the price and added to the cost', 'Kept cost-plus and changed the base.', 'Adding a profit to the cost is still cost-plus pricing.', true),
      err('The cost of the tin should have been estimated again once the price was printed', 'Looked at the order of the estimate.', 'The error is the direction. The price must come first.'),
      err('Nothing, since a price that covers cost and profit is what target costing asks for', 'Took any planned profit for target costing.', 'Buyers will pay ₹ 180. The tin must then cost no more than about ₹ 153.'),
    ],
    why: 'At a market price of ₹ 180 and a profit of 15% of the price, the target cost is ₹ 153. The firm must take out ₹ 17, not print a higher price.',
  },
  {
    stem: 'The design of a new stapler has a gap of ₹ 14. The team moves ₹ 14 of factory overhead to the firm’s old punch and reports that the target is met. What do you say?',
    correct: 'The gap is still open, since the firm pays the overhead as before',
    wrong: [
      err('The gap is closed, provided that the old punch still shows a profit', 'Took a transfer of cost for a saving.', 'The total cost of the firm has not changed by a rupee.', true),
      err('The gap is closed, as overhead does not belong to a target cost at all', 'Left overhead out of the target.', 'The target cost covers all costs that the product causes.'),
      err('The gap is still open, as only material and labour can be cut by design', 'Thought that design cannot change overhead.', 'Fewer parts and set-ups do cut overhead. Here it was only moved.'),
    ],
    why: 'A gap closes only if the design or the process causes less cost.',
  },
  {
    stem: 'For a baby cot, buyers name safety as their first wish. To meet the target, the team chooses thinner bars, and the cot just passes the safety test. The value index of the bars had been 1.6. What was the mistake?',
    correct: 'It saved on a part that gives far more value than it costs',
    wrong: [
      err('It should have thinned the bars even more, as an index above 1 marks waste', 'Read the index the wrong way round.', 'An index above 1 marks a part that gives more than its share of the cost.', true),
      err('It should have made the same percentage cut on every part of the cot', 'Asked for equal cuts.', 'Equal cuts weaken the bars as well.'),
      err('It should have raised the price of the cot to pay for the thicker bars', 'Changed the price.', 'The price is what buyers will pay. Savings must come from parts with a low index.'),
    ],
    why: 'Savings belong where the index is below 1. The bars carry what buyers want most.',
  },
  {
    stem: 'Veda Stoves finds in March that its new stove costs ₹ 300 too much. The moulds were ordered in January, and all contracts with suppliers are signed. Why will closing the gap be hard now?',
    correct: 'Most of the cost was fixed when the design was frozen',
    wrong: [
      err('Most of the cost has already been paid by the month of March', 'Mixed up cost that is fixed with cost that is paid.', 'Little has been paid yet, but moulds and contracts settle what will be paid.', true),
      err('The target cost becomes invalid as soon as contracts are signed', 'Thought that the target ends with the design.', 'The target stays. What has gone is the room to reach it.'),
      err('Kaizen costing is not allowed while the moulds are being paid for', 'Invented a rule.', 'Kaizen can begin with production, but its steps are small.'),
    ],
    why: 'A large share of the cost of a product is settled by its design, long before the money is spent. The search for savings must come before moulds are ordered.',
  },
  {
    stem: 'A maker of school bags sets the target cost of a new bag from the price of last year. Since then two rivals have cut their prices by 12%. What follows?',
    correct: 'The target cost is too high, and the bag may not sell at the price it assumes',
    wrong: [
      err('The target cost is too low, since the rivals have made the market larger', 'Turned the effect round.', 'A lower market price leaves less room for cost.', true),
      err('The target cost still holds, as it was worked out before the rivals moved', 'Took the target for something fixed.', 'It is only as good as the price from which it starts.'),
      err('The target cost still holds, but the profit wanted must now be raised', 'Changed the profit and kept the cost.', 'A lower price with a higher profit would leave even less for cost.'),
    ],
    why: 'Allowable cost = price − profit. When the market price falls, the room for cost falls by the same amount.',
  },
  {
    stem: 'A hotel chain wants to offer a business room at ₹ 2,400 a night, the price at which rivals fill their houses. Its accountant says that target costing is for factories and suggests cost plus 25%. What is right?',
    correct: 'Target costing fits, with the service and its steps as the thing to design',
    wrong: [
      err('Cost plus fits, since a room has no parts that could be designed again', 'Saw design only in goods.', 'Cleaning, check-in and breakfast can be planned to a cost as well.', true),
      err('Target costing fits, but only for furniture that the hotel has to buy', 'Limited it to goods inside the service.', 'Work and time are the larger part of the cost of a room.'),
      err('Cost plus fits, since services are sold before their cost is known', 'Drew the wrong lesson from the order of events.', 'That is a reason to plan the cost before the price is promised.'),
    ],
    why: 'Price less profit gives the cost that one night may cause. The way the service is delivered is then designed to fit.',
  },
  {
    stem: 'Rangoli Printers gives each department the same task: cut the cost of the new calendar by 8%. The paper is what buyers praise. The box, which they throw away, makes up a third of the cost. What would you change?',
    correct: 'Set the cuts by what each part gives to buyers',
    wrong: [
      err('Set the same cut in rupees for each department', 'Replaced one equal cut by another.', 'It still takes no notice of what buyers value.', true),
      err('Set the cuts by the size of each department', 'Looked at the firm and not at the product.', 'The size of a department says nothing of the worth of its work to buyers.'),
      err('Set the whole cut on paper, as it is easiest to buy', 'Saved where it is easy.', 'The paper is what buyers praise.'),
    ],
    why: 'The box takes a third of the cost and gives little value, so its index is low. The paper should be left alone.',
  },
  {
    stem: 'To reach its target, Tejas Bikes demands 15% off from each supplier within a week and offers no help. Six months later the brakes of one supplier fail in tests. What should the firm have done?',
    correct: 'Looked for savings together with the suppliers while the design was open',
    wrong: [
      err('Demanded only 10%, which each supplier could have borne without trouble', 'Took the size of the demand for the cause.', 'Without a change in the part, any cut comes out of quality or profit.', true),
      err('Bought the brakes from two suppliers, so that one could stand in for the other', 'Dealt with the failure and not its cause.', 'Both would have saved in the same place.'),
      err('Left the bought parts out of the target cost, as they are made by others', 'Left out a large part of the cost.', 'Bought parts are often more than half of it.'),
    ],
    why: 'A supplier can often name a cheaper shape or material. That works only before the part is fixed, and only if both gain.',
  },
  {
    stem: 'A firm has spent fourteen months on its new vacuum cleaner to bring the last ₹ 40 out of the cost. In that time two rivals have launched theirs. Which limit of target costing shows here?',
    correct: 'Round after round of redesign can cost more in lost sales than it saves',
    wrong: [
      err('The price of a new product cannot be known before it is on the market', 'Named another limit.', 'It is true that prices are estimates, but time was the trouble here.', true),
      err('The cost of a new product cannot be cut once it has been drafted', 'Denied the aim of the method.', 'The cost was being cut, only too slowly.'),
      err('The team should have had fewer people from sales and more from design', 'Blamed the make-up of the team.', 'Sales staff would have warned of the rivals earlier.'),
    ],
    why: 'Late entry gives away sales and price. A team should weigh the last few rupees against the months they take.',
  },
  {
    stem: 'The estimated cost of a mobile stand is ₹ 210 and the target ₹ 170. The best that the team can do is ₹ 195, and no larger volume is in sight. The sales head says: “Launch it. We have already spent ₹ 9 lakh on the design.” What is the best reply?',
    correct: 'The ₹ 9 lakh is gone either way; judge the launch by the profit still to come',
    wrong: [
      err('The ₹ 9 lakh must be earned back, so the stand has to be launched', 'Let a past cost decide.', 'The money is spent whether or not the stand is launched.', true),
      err('The ₹ 9 lakh must be added to the target cost of the stand', 'Raised the target by a past cost.', 'The market allows ₹ 170, whatever was spent on the design.'),
      err('The ₹ 9 lakh shows that the target cost of ₹ 170 was wrong', 'Took money spent as proof against the target.', 'The target follows from price and profit.'),
    ],
    why: 'At ₹ 195 the stand earns ₹ 25 less than wanted. Whether this is still worth it depends on what else the firm could do, not on what it has spent.',
  },
  {
    stem: 'After value engineering, a drill costs its maker ₹ 90 less. But the battery now has to be replaced each year at ₹ 700, and buyers complain. What did the team overlook?',
    correct: 'The cost of the drill to its user during its life',
    wrong: [
      err('The cost of the batteries in the books of the maker', 'Looked at the maker only.', 'The maker saves. It is the user who pays.', true),
      err('The value index of the battery at the factory gate', 'Took the index for a matter of the factory.', 'The index should show what users value, and a lasting battery is part of it.'),
      err('The time that the change of battery took on the line', 'Looked at the line only.', 'The complaint comes from use, not from assembly.'),
    ],
    why: 'Buyers count what a product costs them over the years. A saving that is shifted to them comes back as lost sales.',
  },
  {
    stem: 'A maker of heaters sets a price of ₹ 1,500 and expects 10,000 units. At this volume the target cost would be met. A survey now says that only 7,000 will sell. Nothing in the design has changed. Is the target still met?',
    correct: 'Probably not, as fixed cost and profit are now shared by fewer units',
    wrong: [
      err('Yes, as the design and the price are the same as before', 'Overlooked the part of volume.', 'Fixed cost for one unit rises when fewer are sold.', true),
      err('Yes, as the target cost of a unit rises when fewer are sold', 'Turned the effect round.', 'Each unit has to earn more profit, so it may cost less, not more.'),
      err('Probably not, as the variable cost of a unit is now higher', 'Looked for the change in the wrong cost.', 'Variable cost of a unit does not depend on the volume here.'),
    ],
    why: 'The estimate goes up through fixed cost, and the target goes down if the owners want the same profit in all. The gap opens from both sides.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'Sthira Ladders has a gap of ₹ 60 on its new ladder. Idea A saves ₹ 45 by taking away a safety hook that no buyer in the survey mentioned. Idea B saves ₹ 35 by a new joint. Idea C saves ₹ 28 by buying the feet ready-made. Rules for work at heights ask for the hook. What do you advise?',
    correct: 'Take B and C, and leave the hook in place',
    wrong: [
      err('Take A and B, since buyers do not ask for the hook', 'Followed the survey against the rules.', 'What the law or safety asks for is not open to a vote of buyers.', true),
      err('Take A, B and C, since all three save money', 'Took every saving.', 'The hook must stay. B and C close the gap without it.'),
      err('Take A and C, since both need no new joint', 'Avoided work on the design.', 'The hook must stay, and B is a sound idea.'),
    ],
    why: 'B and C save ₹ 63, which is enough. The value index points to savings, but rules and safety come first.',
  },
  {
    stem: 'The new toaster of Agni Homewares misses its target cost by ₹ 25. A supplier offers a heating coil that is ₹ 30 cheaper. It will last three years. Buyers keep a toaster for about eight and name “lasts long” as their second wish. What do you advise?',
    correct: 'Refuse the coil and look at parts that serve no strong wish',
    wrong: [
      err('Take the coil, since the target cost is then met with ₹ 5 to spare', 'Met the number and lost the value.', 'A coil that fails in year three breaks a promise that buyers count on.', true),
      err('Take the coil and raise the price by ₹ 25 to pay for repairs', 'Raised a price that the market has set.', 'Buyers would pay more for a toaster that is worse.'),
      err('Refuse the coil and give up the target, since a gap of ₹ 25 is small', 'Gave up the target.', 'A target that yields to the first trouble is none. Other parts have not been studied yet.'),
    ],
    why: 'A saving is worth something only if buyers still get what they pay for.',
  },
  {
    stem: 'The team can take up one of two plans to bring the cost of a mixer down to its target. Plan 1 needs a mould for ₹ 24 lakh and saves ₹ 60 a unit. Plan 2 needs none and saves ₹ 45 a unit, which is just enough to close the gap. Sales are uncertain: 1,00,000 units in all, or perhaps only 40,000. What do you advise?',
    correct: 'Plan 2, which meets the target at any volume and puts no money at risk',
    wrong: [
      err('Plan 1, which saves ₹ 15 more on each unit that is sold', 'Overlooked the mould.', 'At 1,00,000 units the mould costs ₹ 24 a unit, so Plan 1 saves only ₹ 36 net.', true),
      err('Plan 1, which becomes the better one if only 40,000 units are sold', 'Turned the effect of volume round.', 'With 40,000 units the mould costs ₹ 60 a unit and eats up the whole saving.'),
      err('Plan 2, but only if sales stay below 1,00,000 units in all', 'Looked for a turning point too low.', 'The mould pays only above 24,00,000 ÷ 15 = 1,60,000 units.'),
    ],
    why: 'Net of the mould, Plan 1 saves ₹ 36 at 1,00,000 units and nothing at 40,000. Plan 2 saves ₹ 45 in either case.',
  },
  {
    stem: 'Kiran Eyewear can close its gap of ₹ 80 in either of two ways: by a cheaper hinge that breaks more often, or by selling the frame in five sizes and not in twelve, which costs few sales. Buyers rank “strong” first and “many sizes” last. What do you advise?',
    correct: 'Fewer sizes, since the saving falls on the wish that counts least',
    wrong: [
      err('The cheaper hinge, since buyers cannot see its quality in the shop', 'Counted on buyers not finding out.', 'They will find out at home, and strength is their first wish.', true),
      err('The cheaper hinge, since a hinge is the smallest part of a frame', 'Judged by the size of the part.', 'What counts is what the part does for buyers.'),
      err('Half of each, since savings should be spread evenly over a product', 'Spread the cuts evenly.', 'Even cuts hurt the first wish as much as the last.'),
    ],
    why: 'A saving should come from where the value is low for its cost.',
  },
  {
    stem: 'Umang Toys has met its target cost of ₹ 420 at the launch. The sales head expects rivals to push the price down by 3% a year. What should the firm plan now?',
    correct: 'Yearly kaizen goals of at least the same pace as the fall in price',
    wrong: [
      err('Nothing more, since the target cost was met when the toy was launched', 'Took the target for a one-off task.', 'With each price cut the room for cost shrinks.', true),
      err('A new target cost each year, reached by a new design of the toy', 'Used the tool of the design stage every year.', 'A full redesign each year costs far more than small steady steps.'),
      err('A rise in the price of 3% a year, to make up for the rivals', 'Moved against the market.', 'If rivals cut their prices, a dearer toy will not sell.'),
    ],
    why: 'After the launch, target costing hands over to kaizen costing: small savings in every period keep the margin when the price falls.',
  },
  {
    stem: 'A firm has a gap of ₹ 50 on a new lock. Material makes up 70% of its cost, bought from nineteen suppliers. The production head wants to begin with overtime, which is 2% of the cost. Where should the team begin?',
    correct: 'With the bought parts: their number, their shape and their suppliers',
    wrong: [
      err('With overtime, since the production head can cut it without asking anyone', 'Began with what is easy.', 'Even without any overtime, only 2% of the cost would go.', true),
      err('With the price, since nineteen suppliers show that buyers want choice', 'Drew a false lesson from the suppliers.', 'Buyers do not see how many suppliers the firm has.'),
      err('With all cost lines at once, giving the same percentage to each of them', 'Spread the effort evenly.', 'Seventy rupees in every hundred lie in material.'),
    ],
    why: 'The search begins where the money is and where the design has a say. Fewer parts and suppliers also cut the work of ordering and checking.',
  },
  {
    stem: 'Anvi Labs could launch its test kit in June at a cost ₹ 20 above target, or in December at the target. In the half-year it would sell 30,000 kits with a contribution of ₹ 150 each at the June cost, and these sales would be lost for good. Later sales and cost are the same in both cases. What do you advise?',
    correct: 'Launch in June, and close the last ₹ 20 while the kit is on sale',
    wrong: [
      err('Wait until December, since a product must not start above its target', 'Held to the target at any price.', 'Six months of sales are worth ₹ 45 lakh.', true),
      err('Wait until December, since ₹ 20 a kit adds up to more than the lost sales', 'Compared without working it out.', 'On 30,000 kits ₹ 20 is ₹ 6 lakh, and it is already in the contribution of ₹ 150.'),
      err('Launch in June, and drop the target since the kit earns enough as it is', 'Gave up the target.', 'The ₹ 20 can still be earned on all later kits.'),
    ],
    why: 'The contribution lost by waiting is 30,000 × ₹ 150 = ₹ 45 lakh. A small open gap can be handed to kaizen.',
  },
  {
    stem: 'The team of Lahar Boats reports that a new kayak will cost ₹ 21,000 against a target of ₹ 18,000. All ideas are used up. The firm’s plant is empty for half the year, and ₹ 4,000 of the estimate is a share of rent and salaries that are paid in any case. What is the best advice?',
    correct: 'Check what the kayak adds to cost; while the plant is idle it may still pay',
    wrong: [
      err('Stop the kayak at once, since the target cost has not been met', 'Applied the rule without a look at idle capacity.', 'The kayak adds only ₹ 17,000 to the cost of the firm.', true),
      err('Launch it for good, since the shared rent and salaries never matter', 'Made a rule for ever out of a case for now.', 'In the long run every product must help to carry fixed cost, or the plant shrinks.'),
      err('Raise the target cost to ₹ 21,000, so that the report shows no gap', 'Changed the number and not the facts.', 'The market has not moved.'),
    ],
    why: 'For the time in which capacity is idle, a price above the added cost of ₹ 17,000 helps. In the long run the target cost stays the test.',
  },
  {
    stem: 'A maker of water heaters learns that its value index for the tank is 0.6 and for the thermostat 1.7. Leaks of the tank are the main reason for claims under the guarantee. How should the team read these figures?',
    correct: 'Look for a cheaper way to build a tank that does not leak, not for a weaker tank',
    wrong: [
      err('Use a thinner tank, since the low index proves that it is built too well', 'Took a low index for too much quality.', 'The tank costs much for what it gives, and it leaks. Both point to its design.', true),
      err('Spend less on the thermostat, since a high index shows that it is too dear', 'Read a high index as a sign of waste.', 'A high index means much value for little cost.'),
      err('Leave both as they are, since the two figures balance each other out', 'Averaged two unlike things.', 'Each part is judged on its own.'),
    ],
    why: 'A low index asks for a better way to give the function, for less money. Less function would lower the value as well.',
  },
  {
    stem: 'Sona Bakers plans a breakfast bar for ₹ 20. Shops keep 30%, and the bakery wants 10% of its own price. The estimate is ₹ 13.80. The sales head wants to add a toy worth ₹ 1.50, since “it still fits under ₹ 20”. What do you say?',
    correct: 'No: the target cost is ₹ 12.60, and even without the toy the bar costs too much',
    wrong: [
      err('No: the target cost is ₹ 14.00, and the bar with the toy costs ₹ 15.30', 'Forgot the bakery’s own profit.', '₹ 14 is the price that the shop pays. The bakery wants 10% of it.', true),
      err('Yes: the target cost is ₹ 18.00, and the bar with the toy costs ₹ 15.30', 'Forgot the share of the shop.', 'The shop keeps ₹ 6 of the ₹ 20.'),
      err('Yes: the bar with the toy costs ₹ 15.30, which leaves a profit of ₹ 4.70', 'Compared the cost with the shop price.', 'The bakery gets ₹ 14 and not ₹ 20.'),
    ],
    why: 'The bakery gets 70% of ₹ 20 = ₹ 14. Less 10%, the target cost is ₹ 12.60. There is already a gap of ₹ 1.20.',
  },
  {
    stem: 'A maker of office lamps closes its gap by having the lamp assembled at home by buyers. In a test, a third of them send it back because they cannot put it together. What is the lesson?',
    correct: 'Test savings with buyers before counting them, for returns cost money as well',
    wrong: [
      err('Print a longer manual, for the saving in assembly has been proved', 'Took the saving as safe.', 'It has not been proved: the returns may cost more than it brings.', true),
      err('Give up target costing, for buyers do not accept products made to a cost', 'Threw out the method.', 'The idea was poor, not the method. It failed since buyers were asked too late.'),
      err('Raise the price, for buyers seem to want a lamp with more service', 'Moved the price away from the market.', 'The test says only that they cannot build this lamp.'),
    ],
    why: 'A saving that buyers do not accept widens the gap through returns and lost sales.',
  },
  {
    stem: 'At ₹ 900 a school desk of Vidya Furniture would sell 8,000 units and show a gap of ₹ 30. At ₹ 850 it would sell 14,000 units and show a gap of ₹ 12, but the plant can make only 10,000. What should be done before a price is chosen?',
    correct: 'Work out the gap at ₹ 850 again for 10,000 units, or with the cost of more capacity',
    wrong: [
      err('Choose ₹ 850, since the gap there is smaller by ₹ 18', 'Overlooked the limit of the plant.', 'The gap of ₹ 12 rests on 14,000 units that cannot be made.', true),
      err('Choose ₹ 900, since a higher price is always the safer one', 'Made a rule of thumb.', 'A higher price with few units may be worse. It has to be worked out.'),
      err('Choose ₹ 875, since it lies half-way between the two prices', 'Split the difference.', 'Nothing is known about sales or cost at that price.'),
    ],
    why: 'Fixed cost and profit for each unit depend on the units that can really be made and sold.',
  },
];

export const wordTemplates: Template[] = [
  trueIdea, trueIndex, gapStatements, teamTf, match, stage, tool,
  sceneTemplate({ id: 'K16.where-the-manager-went-wrong', conceptId: 'c1', difficulty: 'medium', scenes: MISTAKES, hints: ['Price first, then profit, then cost. Which step was missed or turned round?', 'Did the firm really spend less, and do buyers still get what they value?'] }),
  sceneTemplate({ id: 'K16.advice-on-closing-the-gap', conceptId: 'c5', difficulty: 'complex', scenes: ADVICE, hints: ['Work out what the case gives in figures, then ask what buyers and rules demand.'] }),
].map((t) => twoMarks(t as Template));
