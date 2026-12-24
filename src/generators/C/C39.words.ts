/** C39 word templates: what a transfer gives up in each state of capacity, the limits of a price, advice on whole cases, and prices across a border. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';
import { twoMarks } from './C38.shared';

const LEAST_FACTS: Fact[] = [
  fact('The least transfer price is variable cost plus the contribution given up elsewhere.', 'The least transfer price is variable cost plus a share of the fixed cost.', 'The supplier must get back what the transfer costs it, and fixed cost is there either way.'),
  fact('With idle capacity, the contribution given up on a transfer is nil.', 'With idle capacity, the contribution given up on a transfer is that of an outside sale.', 'No outside sale has to make way.'),
  fact('At full capacity with a ready market, the least price is near the outside price.', 'At full capacity with a ready market, the least price is variable cost.', 'Each transfer takes the place of an outside sale, so its price, less any selling cost saved, must be matched.'),
  fact('An opportunity cost counts in the least price although no bill is paid for it.', 'An opportunity cost is left out of the least price because no bill is paid for it.', 'The division is worse off by the contribution it gives up.'),
  fact('A part with no outside market can still have an opportunity cost.', 'A part with no outside market can never have an opportunity cost.', 'Its hours or material might have been used for another product that earns something.'),
  fact('Special packing needed only for a transfer raises the least price.', 'Special packing needed only for a transfer has no effect on the least price.', 'It is an extra cost that the transfer brings.'),
  fact('Selling cost saved on a transfer lowers the least price of a busy supplier.', 'Selling cost saved on a transfer raises the least price of a busy supplier.', 'The supplier is as well off at the outside price less the cost it no longer pays.'),
  fact('If only part of the order fits the idle capacity, only the other part gives up outside sales.', 'If only part of the order fits the idle capacity, every unit of it gives up an outside sale.', 'The units made in idle time push nothing out.'),
];

const RANGE_FACTS: Fact[] = [
  fact('A buying division pays no more than the part would cost it outside.', 'A buying division pays up to the full cost of the supplying division.', 'If the inside price is higher, its manager can go to the outside firm.'),
  fact('Freight that would be paid on an outside purchase raises the most a buyer can pay.', 'Freight that would be paid on an outside purchase lowers the most a buyer can pay.', 'It is saved when the part comes from inside.'),
  fact('The most a buyer can pay is also limited by what the final product can bear.', 'The most a buyer can pay depends on the outside price and on nothing else.', 'If the product cannot cover the price of the part, the division would stop making it.'),
  fact('If the least price is above the most price, the transfer should not take place.', 'If the least price is above the most price, the head office should order the transfer.', 'The company earns more when one division sells outside and the other buys outside.'),
  fact('Any price between the least and the most gives the company the same gain.', 'The company gains most when the price is at the top of the range.', 'The price within the range only decides how the two divisions share the gain.'),
  fact('The gain to the company on a unit is the most price less the least price.', 'The gain to the company on a unit is the transfer price less the least price.', 'That gap is what the transfer saves. The price chosen splits it between the divisions.'),
  fact('The range should be worked out again when the supplier’s capacity fills up.', 'The range stays the same when the supplier’s capacity fills up.', 'The least price rises as soon as transfers begin to push out other sales.'),
  fact('A cost that is the same whether the part is bought or made inside has no place in the range.', 'A cost that is the same whether the part is bought or made inside belongs in the least price.', 'Only what changes with the transfer can set a limit.'),
];

const ABROAD_FACTS: Fact[] = [
  fact('A transfer price between two countries can change the total tax that a group pays.', 'A transfer price between two countries never changes the total tax that a group pays.', 'It moves profit from one tax rate to another.'),
  fact('With no duty, a group pays less tax if more profit arises in the country with the lower rate.', 'With no duty, a group pays less tax if more profit arises in the country with the higher rate.', 'The same profit is taxed at a smaller percentage.'),
  fact('Import duty charged on the transfer price favours a low transfer price.', 'Import duty charged on the transfer price favours a high transfer price.', 'The duty is a percentage of that price, so it falls with it.'),
  fact('An arm’s length price is what firms with no link would agree on for the same deal.', 'An arm’s length price is whatever two companies of one group agree on between themselves.', 'The test is what independent parties would have done.'),
  fact('A price paid by an unconnected buyer must be adjusted for differences in terms before it is compared.', 'A price paid by an unconnected buyer can be compared as it stands, whatever the terms.', 'Freight, warranty, quantity and credit all change what a price really stands for.'),
  fact('A price set to save tax may give a false picture of the managers on both sides.', 'A price set to save tax gives the best picture of the managers on both sides.', 'The profit then follows the tax rates and not the work of the managers.'),
  fact('Tax rules limit how far a group may move profit by its transfer prices.', 'Tax rules leave a group free to move all its profit by its transfer prices.', 'A tax office may replace a price that independent firms would not have agreed.'),
  fact('Services and the use of a trade mark also need a transfer price across borders.', 'Only goods need a transfer price across borders, not services or the use of a trade mark.', 'One company of the group gives something of value to another, and an outsider would have paid for it.'),
  fact('A fall in the buyer’s currency makes goods priced in the seller’s currency dearer for the buyer.', 'A fall in the buyer’s currency makes goods priced in the seller’s currency cheaper for the buyer.', 'More of the weaker currency is needed to pay the same price.'),
];

type Gives = 'none' | 'sale' | 'some' | 'product';
const whatIsGivenUp = classifyTemplate<Gives>({
  id: 'C39.what-the-supplier-gives-up',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    none: { label: 'Variable cost only', means: 'This fits a supplier whose idle capacity covers the whole order.' },
    sale: { label: 'Variable cost and the contribution of an outside sale, on every unit', means: 'This fits a supplier that can sell all it makes outside.' },
    some: { label: 'Variable cost, and the contribution of an outside sale on some units', means: 'This fits a supplier whose idle capacity covers only a part of the order.' },
    product: { label: 'Variable cost and the contribution of another product', means: 'This fits a supplier that must take hours or material away from something else.' },
  },
  ask: 'What must the least transfer price cover?',
  hints: ['Ask what the supplier would have done with the same capacity.'],
  items: [
    item('A bottling division runs one shift and has a second one free. Its sister division wants bottles that the free shift could make.', 'none', 'some', 'The free shift is not earning anything now, so nothing is given up.'),
    item('Demand for springs has dropped, and a third of the spring division stands still. The sister division’s order would fill less than that.', 'none', 'sale', 'The order fits into capacity that is not in use.'),
    item('In the slack months a sugar unit could refine far more than it sells. Its sweets division asks for a small lot in those months.', 'none', 'product', 'No sale and no other product has to make way.'),
    item('Outside dealers wait in line for every tyre the tyre division can make. The scooter division now wants some of them.', 'sale', 'none', 'Each tyre sent inside is one less for the dealers.'),
    item('A smelter sells its whole output of copper on an open market at the day’s price. The cable division asks for a part of it.', 'sale', 'product', 'All the output has a buyer outside at a known price.'),
    item('A seed farm turns away customers each season. The group’s nursery wants part of the crop.', 'sale', 'some', 'Every bag for the nursery could have been sold.'),
    item('A glass unit can make 500 more panes a month than it sells. The door division wants 800 panes a month, all or none.', 'some', 'sale', 'The first 500 use idle capacity. The other 300 push out sales.'),
    item('A division sells 9,000 units and can make 10,000. Its sister division needs 2,500 of the same units.', 'some', 'none', 'Idle capacity gives 1,000 units, and 1,500 outside sales would be lost.'),
    item('A paint unit has free capacity for 40% of a large order from the group’s builders. The rest would mean fewer tins for its dealers.', 'some', 'product', 'Only the units beyond the free capacity cost a sale.'),
    item('The machines of a division are busy with gears for outsiders. A sister division wants a special shaft, which no one else buys, made on the same machines.', 'product', 'sale', 'The hours for the shaft are taken from gears.'),
    item('Skilled welders are scarce. To make a frame for the bus division, the welding shop would have to make fewer gates.', 'product', 'none', 'The welders’ hours now earn a contribution on gates.'),
    item('A dairy has a fixed supply of milk. The ice cream division wants cream, which means less butter for the shops.', 'product', 'some', 'The milk used for cream could have been sold as butter.'),
  ],
});

type Aim = 'tax' | 'duty' | 'exchange' | 'cash' | 'support';
const whichAim = classifyTemplate<Aim>({
  id: 'C39.aim-behind-a-price-abroad',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    tax: { label: 'Difference in income tax rates', means: 'This is behind a price that moves profit to where it is taxed less.' },
    duty: { label: 'Import duty', means: 'This is behind a price kept low because a charge at the border is worked out on it.' },
    exchange: { label: 'Risk of changes in exchange rates', means: 'This is behind a price that guards against a currency losing value.' },
    cash: { label: 'Limits on sending profit out of a country', means: 'This is behind a price that brings money home when dividends are held back.' },
    support: { label: 'Help for a new company in its market', means: 'This is behind a price that lets a young company sell cheaply or show a profit.' },
  },
  ask: 'Which consideration is most clearly behind this choice?',
  hints: ['What would the group lose if it chose another price?'],
  items: [
    item('A group charges its company abroad more, since profit there is taxed at 35% and at home at 22%.', 'tax', 'cash', 'A higher price moves profit to the 22% country.'),
    item('Goods go to a sister company at a low price, so that most of the profit arises where the rate on profit is 12%.', 'tax', 'duty', 'The buyer’s country taxes profit lightly, so profit is moved there.'),
    item('Before fixing a price, the finance head compares the rates at which each country taxes company profit.', 'tax', 'exchange', 'The rates on profit decide where the group would rather show it.'),
    item('Customs charge 25% on the invoice value of machines, so the group invoices its company there at the low end of the range.', 'duty', 'tax', 'The charge at the border falls with the invoice price.'),
    item('A country raises its charge on goods coming in. The group cuts the price of the parts it sends there.', 'duty', 'support', 'A lower price means a lower charge at the border.'),
    item('A group sends unfinished goods at a low value, as the border charge is a percentage of that value.', 'duty', 'cash', 'The charge depends on the value declared for the goods.'),
    item('The currency of the buyer’s country has been sliding for a year. The group settles its invoices for parts in its home currency.', 'exchange', 'cash', 'The home company then does not lose when the other currency falls.'),
    item('A group reviews its price each quarter, because the money of the buyer’s country swings widely against the rupee.', 'exchange', 'tax', 'The same price is worth a different sum in rupees each quarter.'),
    item('A country lets foreign owners take out only a small dividend. The group charges its company there the most that the rules allow for parts.', 'cash', 'tax', 'Payment for goods brings home money that a dividend could not.'),
    item('Profits earned abroad are blocked in that country’s banks, but payments for imports are allowed.', 'cash', 'exchange', 'The price of supplies becomes the way to bring money out.'),
    item('For its first two years a new sales company abroad gets goods at a low price, so that it can sell below its rivals.', 'support', 'duty', 'The low price helps the new company to gain a place in its market.'),
    item('A young company abroad must show a profit before local banks will lend to it. The group lowers the price of its supplies within the range the rules allow.', 'support', 'tax', 'Cheaper supplies raise the profit that the banks will see.'),
  ],
});

const wrong = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const SCENES: Scene[] = [
  {
    stem: 'A castings division can sell all it makes at ₹ 900 each. The pump division asks for castings at ₹ 700, saying that its pumps cannot bear more. The variable cost of a casting is ₹ 520. What is best for the company?',
    correct: 'Sell the castings outside, as the pumps earn less from them',
    wrong: [
      wrong('Transfer them at ₹ 700, as that is above variable cost', 'Compared the price with variable cost only.', 'The company would give up ₹ 900 to earn ₹ 700.', true),
      wrong('Transfer them at ₹ 900, as that is the price they fetch', 'Set the right price for a transfer that should not happen.', 'At ₹ 900 the pump division would lose money on each pump.'),
      wrong('Transfer them at ₹ 800, so that the two divisions share the gap', 'Split a gap that is a loss.', 'There is no gain to share: a casting is worth ₹ 900 outside and ₹ 700 inside.'),
    ],
    why: 'A casting brings ₹ 900 outside, and the pump division can get only ₹ 700 of value from it. With a full plant, the sale outside comes first.',
  },
  {
    stem: 'A motor division has idle capacity and refuses to sell motors to the fan division below full cost of ₹ 640. Variable cost is ₹ 480. The fan division can buy them outside at ₹ 560 and is about to do so. What should the managers be shown?',
    correct: 'Any price from ₹ 480 to ₹ 560 is better for both of them',
    wrong: [
      wrong('The outside offer is best, as it is below the cost of ₹ 640', 'Took full cost as what the company would save.', 'The fixed cost goes on. Buying at ₹ 560 replaces a cost of ₹ 480.', true),
      wrong('The price of ₹ 640 is right, as fixed cost has to be recovered', 'Held to full cost.', 'At that price the fan division buys outside, and nothing at all is recovered.'),
      wrong('The motor division should match ₹ 480 and no more', 'Took the least price as the only right one.', 'Any price in the range keeps the motors inside. The managers may choose where in it to settle.'),
    ],
    why: 'The company gains ₹ 80 on each motor made inside. A price within the range gives each division a part of that.',
  },
  {
    stem: 'An outside maker offers a part at ₹ 210, far below its usual ₹ 300, to clear old stock. The company’s own division has idle capacity and a variable cost of ₹ 240. The buying division needs the part for years to come. What is the best advice?',
    correct: 'Buy the cheap lot, but do not plan the years ahead on ₹ 210',
    wrong: [
      wrong('Close the division, since the part costs ₹ 30 less outside', 'Took a clearing price as the price of every year.', 'Once the old stock is gone, the price will be ₹ 300 again.', true),
      wrong('Keep to the inside supply, since idle capacity must be used', 'Took the use of capacity as an aim in itself.', 'Making a part for ₹ 240 that can be had for ₹ 210 loses ₹ 30.'),
      wrong('Order the inside division to transfer the part at ₹ 210', 'Forced the inside price to the outside level.', 'The company would still spend ₹ 240 on each part.'),
    ],
    why: 'For this lot, ₹ 210 is below the variable cost of ₹ 240, so buying pays. For the long run the usual price of ₹ 300 is the one to compare.',
  },
  {
    stem: 'The least price a dyes division can accept is ₹ 85 a kg and the most the textile division can pay is ₹ 130. The head office is asked which price in between is best for the company this year. What is the right answer?',
    correct: 'All of them are alike for the company; they only share out the gain',
    wrong: [
      wrong('₹ 130, because it gives the highest profit to the dyes division', 'Looked at one division.', 'What the dyes division gains the textile division loses.', true),
      wrong('₹ 85, because it gives the lowest cost to the textile division', 'Looked at the other division.', 'What the textile division saves the dyes division gives up.'),
      wrong('₹ 107.50, because the middle price gives the highest total profit', 'Took an even split as the way to raise the total.', 'The split does not change the total, so long as the transfer takes place.'),
    ],
    why: 'The company gains ₹ 45 a kg whenever the transfer takes place. The price decides only how the two managers share it.',
  },
  {
    stem: 'A moulding division makes a part for a sister division on machines that have idle time today. A large outside order, expected next quarter, would fill the machines. The transfer price has just been agreed at variable cost for three years. What is the main weakness of this?',
    correct: 'The price will be too low once transfers push out the order',
    wrong: [
      wrong('The price is too low from today, as it leaves out fixed cost', 'Judged the price by full cost.', 'With idle machines, variable cost is what a transfer costs the company.', true),
      wrong('The price is too high from today, as the machines are idle', 'Expected an even lower price.', 'Below variable cost, the division would lose on every unit.'),
      wrong('The price will be too high once the outside order comes in', 'Turned the effect round.', 'A transfer will then cost more, as a sale is given up for it.'),
    ],
    why: 'The least price moves with capacity. When the machines are full, each transfer also costs the contribution of a lost sale, and the price should follow.',
  },
  {
    stem: 'A tools division buys steel rods outside at ₹ 95. The company’s rod division would transfer them at ₹ 90 and gain ₹ 6 on each. But the outside supplier is also the company’s largest customer for bolts, and buys them only while it sells the rods. What should be worked out before the change?',
    correct: 'The contribution on bolts that would be lost with the customer',
    wrong: [
      wrong('The fixed cost per rod in the books of the rod division', 'Looked for full cost.', 'The fixed cost does not change with the source of the rods.', true),
      wrong('The profit that the outside supplier now earns on its rods', 'Looked at the profit of an outsider.', 'It does not belong to the company and does not enter the choice.'),
      wrong('The price at which the rod division could sell its rods abroad', 'Brought in a sale that no one has offered.', 'Nothing in the facts points to such a sale. The bolts are at stake.'),
    ],
    why: 'Two divisions gain ₹ 11 a rod between them, but a third one may lose more than that. The effect on the whole company decides.',
  },
  {
    stem: 'A group moves profit to a country with a low tax rate by charging its home company three times what outside firms pay for the same service. What is the likeliest result?',
    correct: 'The tax office at home may put the price at arm’s length',
    wrong: [
      wrong('The group saves tax for good, as prices inside it are its own affair', 'Took a transfer price across a border as a private matter.', 'Tax rules in most countries test such prices against those of independent firms.', true),
      wrong('The home company pays less tax and the group pays more in all', 'Turned the purpose round.', 'If the price stood, the group would pay less in all.'),
      wrong('The two countries will each tax half of the group’s profit', 'Guessed at a rule of sharing.', 'Each country taxes the profit that belongs to the work done there.'),
    ],
    why: 'A price that no independent firm would pay can be replaced for tax. The group may then face extra tax, interest and penalties.',
  },
  {
    stem: 'For tax reasons a group sells to its company abroad at the top of the range that the rules allow. The manager there, judged on profit, looks poor every year. Which step answers this without giving up the tax plan?',
    correct: 'Judge the manager on figures reworked at a fair inside price',
    wrong: [
      wrong('Lower the price for tax, so that the manager looks better', 'Gave up the plan to mend the report.', 'The question asks for a way to keep the plan.', true),
      wrong('Move the manager to the home company, where profit is high', 'Moved the person and left the fault.', 'The next manager would face the same unfair figure.'),
      wrong('Judge the manager on the total tax paid by the group', 'Chose a figure that the manager does not control.', 'Tax planning is done by the head office.'),
    ],
    why: 'One price can serve the tax return and another the reports to management. The manager is then judged on work and not on tax rates.',
  },
  {
    stem: 'A paper division sells rolls outside at ₹ 1,500 after spending ₹ 90 on selling each. It is full. The bags division can buy the same rolls outside at ₹ 1,500 and pays ₹ 40 freight. The paper division insists on ₹ 1,500, and the bags division agrees. Who gains from this transfer?',
    correct: 'Both do: one saves its selling cost and the other its freight',
    wrong: [
      wrong('Neither does, since the price is the same as the outside price', 'Looked at the price and not at the costs that go with it.', 'The outside price comes with ₹ 90 of selling cost and ₹ 40 of freight.', true),
      wrong('Only the bags division, since it no longer pays for freight', 'Missed the saving of the supplier.', 'The paper division gets ₹ 1,500 and spends nothing on selling.'),
      wrong('Only the paper division, since it is paid its full outside price', 'Missed the saving of the buyer.', 'A roll from outside would have cost the bags division ₹ 1,540.'),
    ],
    why: 'The company saves ₹ 130 on a roll. At ₹ 1,500 the paper division keeps ₹ 90 of it and the bags division ₹ 40.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    whatIsGivenUp,
    whichAim,
    sceneTemplate({ id: 'C39.advice-to-the-company', conceptId: 'c6', difficulty: 'complex', scenes: SCENES, hints: ['Work out what the company gains or gives up, then look at each division.'] }),
    factTemplate({ id: 'C39.true-most-price', conceptId: 'c3', difficulty: 'easy', about: 'the range of a transfer price', facts: RANGE_FACTS, hints: ['Stand first in the place of the buyer, and then in that of the company.'] }),
    factTemplate({ id: 'C39.true-abroad', conceptId: 'c8', difficulty: 'medium', about: 'transfer prices between companies in two countries', facts: ABROAD_FACTS, hints: ['Follow the profit, the duty and the money across the border.'] }),
    statementsTemplate({ id: 'C39.three-statements-setting-a-price', conceptId: 'c4', difficulty: 'complex', about: 'setting a transfer price', facts: [...LEAST_FACTS, ...RANGE_FACTS], hints: ['Take each statement by itself. What changes for the company?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'C39.tf-least-price', conceptId: 'c1', difficulty: 'medium', facts: LEAST_FACTS, hints: ['What does the supplier really give up?'] }),
];
