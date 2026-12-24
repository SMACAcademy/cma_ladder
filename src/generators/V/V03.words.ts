/** V03 word templates: does the work go on, terms, chains, the old machine, leaving a project, and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V03.shared';

type K = 'once' | 'like' | 'changed' | 'fixed';
const WAYS: Record<K, Category> = {
  once: { label: 'Compare the plain net present values: nothing follows', means: 'This fits only plans after which the work or the site is given up.', chosen: 'Took it for work that ends with the plan.' },
  like: { label: 'Compare the values for each year: like machines follow without end', means: 'This fits only work that goes on with the same machines and flows.', chosen: 'Took it for an endless chain of like machines.' },
  changed: { label: 'Set out each chain purchase by purchase: the next machine will differ', means: 'This fits only a known change in price or machine at the next purchase.', chosen: 'Took it for a chain with a known change.' },
  fixed: { label: 'Compare over the fixed years of the work, with sale prices at their end', means: 'This fits only work that ends on a date known in advance, whatever machine is chosen.', chosen: 'Took it for work with a fixed last day.' },
};
const CASES: Item<K>[] = [
  item('A film team will shoot one documentary. It can hire out its camera crane for three years or for five years after that, and will then close.', 'once', 'like', 'The team closes, so no second plan follows the first.'),
  item('An inventor owns one patent. It can be used in a toy with a life of two years or in a tool with a life of six years. After either, the patent is worthless.', 'once', 'like', 'There is one patent, and no second one follows it.'),
  item('A family plans one last crop on leased land: ginger for one year or banana for three. Then the lease goes back to the owner.', 'once', 'fixed', 'The land is given up after the crop that is chosen. No date for this is set.'),
  item('A city needs street sweepers for ever. One make lasts four years, the other seven. Prices and costs are not expected to change.', 'like', 'changed', 'The work goes on, and each new machine is like the last one.'),
  item('A bakery has always used one oven. It chooses between a kind that lasts five years and one that lasts eight, both with steady prices.', 'like', 'once', 'A new oven follows each old one, at the same cost.'),
  item('A hospital has to keep one lift running. Type A lasts ten years, type B fifteen. Nothing else will change.', 'like', 'fixed', 'The need has no end, and like follows like.'),
  item('A school bus lasts three or six years, depending on the make. The school will always run one bus, and the price of buses follows general prices, which are left out.', 'like', 'changed', 'In constant prices, each new bus costs the same.'),
  item('A clinic needs a scanner for ever. The present kind lasts three years. In three years a new kind with half the running cost will come onto the market.', 'changed', 'like', 'The second machine will not be like the first, and this is known today.'),
  item('A dairy always needs one cooler. A short-lived make has to be replaced in four years, when a new law will add ₹ 2 lakh to the price of each cooler.', 'changed', 'like', 'The price of the second purchase will be higher, and the rise is known.'),
  item('A printer replaces its press every five years. The price of presses climbs by 7% a year, faster than its other costs.', 'changed', 'like', 'Each later purchase is dearer than the one before.'),
  item('A builder needs a crane for a dam that will be finished in exactly six years. One crane lasts six years, the other ten.', 'fixed', 'like', 'The work ends in six years, so the longer-lived crane is sold after six.'),
  item('A mine will be empty in eight years. It needs a pump until then: one kind lasts four years, the other twelve.', 'fixed', 'once', 'The mine sets the years. One kind is bought twice, the other is sold before its end.'),
  item('A canteen has a contract with a factory for five years that cannot be renewed. It chooses between a stove for three years and one for seven.', 'fixed', 'like', 'After five years no stove is needed, whichever one is chosen.'),
];

const LEAVING: Fact[] = [
  fact('A project should be sold if the price is above the worth of all its later flows.', 'A project should be sold if the price is above its first outlay.', 'The outlay is spent, whatever is decided now. Only later sums count.'),
  fact('A project can be worth selling even though each later year brings cash.', 'A project that still brings cash should never be sold.', 'The sale price may be worth more than all this cash.'),
  fact('The chance to sell a project can add to its value and never takes value away.', 'The chance to sell a project lowers its value.', 'The owner need not sell, and will do so only if it helps.'),
  fact('A plan with a negative NPV over its full life can still pay if it is sold in time.', 'A plan with a negative NPV over its full life can never pay.', 'An early sale may avoid poor late years and bring in a better price.'),
  fact('The sale price in the comparison is the sum left after tax and the costs of the sale.', 'The sale price in the comparison is the list price of the machines when new.', 'Only cash that the firm really receives can be set against flows.'),
  fact('If a sale also sets working capital free, that cash belongs to the value of leaving.', 'If a sale also sets working capital free, that cash is left out, as it was paid in earlier.', 'It comes back sooner than it would if the project ran on.'),
  fact('Money paid to workers who must go lowers the value of leaving.', 'Money paid to workers who must go has no effect on the value of leaving.', 'It is paid because of the decision to leave.'),
  fact('The more the future is in doubt, the more the chance to leave is worth.', 'The chance to leave is worth most if the future is certain.', 'It protects against poor outcomes and keeps the good ones.'),
  fact('The value of leaving changes over time, so the test has to be made again.', 'The value of leaving is settled once, on the day of the outlay.', 'Prices and expected flows change from year to year.'),
  fact('Even if a sale beats running to the end, waiting one more year may be better still.', 'If a sale beats running to the end, it should be made at once.', 'The best later year has to be compared too, and not only the last one.'),
  fact('A loss in the books on a sale does not by itself speak against the sale.', 'A sale below the book value always harms the owners.', 'The book value is no cash. The price and the flows given up decide.'),
  fact('Machines that many firms can use make it cheaper to leave a project.', 'Machines that only one firm can use make it cheaper to leave a project.', 'They find a buyer more easily, and at a better price.'),
];

const CHAIN: Fact[] = [
  fact('The best cycle for an endless chain has the lowest yearly cost.', 'The best cycle for an endless chain has the lowest cost in total.', 'A short cycle costs less in total simply because it is short.'),
  fact('In an endless chain of like projects, the best life can be shorter than for a single project.', 'In an endless chain of like projects, the best life is always the longest possible.', 'By selling sooner, the owner can start the next one sooner.'),
  fact('Two projects with lives of 4 and 6 years can be compared over 12 years.', 'Two projects with lives of 4 and 6 years can be compared over 10 years.', 'Both chains then end on the same day: three times 4 and twice 6.'),
  fact('Equal yearly values and a common span of years lead to the same choice if like follows like.', 'Equal yearly values and a common span of years can lead to different choices even if like follows like.', 'Both assume the same endless repetition.'),
  fact('If prices of machines rise faster than running costs, a longer-lasting machine gains.', 'If prices of machines rise faster than running costs, a longer-lasting machine loses.', 'It puts off the dearer purchase.'),
  fact('An equal yearly value rests on the assumption that the project can be repeated.', 'An equal yearly value needs no assumption about what follows the project.', 'If nothing follows, the plain net present value decides.'),
  fact('Rising running costs speak for a shorter cycle.', 'Rising running costs speak for a longer cycle.', 'The later years of an old machine become dear.'),
  fact('A sale price that falls sharply in the first year speaks for a longer cycle.', 'A sale price that falls sharply in the first year speaks for a new machine every year.', 'Each new machine brings this fall in price with it.'),
  fact('If work ends after six years, a ten-year machine is counted with its sale price after six.', 'If work ends after six years, a ten-year machine is counted with its costs for all ten.', 'The last four years serve no purpose there.'),
  fact('The yearly cost of a cycle has to include the price of the machine, spread with interest.', 'The yearly cost of a cycle has to include the price of the machine, divided by its years.', 'Money in the machine costs interest, and a plain division leaves it out.'),
  fact('An endless chain is worth its equal yearly value divided by the cost of capital.', 'An endless chain is worth its equal yearly value times the cost of capital.', 'A yearly sum without end is valued in this way.'),
  fact('If the rate at which money costs goes up, a costly long-lived machine loses ground.', 'If the rate at which money costs goes up, a costly long-lived machine gains ground.', 'It ties up more money for longer.'),
];

const OLD: Fact[] = [
  fact('Keeping an old machine costs the firm the price it could get for it today.', 'Keeping an old machine costs the firm the price it once paid for it.', 'By staying with it, the firm gives up the sale.'),
  fact('An old machine is compared with the yearly cost of the new one, and not with its price.', 'An old machine for one year is compared with the full price of the new one.', 'The new one serves for many years, the old one for the year in question.'),
  fact('If the next year of an old machine is dear, a cheap year after it can still justify keeping it.', 'If the next year of an old machine is dear, it must always be replaced at once.', 'A repair may be paid once and serve for several years.'),
  fact('A machine can be ripe for replacement although it still works well.', 'A machine should be replaced only when it no longer works.', 'What counts is its yearly cost against that of a new one.'),
  fact('A large repair just paid for is no reason to keep the machine.', 'A large repair just paid for is a reason to keep the machine.', 'The money is spent either way. Only what the machine will cost from now on counts.'),
  fact('If a much better model is expected next year, waiting can be worth more than today’s test shows.', 'If a much better model is expected next year, the old machine must be replaced today.', 'A purchase today ties the firm to the present model.'),
  fact('The interest on the sale price given up is a cost of keeping the old machine.', 'The interest on the sale price given up can be left out, as nobody pays it.', 'The firm waits for its money, and money has a price.'),
  fact('The loss in the books on the sale of an old machine counts only through its tax.', 'The loss in the books on the sale of an old machine is added to the price of the new one.', 'The loss itself is no cash. It may lower the tax.'),
  fact('An old machine is compared year by year, since its costs change with age.', 'An old machine is best compared by the average of all its past costs.', 'Past costs are gone, and each further year has a cost of its own.'),
  fact('If a new machine costs less a year than any further year of the old one, replace now.', 'If a new machine costs less a year than any further year of the old one, wait until the old one breaks down.', 'Each further year with the old one would cost more.'),
  fact('A higher sale price for the old machine today speaks for replacing it now.', 'A higher sale price for the old machine today speaks for keeping it.', 'Keeping it means giving up this price.'),
  fact('With an old machine, the sale prices of both today and next year matter.', 'With an old machine, only the sale price of today matters.', 'What the year costs in value is the difference between the two, with interest.'),
];

const PAIRS: [string, string][] = [
  ['Equivalent annual value', 'Equal yearly sum with the same worth today as the whole project'],
  ['Replacement chain', 'Like machines bought one after the other to serve the same work'],
  ['Economic life', 'Number of years at which the yearly cost is lowest'],
  ['Physical life', 'Number of years for which a machine can work at all'],
  ['Common life', 'Shortest span of years into which whole cycles of both machines fit'],
  ['Abandonment value', 'Cash that a project brings if it is given up now'],
  ['Study period', 'Fixed span of years over which all plans are compared'],
  ['Old machine in place', 'The choice whose cost starts with the sale price given up today'],
  ['Highest price for a new machine', 'Price at which its yearly cost equals that of the present one'],
  ['Cycle', 'Time from the purchase of one machine to the purchase of the next'],
  ['Guaranteed buy-back', 'Promise that puts a floor under the value of a project'],
];

const ADVICE: Scene[] = [
  {
    stem: 'A caterer rents a hall that will be pulled down in four years, and will then stop work. Oven A costs ₹ 4 lakh and lasts four years. Oven B costs ₹ 6 lakh and lasts eight. Both run at the same cost, and nobody buys used ovens. The caterer wants B for its lower yearly cost. What do you say?',
    correct: 'Compare both over four years: B is then paid for years without use',
    wrong: [
      err('Take B: the lower cost for each year always decides', 'Used a rule for work that goes on.', 'Half of the life of B would be thrown away after four years.', true),
      err('Compare both over eight years, with two ovens of kind A in a row', 'Built a chain for work that ends.', 'After four years there is no hall and no caterer.'),
      err('Take A: a machine with a shorter life is always the safer choice', 'Made up a rule.', 'If the work went on, B could be the better one.'),
    ],
    why: 'The work ends after four years. The years after that bring nothing, so the yearly cost of B is not the true one.',
  },
  {
    stem: 'A laundry spent ₹ 3 lakh on repairs to its old boiler last month. A test now shows that each further year with it costs ₹ 9 lakh, while a new one costs ₹ 7 lakh a year. The owner says: “We cannot scrap it after such a repair.” What is right?',
    correct: 'Replace it now, as the repair is paid whatever is done next',
    wrong: [
      err('Keep it until the ₹ 3 lakh have been earned back', 'Let money already spent decide.', 'Each year of waiting costs ₹ 2 lakh more, and the ₹ 3 lakh do not come back.', true),
      err('Keep it, as ₹ 7 lakh and a third of ₹ 3 lakh come close to ₹ 9 lakh', 'Charged the repair to the new boiler.', 'The repair is paid in both cases.'),
      err('Replace it, as a boiler should be replaced after every large repair', 'Gave the right step for a wrong reason.', 'A repair can also give cheap years. Here the coming years cost too much.'),
    ],
    why: 'Only the coming years count: ₹ 9 lakh against ₹ 7 lakh for each year.',
  },
  {
    stem: 'A cinema is worth ₹ 80 lakh if it runs to the end of its lease. A shop chain offers ₹ 95 lakh today. The cinema cost ₹ 1.4 crore. The director refuses to “sell at a loss”. What do you advise?',
    correct: 'Sell, unless waiting for a later sale is worth even more',
    wrong: [
      err('Refuse, as the price is ₹ 45 lakh below the cost', 'Measured the offer against the first outlay.', 'The ₹ 1.4 crore are spent. Running on is worth only ₹ 80 lakh.', true),
      err('Refuse, as a cinema that brings cash each year should run on', 'Overlooked what the cash is worth.', 'All of it together is worth ₹ 80 lakh today.'),
      err('Sell only if the offer reaches the sum of cost and later flows', 'Added what is spent to what is still to come.', 'The offer has to beat the later flows alone.'),
    ],
    why: 'The offer is ₹ 15 lakh above the worth of running on. One more question is open: whether next year’s offer could be better still.',
  },
  {
    stem: 'A firm always needs a compressor. Model S lasts three years, model L five. The manager compares the costs in money of today, ₹ 9 lakh for S and ₹ 13 lakh for L, and picks S. Money costs 10%, with annuity factors of 2.487 and 3.791. What is right?',
    correct: 'Pick L: it costs ₹ 3.43 lakh a year, and S ₹ 3.62 lakh',
    wrong: [
      err('Pick S: it costs ₹ 4 lakh less in money of today', 'Compared three years with five.', 'S has to be bought again two years earlier.', true),
      err('Pick S: it costs ₹ 3.00 lakh a year, and L costs ₹ 2.60 lakh', 'Divided by the years, and then took the dearer one.', 'Divide by the annuity factor, and take the lower yearly cost.'),
      err('Pick either: both have to be replaced again and again', 'Took repetition for equality.', 'The yearly costs differ, and the difference returns every year.'),
    ],
    why: '9 ÷ 2.487 = 3.62 and 13 ÷ 3.791 = 3.43, in lakh for each year.',
  },
  {
    stem: 'An old bus needs an engine for ₹ 4 lakh this year and will then run cheaply for three years. The next year alone costs more than a new bus does in a year. The transport head therefore wants a new bus. What is missing?',
    correct: 'The cheap years after the repair, which belong to the plan',
    wrong: [
      err('Nothing: the next year decides whether an old machine stays', 'Stopped at the first dear year.', 'The engine is paid once and serves for four years.', true),
      err('The price that was paid for the old bus', 'Brought in a sum that is spent.', 'It is the same in both cases.'),
      err('The average cost of the old bus since it was bought', 'Looked back and not forward.', 'Past costs cannot be changed any more.'),
    ],
    why: 'The test of one year is safe only if each later year costs more than the one before.',
  },
  {
    stem: 'A gym runs at a small profit. Its rooms could be let to a bank for more than the gym earns in cash. The owner says: “We make a profit, so we stay.” What do you say?',
    correct: 'Let the rooms: the rent given up is more than the gym earns',
    wrong: [
      err('Stay: only a project with losses should be given up', 'Took profit for the test.', 'The rooms have a better use, and staying costs that rent.', true),
      err('Stay: the rent is no income of the gym', 'Left out what is given up.', 'The owner could have it instead of the gym’s cash.'),
      err('Let the rooms, but only once the machines are written off', 'Waited for the books.', 'Depreciation is no cash. Waiting costs rent.'),
    ],
    why: 'Leaving a project is worth whatever its assets bring elsewhere, and that includes rent.',
  },
  {
    stem: 'A supplier of a new machine offers to buy it back after two years for ₹ 6 lakh, if the customer wishes. Without this promise, a used one would bring ₹ 6 lakh if the trade does well, and ₹ 1 lakh if it does badly. What is the promise worth to the customer?',
    correct: 'Something above nil, as it helps in bad times and binds nobody',
    wrong: [
      err('Nothing, as the machine is expected to be kept for longer', 'Overlooked the bad case.', 'If the trade does badly, the promise saves ₹ 5 lakh.', true),
      err('₹ 6 lakh in money of today, as this is the sum promised', 'Counted the whole price.', 'A used machine has some worth without the promise too.'),
      err('Less than nil, as the customer has to give the machine up', 'Took a right for a duty.', 'The customer may keep it.'),
    ],
    why: 'It is worth the chance of bad times × ₹ 5 lakh, brought to today.',
  },
  {
    stem: 'A teak farm can cut after 10 or 14 years. For one planting, 14 years give the higher net present value. The owner will plant again after each cutting, for ever. Which test should be made?',
    correct: 'The equal yearly value, as an early cut lets the next trees start',
    wrong: [
      err('None: the higher net present value has already settled the matter', 'Treated the chain as a single planting.', 'With 14 years, each later planting has to wait four years longer.', true),
      err('The total weight of wood after 14 years', 'Counted goods and not money.', 'Later wood is worth less today, and it keeps the land busy.'),
      err('The internal rate of return of the last four years only', 'Judged the wait without the land.', 'It leaves out what the next planting would earn in those years.'),
    ],
    why: 'In a chain, each year on the land has a price: the start of the next planting.',
  },
  {
    stem: 'A town compares pumps with lives of 4 and 6 years by equal yearly costs. The engineer knows that pumps of a far cheaper kind will be on sale in four years. How does this change the comparison?',
    correct: 'It favours the 4-year pump, which lets the town change sooner',
    wrong: [
      err('Not at all, as equal yearly costs cover every possible case', 'Overlooked the assumption behind the measure.', 'It assumes that like follows like, and this is known to be wrong here.', true),
      err('It favours the 6-year pump, which puts off the next purchase', 'Used the rule for rising prices.', 'Here the next purchase will be cheaper, so an early one is welcome.'),
      err('It rules out both pumps, so the town has to wait four years', 'Forgot that water is needed now.', 'The town needs a pump in the meantime.'),
    ],
    why: 'The chain should be set out purchase by purchase, with the cheaper pump in it from year 4 on.',
  },
  {
    stem: 'A mall shop has a negative net present value over its lease of six years. The poor years are the last three. The landlord would take the rooms back at the end of any year without a fee. What should the planner do before turning the shop down?',
    correct: 'Work out the value for a stay of one, two, three years and so on',
    wrong: [
      err('Nothing: a negative value over the lease settles the matter', 'Tested one length of stay only.', 'Without the poor years, the value may be above nil.', true),
      err('Lower the cost of capital, as a short stay is less risky', 'Changed the rate to fit the wish.', 'The flows change with the stay. That has to be worked out first.'),
      err('Leave the poor years out and keep the sale prices of year 6', 'Mixed two plans.', 'Whoever leaves after three years gets the sale prices of year 3.'),
    ],
    why: 'The right to leave belongs to the project. The best stay decides whether it pays.',
  },
  {
    stem: 'Two machines do the same work without end. By equal yearly cost, X beats Y by ₹ 200 a year out of ₹ 4 lakh. X lasts nine years, Y three. The firm’s products change quickly. What would you point out to the board?',
    correct: 'Costs are as good as equal, and Y leaves the firm free to change',
    wrong: [
      err('X must be bought, as its yearly cost is lower than that of Y', 'Let a tiny difference decide.', '₹ 200 is less than any error in the figures, while nine years are a long time here.', true),
      err('Y must be bought, as its price will be lower', 'Judged by the price alone.', 'Yearly costs already contain the price.'),
      err('Both should be bought, so that the risk is shared', 'Doubled the cost.', 'One machine does the work.'),
    ],
    why: 'Where figures are close, freedom to change is a good reason, and it should be named as such.',
  },
  {
    stem: 'A taxi firm replaces cars every six years. Its table shows yearly costs of ₹ 2.9 lakh for four years, ₹ 2.7 lakh for five and ₹ 3.1 lakh for six. The accountant defends six years, as a car then “costs less per kilometre of its long life”. What do you advise?',
    correct: 'Go over to five years, which saves ₹ 0.4 lakh a car each year',
    wrong: [
      err('Stay with six years, as the price is spread over more of them', 'Looked at the price alone.', 'Repairs and the lower sale price outweigh this in year 6.', true),
      err('Go over to four years, as young cars need fewer repairs', 'Looked at repairs alone.', 'With four years, the fall in the price of new cars weighs more.'),
      err('Stay with six years until the next car breaks down', 'Put off a clear choice.', 'Each year of delay costs ₹ 0.4 lakh for each car.'),
    ],
    why: 'The yearly cost holds price, repairs and sale together, and it is lowest at five years.',
  },
];

const words: Template[] = [
  classifyTemplate({ id: 'V03.which-comparison-fits', conceptId: 'c1', difficulty: 'easy', cats: WAYS, items: CASES, ask: 'Which comparison fits?', hints: ['What happens on the day after the first machine or plan has ended?'] }) as Template,
  matchTemplate({ id: 'V03.match-life-terms', conceptId: 'c2', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: PAIRS, hints: ['Start with the one you are sure of.'] }) as Template,
  factTemplate({ id: 'V03.true-of-leaving-a-project', conceptId: 'c6', difficulty: 'easy', about: 'selling a project before its end', facts: LEAVING, hints: ['Which sums still change with the decision?'] }) as Template,
  statementsTemplate({ id: 'V03.three-statements-on-chains', conceptId: 'c3', difficulty: 'medium', about: 'machines and projects that are repeated', facts: CHAIN, hints: ['What does a year more or less mean for the next one in the chain?'] }) as Template,
  tfTemplate({ id: 'V03.tf-old-machine', conceptId: 'c5', difficulty: 'medium', facts: OLD, hints: ['Look forward from today, and count what is given up.'] }) as Template,
  sceneTemplate({ id: 'V03.advice-on-lives-and-exits', conceptId: 'c1', difficulty: 'complex', scenes: ADVICE, hints: ['Does the work go on, and which sums are still open?'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
