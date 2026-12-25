/** V06 word templates: what counts for society, sources of value, the UNIDO stages, the two approaches, the social rate, slips and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V06.shared';

type K = 'cost' | 'gain' | 'transfer' | 'none';
const KINDS: Record<K, Category> = {
  cost: { label: 'A cost to society', means: 'Work, goods or a clean place are used up or harmed.' },
  gain: { label: 'A benefit to society', means: 'People in the country get something of value that they would not have had.' },
  transfer: { label: 'A transfer only', means: 'Money moves from some people in the country to others. Nothing is used up or made.' },
  none: { label: 'None of these, as it is no effect of the project', means: 'It would be the same without the project.' },
};
const EFFECTS: Item<K>[] = [
  item('A new steel works pays income tax on its profit.', 'transfer', 'cost', 'The firm has less, the State has more by the same sum.'),
  item('A solar park receives a subsidy from the State for each unit of power.', 'transfer', 'gain', 'Taxpayers give what the firm receives. The power itself is the benefit.'),
  item('A dairy pays interest to an Indian bank on a loan for its new plant.', 'transfer', 'cost', 'The firm pays and the lender receives. The waiting for benefits is covered by the social rate of discount.'),
  item('A hospital pays customs duty on an imported scanner.', 'transfer', 'cost', 'The duty goes to the State. The country gives up only the border price.'),
  item('A dam floods farmland, and its harvest is lost for good.', 'cost', 'transfer', 'The harvest is gone, whether or not the farmers are paid for it.'),
  item('The lorries of a quarry wear out a village road, and the village has to mend it.', 'cost', 'transfer', 'Work and material are used up, although the quarry does not pay for them.'),
  item('A dye works takes skilled fitters away from other factories.', 'cost', 'transfer', 'The other factories lose what the fitters would have made there.'),
  item('A tannery lets salt into the wells, and people fall ill.', 'cost', 'none', 'Illness is a real loss, even if nobody sends a bill.'),
  item('A new bridge saves lorry drivers an hour on each trip.', 'gain', 'transfer', 'Time is free for other work or rest. No one else loses it.'),
  item('A beekeeper’s bees raise the harvest of the orchards around.', 'gain', 'none', 'The larger harvest is real, although the growers do not pay the beekeeper.'),
  item('A firm trains 200 young people, and many of them later use these skills in other firms.', 'gain', 'transfer', 'The skills raise what the country can produce, beyond the firm that paid.'),
  item('The city spent ₹ 40 lakh on a survey for a metro line last year. The line is now being appraised.', 'none', 'cost', 'The money is gone whatever is decided. It is a sunk cost.'),
  item('A new factory is given a part of the head office rent of its group. The head office stays as it is.', 'none', 'cost', 'The rent is the same with and without the factory.'),
];

type S = 'pay' | 'make' | 'import' | 'export';
const SOURCES: Record<S, Category> = {
  pay: { label: 'What other users would have paid for it', means: 'This fits if the project takes the good away from others.' },
  make: { label: 'What it costs society to make more of it', means: 'This fits if suppliers in the country produce more.' },
  import: { label: 'Its import price at the port (CIF), and transport', means: 'This fits if more is brought in from abroad.' },
  export: { label: 'The export price (FOB) that is given up', means: 'This fits if less is sold abroad.' },
};
const INPUTS: Item<S>[] = [
  item('A smelter needs power. The region has no spare capacity, so farmers and small shops will get less of it.', 'pay', 'make', 'Total supply is fixed for now. The cost is what the others lose.'),
  item('A film studio rents the only large hall in a town. Weddings and fairs have to do without it.', 'pay', 'make', 'No second hall is built. The others give up its use.'),
  item('A brewery takes water from a river in a dry district. The villages below get less.', 'pay', 'make', 'There is no more water to be had. It counts at what it is worth to the villages.'),
  item('A builder needs sand from river beds. The State has fixed the yearly quantity, and all of it is in use.', 'pay', 'export', 'Any lorry of sand for this builder is missing elsewhere.'),
  item('A school kitchen will buy vegetables. Farmers near the town will grow more of them.', 'make', 'pay', 'Extra supply is grown, so the work and the seed for it are the cost.'),
  item('A furniture maker orders bricks for its hall. The kilns around have idle capacity and will burn more.', 'make', 'pay', 'Nobody else gets fewer bricks. Clay, fuel and work are used up.'),
  item('A hotel sends its linen to laundries, which take on more staff for it.', 'make', 'pay', 'The service cannot be imported, and more of it is produced.'),
  item('A clinic needs a type of film that no one in the country makes.', 'import', 'make', 'Each box comes from abroad and costs foreign exchange.'),
  item('A tyre plant needs natural rubber. The home harvest is fixed and in use, and any extra tonne is shipped in.', 'import', 'pay', 'The other users keep their rubber. The extra tonne comes from abroad.'),
  item('A refinery will use more crude oil. The home wells already work at their limit, and the rest comes by ship.', 'import', 'make', 'One more barrel means one more barrel imported.'),
  item('A spice packer buys pepper that would otherwise have gone to buyers in Europe.', 'export', 'pay', 'The country loses the foreign exchange for it.'),
  item('A pipe maker will use iron ore from a mine that sells abroad whatever it does not sell at home.', 'export', 'make', 'Output of the mine stays the same, and exports fall.'),
  item('A sweet maker buys cashew kernels. The growers would have shipped them to the Gulf.', 'export', 'import', 'What is used at home can no longer earn foreign exchange.'),
];

type U = 'one' | 'two' | 'three' | 'four' | 'five';
const STAGES: Record<U, Category> = {
  one: { label: 'Financial profitability at market prices', means: 'The first stage: the ordinary net present value of the project.' },
  two: { label: 'Net benefit at economic (shadow) prices', means: 'The second stage: market prices are replaced where they mislead.' },
  three: { label: 'Effect on savings and investment', means: 'The third stage: a rupee that is saved may be worth more than one that is consumed.' },
  four: { label: 'Effect on the distribution of income', means: 'The fourth stage: gains of poorer groups or regions get a higher weight.' },
  five: { label: 'Merit and demerit goods', means: 'The fifth stage: some goods are worth more or less to society than buyers pay.' },
};
const STEPS: Item<U>[] = [
  item('The analysts draw up the cash flows as the firm will see them and discount them.', 'one', 'two', 'Nothing is corrected yet. The later stages start from this figure.'),
  item('The analysts work out what the lenders and owners of a port can expect from the tariffs and bills of each year.', 'one', 'two', 'This is the result in rupees that are really paid and received.'),
  item('The wages of farm workers who come to the site are cut to what they produced before.', 'two', 'four', 'The market wage is replaced by a shadow wage.'),
  item('Imported cement is entered at its price at the port, without the duty.', 'two', 'one', 'The duty is a transfer. The border price shows what the country gives up.'),
  item('The dollars that a project earns are raised by 10%, as foreign exchange is scarce.', 'two', 'three', 'The market rate of exchange is replaced by a shadow rate.'),
  item('The analysts ask how much of the gains will be put aside by the State, the firm and the workers.', 'three', 'four', 'Each group saves a different part of what it gains.'),
  item('A premium of ₹ 0.40 is added for each rupee that goes into new plant instead of being consumed.', 'three', 'two', 'This is the premium on savings.'),
  item('The gains of small farmers are multiplied by 1.5, and those of the owners by 0.7.', 'four', 'five', 'These are weights for the income of those who gain.'),
  item('The analysts list who wins and who loses, from the State to the tenants, and give more weight to a poor hill district.', 'four', 'three', 'The question is who gains, and not how much in all.'),
  item('The output of a cigarette plant is valued below what smokers pay for it.', 'five', 'two', 'Cigarettes are a demerit good.'),
  item('Vaccines count for more than the price at which they are sold.', 'five', 'four', 'Society wants more of them than people would buy on their own. They are a merit good.'),
  item('A school project gets an extra 20% on the value of its lessons, as the country wants more education than families pay for.', 'five', 'three', 'Education is a merit good.'),
];

type A = 'unido' | 'lm' | 'both' | 'neither';
const SCHOOLS: Record<A, Category> = {
  unido: { label: 'The UNIDO approach only', means: 'It works in five stages, in domestic currency, with consumption as its measure.' },
  lm: { label: 'The Little-Mirrlees approach only', means: 'It brings all goods to border prices, with free income of the State as its measure.' },
  both: { label: 'Both approaches', means: 'They share the aim, shadow prices and a rate of discount for society.' },
  neither: { label: 'Neither of the two', means: 'It contradicts what both of them want to show.' },
};
const FEATURES: Item<A>[] = [
  item('Benefits are measured in present consumption, in the currency of the country.', 'unido', 'lm', 'Consumption is its yardstick, or numeraire.'),
  item('The appraisal goes through five stages, and each stage can be read on its own.', 'unido', 'lm', 'The stages run from the financial result to merit and demerit goods.'),
  item('Net foreign exchange is multiplied by a shadow exchange rate to bring it to rupees of home value.', 'unido', 'lm', 'As the sum is in domestic prices, foreign exchange has to be brought up to them.'),
  item('Effects on savings and on the distribution of income are added in separate steps after the result at shadow prices.', 'unido', 'both', 'These are its third and fourth stages.'),
  item('Costs and benefits are measured in uncommitted income of the State, in foreign exchange that can be used freely.', 'lm', 'unido', 'This is its yardstick, or numeraire.'),
  item('Goods that are not traded abroad are split into parts, and conversion factors bring these to border prices.', 'lm', 'unido', 'All goods end up on the same footing, that of world prices.'),
  item('The rate of discount is called the accounting rate of interest.', 'lm', 'unido', 'It shows how fast the value of the State’s free income falls over time.'),
  item('No separate shadow exchange rate is needed, as home goods are brought down to border prices.', 'lm', 'unido', 'Scarce exchange shows in the factors for home goods, which lie below 1.'),
  item('Taxes and subsidies inside the country are treated as transfers, as far as they do not show what buyers would pay.', 'both', 'unido', 'Neither approach takes a mere shift of money for a cost.'),
  item('Unskilled labour is valued at a shadow wage and not at the wage paid.', 'both', 'lm', 'Both ask what the workers would have produced elsewhere.'),
  item('Goods that can be traded abroad are valued with the help of their border prices.', 'both', 'lm', 'Import and export prices show what the country really gives up or gains.'),
  item('The profit after tax of the firm is the final measure of a project.', 'neither', 'unido', 'It is only a starting point.'),
  item('Harm to neighbours is left out as long as the law does not force the firm to pay for it.', 'neither', 'both', 'Costs to other people are at the heart of any social appraisal.'),
];

const VIEW: Fact[] = [
  fact('A project can lose money for its owners and still be good for society.', 'A project that loses money for its owners is always bad for society.', 'Taxes, high market wages or help to neighbours can lower the private result, but not the social one.'),
  fact('Social cost benefit analysis asks what the country gains and gives up.', 'Social cost benefit analysis asks how much the firm spends on good causes.', 'It looks at the whole project, and not at donations.'),
  fact('A shadow price shows the worth of a good to society where the market price misleads.', 'A shadow price is a secret price that is agreed between firms.', 'It is worked out by the analyst and never paid by anyone.'),
  fact('An external effect falls on people who are no party to the project.', 'An external effect is any effect of trade with other countries.', '“External” means outside the project, not outside the country.'),
  fact('The financial appraisal is still needed when a social one is made.', 'The financial appraisal is no longer needed when a social one is made.', 'A project that cannot pay its bills will not last. The gap must be seen, so that someone can close it.'),
  fact('Private firms also gain from a social appraisal, as it shows early where protest or new rules may come from.', 'Private firms have no use for a social appraisal.', 'What harms others today may be a cost to the firm tomorrow.'),
  fact('Markets with one powerful seller give prices that do not show the cost to society.', 'Markets with one powerful seller give the best guide to the cost to society.', 'Such a price holds a profit that uses up nothing.'),
  fact('Jobs count through a low shadow wage, not as a benefit on top of it.', 'The whole wage bill is a benefit to society, on top of the output.', 'Work is an input. If workers were idle before, it costs society little, and this is what the shadow wage says.'),
  fact('A merit good is worth more to society than buyers are ready to pay for it.', 'A merit good is any good that is sold at a high price.', 'Vaccines and schooling are the usual examples.'),
  fact('Social cost benefit analysis compares the country with the project and without it.', 'Social cost benefit analysis compares the country before the project and after it.', 'Some changes would come anyway. Only the difference made by the project counts.'),
  fact('A rise in rents for some and an equal loss for their tenants cancel out for society.', 'A rise in rents caused by a project is a benefit to society in full.', 'The owners gain what the tenants pay. It matters only for the distribution of income.'),
];

const TRANSFERS: Fact[] = [
  fact('Income tax paid by the project is left out of the social statement.', 'Income tax paid by the project is a cost in the social statement.', 'It moves money to the State and uses up nothing.'),
  fact('A subsidy that the project receives is no benefit to society.', 'A subsidy that the project receives is a benefit to society.', 'Taxpayers give what the project gets.'),
  fact('A charge that pays for a real service, such as the lifting of waste, is a cost to society.', 'Every payment to a public body is a transfer.', 'If the body does work for the money, people and machines are used up.'),
  fact('If a project takes a fixed supply of a taxed good from other users, the price with tax shows what society gives up.', 'If a project takes a fixed supply of a taxed good from other users, the tax must be taken out of its price.', 'The other users were ready to pay the price with tax. That is what the good was worth to them.'),
  fact('If suppliers at home make more of a taxed good for the project, its cost to society is stated without the tax.', 'If suppliers at home make more of a taxed good for the project, its cost to society includes the tax.', 'Making the good uses up materials and work, not the tax.'),
  fact('Interest paid to lenders in the country is left out, as the rate of discount already counts the waiting.', 'Interest paid to lenders in the country is a cost next to the discounting.', 'Both together would count the same thing twice.'),
  fact('Interest and dividends sent abroad are a cost to the country.', 'Interest and dividends sent abroad are a transfer and are left out.', 'The money leaves the country, so its people have less.'),
  fact('Compensation for lost harvests does not replace the loss in the social statement: the lost harvest is the cost.', 'Compensation for lost harvests and the lost harvest are both costs in the social statement.', 'The payment moves money to the farmers. Counting both would count the loss twice.'),
];

const RATES: Fact[] = [
  fact('A lower social rate of discount gives more weight to benefits that come late.', 'A lower social rate of discount gives more weight to benefits that come early.', 'Dams, forests and schools look better at a low rate.'),
  fact('If people are expected to be much richer later, a rupee of later consumption counts for less.', 'If people are expected to be much richer later, a rupee of later consumption counts for more.', 'One more rupee means less to someone who has plenty.'),
  fact('The social rate need not be the same as the cost of capital of the firm.', 'The social rate is always the same as the cost of capital of the firm.', 'The firm answers to its lenders and owners. Society also has later generations to think of.'),
  fact('One way to set the social rate is to ask what the money would earn for society in other projects.', 'The social rate is found by adding the tax rate to the bank rate.', 'This is the social opportunity cost of capital. The other way starts from time preference.'),
  fact('Income weights above 1 raise the gains of groups that are poorer than the base group.', 'Income weights above 1 raise the gains of groups that are richer than the base group.', 'A rupee means more to those who have little.'),
  fact('With an elasticity of nil, the income of the people who gain would not matter.', 'With an elasticity of nil, only the poorest group would count.', 'All weights are then 1, so a rupee counts the same for all.'),
  fact('A premium on savings makes sense only if the country saves less than would be good for it.', 'A premium on savings makes sense in every country and at every time.', 'If saving is at the right level, a rupee saved and a rupee consumed are worth the same.'),
  fact('Flows at constant prices need a social rate in real terms.', 'Flows at constant prices need a social rate that includes inflation.', 'Flows and rate must be stated in the same kind of money.'),
  fact('Weights and rates rest on judgement, so the result should be tested with other values.', 'Weights and rates are facts that can be read from a table of the State.', 'A project that is good only at one special weight stands on thin ice.'),
];

const SLIPS: Scene[] = [
  {
    stem: 'The report on a textile park says: “Benefits: cloth worth ₹ 60 crore a year, and wages of ₹ 14 crore for 6,000 people.” What is wrong with it?',
    correct: 'Wages are paid for an input and are no benefit on top of the cloth',
    wrong: [
      err('The wages should stand there after income tax of the workers', 'Refined a line that does not belong there.', 'Labour is a cost, at its shadow wage.', true),
      err('Nothing, as jobs are the main reason for such a park', 'Took an aim of policy for an item of the sum.', 'New jobs show up in a low shadow wage.'),
      err('The cloth should be left out, as buyers pay for it', 'Struck out the benefit itself.', 'What buyers pay shows what the cloth is worth to them.'),
    ],
    why: 'The work of 6,000 people is used up. If they were idle before, the cost is low, and the social statement shows this with a low shadow wage.',
  },
  {
    stem: 'For a new ring road, a planner adds the time saved by drivers and the rise in the price of the flats along the road. Why is this too much?',
    correct: 'The flats cost more because of the time saved, so it is counted twice',
    wrong: [
      err('The price of flats is private and has no place in a public report', 'Gave a reason that does not hold.', 'Private gains are part of the gains of society.', true),
      err('Time saved has no market price, so it must be left out', 'Dropped a real benefit.', 'It can be valued, for instance by the wages for an hour.'),
      err('Both should be cut by half, as the road serves two groups', 'Used half as a cure for everything.', 'The rule of half is about new trips.'),
    ],
    why: 'Buyers pay more for a flat from which they reach work faster. One of the two measures is enough.',
  },
  {
    stem: 'A mill will buy cotton that is now exported. The planner values it at the price that the mill pays at home, ₹ 52,000 a tonne. Abroad it brings ₹ 61,000 a tonne at the port. The way to the port costs ₹ 2,000 a tonne. What should be put right?',
    correct: 'Use ₹ 59,000: the export price at the port less the cost of getting there',
    wrong: [
      err('Leave it at ₹ 52,000, as this is what is paid', 'Took the private price for the social one.', 'The country gives up more than the mill pays.', true),
      err('Use ₹ 63,000: the export price and the cost of getting to the port', 'Added a cost that is saved.', 'Cotton that stays at home does not travel to the port.'),
      err('Use ₹ 56,500: the middle of the home price and the export price', 'Took the middle of two answers.', 'The cotton is taken from exports, so the export price counts.'),
    ],
    why: 'If the mill were not built, the tonne would earn ₹ 61,000, and ₹ 2,000 of transport would be used for it. The country loses ₹ 59,000.',
  },
  {
    stem: 'A report on a coal mine names the dust in the villages in its text. In the table, the line “dust” reads “nil, as no market price exists”. What is the best way to improve it?',
    correct: 'Estimate the harm, for instance from doctors’ bills and lost days of work',
    wrong: [
      err('Leave the line out, as a figure without a market cannot be right', 'Took “not sure” for “nothing”.', 'Nil is a figure too, and it is surely the wrong one.', true),
      err('Enter the fine that the law sets for dust above the limit', 'Took a penalty for the harm.', 'A fine is a transfer, and it need not match the harm.'),
      err('Enter the profit of the mine, so that the project comes to nil', 'Fixed the result first.', 'The figure must come from the harm.'),
    ],
    why: 'Harm can be valued by what it costs to repair, to avoid or to bear. If the figure is rough, the report can show how large it may become before the project fails.',
  },
  {
    stem: 'A State planner values foreign machines at the border price and raises it by a 12% premium for foreign exchange. The exports of the same project stand at the market rate of exchange. What follows?',
    correct: 'The project looks worse than it is, as its exports need the premium too',
    wrong: [
      err('Nothing, as the premium is meant to hold imports back', 'Took a value for a tax.', 'The premium says what foreign exchange is worth, in both directions.', true),
      err('The project looks better than it is, as the machines are too dear', 'Turned the effect round.', 'Dearer machines lower the result.'),
      err('Nothing, as exports are paid for by people in other countries', 'Saw who pays, not what the country gets.', 'The dollars that come in are as scarce as those that go out.'),
    ],
    why: 'A shadow exchange rate belongs to every flow in foreign exchange.',
  },
  {
    stem: 'A planner discounts the social flows of an irrigation canal at 15%, “because the contractor’s bank asks for 15%”. The flows run for 40 years, at constant prices. What is the main objection?',
    correct: 'The rate of a lender is not the social rate of discount',
    wrong: [
      err('There is none, as money always costs what the bank asks', 'Took a private rate for a social one.', 'Later harvests also feed people who have no say at the bank.', true),
      err('The flows of a canal should not be discounted at all', 'Went to the other end.', 'Society too prefers a benefit now, and has other uses for its money.'),
      err('The rate should be higher, as 40 years is a long time', 'Mixed up length and rate.', 'The length is in the number of years.'),
    ],
    why: 'At 15%, a harvest in year 30 counts for almost nothing. The rate should come from social time preference or from what other projects bring to society, in real terms.',
  },
  {
    stem: 'A road report says: “Traffic will grow from 1,000 to 1,600 lorries a day, so the road brings 600 new trips.” Growth to 1,300 was expected without the road. What must be changed?',
    correct: 'Count 300 new trips: compare with the road and without it',
    wrong: [
      err('Nothing, as 1,600 less 1,000 is 600', 'Compared before and after.', 'Half of the growth would have come anyway.', true),
      err('Count 1,600 new trips, as all lorries use the new road', 'Took all traffic for new traffic.', 'Trips that would be made anyway gain the full saving, but are not new.'),
      err('Count none, as lorries that come from other roads are not new', 'Dropped the whole effect.', 'The report speaks of growth caused by the road as well.'),
    ],
    why: 'The 1,300 trips that would come anyway gain the full fall in cost. The 300 new ones gain about half of it.',
  },
  {
    stem: 'A sponge iron plant takes power from a grid with no spare capacity. Small workshops will be cut off for hours. The planner enters the power at the cost of making it, ₹ 4 a unit. The workshops would pay ₹ 11 a unit to keep it. What is right?',
    correct: '₹ 11, as the power is taken from other users',
    wrong: [
      err('₹ 4, as this is what it costs to make the power', 'Used the rule for extra supply.', 'No extra unit is made. Others go without.', true),
      err('₹ 7, as this is the loss of the workshops', 'Took off a cost that is not saved.', 'The power is produced in any case. What is lost is its use, worth ₹ 11.'),
      err('₹ 15, as both the cost and the loss count', 'Added two answers to one question.', 'The cost of making the power is the same with and without the plant.'),
    ],
    why: 'An input counts by where it comes from. Taken from others: what they would have paid. Produced in addition: what it costs to make.',
  },
  {
    stem: 'A park is appraised with income weights of 3 for the poorest group and 0.2 for the richest. With weights of 1, the project loses ₹ 5 crore. With these weights it gains ₹ 2 crore. The report shows only the gain. What is missing?',
    correct: 'The result without weights, and the reasons for the weights chosen',
    wrong: [
      err('Nothing, as a social appraisal has to use weights', 'Took one method for the only one.', 'Readers must see how much of the result comes from the weights.', true),
      err('The weights must go, as each rupee has to count the same', 'Turned a judgement into a rule.', 'Weights are allowed. They only have to be open to view.'),
      err('The weight of the poor should be raised until the gain is safe', 'Bent the weights to the wish.', 'Weights are set before the result is known.'),
    ],
    why: 'The project is a costly way to help poor people. A reader may ask whether the same ₹ 5 crore could do more for them in another way.',
  },
  {
    stem: 'A tannery pays ₹ 30 lakh a year to farmers whose wells turned salty. The harvest lost is worth ₹ 30 lakh a year. The social statement shows both sums as costs. Is this right?',
    correct: 'No, only the lost harvest is a cost. The payment is a transfer',
    wrong: [
      err('Yes, as the firm pays one sum and the farmers lose the other', 'Counted one loss twice.', 'The payment makes up for the loss and moves it from the farmers to the firm.', true),
      err('No, neither is a cost, as the farmers are paid in full', 'Let the payment wipe out the loss.', 'The harvest is still missing in the country.'),
      err('No, only the payment is a cost, as it is paid in money', 'Kept the right sum for the wrong reason.', 'If the firm paid nothing, the country would lose just as much.'),
    ],
    why: 'Who bears the loss is a matter of distribution. How large it is does not depend on the payment.',
  },
  {
    stem: 'A shipyard is appraised by the Little-Mirrlees approach. Steel stands at its border price. The local transport stands at its market price. The analyst adds up the two. What is wrong?',
    correct: 'Two price levels are mixed: transport needs a conversion factor',
    wrong: [
      err('Nothing, as local transport is never traded abroad', 'Took “not traded” for “needs no change”.', 'Just because it is not traded, it has to be converted.', true),
      err('The steel should stand at its market price as well', 'Chose the wrong level for the approach.', 'This approach works with border prices.'),
      err('The transport should be raised by the shadow exchange rate', 'Moved it the wrong way.', 'Home goods are brought down to border prices, as a rule with a factor below 1.'),
    ],
    why: 'In this approach every rupee must be a rupee at border prices. Fuel, labour and the rest of the transport cost each get their factor.',
  },
  {
    stem: 'A liquor plant has a social net present value of ₹ 12 crore at shadow prices, with the output valued at what drinkers pay. The planner stops there and calls the project good for society. Which step of the UNIDO approach has been left out that matters most here?',
    correct: 'The last one, as liquor is a demerit good',
    wrong: [
      err('The first one, as the bills of the firm are not shown', 'Looked back instead of forward.', 'The result at shadow prices rests on it already.', true),
      err('The second one, as shadow prices were not used', 'Misread the case.', 'The figure is at shadow prices.'),
      err('None, as what buyers pay always shows the worth to society', 'Left out goods that society judges by itself.', 'For some goods, the wish of the buyer is not the last word.'),
    ],
    why: 'In the fifth stage, the output of demerit goods is marked down and that of merit goods is marked up.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'A bus line to hill villages has a private NPV of −₹ 3 crore. At shadow prices, its social NPV is ₹ 5 crore. No operator wants to run it. The State can pay a yearly grant. What should be advised?',
    correct: 'Pay the smallest grant with which an operator breaks even',
    wrong: [
      err('Drop the line, as a project that loses money is a burden for all', 'Let the private result decide.', 'The country gains more than it gives up.', true),
      err('Pay a grant of ₹ 5 crore, as this is what the line is worth to society', 'Took the gain for the need.', 'About ₹ 3 crore in present value is enough. More would be a gift.'),
      err('Order an operator to run it without a grant, as society gains', 'Let one firm pay for the gain of all.', 'It would run at a loss until it has to stop.'),
    ],
    why: 'The social result says that the line should exist. The private one says what it takes for someone to run it.',
  },
  {
    stem: 'A chemical works has a private NPV of ₹ 9 crore. The harm to a river is worth ₹ 14 crore in present value. A filter for ₹ 4 crore would remove nine tenths of it. All other prices are right. What is best for society?',
    correct: 'Build it with the filter: the social NPV is then about ₹ 3.6 crore',
    wrong: [
      err('Do not build it: ₹ 9 crore less ₹ 14 crore is below nil', 'Judged only one version of the project.', 'With a filter, most of the harm goes away.', true),
      err('Build it as it is: ₹ 9 crore of profit is certain, the harm is only an estimate', 'Left the harm out because it is not sure.', 'An estimate of ₹ 14 crore cannot be read as nil.'),
      err('Build it as it is and let the State clean the river later', 'Moved the cost to others.', 'Someone in the country pays in any case.'),
    ],
    why: '9 − 4 − 1.4 = 3.6. A good appraisal also looks for a better version, and not only for a yes or a no.',
  },
  {
    stem: 'Two sites are open for a food plant. Site 1 has a social NPV of ₹ 20 crore, and most gains go to well-off traders. Site 2 has ₹ 18 crore, and most gains go to a poor district. The board of a State company asks what to report. What is best?',
    correct: 'Show both totals, and who gains at each of the two sites',
    wrong: [
      err('Site 1 only, as the higher social NPV settles the matter', 'Hid a choice that others have to make.', 'Without weights, the total does not show who gains.', true),
      err('Site 2 only, as a poor district must always come first', 'Turned a wish into a rule.', 'The board should see that this costs ₹ 2 crore.'),
      err('Neither, as the two totals lie too close together', 'Took a close race for no result.', 'Both sites add a lot. One of them should be built.'),
    ],
    why: 'A small extra weight for the poor district is enough to change the order, and the report can say how small. Whether to give it is a matter for those who answer to the public.',
  },
  {
    stem: 'A city can build a flyover now for ₹ 80 crore. Social NPV: ₹ 6 crore. The analyst has valued time saved at the full wage, although most drivers are on their way to shops and friends. With half the wage, the NPV is −₹ 15 crore. What do you advise?',
    correct: 'Wait: the value of time decides, and needs a closer look',
    wrong: [
      err('Build, as ₹ 6 crore is the figure that the report gives', 'Took the first figure for the truth.', 'One doubtful value turns the result round.', true),
      err('Build, as time is money and can never be valued too high', 'Used a saying as a proof.', 'Free time is usually valued well below the wage.'),
      err('Drop it for good, as time saved has no market price', 'Threw out a real benefit.', 'It has a value. The question is how high it is.'),
    ],
    why: 'When a value is uncertain, show the result for a range of it. Here a survey of what drivers would pay may cost little beside ₹ 80 crore.',
  },
  {
    stem: 'A firm wants a customs duty of 40% on the goods that its new plant would make. With the duty its NPV is ₹ 25 crore. At border prices the plant has an NPV of −₹ 18 crore. What should the ministry conclude?',
    correct: 'The country would lose: the profit comes from its own buyers',
    wrong: [
      err('The plant is worth ₹ 25 crore to the country, as it saves imports', 'Took a private gain for a social one.', 'Imports cost less than what it takes to make the goods at home.', true),
      err('The plant is worth ₹ 7 crore to the country: 25 less 18', 'Mixed two answers to two questions.', 'The figure at border prices is the social one, before other effects.'),
      err('The duty has no bearing, as a duty is a transfer', 'Used a true rule and drew no conclusion.', 'Because it is a transfer, it cannot make a poor project good.'),
    ],
    why: 'A duty raises the price at home above the border price. The profit of the firm then comes out of the pockets of buyers.',
  },
  {
    stem: 'A dam will move 900 families. The social NPV is ₹ 60 crore. The plan sets aside ₹ 9 crore for new homes, and the families say that they need ₹ 24 crore to live as well as before. The social statement has used ₹ 9 crore as their loss. What should be done first?',
    correct: 'Correct the loss to ₹ 24 crore, and plan to pay it in full',
    wrong: [
      err('Go on as planned, as ₹ 60 crore is far more than their loss', 'Let some people pay for the gain of others.', 'The gain is large enough to leave no one worse off.', true),
      err('Stop the dam, as no one may be made to move', 'Used one effect as a veto.', 'With fair payment, the country and the families can both gain.'),
      err('Leave the statement as it is, as the payment is a transfer', 'Mixed up the payment and the loss.', 'The payment is a transfer, but the loss of the families is real.'),
    ],
    why: 'The social NPV falls to ₹ 45 crore. The loss counts at what the people themselves lose, if the sum holds up to a check. That those who gain could pay is not enough: the plan should say who will.',
  },
  {
    stem: 'A lender appraises a paper mill. Financial NPV: ₹ 11 crore. The shadow price of wood is far above the price that the State forest charges. The social NPV is −₹ 8 crore. What is the strongest advice to the State?',
    correct: 'Charge the full worth of the wood, and see if the mill still pays',
    wrong: [
      err('Let the mill build, as a financial NPV above nil creates wealth', 'Looked at the firm only.', 'The wealth comes out of the forest, at too low a price.', true),
      err('Give the mill a grant, so that the social NPV rises above nil', 'Took a transfer for a benefit.', 'A grant changes nothing in the social NPV.'),
      err('Forbid paper mills, as they all use wood', 'Went from one case to all.', 'Others may use waste paper or grow their own wood.'),
    ],
    why: 'The gap between the two results comes from one wrong price. If the price is put right, the private choice will follow the social one.',
  },
  {
    stem: 'An analyst finds a social NPV of ₹ 0.4 crore for a project of ₹ 90 crore, after 30 estimates and four sets of weights. The minister asks: “So it is good for the country, yes or no?” What is an honest answer?',
    correct: 'About even, and these are the values that would tip it',
    wrong: [
      err('Yes, as the social NPV is above nil', 'Read a rough figure to the last rupee.', 'A small change in one estimate turns the sign.', true),
      err('No, as a social NPV should be at least 10% of the outlay', 'Made up a limit.', 'There is no such rule.'),
      err('No one can say, as all the values are estimates', 'Gave up a useful result.', 'The analysis shows what the answer depends on.'),
    ],
    why: 'A social appraisal is an aid to a decision. When it is close, the most useful part is the list of values that matter.',
  },
  {
    stem: 'A State can fund only one of two projects this year, each as a whole. The clinic costs ₹ 10 crore, with a social NPV of ₹ 6 crore. The ring road costs ₹ 30 crore, with a social NPV of ₹ 9 crore. The budget is ₹ 30 crore, and other sound projects, with ₹ 0.25 of social NPV for each rupee, could use what is left. What is best?',
    correct: 'The clinic and other projects: ₹ 11 crore in all',
    wrong: [
      err('The ring road, as ₹ 9 crore is more than ₹ 6 crore', 'Forgot what the rest of the money can do.', 'The clinic leaves ₹ 20 crore free.', true),
      err('The clinic, as health always comes before roads', 'Decided by the kind of project.', 'The choice is right, but only the figures show it.'),
      err('Both at half their size, so that no one is left out', 'Split projects that come only as a whole.', 'Half a clinic heals no one.'),
    ],
    why: '6 + 20 × 0.25 = 11. When public money is short, it should go where each rupee brings most, as in capital rationing.',
  },
  {
    stem: 'A cement firm plans a kiln with a private NPV of ₹ 40 crore. No law asks for a social appraisal. A quick study shows dust in three villages and a new road that the villages would like to use. The finance head says: “Not our business.” What is the best reply?',
    correct: 'It is: protest or new rules can stop the kiln later on',
    wrong: [
      err('Right: a firm answers to its owners and to the law only', 'Overlooked what the owners can lose.', 'A kiln that stands still for a year costs them more than a filter.', true),
      err('Wrong: a firm must always choose the highest social NPV', 'Gave the firm the task of the State.', 'It should know its effects, but it has its own aim too.'),
      err('Right: such studies only give ideas to those who want to protest', 'Hoped that no one will notice.', 'The villages will see the dust without a study.'),
    ],
    why: 'Private firms use social appraisal to see risks early and to win support. Small changes cost little now and much later. Opening the road to the villages may be a cheap way to do so.',
  },
  {
    stem: 'A forest project costs ₹ 5 crore now and brings timber and clean water worth ₹ 60 crore in 40 years. At 9% its NPV is about −₹ 3.1 crore, at 5% about ₹ 3.5 crore. Two offices use these two rates. What should the report say?',
    correct: 'Show both, and the rate at which the project breaks even',
    wrong: [
      err('Use 7%, the middle of the two rates, and give one figure', 'Hid the dispute in an average.', 'The reader would not see that the rate decides.', true),
      err('Use 9%, as a higher rate is always the safer choice', 'Called one view safe.', 'A high rate puts the loss on people who live later.'),
      err('Use no rate, as ₹ 60 crore is twelve times ₹ 5 crore', 'Left time out.', '40 years of waiting have a cost for society too.'),
    ],
    why: 'It breaks even at a little over 6%, as 1.064 to the power of 40 is about 12. For long projects the rate is the main question, so it should be put openly.',
  },
  {
    stem: 'A food park would hire 5,000 people from a district with much idle labour. The planner has set the shadow wage at nil, “as they do nothing today”. The project is then just above nil. What should you check first?',
    correct: 'What these people do today, as farm help and care have a value',
    wrong: [
      err('Nothing: people without paid work give up nothing when they are hired', 'Took “no wage” for “no output”.', 'Harvests, repairs and care for children may suffer.', true),
      err('Whether the market wage can be used instead, as it is known for sure', 'Preferred a sure figure to a fitting one.', 'With much idle labour it is too high.'),
      err('Whether the wages can be added to the benefits, to be on the safe side', 'Took a cost for a benefit.', 'That would make a doubtful result look good.'),
    ],
    why: 'A shadow wage of nil is the lowest one possible. A project that needs it to break even would fail at any other value, so this estimate decides.',
  },
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'V06.does-it-count-for-society', conceptId: 'c2', difficulty: 'easy', cats: KINDS, items: EFFECTS, ask: 'What is this in a social cost benefit analysis?', hints: ['Is anything used up, harmed or made? Or does money only change hands?', 'Would it be the same without the project?'] }),
  matchTemplate({
    id: 'V06.match-social-terms',
    conceptId: 'c1',
    difficulty: 'easy',
    intro: 'Match each term with its meaning.',
    heads: ['Term', 'Meaning'],
    pairs: [
      ['Shadow price', 'Worth of a good to society, used where the market price misleads'],
      ['External effect', 'Gain or harm for people who are no party to the project'],
      ['Transfer payment', 'Money that changes hands while nothing is used up'],
      ['Border price', 'Price of a traded good at the port: CIF or FOB'],
      ['Shadow wage', 'What society gives up when a worker joins the project'],
      ['Merit good', 'Worth more to society than its buyers would pay'],
      ['Demerit good', 'Worth less to society than its buyers would pay'],
      ['Social rate of discount', 'Rate at which society weighs later benefits against earlier ones'],
      ['Numeraire', 'Yardstick in which all costs and benefits are stated'],
      ['Conversion factor', 'Turns the home price of a good into its border price'],
    ],
    hints: ['Is it about a price, a payment, a good or a rate?'],
  }),
  factTemplate({ id: 'V06.true-of-the-social-view', conceptId: 'c1', difficulty: 'easy', about: 'social cost benefit analysis', ask: 'either', facts: VIEW, hints: ['Think of the whole country, with the project and without it.'] }),
  classifyTemplate({ id: 'V06.stage-of-the-unido-approach', conceptId: 'c5', difficulty: 'easy', cats: STAGES, items: STEPS, ask: 'To which stage of the UNIDO approach does this belong?', hints: ['Is it about real bills, about better prices, about saving, about who gains, or about the kind of good?'] }),
  classifyTemplate({ id: 'V06.value-by-its-source', conceptId: 'c3', difficulty: 'medium', cats: SOURCES, items: INPUTS, ask: 'At which value does this input belong in the social statement?', hints: ['Where does the extra quantity come from: other users, more production, imports, or fewer exports?'] }),
  classifyTemplate({ id: 'V06.which-approach-says-so', conceptId: 'c6', difficulty: 'medium', cats: SCHOOLS, items: FEATURES, ask: 'Of which approach to social cost benefit analysis is this true?', hints: ['UNIDO: consumption, home currency, stages. Little-Mirrlees: border prices, free income of the State.'] }),
  tfTemplate({ id: 'V06.tf-transfers', conceptId: 'c2', difficulty: 'medium', facts: TRANSFERS, hints: ['Do people, goods or foreign exchange get used up?'] }),
  statementsTemplate({ id: 'V06.three-statements-on-rates-and-weights', conceptId: 'c7', difficulty: 'medium', about: 'the social rate of discount and weights', facts: RATES, hints: ['Who gains, and when?'] }),
  sceneTemplate({ id: 'V06.what-is-wrong-in-the-statement', conceptId: 'c8', difficulty: 'medium', scenes: SLIPS, hints: ['Compare the country with the project and without it.'] }),
  sceneTemplate({ id: 'V06.advice-on-a-project-for-all', conceptId: 'c1', difficulty: 'complex', scenes: ADVICE, hints: ['Whose result is each figure: that of the firm or that of society?'] }),
].map((t) => twoMarks(t as Template));
