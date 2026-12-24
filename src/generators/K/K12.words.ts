/** K12 word templates: floor and ceiling, prices from cost and capital, price and volume, the best price, bids, and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Scene } from '../C/costing.shared';
import { twoMarks } from './K14.shared';

const VOLUME = [
  fact('A cut of 5% in the price lowers contribution per unit by more than 5%.', 'A cut of 5% in the price lowers contribution per unit by just 5%.', 'Variable cost stays the same, so the whole cut comes out of the smaller sum that is left.'),
  fact('The smaller the contribution per unit, the more units are needed to make good a price cut.', 'The smaller the contribution per unit, the fewer units are needed to make good a price cut.', 'The same rupees off the price then take away a larger part of each unit’s contribution.'),
  fact('Costlier packing raises the volume needed for a given profit, unless the price goes up.', 'Costlier packing leaves the volume needed for a given profit as it was, if fixed cost is the same.', 'Packing is a cost of every unit, so each unit contributes less.'),
  fact('A sales campaign has to be paid back by the further units it brings.', 'A sales campaign has to be paid back by all units, so its cost is best spread over them.', 'The old units would have been sold without it. Only the further ones are its result.'),
  fact('The volume that a proposal needs says nothing about the volume it will bring.', 'The volume that a proposal needs shows the volume it will bring.', 'One comes from cost and profit. The other depends on buyers and rivals.'),
  fact('If a price rise loses fewer units than its break-even fall, profit goes up.', 'If a price rise loses any units at all, profit goes down.', 'The units that stay earn more each, and that can outweigh the ones that leave.'),
  fact('Two proposals that need the same volume can carry different risks.', 'Two proposals that need the same volume carry the same risk.', 'A campaign can be stopped after a year. A price once cut is hard to raise again.'),
  fact('A lower price may bring no further units if rivals follow at once.', 'A lower price is sure to bring further units, even if rivals follow at once.', 'Buyers compare prices. When all prices fall together, nobody gains at the cost of the others.'),
  fact('When capacity is full, a price cut that raises demand does not raise profit.', 'When capacity is full, a price cut that raises demand raises profit as well.', 'The further units cannot be made, and all others earn less.'),
  fact('A price rise saves the variable cost of the units that are no longer sold.', 'A price rise loses the whole selling price of the units that are no longer sold.', 'Units that are not sold are not made either, so only their contribution is lost.'),
  fact('An old customer who pays the new low price is a cost of the price cut.', 'An old customer who pays the new low price is a gain of the price cut.', 'This buyer would have paid the old price, so the difference is given away.'),
  fact('A price test in one region shows demand only if other things are alike there.', 'A price test in one region shows demand for the whole country in every case.', 'Income, rivals and advertising may differ from one region to another.'),
];

const CAPITAL = [
  fact('Working capital tied up in stock has to earn a return as plant does.', 'Working capital tied up in stock needs no return, as it comes back in cash.', 'It comes back only when sales are made, and by then new stock has taken its place.'),
  fact('A price set for a return holds that return only at the volume it was worked out for.', 'A price set for a return holds that return at any volume that can be sold.', 'Fixed cost and capital are spread over the planned units. Fewer units leave a gap.'),
  fact('When labour hours are short, products should be priced to contribute alike in an hour.', 'When labour hours are short, products should be priced to contribute alike on a unit.', 'A product that takes more hours must bring more, or the hours are better used elsewhere.'),
  fact('Cost-plus pricing can lead to a rise in price just when demand falls.', 'Cost-plus pricing leads to a cut in price just when demand falls.', 'Fewer units carry more fixed cost each. The formula then asks for more while buyers want less.'),
  fact('The same percentage on cost gives different returns on capital to two products.', 'The same percentage on cost gives the same return on capital to two products.', 'One may need far more plant or stock than the other for each rupee of cost.'),
  fact('A cost-plus price shares the risk of rising cost with the buyer if the contract says so.', 'A cost-plus price leaves the risk of rising cost with the seller, whatever the contract says.', 'If the buyer pays the actual cost and a fee, a rise in cost is the buyer’s to bear.'),
  fact('Full cost depends on how overhead is shared, so a cost-plus price does too.', 'Full cost is the same however overhead is shared, so a cost-plus price is as well.', 'A job with many machine hours looks dear on one basis and cheap on another.'),
  fact('Adding 25% to cost leaves a profit of 20% on the price.', 'Adding 25% to cost leaves a profit of 25% on the price.', 'A cost of ₹ 100 gives a price of ₹ 125, and ₹ 25 is one fifth of it.'),
  fact('A price that covers variable cost and some fixed cost may be right for a time.', 'A price that does not cover full cost is wrong even for a short time.', 'While capacity stands idle, whatever is left above variable cost is a help.'),
  fact('In the long run, prices as a whole must cover all cost and the cost of capital.', 'In the long run, prices as a whole need to cover variable cost only.', 'Plant wears out, and nobody replaces it for a business that does not pay for it.'),
  fact('Cost-plus is widely used where one-off work has no market price.', 'Cost-plus is unknown where one-off work has no market price.', 'With nothing to compare, cost is the natural starting point of the talks.'),
  fact('A cost-plus formula gives the seller little reason to look for savings.', 'A cost-plus formula gives the seller a strong reason to look for savings.', 'A lower cost would lower the price and the profit with it.'),
];

const BEST = [
  fact('The best price lies halfway between marginal cost and the price at which nobody buys, if demand is a straight line.', 'The best price lies halfway between full cost and the price at which nobody buys, if demand is a straight line.', 'Fixed cost does not change with the units, so only marginal cost moves the best price.'),
  fact('If marginal cost rises by ₹ 10 and demand is a straight line, the best price rises by ₹ 5.', 'If marginal cost rises by ₹ 10 and demand is a straight line, the best price rises by ₹ 10.', 'Passing on the whole rise would lose units that still bring in more than they cost.'),
  fact('A rise in the rent of the factory does not change the best price.', 'A rise in the rent of the factory raises the best price by the rent per unit.', 'The rent is the same at every output, so the best output stays the same.'),
  fact('The price with the highest sales value is below the price with the highest profit, if units cost something to make.', 'The price with the highest sales value is also the price with the highest profit.', 'The last units add to sales value, but less than they cost.'),
  fact('At the best output, one more unit would bring in just what it costs.', 'At the best output, one more unit would bring in just its selling price less its cost.', 'To sell one more, the price of all units must come down, so it brings in less than its price.'),
  fact('If capacity is below the best output, the firm should charge the price at which demand just fills it.', 'If capacity is below the best output, the firm should still charge the price of the best output.', 'At that lower price more buyers would come than can be served.'),
  fact('A machine that makes more output possible is worth hiring only if it raises total contribution by more than the hire.', 'A machine that makes more output possible is worth hiring whenever the further units sell for more than the hire.', 'The further units also cost money to make, and they bring the price of all others down.'),
  fact('With a stepped fixed cost, the best price has to be compared below and above the step.', 'With a stepped fixed cost, the best price is where marginal revenue equals marginal cost in every case.', 'The step may cost more than the further units bring in.'),
  fact('A demand line drawn from two years is a weak guide far away from those two prices.', 'A demand line drawn from two years is a sure guide at any price.', 'Nobody has yet seen how buyers act there. The line only assumes that they go on as before.'),
  fact('Income, fashion and rivals can move the whole demand line.', 'Only a change in the price can move the whole demand line.', 'A change in the price moves the firm along its line. Other changes shift the line itself.'),
  fact('Two very different prices near the best one may earn almost the same profit.', 'Any price other than the best one earns far less profit.', 'Profit changes slowly near the top. So a small error in the demand line does little harm.'),
  fact('If buyers hardly react to the price, it pays to raise it.', 'If buyers hardly react to the price, it pays to lower it.', 'Few units are lost by a rise, and all the others earn more.'),
];

const BIDS = [
  fact('Wages of a team that is paid with or without the contract stay out of the lowest bid.', 'Wages of a team that is paid with or without the contract belong in the lowest bid.', 'The contract does not cause them.'),
  fact('Work that must be given up for a contract is a part of its cost.', 'Work that must be given up for a contract has no place in its cost.', 'The contribution of that work is lost only because the contract is taken.'),
  fact('Money already spent on preparing a bid does not change the lowest bid.', 'Money already spent on preparing a bid has to be added to the lowest bid.', 'It is gone whether the bid wins or not.'),
  fact('The bid that wins most often need not give the highest expected contribution.', 'The bid that wins most often gives the highest expected contribution.', 'It may earn so little that a dearer bid does better on average.'),
  fact('Keeping skilled workers together may be a reason to bid close to the lowest price.', 'Keeping skilled workers together is a reason to bid below the lowest price as a rule.', 'They would be hard to find again. But each job below its own cost makes the firm poorer.'),
  fact('Material in stock that will be bought again for other jobs is taken at its present buying price.', 'Material in stock that will be bought again for other jobs is taken at the price once paid for it.', 'Using it means buying more at today’s price.'),
  fact('A penalty for late work is a cost that a bid should allow for.', 'A penalty for late work is no concern of the bid, as it is not certain.', 'If delay is likely, some part of the penalty is a likely cost.'),
  fact('A low bid may set the price that this buyer expects next time.', 'A low bid has no effect beyond the one contract.', 'The buyer remembers the price, and other buyers may hear of it.'),
  fact('In a long contract, a clause on rising material prices can lower the bid safely.', 'In a long contract, a clause on rising material prices makes a higher bid necessary.', 'The buyer bears the rise, so the seller need not add a sum for the risk.'),
  fact('The lowest bid shows where the firm is no worse off, not what it should ask.', 'The lowest bid shows what the firm should ask from every buyer.', 'If rivals are weak or the buyer is in a hurry, much more may be had.'),
  fact('Expected contribution guides a firm that bids for many contracts of one kind.', 'Expected contribution shows what a firm will earn from the next contract.', 'It is an average. One contract is either won or lost.'),
  fact('Overtime that a contract brings to other jobs is a cost of the contract.', 'Overtime that a contract brings to other jobs is a cost of those jobs.', 'Without the contract the other jobs would be done in normal hours.'),
];

type Side = 'ceilUp' | 'ceilDown' | 'floorUp' | 'floorDown';
const sides = classifyTemplate<Side>({
  id: 'K12.floor-or-ceiling',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    ceilUp: { label: 'It raises the most buyers will pay', means: 'This fits news that makes the product worth more to buyers, or other choices dearer.' },
    ceilDown: { label: 'It lowers the most buyers will pay', means: 'This fits news that gives buyers a better or cheaper choice.' },
    floorUp: { label: 'It raises the least the firm can take', means: 'This fits news that makes a unit cost the firm more, or gives its capacity a better use.' },
    floorDown: { label: 'It lowers the least the firm can take', means: 'This fits news that makes a unit cost the firm less, or leaves its capacity idle.' },
  },
  ask: 'What does this do to the range in which the price can lie?',
  hints: ['Is the news about buyers and rivals, or about the firm’s own cost and capacity?'],
  items: [
    item('A test report shows that the firm’s cooler uses half the power of any other cooler.', 'ceilUp', 'floorDown', 'Buyers save on power bills, so the cooler is worth more to them.'),
    item('The only rival closes its factory for the season.', 'ceilUp', 'floorUp', 'Buyers have no other choice nearby.'),
    item('A new law gives buyers of this product a part of its price back from the state.', 'ceilUp', 'floorDown', 'Each buyer gets money back, so each can pay more to the firm.'),
    item('A rival brings out a like product at a lower price.', 'ceilDown', 'floorDown', 'Buyers can now get the same for less.'),
    item('Buyers find a cheap way to repair their old machines, so few need new ones.', 'ceilDown', 'floorUp', 'The other choice, to repair, has become cheaper.'),
    item('Newspapers write that the product breaks after a year of use.', 'ceilDown', 'floorUp', 'Buyers expect less from it, so they will pay less.'),
    item('The price of the plastic in each unit goes up by ₹ 12.', 'floorUp', 'ceilUp', 'Each unit now costs the firm ₹ 12 more.'),
    item('A large order fills the plant. Any further order would push out usual sales.', 'floorUp', 'ceilUp', 'A further order must now make good the contribution of the sales it pushes out.'),
    item('Overtime becomes necessary for each further unit.', 'floorUp', 'ceilDown', 'The extra wages are a cost of the further units.'),
    item('A big customer leaves, and a third of the plant stands idle.', 'floorDown', 'ceilDown', 'A new order no longer pushes out other sales.'),
    item('A new cutting method halves the waste of cloth.', 'floorDown', 'ceilUp', 'Each unit now needs less cloth, so it costs less.'),
    item('The firm finds that the cloth for an order lies in its store and has no other use.', 'floorDown', 'floorUp', 'Using the cloth gives up only what it would fetch as waste.'),
  ],
});

const missing = matchTemplate({
  id: 'K12.match-proposal-and-missing-figure',
  conceptId: 'c7',
  difficulty: 'medium',
  intro: 'Each proposal below lacks one figure without which it cannot be judged. Match the proposal with the figure that is missing.',
  heads: ['Proposal', 'Figure to ask for'],
  pairs: [
    ['“Cut the price by 8%. We only need to sell 20% more.”', 'How many more units buyers will take at that price'],
    ['“Sell twice as many. The demand is there.”', 'The capacity of the plant'],
    ['“Take the order at ₹ 90. It is above variable cost.”', 'Whether the order pushes out usual sales'],
    ['“Raise the price. The product is worth more.”', 'What rivals ask for a like product'],
    ['“Price for a return of 18%. The plant cost ₹ 40 lakh.”', 'The working capital that sales need'],
    ['“Our machine saves the buyer ₹ 20,000 a year.”', 'The number of years it will last'],
    ['“This bid earns the most if we win.”', 'The chance of winning at each price'],
    ['“Both models earn ₹ 60 a unit, so sell either.”', 'The scarce hours that each model takes'],
  ],
  hints: ['Ask what could turn each proposal from good to bad.'],
});

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'A maker of desks sets its price at full cost plus 20%. Sales fall by a quarter in a slump. The formula now gives a higher price, since each desk carries more fixed cost. What should the firm do?',
    correct: 'Set the formula aside, and look for the price that brings in the most contribution',
    wrong: [
      w('Follow the formula, since every desk has to cover its share of fixed cost', 'Let the formula decide.', 'A higher price in a slump loses more buyers, and the share grows again.', true),
      w('Keep full cost, but add only 10%, so that the price stays where it was', 'Changed a number to save the formula.', 'The old price may be wrong too. Neither figure looks at what buyers will do.'),
      w('Stop making desks until full cost has come down to its old level', 'Waited for a cost that falls only with sales.', 'Fixed cost per desk cannot fall while no desks are sold.'),
    ],
    why: 'Fixed cost is the same at any price. In a slump the firm should ask at which price buyers leave it the most above variable cost.',
  },
  {
    stem: 'Three managers propose better packing, more advertising, and a price cut. Each proposal needs 30% more sales to reach the target. The plant has room for 25% more. What should the accountant report first?',
    correct: 'None of them can reach the target with the present plant',
    wrong: [
      w('All three are equal, so the choice does not matter much', 'Compared only the volumes needed.', 'The volume cannot be made at all, so equality is no help.', true),
      w('The price cut is best, as it brings buyers most quickly', 'Guessed at demand.', 'However many buyers come, only 25% more can be served.'),
      w('The advertising is best, as it leaves the price alone', 'Judged by a side effect.', 'It may be the safest of the three, but it too needs more than the plant can make.'),
    ],
    why: 'Capacity is the first test. After that comes the cost of more capacity, and then the question which proposal buyers will answer best.',
  },
  {
    stem: 'A firm raised its price by 10% last year and sold as many units as before. Its sales head concludes: “Buyers do not care about our price.” In the same year the only rival had a strike of five months. What follows?',
    correct: 'The year shows little, as buyers had nowhere else to go',
    wrong: [
      w('The price should be raised by 10% again this year', 'Trusted one odd year.', 'With the rival back, buyers can compare again.', true),
      w('The price should go back to the old level at once', 'Reacted without facts.', 'Nothing shows that the new price is too high either.'),
      w('The price has no effect on sales in this trade', 'Made a rule of one case.', 'The strike hid what the price would have done.'),
    ],
    why: 'Two things changed at once. The effect of the price can be seen only when the rest stays the same, or when it is allowed for.',
  },
  {
    stem: 'A printing firm has two idle months and a team it wants to keep. It can win a job at a price ₹ 30,000 above the costs that the job brings, but far below full cost. A usual customer may hear of the price. What is the best advice?',
    correct: 'Take the job, and describe it so that it cannot be compared with usual work',
    wrong: [
      w('Refuse it, as a price below full cost always brings a loss', 'Counted cost that does not change.', 'The firm would be ₹ 30,000 better off with the job.', true),
      w('Take it, and offer the same price to all customers to be fair', 'Turned a single price into a rule.', 'Usual work has to cover the fixed cost of the year.'),
      w('Take it only if the team agrees to work without wages', 'Looked for a gain in the wrong place.', 'The team is paid in any case, and the job already adds ₹ 30,000.'),
    ],
    why: 'In idle months the job helps. The danger lies in the usual prices, so the terms should differ in a way that others can see.',
  },
  {
    stem: 'A firm’s study says that the best price is ₹ 512. Shops say that buyers jump at any price below ₹ 500 and that ₹ 499 sells far better than the line suggests. What should the firm do?',
    correct: 'Test ₹ 499 in a few shops, as the line may miss such a jump',
    wrong: [
      w('Charge ₹ 512, as the study has found the best price', 'Took a model for the market.', 'A straight line cannot show a jump at one price.', true),
      w('Charge ₹ 525, to leave room for a discount to ₹ 512', 'Added a guess to a guess.', 'Nothing in the case speaks for a higher price.'),
      w('Charge full cost, as buyers cannot be understood', 'Gave up on demand.', 'The shops do know something about buyers, and it can be tested cheaply.'),
    ],
    why: 'Near the best price, profit changes slowly, so ₹ 13 less costs little even if the shops are wrong. If they are right, the gain is large.',
  },
  {
    stem: 'Two products use the same scarce furnace. Tiles earn ₹ 40 a unit and take 1 hour. Pots earn ₹ 90 and take 3 hours. The sales head wants a lower price for pots, to “push the better product”. What is wrong?',
    correct: 'Pots already earn less in a furnace hour than tiles do',
    wrong: [
      w('Nothing, as ₹ 90 a unit is more than twice ₹ 40', 'Ranked by the unit.', 'In three hours the furnace could make tiles that earn ₹ 120.', true),
      w('Tiles are the ones that should be made cheaper', 'Turned the proposal round.', 'Tiles are the better use of the furnace. Nothing calls for a cut.'),
      w('Both should be priced to earn ₹ 65 a unit', 'Made the units alike.', 'Pots would still take three times the hours.'),
    ],
    why: 'Pots earn ₹ 30 an hour and tiles ₹ 40. To be as good, pots would have to earn ₹ 120, so their price should go up and not down.',
  },
  {
    stem: 'A bus body maker has quoted for a town’s buses. A councillor hints that the lowest of the other bids is known and offers to tell it. The firm’s relevant cost is ₹ 9,00,000 a bus. What should the firm do?',
    correct: 'Refuse to hear it, and bid on its own cost and judgement',
    wrong: [
      w('Listen, but change the bid only if it would lose', 'Took part and called it caution.', 'Using the figure in any way makes the bidding unfair and may break the law.', true),
      w('Ask the other firms to share their bids as well', 'Made it worse.', 'Firms that share bids are fixing prices.'),
      w('Raise the bid at once, since it seems to be too low', 'Drew a conclusion from a hint.', 'The hint says nothing certain, and it should not be used at all.'),
    ],
    why: 'A professional accountant keeps to fair bidding. A contract won in this way can be cancelled, and the firm may be barred.',
  },
  {
    stem: 'A firm makes a new water heater that saves ₹ 1,500 of power a year for six years. It costs ₹ 4,000 to make. Its price is set at ₹ 5,000: cost plus 25%. The usual heater sells at ₹ 5,000. What has the firm overlooked?',
    correct: 'The heater may be worth up to ₹ 14,000 to a buyer',
    wrong: [
      w('Nothing, as the price matches the usual heater', 'Priced for the rival’s product.', 'The usual heater costs the buyer ₹ 1,500 a year more to run.', true),
      w('The heater should be cheaper, as it is new', 'Took newness as a fault.', 'A low first price can win buyers, but the case for it has to start from what it is worth.'),
      w('The percentage on cost should have been 20%', 'Changed the formula.', 'Any percentage on cost misses the saving of the buyer.'),
    ],
    why: 'The buyer saves ₹ 9,000 over six years on top of the ₹ 5,000 for a usual heater. Few buyers will pay all of it, yet there is much room above ₹ 5,000.',
  },
  {
    stem: 'A clinic’s accountant works out the price of a scan from last year’s 2,000 scans. The board approves the price. A new hospital opens next door in the same month. What should be done?',
    correct: 'Work out the result again for fewer scans before the price is used',
    wrong: [
      w('Use the price, as it covers all cost by the calculation', 'Trusted an old volume.', 'With fewer scans the fixed cost of the machine is not covered.', true),
      w('Raise the price, so that fewer scans bring in as much', 'Forgot the hospital next door.', 'Patients now have another choice, so a rise may drive more of them away.'),
      w('Close the scan room, as the hospital will take all patients', 'Feared the worst without figures.', 'Nobody knows yet how many will leave.'),
    ],
    why: 'A price from full cost is only as good as the volume behind it. The clinic should see what happens at 1,500 or 1,200 scans.',
  },
  {
    stem: 'A cable firm bids for a three-year contract at a fixed price. Copper is 60% of its cost and its price moves up and down by a fifth in a year. The bid adds 8% for profit. What is the main weakness of the bid?',
    correct: 'A usual move in the price of copper could wipe out the profit',
    wrong: [
      w('A profit of 8% is too much for a public contract', 'Judged the percentage by itself.', 'The trouble is not its size but the risk it has to bear.', true),
      w('Copper should be left out, as the price is not certain', 'Left out the largest cost.', 'The bid must cover it. What is uncertain is how much.'),
      w('Fixed cost should be added a second time for safety', 'Added a sum at random.', 'It has nothing to do with copper.'),
    ],
    why: 'A rise of a fifth in 60% of the cost adds 12% to cost, more than the profit. A clause that moves the price with copper would solve this.',
  },
  {
    stem: 'A sweet shop finds that a price of ₹ 380 a kg gives the highest profit on paper, and ₹ 360 gives 1% less. At ₹ 360 it would sell a tenth more boxes. Which point speaks for ₹ 360?',
    correct: 'More people get to know the shop at almost no cost',
    wrong: [
      w('A higher number of boxes always means more profit', 'Confused volume with profit.', 'On paper the profit is a little lower at ₹ 360.', true),
      w('The figures must be wrong, as the two are so close', 'Distrusted a usual result.', 'Near the best price, profit changes very little.'),
      w('The variable cost of a box falls as the price falls', 'Linked two things that are not linked.', 'What a box costs to make does not depend on its price.'),
    ],
    why: 'A loss of 1% this year is cheap if a tenth more buyers come back next year. The best price on paper looks at one period only.',
  },
  {
    stem: 'A toy firm wants to use one price for all shops. Its study rests on 40 shops in rich parts of one city. The study says that ₹ 899 is best. The firm sells mostly in small towns. What should the accountant say?',
    correct: 'The study tells little about the buyers this firm has',
    wrong: [
      w('Forty shops are enough, so ₹ 899 should be used', 'Counted shops and not buyers.', 'Many answers from the wrong buyers do not make a right one.', true),
      w('The study should be thrown away, and cost used alone', 'Went from one extreme to the other.', 'A small test in some towns would give what is missing.'),
      w('The price in small towns should be higher than ₹ 899', 'Guessed the direction.', 'Nothing in the case shows it, and incomes there are likely to be lower.'),
    ],
    why: 'A demand line holds for the people it was drawn from. Before one price is set, the firm should test it where it sells.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    sides,
    factTemplate({ id: 'K12.true-price-and-volume', conceptId: 'c3', difficulty: 'easy', about: 'price and volume', facts: VOLUME, hints: ['Follow the contribution of old and new units.'] }),
    factTemplate({ id: 'K12.true-cost-and-capital', conceptId: 'c2', difficulty: 'medium', about: 'prices built on cost and capital', facts: CAPITAL, hints: ['What is the percentage taken on, and at what volume?'] }),
    missing,
    sceneTemplate({ id: 'K12.advice-on-a-price', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['What does the figure rest on, and what has been left out?'] }),
    statementsTemplate({ id: 'K12.three-statements-best-price', conceptId: 'c4', difficulty: 'complex', about: 'the best price', facts: BEST, hints: ['Compare what one more unit brings in with what it costs.'] }),
    statementsTemplate({ id: 'K12.three-statements-bids', conceptId: 'c6', difficulty: 'complex', about: 'bids for a contract', facts: BIDS, hints: ['Ask what changes if the contract is won.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'K12.tf-limits-and-steps', conceptId: 'c5', difficulty: 'medium', facts: BEST, hints: ['Which costs change with the output, and which do not?'] }),
];
