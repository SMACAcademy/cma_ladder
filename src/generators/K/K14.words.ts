/** K14 word templates: what a transfer price is for, the flaw in a manager's argument, the general rule, two-part charges and dual prices, and advice on a policy. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Scene } from '../C/costing.shared';
import { twoMarks } from './K14.shared';

const AIMS = [
  fact('A transfer price lets each division be judged on a profit of its own.', 'A transfer price lets a group do without a profit figure for each division.', 'Without a price on inside supplies, neither the seller’s income nor the buyer’s cost would be known.'),
  fact('Two prices that lead to the same output give the group the same profit before tax.', 'Of two prices that lead to the same output, the higher gives the group more profit before tax.', 'The price is income to one division and cost to the other, so it cancels in the total.'),
  fact('An inside price can serve as a check on what outside suppliers charge.', 'An inside price makes it needless to look at what outside suppliers charge.', 'Each price is a test of the other, and a wide gap calls for a reason.'),
  fact('Divisional results help top management to see where to expand and where to close.', 'Divisional results show top management nothing beyond the total of the group.', 'A good total may hide a weak division, and only separate results bring it out.'),
  fact('A transfer price set too high makes the selling division look better than it is.', 'A transfer price set too high makes the buying division look better than it is.', 'The seller’s income is overstated and the buyer’s cost is overstated with it.'),
  fact('Management by exception is easier when each division reports its own result.', 'Management by exception is easier when all divisions report one joint result.', 'Top management can then give its time to the divisions that are off their plan.'),
  fact('A service such as steam or testing can be charged at a transfer price.', 'Only goods have a transfer price, and services such as testing have none.', 'Whatever one division supplies to another can be priced, be it goods or a service.'),
  fact('A sound price keeps managers free to decide and still leads them to what suits the group.', 'A sound price takes the decision away from managers, so that the group is sure of the result.', 'The price does the guiding, so orders from above are seldom needed.'),
  fact('Where two countries tax profit at different rates, a transfer price can change the tax of the group.', 'Where two countries tax profit at different rates, a transfer price leaves the tax of the group as it was.', 'The price moves profit from one rate to the other. Tax rules then limit which prices are allowed.'),
  fact('A transfer price that changes how much a manager buys can change the profit of the group.', 'A transfer price can change the profit of a division, but never the profit of the group.', 'The price cancels in the total, but a wrong quantity does not.'),
  fact('Bonuses paid on divisional profit give managers a reason to argue about transfer prices.', 'Bonuses paid on divisional profit give managers a reason to leave transfer prices alone.', 'Each rupee on the price moves a rupee of profit, and with it a part of the bonus.'),
  fact('No single price guides decisions and measures divisions well in every case.', 'The market price guides decisions and measures divisions well in every case.', 'With idle capacity the best guide is marginal cost, and that leaves the seller with no profit to show.'),
  fact('A division that sells only inside the group can still be run as a profit centre.', 'A division that sells only inside the group has to be run as a cost centre.', 'A transfer price gives it an income to set against its cost.'),
];

const METHODS = [
  fact('A yearly price tied to the market on one day can mislead when the market moves during the year.', 'A yearly price tied to the market on one day stays a fair guide until the year is over.', 'Once the market moves, the inside price no longer shows what the goods would fetch or cost outside.'),
  fact('A price at marginal cost passes none of the seller’s fixed cost to the buyer.', 'A price at marginal cost passes a fair share of the seller’s fixed cost to the buyer.', 'Marginal cost holds only what one more unit adds, so the seller keeps all its fixed cost.'),
  fact('With actual cost, the buyer learns the final price only after the period has ended.', 'With actual cost, the buyer knows the final price before the period has begun.', 'Actual cost is known only when the books of the period are closed.'),
  fact('A price that includes a return on capital depends on the volume it is spread over.', 'A price that includes a return on capital is the same whatever volume is planned.', 'The return is a yearly sum. Fewer units mean more of it on each unit.'),
  fact('Sharing profit in the ratio of actual cost gives more to a division that spends more.', 'Sharing profit in the ratio of actual cost gives more to a division that saves more.', 'A higher cost raises the ratio, so waste earns a larger share. Standard cost is the safer base.'),
  fact('The opportunity cost method gives a range, from the least the seller takes to the most the buyer pays.', 'The opportunity cost method gives one exact price, which both the seller and the buyer have to take.', 'The managers still have to settle where in the range the price will lie.'),
  fact('A market price should be adjusted for credit, freight and quality before it is used inside.', 'A market price should be used inside just as it is quoted, whatever the terms outside are.', 'Two prices can be compared only when they buy the same thing on the same terms.'),
  fact('Negotiation works better when both managers are free to deal outside as well.', 'Negotiation works better when both managers are bound to deal inside only.', 'The choice to walk away keeps each side from asking for too much.'),
  fact('Standard cost leaves the cost of waste with the division that caused it.', 'Standard cost passes the cost of waste on to the division that buys.', 'The buyer pays a figure fixed beforehand, so any excess stays with the seller.'),
  fact('Dual prices leave a difference that the head office takes out of the total.', 'Dual prices leave a difference that the buying division pays at the year end.', 'The seller is credited with more than the buyer is charged, and nobody has paid the gap.'),
  fact('The fee in a two-part charge should rest on budgeted fixed cost.', 'The fee in a two-part charge should rest on actual fixed cost.', 'With a budgeted fee, the seller cannot pass its overspending on to the users.'),
  fact('A price quoted for one small surplus lot is a weak base for a year of transfers.', 'A price quoted for one small surplus lot is a sound base for a year of transfers.', 'Such a price is not on offer for the whole quantity or for long.'),
];

const RULE = [
  fact('The least transfer price is marginal cost plus the contribution given up because of the transfer.', 'The least transfer price is full cost plus the contribution given up because of the transfer.', 'Present fixed cost goes on with or without the transfer, so it stays out of the least price.'),
  fact('When idle capacity covers the whole transfer and has no other use, nothing is given up.', 'When idle capacity covers the whole transfer, the profit on an outside sale is still given up.', 'Capacity that stands idle earns nothing, so no sale is lost by using it.'),
  fact('If idle plant could be rented out, the rent forgone is a part of the least transfer price.', 'If idle plant could be rented out, the rent forgone has no place in the least transfer price.', 'Rent forgone is given up because of the transfer, just as lost sales would be.'),
  fact('When fewer units are left for outsiders, a higher outside price may win back a part of the loss.', 'When fewer units are left for outsiders, the full margin is always lost on each unit moved inside.', 'A seller that can set its price will choose again for the units left.'),
  fact('A buying division can pay the outside cost or what its product can bear, whichever is lower.', 'A buying division can pay the outside cost or what its product can bear, whichever is higher.', 'Above the first it would buy outside, and above the second it would not make the product at all.'),
  fact('When the least transfer price is above the most, the units should not be transferred.', 'When the least transfer price is above the most, the head office should order a price between them.', 'The company then earns more from the units elsewhere, and no price can turn that into a gain.'),
  fact('A fixed cost that arises only because of the transfer belongs in the least price.', 'A fixed cost has no place in the least price, even if the transfer causes it.', 'The test is whether the cost changes because of the transfer, not what the cost is called.'),
  fact('For a seller that is full, selling cost saved on a transfer lowers the least price.', 'For a seller that is full, selling cost saved on a transfer raises the least price.', 'An outside sale leaves only its price less the selling cost, so a transfer has less to make good.'),
  fact('The least price per unit can differ between a small order and a large one.', 'The least price per unit is the same for a small order and a large one.', 'A small order may fit into idle capacity, while a large one also pushes out sales.'),
  fact('A transfer at the least price gives the whole gain to the buying division.', 'A transfer at the least price gives the whole gain to the selling division.', 'At that price the seller is only as well off as before, so all that is gained is with the buyer.'),
  fact('The general rule works badly if the seller overstates the sales it would lose.', 'The general rule works well even if the seller overstates the sales it would lose.', 'An overstated loss raises the least price and may stop a transfer that would pay the company.'),
  fact('The least transfer price can change although the cost of making is the same.', 'The least transfer price stays the same as long as the cost of making does.', 'It also depends on what the capacity could earn elsewhere, and that changes with orders and prices.'),
];

const TWO_PRICES = [
  fact('Under a two-part charge at marginal cost, one more unit from idle capacity costs the buyer what it costs the company.', 'Under a two-part charge at marginal cost, one more unit from idle capacity costs the buyer a share of the fee as well.', 'The fee is fixed for the year, so it does not grow with the units taken.'),
  fact('A fixed fee does not change which output suits the buyer best, as long as it goes on buying.', 'A fixed fee leads the buyer to choose a smaller output, since the fee must be earned back first.', 'The fee is the same at every output, so it cancels when two outputs are compared.'),
  fact('A yearly fee above the buyer’s whole gain would drive the buyer away.', 'A yearly fee can be set as high as the seller likes without any effect.', 'The buyer compares the total charge with its other choices, and leaves if they are better.'),
  fact('A fee shared on capacity booked gives each user a reason to book only what it needs.', 'A fee shared on units used gives each user a reason to book only the capacity it needs.', 'Only a user who pays for its booking gains by booking less.'),
  fact('If fixed cost is shared on units used, one user’s bill depends on what another uses.', 'If fixed cost is shared on units used, each user’s bill depends on its own use alone.', 'When one user takes less, the same fixed cost falls on the units of the others.'),
  fact('With dual prices, the divisions’ profits add up to more than the company’s when the credit is above the charge.', 'With dual prices, the divisions’ profits add up to the company’s even when the credit is above the charge.', 'The gap between the two prices is income to the seller that no one has paid.'),
  fact('Dual prices can weaken cost control, as both divisions show good results easily.', 'Dual prices tighten cost control, as both divisions show poor results at first.', 'A manager whose profit looks good without effort has less reason to look for savings.'),
  fact('Dual prices give the buyer a low cost to decide on and the seller a reason to supply.', 'Dual prices give the buyer and the seller one price, so that neither can complain.', 'Each side is given the figure that leads it the right way, and so there are two of them.'),
  fact('With dual prices, the difference arises on all units sent, even those the buyer still holds.', 'With dual prices, the difference arises only on units that the buyer has used and sold.', 'The seller is credited when the goods are sent, whatever happens to them later.'),
  fact('A two-part charge can pay the seller a return on the capital it keeps for the buyer.', 'A two-part charge can pay the seller its marginal cost, but nothing for its capital.', 'The yearly fee can hold fixed cost and a return on capital.'),
  fact('Under a two-part charge, the divisions’ profits add up to the profit of the company.', 'Under a two-part charge, the head office has to take a difference out of the total.', 'Both the unit price and the fee are paid by one division and received by the other in full.'),
  fact('A two-part charge suits a seller that keeps capacity ready for users inside the group.', 'A two-part charge suits a seller that can sell its whole output to outsiders.', 'The fee pays for the readiness. A seller with a full order book needs the outside price instead.'),
];

type Flaw = 'fixed' | 'lost' | 'saved' | 'whole';
const flaw = classifyTemplate<Flaw>({
  id: 'K14.flaw-in-the-argument',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    fixed: { label: 'It counts a cost that will not change', means: 'This fits an argument that charges a transfer with fixed cost that goes on in any case.' },
    lost: { label: 'It leaves out a contribution that is given up', means: 'This fits an argument that treats busy capacity as if it had no other use.' },
    saved: { label: 'It leaves out a cost that a transfer saves', means: 'This fits an argument that compares prices without looking at selling or buying costs.' },
    whole: { label: 'It takes one division’s gain for the company’s gain', means: 'This fits an argument that looks at one set of books only.' },
  },
  ask: 'What is wrong with the argument?',
  hints: ['Ask what the company would pay or earn differently because of the transfer.'],
  items: [
    item('The foundry has idle furnaces. Its manager says: “I cannot sell castings inside below ₹ 310, for ₹ 70 of my fixed cost falls on each.”', 'fixed', 'lost', 'The ₹ 70 will be spent whether the castings are made or not.'),
    item('Half of the dye house stands empty. Its head says: “An inside order must pay its share of the factory rent, or it makes a loss.”', 'fixed', 'whole', 'The rent is the same with the order and without it.'),
    item('A plant with spare time refuses ₹ 85 for a part with a marginal cost of ₹ 60: “Our full cost is ₹ 92, so we would lose ₹ 7.”', 'fixed', 'lost', 'Only ₹ 60 is spent because of the part, so ₹ 85 leaves ₹ 25.'),
    item('Dealers wait for every tyre. The van division says: “A tyre costs ₹ 900 to make, so ₹ 900 is a fair price for us.”', 'lost', 'fixed', 'Each tyre sent inside is one less for the dealers, and its contribution goes with it.'),
    item('A mill works round the clock and sells all its cloth. The garment division says: “Charge us marginal cost, since that is all the mill spends.”', 'lost', 'whole', 'The mill would lose the contribution of an outside sale on every metre.'),
    item('A press shop is booked for months. A sister division says: “Our order uses machines that are there already, so it costs only the steel.”', 'lost', 'fixed', 'The machines would have earned a contribution on other work.'),
    item('A full plant asks the outside price of ₹ 500. It adds: “We lose ₹ 500 on each unit.” It pays its agents ₹ 40 on every outside sale.', 'saved', 'lost', 'No agent is paid on a transfer, so the plant gives up only ₹ 460.'),
    item('A buyer refuses an inside price of ₹ 205, as an outside firm quotes ₹ 200. Carriage from that firm is ₹ 12 a unit, and inside supplies come free.', 'saved', 'whole', 'The outside part really costs ₹ 212.'),
    item('A division says that inside and outside parts cost the same, ₹ 640. Outside parts must be tested for ₹ 15 each. Inside parts come tested.', 'saved', 'whole', 'The transfer saves the test, so the outside part is ₹ 15 dearer.'),
    item('A manager buys a part outside for ₹ 95, as the idle sister plant asks ₹ 100. The marginal cost there is ₹ 70. “We save ₹ 5 on each,” says the report.', 'whole', 'fixed', 'The division saves ₹ 5, while the company pays ₹ 95 for what it could make for ₹ 70.'),
    item('The transfer price goes up by ₹ 20 and the quantity stays the same. The selling division reports: “We have raised the group’s profit.”', 'whole', 'saved', 'The buying division pays the same ₹ 20, so the total has not moved.'),
    item('A division leaves the group’s own idle plant for an outsider that asks ₹ 6 less a unit. Its manager says: “My division pays ₹ 6 less, so the group is ₹ 6 richer.”', 'whole', 'fixed', 'The plant loses the whole transfer price and saves only its marginal cost. The division’s ₹ 6 says nothing about the group.'),
  ],
});

const effects = matchTemplate({
  id: 'K14.match-price-and-effect',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'A division with idle capacity supplies a sister division. Match each transfer price with what it does to the profit of the supplying division.',
  heads: ['Transfer price', 'Effect on the supplier'],
  pairs: [
    ['Marginal cost', 'No change in its profit'],
    ['Marginal cost plus 10%', 'A gain of one tenth of marginal cost on each unit'],
    ['Full cost', 'A gain equal to the share of fixed cost on each unit'],
    ['Full cost plus a profit', 'A gain of the share of fixed cost and a profit on each unit'],
    ['Less than marginal cost', 'A loss on each unit'],
    ['Market price less selling cost saved', 'The same contribution as on an outside sale'],
    ['Marginal cost plus a yearly fee', 'A gain that does not depend on the units taken'],
    ['Market price credited, marginal cost charged', 'A gain that the head office takes out of the total later'],
  ],
  hints: ['Take marginal cost off each price and see what is left.'],
});

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'A group pays bonuses on divisional profit. Its yarn division charges the carpet division actual cost plus 10%. Yarn cost has risen for three years, and the yarn manager’s bonus has risen with it. Which change goes to the root of the trouble?',
    correct: 'Fix the price on standard cost, set before the year begins',
    wrong: [
      w('Cut the addition from 10% to 5% of the actual cost of the year', 'Trimmed the reward and kept its cause.', 'A percentage of actual cost still pays more to a division that spends more.', true),
      w('Pay the carpet manager a bonus as well, so that both are treated alike', 'Looked at fairness between managers.', 'Neither bonus would then give a reason to hold the cost of yarn down.'),
      w('Let the carpet division pay the addition only when it makes a profit', 'Moved the charge to good years.', 'The yarn division would still pass on whatever it spends.'),
    ],
    why: 'With actual cost plus a percentage, spending more brings more profit. A standard cost set beforehand leaves the excess with the yarn division.',
  },
  {
    stem: 'A paint group’s resin division is full and sells to outsiders at ₹ 240 a kg, with ₹ 10 of selling cost. The paints division wants resin at the marginal cost of ₹ 150, “as we are one company”. It earns ₹ 45 a kg after paying ₹ 150. What should the group do?',
    correct: 'Sell the resin outside, as paints cannot bear ₹ 230 a kg',
    wrong: [
      w('Transfer at ₹ 150, as marginal cost is the right guide inside a group', 'Used the rule for idle capacity in a full plant.', 'Each kg sent inside gives up an outside sale that leaves ₹ 230.', true),
      w('Transfer at ₹ 190, so that each division gets a part of the profit', 'Shared a gain that is not there.', 'The paints division can get only ₹ 195 of value from a kg that brings ₹ 230 outside.'),
      w('Transfer at ₹ 240, as the market price is fair to both divisions', 'Set a price at which nobody would buy.', 'The paints division can pay ₹ 195 at most, so no transfer should take place.'),
    ],
    why: 'A kg is worth ₹ 230 outside after selling cost. In paints it is worth ₹ 150 + ₹ 45 = ₹ 195. The outside sale is better by ₹ 35.',
  },
  {
    stem: 'A division supplies steam to five sister plants and to nobody else. Its fixed cost is large, and each plant tells it a year ahead how much steam to keep ready. The plants now pay full cost per unit, and in slack months they close machines early to save steam. What suits this case best?',
    correct: 'Marginal cost for steam used, and a yearly fee for steam booked',
    wrong: [
      w('Full cost per unit as now, but worked out afresh every month', 'Kept the fixed cost in the unit price.', 'In slack months the cost per unit would rise, and the plants would use even less.', true),
      w('The price that a sister plant could sell the steam at outside', 'Looked for a market where there is none.', 'Steam is made for these five plants only, so no outside price guides anyone.'),
      w('Marginal cost for steam used, with the fixed cost left where it is', 'Gave the right signal and nothing more.', 'Plants could then book as much as they like, since readiness costs them nothing.'),
    ],
    why: 'The plants should see marginal cost when they decide to run a machine, and pay for readiness when they book it. A two-part charge does both.',
  },
  {
    stem: 'The head office credits a parts division with the market price and charges the assembly division marginal cost. In the first year both report record profits, yet the group’s profit is flat. The board is puzzled. What should the accountant explain first?',
    correct: 'The gap between the two prices is in the divisions’ total but not in the group’s',
    wrong: [
      w('One of the divisions must have made a mistake in its accounts for the year', 'Took a feature of the method for an error.', 'Dual prices always make the divisions’ profits add up to more than the group’s.', true),
      w('The group must have lost outside sales while the divisions were doing well', 'Looked for a loss that nothing in the case shows.', 'The two prices alone explain the difference.'),
      w('The assembly division was charged too little, so its profit should be cancelled', 'Took away the good of the low charge.', 'The low charge is what leads the buyer to the right quantity.'),
    ],
    why: 'The seller is credited with more than the buyer is charged. That gap is no profit of the group, and it is taken out when the results are added.',
  },
  {
    stem: 'A board sets one transfer price for castings on 1 April and forbids any change for the year. By August the market price is down by a fifth. The pump division has begun to turn away orders, though the foundry has idle capacity. What is the best advice?',
    correct: 'Review the price at once, and at set dates from now on',
    wrong: [
      w('Hold the price, since a budget must not be changed within the year', 'Put the budget before the profit.', 'Orders that would pay the company are being refused because of an old price.', true),
      w('Hold the price, but let the foundry report the market price beside it', 'Changed the report and not the signal.', 'The pump division would still see the old price when it answers a customer.'),
      w('Let the pump division pay whatever price it thinks is fair', 'Gave one side the whole decision.', 'The foundry’s result would then depend on what the buyer chooses to pay.'),
    ],
    why: 'The price no longer shows what a casting is worth. A rule with fixed review dates keeps it close to the market and avoids daily quarrels.',
  },
  {
    stem: 'Two managers have bargained for four months over the price of a gear. The least the seller can take is ₹ 410 and the most the buyer can pay is ₹ 470. Meanwhile the buyer goes outside at ₹ 470. What is the most useful step for the head office?',
    correct: 'Act as a go-between, and show both what each month of delay costs',
    wrong: [
      w('Order a price of ₹ 440, and settle all later prices in the same way', 'Made an order the standing rule.', 'It would end this quarrel, but managers who are always told the price are no longer in charge of their results.', true),
      w('Let the talks run on, as a price reached freely is always better', 'Took freedom as the only aim.', 'The company loses ₹ 60 on every gear bought outside while they talk.'),
      w('Accept the outside gears, as the two managers cannot work together', 'Gave up the gain.', 'Making the gears inside is worth ₹ 60 a unit to the company.'),
    ],
    why: 'There is a gain of ₹ 60 a gear, so any price in the range helps both. The head office should help them to agree, and step in itself only if that fails.',
  },
  {
    stem: 'A cement group shares the profit of its bag plant and its cement plant in the ratio of actual cost. The bag plant now plans to buy costlier paper that adds nothing to the bag. What explains the plan?',
    correct: 'A higher cost raises both its cost return and its share of profit',
    wrong: [
      w('A higher cost lowers its profit, so the plan must be a mistake', 'Judged it as a separate firm.', 'Under this rule the bag plant is paid its cost and gets more of the profit as well.', true),
      w('A higher cost is borne by outside buyers of the bags', 'Sent the cost outside.', 'The bags go to the cement plant, and the group bears the cost.'),
      w('A higher cost leaves its share of profit the same', 'Took the ratio as fixed.', 'The ratio follows cost, so the plant that spends more gets a larger part.'),
    ],
    why: 'The group’s profit falls, but the bag plant’s part of it can grow. Standard cost in the ratio takes this reward away.',
  },
  {
    stem: 'An instrument group buys lenses outside at ₹ 300, with 60 days of credit. Its own idle lens plant offers them at ₹ 296 for cash. The buying manager is judged on profit and also on cash held. The marginal cost of a lens is ₹ 210. What should the group do about the terms?',
    correct: 'Let the inside price carry the same 60 days of credit',
    wrong: [
      w('Leave the terms, as ₹ 296 is lower than ₹ 300 in any case', 'Compared the prices and not the terms.', 'The manager is also judged on cash, and may still prefer 60 days to a saving of ₹ 4.', true),
      w('Ask the outside supplier to stop giving 60 days of credit', 'Tried to make the outside offer worse.', 'The group would lose a benefit, and the inside terms would be no better.'),
      w('Raise the inside price to ₹ 300, so that both prices match', 'Matched the figures and widened the gap.', 'Cash terms at the same price make the inside offer the poorer one.'),
    ],
    why: 'The company saves ₹ 90 on each lens made inside. Credit between divisions costs the group nothing, so like terms remove the reason to go outside.',
  },
  {
    stem: 'A division’s transfer price covers its cost and 20% on capital at a budget of 50,000 units. The buyer cuts its orders to 30,000. The division asks to raise the price, so that it still earns 20%. What is the danger?',
    correct: 'A higher price may cut the orders again, and so on',
    wrong: [
      w('A higher price would give the division more than 20%', 'Feared too much profit.', 'The new price is set to give just 20% at the lower volume. The danger is what the buyer does next.', true),
      w('A higher price would cut the division’s fixed cost', 'Linked price to fixed cost.', 'Fixed cost stays the same. That is why the cost of each unit has gone up.'),
      w('A higher price would raise the group’s sales outside', 'Expected dearer parts to sell more.', 'Dearer parts make the final product look costlier to the buying division.'),
    ],
    why: 'The fixed cost and the return are spread over fewer units, so the price goes up. The buyer then sees a dearer part and may order still less.',
  },
  {
    stem: 'A hospital group’s laboratory charges its clinics marginal cost for each test. The clinics are happy. The laboratory shows a yearly loss equal to its fixed cost, and its head is asked every year to explain it. What would mend this without harm to the clinics’ decisions?',
    correct: 'Add a fixed yearly fee that does not depend on the tests ordered',
    wrong: [
      w('Raise the price of each test until the laboratory shows no loss', 'Put the fixed cost into the unit price.', 'Clinics would order fewer tests, though a further test costs the group no more than before.', true),
      w('Close the laboratory, since it has shown a loss in every year', 'Read the loss as a fact about the laboratory.', 'The loss comes from the pricing rule. Its work is worth more than marginal cost to the group.'),
      w('Judge the laboratory on the profit that the clinics make', 'Measured it by the work of others.', 'The clinics’ profit depends on much that the laboratory does not control.'),
    ],
    why: 'The fee covers the fixed cost and leaves the price of one more test at marginal cost. So the signal stays right and the loss goes.',
  },
  {
    stem: 'A seller with idle capacity has a marginal cost of ₹ 80. The buyer’s outside price is ₹ 100. The seller’s manager says that it will “lose” 4,000 outside sales if it takes the inside order. The sales records show none. What does this case teach about the general rule?',
    correct: 'It depends on facts that the seller has a reason to colour',
    wrong: [
      w('It fails whenever the seller has any idle capacity left', 'Blamed the rule.', 'With idle capacity the rule gives ₹ 80, which is right. The claim of lost sales is what is wrong.', true),
      w('It needs the buyer’s price to be above the seller’s full cost', 'Brought in full cost.', 'The rule compares marginal cost and what is given up with the buyer’s best price.'),
      w('It should be used only when both managers agree with it', 'Took agreement as the test.', 'The rule shows what the unit costs the company, whether the managers like it or not.'),
    ],
    why: 'A claim of lost sales raises the least price and can stop a transfer that pays. The head office should ask for the order book as proof.',
  },
  {
    stem: 'A food group’s spice unit has always sold inside at a price from a trade list. This year the list shows a grade that the unit does not make. The unit’s spice is finer, and outsiders have offered more for it. What should be done with the price?',
    correct: 'Adjust the list price for grade, using what outsiders really offer',
    wrong: [
      w('Keep to the list, as a printed price ends all argument', 'Preferred an easy figure to a right one.', 'The list is for other goods. It tells nobody what this spice is worth.', true),
      w('Change to actual cost, as there is no market price now', 'Gave up the market too soon.', 'There are outside offers for this very grade, and they are a market price.'),
      w('Use the average of the list price and the unit’s full cost', 'Mixed two figures that do not fit.', 'An average of a wrong price and a cost guides neither manager.'),
    ],
    why: 'A market price is a good guide only for the same goods on the same terms. The outside offers show what the finer grade adds.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'K14.true-aims', conceptId: 'c1', difficulty: 'easy', about: 'what transfer prices do for a group', facts: AIMS, hints: ['Think of the group first, then of each manager.'] }),
    flaw,
    factTemplate({ id: 'K14.true-methods', conceptId: 'c3', difficulty: 'medium', about: 'methods of transfer pricing', facts: METHODS, hints: ['Who bears the waste, and when is the price known?'] }),
    effects,
    sceneTemplate({ id: 'K14.advice-on-a-policy', conceptId: 'c1', difficulty: 'complex', scenes: SCENES, hints: ['What does each manager see, and what does the group really pay or earn?'] }),
    statementsTemplate({ id: 'K14.three-statements-general-rule', conceptId: 'c4', difficulty: 'complex', about: 'the general rule for transfer prices', facts: RULE, hints: ['For each one, ask what changes because of the transfer.'] }),
    statementsTemplate({ id: 'K14.three-statements-two-prices', conceptId: 'c6', difficulty: 'complex', about: 'two-part charges and dual prices', facts: TWO_PRICES, hints: ['Follow one unit, and then the fee, through both sets of books.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'K14.tf-general-rule', conceptId: 'c4', difficulty: 'medium', facts: RULE, hints: ['What does the seller really give up?'] }),
];
