/** K20 word templates: trees with later decisions, news, rights, and cases for a judgement. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './K16.shared';

const NEWS: Fact[] = [
  fact('News is worth something only if it can change the choice.', 'News is worth something even if the choice stays the same in every case.', 'A choice that stays as it is earns the same with and without the news.'),
  fact('A report that may be wrong is never worth more than news that is always right.', 'A report that may be wrong can be worth more than news that is always right.', 'Wrong reports can only lead to worse choices.'),
  fact('The worth of sure news is a ceiling for the price of any report on the same question.', 'The worth of sure news is the price that a fair report on the same question costs.', 'No report can add more than the full truth.'),
  fact('News is worth most when the firm is close to being undecided.', 'News is worth most when one choice is best in nearly every case.', 'A firm that leans clearly to one side will seldom change its mind.'),
  fact('Sure news shows which case is true. It does not make the good case likelier.', 'Sure news makes the good case likelier than before.', 'The world stays as it is. Only the choice gets better.'),
  fact('To find the worth of a report, one compares with the best choice without it.', 'To find the worth of a report, one compares with a profit of nil in every case.', 'What the firm can earn without the report is no merit of the report.'),
  fact('A report on a doubt that is small in rupees is seldom worth much.', 'A report on a doubt that is small in rupees is as valuable as any other.', 'A wrong choice would cost little there.'),
  fact('A late report can be worth less than an earlier one that errs more often.', 'A late report is always worth more than an earlier one if it errs less often.', 'Waiting can cost sales, and these belong in the sum.'),
  fact('If a report is favourable in all cases, good or bad, it is worth nothing.', 'If a report is favourable in all cases, good or bad, it is the best report.', 'It would say the same whatever is true.'),
  fact('A report that is nearly always wrong can be as useful as one that is nearly always right.', 'A report that is nearly always wrong must be useless.', 'One can do the opposite of what it says.'),
  fact('The efficiency of a report compares its worth with that of sure news.', 'The efficiency of a report compares its worth with its fee.', 'It is a share of the ceiling. The fee is looked at separately.'),
  fact('Two reports that rest on the same data are worth less than the sum of both.', 'Two reports that rest on the same data are worth as much as the sum of both.', 'The second one repeats much of the first.'),
];

const RIGHTS: Fact[] = [
  fact('The right to stop a project has a worth of nil or more, never less.', 'The right to stop a project can have a worth below nil.', 'A right need not be used.'),
  fact('A right to grow later is worth more when the future is more uncertain.', 'A right to grow later is worth less when the future is more uncertain.', 'It takes part in very good cases and leaves the bad ones alone.'),
  fact('Waiting can be better than starting now, even if starting now has a positive value.', 'If starting now has a positive value, waiting can never be better.', 'What is learned during the wait can save a large loss.'),
  fact('A later square is settled before the circle that lies to its left.', 'A later square is settled after the circle that lies to its left.', 'The circle needs the value of the square for its average.'),
  fact('Money already spent does not belong on a tree that is drawn afresh.', 'Money already spent has to be taken off each branch of a tree that is drawn afresh.', 'It is the same for all branches and cannot be changed.'),
  fact('Two tests that must both be passed can be cheaper in one order than in the other.', 'Two tests that must both be passed cost the same on average in any order.', 'The second one is saved whenever the first is failed.'),
  fact('A plan from a tree says what to do in each case, not only what to do first.', 'A plan from a tree says only what to do first.', 'The later squares are part of the plan.'),
  fact('Amounts of different years are brought to the same date before branches are compared.', 'Amounts of different years are added on a tree as they are.', 'Money that comes later is worth less today.'),
  fact('The list of all ends of a plan with their chances shows its risk.', 'The expected value of a plan shows its risk.', 'An average hides how far the ends lie apart.'),
  fact('A small start can be best although a large one has the highest profit in the good case.', 'The branch with the highest profit in the good case is always best.', 'The small start loses less in the bad case and can grow later.'),
  fact('When a branch is crossed out, its later parts play no more role.', 'When a branch is crossed out, its later parts still enter the average.', 'The firm will never get there.'),
  fact('If a firm can sell the site for a fixed sum, the worst end of its plan gets milder.', 'If a firm can sell the site for a fixed sum, the best end of its plan gets better.', 'The sale is used in poor cases only.'),
];

const CARE: Fact[] = [
  fact('Before the board votes, the tree should be tested with other probabilities.', 'Once the board has a tree, its probabilities need no further test.', 'They are often judgements, and the choice may hang on them.'),
  fact('If the first step stays the same for all likely chances, the exact chance does not matter.', 'If the first step stays the same for all likely chances, the tree is wrong.', 'Then further work on the estimate would change nothing.'),
  fact('A firm that could be ruined should look at the worst end and not only at the average.', 'A firm that could be ruined should look at the average only.', 'After ruin there is no later case that could make up for it.'),
  fact('A tree with very many branches can hide the few that matter.', 'A tree gets better with each further branch.', 'Small doubts that change no choice can be left out.'),
  fact('A tree shows only the choices that somebody has thought of.', 'A tree shows all choices that a firm has.', 'A good third way may be missing.'),
  fact('What rivals will do may depend on what the firm does.', 'What rivals will do can always be drawn as a chance that does not depend on the firm.', 'A circle does not fit well for somebody who reacts.'),
  fact('A plan should be looked at again when its first results are in.', 'A plan from a tree should be carried out to the end without another look.', 'New facts change the probabilities.'),
  fact('Two managers may get different trees from the same facts.', 'Two managers must get the same tree from the same facts.', 'They may judge chances and later choices differently.'),
  fact('The most to pay for a right is its worth, not its fair price in the market.', 'The most to pay for a right is the price that the other side asks.', 'Above its worth, the firm is better off without it.'),
  fact('A discount rate that is too high makes later stages look poorer than they are.', 'A discount rate that is too high makes later stages look better than they are.', 'It shrinks what comes late.'),
  fact('Good chances at each single step can still give a poor chance for the whole path.', 'Good chances at each single step always give a good chance for the whole path.', 'They are multiplied along the path.'),
  fact('An average of nil can hide a large profit and a large loss.', 'An average of nil means that nothing much can happen.', 'Both sides only balance each other.'),
];

type K = 'grow' | 'stop' | 'wait' | 'learn';
const KINDS: Record<K, Category> = {
  grow: { label: 'A right to grow', means: 'The firm starts small and can become larger if things go well.' },
  stop: { label: 'A right to give up', means: 'The firm can end the plan and save or recover something if things go badly.' },
  wait: { label: 'A right to wait', means: 'The firm can put off the whole start and keep the chance.' },
  learn: { label: 'Paying for news', means: 'The firm spends money to know more before it decides.' },
};
const DEEDS: Item<K>[] = [
  item('A hotel buys the empty plot next door at a fixed price “if we want it within three years”.', 'grow', 'wait', 'It has opened already and can become larger.'),
  item('A mill builds its foundation strong enough for a second floor.', 'grow', 'learn', 'It pays a little more now so that it can add a floor later.'),
  item('A software firm rents one office and has a promise for the floor above.', 'grow', 'stop', 'More rooms are there if business goes well.'),
  item('A bus line begins with one route and holds permits for four more.', 'grow', 'wait', 'The line runs already. The permits let it grow.'),
  item('A lease can be ended after one year for a small fee.', 'stop', 'wait', 'If the shop does badly, the firm gets out.'),
  item('A supplier agrees to take the machine back at half its price.', 'stop', 'grow', 'If the product fails, part of the money comes back.'),
  item('A film firm pays the director by stages and may end the work after each.', 'stop', 'learn', 'Later stages are saved if the first ones disappoint.'),
  item('A ship can be sold at any time in a large market.', 'stop', 'grow', 'The sale limits the loss if freight rates fall.'),
  item('A mine licence is valid for ten years. The firm may begin to dig in any of them.', 'wait', 'grow', 'It can look at the price of ore first and start later.'),
  item('A farmer holds an offer for a cold store that stays open until after the harvest.', 'wait', 'stop', 'Nothing has begun. The start can be put off.'),
  item('A firm owns a patent and has not yet built the plant for it.', 'wait', 'grow', 'It can start when the market is ready.'),
  item('A dairy asks 300 homes to taste a new curd before it buys the machine.', 'learn', 'wait', 'The taste test costs money and shows how buyers react.'),
  item('A builder has the ground drilled in five places before making an offer.', 'learn', 'stop', 'The holes show what the ground is like.'),
  item('A bank orders a study of a town before it opens a branch.', 'learn', 'wait', 'The study is paid for so that the choice gets better.'),
];

const match = matchTemplate({
  id: 'K20.match-terms-of-a-plan',
  conceptId: 'c6',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Rolling back', 'Working a tree from its ends to its first square'],
    ['Strategy', 'A choice for the first square and for every later one'],
    ['Risk profile', 'All ends of a plan with their chances'],
    ['Worth of sure news', 'What a firm would pay at most to know the truth beforehand'],
    ['Worth of a report', 'What news that may be wrong adds to the best plan'],
    ['Efficiency of a report', 'Its worth as a share of the worth of sure news'],
    ['Right to grow', 'Chance to add capacity later if demand is high'],
    ['Right to give up', 'Chance to end a plan and save part of the money'],
    ['Pilot', 'A small first run that shows how the large one may go'],
    ['Turning point', 'Chance or amount at which two branches are equally good'],
  ],
  hints: ['Begin with the pair you are sure of.'],
});

const FAULTS: Scene[] = [
  {
    stem: 'A tree shows: build a small plant, then a circle “demand”, then a square “add a hall or not”. The planner puts the average of “add” and “not” at this square, “since we do not know yet what we will do”. What is wrong?',
    correct: 'By then demand is known, so the better branch belongs there',
    wrong: [
      err('Nothing: what is not known has to be averaged', 'Averaged a choice.', 'The firm chooses. Only chance is averaged.', true),
      err('The dearer branch belongs there, to be on the safe side', 'Took caution for a rule.', 'The firm will not choose the worse way on purpose.'),
      err('The square has to be left out until the plant is built', 'Threw away the later choice.', 'Then the right to grow would be missing from the worth of the small plant.'),
    ],
    why: 'For each result of the circle, the firm picks the better way. This is what makes the later choice worth something.',
  },
  {
    stem: 'A wind park can sell its site after a poor first year for ₹ 90 lakh. The analyst writes: “We will not sell. We hope for the best.” The tree therefore shows no sale. The later poor years are worth ₹ 40 lakh. What follows?',
    correct: 'The park is shown at too low a worth, since the sale is a real way out',
    wrong: [
      err('The park is shown at too high a worth, since a sale is a defeat', 'Took a sale for a cost.', 'It brings ₹ 50 lakh more than going on.', true),
      err('Nothing follows, since a tree shows what a firm hopes for', 'Mixed up hope and choice.', 'A tree shows all ways that are open.'),
      err('Nothing follows, since a sale after a year is too far away', 'Left out the later square.', 'It enters today’s worth with its chance and its factor.'),
    ],
    why: 'After a poor year ₹ 90 lakh beats ₹ 40 lakh. Leaving this out can kill a plan that is worth its money.',
  },
  {
    stem: 'A maker of tiles pays ₹ 2 lakh for a survey. It says that demand will be high in 60% of the cases, just what the firm had assumed. “Money for nothing,” says the owner. Is this a fair judgement?',
    correct: 'No, the survey must be judged by what it could have said beforehand',
    wrong: [
      err('Yes, a survey that confirms a view is always wasted', 'Judged with later knowledge.', 'Before it came, it could have shown something else.', true),
      err('Yes, a survey is worth its fee only if it is favourable', 'Took good news for useful news.', 'A warning can be worth more than praise.'),
      err('No, since a survey always makes the good case likelier', 'Took news for a cause.', 'It tells about the market and does not change it.'),
    ],
    why: 'The worth of news is an average over all its possible results, taken before it is bought.',
  },
  {
    stem: 'Sure news about demand would be worth ₹ 3 lakh to a caterer. A research firm offers a report for ₹ 3.5 lakh and adds: “We are right in 98 of 100 cases.” What should the caterer do?',
    correct: 'Refuse, since even news without any error would be worth less than the fee',
    wrong: [
      err('Accept, since 98% is as good as certain', 'Looked at the quality only.', 'Even certain news is worth only ₹ 3 lakh.', true),
      err('Ask how the 98% was worked out before deciding', 'Went on without need.', 'The answer could not change anything. The ceiling is below the fee.'),
      err('Accept, since the ceiling holds only for reports with errors', 'Turned the ceiling round.', 'It is the worth of news without errors.'),
    ],
    why: 'One comparison with the ceiling saves the whole work with revised chances.',
  },
  {
    stem: 'A gym chain compares two trees. In the first, all money comes in year 1. In the second, a larger sum comes in year 4. The planner compares the two expected values and takes the larger one. What was forgotten?',
    correct: 'The amounts belong to different years and must be brought to one date',
    wrong: [
      err('The amounts belong to different trees and can never be compared', 'Went too far.', 'In money of today they can.', true),
      err('The chances of both trees have to add up to 1 together', 'Made up a rule.', 'They add up to 1 at each circle.'),
      err('The first tree has to be taken, since early money is always best', 'Took one point for the whole answer.', 'A much larger sum in year 4 may still be worth more today.'),
    ],
    why: 'A tree weighs chance, not time. Discount factors do the second job.',
  },
  {
    stem: 'After a year, a pilot shop has lost ₹ 6 lakh of the ₹ 10 lakh put in. Going on is worth ₹ 1 lakh on average, closing brings ₹ 3 lakh. “We go on, otherwise the ₹ 6 lakh are lost,” says the owner. What do you say?',
    correct: 'They are lost either way; closing is better by ₹ 2 lakh',
    wrong: [
      err('Going on is right, since it can still win back the ₹ 6 lakh', 'Counted past money.', 'It is gone in both cases and must not steer the choice.', true),
      err('Going on is right, since ₹ 1 lakh is more than a loss of ₹ 6 lakh', 'Compared a future sum with a past one.', 'The other branch is ₹ 3 lakh, not a loss of ₹ 6 lakh.'),
      err('They are lost either way, so both branches are equal', 'Stopped halfway.', 'The branches differ in what is still to come: ₹ 1 lakh or ₹ 3 lakh.'),
    ],
    why: 'A fresh tree starts today. Only later money belongs on it.',
  },
  {
    stem: 'A new glue must pass a test on smell (₹ 4 lakh, passed by 9 of 10) and one on strength (₹ 5 lakh, passed by 3 of 10). The laboratory always does the cheaper one first. What do you say?',
    correct: 'The test on strength should come first, since it often saves the other one',
    wrong: [
      err('The order is right, since the cheaper test should always come first', 'Used a rule of thumb.', 'Smell first costs 4 + 0.9 × 5 = ₹ 8.5 lakh, strength first 5 + 0.3 × 4 = ₹ 6.2 lakh.', true),
      err('The order is of no importance, since both tests must be passed', 'Left out the saved test.', 'After a failure the second test is not done.'),
      err('Both tests should be done at once, since this gives the most news', 'Asked for news without use.', 'After one failure the other result changes nothing. This costs ₹ 9 lakh.'),
    ],
    why: 'What counts is the cost and how often a test ends the matter.',
  },
  {
    stem: 'For a bridge toll, a tree has a circle: “Rival opens a ferry: 50%.” The rival has said that it will open a ferry only if the toll is above ₹ 60. The tree compares a toll of ₹ 50 with one of ₹ 80. What is wrong?',
    correct: 'The chance of a ferry differs between the two branches',
    wrong: [
      err('The chance of a ferry must be 50%, since there are two cases', 'Took two cases for equally likely ones.', 'The rival has said what it will do.', true),
      err('The ferry must be left out, since rivals are no part of a tree', 'Left out a real influence.', 'A ferry takes passengers, so it matters.'),
      err('The ferry must be a square, since somebody decides about it', 'Gave the rival’s choice to the firm.', 'Squares are for the firm’s own choices.'),
    ],
    why: 'With ₹ 50 a ferry is unlikely, with ₹ 80 nearly sure. What others do can depend on the branch.',
  },
  {
    stem: 'A trader works out that a survey would be worth ₹ 1.2 lakh and buys it for ₹ 1 lakh. A friend says: “You could have bought a second survey of the same kind, worth another ₹ 1.2 lakh.” What do you say?',
    correct: 'The second one adds less, since the first has already told much of it',
    wrong: [
      err('The second one adds the same, since each report has its own worth', 'Added up the worth of news.', 'What is already known cannot be sold twice.', true),
      err('The second one adds nothing, since one survey tells the whole truth', 'Went too far.', 'The first may be wrong, so a second can still help a little.'),
      err('The second one adds more, since two reports always agree', 'Made up a fact.', 'They may differ. This is when the second one matters.'),
    ],
    why: 'The worth of all news together cannot pass the worth of sure news. So each further report adds less and less.',
  },
  {
    stem: 'A baker can open a large shop now, or a small one with the right to grow. The report gives the small shop as “₹ 4 lakh, if it stays small” and the large one as ₹ 6 lakh, and advises the large one. What is missing?',
    correct: 'What the right to grow adds to the small shop',
    wrong: [
      err('What the baker earned with the shops of the past', 'Named a past figure.', 'It is the same for both branches.', true),
      err('What the large shop would earn if demand were certain to be high', 'Asked for the best case only.', 'Its average already holds this case.'),
      err('What the large shop has over the small one in floor space', 'Named a size and not a worth.', 'Space counts only through the money it brings.'),
    ],
    why: 'After good first months the small shop would grow. Its worth lies above ₹ 4 lakh, perhaps above ₹ 6 lakh.',
  },
  {
    stem: 'A tree has 64 ends. The first step stays the same if the chance of rain, the price of diesel or the wage changes a little. Only the chance of a permit matters: below 70% another first step is better. Where should the team spend its time?',
    correct: 'On the chance of the permit',
    wrong: [
      err('On all four in equal parts, to be fair to each', 'Spread the work without looking.', 'Three of them do not change the choice.', true),
      err('On further branches, since 64 ends are not enough', 'Took size for quality.', 'More ends would not make the permit clearer.'),
      err('On the wage, since it is the largest cost', 'Went by size of the cost.', 'A change in the wage leaves the first step as it is.'),
    ],
    why: 'Work on an estimate pays only where it can change the choice. It is the same thought as with bought news.',
  },
  {
    stem: 'A firm may open a plant now, with an expected gain of ₹ 20 lakh. In a year a new law will be settled that could make the plant worthless. The board says: “The gain is positive, so we start.” Which question was not asked?',
    correct: 'Whether waiting for the law would be worth even more',
    wrong: [
      err('Whether the gain would also be positive without the law', 'Asked about a world that is not there.', 'The law is coming, one way or the other.', true),
      err('Whether the gain is a round figure or a rounded one', 'Named a point of form.', 'This does not touch the choice.'),
      err('Whether another firm once started under such a law', 'Asked for company.', 'What counts is what the firm would learn by waiting.'),
    ],
    why: 'Starting now also ends the right to wait. The gain must beat the plan that waits, not only nil.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'A pump maker can build for ₹ 50 lakh now: worth ₹ 90 lakh after a tender is won (0.5), ₹ 20 lakh if it is lost. The tender will be settled in two months, and the building could wait at no cost. What do you advise?',
    correct: 'Wait: this is worth ₹ 20 lakh on average, building now only ₹ 5 lakh',
    wrong: [
      err('Build now: with ₹ 5 lakh the plan has a positive average', 'Compared with nil only.', 'The plan that waits is also open, and it is better.', true),
      err('Wait: this is worth ₹ 45 lakh on average, building now only ₹ 5 lakh', 'Forgot the cost after waiting.', 'If the tender is won, ₹ 50 lakh still has to be paid: 0.5 × 40.'),
      err('Drop it: in one of two cases ₹ 30 lakh would be lost', 'Looked at the bad case only.', 'A firm that waits does not build in this case.'),
    ],
    why: 'Now: 0.5 × 90 + 0.5 × 20 − 50 = ₹ 5 lakh. After two months: 0.5 × (90 − 50) + 0.5 × 0 = ₹ 20 lakh.',
  },
  {
    stem: 'A seed firm sells its new wheat at once (average ₹ 30 lakh) or after a field trial for ₹ 4 lakh. After a good trial (0.7) it would sell and earn ₹ 42 lakh, after a poor one it would still earn ₹ 2 lakh by selling. What do you advise about the trial?',
    correct: 'No trial: the firm would sell in both cases, so it changes nothing',
    wrong: [
      err('Trial: ₹ 42 lakh after a good one is far more than ₹ 30 lakh', 'Took a good result for certain.', '0.7 × 42 + 0.3 × 2 = ₹ 30 lakh, just as without the trial.', true),
      err('Trial: for ₹ 4 lakh the firm would know much more', 'Took knowing for earning.', 'Knowledge that leads to the same act earns nothing.'),
      err('No trial: ₹ 4 lakh is more than the ₹ 2 lakh after a poor one', 'Compared two sums that do not belong together.', 'The result is right. The reason is that the choice stays the same.'),
    ],
    why: 'Only if a poor trial would stop the sale, or change it, could the trial be worth its price.',
  },
  {
    stem: 'Two researchers offer a report to a toy maker. Sure news would be worth ₹ 5 lakh. Report M is worth ₹ 2 lakh and costs ₹ 0.5 lakh, report N is worth ₹ 4 lakh and costs ₹ 3 lakh. Only one can be bought. What do you advise?',
    correct: 'Report M: it leaves ₹ 1.5 lakh after its fee, N only ₹ 1 lakh',
    wrong: [
      err('Report N: it reaches 80% of sure news, M only 40%', 'Went by efficiency.', 'The fee is not in this figure.', true),
      err('Report N: it leaves ₹ 4 lakh, M only ₹ 2 lakh', 'Left out the fees.', 'They have to be paid.'),
      err('Neither: both cost money and may be wrong', 'Refused news that pays.', 'Both leave a gain after the fee, and wrong reports are already counted.'),
    ],
    why: 'Efficiency tells how good a report is. What counts for the purchase is the worth after the fee.',
  },
  {
    stem: 'A family inn can choose plan P: average ₹ 14 lakh, worst end a loss of ₹ 25 lakh with a chance of 10%; or plan Q: average ₹ 11 lakh, worst end a loss of ₹ 4 lakh. The family owns ₹ 15 lakh. What do you advise?',
    correct: 'Plan Q: the family could not survive the worst end of plan P',
    wrong: [
      err('Plan P: a chance of 10% is too small to matter', 'Left out what the end would mean.', 'One case in ten would cost the family its inn.', true),
      err('Plan P: the average already holds the loss, so it is counted', 'Trusted the average alone.', 'It counts the rupees, not the end of the firm.'),
      err('Plan Q: its average is the higher one after the loss is taken off', 'Counted the loss twice.', 'The averages of ₹ 14 lakh and ₹ 11 lakh are after all losses.'),
    ],
    why: 'P would be right for a large firm that has many such plans. For the family, ₹ 3 lakh of average is a fair price for safety.',
  },
  {
    stem: 'A cinema can rent a hall for ten years at ₹ 9 lakh a year, or at ₹ 10 lakh with the right to leave after each year. The chance that films move to phones and the hall stays empty is put at 30% within three years. What do you advise?',
    correct: 'The dearer lease: ₹ 1 lakh a year buys a way out of up to nine empty years',
    wrong: [
      err('The cheaper lease: it saves ₹ 10 lakh over ten years', 'Counted the case in which all goes well.', 'With an empty hall ₹ 9 lakh would be lost each year.', true),
      err('The cheaper lease: with 70% the hall will be used', 'Took a likely case for a sure one.', 'In three of ten cases the way out is needed.'),
      err('The dearer lease: a dearer contract is a better one', 'Gave a reason that proves nothing.', 'It is the right to leave that has a worth here.'),
    ],
    why: 'An empty hall after three years costs 7 × ₹ 9 lakh = ₹ 63 lakh. 30% of this is about ₹ 19 lakh, more than ₹ 10 lakh for the right.',
  },
  {
    stem: 'A tree gives “Start small” ₹ 12.1 lakh and “Start large” ₹ 11.9 lakh. The chance of high demand was put at 55%; from 56% on, the large start is better. The large start can also not be undone. What do you advise?',
    correct: 'Start small: the sums are level, and this way can still be changed',
    wrong: [
      err('Start small: the tree has proved that it is better', 'Trusted ₹ 0.2 lakh.', 'One point of chance turns the result.', true),
      err('Start large: the true chance is surely above 56%', 'Claimed what nobody knows.', 'It may as well be 50%.'),
      err('Start large: a large start always gives room for more profit', 'Used a rule of thumb.', 'It also gives room for more loss, and there is no way back.'),
    ],
    why: 'When averages are as near as this, other points decide. A way that keeps doors open is one of them.',
  },
  {
    stem: 'A firm has spent ₹ 40 lakh on an app. Finishing it costs ₹ 15 lakh more, and it can then be sold for ₹ 30 lakh (0.4) or ₹ 5 lakh (0.6). Unfinished, it brings ₹ 2 lakh. What do you advise?',
    correct: 'Sell it unfinished: finishing is worth nil on average',
    wrong: [
      err('Finish it: ₹ 40 lakh must not be thrown away', 'Counted past money.', 'It is gone whatever the firm does.', true),
      err('Finish it: ₹ 15 lakh on average is more than ₹ 2 lakh', 'Left out the cost of finishing.', '0.4 × 30 + 0.6 × 5 = 15, less 15 to finish: nil.'),
      err('Sell it unfinished: finishing would lose ₹ 40 lakh', 'Gave a wrong reason.', 'The ₹ 40 lakh is lost in both cases. Finishing brings nil from here on.'),
    ],
    why: 'From today on: nil against ₹ 2 lakh. The first ₹ 40 lakh does not belong on the tree.',
  },
  {
    stem: 'A rice trader has a report for ₹ 1 lakh on offer. Without it, the trader would buy the harvest (average ₹ 8 lakh). Only a warning, with a chance of 20%, would stop the purchase and save ₹ 7 lakh on average in this case. What do you advise?',
    correct: 'Buy the report: it saves 20% of ₹ 7 lakh = ₹ 1.4 lakh on average',
    wrong: [
      err('Do not buy it: in 80% of the cases it changes nothing', 'Looked at how often, not at how much.', 'The rare warning saves a large sum.', true),
      err('Buy the report: it saves ₹ 7 lakh for a fee of ₹ 1 lakh', 'Took the warning for certain.', 'It comes in one of five cases. The advice is right by luck.'),
      err('Do not buy it: ₹ 8 lakh on average needs no protection', 'Took a good average for a safe one.', 'The average gets better by ₹ 0.4 lakh after the fee.'),
    ],
    why: 'Worth of the report ₹ 1.4 lakh, fee ₹ 1 lakh, gain ₹ 0.4 lakh.',
  },
  {
    stem: 'A mango exporter would pay ₹ 6 lakh now for the right to rent a cold store next year. The right would be used if exports are allowed (0.4). It would then add ₹ 20 lakh, in money of today, after all rent. What do you advise?',
    correct: 'Buy the right: it is worth ₹ 8 lakh and costs ₹ 6 lakh',
    wrong: [
      err('Do not buy it: in 60% of the cases ₹ 6 lakh is lost', 'Looked at the frequent case only.', 'In the other case it brings ₹ 20 lakh.', true),
      err('Buy the right: it is worth ₹ 20 lakh and costs ₹ 6 lakh', 'Took the permit for certain.', 'It comes with a chance of 0.4. The advice is right by luck.'),
      err('Do not buy it: ₹ 8 lakh less 60% of ₹ 6 lakh is too little', 'Weighed the price with a chance.', 'The price is paid once and in full, and ₹ 8 lakh is already an average.'),
    ],
    why: '0.4 × ₹ 20 lakh = ₹ 8 lakh. If exports are not allowed, the right is simply not used.',
  },
  {
    stem: 'A bank asks why a firm wants a loan for a pilot plant that is sure to lose ₹ 5 lakh. A good pilot (0.3) would lead to a main plant worth ₹ 40 lakh. After a poor one the firm would stop. What should the firm answer?',
    correct: 'The pilot opens the way to the main plant: 0.3 × 40 − 5 = ₹ 7 lakh on average',
    wrong: [
      err('The pilot is a mistake: no plan with a sure loss should be started', 'Looked at the first stage only.', 'Its result decides about the second stage.', true),
      err('The pilot is worth ₹ 35 lakh, as the main plant brings ₹ 40 lakh', 'Took a good pilot for certain.', 'It comes with a chance of 0.3.'),
      err('The pilot is needed for its own profit, which will come later', 'Promised what is not in the case.', 'The pilot itself loses ₹ 5 lakh. The profit lies in the main plant.'),
    ],
    why: 'A first stage must be judged with what it makes possible. The bank should also hear that in 7 of 10 cases the ₹ 5 lakh is gone.',
  },
  {
    stem: 'For a new bridge, a tree advises steel. The team has compared steel and concrete only. An engineer mentions a hanging bridge of rope and wood for a third of the price, enough for walkers. What do you advise?',
    correct: 'Add the third way to the tree before the board votes',
    wrong: [
      err('Follow the tree: it has already found the best way', 'Took the best of two for the best of all.', 'A tree cannot choose what is not on it.', true),
      err('Take the rope bridge: it costs only a third', 'Decided by cost alone.', 'Its use, its life and its risk have to be compared too.'),
      err('Follow the tree: a new branch would make the old sums wrong', 'Feared more work.', 'The old branches keep their worth. One more is set beside them.'),
    ],
    why: 'The best sums do not help if a good choice has been left out. Looking for further ways comes before the arithmetic.',
  },
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'K20.what-the-firm-has-bought', conceptId: 'c5', difficulty: 'easy', cats: KINDS, items: DEEDS, ask: 'What does this give the firm?', hints: ['Has the plan begun already? And what could the firm do later?'] }),
  match,
  factTemplate({ id: 'K20.true-of-news', conceptId: 'c3', difficulty: 'easy', about: 'buying news', ask: 'either', facts: NEWS, hints: ['Ask what the firm would do with and without the news.'] }),
  tfTemplate({ id: 'K20.tf-limits-of-a-tree', conceptId: 'c7', difficulty: 'medium', facts: CARE, hints: ['Try the statement on a simple case.'] }),
  statementsTemplate({ id: 'K20.three-statements-on-later-decisions', conceptId: 'c2', difficulty: 'medium', about: 'trees with later decisions', facts: RIGHTS, hints: ['A right need not be used. What does this mean for its worth?'] }),
  sceneTemplate({ id: 'K20.what-is-wrong-with-this-tree', conceptId: 'c2', difficulty: 'medium', scenes: FAULTS, hints: ['Which choices are open later, and what will be known by then?'] }),
  sceneTemplate({ id: 'K20.advice-from-a-tree', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Work out each way from today on. Then ask what could still be changed later.'] }),
].map((t) => twoMarks(t as Template));
