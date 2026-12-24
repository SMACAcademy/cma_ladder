/** T28 word templates: why machines are replaced, what happens to each cost with age, and group against single replacement. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './T28.shared';

type Cause = 'wear' | 'sudden' | 'better' | 'small';
const cause = classifyTemplate<Cause>({
  id: 'T28.name-the-cause',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    wear: { label: 'It wears out little by little', means: 'This cause shows as upkeep that rises, or work that gets worse, year after year.' },
    sudden: { label: 'It fails suddenly and completely', means: 'This cause fits items that work fully until the moment they stop.' },
    better: { label: 'It is out of date: a better kind exists', means: 'This cause needs a newer kind that does the same work better or for less.' },
    small: { label: 'It is too small for the work of today', means: 'This cause needs a volume of work that has outgrown the machine.' },
  },
  ask: 'What is the reason for replacing it?',
  hints: ['Has the item itself changed, or has the world around it changed?'],
  items: [
    item('Each year a bus needs more diesel and more repairs than the year before.', 'wear', 'better', 'The costs creep up with age. No newer kind of bus is mentioned.'),
    item('The cylinders of a pump leak a little more each season, so it moves less and less water for the same power.', 'wear', 'small', 'The pump itself gets worse. The need for water has not grown.'),
    item('A lathe that is twelve years old still turns, but the share of faulty parts rises from year to year.', 'wear', 'sudden', 'The work gets worse slowly. There is no single moment of failure.'),
    item('The knives of a paper cutter get blunt with use, and sharpening them takes longer every month.', 'wear', 'sudden', 'The loss comes little by little with use.'),
    item('An oven keeps its heat less well each year, and its gas bill grows although it bakes the same number of loaves.', 'wear', 'small', 'The output is the same. Only the cost of running the oven rises.'),
    item('A lamp in a stairwell shines as on its first day until, one evening, it goes dark.', 'sudden', 'wear', 'It gives no less light with age. It works or it does not.'),
    item('A fuse protects a motor for years. Then it blows and cannot be used again.', 'sudden', 'wear', 'Its whole use ends in one moment.'),
    item('A relay in a railway signal works perfectly until it does not switch any more.', 'sudden', 'wear', 'Between new and dead there is no state of being worn.'),
    item('The chip of a price display gives no sign of age. One day the display stays blank.', 'sudden', 'better', 'The part stops without warning. Nobody wants a newer display here.'),
    item('A desk calculator firm still makes sound machines, but phones now do the same job at no extra cost.', 'better', 'wear', 'The machines are as good as ever. Something better has come.'),
    item('A typesetting machine is in perfect order. A computer does the work in a tenth of the time.', 'better', 'small', 'A new kind does the same work faster. The volume of work has not grown.'),
    item('A hospital has a sound film scanner, but digital ones need no film and show the picture at once.', 'better', 'wear', 'The old scanner works as before. The digital kind saves film and time.'),
    item('Motors that use half the power for the same work have come on the market. The old motors run as well as when they were new.', 'better', 'wear', 'The old motors have not got worse. The new kind costs less to run.'),
    item('A bakery’s mixer is in good order, but orders have doubled and it cannot mix enough dough in a day.', 'small', 'wear', 'The mixer does what it always did. The orders have outgrown it.'),
    item('A village school’s generator runs well. Since the new wing was built, it cannot supply all rooms at once.', 'small', 'better', 'The need for power has grown beyond the generator.'),
    item('A lift for four people is as good as new. The building has gained three floors, and long queues form.', 'small', 'better', 'The lift is sound. The number of people is now too large for it.'),
    item('A dairy’s cooling tank is sound, but farmers now bring more milk than it can hold.', 'small', 'wear', 'The tank has not changed. The milk has grown in volume.'),
  ],
});

type Move = 'down' | 'up' | 'same' | 'past';
const effect = classifyTemplate<Move>({
  id: 'T28.what-a-longer-life-does',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    down: { label: 'Its share of each year gets smaller', means: 'This holds for a loss in value that is spread over more years.' },
    up: { label: 'It gets larger as the machine ages', means: 'This holds for costs that grow with wear.' },
    same: { label: 'It is the same in every year at any age', means: 'This holds for costs that do not depend on the age of the machine.' },
    past: { label: 'It is past and plays no part any more', means: 'This holds only for sums that no choice can change now.' },
  },
  ask: 'The firm looks for the best number of years to keep a machine. How does this item behave, if the machine is kept longer?',
  hints: ['Is the item spread over the years, does it grow with wear, does it depend on age at all, or is it over?'],
  items: [
    item('The price of the next machine, less what it will bring when it is sold as scrap after its last year.', 'down', 'same', 'The same loss is divided by more years.'),
    item('The cost of bringing the next machine to the factory and setting it up, paid once for each machine.', 'down', 'same', 'It is paid once and spread over all years of use.'),
    item('The fee for registering a van, paid once when it is bought.', 'down', 'same', 'One payment serves all years. The more years, the less falls on each.'),
    item('The cost of training the workers, needed once each time a new machine comes.', 'down', 'same', 'It comes back only with the next machine, so a longer life spreads it further.'),
    item('Repairs of the gearbox, which are needed more and more often.', 'up', 'same', 'They grow with wear.'),
    item('Diesel for the same number of kilometres, as the engine loses power.', 'up', 'same', 'The same work takes more fuel in an old engine.'),
    item('Pay for hours in which the workers wait while the machine stands still for repair.', 'up', 'same', 'An older machine stands still more often.'),
    item('Material wasted on parts that come out faulty because the bearings have play.', 'up', 'same', 'Worn bearings spoil more and more parts.'),
    item('Oil for a compressor whose seals leak more from year to year.', 'up', 'down', 'Leaking seals use more oil with age.'),
    item('Rent for the floor on which the machine stands.', 'same', 'down', 'The rent is due for any machine, old or new.'),
    item('The wage of the one operator, who is needed for an old and for a new machine alike.', 'same', 'up', 'The wage does not depend on the age of the machine.'),
    item('A yearly road tax that is equal for old and new buses.', 'same', 'up', 'The tax is due every year, whatever the age.'),
    item('Material that goes into the product, if the machine wastes none at any age.', 'same', 'up', 'The product needs the same material in every year.'),
    item('The price of an earlier machine that was scrapped two years ago.', 'past', 'down', 'It was paid for another machine, which is gone.'),
    item('The fee of an adviser who was paid last year for a study of the machines on the market.', 'past', 'same', 'The fee has been paid and will not come back under any plan.'),
    item('The loss from a fire that destroyed a store of spare parts last year.', 'past', 'up', 'The fire is over. No choice of years changes that loss.'),
  ],
});

const CAUSES: Fact[] = [
  fact('A machine can be out of date although it works as well as on its first day.', 'A machine can be out of date only once it no longer works well.', 'Being out of date depends on what newer kinds can do.'),
  fact('Wear raises running costs, while a better kind on the market leaves those of the old machine as they are.', 'A better kind on the market raises the running costs of the old machine.', 'The new kind changes the comparison, not the old machine.'),
  fact('With slow wear, the question is at what age to replace.', 'With slow wear, the question is whether to replace one or all at a time.', 'Costs rise with age, so there is a best age for each machine.'),
  fact('With sudden failure, the question is whether to replace singly or in groups.', 'With sudden failure, the question is in which year repairs become too dear.', 'Such items are not repaired. They work or they are thrown away.'),
  fact('A lamp is replaced and not repaired, so it has no running repairs to compare.', 'A lamp becomes dearer to repair each month, like a lorry.', 'Items that fail completely have only two states: working and failed.'),
  fact('A machine may be replaced because it is too small, though nothing is wrong with it.', 'A machine that is too small for the orders counts as worn out.', 'The need has grown. The state of the machine has not changed.'),
  fact('Good upkeep slows wear but cannot stop a machine from going out of date.', 'Good upkeep stops wear and also stops a machine from going out of date.', 'New inventions come from outside the firm.'),
  fact('A failure costs more than the new part if work stops at the same time.', 'A failure costs just the price of the new part, even if work stops.', 'Lost output and idle workers are part of the cost of a failure.'),
  fact('Quick technical progress is a reason to expect a shorter useful life.', 'Quick technical progress is a reason to expect a longer useful life.', 'A better kind may come before the old one is worn out.'),
  fact('Replacing too early wastes part of the price, and replacing too late costs more in upkeep.', 'Replacing too early costs more in upkeep, and replacing too late wastes part of the price.', 'The best age balances the two.'),
  fact('The age at which a machine breaks beyond repair may lie long after the best age for replacing it.', 'The best age for replacing a machine is the age at which it breaks beyond repair.', 'Long before that, upkeep can cost more than a new machine would.'),
  fact('An item with a small price can still be worth replacing before it fails.', 'An item with a small price is never worth replacing before it fails.', 'Its failure may stop a line, or a visit to replace it may cost far more than the item.'),
];

const WEAR: Fact[] = [
  fact('The average yearly cost first falls and then rises, as upkeep grows with age.', 'The average yearly cost falls for as long as the machine is kept, as upkeep grows with age.', 'At first the price is spread over more years. Later the growing upkeep outweighs this.'),
  fact('While one more year costs less than the average so far, the average falls.', 'While one more year costs less than the average so far, the average rises.', 'A figure below the average pulls the average down.'),
  fact('A machine should go when the next year would cost more than the average up to now.', 'A machine should go when the next year would cost more than the year before.', 'Costs rise nearly every year. What counts is when a single year costs more than the average.'),
  fact('The cost of keeping a machine for one more year includes the fall in its resale value in that year.', 'The cost of keeping a machine for one more year is its running cost of that year alone.', 'If it is sold a year later, it brings less.'),
  fact('If the resale value is the same at any age, one more year costs just its running cost.', 'If the resale value is the same at any age, one more year costs nothing but the scrap value.', 'Nothing is lost by selling later, so only upkeep counts.'),
  fact('With equal running costs in all years and a fixed scrap value, a longer life would always lower the average.', 'With equal running costs in all years and a fixed scrap value, the best life would be one year.', 'Only the loss in value would be left to spread, over as many years as possible.'),
  fact('Compared on yearly averages, machines with different lives can be set against each other.', 'Compared on total costs, machines with different lives can be set against each other.', 'A machine that lasts longer has a higher total but also serves for more years.'),
  fact('An old machine should give way to a better kind when a coming year with it costs more than the lowest yearly average of the better kind.', 'An old machine should give way to a better kind when its own average since the purchase is above that of the better kind.', 'What the old machine has cost so far cannot be changed. Only coming years count.'),
  fact('With interest, costs of different years are made comparable by present value factors.', 'With interest, costs of different years are made comparable by adding them up.', 'A rupee paid later weighs less than a rupee paid today.'),
  fact('With interest, the present value of all costs is divided by the sum of the factors of the payment dates.', 'With interest, the present value of all costs is divided by the number of years.', 'Equal yearly sums are worth less the later they are paid, so each date counts with its factor.'),
  fact('The present value of the resale is taken off the other costs.', 'The present value of the resale is added to the other costs.', 'The sale brings money in and so lowers the cost of the machine.'),
  fact('The present value of all costs of a machine is higher for a longer life, if every year costs money.', 'The present value of all costs of a machine is lowest for the best life.', 'More years mean more payments. Only the equal yearly cost shows which life is best.'),
];

const SUDDEN: Fact[] = [
  fact('In a group replacement, items that still work are thrown away as well.', 'In a group replacement, only items that no longer work are thrown away.', 'All are replaced on one day. The saving lies in the lower cost for each.'),
  fact('Group replacement can pay only if an item costs less in the group than singly.', 'Group replacement can pay even if an item costs as much in the group as singly.', 'It discards good items, so it needs a lower cost for each to make up for that.'),
  fact('Replacements put in after a failure can fail before the next group replacement too.', 'Replacements put in after a failure always last until the next group replacement.', 'Some new items fail in their first month, whenever they are put in.'),
  fact('In the long run, the failures of a month are the number of items divided by the average life.', 'In the long run, the failures of a month are the number of items times the average life.', '600 items that last 3 months on average need 200 new ones a month.'),
  fact('If items were as likely to fail when new as when old, group replacement would not help.', 'If items were as likely to fail when new as when old, group replacement would help most.', 'A new item would then be no safer than an old one, so replacing a working one gains nothing.'),
  fact('The best interval is the one with the lowest cost for a month on average.', 'The best interval is the one with the fewest single failures.', 'A very short interval has few failures but pays for the whole group again and again.'),
  fact('Before group replacement is chosen, its lowest monthly cost is compared with that of single replacement.', 'Before group replacement is chosen, its cost for one interval is compared with a month of single replacement.', 'Both plans must be compared for the same length of time.'),
  fact('Up to the next group replacement, those that fail are still replaced one by one.', 'Up to the next group replacement, those that fail stay as they are.', 'The place cannot do without them, so both kinds of cost arise.'),
  fact('A lower price for each item in the group tends to make a shorter interval worth while.', 'A lower price for each item in the group tends to make a longer interval worth while.', 'If the group costs little, it can be repeated more often to avoid single failures.'),
  fact('A visit to replace one lamp can cost more than the lamp itself.', 'A visit to replace one lamp costs less than its share in a group replacement.', 'The worker must come, set up a ladder and leave again for a single piece.'),
  fact('The shares that fail in each month of life add up to 100%.', 'The shares that fail in each month of life add up to the average life.', 'Every item fails at some time, and just once.'),
  fact('The average life is found by weighing each month with the share that fails in it.', 'The average life is found by adding the months and dividing by their number.', 'Few fail in some months and many in others.'),
  fact('If older items fail more often, and all are new on one day, the failures of a month swing at first and settle later.', 'If older items fail more often, and all are new on one day, the failures are the same in each month from the start.', 'At first all are of one age. Later the ages are mixed.'),
];

const SCENES: Scene[] = [
  {
    stem: 'Two lorries do the same work. Lorry P has cost ₹ 2,40,000 a year on average since it was bought, and next year it would cost ₹ 1,90,000. A new Lorry Q would cost ₹ 2,10,000 a year on average, if it is kept for its best time. What should the firm do now?',
    correct: 'Keep P for next year, as that year costs less than Q',
    wrong: [err('Buy Q now, as P has the higher average up to now', 'Compared averages since the purchase.', 'The past cost of P is the same whatever the firm does now. The coming year costs ₹ 1,90,000.', true), err('Buy Q now, as a new lorry has lower repairs than P', 'Looked at one kind of cost only.', 'The yearly cost of Q contains its loss in value too, and it is ₹ 20,000 above that of P.'), err('Keep P until it breaks, as it is cheaper than Q', 'Took the result of one year for all years.', 'The cost of P will rise. The comparison must be made again each year.')],
    why: 'Next year P costs ₹ 1,90,000 and Q ₹ 2,10,000. The question must be put again a year later.',
  },
  {
    stem: 'A hall has 900 lamps under a high roof. For any replacement, a tower must be hired for ₹ 6,000 a day. In one day all 900 can be replaced. What speaks for a group replacement here?',
    correct: 'The hire is paid once for all lamps and not for each failure',
    wrong: [err('Lamps that are bought together all fail on the same day', 'Took one age for one life.', 'Lamps of one age still fail in different months.', true), err('After a group replacement, no lamp will fail before the next', 'Expected no failures at all.', 'Some lamps fail early, even when all are new.'), err('Lamps that still work can be sold for their full price', 'Counted a gain that does not exist.', 'Used lamps bring little or nothing. Throwing them away is the drawback of the plan.')],
    why: 'The cost of the tower is spread over 900 lamps. For a single lamp the same hire is due.',
  },
  {
    stem: 'A works manager says: “This press has cost us less for each year that we kept it. Let us keep it for good.” The averages were ₹ 90,000, ₹ 76,000 and ₹ 71,000. Next year alone would cost ₹ 84,000. What do you advise?',
    correct: 'Replace it now, as the next year costs more than ₹ 71,000',
    wrong: [err('Keep it, as the average has fallen in every year so far', 'Carried a trend on without a look at the next year.', 'With ₹ 84,000 for the next year, the average would rise to ₹ 74,250.', true), err('Keep it, as ₹ 84,000 is less than the average of ₹ 90,000', 'Compared with the first year.', 'The average up to now is ₹ 71,000, and a new press can reach that figure again.'), err('Replace it one year later, when the average has risen', 'Waited until the harm was done.', 'The figure for next year is known today, and it lies above the average.')],
    why: 'A year at ₹ 84,000 lifts the average of ₹ 71,000. A new press of the same kind can again reach ₹ 71,000.',
  },
  {
    stem: 'A town replaces 5,000 street lamps every 6 months in a group. The price of a group replacement for each lamp rises sharply, while a single replacement costs the same as before. In which direction should the town look?',
    correct: 'Longer intervals, or replacing lamps only as they fail',
    wrong: [err('Shorter intervals, so that fewer single failures arise', 'Moved the interval the wrong way.', 'The dearer group replacement would then be paid even more often.', true), err('The same interval, as the lamps last as long as before', 'Looked only at the life of the lamps.', 'The best interval depends on both prices as well.'), err('A group replacement each time that one lamp has failed', 'Mixed up the two plans.', 'That would mean replacing all 5,000 lamps almost every day.')],
    why: 'The dearer the group, the less often it should be paid. If it is too dear, single replacement is best.',
  },
  {
    stem: 'For a machine without interest, the yearly average is lowest after 5 years. The accountant now adds interest on all sums. The price is high and is paid at once, and running costs come later. What is likely to happen to the best age?',
    correct: 'It stays or moves later, as the early price weighs more',
    wrong: [err('It moves earlier, as interest makes every year dearer', 'Took interest for one more running cost.', 'Interest makes later sums lighter, and the growing upkeep comes late.', true), err('It cannot change, as all sums are treated in the same way', 'Thought that one rate treats all dates alike.', 'The same rate reduces later sums more than early ones.'), err('It becomes 1 year, as money today is worth more', 'Drew too much from a true idea.', 'A change each year would mean paying the high price each year.')],
    why: 'Interest takes weight from the late, rising upkeep and leaves the price in full. So there is less reason for an early change.',
  },
  {
    stem: 'A failed sensor in a cold store costs ₹ 300 to replace. If it fails, goods of ₹ 40,000 may spoil. The accountant compares group and single replacement, taking ₹ 300 as the cost of a failure. What is wrong?',
    correct: 'The spoiled goods belong to the cost of a failure too',
    wrong: [err('The price of the sensors has to be left out of both plans', 'Left out a cost that differs.', 'The number of sensors bought differs between the plans, so their price counts.', true), err('A group plan is never used for sensors in a cold store', 'Made a rule out of the kind of item.', 'Any item that fails suddenly can be replaced in groups, if this costs less.'), err('Failures should be counted for a year and not for a month', 'Took the unit of time for the mistake.', 'Any period will do, if both plans use the same one.')],
    why: 'A failure costs all that it causes: the part, the visit and the harm. With the goods, preventing failures is worth far more.',
  },
  {
    stem: 'New belts are tested. 10% fail in each month of the test, counted on those still running, whether the belts are one month old or ten. Is it wise to replace belts that still run every five months?',
    correct: 'No, as a new belt is as likely to fail as the old one',
    wrong: [err('Yes, as belts that are five months old must be worn', 'Judged by age and not by the test.', 'The test shows no more failures among older belts than among new ones.', true), err('Yes, as four in ten belts have failed after five months', 'Took the past failures for the risk ahead.', 'Those have been replaced already. A belt that still runs is no worse than a new one.'), err('No, as the average life of the belts is only ten months', 'Gave a reason that proves nothing.', 'With the same average life, replacing early can pay if older belts fail more often.')],
    why: 'Replacing a working item helps only if older items fail more often. Here age makes no difference.',
  },
  {
    stem: 'A taxi can be sold today for ₹ 3,00,000 and in a year for ₹ 2,20,000. Its running costs next year would be ₹ 1,50,000. The owner says that next year costs ₹ 1,50,000. How much too low is this?',
    correct: '₹ 80,000, the fall in the resale value during the year',
    wrong: [err('₹ 2,20,000, the resale value that is left at the end', 'Took what is left for what is lost.', 'The owner still has the ₹ 2,20,000 at the end of the year.', true), err('₹ 3,00,000, the money that is tied up in the taxi today', 'Took the whole value for the cost of a year.', '₹ 2,20,000 of it can still be had after the year.'), err('Nothing, as the taxi is not sold during the year', 'Counted only sums that are paid out.', 'By waiting a year, the owner gets ₹ 80,000 less for it.')],
    why: 'By keeping the taxi, the owner gives up ₹ 3,00,000 now and gets ₹ 2,20,000 later. Interest is left out here.',
  },
  {
    stem: 'A firm’s single replacements cost ₹ 45,000 a month. The best group plan costs ₹ 1,05,000 for each period of three months, single failures included. The manager says: “₹ 1,05,000 is more than twice as much.” What do you answer?',
    correct: 'The group plan is cheaper, as it costs ₹ 35,000 a month',
    wrong: [err('The manager is right, so single replacement should stay', 'Compared three months with one.', 'The ₹ 1,05,000 covers three months.', true), err('Both cost the same, once all failures are counted', 'Guessed that the plans balance.', 'The failures are already in the ₹ 1,05,000. ₹ 35,000 and ₹ 45,000 are not the same.'), err('The group plan saves ₹ 60,000 in each of the months', 'Took the difference of two unlike figures.', 'The saving is ₹ 45,000 − ₹ 35,000 = ₹ 10,000 a month.')],
    why: '₹ 1,05,000 ÷ 3 = ₹ 35,000 a month, against ₹ 45,000 now.',
  },
  {
    stem: 'A printer keeps no record of repairs for each machine, only one total for the whole works. Why does this stand in the way of a good decision on when to replace a press?',
    correct: 'It does not show how the upkeep of each press grows with age',
    wrong: [err('It does not show the book value of each press at the year end', 'Looked for a figure that plays no part.', 'The book value does not decide when to replace. The upkeep does.', true), err('Without such records, the tax office does not allow any repairs', 'Gave a reason outside the question.', 'The question is about choosing the best year, not about tax.'), err('A total for the works is always lower than the sum of the parts', 'Made up a rule.', 'The total is the same. What is lost is which press caused it, and when.')],
    why: 'The best age is found from the cost of each year of a machine’s life. For this, costs must be recorded by machine and by year.',
  },
  {
    stem: 'A machine should be replaced after 6 years by the yearly averages. In year 4 the maker announces a new kind that needs half the power. What should the firm do with the plan of 6 years?',
    correct: 'Compare each coming year with the lowest average of the new kind',
    wrong: [err('Keep to it, as the best year was worked out correctly at the start', 'Treated a plan as fixed when the facts changed.', 'It was right for a change to the same kind of machine. Now a better kind can be had.', true), err('Change at once, as an old kind is worthless when a new one appears', 'Took a better kind for a reason to act at once.', 'The old machine may still be cheaper for a year or two.'), err('Keep to it, as the new kind can be bought after year 6 in any case', 'Put off a question that is open today.', 'If the new kind is cheaper than year 5 of the old one, waiting costs money.')],
    why: 'The new kind sets a new measure: its lowest yearly average. The old machine stays only while a coming year costs less.',
  },
  {
    stem: 'By the figures, replacing all fuses every 2 months costs ₹ 20,100 a month, and every 3 months ₹ 20,000. The fuses can be reached only when the plant stands still, and it stands still every 2 months for cleaning. What is the sensible choice?',
    correct: 'Every 2 months, as it fits the stop that is made in any case',
    wrong: [err('Every 3 months, as the calculation shows the lowest cost', 'Followed a small difference and forgot the stop.', 'An extra stop of the plant would cost far more than ₹ 100 a month.', true), err('Only on failure, as the two plans cost nearly the same', 'Drew a third plan from two equal ones.', 'That the two are close says nothing about waiting for failures.'), err('Every 5 months, so that both rhythms are used at once', 'Added the two intervals.', 'The figures give no support for so long an interval, and the plant does not stop then either.')],
    why: 'The difference is ₹ 100 a month. The figures leave out the cost of stopping the plant, and this decides.',
  },
];

export const wordTemplates: Template[] = [
  cause,
  effect,
  factTemplate({ id: 'T28.true-about-causes', conceptId: 'c1', difficulty: 'easy', about: 'reasons for replacing machines and parts', facts: CAUSES, hints: ['Think of a lorry, a lamp and an old computer.'] }),
  factTemplate({ id: 'T28.true-about-group-replacement', conceptId: 'c7', difficulty: 'medium', about: 'items that fail suddenly', facts: SUDDEN, hints: ['Picture a hall with a thousand lamps, all put in on one day.'] }),
  tfTemplate({ id: 'T28.tf-best-age', conceptId: 'c3', difficulty: 'medium', facts: WEAR, hints: ['Try the statement on a machine with three years of simple figures.'] }),
  statementsTemplate({ id: 'T28.three-statements-on-replacement', conceptId: 'c4', difficulty: 'complex', about: 'the best age of a machine', facts: WEAR, hints: ['What counts for the future, and how are years made comparable?'] }),
  sceneTemplate({ id: 'T28.advice-on-replacement', conceptId: 'c8', difficulty: 'complex', scenes: SCENES, hints: ['Which costs can the choice still change? Are they stated for the same length of time?'] }),
].map((t) => twoMarks(t as Template));
