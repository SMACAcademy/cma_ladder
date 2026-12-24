/**
 * C52 word templates: the parts of a tree (c1), working back from the right (c2), what a test or survey can do
 * (c5), and what a tree does not show (c7).
 */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

// ---------------------------------------------------------------- c1

const PARTS: Fact[] = [
  fact('A square stands for a point where the firm decides.', 'A square stands for a point where chance decides.', 'Squares are choices, circles are chance.'),
  fact('The branches that leave a circle need probabilities that add up to 1.', 'The branches that leave a square need probabilities that add up to 1.', 'One of the events after a circle must happen. At a square nothing is left to chance.'),
  fact('A tree is drawn in the order of time, with the first decision on the left.', 'A tree is drawn in the order of size, with the largest payoff on the left.', 'What comes first in time stands further left.'),
  fact('A branch with a certain result can end without a circle.', 'Every branch must pass through a circle before it ends.', 'A circle is needed only where more than one result is possible.'),
  fact('Doing nothing should be shown as a branch of its own if it is allowed.', 'Doing nothing should be left out, as it is not a decision.', 'It is one of the choices, and its payoff may be the best.'),
  fact('A second square may follow a circle, when a later decision depends on what has happened.', 'A tree has only one square, because a plan needs one decision.', 'After a test, for example, the firm decides again whether to launch.'),
  fact('The probabilities after a second circle hold for those who have come as far as that circle.', 'The probabilities after a second circle are shares of all cases from the start of the tree.', 'So they add up to 1 again, and are multiplied along the path.'),
  fact('The payoff is written at the right-hand end of each path.', 'The payoff is written at the square on the left before anything is worked out.', 'The value at the left is a result. It is found by working back from the ends.'),
  fact('Results that no choice can change are the same on every path and do not alter the decision.', 'Results that no choice can change must decide between the branches.', 'Rent that is paid in any case lowers every end by the same sum.'),
];
const parts = factTemplate({ id: 'C52.true-parts-of-a-tree', conceptId: 'c1', difficulty: 'easy', about: 'how a decision tree is drawn', facts: PARTS, hints: ['Who or what decides at a square, and who at a circle?'] });

const symbols = classifyTemplate({
  id: 'C52.where-does-it-go-on-the-tree',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    square: { label: 'At a square', means: 'A square is a point at which the firm chooses.' },
    circle: { label: 'At a circle', means: 'A circle is a point at which events decide, each with a probability.' },
    branch: { label: 'On a branch, as a cost', means: 'What must be paid to go along a branch is written on that branch.' },
    end: { label: 'At an end, as a payoff', means: 'What the firm receives when a path is finished stands at its end.' },
  },
  ask: 'Where does this belong on the firm’s decision tree?',
  hints: ['Does the firm choose it, does it happen to the firm, is it paid on the way, or is it the final result?'],
  items: [
    item('A farm has to settle whether to grow cotton or millet this season.', 'square', 'circle', 'The farm itself chooses between the two crops.'),
    item('After its trial year, a firm will either extend its contract or give it up, as it likes.', 'square', 'circle', 'The firm makes a second decision, so a second square is needed.'),
    item('A dairy can buy a van, hire one or go on with carts.', 'square', 'branch', 'Three ways are open, and the dairy picks one.'),
    item('The rains may come early, on time or late.', 'circle', 'square', 'Nobody at the firm can choose the weather.'),
    item('A rival may or may not cut its price next year.', 'circle', 'square', 'The rival decides, not the firm. For the firm this is chance.'),
    item('The tax office will accept or reject a claim that has been filed.', 'circle', 'square', 'The answer is not in the hands of the firm.'),
    item('To follow the test, the firm must first pay ₹ 1,50,000 to an agency.', 'branch', 'end', 'The sum is spent as soon as the branch “Test” is taken.'),
    item('Building the large shed would take ₹ 40 lakh at the start.', 'branch', 'end', 'It is the price of going down the branch “Large shed”.'),
    item('Keeping the right to buy the land later costs ₹ 90,000 now.', 'branch', 'end', 'The payment opens a way, so it stands on the branch that leads there.'),
    item('If the launch succeeds and no rival enters, ₹ 22 lakh will have been received.', 'end', 'branch', 'It is the result when this path has been followed to its last event.'),
    item('If the idea is dropped after the test, the design can be sold for ₹ 80,000.', 'end', 'branch', 'The path ends with the sale, and this is what it brings.'),
    item('If the mine turns out empty, the machines will be sold for ₹ 6 lakh and all is over.', 'end', 'circle', 'Nothing more happens after the sale, so the amount stands at the end.'),
  ],
});

const words = matchTemplate({
  id: 'C52.match-words-of-the-tree',
  conceptId: 'c1',
  difficulty: 'medium',
  intro: 'Match each term with its meaning on a decision tree.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Decision point', 'A square, from which the firm picks one branch'],
    ['Outcome point', 'A circle, after which one of several events takes place'],
    ['Rolling back', 'Working from the ends on the right to the first square'],
    ['Joint probability', 'The product of all probabilities along one path'],
    ['Conditional probability', 'The probability of an event once an earlier one has happened'],
    ['Pruning', 'Crossing out a branch that is worse than another at the same square'],
    ['Payoff', 'The result written at the end of a path'],
    ['Two-stage tree', 'A tree in which a later choice follows an uncertain event'],
  ],
  hints: ['Which terms name a point, which a figure and which a step of the work?'],
});

// ---------------------------------------------------------------- c2

const BACK: Fact[] = [
  fact('A tree is worked out from right to left.', 'A tree is worked out from left to right.', 'The value of the first decision depends on all that may follow it.'),
  fact('At a circle, the payoffs are weighed by their probabilities and added.', 'At a circle, the highest payoff is carried back.', 'The firm cannot choose the event, so it reckons with the average.'),
  fact('At a square, the value of the best branch is carried back.', 'At a square, the average of the branches is carried back.', 'The firm will take the best branch, so the others no longer matter.'),
  fact('The cost of a branch is taken off when the value is carried back along it.', 'The cost of a branch is taken off only at the best of its ends.', 'It is paid whatever happens later.'),
  fact('On a tree of costs, the square takes the branch with the lowest expected cost.', 'On a tree of costs, the square takes the branch with the highest expected figure.', 'A high figure is good only when it stands for profit.'),
  fact('A branch that is crossed out at a later square has no effect on the first decision.', 'A branch that is crossed out at a later square still counts in the average.', 'The firm knows now that it would never take that branch.'),
  fact('The value at the first square need not be equal to any single payoff.', 'The value at the first square is always one of the payoffs at the ends.', 'It is mostly an average, such as ₹ 3.4 lakh from ends of ₹ 10 lakh and −₹ 1 lakh.'),
  fact('With independent events, the order of two circles in a row does not change the expected value.', 'With independent events, the circle with the larger payoffs must be drawn first.', 'The same paths appear with the same products, only in another order.'),
];
const back = factTemplate({ id: 'C52.true-working-back', conceptId: 'c2', difficulty: 'easy', about: 'finding the values on a decision tree', facts: BACK, hints: ['Average at circles, choose at squares.'] });
const tf = tfTemplate({ id: 'C52.tf-drawing-and-working-back', conceptId: 'c2', difficulty: 'medium', facts: [...BACK.slice(2), ...PARTS.slice(4, 8)], hints: ['Think of a tree with one square, one circle and then another square.'] });

// ---------------------------------------------------------------- c5

const SURVEY: Fact[] = [
  fact('A survey that would not change any decision is worth nothing.', 'A survey is worth its fee even when it would not change any decision.', 'Its value comes only from doing something else than one would have done.'),
  fact('No survey can be worth more than a forecast that is always right.', 'A thorough survey can be worth more than a forecast that is always right.', 'The perfect forecast avoids every mistake. Nothing can do better.'),
  fact('The most to pay for a survey is the rise in expected value that it brings when it is free.', 'The most to pay for a survey is the whole expected value of the plan that contains it.', 'A part of that value could be had without the survey.'),
  fact('The fee for a survey is paid whether the answer is good or bad.', 'The fee for a survey is lost only when the answer is bad.', 'It stands on the branch “Survey” and lowers every end behind it.'),
  fact('After a favourable survey the launch may still fail.', 'After a favourable survey the launch is certain to succeed.', 'Buyers in a test do not always act like the whole market.'),
  fact('A survey is worth most when the choice without it is a close one.', 'A survey is worth most when one choice is far better than the others.', 'If one branch is far ahead, hardly any answer would change the decision.'),
  fact('Waiting for the result of a test may let a rival come first.', 'Waiting for the result of a test costs nothing beyond its fee.', 'Lost time is a cost too, although trees often leave it out.'),
  fact('The chance of success after a good survey is higher than the chance before it.', 'The chance of success after a good survey is the same as the chance before it.', 'If it were the same, the survey would have told us nothing.'),
];
const survey = factTemplate({ id: 'C52.true-value-of-a-survey', conceptId: 'c5', difficulty: 'medium', about: 'paying for a test or a survey before a decision', facts: SURVEY, hints: ['Ask what the firm would do without the survey, and whether an answer could change that.'] });

// ---------------------------------------------------------------- c7

const LIMITS: Fact[] = [
  fact('The branch with the highest expected value may also be the riskiest.', 'The branch with the highest expected value is always the safest.', 'The average does not show how far apart the ends are.'),
  fact('The probabilities on a tree are often no more than careful guesses.', 'The probabilities on a tree are facts, because they add up to 1.', 'Adding up to 1 is a rule of drawing. It does not make an estimate right.'),
  fact('A tree with many events and later decisions soon becomes too large to draw.', 'A tree stays small however many events and later decisions it has.', 'With three events of four levels each, one branch alone has 64 ends.'),
  fact('Payoffs of different years should be brought to today’s value before they are added.', 'Payoffs of different years can be added as they are, since the tree shows the order of time.', 'Money received later is worth less. The drawing alone does not allow for this.'),
  fact('For a decision made only once, the expected value will usually not be the actual result.', 'For a decision made only once, the expected value is the result to put in the budget as certain.', 'It is the average of many such cases. One case ends at one of the ends.'),
  fact('Drawing the tree is useful even before any figure is known.', 'Drawing the tree is useless until all the figures are known.', 'It makes the choices, the events and their order plain to everybody.'),
  fact('Effects that are hard to express in money, such as a good name, are easily left out of a tree.', 'Effects that are hard to express in money, such as a good name, are part of every payoff.', 'The ends show rupees. The manager must keep the rest in mind.'),
  fact('A small firm may rightly refuse a branch that could ruin it, even at a high expected value.', 'A small firm must always take the branch with the highest expected value.', 'Expected value suits those who can stand the losses on the way to the average.'),
  fact('Changing a doubtful probability and working the tree again shows whether the choice is safe.', 'Changing a probability afterwards is an error, as the tree has been worked out already.', 'If the same branch stays best over a wide range, the guess need not be exact.'),
];
const limits = statementsTemplate({ id: 'C52.three-statements-on-limits', conceptId: 'c7', difficulty: 'medium', about: 'the uses and limits of decision trees', facts: LIMITS, hints: ['What does an average hide, and where do the figures come from?'] });

const CASES: Scene[] = [
  {
    stem: 'On a tree, a test is followed by a square with two branches: “Launch”, worth ₹ 8 lakh, and “Stop”, worth ₹ 1 lakh. A trainee writes ₹ 4.5 lakh at this square. What should stand there?',
    correct: '₹ 8 lakh, as the firm will take the better branch',
    wrong: [
      err('₹ 4.5 lakh, as both branches are possible', 'Averaged at a square.', 'Averages belong to circles. At a square the firm decides, and it will not decide for ₹ 1 lakh.', true),
      err('₹ 9 lakh, as the values of all branches are added', 'Added the branches.', 'The firm can take only one of them.'),
      err('₹ 1 lakh, as a careful firm plans for the worst', 'Mixed the maximin rule with a tree.', 'By expected value the better branch is taken at a square.'),
    ],
    why: 'The branch “Stop” is crossed out, and ₹ 8 lakh is carried back to the left.',
  },
  {
    stem: 'A builder may insure a site, and then the rain may be heavy or light. A clerk draws the circle “Rain” on the left and the square “Insure or not” to its right. The insurance must be taken before the season. What is wrong?',
    correct: 'The square must come first, as the choice is made first',
    wrong: [
      err('Nothing, since the same four ends appear in both trees', 'Looked at the ends only.', 'As drawn, the builder would insure only when heavy rain has come. That is not possible.', true),
      err('Rain should be a square too, as it changes the result', 'Took every cause of a result as a decision.', 'The builder cannot choose the rain, so it stays a circle.'),
      err('Insurance should be a circle, as it depends on the rain', 'Took a choice as chance.', 'Whether to insure is up to the builder.'),
    ],
    why: 'The tree follows time. Drawn the other way round, it would give the builder knowledge that is not there yet, and the value would come out too high.',
  },
  {
    stem: 'Branch P leads to a profit of ₹ 50 lakh with a probability of 0.2, or a loss of ₹ 5 lakh. Branch Q brings ₹ 5 lakh for certain. The owner has savings of ₹ 3 lakh and cannot borrow. What is the best advice?',
    correct: 'Q: one likely loss on P is more than the owner can bear',
    wrong: [
      err('P: its expected value of ₹ 6 lakh is higher than ₹ 5 lakh', 'Went by the average alone.', 'P loses ₹ 5 lakh in 8 cases out of 10, and the owner has only ₹ 3 lakh.', true),
      err('P: a profit of ₹ 50 lakh is ten times as much as Q can bring', 'Looked at the best end only.', 'It comes with a probability of only 0.2.'),
      err('Q: the expected value of P is lower than ₹ 5 lakh', 'Miscalculated the expected value.', '0.2 × 50 − 0.8 × 5 = ₹ 6 lakh. The reason for Q is the risk, not the average.'),
    ],
    why: 'Expected value: 0.2 × 50 − 0.8 × 5 = ₹ 6 lakh. It is the higher one, but the average helps only those who survive the bad cases.',
  },
  {
    stem: 'After a trial, the tree shows: favourable 0.6, and then success 0.7; unfavourable 0.4, and then success 0.2. A manager says: “0.7 and 0.2 add up to only 0.9, so a probability is missing.” Is that so?',
    correct: 'No: they belong to two circles, and each circle adds up to 1',
    wrong: [
      err('Yes: a third result of the trial with 0.1 has been left out', 'Added across two circles.', 'After a favourable trial, success and failure are 0.7 and 0.3. After the other, 0.2 and 0.8.', true),
      err('Yes: all probabilities of success in a tree must add up to 1', 'Made up a rule for one kind of event.', 'What adds up to 1 are the branches that leave the same circle.'),
      err('No: later probabilities on a tree need not follow any rule', 'Dropped the rule altogether.', 'At every circle, the early and the late ones, the branches add up to 1.'),
    ],
    why: 'Over all paths, success has a probability of 0.6 × 0.7 + 0.4 × 0.2 = 0.50.',
  },
  {
    stem: 'A firm has spent ₹ 4 lakh on a test. Its result is in. A launch now has an expected profit of ₹ 3 lakh before counting the test, and stopping brings nothing. The accountant says: “We would end with a loss of ₹ 1 lakh, so stop.” What is right?',
    correct: 'Launch: the test is paid for on both branches',
    wrong: [
      err('Stop: the launch does not earn back the test', 'Let money already spent decide.', 'Stopping leaves a loss of ₹ 4 lakh, launching one of ₹ 1 lakh.', true),
      err('Stop: a launch needs a profit of more than ₹ 8 lakh', 'Counted the test twice.', 'It was paid once, and it is the same on both branches.'),
      err('Launch: the test can now be treated as an income', 'Took the cost off in the wrong direction.', 'The money is gone. It simply does not depend on the choice.'),
    ],
    why: 'At the second square only what lies to the right of it counts. Before the test, its cost did matter. Now it is a sunk cost.',
  },
  {
    stem: 'A tree gives branch A ₹ 9.0 lakh and branch B ₹ 8.8 lakh. The probability of high demand was put at 0.60. At 0.58 or less, B would be better. Nobody is sure of the estimate. What should the report say?',
    correct: 'A and B are nearly equal: check the estimate or the risk',
    wrong: [
      err('A is better, as it has the higher expected value', 'Trusted a difference smaller than the error in the estimate.', 'A change of only 0.02 in one guess turns the choice round.', true),
      err('B is better, as its estimate is safer than that of A', 'Gave a reason that the tree does not show.', 'Both branches use the same probability of demand.'),
      err('The tree is of no use, as one estimate is uncertain', 'Threw the tool away.', 'The tree has shown just how much depends on this estimate.'),
    ],
    why: 'A point at which the choice turns so close to the estimate is a warning. Other grounds, such as risk or cash, may then decide.',
  },
  {
    stem: 'A survey costs ₹ 1 lakh. If it is favourable, the firm will launch. If it is unfavourable, a launch still has an expected profit of ₹ 2 lakh, against nothing for stopping. What does the tree say about the survey?',
    correct: 'Leave it out: the firm launches whatever it says',
    wrong: [
      err('Buy it: ₹ 2 lakh is more than the fee of ₹ 1 lakh', 'Compared the fee with a profit that does not depend on the survey.', 'The ₹ 2 lakh can be expected without the survey too.', true),
      err('Buy it: more information always leads to better choices', 'Took information as good in itself.', 'Here no answer would change what the firm does.'),
      err('Leave it out: a favourable answer is not certain', 'Gave the wrong reason.', 'No survey is certain. This one is useless because both answers lead to the same act.'),
    ],
    why: 'Launching is best after either answer, so the survey adds nothing and takes ₹ 1 lakh.',
  },
  {
    stem: 'A tree compares two machines. Machine M pays back mostly in year 1, machine N mostly in year 5. The ends show plain sums of the cash of all years, and N is ahead by a little. What should be done before N is chosen?',
    correct: 'Bring the cash of each year to today’s value and compare again',
    wrong: [
      err('Nothing, as the tree is drawn in the order of time already', 'Took the order of the drawing for an allowance for time.', 'The drawing shows when things happen. The sums still treat all rupees alike.', true),
      err('Give year 5 a lower probability, since it is further away', 'Used probability to stand for time.', 'Whether cash comes and when it comes are two separate matters.'),
      err('Leave out year 5, because nobody can foresee it exactly', 'Dropped a part of the payoff.', 'It is uncertain, but it is not nil. Leaving it out would be unfair to N.'),
    ],
    why: 'Money of year 5 is worth clearly less today than money of year 1, so a small lead of N may vanish.',
  },
];
const cases = sceneTemplate({ id: 'C52.what-is-wrong-with-this-reading', conceptId: 'c7', difficulty: 'complex', scenes: CASES, hints: ['Is the point in question a square or a circle?', 'What is already settled at that point, and what is still open?'] });

export const wordTemplates: Template[] = [parts, symbols, words, back, tf, survey, limits, cases].map((t) => twoMarks(t as Template));
