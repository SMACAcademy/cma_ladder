/** N13 word templates: the two models (c1), the rate from records (c2), which hours a case needs (c3), the end of learning (c4), prices and contracts (c5), people and breaks (c6), plans and standards (c7). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from '../K/K22.shared';

const terms = matchTemplate({
  id: 'N13.match-the-term',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Marginal unit', 'The next single one, with only the hours that it adds'],
    ['Plateau', 'The stretch on which nobody gets quicker any more'],
    ['Forgetting', 'Skill that is lost while the work rests'],
    ['Relearning', 'Gaining back a skill that a break has taken away'],
    ['Factor of the curve', 'Average time so far as a part of the first time'],
    ['Learning index', 'The power to which the number of units is raised'],
    ['Start-up phase', 'The first units, which take the most hours'],
    ['Staff turnover', 'People who leave and newcomers who take their places'],
    ['Loss leader bid', 'A price below the cost of the first units, to win later ones'],
    ['Break-off clause', 'A term that pays for hours worked if the order is cut short'],
    ['Learning variance', 'The part of a labour variance that the curve foretold'],
    ['Doubling', 'The step after which the average falls to the learning rate'],
  ],
  hints: ['Begin with the pair that you are sure of.'],
});

const MODELS: Fact[] = [
  fact('In the unit time model, the learning rate belongs to the time of a single unit.', 'In the unit time model, the learning rate belongs to the average time of all units.', 'That is what the name says. In the cumulative average model it belongs to the average of all units made so far.'),
  fact('With the same rate, the cumulative average model gives fewer total hours than the unit time model.', 'With the same rate, both models give the same total hours.', 'An average of 80 for two units needs a second unit of 60. The unit model gives it 80.'),
  fact('A learning rate is of use only together with the name of its model.', 'A learning rate means the same in every model.', '80% on an average and 80% on a single unit lead to different hours for the same order.'),
  fact('In the cumulative average model, a second unit at 75% of the first time means a rate of 87.5%.', 'In the cumulative average model, a second unit at 75% of the first time means a rate of 75%.', 'First 100 and second 75 make an average of 87.5.'),
  fact('Both models agree on the time of the very first unit.', 'The two models start from different times for the very first unit.', 'Nothing has been learned yet, and an average of one unit is the unit itself.'),
  fact('In both models the saving shrinks from one unit to the next.', 'In both models each unit saves as many hours as the one before.', 'A doubling takes more and more units, so it comes more and more rarely.'),
  fact('On paper with log scales, the averages of a learning curve lie on a straight line.', 'On paper with log scales, the averages of a learning curve lie on a curve that turns upwards.', 'The log of the average falls by the same step at each doubling. This makes a rate easy to test.'),
  fact('A learning curve of 95% belongs to work that offers little to learn.', 'A learning curve of 95% belongs to work that offers very much to learn.', 'The average falls by only 5% at a doubling, as in work that machines set the pace for.'),
  fact('At a given rate, the shape of the curve does not depend on how long the first unit took.', 'At a given rate, the average falls to a smaller part if the first unit took longer.', 'The rate speaks of parts of the first time. The parts are the same for 10 hours and for 10,000.'),
  fact('The time of the last unit made is lower than the average of all, as long as people learn.', 'The time of the last unit made is higher than the average of all, as long as people learn.', 'If it were higher, the average would rise.'),
  fact('The experience curve covers all costs of a product, and the learning curve its labour hours.', 'The learning curve covers all costs of a product, and the experience curve its labour hours.', 'Experience takes in design, purchasing and methods as well as the skill of the hands.'),
  fact('A learning curve describes what usually happens, and records have to confirm it.', 'A learning curve is a law, so records need not be looked at.', 'Teams differ, and so do products. The records of the first units show whether the rate holds.'),
];
const models = factTemplate({ id: 'N13.true-of-the-two-models', conceptId: 'c1', difficulty: 'easy', about: 'the learning curve and its two models', facts: MODELS, hints: ['Try it with 100 hours for the first unit.'] });

const FINDING: Fact[] = [
  fact('A learning rate can be found from any two records of the total hours, with the help of logs.', 'A learning rate can be found only when the number of units has exactly doubled.', 'The logs turn any step, such as 4 to 11 units, into a number of doublings.'),
  fact('Over two doublings, the learning rate is the square root of the ratio of the averages.', 'Over two doublings, the learning rate is half of the ratio of the averages.', 'The average is multiplied by the rate twice.'),
  fact('To test a learning rate, total hours are first turned into averages for a unit.', 'To test a learning rate, total hours are compared with each other as they are.', 'The rate speaks of the average. Totals rise with every unit.'),
  fact('More records than two show whether one learning rate fits them all.', 'Two records are enough to prove that the learning rate is steady.', 'A rate can be worked out from any two. Only a third one can contradict it.'),
  fact('Hours lost through a power cut are taken out before a learning rate is worked out.', 'Hours lost through a power cut belong in the figures for a learning rate.', 'They say nothing about skill, and would make the team look slower than it is.'),
  fact('Records before and after a new machine should not be put on one learning curve.', 'Records before and after a new machine belong on one learning curve.', 'The machine changes the work itself. The fall of the hours would no longer show learning.'),
  fact('A learning rate from a similar product is a first guess, to be tested on the first units.', 'A learning rate from a similar product is safe enough for a contract over years.', 'Another product has another share of hand work, and often other people.'),
  fact('A small error in the learning rate grows with the number of units.', 'A small error in the learning rate loses its weight as more units are made.', 'It enters at each doubling again. Over five doublings, 80% and 82% lie 13% apart.'),
  fact('If hours are recorded by the lot, the learning curve is counted in lots.', 'If hours are recorded by the lot, the curve is still counted in pieces from the first one on.', 'The first time then belongs to a lot, and so must the number.'),
  fact('An average that still falls does not prove that people still learn.', 'An average that still falls proves that people still learn.', 'It also falls when all new units take the same time, since the slow first ones weigh less and less.'),
  fact('To see whether learning goes on, the hours of the newest units are looked at alone.', 'To see whether learning goes on, the average since the first unit is enough.', 'The average hides the newest units behind all the older ones.'),
  fact('Rework and idle time are recorded apart from the hours used for a learning curve.', 'Rework and idle time are added to the hours used for a learning curve.', 'Otherwise a bad week looks like lost skill.'),
];
const finding = factTemplate({ id: 'N13.true-of-finding-the-rate', conceptId: 'c2', difficulty: 'easy', about: 'finding a learning rate from records under the cumulative average time model', facts: FINDING, hints: ['What does the rate belong to, and what else could move the hours?'] });

type Hours = 'gap' | 'start' | 'one' | 'flat';
const whichHours = classifyTemplate<Hours>({
  id: 'N13.which-hours-does-the-case-need',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    gap: { label: 'Several units: total up to the last new one, less the total made before', means: 'It is right for a team that goes on where it stopped.' },
    start: { label: 'Total from number 1 on, for the new ones alone', means: 'It is right for people or a product at the start of the curve.' },
    one: { label: 'One unit: total up to this one, less the total without it', means: 'It is right for a single unit.' },
    flat: { label: 'Number of units × the steady time of one', means: 'It is right where nothing more is learned.' },
  },
  ask: 'Which hours does this case need?',
  conventions: ['A cumulative average curve is known for each kind of work.'],
  hints: ['Who builds, and how many have these people built before? Is one asked for, or several?'],
  items: [
    item('A crew has fitted 6 kitchens in ferries. The same crew gets an order for 5 more, to begin next week.', 'gap', 'start', 'The crew goes on from number 7 to number 11.'),
    item('After 10 looms for one customer, the same fitters build 4 for another one, of the same design.', 'gap', 'start', 'The customer is new, but design and people are not.'),
    item('The board asks what the second batch of 8 trams will take, when the first batch of 5 is done by the same team.', 'gap', 'start', 'Numbers 6 to 13 are to be costed.'),
    item('A firm that has built 3 kilns weighs a supplier’s offer for the next 6. Its team is still at work.', 'gap', 'flat', 'What the firm would save are the hours for numbers 4 to 9.'),
    item('A works in another town gets the drawings and builds 5 organs. None of its people has seen one before.', 'start', 'gap', 'Drawings can be sent, but skill cannot.'),
    item('The fitters who made 9 lifts turn to a cable car, which has nothing in common with a lift.', 'start', 'gap', 'A new product is a new curve.'),
    item('All who built the first 4 boats have left. New people build 4 more by themselves.', 'start', 'gap', 'The learning has gone with those who left.'),
    item('A second shift of newcomers is to build 3 presses, while the first shift goes on with its own.', 'start', 'gap', 'The second shift has built none so far.'),
    item('A customer cancels the ninth and last crane of an order. The firm asks which hours it saves.', 'one', 'gap', 'Only number 9 falls away.'),
    item('A firm has built 5 domes and is asked for a price for exactly one more.', 'one', 'gap', 'The hours of number 6 alone are wanted.'),
    item('The owner wants to know how long the fourth telescope will block the hall, when three have been built.', 'one', 'start', 'The hall is blocked by this one only.'),
    item('Learning ended with number 20. The firm has built 45 and plans 12 more with the same team.', 'flat', 'gap', 'Each of the 12 takes as long as number 20 did.'),
    item('A team has reached its plateau. It gets a lasting order for 6 units each month.', 'flat', 'gap', 'The month’s hours no longer fall.'),
    item('For three years nobody has become any quicker at sewing this sail. A standard for 40 more is needed.', 'flat', 'start', 'The time is steady, so one time is enough.'),
  ],
});

const PLATEAU: Fact[] = [
  fact('On the plateau of a learning curve, each new unit takes the same time.', 'On the plateau of a learning curve, new units take no time at all.', 'Only the gain from one unit to the next has ended.'),
  fact('On the plateau of a learning curve, the average since the first unit goes on falling a little.', 'On the plateau of a learning curve, the average since the first unit stays as it is.', 'Each new unit still takes less than this average, and pulls it down.'),
  fact('A lasting standard time is taken from the plateau, and not from the average of all units.', 'A lasting standard time is taken from the average of all units, slow first ones included.', 'The average holds the slow first units, which do not come back.'),
  fact('The time of the next unit is lower than the average of all units while people learn.', 'The time of the next unit is the average of all units while people learn.', 'It is the total with this unit, less the total without it.'),
  fact('After a large number of units, the next unit on an 80% curve takes about two thirds of the average.', 'After a large number of units, the next unit on an 80% curve takes about as long as the average.', '1 less 0.322 is 0.678. This is the part of the average that the next unit needs.'),
  fact('A price that lies below the average cost so far may still cover the cost of the next unit.', 'A price that lies below the average cost so far never covers the cost of the next unit.', 'The next unit needs fewer hours than the average.'),
  fact('Machine time in a unit sets a floor below which skill cannot bring its total time.', 'With enough units, skill brings the total time of any unit close to nil.', 'A machine that runs for 40 hours does so for the hundredth unit too.'),
  fact('A new method can start a new fall of the hours after a plateau.', 'After a plateau, the hours of a product can never fall again.', 'The people had learned the old way fully. A better way gives them something new to learn.'),
  fact('If a curve is used beyond its end, the hours planned are too few.', 'If a curve is used beyond its end, the hours planned are too many.', 'It goes on promising gains that no longer come.'),
  fact('A learning effect that ends early makes a long contract dearer than the curve says.', 'A learning effect that ends early makes a long contract cheaper than the curve says.', 'All later units take the time at which the learning stopped.'),
  fact('The hours of the last unit of an order show the cost of a small repeat order better than the average does.', 'The average hours of an order show the cost of a small repeat order better than its last unit does.', 'A repeat order goes on from the last unit, if the team is the same.'),
  fact('Learning ends sooner in short and simple work than in long and difficult work.', 'Learning ends sooner in long and difficult work than in short and simple work.', 'A difficult task holds more that can still be done better.'),
];
const plateau = tfTemplate({ id: 'N13.tf-next-unit-and-plateau', conceptId: 'c4', difficulty: 'medium', facts: PLATEAU, hints: ['Compare the newest unit with the average of all.'] });

type Move = 'back' | 'new' | 'end' | 'on';
const events = classifyTemplate<Move>({
  id: 'N13.what-the-event-does-to-the-curve',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    back: { label: 'The team falls back, but not to the start', means: 'It fits a loss of some of the skill.' },
    new: { label: 'A new curve begins with number 1', means: 'It fits people or work with nothing carried over.' },
    end: { label: 'The curve becomes flat', means: 'It fits work in which nothing more can be learned.' },
    on: { label: 'The curve goes on as before', means: 'It fits the same people at the same work without a real break.' },
  },
  ask: 'What does this do to the learning curve?',
  hints: ['How much of the skill is still there? Can still more be gained?'],
  items: [
    item('After eight months without an order, the same team builds the same crane again. Many steps have to be looked up.', 'back', 'on', 'A part of the skill has been forgotten, and the rest is there.'),
    item('Three of the twelve builders have retired. Newcomers work beside the other nine.', 'back', 'new', 'Nine still know the work, and the newcomers have to learn it.'),
    item('The door of the coach gets a new design. All the rest is built as before.', 'back', 'new', 'Only the work on the door is new.'),
    item('After a strike of five months the old team returns and is slower for some weeks.', 'back', 'new', 'It has lost some of its speed, and not all of it.'),
    item('An order moves to a works abroad. Its people have never built such a thing, and nobody goes with it.', 'new', 'back', 'No one there has any of the skill.'),
    item('The firm stops making boats and starts with wind tunnels. The two have no step in common.', 'new', 'back', 'What was learned with boats does not help here.'),
    item('All fitters leave for a rival at once. The new ones have only the drawings.', 'new', 'back', 'The skill has gone with the people.'),
    item('A robot now does all the welding that was done by hand, and the last hand work falls away.', 'end', 'back', 'The robot keeps to its speed from the first unit on.'),
    item('For the last two hundred units the time has not changed, although the people try hard.', 'end', 'on', 'They have learned what this work has to teach.'),
    item('A new rule fixes how long each test must run. Tests are now almost the whole work.', 'end', 'back', 'Skill cannot shorten a time that is laid down.'),
    item('The team gets a new customer for the same lift. Work goes on the next morning.', 'on', 'new', 'People and work are the same.'),
    item('The hourly wage rises by a tenth. The people stay.', 'on', 'back', 'An hour costs more, but the number of hours falls as before.'),
    item('The works closes for a holiday of one week and goes on with the same boats.', 'on', 'back', 'A few days are too short to forget much.'),
    item('The hall gets a new owner, who keeps the team, the tools and the order.', 'on', 'new', 'Learning sits in the people, and they are still there.'),
  ],
});

const scene = (stem: string, right: string, why: string, ...wrong: readonly (readonly [string, string, string])[]): Scene =>
  ({ stem, correct: right, why, wrong: wrong.map(([t, m, w], i) => (i === 0 ? err(t, m, w, true) : err(t, m, w))) });

const PRICES: Scene[] = [
  scene('A customer bought 4 boats last month at a price from their average hours. Now it wants 4 more and says: “You are quicker now.” The team is the same.', 'Base the price on the hours of numbers 5 to 8', 'These are the hours that the order will cause. A rival with a new team cannot match them.',
    ['Base the price on the average of all 8 boats', 'Charged the slow first ones once more.', 'The customer has paid for them with the first order.'], ['Keep the old price, as the boats are the same', 'Took the same boat for the same hours.', 'The customer knows that learning took place, and may go elsewhere.'], ['Base the price on the time of the first boat', 'Went to the wrong end of the curve.', 'It will never take as long again.']),
  scene('A buyer orders 16 cranes at one price, worked out from the average for 16. It wants the right to stop after any crane.', 'Agree, if the hours really worked are paid for when it stops early', 'The first cranes cost more than the price. Only the later ones bring this back.',
    ['Agree without a further word, as each crane is paid for on delivery', 'Overlooked the loss on the first ones.', 'If the buyer stops after 3, the hours above the average stay with the firm.'], ['Refuse any order that has more than one crane', 'Gave up the gain with the risk.', 'A clause is enough to meet the risk.'], ['Agree, and build the last crane first', 'Thought that the order of building can be turned round.', 'Whichever is built first takes the most hours.']),
  scene('A firm bids for 2 trams. It believes that 30 more will follow, but the city has promised nothing. Its price for the 2 is worked out from the average of 32.', 'Bid from the average of 2, or have the follow-up put in writing', 'If the 30 do not come, the firm is left with the dear first hours.',
    ['Keep the bid, as cities always order more', 'Took a hope for a contract.', 'The city is free to stop after 2.'], ['Bid from the hours of the second tram alone', 'Left out the dearest one.', 'Both have to be built, the first one too.'], ['Bid from the hours of the last of the 32', 'Took the best hour for the usual one.', 'The two trams stand at the start of the curve.']),
  scene('A firm must choose: buy 6 tanks from a supplier, or build them with the team that has built 5 so far. The cost sheet shows the average of the first 5.', 'Compare the offer with the hours of numbers 6 to 11', 'Only the hours to come can be saved by buying.',
    ['Compare the offer with the average on the cost sheet', 'Looked back in place of forward.', 'The first 5 are built. The next ones take fewer hours.'], ['Compare the offer with the average of all 11', 'Mixed hours that are gone with hours to come.', 'The first 5 cannot be saved any more.'], ['Compare the offer with the hours of number 11 alone', 'Took the quickest for all six.', 'Numbers 6 to 10 take longer.']),
  scene('A supplier has made 40 valves of a new kind for a firm and asks the old price for 40 more. Its work is mostly done by hand.', 'Ask for a lower price, and show what the curve says of its hours', 'Learning also takes place in a supplier’s works. A buyer who knows the curve can ask for a share.',
    ['Pay the old price, since the supplier’s hours are its own affair', 'Gave away a good argument.', 'A price may be talked about, and the hours are known to fall.'], ['Ask for half the price, as twice as many are bought', 'Mixed up the number and the average.', 'At a doubling the average falls to the rate, and material does not fall at all.'], ['Offer a higher price, as the supplier has to work more', 'Took more pieces for dearer pieces.', 'Each one takes fewer hours now.']),
  scene('Two firms bid for 50 lifts of a new kind. One of them has built 10 of them, the other none. Both teams learn equally fast and earn the same.', 'The one with 10 lifts behind it can bid lower and still earn', 'It starts at number 11. The other one still has the slow first ones before it.',
    ['Both have the same cost, as they learn equally fast', 'Forgot the place on the curve.', 'The rate is the same, but the start is not.'], ['The one without lifts can bid lower, as its people are fresh', 'Turned the curve round.', 'Fresh people take the most hours.'], ['Neither can bid, as the hours are not known', 'Asked for certainty.', 'The 10 lifts and the rate give a fair estimate.']),
  scene('A firm sets the price of a new scanner below the cost of the first ones, to sell many quickly. A rival can copy the scanner within months.', 'Check whether learning will last and stay in the firm before the rival arrives', 'The low price pays only if hours fall as hoped and buyers stay.',
    ['Do it in any case, as many units always bring a low cost', 'Trusted the curve blindly.', 'If learning ends early, each scanner sold adds to the loss.'], ['Never sell anything below its cost of the first unit', 'Shut out every new product.', 'The first unit is always the dearest.'], ['Wait until the rival sells it, and then follow', 'Left the learning to the other one.', 'The rival would then have the lower hours.']),
  scene('A repeat order for 5 organs comes three years after the last one. Half of the team is new.', 'Find out how far the team has fallen back, and price from there', 'A trial piece or older breaks can show it. The truth lies between going on and starting anew.',
    ['Price it as if the work had never stopped', 'Forgot forgetting.', 'After three years, and with new people, much of the skill is lost.'], ['Take the price of the last organ', 'Took the quickest one for the next five.', 'It was built by a trained team.'], ['Refuse, since a curve cannot be used after a break', 'Threw away the curve.', 'It can be used from another starting point.']),
  scene('A pump has cost a firm half in material and half in hours of hand work so far. A new order doubles the number made. By the curve, these pumps will take 40% fewer hours each. A manager wants to cut the price by 40%.', 'Take the 40% off the hour part only', 'Material does not learn. The cost of a pump falls by about 20%.',
    ['Take the 40% off the whole price', 'Put the whole cost on the curve.', 'Each pump needs as much material as before.'], ['Take 80% off, as two parts of the cost fall', 'Let the material fall as well, and added up.', 'Only one half falls, and only by 40%.'], ['Take nothing off, as material does not learn', 'Forgot the other half.', 'The hours still fall.']),
  scene('A customer offers a high price for the first 3 machines and a low one for the next 20. The total covers all cost and a fair profit.', 'Accept, as money then comes in when the hours fall due', 'The high price meets the slow first ones. Less money has to be borrowed.',
    ['Refuse, since every machine must bear the same price', 'Made a rule out of a habit.', 'The hours differ from one to the next, so prices may differ too.'], ['Ask for the low price first, to win trust', 'Turned the help into a burden.', 'The firm would then pay for the slow first ones out of its own pocket.'], ['Refuse, since the 20 are sold below the cost of the first', 'Compared late machines with the first one.', 'They will take far fewer hours than the first.']),
  scene('A works has built some looms and now gets an order for 30 more. The firm may give 15 of them to a second works, whose people are new. Delivery is not urgent, and an hour costs the same in both.', 'Build all 30 in the works that knows them', 'A second team would go through the slow start once more.',
    ['Share them equally, so that both works learn', 'Paid for the same lesson twice.', 'The customer does not pay for a second start.'], ['Give all 30 to the second works, as it has more to learn', 'Took much to learn for a gain.', 'It means many hours that the other works would not need.'], ['Share them, as the average is the same for both', 'Forgot the number that each one makes.', '15 looms reach a higher average than 30.']),
  scene('In a contract the price of each further batch falls by a fixed 10%, as buyer and firm both expect learning. The plateau was reached with the third batch. Six batches are still to come.', 'Agree on a new price, or the later batches will bring losses', 'The hours have stopped falling, but the price goes on.',
    ['Go on, as the hours will follow the price', 'Mixed up cause and effect.', 'A lower price does not make anybody quicker.'], ['Build smaller batches, so that learning begins again', 'Thought that the size of a batch brings back learning.', 'The people have learned what there is to learn.'], ['Cut wages by 10% for each batch', 'Let the workers pay for a wrong forecast.', 'They would leave, and new people would start at number 1.']),
];
const prices = sceneTemplate({ id: 'N13.price-or-contract', conceptId: 'c5', difficulty: 'medium', scenes: PRICES.map((x) => ({ ...x, stem: `${x.stem} What is the best answer?` })), hints: ['Which units does the price have to pay for, and who builds them?'] });

const PLANS: Scene[] = [
  scene('Labour hours of a new product were budgeted as output × the time of the first unit. Each month shows a large favourable variance, and each month all are praised.', 'Budget the hours from the curve, and judge only what differs from it', 'Most of the variance is learning that had to come. It hides whether people did well or badly.',
    ['Leave it, as favourable variances harm nobody', 'Took a wrong standard for a harmless one.', 'Prices and staff plans are built on hours that will not be needed.'], ['Take the time of the last unit as the standard for all units so far', 'Asked the first units to be as quick as the last.', 'Then the early months would look like failures.'], ['Stop measuring hours for new products', 'Gave up control.', 'A standard that moves with the curve does the job.']),
  scene('A yard plans steel for its boats: the same amount each month, all year. Its boats are built on a steep learning curve by a team of fixed size.', 'Order more steel for each later month', 'The same people finish more boats a month as they get quicker.',
    ['Order less steel for each later month, as boats take fewer hours', 'Let material fall with the hours.', 'Each boat still needs the same steel, and there are more boats.'], ['Order the same, as the team does not grow', 'Took equal hours for equal output.', 'The hours are equal. The boats made in them are not.'], ['Order the steel for the whole year in January', 'Went round the question.', 'Money and space would be tied up for months.']),
  scene('A firm pays a bonus for hours saved against the standard. The standard is the time of the first unit. After half a year the bonus is as high as the wage.', 'Let the standard fall along the expected curve', 'The bonus should reward more than what comes with practice alone.',
    ['Cut the bonus to nil without warning', 'Broke a promise.', 'People would hide what they have learned.'], ['Leave the standard, since the people did save these hours', 'Paid for what was to be expected.', 'The curve was known, and nearly all of it would have come anyway.'], ['Set the standard at the best hour ever reached', 'Went from one end to the other.', 'Hardly anybody could earn anything.']),
  scene('A new product needs much cash in its first months, and the budget shows equal wages for each unit. The bank asks why the account is empty.', 'Plan wages from the curve, and agree on a loan or an advance for the start', 'The first units take the most hours. This was to be foreseen.',
    ['Tell the bank that costs are out of control', 'Took the normal start for a failure.', 'The hours may lie just on the curve.'], ['Stop the product after the first units', 'Ended it at the dearest point.', 'The cheap units would never come.'], ['Pay the wages of the first units later', 'Let the workers lend the money.', 'Wages have to be paid when the work is done.']),
  scene('A hall can work 6,000 hours a month. A planner divides this by the time of the last unit built, and promises this output for the next month. Each month people join and leave.', 'Allow for the newcomers, who are slower than the last unit shows', 'The last unit was built by those who had learned it.',
    ['Promise more, as the time will fall further', 'Forgot those who leave.', 'With new people the time may well rise.'], ['Divide by the time of the first unit', 'Went back to the start.', 'Most of the people are far quicker by now.'], ['Promise nothing, as people come and go', 'Gave up planning.', 'The share of newcomers is known roughly, and can be allowed for.']),
  scene('A works moves its people to another product every month, so that nobody gets bored. Hours for each product stay high.', 'Keep teams on one product for longer, and move people one at a time', 'Skill needs repeated work. It is lost if a whole team goes.',
    ['Go on, as people learn more by doing many things', 'Took breadth for speed.', 'They start again each month, and forget what they knew.'], ['Move the people every week', 'Made the cause worse.', 'Then hardly anyone would reach the second unit.'], ['Raise the standard hours, so that they are kept', 'Hid the loss in the standard.', 'The hours would still be spent.']),
  scene('The first units of a new product show a loss on the cost sheet. The sales manager wants to give it up. The price lies above the cost that the curve foretells from number 6 on.', 'Judge the whole number that can be sold, and not the first units', 'If enough units are sold, the later ones earn back what the first ones lost.',
    ['Give it up, as a product must earn from the first unit on', 'Looked at the start only.', 'Hardly any new product could pass this test.'], ['Keep it whatever number can be sold', 'Forgot to count.', 'If only 7 can be sold, the loss of the first ones remains.'], ['Raise the price until the first unit earns', 'Charged learning to the first buyers.', 'At this price few would buy, and nobody would learn.']),
  scene('A manager foretells the hours of a weaving mill from an 80% curve. The looms run by themselves, and people only change the reels.', 'Use a curve only for the hand work, if at all', 'The looms keep to their speed. Little of the time can be learned.',
    ['Use 80%, as this is the usual rate', 'Took a rate from another kind of work.', '80% comes from building aircraft, mostly by hand.'], ['Use 60%, as looms are quicker than people', 'Mixed up speed and learning.', 'A quick machine is quick from the start and does not improve.'], ['Use 80% for the looms and nothing for the people', 'Turned it round.', 'People learn, and looms do not.']),
  scene('Two works build the same coach. Works A has built 40 and needs 300 hours for each. Works B has built 5 and needs 420. The board wants to replace the manager of B.', 'Compare both at the same number of coaches made', 'B stands at the start of the curve. At its fifth coach, A may have been slower.',
    ['Replace the manager, as B needs 40% more hours', 'Compared a beginner with an old hand.', 'The difference may come from the number made alone.'], ['Give both works the average of 360 hours as a standard', 'Averaged two places on the curve.', 'It would be easy for A and out of reach for B.'], ['Praise B, as it will soon be quicker than A', 'Expected more than the figures show.', 'Nothing in the case says so.']),
  scene('After a plateau of a year, a firm buys a jig that changes how a boat is held. Hours fall from 200 to 150, and then further with each boat.', 'Take the jig as the reason for the first fall, and start a new curve from there', 'The method has changed. After it, people learn the new way.',
    ['Say that the old curve was never flat', 'Mixed a new method with practice.', 'For a year the time stood still.'], ['Expect the hours to fall by 50 with every further boat', 'Drew one step out into a line.', 'The jig brings its gain once.'], ['Leave the standard at 200, as the people are the same', 'Kept a standard of a method that is no longer used.', 'Nobody works in the old way now.']),
  scene('A team is to grow from 10 to 20 people, so that an order is ready in half the time. The ten newcomers are to work alone.', 'Reckon with more hours in all, and let old hands lead the newcomers', 'The newcomers start at number 1. Teaching shortens this, but does not remove it.',
    ['Expect the same hours in all, in half the time', 'Took heads for skill.', 'The second team first has to learn what the first one knows.'], ['Expect fewer hours in all, as more people learn', 'Added up learning over people.', 'Each team learns only from what it builds itself.'], ['Send the old team home and begin with twenty new people', 'Threw the skill away.', 'All would then start at number 1.']),
  scene('A design is changed after every third unit, to please customers. The curve that was promised to the board does not appear.', 'Collect the changes, and bring them in together at longer intervals', 'Each change sends a part of the work back to its start.',
    ['Tell the team to work harder', 'Blamed the people.', 'They have to learn something new every few units.'], ['Change the design after each unit, so that people get used to it', 'Made the cause worse.', 'Then nothing would be repeated at all.'], ['Wait, as the curve comes by itself in the end', 'Trusted in time alone.', 'Learning comes from repeated work, and here it is not repeated.']),
];
const plans = sceneTemplate({ id: 'N13.plans-that-forget-learning', conceptId: 'c7', difficulty: 'medium', scenes: PLANS.map((x) => ({ ...x, stem: `${x.stem} What is the best step?` })), hints: ['What would the curve have led one to expect?'] });

const BIDS: Fact[] = [
  fact('The least price for a repeat order rests on the hours that it adds.', 'The least price for a repeat order rests on the average hours since the first unit.', 'The hours of the units made before are gone, whether the order comes or not.'),
  fact('A bid at the average hours loses money on the first units and earns it back on the last.', 'A bid at the average hours earns money on the first units and loses it on the last.', 'The first units take more hours than the average, and the last ones fewer.'),
  fact('A firm that has built a product before can go lower in a bid than an equal rival that has not.', 'Two equal firms can go equally low in a bid, whatever each of them has built before.', 'The hours still to come are fewer for the one that stands further along the curve.'),
  fact('If an order is cut short, a price from the average of the whole order does not cover the hours worked.', 'If an order is cut short, a price from the average of the whole order leaves an extra profit.', 'The quick units that would have paid for the slow ones are never built.'),
  fact('An advance from the customer is worth most to a builder at the start of a new product.', 'An advance from the customer is worth most to a builder at the end of an order.', 'The first units take the most hours, and the money for them comes in late.'),
  fact('To split an order between a trained and a new team costs more hours than to leave it with the trained one.', 'To split an order between a trained and a new team saves hours, as both teams learn.', 'The new team has to go through the slow start by itself.'),
  fact('A supplier’s offer is compared with the hours to come, and not with those on the last cost sheet.', 'A supplier’s offer is compared with the average hours on the last cost sheet.', 'If learning goes on, the last cost sheet shows more hours than the next units will take.'),
  fact('A buyer who knows the learning curve can ask for lower prices on later batches.', 'A buyer has nothing to gain from knowing the learning curve of its supplier.', 'The supplier’s hours fall, and a part of this can be claimed.'),
  fact('If a bid takes learning at 80% and it turns out at 85%, the hours are above the bid.', 'If a bid takes learning at 80% and it turns out at 85%, the hours are below the bid.', 'At 85% the average falls less with each doubling.'),
  fact('Material cost of a unit is added to a bid without any learning effect.', 'Material cost of a unit falls along the learning curve just as the hours do.', 'Less waste may save a little, but each unit needs its steel and its engine.'),
];
const bids = statementsTemplate({ id: 'N13.three-statements-bids', conceptId: 'c5', difficulty: 'complex', about: 'learning and prices', facts: BIDS, hints: ['Ask which hours are still to come.'] });

const STAFF: Fact[] = [
  fact('A standard that moves with the learning curve shows whether a team did better than was to be expected.', 'A standard fixed at the first unit shows best whether a team did better than was to be expected.', 'Against the first unit every team looks good, as all of them learn.'),
  fact('With a team of fixed size, output a month rises while people learn.', 'With a team of fixed size, output a month stays the same while people learn.', 'The hours are the same, and each unit takes fewer of them.'),
  fact('High staff turnover makes the curve flatter for the firm as a whole.', 'High staff turnover makes the curve steeper for the firm as a whole.', 'Those who leave take skill along, and newcomers start further up.'),
  fact('Good drawings and training help newcomers to start further along the curve.', 'Newcomers start at the first unit again, whatever training they get.', 'What is written down and shown need not be found out once more.'),
  fact('A change of design sends only the changed work back to the start.', 'A small change of design sends the whole work back to the start.', 'What stays the same is still known.'),
  fact('Learning budgets should name the team, the product and the last unit for which the rate holds.', 'A learning rate in a budget holds for every team and without any end.', 'Another team or a plateau makes the planned hours wrong.'),
  fact('A piece rate that never changes gives the gain from learning to the workers.', 'A piece rate that never changes gives the gain from learning to the firm.', 'The firm pays the same for each unit, while people make more of them in an hour.'),
  fact('A stop of many months costs hours, as some of the skill has to be gained again.', 'A stop of many months costs no hours, as the curve goes on where it ended.', 'People forget, and some may have left.'),
  fact('Two works should be compared at the same number of units made.', 'Two works should be compared in the same month, whatever number each has made.', 'The one that has made more stands further along the curve.'),
  fact('A curve found for hand work must not be laid over the machine hours of the same product.', 'A curve found for hand work can be laid over the machine hours of the same product.', 'A machine keeps to its speed, however skilled its operator becomes.'),
];
const staff = statementsTemplate({ id: 'N13.three-statements-plans', conceptId: 'c7', difficulty: 'complex', about: 'plans, standards and people under learning', facts: STAFF, hints: ['Who gets quicker, and what is lost when people or work change?'] });

const all: Template[] = [terms, models, finding, whichHours, plateau, events, prices, plans, bids, staff];
export const wordTemplates: Template[] = all.map(twoMarks);
