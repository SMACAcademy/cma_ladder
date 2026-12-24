/** K24 word templates: the three core measures (c1), the five steps (c2), minutes at the bottleneck (c3), wandering bottlenecks (c5, c6), and the limits of throughput accounting (c7). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './K22.shared';

type Core = 'cut' | 'investment' | 'expense' | 'out';
const core = classifyTemplate<Core>({
  id: 'K24.where-does-it-belong',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    cut: { label: 'Taken off sales to find throughput', means: 'It is totally variable: it is paid only because this unit is made or sold.' },
    investment: { label: 'Investment', means: 'It is money tied up in things that the firm still owns.' },
    expense: { label: 'Operating expense', means: 'It is spent to keep the firm running, whether one unit more is made or not.' },
    out: { label: 'None of the three', means: 'It is no money that is spent or tied up. It is only a figure worked out in the books or a wish.' },
  },
  ask: 'Where does this item belong in throughput accounting?',
  hints: ['Would it end with one unit fewer? Is it tied up in something? Or is it spent to keep the place running?'],
  items: [
    item('Cloth for a shirt', 'cut', 'investment', 'One shirt fewer needs less cloth.'),
    item('A commission of 5% that a seller gets on each sale', 'cut', 'expense', 'It is due only if the unit is sold.'),
    item('Pay of sewers who get ₹ 12 for each shirt and nothing else', 'cut', 'expense', 'Pay that rests on pieces alone ends with the piece.'),
    item('Freight paid to a carrier for each parcel', 'cut', 'expense', 'No parcel, no freight.'),
    item('Cloth that lies in the store', 'investment', 'cut', 'It lowers throughput only when shirts are sold. Until then money is tied up in it.'),
    item('Sewing machines that belong to the firm', 'investment', 'expense', 'The money is tied up in them.'),
    item('Finished shirts that are not sold', 'investment', 'cut', 'They are stock, valued at the cost of their material.'),
    item('The factory building, owned by the firm', 'investment', 'expense', 'It is property in which money is tied up.'),
    item('Monthly pay of the cutters', 'expense', 'cut', 'It is the same if a few shirts more or fewer are cut.'),
    item('Rent of the shop', 'expense', 'investment', 'It is paid to keep the firm running.'),
    item('Pay of the works manager', 'expense', 'cut', 'It does not move with single units.'),
    item('Property tax and insurance of the year', 'expense', 'investment', 'They are spent, not tied up.'),
    item('Overhead charged to a shirt at 200% of wages', 'out', 'cut', 'It is a share worked out in the books. Not a rupee is paid because of it.'),
    item('Contribution that a shirt lost by a rival might have brought', 'out', 'investment', 'It was never earned and never spent.'),
    item('The value of unsold shirts at the price on the label', 'out', 'investment', 'Before a sale there is no throughput. In stock only the material counts.'),
  ],
});

type Step = 'find' | 'exploit' | 'subordinate' | 'elevate';
const steps = classifyTemplate<Step>({
  id: 'K24.which-of-the-five-steps',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    find: { label: 'Identify the bottleneck', means: 'It finds out which place holds back the whole output.' },
    exploit: { label: 'Exploit it', means: 'It gets more from the bottleneck as it is, without buying capacity.' },
    subordinate: { label: 'Subordinate everything else to it', means: 'It makes the other places work at the pace of the bottleneck.' },
    elevate: { label: 'Elevate it', means: 'It gives the bottleneck more capacity, mostly for money.' },
  },
  ask: 'To which step at the bottleneck does this belong?',
  hints: ['Is the place found, used better, served by the others, or made larger?'],
  items: [
    item('The planner compares the hours that the orders need with the hours of each machine.', 'find', 'exploit', 'The comparison shows where hours are missing.'),
    item('The foreman looks where half-made goods pile up week after week.', 'find', 'subordinate', 'Work waits in front of the slowest place.'),
    item('A clerk follows which machine makes the others wait for its parts.', 'find', 'exploit', 'The place on which all others wait is the bottleneck.'),
    item('The oven goes on baking during the lunch break, as people take their breaks in turn.', 'exploit', 'elevate', 'It gives more minutes without any new oven.'),
    item('Parts are inspected before they reach the slow press, so that it works on sound parts only.', 'exploit', 'subordinate', 'No minute of the press goes into parts that end as scrap.'),
    item('The slow press first makes the goods that earn most for each of its minutes.', 'exploit', 'elevate', 'The same minutes bring in more.'),
    item('The blade is changed at night, when the saw would stand still in any case.', 'exploit', 'subordinate', 'The saw wins working minutes at no cost.'),
    item('The cutters stop when enough cut parts wait in front of the slow press.', 'subordinate', 'exploit', 'More parts would only add to the pile.'),
    item('Material is given out at the pace at which the paint shop can work.', 'subordinate', 'find', 'The paint shop is the drum, and the others keep its beat.'),
    item('Fast stations are no longer praised for busy hours.', 'subordinate', 'exploit', 'They should serve the bottleneck and not their own figures.'),
    item('The firm buys a second oven like the one that holds up the work.', 'elevate', 'exploit', 'Capacity is added for money.'),
    item('An outside shop is paid to do a part of the drilling, for which hours are missing.', 'elevate', 'subordinate', 'The bottleneck gets more hours from outside.'),
    item('A night shift is hired for the one machine that is short of hours.', 'elevate', 'exploit', 'More hours are bought for the bottleneck.'),
  ],
});

const terms = matchTemplate({
  id: 'K24.match-the-term',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Throughput', 'Sales less totally variable cost, mostly material'],
    ['Investment', 'Money tied up in stock, machines and buildings'],
    ['Operating expense', 'Money spent to turn stock into throughput, such as pay and rent'],
    ['Productivity', 'Throughput divided by operating expense'],
    ['Investment turns', 'Throughput divided by investment'],
    ['Bottleneck', 'The place whose capacity holds back the whole output'],
    ['Return per factory hour', 'Throughput of a unit divided by its hours at the bottleneck'],
    ['Cost per factory hour', 'Total factory cost divided by the hours of the bottleneck'],
    ['Throughput cost', 'Standard minutes made, valued at the cost of a minute'],
    ['Throughput efficiency', 'Throughput cost divided by actual factory cost'],
    ['Wandering bottleneck', 'The place that holds back the output is another one from week to week'],
    ['Throughput costing', 'Stock is valued at material cost only'],
  ],
  hints: ['Look for the word in the meaning that fits only one term.'],
});

const STEPS: Fact[] = [
  fact('An hour lost at the bottleneck is an hour lost for the whole factory.', 'An hour lost at the bottleneck can be made up at any other station.', 'The other stations have hours to spare, but the goods still have to pass the bottleneck.'),
  fact('An hour saved at a station with hours to spare brings no more output.', 'An hour saved at a station with hours to spare brings more output for the whole factory.', 'The goods wait for the bottleneck in any case.'),
  fact('A small stock in front of the bottleneck can be worth its cost.', 'A small stock in front of the bottleneck is waste like any other stock.', 'If a station before it stops, the bottleneck can work on.'),
  fact('Before money is spent on more capacity, the present capacity should be used in full.', 'The first step at a bottleneck is always to buy more capacity.', 'Breaks, stops and faulty parts often hide free minutes that cost nothing.'),
  fact('Stations that are not the bottleneck may stand idle for a part of the day.', 'All stations should be kept busy the whole day.', 'If they made more than the bottleneck can take, only stock would grow.'),
  fact('After a bottleneck has been widened, the search starts again.', 'After a bottleneck has been widened, the factory has none.', 'Another station, or the market, now holds back the output.'),
  fact('The bottleneck may lie in the market: customers do not want more.', 'The bottleneck is always a machine.', 'Then no machine needs widening. More sales are needed.'),
  fact('Sound parts should be made sure of before the bottleneck.', 'Parts need to be inspected only after the bottleneck.', 'Otherwise its minutes go into parts that are thrown away later.'),
  fact('The pace of the bottleneck should decide when material is given out.', 'Material should be given out as soon as the first station is free.', 'Else half-made goods pile up between the stations.'),
  fact('Old rules may become a bottleneck themselves after a machine has been widened.', 'Old rules need no review after a machine has been widened.', 'A rule on large lots, made for the old press, can hold up the new one.'),
  fact('Skilled people can be the bottleneck as well as a machine.', 'People can never be the bottleneck, as they can work anywhere.', 'If only two can do the final test, their hours set the limit.'),
  fact('A place that is widened by a third brings a third more output only if no other limit comes first.', 'A place that is widened by a third always brings a third more output.', 'The next slowest station or the demand may stop it before.'),
];
const stepTf = tfTemplate({ id: 'K24.tf-the-chain-and-its-bottleneck', conceptId: 'c2', difficulty: 'medium', facts: STEPS, hints: ['What happens to the goods that leave the factory?'] });
const moving = statementsTemplate({ id: 'K24.three-statements-widening', conceptId: 'c6', difficulty: 'complex', about: 'a factory with one bottleneck', facts: STEPS, hints: ['Follow the goods through the whole chain.'] });

const MINUTES: Fact[] = [
  fact('The best product is the one with the highest throughput for each minute at the bottleneck.', 'The best product is the one with the highest throughput for each unit.', 'Minutes are scarce. A unit that earns much may hold the bottleneck for long.'),
  fact('A product with a ratio below one should be kept if its minutes have no better use.', 'A product with a ratio below one should always be dropped, since it makes a loss.', 'The factory cost is due in any case. Each rupee of throughput helps to pay it.'),
  fact('If the ratio of the whole factory is below one, the week ends with a loss.', 'If the ratio of the whole factory is below one, the week can still end with a profit.', 'The ratio is the throughput divided by the factory cost.'),
  fact('All ratios of products fall in the same proportion if the factory cost rises.', 'The ranking of products changes if the factory cost rises.', 'Each return is divided by the same cost of an hour.'),
  fact('A lower price for material raises the ratio of a product.', 'A lower price for material leaves the ratio of a product as it is.', 'More is left of the price as throughput.'),
  fact('Fewer minutes at the bottleneck raise the ratio of a product.', 'Fewer minutes at any station raise the ratio of a product.', 'Only the minutes at the bottleneck count in the return.'),
  fact('A new product must earn more for a minute than the product that it replaces at the bottleneck.', 'A new product is worth making as soon as its ratio is above one.', 'It takes minutes from another product, whose throughput is then lost.'),
  fact('Throughput efficiency can fall because the output fell or because the factory cost more.', 'Throughput efficiency can fall only because the output fell.', 'It compares throughput cost with actual factory cost.'),
  fact('A week with an efficiency of 100% may still have been planned badly.', 'A week with an efficiency of 100% must have had the best mix of products.', 'All minutes were used, but perhaps for goods that earn little.'),
  fact('If the mix of orders changes each week, the bottleneck may wander.', 'The bottleneck stays at the same place, whatever is ordered.', 'One order needs much welding, and the next much painting.'),
  fact('With a wandering bottleneck, ranking by the minutes of a single station may mislead.', 'With a wandering bottleneck, ranking by the minutes of a single station is safe.', 'In the next week another station may be short of minutes.'),
  fact('The last product in the plan shows what one more minute at the bottleneck is worth.', 'The best product in the plan shows what one more minute at the bottleneck is worth.', 'The best product is already made up to its demand. More minutes go to the last one.'),
];
const minutes = statementsTemplate({ id: 'K24.three-statements-ratios', conceptId: 'c3', difficulty: 'complex', about: 'minutes at the bottleneck and the ratios of products', facts: MINUTES, hints: ['The factory cost is the same whatever is made.'] });
const weekFacts = factTemplate({ id: 'K24.true-ratios-and-weeks', conceptId: 'c5', difficulty: 'medium', about: 'ratios, the efficiency of a week and bottlenecks that move', facts: MINUTES, hints: ['What stands above in the ratio, and what below?'] });

const LIMITS: Fact[] = [
  fact('Throughput costing values stock at material cost only.', 'Throughput costing values stock at material, wages and a share of overheads.', 'All other cost of the month is charged at once.'),
  fact('In throughput costing, a full store does not raise the profit.', 'In throughput costing, a full store raises the profit.', 'No factory cost can be carried into the next month in the stock.'),
  fact('If all labour is paid by the piece, throughput and contribution lie close together.', 'If all labour is paid by the piece, throughput takes no notice of it.', 'Pay by the piece is totally variable and comes off like material.'),
  fact('For the published accounts, stock has to carry a share of factory overheads.', 'For the published accounts, stock may be shown at material cost only.', 'Accounting standards ask for it. Throughput costing is for use inside the firm.'),
  fact('In the long run, pay and rent can be changed, so throughput alone is not enough for long plans.', 'Pay and rent can never be changed, so throughput is enough for plans of any length.', 'Over some years a firm can give up a hall, a lease or a post.'),
  fact('An order that was accepted has to be made, even if it earns little for a minute.', 'An order that was accepted may wait for ever if other goods earn more for a minute.', 'The firm gave its word. The place for the ranking is before the order is accepted.'),
  fact('The ranking by throughput gives much weight to those who plan the bottleneck.', 'The ranking by throughput makes the planning of the bottleneck needless.', 'What they put first decides the profit of the week.'),
  fact('A department that is praised for output will fill the store, whatever the bottleneck does.', 'A department that is praised for output will keep to the pace of the bottleneck.', 'People do what they are measured by.'),
  fact('Throughput can rise without limit in principle, while cost can be cut only down to nothing.', 'Cost can be cut without limit, while throughput has a fixed top.', 'This is why the way of thinking puts throughput first.'),
  fact('When stock falls, throughput costing shows more profit than absorption costing.', 'When stock falls, throughput costing shows less profit than absorption costing.', 'Absorption costing then charges factory cost of earlier months as well.'),
  fact('Cutting pay at a station with spare hours brings something only if money is no longer paid.', 'Cutting minutes at a station with spare hours always saves money.', 'Free minutes are worth nothing unless a post ends or finds other work.'),
  fact('An offer for a machine should be judged by what it does for the output of the whole factory.', 'An offer for a machine should be judged by the minutes that it saves at its own station.', 'Minutes saved away from the bottleneck do not bring one unit more.'),
];
const limits = factTemplate({ id: 'K24.true-limits-of-throughput', conceptId: 'c7', difficulty: 'medium', about: 'throughput costing and the limits of throughput accounting', facts: LIMITS, hints: ['Which cost ends if one unit fewer is made?'] });

const SCENES: Scene[] = [
  {
    stem: 'The polishing shop holds up a maker of taps. In front of it lie taps for three weeks. The turning shop before it works overtime every Saturday, because it is paid a bonus for output. What should be done first?',
    correct: 'End the overtime and the bonus in turning, and give out material at the pace of polishing',
    wrong: [
      err('Keep the overtime, since the taps in front of polishing make sure that it never waits', 'Took a mountain for a buffer.', 'A few hours of stock would be enough. Three weeks only tie up money.', true),
      err('Pay the bonus to polishing as well, so that all shops work for more output', 'Rewarded every shop for itself.', 'Turning would go on filling the store.'),
      err('Buy a faster lathe for turning, so that it needs no overtime', 'Widened a place that has hours to spare.', 'Not one tap more would be polished.'),
    ],
    why: 'The other shops have to follow the bottleneck. Overtime in turning costs money and adds nothing to what is sold.',
  },
  {
    stem: 'A bakery has a ratio of 0.8 for rusks and 1.9 for cakes at its oven. All cakes that can be sold are baked, and rusks fill the other hours. Nothing else could be baked. All cost except flour and other material is fixed. The owner wants to stop the rusks, “because they lose money”. What is right?',
    correct: 'Go on with the rusks, as they help to pay cost that is due in any case',
    wrong: [
      err('Stop the rusks, as a ratio below one means a loss on each of them', 'Took the ratio for a profit on each unit.', 'Without rusks the oven would be empty in these hours, and the cost would stay.', true),
      err('Bake rusks in place of cakes until their ratio rises above one', 'Gave the best hours to the weaker product.', 'The ratio does not depend on how many are baked.'),
      err('Stop the rusks and share the fixed cost over the cakes only', 'Moved cost in the books.', 'The bakery would lose the throughput of the rusks.'),
    ],
    why: 'Each rusk brings more than its material. A ratio below one says that a week of rusks alone would not cover the cost. It does not say that they should go.',
  },
  {
    stem: 'A works doubled the capacity of its welding shop, which had held up all orders. Output rose by only 8%. The director calls the purchase a mistake of the engineers, who had promised twice the output. What happened most likely?',
    correct: 'Another station, or the market, became the limit after the first 8%',
    wrong: [
      err('The welders work more slowly, as they now have more time for each part', 'Looked only at the station that was changed.', 'Welding is no longer the place that holds up the work.', true),
      err('Welding was never the bottleneck, or the output would not have risen at all', 'Drew the wrong end from a true rise.', 'The rise of 8% shows that it was the limit until then.'),
      err('The welding shop needs still more capacity before the output can double', 'Added more of the same.', 'What holds up the work now lies elsewhere.'),
    ],
    why: 'A bottleneck that is widened passes its part on to the next one. Both should have been looked at before the money was spent.',
  },
  {
    stem: 'A planner ranks all orders by throughput for a minute at the bottleneck. A hospital ordered beds four months ago. They rank low and are pushed back each week. New orders for shop shelves always go first. What should the firm do?',
    correct: 'Make the beds as promised, and use the ranking when it decides on new orders',
    wrong: [
      err('Go on as before, since each week is then planned for the highest throughput', 'Planned one week at a time.', 'A firm that does not keep its word loses the customer, and others hear of it.', true),
      err('Give up the ranking, since it cannot be right for a firm with customers', 'Threw out a good tool.', 'It tells the firm which orders to look for.'),
      err('Raise the price of the beds until they rank first', 'Changed the price after the order.', 'The price was agreed four months ago.'),
    ],
    why: 'The ranking serves the choice of future orders and the talk on prices. An accepted order is a promise.',
  },
  {
    stem: 'In a tannery the drums are the bottleneck. An engineer offers a machine that cuts the packing time by half, for ₹ 90,000 a year. Packing now works 5 hours of its 8 hours a day. The packers are paid by the month and have no other work. What do you advise?',
    correct: 'Refuse the machine, and look for more minutes at the drums',
    wrong: [
      err('Buy it, as hours saved in packing are worth the pay of the packers', 'Valued free hours at their pay.', 'The pay goes on, and not one hide more is tanned.', true),
      err('Buy it, but only if the drums can be made faster in the same year', 'Tied a useless purchase to a useful one.', 'Packing has 3 hours to spare already.'),
      err('Refuse the machine, and let the packers work ahead for the store', 'Wanted busy hands.', 'They cannot pack what has not left the drums.'),
    ],
    why: 'Packing is no bottleneck. A saving there brings neither more output nor less pay.',
  },
  {
    stem: 'A shoe firm ranks its models by throughput for a minute at the press. The uppers are sewn at home by people who are paid for each pair. Model Kite leads the list, but its sewing costs ₹ 260 a pair, and that of model Finch ₹ 40. Sewing pay is booked as operating expense. What should be changed?',
    correct: 'Take the sewing pay off each pair before the models are ranked',
    wrong: [
      err('Nothing, as labour is always operating expense in throughput accounting', 'Took a rule of thumb for a law.', 'Pay for each pair ends if the pair is not made.', true),
      err('Rank by the sewing pay, with the cheapest model first', 'Put one cost in the place of what is earned.', 'Price, material and minutes at the press count too.'),
      err('Share the sewing pay equally over all pairs', 'Hid the difference between the models.', 'Kite causes much more of this pay.'),
    ],
    why: 'The test is whether the cost ends with the unit. Pay for each pair does, so it belongs with the material.',
  },
  {
    stem: 'A works has filled its store in the last quarter. The profit in the published accounts rose by ₹ 12,00,000, and the manager expects a bonus. Sales were flat. In throughput costing the profit fell a little. Which figure should count for the bonus?',
    correct: 'The one in throughput costing, as it gives nothing for goods that lie in the store',
    wrong: [
      err('The one in the published accounts, as only these follow the standards', 'Took the purpose of one report for that of another.', 'The standards serve those outside the firm. A bonus should reward what helps the firm.', true),
      err('The average of the two, so that nobody is treated unfairly', 'Split the difference.', 'Half of the gain from the store would still be rewarded.'),
      err('Neither, as profit says nothing about the work of a manager', 'Went too far.', 'Profit from sales shows a good deal about it.'),
    ],
    why: 'Factory cost was moved into the stock. No customer paid for it. A bonus on this figure would pay the manager for filling the store.',
  },
  {
    stem: 'A printer’s cutting machine is the bottleneck. It stands still for 40 minutes a day while its only operator has lunch. A second person from the store could be trained in two days and has free time at noon. What comes first?',
    correct: 'Train the second person, so that the machine runs through lunch',
    wrong: [
      err('Buy a second cutting machine', 'Spent money before the present minutes were used.', '40 minutes a day can be won almost for nothing.', true),
      err('Ask the printers to print less, so that the cutter keeps up', 'Gave up output.', 'First more should be won from the cutter.'),
      err('Let the operator go without lunch, against a small payment', 'Won minutes at the cost of a person.', 'People need their break, and tired people make mistakes at the blade.'),
    ],
    why: 'Exploit comes before elevate. The minutes of the bottleneck are the dearest of the factory, and here they are free.',
  },
  {
    stem: 'A joiner has three shops. In one week sawing holds up the work, in the next painting and then sawing again, as the orders change. The firm ranks all products by minutes at the saw. What is the better way?',
    correct: 'Plan each week with the orders at hand, and take hours for the short shop from outside or in overtime',
    wrong: [
      err('Go on ranking by the saw, as it is short most often', 'Used one ruler for every week.', 'In a week of much painting this order leaves the paint shop short.', true),
      err('Buy a machine for each shop, so that none can ever be short', 'Paid for capacity that will mostly stand idle.', 'In each week two of the three shops have hours to spare.'),
      err('Take only orders that need no painting', 'Gave up customers to keep a rule.', 'The throughput of these orders would be lost.'),
    ],
    why: 'With a wandering bottleneck, capacity has to bend. People who can work in several shops help more than one large machine.',
  },
  {
    stem: 'A maker of pumps checks its castings only at the end. A tenth is found to have cracks from the first step. The slow boring machine has then worked on them for 15 minutes each. What brings most at least cost?',
    correct: 'Check the castings before they reach the boring machine',
    wrong: [
      err('Check twice at the end, so that no cracked pump reaches a customer', 'Guarded the customer and not the bottleneck.', 'The minutes of the boring machine are lost by then.', true),
      err('Bore the castings faster, so that less time is lost on the cracked ones', 'Cured a small part of the loss.', 'A tenth of the machine’s time would still go into scrap.'),
      err('Sell the cracked pumps at a lower price', 'Sold a fault.', 'A cracked pump may fail and harm people.'),
    ],
    why: 'A tenth of the bottleneck’s time goes into scrap. The check before it wins these minutes for sound pumps.',
  },
  {
    stem: 'For a new bracelet the sales head shows a throughput accounting ratio of 1.4 at the engraving desk, which is the bottleneck and fully booked. The product whose minutes it would take has a ratio of 1.8 and sells well. What follows?',
    correct: 'Do not make it now, as each minute would earn less than today',
    wrong: [
      err('Make it, as every product with a ratio above one adds to the profit', 'Looked at the new product alone.', 'It takes minutes that earn more today.', true),
      err('Make it in place of the present product, as new goods attract customers', 'Exchanged 1.8 for 1.4.', 'The profit would fall at once.'),
      err('Make it, and charge it a smaller share of the factory cost', 'Changed the books and not the minutes.', 'The factory cost is the same in total.'),
    ],
    why: 'At a full bottleneck a new product has to beat the one that it pushes out. A higher price or fewer minutes at the desk could change this.',
  },
  {
    stem: 'After a new furnace was built, the forge can heat 900 pieces a day. Customers take 600. The works head still speaks of the furnace as the bottleneck and wants to run it on Sundays. Where is the limit now?',
    correct: 'In the market, so the firm needs more orders and no more hours at the furnace',
    wrong: [
      err('In the furnace, as it was the bottleneck for ten years', 'Kept an old truth.', 'It can heat 300 pieces a day more than are wanted.', true),
      err('In the stock, which should be raised so that all 900 pieces are made', 'Made goods that nobody ordered.', 'They would tie up money without any throughput.'),
      err('Nowhere, as a factory with enough capacity has no limit', 'Stopped the search too early.', 'If nothing held the firm back, its sales would grow without end.'),
    ],
    why: 'The fifth step is to begin again. Now price, service and new customers decide, and free capacity can be used for orders at a lower price, if these do not harm the others.',
  },
];
const scenes = sceneTemplate({ id: 'K24.advice-at-the-bottleneck', conceptId: 'c2', difficulty: 'complex', scenes: SCENES, hints: ['What would leave the factory in addition, and what would no longer be paid?'] });

export const wordTemplates: Template[] = [...[core, steps, terms, weekFacts, limits, minutes, moving, scenes].map(twoMarks), twoMarks(stepTf)];
