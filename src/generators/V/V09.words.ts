/** V09 word templates: reading a tree over years, what counts at a later square, faults, limits and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './V09.shared';

const BASICS: Fact[] = [
  fact('Each flow is discounted with the factor of the year in which it comes.', 'All flows of a path are discounted with the factor of its last year.', 'A flow of year 1 waits for one year only, however long the path is.'),
  fact('The NPV of a path is worked out without its chance.', 'The NPV of a path is worked out by weighing each of its flows with a chance.', 'On one path, all its flows come. The chance enters when paths are averaged.'),
  fact('An outlay paid today is taken off in full on every path.', 'An outlay paid today is taken off on the poor paths only.', 'It is paid before anybody knows how the plan goes.'),
  fact('A sum that is paid only on one branch counts with the chance of that branch.', 'A sum that is paid only on one branch counts in full in the expected NPV.', 'On the other branches it is never paid.'),
  fact('The list of all ends and the way back from right to left give the same expected NPV.', 'The list of all ends gives a higher expected NPV than the way back from right to left.', 'Both weigh the same sums with the same chances.'),
  fact('A sale at the end of year 1 is discounted for one year.', 'A sale at the end of year 1 needs no factor, since it is no yearly flow.', 'Its money comes a year after the start.'),
  fact('With two results a year and no choices, a tree over three years has eight paths.', 'With two results a year and no choices, a tree over three years has six paths.', 'Each year doubles the number: 2 × 2 × 2.'),
  fact('The chances written on the branches of one circle add up to 1.', 'The chances written on all branches of a tree add up to 1.', 'One of the branches of a circle must come true.'),
  fact('The worst path of a tree shows how bad the plan can become under its assumptions.', 'The worst path of a tree shows what happens on average.', 'It is one single line of poor results.'),
  fact('A choice after year 1 is made with the chances that hold after year 1 is known.', 'A choice after year 1 is made with the joint chances from the start.', 'Year 1 is then a fact and no longer a doubt.'),
  fact('If all chances of a tree are right, the expected NPV still need not come true in a single case.', 'If all chances of a tree are right, the expected NPV will come true.', 'What comes true is one of the ends. The expected NPV is their average.'),
  fact('One discount rate for the whole tree fits only if its risk stays about the same.', 'One discount rate for the whole tree fits in every case.', 'A sure sale price, for example, is less risky than sales in an open market.'),
];

const WAYS: Fact[] = [
  fact('A way out matters most when a poor start makes poor later years likely.', 'A way out matters most when year 1 tells nothing about the later years.', 'Then the firm learns from the poor start that it is better to leave.'),
  fact('A sale is right when its price beats the worth of going on, both at the same date.', 'A sale is right when its price beats the outlay of the plan.', 'The outlay is paid. It is gone in both cases.'),
  fact('A way out that would never be used adds nothing to the expected NPV.', 'A way out that would never be used still raises the expected NPV.', 'It changes no end of the tree.'),
  fact('A way out raises the worst end that the plan can reach, if it is used there.', 'A way out raises the best end that the plan can reach.', 'It is used after poor years. The good paths stay as they are.'),
  fact('As a rule, growth after a good year makes the spread of the results wider.', 'As a rule, growth after a good year makes the spread of the results narrower.', 'It moves the good ends further away from the poor ones.'),
  fact('The cost of growth is weighed with the chance that the firm grows.', 'The cost of growth is taken off in every case.', 'After a poor year it is not paid.'),
  fact('A plan with a negative expected NPV can become worth starting through a later choice.', 'A plan with a negative expected NPV stays below nil whatever choices come later.', 'The right to sell or to grow can add more than what is missing.'),
  fact('To find the worth of a way out, one compares the plan with and without it.', 'To find the worth of a way out, one takes the sale price.', 'By the sale the firm also gives up the later flows.'),
  fact('With growth, only the extra flow counts against the cost of growth.', 'With growth, the whole later flow counts against the cost of growth.', 'A part of the later flow would come without growth as well.'),
  fact('A sale price that falls from year to year is a reason to decide early.', 'A sale price that falls from year to year is a reason to decide late.', 'Each further year costs a part of the price.'),
  fact('A firm may sell a plan that still earns money.', 'A firm should sell a plan only when it loses money each year.', 'A price above the worth of the later flows is a gain.'),
  fact('A trial year is worth its cost only if its result can change the next step.', 'A trial year is worth its cost even if the next step is the same after each result.', 'If nothing changes, the money for the trial brings nothing.'),
];

const LIMITS: Fact[] = [
  fact('The number of paths of a tree grows very fast with the number of years.', 'The number of paths of a tree grows by two with each year.', 'With two results a year it doubles: 10 years give 1,024 paths.'),
  fact('A decision tree shows a few results at each circle, although sales can take any value between them.', 'A decision tree shows every value that sales can take.', 'Two or three results stand for the whole range.'),
  fact('The later choices of a tree are worth something only if the firm really has the will to make them.', 'The later choices of a tree are worth the same even if the firm would never make them.', 'A firm that never gives up a plan has no use for a way out.'),
  fact('The highest expected NPV need not be the best plan for a firm that cannot bear the worst end.', 'The highest expected NPV is the best plan for every firm, whatever its worst end.', 'A firm that is ruined on the way does not live to see the average.'),
  fact('The verdict of a tree can hang on one doubtful chance, so its turning point should be known.', 'The verdict of a tree is safe if every chance has been written with two decimals.', 'An exact way of writing does not make an estimate exact.'),
  fact('A decision tree makes a board say which later choices it will have.', 'A decision tree is of no use before all chances are known exactly.', 'To list the choices in the order of time is often the main gain.'),
  fact('After year 1, the tree of a project should be drawn again with what is known by then.', 'After year 1, the tree of a project must stay as it was drawn at the start.', 'New facts change chances and flows.'),
  fact('A rate with a premium for the doubt that the branches already show counts the risk twice.', 'A rate with a premium for the doubt that the branches already show is needed for a careful board.', 'The branches show this doubt already.'),
  fact('A decision tree takes chances as given and does not show where they come from.', 'A decision tree proves that its chances are right.', 'Whoever draws it has to give reasons for them.'),
  fact('A way out may cost money, such as pay for workers, and this belongs in its branch.', 'A way out is free of cost by its nature, so its branch shows the sale price only.', 'Pay, clearing and broken contracts can use up much of the price.'),
  fact('Two plans with the same expected NPV can have very different worst ends.', 'Two plans with the same expected NPV have the same worst end.', 'An average can come from near or from far ends.'),
  fact('A small change of a chance far to the right moves the expected NPV less than the same change at the first circle, if the sums behind both are alike.', 'A small change of a chance far to the right moves the expected NPV more than the same change at the first circle, if the sums behind both are alike.', 'It is multiplied by the chances and the factors on the way to it.'),
];

type K = 'sell' | 'on' | 'same' | 'gone';
const PLACE: Record<K, Category> = {
  sell: { label: 'It counts only for selling', means: 'This group is for sums that arise only after a sale.' },
  on: { label: 'It counts only for going on', means: 'This group is for sums that arise only if the plan runs on.' },
  same: { label: 'It is still to come, but the same both ways', means: 'This group is for later sums that no choice can change.' },
  gone: { label: 'It is past and plays no part', means: 'This group is for sums received or paid before the choice.' },
};
const SUMS: Item<K>[] = [
  item('The price that a rival will pay for the plant.', 'sell', 'same', 'Without a sale it does not come.'),
  item('Pay for workers who lose their jobs when the plant is sold.', 'sell', 'on', 'It is due only if the firm sells.'),
  item('The fee of an agent who finds a buyer and is paid from the price.', 'sell', 'same', 'Without a sale there is no fee.'),
  item('Cost of clearing the hall for the new owner.', 'sell', 'on', 'The hall is cleared only for a buyer.'),
  item('Sales of year 2.', 'on', 'same', 'After a sale of the plant they go to the new owner.'),
  item('A repair without which the plant cannot run in year 2.', 'on', 'sell', 'A plant that is sold is not repaired by the firm.'),
  item('Wages of year 2.', 'on', 'same', 'They are paid only if the plant runs under the firm.'),
  item('What the old machines will bring at the end of year 2 if the firm still runs the plant.', 'on', 'gone', 'After a sale at the end of year 1 the machines belong to the buyer.'),
  item('Instalments of the loan, which the firm must pay to the bank whether it sells or not.', 'same', 'on', 'The bank wants them in both cases.'),
  item('Rent for the office of the firm, which it keeps in any case.', 'same', 'on', 'The office does not depend on the plant.'),
  item('A fine for late delivery in year 1. It is fixed, but will be paid next month in any case.', 'same', 'gone', 'It is not paid yet, but no choice can change it.'),
  item('The last part of the outlay, owed to the builder and due next year whatever happens.', 'same', 'on', 'The debt stays, with or without a sale.'),
  item('The outlay at the start.', 'gone', 'same', 'No choice brings it back.'),
  item('The poor flow of year 1, received last month.', 'gone', 'on', 'It has come in and is the same for both ways.'),
  item('The fee for a study of the market, paid before the start.', 'gone', 'on', 'It was paid long ago.'),
  item('Money spent on advertising in year 1.', 'gone', 'on', 'It is spent, whether it helped or not.'),
];

const match = matchTemplate({
  id: 'V09.match-question-and-step',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'A tree of a project is drawn. Match each question with the step that answers it.',
  heads: ['Question', 'Step'],
  pairs: [
    ['How likely is one path from the start?', 'Multiply the chances along the path'],
    ['How likely is a good year 2, once year 1 was good?', 'Divide the joint chance by the chance of a good year 1'],
    ['How likely is a good year 2, seen from the start?', 'Add the joint chances of all paths with a good year 2'],
    ['What is a circle worth?', 'Weigh what follows with its chances and add up'],
    ['What is a square worth?', 'Take the best way, after its own cost'],
    ['What is a flow of year 3 worth today?', 'Multiply it by the factor of year 3'],
    ['How likely is a loss?', 'Add the joint chances of all ends below nil'],
    ['What does a way out add?', 'Take the expected NPV with it less that without it'],
    ['From which price on should the firm sell?', 'Find the worth of going on at the date of the sale'],
    ['Where does the choice turn?', 'Set the worth of both ways equal'],
  ],
  hints: ['Begin with the pair you are sure of.'],
});

const FAULTS: Scene[] = [
  {
    stem: 'A tree for a brick works has flows in years 1, 2 and 3. The clerk works back from right to left: the average of year 3 is multiplied by the factor of year 3 and added to year 2. The sum is multiplied by the factor of year 2, and so on. What is wrong?',
    correct: 'Year 3 is discounted several times over, so the plan looks too poor',
    wrong: [
      err('Year 3 is not discounted enough, so the plan looks too good', 'Turned the effect round.', 'It meets the factors of year 3, of year 2 and of year 1, one after the other.', true),
      err('Nothing, since a tree has to be worked from right to left', 'Looked at the direction only.', 'The direction is right. But with it goes the factor of one single year for each step.'),
      err('The factors should be added before they are used', 'Took flows of different years for a yearly payment.', 'Each year has its own average and its own factor.'),
    ],
    why: 'There are two clean ways: bring every sum straight to today with the factor of its year, or go back one year at a time with the factor of one year. Mixing them discounts too often.',
  },
  {
    stem: 'After a poor year 1 a plan can be sold for ₹ 30 lakh at once, or run for one more year, which brings ₹ 32 lakh at its end. The rate is 12%. The team goes on, “since 32 is more than 30”. What do you say?',
    correct: 'Selling is better, since ₹ 32 lakh in a year is worth less than ₹ 30 lakh now',
    wrong: [
      err('Going on is better, since the plan is still earning ₹ 2 lakh a year', 'Forgot the year of waiting.', '₹ 30 lakh now would grow to ₹ 33.6 lakh in a year at 12%.', true),
      err('Both ways are equal, since the difference is below 12% of the outlay', 'Used a rule that does not exist.', 'The outlay plays no part. The two sums are compared at one date.'),
      err('Selling is better, since a plan with a poor first year must be given up', 'Got the choice right for a wrong reason.', 'With a lower offer, going on would be better, poor start or not.'),
    ],
    why: '32 ÷ 1.12 = about ₹ 28.6 lakh, less than the ₹ 30 lakh of the sale.',
  },
  {
    stem: 'A tree gives year 1 good 0.6 and poor 0.4. For year 2 it gives good 0.42 and poor 0.18 after a good year 1, and good 0.12 and poor 0.28 after a poor one. A trainee multiplies along the paths once more. The paths then add up to 0.52. What has happened?',
    correct: 'The figures of year 2 were joint chances already',
    wrong: [
      err('The figures of year 2 were rounded too roughly', 'Blamed the rounding.', 'Rounding moves the sum by a hair, not by a large part.'),
      err('The poor results of year 2 have to be counted twice', 'Forced the sum to fit.', 'Each path is counted once.'),
      err('The chances of a tree need not add up to 1', 'Gave up a useful test.', 'The joint chances of all paths always add up to 1.', true),
    ],
    why: '0.42 is 0.6 × 0.7, and 0.12 is 0.4 × 0.3. Read first what kind of chance a question gives.',
  },
  {
    stem: 'A plan for a cable car costs ₹ 90 lakh. The board looks at the square after year 1: sell for ₹ 50 lakh, or go on, worth ₹ 45 lakh at that date. A member says: “At ₹ 50 lakh we lose ₹ 40 lakh. We go on.” What is wrong?',
    correct: 'The ₹ 90 lakh are paid in both cases, and ₹ 50 lakh beats ₹ 45 lakh',
    wrong: [
      err('The loss must be spread over both years before the ways are compared', 'Moved past money into the choice.', 'However it is spread, it is the same for both ways.', true),
      err('The loss is only ₹ 5 lakh, since going on would bring ₹ 45 lakh', 'Took a difference for a loss.', 'The ₹ 5 lakh are what the sale gains against going on.'),
      err('Nothing, since a sale below the outlay is always a mistake', 'Used the outlay as a limit.', 'The limit is the worth of going on.'),
    ],
    why: 'A later square looks forward only. What was paid at the start cannot be changed any more.',
  },
  {
    stem: 'A tree for a hotel shows growth after a good year 1. The planner takes the cost of growth off the expected NPV in full, “because we want to be careful”. What is the effect?',
    correct: 'The plan looks too poor, since the cost arises only after a good year 1',
    wrong: [
      err('The plan looks too good, since the cost should be charged twice', 'Went further in the wrong direction.', 'It is paid once at most.'),
      err('There is no effect, since the cost is discounted in any case', 'Mixed up date and chance.', 'The factor deals with time. The chance deals with the poor cases, in which nothing is paid.', true),
      err('The plan looks right, since a careful tree charges every cost in full', 'Took a wrong sum for care.', 'Care belongs in the estimates, not in the method.'),
    ],
    why: 'A cost behind a circle is weighed with the chance of its branch, just like the flows there.',
  },
  {
    stem: 'A planner draws a square for a fish farm: “Year 2 good or poor?” and puts the better branch at it. The expected NPV looks splendid. What is the fault?',
    correct: 'The firm cannot choose a good year, so a circle belongs there',
    wrong: [
      err('The firm should put the poorer branch there, to be careful', 'Kept the square.', 'It still treats chance as a choice, only from the dark side.', true),
      err('The firm should add both branches, since both may happen', 'Added what cannot come together.', 'Year 2 is either good or poor.'),
      err('The firm should leave year 2 out, since it is not known', 'Threw away a real flow.', 'What is not known is weighed with its chances.'),
    ],
    why: 'Squares are for what the firm decides. The weather and the buyers are drawn as circles and averaged.',
  },
  {
    stem: 'The flows of a tree show high and low sales with their chances. The team discounts at 18%, which is the firm’s 10% and “8% more for the doubt about sales”. What is the best comment?',
    correct: 'The doubt about sales is on the branches already, so it is counted twice',
    wrong: [
      err('The doubt about sales is not large enough for 8%, so 4% should be added', 'Changed the size and kept the fault.', 'Any addition for the same doubt counts it a second time.', true),
      err('The doubt about sales should be left out of the tree, and 18% is right', 'Threw away the tree.', 'Then the later choices could not be shown any more.'),
      err('The doubt about sales calls for no rate at all, only for plain sums', 'Dropped the time value of money.', 'Later money is worth less even without any doubt.'),
    ],
    why: 'The rate should cover time and such risk as the branches do not show.',
  },
  {
    stem: 'A tree ends with this list: ₹ 40 lakh (0.5), ₹ 5 lakh (0.2), −₹ 20 lakh (0.3). Behind the poor branch the firm would sell, which gives the −₹ 20 lakh. A report adds a fourth end, “−₹ 45 lakh if we go on”, and warns of a loss of ₹ 45 lakh. What is wrong?',
    correct: 'This end lies on a way that the best plan never takes',
    wrong: [
      err('This end has the lowest NPV and has to be left out as an outlier', 'Dropped it for its size.', 'Low results belong in the list, if they can happen.', true),
      err('This end needs a chance of 0.3, and the list then adds up to 1.3', 'Added a way that excludes another.', 'The firm sells or goes on, but not both.'),
      err('This end belongs in the list, with an equal share of the 0.3', 'Split a choice like a chance.', 'The firm does not toss a coin at a square.'),
    ],
    why: 'After the choices are made, only the ends of the chosen ways are left. Their chances add up to 1.',
  },
  {
    stem: 'A firm finds that a way out raises the expected NPV of a plan by ₹ 6 lakh. The buyer wants a fee of ₹ 4 lakh today for the promise. A manager refuses: “We hope that we never need it.” What should be said?',
    correct: 'The hope is priced in already, and ₹ 6 lakh for ₹ 4 lakh is a gain',
    wrong: [
      err('The hope is right, since a promise that is not used is wasted money', 'Judged with later knowledge.', 'Today nobody knows whether it will be needed.', true),
      err('The fee is too high, since the promise is used in poor cases only', 'Counted the chance twice.', 'The ₹ 6 lakh already hold the chance of the poor case.'),
      err('The fee is no matter, since any way out should be bought at any price', 'Forgot the ceiling.', 'Above ₹ 6 lakh the promise would cost more than it adds.'),
    ],
    why: 'What the way out adds is an average over all cases, good and poor. The fee is set against this figure.',
  },
  {
    stem: 'The tree of a drug firm has a square after the first test: “Go on or stop.” The expected NPV of the plan was found with “go on” in every case. What is missing?',
    correct: 'After a failed test the firm would stop and save the later costs',
    wrong: [
      err('After a failed test the firm would get the first costs back', 'Expected past money to return.', 'The first test is paid, whatever it shows.'),
      err('After a passed test the firm would stop to keep the success', 'Stopped at the wrong moment.', 'The success is worth something only if the firm goes on.'),
      err('Nothing, since a drug firm has to finish each test it begins', 'Threw away the later choice.', 'The square says that the firm may stop.', true),
    ],
    why: 'Testing in steps is worth its money because poor results stop the plan early.',
  },
  {
    stem: 'A plan with a chance of 0.5 for each result has two ends: ₹ 60 lakh and −₹ 40 lakh. The report says: “We expect an NPV of ₹ 10 lakh in year 3.” What should be corrected?',
    correct: 'It is an average of what may come, and in money of today',
    wrong: [
      err('It is an average of what may come, and in money of year 3', 'Moved the date.', 'An NPV has all sums brought to today.', true),
      err('It is the most likely result, and in money of today', 'Took an average for a forecast.', 'There is no path with ₹ 10 lakh.'),
      err('It is the lowest result, and all other ends are higher', 'Took the average for a floor.', 'One end lies at −₹ 40 lakh.'),
    ],
    why: 'The firm ends at ₹ 60 lakh or at −₹ 40 lakh. The average is a yardstick for the choice, not a promise.',
  },
  {
    stem: 'A tree for a ferry covers eight years with three results a year. The assistant asks for a week to draw all paths. What is the best answer?',
    correct: 'There are 6,561 paths; draw the main choices only, or use another method',
    wrong: [
      err('There are 24 paths; one afternoon with a large sheet should be enough', 'Added where paths multiply.', 'Each year multiplies the paths by three: 3 × 3 × 3 and so on, eight times.', true),
      err('There are 512 paths; a week is just enough if two people share the work', 'Raised the wrong figure to a power.', '8 × 8 × 8 is 512. Three results over eight years give 3 to the power of 8.'),
      err('The number does not matter; a tree that is not complete has no use', 'Asked for everything.', 'Most paths change no choice. A clear tree shows those that do.'),
    ],
    why: 'Trees suit few steps with real choices. For many years and many results other tools are better, such as a simulation.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'A family firm has reserves of ₹ 25 lakh. Plan A: expected NPV ₹ 18 lakh, worst end −₹ 60 lakh with a chance of 0.2. Plan B: ₹ 13 lakh, worst end −₹ 15 lakh with a chance of 0.3. Only one plan is possible. What is the best advice?',
    correct: 'Choose B: its worst end can be borne, while that of A would end the firm in one case of five',
    wrong: [
      err('Choose A: its expected NPV is ₹ 5 lakh higher, and nothing else counts in a tree of a project', 'Looked at the average only.', 'With A, the firm would not live to see the good cases of later plans.', true),
      err('Choose A: its worst end has the lower chance, and a chance of 0.2 can be left out of the picture', 'Compared chances without the sums behind them.', 'One case in five is no small chance, and the sum is more than twice the reserves.'),
      err('Choose neither: both plans have an end below nil, and a careful family firm never accepts one', 'Asked for full safety.', 'B can be borne even in its worst case, and it adds ₹ 13 lakh on average.'),
    ],
    why: 'The average favours A by ₹ 5 lakh. The worst end of A is more than twice the reserves.',
  },
  {
    stem: 'A plan has an expected NPV of −₹ 3 lakh. After a poor year 1, a buyer would take the plant. This adds ₹ 5 lakh to the expected NPV. But the buyer has only said so over tea. What is the best next step?',
    correct: 'Get the promise in writing before the start, since the whole plan hangs on it',
    wrong: [
      err('Start the plan at once, since the expected NPV with the sale is above nil', 'Took a chat for a right.', 'If the buyer walks away, the plan is worth −₹ 3 lakh.', true),
      err('Refuse the plan for good, since its expected NPV without the sale is below nil', 'Threw away a chance.', 'With a firm promise the plan is worth ₹ 2 lakh.'),
      err('Leave the sale out of the tree, since a sale can never be part of a good plan', 'Shut out a real choice.', 'It belongs there as soon as it is sure enough.'),
    ],
    why: 'Without the sale −₹ 3 lakh, with it ₹ 2 lakh. The firm could also pay a small fee for a binding promise.',
  },
  {
    stem: 'A tree says: start small, expected NPV ₹ 21 lakh; start large, ₹ 20 lakh. The first step turns if the chance of a good year 1 is above 0.52. The team has put it at 0.5, “more or less”. What is the best advice?',
    correct: 'Look for better evidence on this chance, or let the lower risk decide',
    wrong: [
      err('Start small without further talk, since the tree puts it ₹ 1 lakh ahead', 'Took a rough figure for an exact one.', 'A chance of 0.53 would turn the order round.', true),
      err('Start large, since the chance will surely turn out higher than the team thinks', 'Moved the estimate without a reason.', 'It may be lower just as well.'),
      err('Give up both, since a tree with so small a lead shows that no plan is good', 'Took a small lead for a poor result.', 'Both plans are about ₹ 20 lakh above nil.'),
    ],
    why: 'Both starts are nearly equal on average. Then evidence, the worst ends and the ease of a later change should decide.',
  },
  {
    stem: 'After year 1 of a five-year plan, sales are poor. The tree of the start said: “After a poor year 1, go on.” Since then a rival has opened next door, and the site has gained in price. What should the board do?',
    correct: 'Draw the tree again from today with the new flows and the new price',
    wrong: [
      err('Go on, since the tree of the start has settled this case already', 'Treated a plan as a law.', 'It was settled with facts that no longer hold.', true),
      err('Sell at once, since a rival next door makes every plan worthless', 'Jumped to the end.', 'Whether the sale is better has to be worked out.'),
      err('Wait for year 2, since one poor year says nothing about the later ones', 'Put off the choice.', 'The rival and the higher price are news that count now.'),
    ],
    why: 'A tree is a plan for the facts known when it was drawn. New facts call for a new look, and the money of year 1 stays out of it.',
  },
  {
    stem: 'A firm can build a plant at once (expected NPV ₹ 12 lakh, worst end −₹ 50 lakh) or run a trial year first (₹ 11 lakh, worst end −₹ 6 lakh). It is a small firm with one owner. What is the best advice?',
    correct: 'Run the trial: for ₹ 1 lakh less on average, the worst loss falls from ₹ 50 lakh to ₹ 6 lakh',
    wrong: [
      err('Build at once: for ₹ 1 lakh more on average, a worst loss of ₹ 50 lakh is of no importance', 'Paid a high price for a small lead.', 'For a small firm with one owner such a loss may be the end.', true),
      err('Build at once: a trial only delays the plant, and a year of waiting is never worth its cost', 'Judged the trial without its figures.', 'The delay and its cost are in the ₹ 11 lakh already.'),
      err('Run the trial: its expected NPV is higher, since a trial always makes a plan more likely to succeed', 'Changed the figures and the facts.', '₹ 11 lakh is less than ₹ 12 lakh. A trial shows how things are and does not change them.'),
    ],
    why: 'A trial lets the firm stop early. The small loss in the average is the price of this safety.',
  },
  {
    stem: 'A tree for a mine gives an expected NPV of ₹ 30 lakh. Nearly all of it comes from one branch: “In year 2 the State builds a road, 0.4.” Without the road the plan loses ₹ 10 lakh. The State will decide in six months. What should the board ask first?',
    correct: 'What it would cost to wait six months until the news about the road is there',
    wrong: [
      err('How the 0.4 can be written with more decimals to make the result more exact', 'Asked for polish.', 'The doubt lies in the chance itself, not in its decimals.'),
      err('How many more branches the tree needs, since one road is too little for a tree', 'Asked for more drawing.', 'The one branch that matters is there already.'),
      err('Why the plan is still in doubt, since ₹ 30 lakh is a clear yes for a mine', 'Took the average for the end of the talk.', 'In six cases of ten the plan would lose ₹ 10 lakh.', true),
    ],
    why: 'If waiting is cheap, the firm can start only when the road is sure, and save the loss in the other cases.',
  },
  {
    stem: 'In a tree, growing after a good year 1 adds ₹ 9 lakh to the expected NPV. The bank says that the firm will have no money for growth in year 1, whatever the sales. What should be done with the tree?',
    correct: 'Take the growth out, unless the firm can secure the money for it now',
    wrong: [
      err('Leave the growth in, since a good year 1 always brings enough money for it', 'Went against the facts given.', 'The bank says that the money will not be there.', true),
      err('Leave the growth in, since a tree shows what is best and not what is possible', 'Took a dream for a choice.', 'A way that the firm cannot take is worth nothing to it.'),
      err('Take out the whole good branch, since good sales are of no use without growth', 'Cut too much.', 'The flows without growth still come.'),
    ],
    why: 'A right that cannot be used is no right. A loan agreed today might save the ₹ 9 lakh.',
  },
  {
    stem: 'Plan P: ₹ 30 lakh (0.5) or −₹ 10 lakh (0.5). Plan Q: ₹ 10 lakh for sure. A large company with hundreds of such plans, which move with nothing else, may choose one. A shop owner with a single plan may choose one as well. What is the best advice?',
    correct: 'Both plans have the same average, so the owner should take Q, and the company has no strong reason for either',
    wrong: [
      err('Plan P has the higher average, so the company and the shop owner should both take P and look at nothing else', 'Worked out the average wrongly.', '0.5 × 30 − 0.5 × 10 = ₹ 10 lakh, the same as Q.', true),
      err('Plan P has the lower average, so the company and the shop owner should both take Q and look at nothing else', 'Worked out the average wrongly.', 'P has ₹ 10 lakh on average, no less than Q.'),
      err('Both plans have the same average, so the shop owner should take P, since small firms can only win by daring', 'Turned the risk round.', 'A single owner has nothing to make up for a loss of ₹ 10 lakh.'),
    ],
    why: 'With equal averages the spread decides. It weighs on the shop owner, and hardly on a company with hundreds of separate plans.',
  },
  {
    stem: 'A bus firm finds that the best year to give up a line is year 3, by the expected flows of today. The chair wants to sign a sale for year 3 now, with a fine if the firm does not sell. Flows and prices are very uncertain. What is the best advice?',
    correct: 'Plan for year 3, but keep the choice open and look again each year',
    wrong: [
      err('Sign now, since the best year has been worked out and will not change', 'Took an average for a fact.', 'It rests on expected flows. Better or worse years move it.', true),
      err('Run the line to the end, since a plan should never be given up early', 'Went against the figures.', 'A later sale is worth less by the figures of today.'),
      err('Sell the line today, since uncertain flows are always worth nothing', 'Fled from the doubt.', 'By the figures the line earns more until year 3.'),
    ],
    why: 'With uncertain flows the freedom to sell earlier or later is worth something. The fine would take it away.',
  },
  {
    stem: 'Two teams drew trees for the same plan. Team 1: expected NPV ₹ 25 lakh, without any later choice. Team 2: ₹ 32 lakh, since the plant can be sold after a poor year 1. The sale price is backed by a contract. Which figure should the board use?',
    correct: '₹ 32 lakh, since the sale is a real choice of the firm',
    wrong: [
      err('₹ 25 lakh, since the lower figure is the careful one', 'Took a missing choice for care.', 'The firm would not go on by its own free will when a sale is better.', true),
      err('₹ 28.5 lakh, since the truth lies between two teams', 'Averaged two pictures.', 'One of the trees leaves out something that is known.'),
      err('₹ 57 lakh, since both teams found a part of the worth', 'Added the same plan twice.', 'The second figure already holds the first.'),
    ],
    why: 'The difference of ₹ 7 lakh is what the way out adds. The contract makes it a sound part of the plan.',
  },
  {
    stem: 'A plan in two stages: stage 1 costs ₹ 8 lakh, stage 2 costs ₹ 70 lakh and follows only after a success. The board fears “a plan for ₹ 78 lakh”. What should be explained?',
    correct: 'Only ₹ 8 lakh are at stake today; the rest is decided when more is known',
    wrong: [
      err('All ₹ 78 lakh are at stake today, since a plan has to be paid in full once it starts', 'Missed the later square.', 'After a failure the firm stops, and the ₹ 70 lakh are never paid.', true),
      err('Only ₹ 70 lakh are at stake today, since the first stage is a cost of research', 'Exchanged the two stages.', 'The first stage is what must be paid now.'),
      err('Nothing is at stake today, since the plan can be stopped at any time', 'Went too far.', 'The ₹ 8 lakh are gone if stage 1 fails.'),
    ],
    why: 'Stages limit what the firm can lose before it learns more. This is why drugs, mines and films are paid in steps.',
  },
  {
    stem: 'A firm has a standard deviation of ₹ 14 lakh for plan M and ₹ 22 lakh for plan N. The expected NPVs are equal. In plan N the larger spread comes only from a right to grow, which adds a very good end. The worst ends are the same. What is the best advice?',
    correct: 'Look at the ends: the larger spread of N comes from good news and is no reason to refuse it',
    wrong: [
      err('Choose M: with equal averages the lower standard deviation always shows the better plan', 'Used a rule without a look at the ends.', 'The standard deviation counts good surprises as well as bad ones.', true),
      err('Choose M: a right to grow always makes the worst end of a plan worse than before', 'Made up an effect.', 'The worst ends are the same here.'),
      err('Choose N: the plan with the higher standard deviation always has the higher average', 'Took risk for a sure reward.', 'The two averages are equal here.'),
    ],
    why: 'A list of ends shows on which side the spread lies. One figure cannot show this.',
  },
];

export const wordTemplates: Template[] = [
  classifyTemplate({
    id: 'V09.what-counts-at-the-later-square', conceptId: 'c4', difficulty: 'easy',
    cats: PLACE, items: SUMS,
    ask: 'A firm stands at the end of year 1 of a plan. It can sell the plant now or go on with it in year 2. How does this sum enter the choice?',
    hints: ['Has it been paid or received already?', 'If not: does it depend on the choice?'],
  }),
  match,
  factTemplate({ id: 'V09.true-of-trees-over-several-years', conceptId: 'c1', difficulty: 'easy', about: 'decision trees over several years', facts: BASICS, hints: ['Ask for each sum: on which path does it come, and when?'], ask: 'either' }),
  tfTemplate({ id: 'V09.tf-what-a-tree-can-show', conceptId: 'c7', difficulty: 'medium', facts: LIMITS, hints: ['What goes into a tree, and what does it leave out?'] }),
  statementsTemplate({ id: 'V09.three-statements-on-ways-out-and-growth', conceptId: 'c5', difficulty: 'medium', about: 'later choices in the tree of a project', facts: WAYS, hints: ['On which branch is the choice used, and what does it change there?'] }),
  sceneTemplate({ id: 'V09.what-is-wrong-with-this-project-tree', conceptId: 'c7', difficulty: 'medium', scenes: FAULTS, hints: ['Check in turn: date, chance, choice, and what is past.'] }),
  sceneTemplate({ id: 'V09.advice-from-the-tree-of-a-project', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['The average is one thing. What else does this firm need to know?'] }),
].map((t) => twoMarks(t as Template));
