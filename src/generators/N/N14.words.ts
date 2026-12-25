/** N14 word templates: what slopes tell, the terms, what moves the best output, and how far a fitted function may be trusted. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N14.shared';

const SLOPES: Fact[] = [
  fact('At the top of a smooth profit curve, the slope is nil.', 'At the top of a smooth profit curve, the slope is at its highest.', 'Before the top, more output adds profit. After it, more output takes profit away. In between, the slope passes through nil.'),
  fact('A nil slope alone does not show whether a point is a top or a bottom.', 'A nil slope alone shows that a point is a top.', 'The curve is level at both. The second derivative, or a look at both sides, tells them apart.'),
  fact('A nil slope with a negative second derivative shows a top.', 'A nil slope with a positive second derivative shows a top.', 'At a top the slope falls from plus through nil to minus, and a falling slope has a negative derivative.'),
  fact('A fixed cost adds nothing to the slope of total cost.', 'A fixed cost adds its full amount to the slope of total cost.', 'The slope measures how cost changes with output, and a fixed cost does not change.'),
  fact('The slope of a product is not the product of the two slopes.', 'The slope of price × units is the slope of the price times the slope of the units.', 'Each factor changes while the other counts in full, and the two results are added.'),
  fact('If the slope and the second derivative are both nil, the second test gives no answer.', 'If the slope and the second derivative are both nil, the point can never be a top or a bottom.', 'At x = 0 both are nil for −x⁴, which has its top there, and for x³, which only pauses. A look at both sides must decide.'),
  fact('The slope test finds level points, but the ends of the range must be compared too.', 'The slope test always finds the best point of the whole range.', 'A curve may stand higher at the end of the range than at any level point inside it.'),
  fact('Where the slope of profit is positive, a little more output raises profit.', 'Where the slope of profit is positive, profit itself must be positive.', 'The slope tells which way profit moves, and not how large it is. A firm with a loss may still be on the way up.'),
  fact('The slope of ln x becomes smaller as x grows.', 'The slope of ln x is the same for every x.', 'The slope is 1/x: a tenth at x = 10, and a hundredth at x = 100.'),
];
const slopes = factTemplate({ id: 'N14.true-about-slopes', conceptId: 'c2', difficulty: 'easy', about: 'slopes and level points', facts: SLOPES, hints: ['Think of a walk over a hill. What does the path do at the top?'] });

const terms = matchTemplate({
  id: 'N14.match-terms',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Begin with the terms that are slopes of a function you know.'],
  pairs: [
    ['Marginal revenue', 'The slope of total revenue'],
    ['Marginal cost', 'The slope of total cost'],
    ['Average revenue', 'Total revenue ÷ units, which is the price'],
    ['Average cost', 'Total cost ÷ units'],
    ['Critical value', 'A value of x at which the first derivative is nil'],
    ['Necessary condition', 'The first derivative must be nil'],
    ['Sufficient condition for a top', 'The second derivative is negative at a level point'],
    ['Point of inflexion', 'A point at which the curve changes the side to which it bends'],
    ['Equilibrium of a firm', 'The output that the firm has no reason to change'],
  ],
});

const changes = classifyTemplate({
  id: 'N14.what-a-change-does',
  conceptId: 'c6',
  difficulty: 'easy',
  ask: 'What happens to the best output and the best price?',
  hints: ['Does the change touch marginal cost, marginal revenue, or neither of them?'],
  conventions: ['The firm faces a falling straight demand line and a marginal cost that rises with output. It chooses the output with the highest profit and goes on working after the change. Nothing else changes.'],
  cats: {
    stay: { label: 'Both stay as they are', means: 'Both stay only if a change leaves marginal revenue and marginal cost alone, as a fixed sum does.' },
    less: { label: 'Output falls, price rises', means: 'Output falls and price rises if a further unit costs more, or if the firm keeps less of its sales value.' },
    more: { label: 'Output rises, price falls', means: 'Output rises and price falls if a further unit costs less.' },
    both: { label: 'Output and price both rise', means: 'Both rise if buyers would pay more for the same quantity.' },
  },
  items: [
    item('The yearly licence fee of a lift maker goes up by ₹ 50,000.', 'stay', 'less', 'The fee is the same at every output, so it has no slope.'),
    item('A tax of 25% is put on the profit of a maker of water tanks.', 'stay', 'less', 'The state takes the same share of every profit, so the output with the highest profit before tax also leaves the most after tax.'),
    item('The landlord of a biscuit works raises the yearly rent.', 'stay', 'less', 'Rent does not depend on the number of biscuits.'),
    item('The insurer of a paper mill lowers the yearly premium on the building.', 'stay', 'more', 'The premium is a fixed cost. A lower one adds to profit at every output alike.'),
    item('A duty of ₹ 12 is put on every pair of shoes that a firm makes.', 'less', 'stay', 'The duty adds ₹ 12 to marginal cost at every output.'),
    item('The price of the steel that goes into each bucket rises.', 'less', 'both', 'Each further bucket now costs more to make.'),
    item('A website that sells all lamps of a firm begins to keep 8% of the price of each lamp.', 'less', 'stay', 'The firm keeps only 92% of its marginal revenue, while a further lamp costs as much as before.'),
    item('A toll of ₹ 30 is charged for every water tank that leaves the works.', 'less', 'stay', 'The toll comes up once for each tank, so it is a part of marginal cost.'),
    item('The state pays a maker of solar cookers ₹ 200 for each one sold.', 'more', 'both', 'The subsidy lowers the marginal cost that the firm itself bears.'),
    item('A new machine lowers the power that goes into each brick. Its cost is a fixed sum a year.', 'more', 'stay', 'The saving comes with each brick. The fixed sum has no slope.'),
    item('The holder of a patent drops the royalty of ₹ 5 on every torch.', 'more', 'stay', 'The royalty was due on each torch, so marginal cost falls by ₹ 5.'),
    item('A dry summer makes buyers willing to pay ₹ 300 more for a pump, whatever the number sold.', 'both', 'more', 'Marginal revenue rises by ₹ 300 at every output. The firm sells more, and at a higher price.'),
    item('A film makes a kind of sari popular. For each quantity, buyers now pay ₹ 400 more than before.', 'both', 'more', 'The whole demand line moves up. The firm sells more, and still at a higher price.'),
    item('A new school opens. For every number of uniforms, the tailor can now ask ₹ 60 more.', 'both', 'stay', 'Demand moves up, and marginal revenue with it.'),
  ],
});

const EQUAL: Fact[] = [
  fact('Just below the best output, marginal revenue is higher than marginal cost.', 'Just below the best output, marginal revenue is lower than marginal cost.', 'There a further unit must still pay. Beyond the best output, it no longer does.'),
  fact('MR can equal MC at an output where profit is at a low point.', 'Wherever MR equals MC, profit is at its highest.', 'The equality only says that the slope of profit is nil, which is true of a low point as well. The second test tells them apart.'),
  fact('The output with the lowest average cost need not be the one with the highest profit.', 'The output with the lowest average cost is always the one with the highest profit.', 'Average cost takes no notice of what buyers pay. The best output depends on demand as well.'),
  fact('At the lowest average cost, marginal cost equals average cost.', 'At the lowest average cost, marginal cost is nil.', 'A further unit that costs less than the average pulls it down, and one that costs more pulls it up. Where the average turns, the two are equal.'),
  fact('Sales value is highest where marginal revenue is nil.', 'Sales value is highest where marginal revenue equals marginal cost.', 'Sales value leaves cost out. As long as a further unit adds anything to it, its top has not been reached.'),
  fact('With a positive marginal cost, profit is highest at a smaller output than sales value is.', 'With a positive marginal cost, profit is highest at a larger output than sales value is.', 'At the best output, marginal revenue equals a positive cost, so sales value is still rising there.'),
  fact('A higher fixed cost lowers the profit of a firm that goes on working, but not its best output.', 'A higher fixed cost lowers the best output of a firm that goes on working.', 'It takes the same sum from profit at every output, so the curve moves down and not sideways.'),
  fact('A firm that must take the market price looks for the output at which its rising marginal cost equals that price.', 'A firm that must take the market price looks for the output at which its average cost equals that price.', 'Each further unit brings the market price. Marginal cost, not average cost, tells whether that pays.'),
];
const equal = statementsTemplate({ id: 'N14.three-statements-on-best-output', conceptId: 'c3', difficulty: 'complex', about: 'the best output of a firm', facts: EQUAL, hints: ['Ask for each statement: what would the next unit add?'] });

const LIMITS: Fact[] = [
  fact('If profit rises all the way to a top at 500 units and the plant can make only 400, the best output is 400 units.', 'If profit rises all the way to a top at 500 units and the plant can make only 400, the best output is below 400 units.', 'Every unit up to the limit still adds to profit, so none of them should be left out.'),
  fact('If the best output is not a whole number, both neighbours should be tried.', 'If the best output is not a whole number, the nearer whole number is always the better one.', 'The curve may fall faster on one side than on the other, so the nearer one need not be the better one.'),
  fact('A fitted cost function is safest within the outputs from which it was fitted.', 'A fitted cost function is equally safe at every output.', 'Beyond these outputs nobody has seen how cost behaves. The formula only carries the old pattern on.'),
  fact('Near the top of a smooth profit curve, a small error in output costs little.', 'Near the top of a smooth profit curve, a small error in output costs more than anywhere else.', 'The slope is close to nil there, so a small step to either side hardly changes profit.'),
  fact('A jump in fixed cost must be judged by comparing total profit before and after it.', 'A jump in fixed cost shows up in the slope of the cost function.', 'A slope is measured within a smooth stretch. A sudden step up has none.'),
  fact('The second test says nothing about whether a cost function is true to life.', 'The second test proves that a cost function is true to life.', 'The test works on the function that it is given. Wrong data pass through it unnoticed.'),
  fact('A best price that lies far from all past prices should be tried out in steps.', 'A best price that calculus has found needs no trial, however far it lies from past prices.', 'Calculus finds the top of the function. Whether buyers behave like the function, only buyers can show.'),
  fact('A plant limit below the top can make standing still the best choice.', 'A plant limit below the top always means that the plant should be filled.', 'If the curve first falls and then rises, profit at the limit may still be lower than at nil output.'),
];
const limits = tfTemplate({ id: 'N14.tf-limits', conceptId: 'c7', difficulty: 'medium', facts: LIMITS, hints: ['Draw a curve with one top, and mark what the firm can reach and what it has seen.'] });

const s = (stem: string, correct: string, why: string, ...wrong: Scene['wrong']): Scene => ({ stem, correct, why, wrong });
const FITTED: Scene[] = [
  s('A demand line was fitted to prices between ₹ 80 and ₹ 120. Calculus gives a best price of ₹ 190. Today the price is ₹ 120. What is the best next step?', 'Try a price a little above ₹ 120', 'The function says that profit still rises at ₹ 120, but nobody has seen what buyers do beyond it. A small step tests this at a low risk.',
    err('Go to ₹ 190 at once', 'Trusted the line far outside its data.', 'No price above ₹ 120 has ever been tried. The line may bend there.', true), err('Keep ₹ 120 for good', 'Threw the hint away.', 'All data so far say that a higher price would pay.'), err('Fit the same data once more', 'Expected news from old figures.', 'The same figures give the same line.')),
  s('The best output of a boat yard is 2.6 boats a month. Boats that are not finished are carried on into the next month. Which plan follows this figure?', 'Three boats in some months and two in others', 'With three boats in three months of five and two in the other two, the average is 13 ÷ 5 = 2.6. As work is carried on, the average can be reached.',
    err('Three boats in every month', 'Rounded although nothing forces it.', 'An average of 2.6 can be kept over some months.', true), err('Two boats in every month', 'Cut off the part of a boat.', 'This leaves out more than half a boat a month.'), err('No plan, as a boat cannot be split', 'Took the month for the only possible span.', 'The unfinished boat is simply completed in the next month.')),
  s('Average cost is lowest at 900 units. Up to 1,000 units, each further unit still brings more than it adds to cost. Beyond that, it brings less. The accountant asks for 900 units. What is right?', '1,000 units, as the last 100 still add to profit', 'Average cost says nothing about sales value. Profit rises as long as a further unit brings more than it costs.',
    err('900 units, as cost is lowest there', 'Took the lowest cost for the highest profit.', 'The units from 901 to 1,000 would add profit and would not be made.', true), err('950 units, between the two figures', 'Split the difference.', 'At 950 units, a further unit still pays.'), err('More than 1,000 units, to spread fixed cost', 'Chased a low fixed cost per unit.', 'Beyond 1,000, each unit costs more than it brings.')),
  s('The slope of a profit function is nil at 60 tonnes, and nowhere else. The second derivative there is positive. The works manager wants to make 60 tonnes. What do you say?', '60 tonnes is the worst output of all', 'A positive second derivative at the only level point means that profit falls up to 60 tonnes and rises after it.',
    err('60 tonnes is right, as the slope is nil', 'Stopped after the first test.', 'A nil slope is true of a low point as well.', true), err('60 tonnes is right, as positive means profit', 'Mixed up the sign of the test and of profit.', 'The second derivative tells how the curve bends. It is no sum of money.'), err('The test must be wrong, as a slope of nil is a top', 'Rejected the test.', 'The curve is level at tops and at bottoms.')),
  s('A best lot of 500 tins was found. A lot of 480 or 520 would cost only ₹ 20 a year more. The tins are packed in cases of 48. Which lot is sensible?', '480 tins, or ten full cases', 'Close to the lowest point the curve is flat. Full cases are worth far more than ₹ 20 a year.',
    err('500 tins, as this is the exact answer', 'Kept the exact figure at any price.', '500 tins mean an opened case with every order, to save ₹ 20 a year.', true), err('960 tins, or twenty full cases', 'Went far from the lowest point.', 'The curve is flat only near its lowest point. Nearly twice the best lot costs clearly more.'), err('48 tins, so that nothing is left over', 'Looked at the case alone.', 'So small a lot means more than ten times as many orders.')),
  s('A cost function was fitted in years with one shift. The best output by this function needs a second shift, and with it a supervisor at a salary. What should be done?', 'Compare total profit with and without the second shift', 'The salary comes as a jump that the function does not hold. Only totals show whether the further units earn it.',
    err('Go ahead, as a salary is fixed and has no slope', 'Left out a cost that the decision brings.', 'The salary is fixed only once the second shift runs. Without it, nothing is paid.', true), err('Add the salary to the marginal cost of a unit', 'Turned a jump into a slope.', 'A further unit in the second shift does not raise the salary again.'), err('Drop the plan, as the function has no second shift', 'Gave up too early.', 'The further units may well earn more than the salary.')),
  s('A demand function was fitted during the seven months in which a rival’s works were closed after a flood. The rival has just opened again. What follows for the best price?', 'Demand must be measured again first', 'With the rival back, buyers have a choice that they did not have in the data. The old function describes another market.',
    err('The old best price still holds', 'Took the function for a law of nature.', 'It holds only as long as the market is the one that was measured.', true), err('The best price is now higher', 'Turned the effect round.', 'With a rival in the market, buyers leave sooner when the price goes up.'), err('Marginal cost must be measured again', 'Looked at the wrong function.', 'The rival changes what buyers do, and not what a further unit costs.')),
  s('At its best output, a hosiery works loses ₹ 30,000 a month. Fixed cost is ₹ 1,00,000 a month and goes on for a year even if the works is closed. What is best for this year?', 'Go on at the best output', 'Working loses ₹ 30,000 a month, closing ₹ 1,00,000. The best output leaves ₹ 70,000 towards fixed cost.',
    err('Close, as even the best output brings a loss', 'Compared with nil and not with closing.', 'A closed works loses the whole fixed cost.', true), err('Make more, to spread the fixed cost', 'Left the best output.', 'Beyond the best output, each unit costs more than it brings, so the loss grows.'), err('Make less, to keep the loss small', 'Took the loss for a cost of each unit.', 'Below the best output, each unit given up would have added something.')),
  s('A profit function has one top, at an output of −15 units. From there it falls. The firm has not begun to work, and nothing has been spent. What does this mean?', 'Best not to start, as each unit takes profit away', 'For every output that is possible, the slope is negative. So nil is the best of them.',
    err('Make 15 units, as the sign has no meaning', 'Dropped the minus sign.', 'At 15 units profit is lower than at nil.', true), err('Look for a second top at a large output', 'Expected the curve to turn again.', 'The function has only one top and falls on from there.'), err('Make few units and wait for the slope to turn', 'Hoped against the function.', 'The slope is negative from the first unit on.')),
  s('Two functions fit the past sales of a soap equally well. A straight line gives a best price of ₹ 48, a curve one of ₹ 60. The soap now sells at ₹ 40. Which step do **both** functions support?', 'A rise to about ₹ 48', 'By the line, profit rises up to ₹ 48. By the curve, it rises even further. So up to ₹ 48 both agree.',
    err('A rise to ₹ 60', 'Chose the larger promise.', 'By the straight line, profit is already falling between ₹ 48 and ₹ 60.', true), err('A rise to ₹ 54, the average', 'Split the difference.', 'By the straight line, ₹ 54 is beyond the top.'), err('No change at all', 'Gave up as the functions differ.', 'They differ on how far to go, but not on the direction.')),
  s('Profit has a single top at 800 kits a month. A contract binds the firm to deliver at least 1,000 kits a month for a year. How many should it make?', '1,000 kits a month', 'Beyond the top, profit falls with each further kit. So the smallest output that the contract allows is the best.',
    err('800 kits a month', 'Forgot the contract.', 'This output is not allowed during the year.', true), err('1,200 kits a month', 'Went on past the limit.', 'The further from the top, the lower the profit.'), err('900 kits a month, between the two', 'Split the difference.', '900 kits still break the contract.')),
  s('A cost function fitted to outputs between 300 and 700 units gives a cost of −₹ 40,000 at nil output. The owner asks whether closing would bring money in. What do you say?', 'No, the function says nothing about nil output', 'It describes the outputs between 300 and 700. Carried on down to nil, it leaves the range in which it was tested.',
    err('Yes, ₹ 40,000 a month', 'Believed the formula far outside its data.', 'A closed works still has its rent and guards, and nobody pays it for being closed.', true), err('Yes, but only in the first month', 'Accepted the figure for a while.', 'The figure has no meaning at any time.'), err('No, and the function is useless everywhere', 'Threw away what is tested.', 'Between 300 and 700 units it may serve very well.')),
];
const fitted = sceneTemplate({ id: 'N14.using-the-result', conceptId: 'c7', difficulty: 'medium', scenes: FITTED, hints: ['Ask which outputs or prices are possible, and which were ever seen.'] });

export const wordTemplates: Template[] = [slopes, terms, changes, equal, limits, fitted].map((t) => twoMarks(t as Template));
