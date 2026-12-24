/**
 * C48 word templates: what the learning curve says (c1), its index (c4), the costs that follow it (c5), and
 * where it holds, where it does not, and the other model (c7).
 */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

// ---------------------------------------------------------------- c1

const IDEA: Fact[] = [
  fact('On a curve of 80%, the average time for all units made so far falls to 80% each time their number doubles.', 'On a curve of 80%, the average time for all units made so far falls to 80% with each further unit.', 'Doubling is the step: from 1 to 2, from 2 to 4, from 4 to 8.'),
  fact('A curve of 70% means faster learning than a curve of 90%.', 'A curve of 90% means faster learning than a curve of 70%.', 'The average falls to 70% at each doubling, and so by 30% and not by 10%.'),
  fact('A curve of 100% means that no learning takes place.', 'A curve of 100% means that learning is as fast as it can be.', 'The average stays at 100% of what it was, so every unit takes the same time.'),
  fact('Total labour time still rises with each unit, but by less and less.', 'Total labour time falls with each further unit.', 'Each new unit needs some time. Only the average and the time of the next unit fall.'),
  fact('The saving in hours for each further unit is large at first and small later.', 'The saving in hours for each further unit is small at first and large later.', 'Doublings come quickly at the start: 1, 2, 4. Later each one takes many units.'),
  fact('A later unit takes less time than the average of all units made so far.', 'A later unit takes exactly the average time of all units made so far.', 'The average still contains the slow first units.'),
  fact('On a curve of 90%, the second unit takes 80% of the time of the first.', 'On a curve of 90%, the second unit takes 90% of the time of the first.', 'The average of the two is 90, so together they take 180. That leaves 80 for the second.'),
  fact('The curve was first described from the building of aircraft.', 'The curve was first described from the baking of bread.', 'In the 1930s it was seen that the labour for each aircraft fell steadily as more were built.'),
  fact('In this model the learning rate must be above 50%.', 'In this model the learning rate may be as low as 20%.', 'At 50% two units together would take no longer than the first one alone. The second would then need no time at all.'),
];
const idea = factTemplate({ id: 'C48.true-learning-curve', conceptId: 'c1', difficulty: 'easy', about: 'the learning curve under the cumulative average time model', facts: IDEA, hints: ['Try the statement on a first unit of 100 hours and a second one.'] });

const words = matchTemplate({
  id: 'C48.match-learning-words',
  conceptId: 'c1',
  difficulty: 'medium',
  intro: 'Match each term of the learning curve with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Learning rate', 'The percentage to which the average time falls at a doubling'],
    ['Cumulative average time', 'Total time so far ÷ total units so far'],
    ['Incremental time', 'The extra time that the next unit or lot needs'],
    ['Learning index', 'The log of the learning rate ÷ the log of 2'],
    ['Steady state', 'The stage from which on every unit takes the same time'],
    ['Experience curve', 'The same thought carried over from labour hours to total cost'],
    ['Unit time model', 'A model in which the time of the last unit, not the average, falls at a doubling'],
  ],
  hints: ['Is it a percentage, an average, an extra amount or a stage?'],
});

// ---------------------------------------------------------------- c4

const INDEX: Fact[] = [
  fact('The index of an 80% curve is negative, because the average time falls as units grow.', 'The index of an 80% curve is positive, because the number of units grows.', 'The log of 0.8 is below nil. Units raised to a negative power give a factor below 1.'),
  fact('The index is found by dividing the log of the learning rate by the log of 2.', 'The index is found by dividing the log of 2 by the log of the learning rate.', 'One doubling must bring the factor to the learning rate: 2 to the power of the index = the rate.'),
  fact('The formula y = a × x to the power b gives the average time for the first x units.', 'The formula y = a × x to the power b gives the total time for the first x units.', 'To get the total, multiply the result by x.'),
  fact('In the formula, a stands for the time of the first unit or first lot.', 'In the formula, a stands for the average time of all units made.', 'At x = 1 the factor is 1, so the formula gives the first time.'),
  fact('With the index, the average can be found for any number of units, such as 5 or 13.', 'With the index, the average can be found only for 2, 4, 8 and further doublings.', 'Doublings are merely the points that can be found without logs.'),
  fact('If the first lot has 10 pieces, 40 pieces count as 4 in the formula.', 'If the first lot has 10 pieces, 40 pieces count as 40 in the formula.', 'x counts in lots when a is the time for a lot.'),
  fact('A curve of 70% has an index further below nil than a curve of 90%.', 'A curve of 90% has an index further below nil than a curve of 70%.', 'Faster learning means a steeper fall: about −0.515 against −0.152.'),
  fact('At a learning rate of 100% the index is nil.', 'At a learning rate of 100% the index is 1.', 'The log of 1 is nil. Any number to the power nil is 1, so the time never changes.'),
];
const index = factTemplate({ id: 'C48.true-index-of-the-curve', conceptId: 'c4', difficulty: 'easy', about: 'the formula of the learning curve and its index b', facts: INDEX, hints: ['Put x = 1 and x = 2 into the formula and see what happens.'] });

// ---------------------------------------------------------------- c5

const costs = classifyTemplate({
  id: 'C48.why-does-this-cost-per-unit-move',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    learn: { label: 'It falls, as fewer labour hours are needed', means: 'That is so when the cost is paid by the labour hour, because learning saves hours.' },
    same: { label: 'It stays the same for each unit', means: 'That is so when each unit needs the same quantity at the same price, however skilled the workers are.' },
    spread: { label: 'It falls, as a fixed sum is spread wider', means: 'That is so when the total does not change and more units share it. It would happen without any learning.' },
    bulk: { label: 'It falls, as larger purchases are cheaper', means: 'That is so when the price falls with the quantity bought. The skill of the workers plays no part in it.' },
  },
  ask: 'More and more units of a new product are made by hand. What happens to this cost per unit, and why?',
  conventions: ['Wage rates and machine settings do not change.'],
  hints: ['Is it paid by the hour, by the unit or as a lump sum?'],
  items: [
    item('Wages of the fitters, paid by the hour', 'learn', 'same', 'Fewer hours for each unit mean less wages for each unit.'),
    item('Variable overhead that is charged at ₹ 40 for each labour hour', 'learn', 'spread', 'It follows the labour hours, and these fall.'),
    item('Electric hand tools, whose use depends on the hours the fitters work', 'learn', 'same', 'Shorter working time means less use of the tools.'),
    item('The engine that goes into every boat, at a fixed list price', 'same', 'bulk', 'Every boat needs one engine, whoever builds it and however fast.'),
    item('A licence fee of ₹ 2,000 for each unit sold', 'same', 'spread', 'It is due for each unit and has nothing to do with hours.'),
    item('Workers’ pay at a fixed piece rate for each unit', 'same', 'learn', 'At a piece rate the gain in speed goes to the workers. The firm pays the same for each unit.'),
    item('The yearly rent of the workshop', 'spread', 'same', 'The rent stays as it is, and more units share it.'),
    item('The salary of the one supervisor, fixed for the year', 'spread', 'learn', 'It does not depend on hours. Only the number of units that share it changes.'),
    item('The cost of drawings made once, before the first unit', 'spread', 'learn', 'It was spent once, and each further unit takes a smaller part of it.'),
    item('Steel sheets, for which the supplier allows 5% off large orders', 'bulk', 'learn', 'The saving comes from the supplier’s price list.'),
    item('Paint, now bought by the drum and no longer by the tin', 'bulk', 'spread', 'A drum costs less for each litre.'),
    item('Freight on parts, cheaper for each part when a full lorry is ordered', 'bulk', 'learn', 'It depends on the size of the order, not on skill.'),
  ],
});

// ---------------------------------------------------------------- c7

const holds = classifyTemplate({
  id: 'C48.where-does-learning-hold',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    yes: { label: 'The curve should hold well', means: 'That is so when new hand work is repeated by the same people without long breaks.' },
    machine: { label: 'No, machines set the pace', means: 'That is so when machines do the work. The skill of the workers then hardly changes the time.' },
    gap: { label: 'No, what was learnt is lost again', means: 'That is so when long breaks or new people send the work back to the start of the curve.' },
    done: { label: 'No, the learning is over already', means: 'That is so when the product is old and familiar and the time has become steady.' },
  },
  ask: 'Will a learning curve describe the labour hours of this work?',
  hints: ['Is the work new, done by hand, repeated and done by the same people without long breaks?'],
  items: [
    item('The same twelve fitters build a new type of rescue boat, one after the other, through the year.', 'yes', 'done', 'The work is new, complex, done by hand and repeated by one team.'),
    item('A team that stays together assembles by hand the first fifty units of a complicated scanner.', 'yes', 'machine', 'Everything that learning needs is there.'),
    item('A steady crew installs lifts of a new design in thirty equal buildings, without a break.', 'yes', 'gap', 'The task is new and comes back again and again.'),
    item('Robots weld a new car frame. People only watch the screens.', 'machine', 'yes', 'The product is new, but the robots work at the speed that was set.'),
    item('A new soft drink is filled by an automatic line at 300 bottles a minute.', 'machine', 'done', 'The line runs at a fixed speed from the first day.'),
    item('A newly bought computer-controlled lathe cuts a new part by a stored program.', 'machine', 'yes', 'The program fixes the time for each piece.'),
    item('A new type of festival float is built once a year by whoever is free that week.', 'gap', 'yes', 'A year passes in between, and the people change.'),
    item('A yard builds a new type of barge, but most of its workers leave after a few months.', 'gap', 'yes', 'Newcomers begin with the slow first steps again.'),
    item('A museum orders a new kind of glass case every two years from a shop whose joiners change each time.', 'gap', 'done', 'Nobody carries the skill over to the next order.'),
    item('The same potters have made one kind of lamp by hand for fifteen years.', 'done', 'yes', 'The potters have long reached their steady speed.'),
    item('A bakery has shaped the same loaf by hand, with the same staff, since 1998.', 'done', 'machine', 'It is hand work, but nothing is left to learn.'),
    item('Skilled weavers go on with a pattern of which they have already made nine thousand pieces.', 'done', 'yes', 'The next doubling would need nine thousand more. The time no longer falls noticeably.'),
  ],
});

const USES: Fact[] = [
  fact('A standard time taken from the first few units will soon be too loose.', 'A standard time taken from the first few units will soon be too tight.', 'Workers get faster, so favourable efficiency variances would appear without any special effort.'),
  fact('A firm that knows its curve can quote a lower price for a large order of a new product.', 'A firm that knows its curve must quote a higher price for a large order of a new product.', 'The later units need fewer hours, so the average cost falls.'),
  fact('Fewer hours for each unit also mean faster delivery with the same workers.', 'Learning changes the cost of a unit, but never the date of delivery.', 'The same workforce finishes more units each month.'),
  fact('Paying a fixed piece rate from the first day would hand the whole gain from learning to the workers.', 'Paying a fixed piece rate from the first day would hand the whole gain from learning to the firm.', 'The firm would pay the same for each unit, however short its time has become.'),
  fact('Cash plans for a new product should allow for high wages for each unit at the start.', 'Cash plans for a new product should assume equal wages for each unit from the start.', 'The first units take the most hours, while money from sales is still to come.'),
  fact('A learning rate found for one product need not hold for another one.', 'A learning rate found for one product can be used for every product of the firm.', 'It depends on how much hand work there is, how hard the task is and who does it.'),
  fact('Savings from a new machine should not be read as learning.', 'Savings from a new machine show that the learning rate has improved.', 'The curve speaks of the same work done by people who grow more skilled.'),
  fact('Too much trust in learning can lead to prices that never cover the cost.', 'Trust in learning cannot lead to losses, because time always falls as planned.', 'If the workers change or the work stops, the hoped-for savings do not come.'),
];
const uses = statementsTemplate({ id: 'C48.three-statements-on-its-use', conceptId: 'c7', difficulty: 'medium', about: 'using the learning curve', facts: USES, hints: ['Ask who gets faster, and what that changes: cost, price, dates or standards.'] });
/** A true-or-false statement stands alone, so one that is true under this model only has to name the model. */
const alone = IDEA.slice(3, 7).map((x) => (x.t.startsWith('On a curve of 90%') ? { ...x, t: `Under the cumulative average time model: ${x.t}`, f: `Under the cumulative average time model: ${x.f}` } : x));
const tf = tfTemplate({ id: 'C48.tf-learning-curve', conceptId: 'c1', difficulty: 'medium', facts: [...alone, ...USES.slice(0, 3), ...INDEX.slice(4, 7)], hints: ['Try it with a first unit of 100 hours, or with a team that has just begun.'] });

const CASES: Scene[] = [
  {
    stem: 'The first unit of a product took 100 hours. Under the **cumulative average time** model, an 80% curve gives 60 hours for the second unit. Under the **unit time** model, how long does an 80% curve give for the second unit?',
    correct: '80 hours',
    wrong: [
      err('60 hours', 'Used the other model.', 'There the average of both units is 80. In the unit time model, 80% applies to the second unit itself.', true),
      err('64 hours', 'Applied the rate twice.', 'From one to two units there is one doubling.'),
      err('40 hours', 'Halved the average of 80.', 'The unit time model gives the time of the second unit directly.'),
    ],
    why: 'In the unit time model the time of the last unit falls to 80% when the number doubles. So the same rate means fewer savings than in the average model.',
  },
  {
    stem: 'A firm’s workers follow an 80% curve. After the fourth unit all of them leave, and an equally able new team builds the next four alone. How do the hours for units 5 to 8 compare with those for units 1 to 4?',
    correct: 'They are equal',
    wrong: [
      err('They are 60% of them', 'Let the new team go on where the old one stopped.', 'With the old team the ratio would have been 1.6 − 1 = 0.6. The new team starts from the beginning.', true),
      err('They are 80% of them', 'Applied the learning rate to the hours of the lots.', 'The rate is for one team that goes on learning.'),
      err('They are twice as many', 'Took the change of team as a loss of speed below the start.', 'An equally able team needs as long as the first team did for its first four.'),
    ],
    why: 'Skill went away with the people. The new team climbs the same curve from its first unit.',
  },
  {
    stem: 'A works quoted for 8 pumps on a 75% curve and won the order. The workers in fact learnt on a 90% curve. All other estimates were right. What is the result?',
    correct: 'More hours than planned, so less profit',
    wrong: [
      err('Fewer hours than planned, so more profit', 'Read 90% as the faster rate.', 'At 90% the average falls by only 10% at each doubling, not by 25%.', true),
      err('The hours planned, but a later delivery', 'Kept the hours.', 'Hours are what the curve decides, and they are higher at 90%.'),
      err('No change, as the first pump took the planned time', 'Looked at the first unit only.', 'The difference grows with each doubling.'),
    ],
    why: 'The average for 8 pumps was planned at about 42% of the first time, and came to about 73%.',
  },
  {
    stem: 'A cost clerk divides the hours of the second unit by those of the first, gets 70%, and reports a “70% learning curve” for use with the cumulative average time model. What is right?',
    correct: 'The curve is 85%, as the average counts',
    wrong: [
      err('The curve is 70%, as reported', 'Compared single units.', 'The model speaks of the average: (100 + 70) ÷ 2 = 85.', true),
      err('The curve is 30%, as that much was saved', 'Took the saving on one unit as the rate.', 'The rate is the percentage that remains, measured on the average.'),
      err('The curve is 49%, as there are two units', 'Applied 70% twice.', 'Two units mean one doubling.'),
    ],
    why: 'For 100 hours the first time and 70 the second, the average is 85. Using 70% would make quotes for later units far too low.',
  },
  {
    stem: 'Labour is 20% of the cost of product P and 70% of the cost of product Q. Both are new, both follow an 80% curve, and the rest of the cost is material. For which one does learning matter more when a large order is priced?',
    correct: 'For Q, as more of its cost follows the hours',
    wrong: [
      err('For P, as it has more material to save on', 'Let material fall with learning.', 'Each unit still needs its full material.', true),
      err('For both alike, as the rates are equal', 'Looked at the rate only.', 'The rate works on labour. What it means in rupees depends on how large labour is.'),
      err('For neither, as prices follow the market', 'Left cost out of the price.', 'A firm must know its cost to decide which price it can accept.'),
    ],
    why: 'One doubling lowers labour to 80%. That saves 4% of the cost of P and 14% of the cost of Q.',
  },
  {
    stem: 'A firm sets standard hours for a new product at the average of the first two units. By the sixteenth unit, workers show large favourable efficiency variances. What should the manager conclude?',
    correct: 'The standard left out learning and must be revised',
    wrong: [
      err('The workers deserve a special bonus for their effort', 'Took ordinary learning as special effort.', 'Anyone who repeats a new job gets faster. The standard should have allowed for it.', true),
      err('The hours of the first two units were wrongly booked', 'Doubted the records.', 'High hours at the start are what one expects of a new product.'),
      err('Material of better quality must have been used', 'Looked for a cause outside labour.', 'Nothing in the scene points to it, and learning explains the pattern fully.'),
    ],
    why: 'Three more doublings lie between the second and the sixteenth unit. A standard from the start of the curve is out of date.',
  },
  {
    stem: 'The first unit takes 1,000 hours. A manager argues: “At 80%, unit 3 brings the average to 80% of 80%, that is 640 hours.” What is wrong with this?',
    correct: '640 is the average at 4 units, not at 3',
    wrong: [
      err('640 is the average at 8 units, not at 3', 'Counted one doubling too many.', 'From 1 to 2 to 4 are two doublings: 80% of 80%.', true),
      err('Nothing: unit 3 is the second step after unit 1', 'Took every unit as a step.', 'The step is a doubling. From 2 units the next one ends at 4.'),
      err('640 is the time of unit 3, not the average', 'Mixed the time of a unit with the average.', '640 is an average, but it belongs to four units.'),
    ],
    why: 'For 3 units the formula is needed: 1,000 × 0.702 = about 702 hours on average.',
  },
  {
    stem: 'A price for the first order of 10 machines covered only variable cost. The firm now quotes for 30 more. Its sales head says: “We learnt on the first order, so the new cost must not include any time spent on the first 10.” Is that right?',
    correct: 'Yes: the hours for 40 less those for 10 count',
    wrong: [
      err('No: the average time for all 40 must be used', 'Brought the slow first units back in.', 'Those hours have been worked and paid. They do not change with the new order.', true),
      err('No: the 30 must be costed like a first order', 'Started the curve again.', 'The workers keep what they have learnt.'),
      err('Yes: the hours of machine number 10 count, 30 times', 'Stopped the learning after the first order.', 'Unless the question says that learning stops, it goes on over the next 30.'),
    ],
    why: 'For a new decision only the extra hours matter, and these are the difference between two totals on the curve.',
  },
];
const cases = sceneTemplate({ id: 'C48.what-goes-wrong-with-the-curve', conceptId: 'c7', difficulty: 'complex', scenes: CASES, hints: ['Which units or people does the rate refer to?', 'Try it with a first unit of 100 hours.'] });

export const wordTemplates: Template[] = [idea, words, index, costs, holds, uses, tf, cases].map((t) => twoMarks(t as Template));
