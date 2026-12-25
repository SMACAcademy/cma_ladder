/** T07 word templates: what moves the economic batch, assumptions that fail, gradual receipt, and advice on batches in practice. */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { classifyTemplate, err, fact, factTemplate, item, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';

const effect = pickTemplate<'up' | 'down' | 'none'>({
  id: 'T07.what-moves-the-batch',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    up: { label: 'a larger economic batch', means: 'The economic batch grows.' },
    down: { label: 'a smaller economic batch', means: 'The economic batch shrinks.' },
    none: { label: 'no change of the economic batch', means: 'The economic batch stays as it is.' },
  },
  asks: {
    up: 'Which of these changes makes the economic batch **larger**?',
    down: 'Which of these changes makes the economic batch **smaller**?',
    none: 'Which of these changes leaves the economic batch **as it is**?',
  },
  conventions: ['Nothing else changes in each case.'],
  hints: ['Does the change touch demand, the cost of a set-up or the cost of holding a unit? On which side of the line does it stand?'],
  items: [
    item('Yearly demand grows by a half', 'up', 'none', 'Demand stands above the line under the root.'),
    item('Setting up now needs a second fitter', 'up', 'down', 'Each set-up costs more, so fewer of them pay.'),
    item('Test pieces of each new set-up have to be thrown away', 'up', 'none', 'The loss of material is a part of the cost of a set-up.'),
    item('The bank lowers its interest rate', 'up', 'down', 'Money tied up in stock costs less, so holding gets cheaper.'),
    item('The owner of the warehouse cuts the rent for each shelf in use', 'up', 'none', 'Holding a unit gets cheaper.'),
    item('A quick clamp cuts the set-up time to a tenth', 'down', 'up', 'Cheap set-ups make small batches pay.'),
    item('A rival takes away a third of the customers', 'down', 'none', 'Demand falls, and the batch with its square root.'),
    item('The goods now have to be stored under cooling', 'down', 'up', 'Holding a unit gets dearer.'),
    item('Insurance on each unit in stock doubles', 'down', 'none', 'Holding a unit gets dearer.'),
    item('The salary of the factory guard rises', 'none', 'up', 'The guard is paid the same, whatever the size of the batch.'),
    item('The selling price rises, while demand stays the same', 'none', 'up', 'The price is not a part of the formula.'),
    item('The rent of the main office goes up', 'none', 'down', 'This cost depends neither on set-ups nor on stock.'),
    item('Wages for making a unit rise, while holding cost and set-up cost stay the same', 'none', 'up', 'The same number of units is made in a year, whatever the batch.'),
  ],
});

type Broken = 'even' | 'keep' | 'once' | 'room';
const assumptions = classifyTemplate<Broken>({
  id: 'T07.which-assumption-fails',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    even: { label: 'Demand is even and known', means: 'This fails when demand swings or cannot be foreseen.' },
    keep: { label: 'Goods can be kept as long as needed', means: 'This fails when goods spoil, age or go out of fashion.' },
    once: { label: 'The whole batch comes in at once', means: 'This fails when units come into the store little by little.' },
    room: { label: 'There is room, money and machine time for each batch', means: 'This fails when the store, the cash or the machine sets a limit.' },
  },
  ask: 'The simple formula for the economic batch rests on some assumptions. Which one **fails** here?',
  hints: ['Look at the customers, the goods, the way into the store and the means of the firm in turn.'],
  items: [
    item('Three quarters of all woollen caps are sold from November to January.', 'even', 'keep', 'Demand comes in a season.'),
    item('A maker of face masks never knows whether next month brings 500 orders or 50,000.', 'even', 'room', 'Demand can hardly be foreseen.'),
    item('Orders for exam booklets come twice a year, each time within one week.', 'even', 'once', 'Demand comes in two lumps.'),
    item('Paneer turns sour after eight days, but the economic batch would last for twenty.', 'keep', 'even', 'The goods spoil long before the batch is sold.'),
    item('Rubber seals turn hard after a year on the shelf, but the batch of the formula would last for three.', 'keep', 'even', 'Two thirds of the batch would be useless before they are sold.'),
    item('A vaccine may be used for only six months after it has been filled.', 'keep', 'room', 'Shelf life sets a limit to the batch.'),
    item('A glue loses its strength after ten weeks on the shelf.', 'keep', 'once', 'The goods age while they wait.'),
    item('A press turns out 600 lids a day for a lot of 9,000, and each evening the lids go into the store.', 'once', 'room', 'The lot comes in over 15 days, and some of it is sold in the meantime.'),
    item('Bottles roll from the filling line into the store all week long, until the batch is complete.', 'once', 'even', 'Stock grows slowly and never reaches the full batch.'),
    item('Soap is packed and delivered to shops from the first day of a run that lasts for two weeks.', 'once', 'keep', 'Units are used while others are still being made.'),
    item('The economic batch is 8,000 chairs, but the hall holds only 3,000.', 'room', 'once', 'The store sets a limit.'),
    item('The best batch would tie up ₹ 40 lakh, and the bank lends only ₹ 15 lakh.', 'room', 'keep', 'The money sets a limit.'),
    item('Six products share one oven. If each is baked in its best batch, the oven would need 30 hours a day.', 'room', 'even', 'Machine time sets a limit.'),
  ],
});

const GRADUAL_FACTS: Fact[] = [
  fact('If units come in day by day, the highest stock is below the size of the batch.', 'If units come in day by day, the highest stock is above the size of the batch.', 'Some units are sold while others are still being made.'),
  fact('With gradual receipt, the economic batch is larger than the simple formula says.', 'With gradual receipt, the economic batch is smaller than the simple formula says.', 'Less stock piles up from the same batch, so holding is cheaper.'),
  fact('The stock grows during a run by daily output less daily demand.', 'The stock grows during a run by the whole daily output.', 'Customers go on buying while the machine runs.'),
  fact('With gradual receipt, the average stock is half of the highest stock.', 'With gradual receipt, the average stock is half of the batch.', 'The stock climbs evenly from nil to its highest point and falls evenly back to nil.'),
  fact('A machine that makes just as much as is sold each day can run without a pause.', 'A machine that makes just as much as is sold each day needs very large batches with long pauses.', 'Nothing piles up, so there is no reason to stop.'),
  fact('The faster the machine, the closer the result comes to the simple formula.', 'The slower the machine, the closer the result comes to the simple formula.', 'A very fast machine delivers the batch almost at once.'),
  fact('Daily output has to be above daily demand for work in batches.', 'Daily output has to be below daily demand for work in batches.', 'Otherwise no stock could build up for the days without a run.'),
  fact('At the economic batch, set-up cost and holding cost of a year are equal, also with gradual receipt.', 'With gradual receipt, holding cost is twice the set-up cost at the economic batch.', 'One rises and the other falls with the size of the batch, and they meet at the lowest total.'),
  fact('A run lasts for batch ÷ daily output days.', 'A run lasts for batch ÷ daily demand days.', 'Demand tells how long the batch lasts for the customers, and output how long it takes to make.'),
  fact('A new run is due after batch ÷ daily demand days.', 'A new run is due after batch ÷ daily output days.', 'By then, the whole batch has been sold, and the store is empty.'),
  fact('Between two runs, the machine is free for other goods.', 'Between two runs, the machine has to wait for the same goods.', 'In these days, customers are served from the stock.'),
  fact('If demand is half of output, half of the batch is stored at the highest point.', 'If demand is half of output, the whole batch is stored at the highest point.', 'The other half has been sold during the run.'),
];

const COST_FACTS: Fact[] = [
  fact('Yearly set-up cost falls when batches get larger.', 'Yearly set-up cost rises when batches get larger.', 'Fewer batches cover the same demand.'),
  fact('Yearly holding cost rises when batches get larger.', 'Yearly holding cost falls when batches get larger.', 'More units wait in the store, and for longer.'),
  fact('Set-up cost includes the output lost while the machine stands still, if it could be sold.', 'Set-up cost is limited to the wages of the fitter.', 'Cleaning, trial pieces and lost hours belong to it as well.'),
  fact('Interest on money tied up belongs to holding cost even if the firm uses its own money.', 'Interest belongs to holding cost only if a bank has lent the money.', 'Own money could earn something elsewhere.'),
  fact('Near the best size, the total cost changes only a little.', 'Near the best size, the smallest change makes the total cost jump.', 'What is saved on one side is almost balanced by the other. So batches may be rounded.'),
  fact('A batch of twice the best size raises the two costs together by a quarter.', 'A batch of twice the best size doubles the two costs together.', 'Holding cost doubles, and set-up cost is halved: 2 + ½ against 1 + 1.'),
  fact('Making in batches pays when a machine is faster than demand and serves several products.', 'Making in batches pays when a machine is slower than demand.', 'It makes some stock of one product and then turns to the next.'),
  fact('A fixed yearly salary of the fitters does not make single set-ups dearer.', 'A fixed yearly salary of the fitters has to be charged to each set-up in the formula.', 'Only costs that change with the number of set-ups count.'),
  fact('Small batches let faults be found sooner.', 'Small batches hide faults for longer.', 'A fault in a large batch is found when thousands of units are finished already.'),
  fact('Cutting set-up time makes small batches cheap.', 'Cutting set-up time makes large batches necessary.', 'If a change of tools takes five minutes, there is little reason to make stock for a month.'),
  fact('Stock can hide problems such as breakdowns and poor quality.', 'Stock helps to bring breakdowns and poor quality to light.', 'As long as the store is full, nobody misses the units that were not made.'),
  fact('Larger batches make customers wait longer for the product that comes last.', 'Larger batches bring each product to the customer sooner.', 'The machine is busy with one product for a long time while the others queue.'),
];

const STATEMENTS: Fact[] = [
  fact('Four times the set-up cost doubles the economic batch.', 'Four times the set-up cost makes the economic batch four times as large.', 'Set-up cost stands under a square root.'),
  fact('Four times the holding cost halves the economic batch.', 'Four times the holding cost doubles the economic batch.', 'Holding cost stands below the line, under a square root.'),
  fact('At the economic batch, both costs of the year are equal.', 'At the economic batch, holding cost of the year is nil.', 'Moving away from this point raises one of them by more than it lowers the other.'),
  fact('Demand and holding cost must be for the same span of time.', 'Demand of a month goes with the holding cost of a year.', 'A year for one and a month for the other gives a batch that is far too small.'),
  fact('A firm may round the economic batch to full boxes at little cost.', 'A firm must keep to the economic batch to the last unit.', 'The curve of total cost is flat near its lowest point.'),
  fact('If the store is too small for the economic batch, the largest batch that fits is best.', 'If the store is too small for the economic batch, the smallest batch is best.', 'Below the economic batch, total cost still falls as the batch grows.'),
  fact('A cheaper set-up lowers holding cost too, once batches are made smaller.', 'A cheaper set-up has no effect on holding cost, whatever the firm does.', 'Smaller batches mean less stock.'),
  fact('Economic batches of several products may not fit on one machine together.', 'Economic batches of several products always fit on one machine together.', 'The formula looks at each product by itself and does not add up the hours.'),
  fact('The economic batch is found for goods that are made, and the economic order for goods that are bought.', 'The economic batch is found for goods that are bought, and the economic order for goods that are made.', 'The idea is the same: set-up cost takes the place of ordering cost.'),
  fact('The purchase price of material matters for the batch if it depends on the quantity bought.', 'The purchase price of material never matters for the batch.', 'A rebate for large lots is a third cost that changes with the size.'),
  fact('With uneven demand, lots can be planned week by week instead.', 'With uneven demand, the formula becomes more exact.', 'A planning table compares set-ups with weeks of stock for the real needs.'),
  fact('The highest stock of a run is reached at the end of the run.', 'The highest stock of a run is reached just before the run begins.', 'After that, units only leave the store.'),
];

const ADVICE: Scene[] = [
  {
    stem: 'A supervisor makes batches of 6,000 soap dishes, although the economic batch is 2,000. The reason given: “This saves two set-ups out of three.” What is missing in this reckoning?',
    correct: 'The stock, which now costs three times as much',
    wrong: [err('Nothing, as set-ups are what a batch costs', 'Looked at one side only.', 'Units wait in the store, and this costs money too.', true), err('The set-ups, which now cost three times as much as before', 'Turned the effect round.', 'Larger batches need fewer set-ups.'), err('The demand, which grows with the batch', 'Mixed up batch and demand.', 'Customers buy the same number, whatever the batch.')],
    why: 'Set-up cost falls to a third, holding cost rises to three times. Together they are 3⅓ instead of 2, or two thirds more.',
  },
  {
    stem: 'The formula gives a batch of 1,940 units. The goods are packed in crates of 500. What should be done?',
    correct: 'Batches of 2,000, as the cost hardly changes',
    wrong: [err('Batches of 1,940, with one crate not full', 'Took the formula to the letter.', 'Its figures are estimates anyway, and a crate that is not full costs money.', true), err('Batches of 1,500, as one must not go beyond the best size', 'Set up a rule that does not exist.', 'A little above costs no more than a little below.'), err('Batches of 500, one crate at a time', 'Went far away from the best size.', 'Set-up cost would be four times as high.')],
    why: 'Near its lowest point, the cost curve is flat. 3% more or less in the size changes the cost by much less than 1%.',
  },
  {
    stem: 'A sweet maker works out an economic batch that would last for 30 days. The sweets are good for 10 days. The manager plans batches for 30 days and wants to throw away what is spoilt. What is the better plan?',
    correct: 'Batches for at most 10 days, with cheaper set-ups',
    wrong: [err('Batches for 30 days, as the formula has allowed for this', 'Trusted the formula with what it does not know.', 'It supposes that goods can be kept.', true), err('Batches for 15 days, as half a batch is in stock on average', 'Used an average for a limit.', 'The last units of the batch would be 15 days old.'), err('No batches at all, but orders from rivals', 'Gave up too soon.', 'Smaller batches are possible. They only cost more set-ups.')],
    why: 'Shelf life sets a limit. Within it, the largest batch is the cheapest. A cheaper set-up would make the small batches better still.',
  },
  {
    stem: 'A set-up takes four hours. A consultant offers to cut it to 30 minutes. The works manager says: “This saves us the wages of a fitter for some hours.” What else does it bring?',
    correct: 'Smaller batches, less stock and quicker service',
    wrong: [err('Nothing else, as the batch should stay as it is', 'Kept the old batch.', 'With a cheap set-up, a much smaller batch is the best one.', true), err('Larger batches, as the machine now has more time for them', 'Turned the effect round.', 'Cheap set-ups make small batches pay.'), err('A higher demand, as set-ups and demand go together', 'Tied two things that are apart.', 'Demand comes from customers.')],
    why: 'The batch shrinks with the square root of the set-up cost. Stock falls with it, and each product comes round more often.',
  },
  {
    stem: 'The supplier of steel gives a rebate of ₹ 1 on each unit if the firm makes and buys for 6,000 units at a time. The economic batch is 3,000. How should the firm decide?',
    correct: 'It adds up all three costs for both sizes',
    wrong: [err('It takes 3,000, as the formula gives the lowest cost', 'Left out the price of steel.', 'The formula knows set-ups and stock only.', true), err('It takes 6,000, as a rebate should never be refused', 'Left out the cost of stock.', 'Twice the batch means twice the stock.'), err('It takes 4,500, half-way between the two', 'Split the difference.', 'At 4,500, there is no rebate and yet more stock.')],
    why: 'If the price depends on the quantity, it is a third cost that changes. Then the totals of the sizes in question have to be compared.',
  },
  {
    stem: 'Five products share a press. Each one is planned in its own economic batch. In March, product D runs out, as the press is still busy with A and B. Where is the fault?',
    correct: 'The batches together do not fit on the press',
    wrong: [err('The formula was worked out wrongly for D', 'Looked for a slip in one sum.', 'Each batch may be right by itself.', true), err('The press is too slow for the demand of D', 'Blamed the machine for one product.', 'D would have been made in time if the press had been free.'), err('Product D needs a larger batch each time', 'Made the problem worse.', 'Larger batches would block the press for even longer.')],
    why: 'The formula treats each product alone. With a common press, the runs have to be put in a cycle, and the hours added up.',
  },
  {
    stem: 'A maker of heaters sells 900 a month in winter and 100 in summer. The yearly figure goes into the formula and gives 1,200. What is the danger?',
    correct: 'At the pace of summer, a batch would last for a year',
    wrong: [err('In winter, the batch would be far too large', 'Looked at the wrong season.', 'In winter, 1,200 units are sold in little more than a month.', true), err('None, as the yearly figure is right', 'Trusted an average.', 'No month sells the average.'), err('The set-up cost is counted twice', 'Looked for an error in the formula.', 'The formula is right for even demand. Here demand is not even.')],
    why: '1,200 ÷ 100 = 12 months. For demand with a season, batches are planned month by month, or worked out for each season.',
  },
  {
    stem: 'The set-up cost in the formula was put at ₹ 2,000. In truth it is ₹ 2,420. The economic batch was worked out as 1,000 units. How bad is the error?',
    correct: 'Slight, as the right batch is only 10% larger',
    wrong: [err('Serious, as the batch is 21% too small', 'Forgot the square root.', '√1.21 = 1.1, so the right batch is 10% larger.', true), err('None at all, as set-up cost has no place in the formula', 'Got the formula wrong.', 'Set-up cost stands under the root.'), err('Serious, as the yearly cost doubles', 'Overrated the effect.', 'The excess cost is about half a per cent.')],
    why: 'The square root softens errors in the figures. This is why rough estimates of the costs are good enough in practice.',
  },
  {
    stem: 'A firm holds stock in its own hall, which is half empty. The accountant charges ₹ 12 of rent for each unit in stock. Is this right for the size of the batch?',
    correct: 'No, as the hall costs the same, full or empty',
    wrong: [err('Yes, as each unit takes up some of the hall', 'Spread a fixed cost over units.', 'With fewer units, the rent would not fall.', true), err('Yes, as holding cost must hold rent', 'Went by a list of names.', 'Rent belongs there only if it changes with the stock.'), err('No, as holding cost is reckoned for bought goods only', 'Drew a line that does not exist.', 'Goods that are made cost money in the store as well.')],
    why: 'Only costs that change with the stock count. If the free half could be let to somebody else, the lost rent would count.',
  },
  {
    stem: 'A bakery makes 400 loaves an hour and sells 380 an hour, all day long. The baker asks for the economic batch. What is the better answer?',
    correct: 'To bake nearly all the time without a break',
    wrong: [err('A small batch, as the oven is fast', 'Judged by speed alone.', 'What counts is output against demand: 380 of 400.', true), err('Batches of 380 loaves, as this is the demand of an hour', 'Took the demand of an hour as a batch.', 'The oven would be set up again and again for nothing.'), err('No loaves, as batches do not pay here', 'Drew the wrong conclusion.', 'Without batches, the oven simply runs on.')],
    why: 'Only 20 loaves an hour pile up. With 1 − 380 ÷ 400 = 5%, the best batch is very large. In practice this means a steady run.',
  },
  {
    stem: 'Two plans cost the same in a year: batches of 1,000 and batches of 4,000. What follows about the economic batch?',
    correct: 'It is 2,000: twice the one and half the other',
    wrong: [err('It is 2,500, as this is half-way between the two', 'Took the plain average.', 'The curve is steeper on the side of small batches.', true), err('It is one of the two', 'Took equal costs for the lowest cost.', 'If both cost the same, the lowest point lies between them.'), err('Nothing at all', 'Missed the shape of the curve.', 'Cost falls and then rises. Equal costs lie on both sides of the lowest point.')],
    why: 'Half the best size and twice the best size cost equally much: 1¼ times the lowest cost. 2,000 ÷ 2 = 1,000 and 2,000 × 2 = 4,000.',
  },
  {
    stem: 'A works cuts its batches from 5,000 to 500 to “go lean”, without any change to its set-ups of three hours each. After a month, output has fallen and orders are late. Why?',
    correct: 'Ten times as many set-ups eat up machine hours',
    wrong: [err('Small batches need more stock', 'Turned the effect round.', 'Stock falls with the batch.', true), err('Lean work is not possible in batches', 'Drew too wide a conclusion.', 'Many lean works make small batches. But they shorten their set-ups first.'), err('Customers do not like goods from small batches', 'Looked for the fault outside.', 'Customers do not see the size of a batch. They see late goods.')],
    why: 'First cut the set-up time, then the batch. The other way round, the machines spend their days being set up.',
  },
];

export const wordTemplates: Template[] = [
  ...([
    effect,
    assumptions,
    factTemplate({ id: 'T07.true-gradual-receipt', conceptId: 'c3', difficulty: 'medium', about: 'batches that come into the store little by little', facts: GRADUAL_FACTS, hints: ['Draw the stock: it climbs during the run and falls afterwards.'] }),
    statementsTemplate({ id: 'T07.three-statements-formula', conceptId: 'c1', difficulty: 'complex', about: 'the economic batch', facts: STATEMENTS, hints: ['Two costs pull in opposite directions, and all figures stand under a square root.'] }),
    sceneTemplate({ id: 'T07.advice-on-batches', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Which cost, limit or assumption has been overlooked?'] }),
  ] as Template[]).map(twoMarks as (t: Template) => Template),
  tfTemplate({ id: 'T07.tf-two-costs', conceptId: 'c1', difficulty: 'medium', facts: COST_FACTS, hints: ['Think of a very small batch and of a very large one.'] }) as unknown as Template,
];
