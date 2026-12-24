/**
 * C50 word templates: certainty, risk and uncertainty (c1), the bold and the careful rule (c3), regret (c5) and the
 * choice of a rule (c6).
 */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

// ---------------------------------------------------------------- c1

const conditions = classifyTemplate({
  id: 'C50.certainty-risk-or-uncertainty',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    sure: { label: 'Certainty', means: 'Each choice has one outcome, and it is known.' },
    risk: { label: 'Risk', means: 'Several outcomes are possible, and their probabilities can be given.' },
    unsure: { label: 'Uncertainty', means: 'Several outcomes are possible, and nobody can give their probabilities.' },
    rival: { label: 'Conflict with a rival', means: 'The outcome depends on what a thinking opponent does in answer.' },
  },
  ask: 'Under which condition is this decision made?',
  hints: ['How many outcomes may each choice have?', 'If there are several: are their chances known, and does somebody choose them on purpose?'],
  items: [
    item('A firm compares two machines for an order of fixed size. All costs are laid down in signed contracts.', 'sure', 'risk', 'Each machine leads to one known cost.'),
    item('Money can be put into two bonds of the same government, both held to the end. Their rates are fixed.', 'sure', 'risk', 'The income of each bond is known in advance.'),
    item('A lorry can take either of two toll roads. Tolls, distances and times are the same every day.', 'sure', 'unsure', 'Each road has one known result.'),
    item('A canteen has records of 300 days that show how often each number of meals was asked for.', 'risk', 'unsure', 'Past frequencies give a probability for each number of meals.'),
    item('An insurer knows from many years how many of 1,000 shops have a fire in a year.', 'risk', 'sure', 'No single fire can be foretold, but the chances are well known.'),
    item('A maker of bulbs knows that 2% of them fail in the first month, and must decide on a guarantee.', 'risk', 'sure', 'The outcome for one bulb is open, but its probability is known.'),
    item('A firm wants to sell a kind of product that never existed before. Nobody can put figures on the chances of success.', 'unsure', 'risk', 'There is no past record and no sound basis for probabilities.'),
    item('A plant may be built in a country that will choose between three tax laws. No one can say how likely each law is.', 'unsure', 'rival', 'The events can be listed, but their chances cannot be given. The country does not aim against the firm.'),
    item('A trader in a newly opened port has no idea whether few or many ships will call, and no records exist.', 'unsure', 'risk', 'Without records or experience there are no probabilities.'),
    item('Two petrol pumps face each other. Each sets its price after thinking about how the other will answer.', 'rival', 'unsure', 'The result depends on a thinking opponent. The theory of games deals with this.'),
    item('Two firms bid for the same mine. Each tries to guess the bid of the other.', 'rival', 'risk', 'The other bidder chooses on purpose and wants to win.'),
    item('A newspaper plans a free issue, and expects its only competitor to strike back.', 'rival', 'unsure', 'The outcome is made by an opponent who answers the move.'),
  ],
});

// ---------------------------------------------------------------- c3

const EXTREMES: Fact[] = [
  fact('Maximin looks for the choice whose worst payoff is highest.', 'Maximin looks for the choice whose best payoff is lowest.', 'First take the minimum of each row, then the maximum of these minima.'),
  fact('Maximax uses only one payoff of each choice, its best.', 'Maximax uses all the payoffs of each choice.', 'Everything else in the row is ignored, large losses included.'),
  fact('For a table of costs, the careful rule is to take the smallest of the greatest costs.', 'For a table of costs, the careful rule is to take the greatest of the smallest costs.', 'The worst cost is the greatest one, so the rule turns round and becomes minimax.'),
  fact('Maximin may turn down a choice because of one small loss, even if all its other payoffs are excellent.', 'Maximin weighs a small loss against the excellent payoffs in the same row.', 'Only the worst payoff of each row counts.'),
  fact('A firm that a single loss would ruin has a good reason to use maximin.', 'A firm that a single loss would ruin has a good reason to use maximax.', 'The rule guards against the worst case.'),
  fact('Adding the same sum to every payoff of a table does not change the choice by maximin.', 'Adding the same sum to every payoff of a table may change the choice by maximin.', 'All the minima rise by the same amount, so their order stays.'),
  fact('Maximin and maximax can lead to the same choice.', 'Maximin and maximax can never lead to the same choice.', 'If one row has both the best minimum and the best maximum, both rules pick it.'),
  fact('Maximin does not need the probabilities of the events.', 'Maximin cannot be used without the probabilities of the events.', 'It was made for cases in which nobody can state them.'),
];
const extremes = tfTemplate({ id: 'C50.tf-careful-and-bold-rules', conceptId: 'c3', difficulty: 'medium', facts: EXTREMES, hints: ['Unless costs are named, the payoffs are profits.', 'Try the statement on a small table with two rows.'] });

// ---------------------------------------------------------------- c5

const REGRET: Fact[] = [
  fact('Regret is worked out down each column, for one event at a time.', 'Regret is worked out along each row, for one choice at a time.', 'It compares the choices when a given event has come.'),
  fact('A regret is never below nil.', 'A regret below nil shows that a choice was better than the best one.', 'The best choice of a column has a regret of nil, and all others have more.'),
  fact('Every column of a regret table holds at least one nil.', 'Every row of a regret table holds at least one nil.', 'Each event has a best choice, but a choice need not be best in any event.'),
  fact('In a table of costs, regret is the cost less the lowest cost of its column.', 'In a table of costs, regret is the highest cost of its column less the cost.', 'With costs, the best that could have been done is the lowest figure.'),
  fact('Leaving out a choice that would not be taken can change the choice by minimax regret.', 'Leaving out a choice that would not be taken never changes the choice by minimax regret.', 'The best payoff of a column may vanish with it, and then the regrets of the others change.'),
  fact('The minimax regret rule takes the choice whose greatest regret is smallest.', 'The minimax regret rule takes the choice whose smallest regret is greatest.', 'It limits what may be missed in the worst case.'),
  fact('A choice that makes a loss in one event can have a regret of nil there.', 'A choice that makes a loss in one event always has a regret above nil there.', 'If every other choice loses as much or more in that event, nothing better could have been done.'),
  fact('Regret is also called opportunity loss.', 'Regret is also called sunk cost.', 'It is the profit missed by not having made the best choice. A sunk cost is money already spent.'),
];
const regret = statementsTemplate({ id: 'C50.three-statements-on-regret', conceptId: 'c5', difficulty: 'medium', about: 'regret', facts: REGRET, hints: ['Regret = the best payoff for the event − the payoff received.'] });

// ---------------------------------------------------------------- c6

const RULES: Fact[] = [
  fact('Laplace treats all events as equally likely, because nothing speaks for one more than for another.', 'Laplace gives the best event a higher probability than the others.', 'Each payoff gets the same weight, so plain averages are compared.'),
  fact('With a coefficient of optimism of 1, the Hurwicz rule gives the same choice as maximax.', 'With a coefficient of optimism of 1, the Hurwicz rule gives the same choice as maximin.', 'All the weight then lies on the best payoff.'),
  fact('With a coefficient of optimism of nil, the Hurwicz rule gives the same choice as maximin.', 'With a coefficient of optimism of nil, the Hurwicz rule gives the same choice as Laplace.', 'All the weight then lies on the worst payoff.'),
  fact('Two sensible people may make different choices from the same payoff table.', 'All sensible people make the same choice from the same payoff table.', 'Each rule stands for an attitude to danger and chance, and attitudes differ.'),
  fact('A choice that is worse than another one in every event can be struck out before any rule is used.', 'A choice that is worse than another one in every event must be kept until a rule has been used.', 'It is dominated. Whatever comes, the other choice pays more.'),
  fact('The rows of a payoff table show choices, and its columns events that nobody in the firm controls.', 'The events of a payoff table are chosen by the firm, and its choices are not.', 'The firm picks an act. The event comes from outside.'),
  fact('The Hurwicz rule leaves out all payoffs that lie between the best and the worst.', 'The Hurwicz rule uses every payoff of a choice.', 'Only the two extremes of each row are weighed.'),
  fact('Doing nothing can be one of the choices in a payoff table.', 'Doing nothing can never be a choice in a payoff table.', 'It often pays nil in every event, which may be better than the danger of a loss.'),
];
const rules = factTemplate({ id: 'C50.true-rules-for-uncertainty', conceptId: 'c6', difficulty: 'easy', about: 'decisions under uncertainty with a table of profits', ask: 'either', facts: RULES, hints: ['Which payoffs of a row does each rule look at?'] });

const words = matchTemplate({
  id: 'C50.match-rules-and-ideas',
  conceptId: 'c6',
  difficulty: 'medium',
  intro: 'Match each rule or idea with its description. All payoffs are profits.',
  heads: ['Rule or idea', 'Description'],
  pairs: [
    ['Maximin', 'Take the row whose lowest figure is highest'],
    ['Maximax', 'Take the row that holds the highest figure of the table'],
    ['Laplace', 'Take the row with the highest plain average'],
    ['Hurwicz', 'Weigh the best and the worst figure of each row'],
    ['Minimax regret', 'Keep the largest possible miss as small as possible'],
    ['Dominance', 'One row pays more than another in every column'],
    ['Event', 'Something that may happen and that the firm cannot control'],
  ],
  hints: ['Ask for each rule: which figures of the row does it use?'],
});

const people = classifyTemplate({
  id: 'C50.rule-that-fits-the-person',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    careful: { label: 'Maximin', means: 'It suits people who want the best guarantee against the worst.' },
    bold: { label: 'Maximax', means: 'It suits people who go for the greatest gain and accept any danger.' },
    even: { label: 'Laplace', means: 'It suits people who see no reason to think one event likelier than another and look at all payoffs.' },
    mixed: { label: 'Hurwicz', means: 'It suits people who put a figure on their hope and weigh best against worst.' },
    miss: { label: 'Minimax regret', means: 'It suits people who are judged afterwards by what they could have earned.' },
  },
  ask: 'Which rule fits this way of thinking best?',
  conventions: ['The payoffs are profits, and no probabilities are known.'],
  hints: ['Does the person look at the worst, the best, all payoffs, a mixture of two, or at what is missed?'],
  items: [
    item('“We have hardly any reserves. Tell me what each plan brings if everything goes wrong.”', 'careful', 'miss', 'Only the worst case of each plan is asked for.'),
    item('“I want the plan with the best guarantee, even if it will never make us rich.”', 'careful', 'even', 'A guarantee is the least that a plan brings.'),
    item('“The bank lends to us only if we never report a large loss. So the floor matters, not the ceiling.”', 'careful', 'mixed', 'The floor is the worst payoff of each plan.'),
    item('“We are a young firm with nothing to lose. Show me the plan with the greatest possible gain.”', 'bold', 'mixed', 'Only the best payoff counts for this speaker.'),
    item('“If luck is with us, which plan makes the most? I do not care about the rest.”', 'bold', 'miss', 'The speaker looks at the best case of each plan.'),
    item('“Nothing speaks for one event more than for another. So give each the same weight and take the average.”', 'even', 'mixed', 'Equal weights for all events are the idea of Laplace.'),
    item('“We know nothing about the chances. It is fairest to treat all four markets alike.”', 'even', 'careful', 'Treating all events alike means equal probabilities.'),
    item('“I am neither a dreamer nor a coward: give the best case 60% and the worst case 40%.”', 'mixed', 'even', 'A weight of 0.6 for the best payoff is a coefficient of optimism.'),
    item('“Our hopes are modest. Count the best result with 0.3 and the poorest with 0.7.”', 'mixed', 'careful', 'Best and worst are weighed with a fixed figure.'),
    item('“Next year the owners will ask why we did not earn what we could have earned. That gap must stay small.”', 'miss', 'careful', 'The gap to the best possible choice is the regret.'),
    item('“Rivals will boast about the profit that we left on the table. Limit that, whatever happens.”', 'miss', 'bold', 'Profit left on the table is regret, and its greatest value is to be limited.'),
    item('“I can live with a loss that nobody could have avoided, but not with a great chance missed.”', 'miss', 'careful', 'A loss that no choice avoids carries no regret.'),
  ],
});

const CASES: Scene[] = [
  {
    stem: 'In a table of profits, plan P pays 30, 40 or 50 and plan Q pays 20, 40 or 45, for events 1, 2 and 3 in this order. A manager still wants to work out all rules before Q is dropped. What is the best advice?',
    correct: 'Drop Q now, as P is never worse than Q',
    wrong: [
      err('Keep Q, as both pay the same in event 2', 'Took one equal column as a reason to go on.', 'In events 1 and 3 plan P pays more, and in no event less.', true),
      err('Drop P now, as its payoffs differ less', 'Compared the spread and not the size.', 'P pays at least as much as Q whatever happens.'),
      err('Keep Q until the probabilities are known', 'Thought that probabilities could save Q.', 'No set of probabilities can make Q better than P.'),
    ],
    why: 'P dominates Q. No rule, and no set of probabilities, could make Q the better choice.',
  },
  {
    stem: 'By the minimax regret rule a board chose plan A over B and C. Then plan C turned out to be forbidden by law. The secretary says: “We did not choose C anyway, so our decision stands.” What is right?',
    correct: 'Work out the regrets of A and B again',
    wrong: [
      err('The decision stands, as C was not chosen', 'Took the other choices as without effect.', 'Regret compares with the best payoff of each column, and that may have been a payoff of C.', true),
      err('Plan B must now be taken in place of A', 'Assumed that the order turns round.', 'It may, but it need not. The new regrets will tell.'),
      err('The rule cannot be used with only two plans', 'Invented a limit of the rule.', 'Two rows are enough for a regret table.'),
    ],
    why: 'Without C the best payoff of some event may be lower, so the regrets of A and B change. This is a known weakness of the rule.',
  },
  {
    stem: 'A manager lists four events: “poor market”, “fair market”, “good market” and “very good market”. A colleague merges the last two into one. The payoffs do not change. Under which rule may the choice change for this reason alone?',
    correct: 'Laplace',
    wrong: [
      err('Maximin', 'Chose a rule that looks at the worst payoff.', 'Merging two events with the same payoffs leaves each minimum as it was.', true),
      err('Maximax', 'Chose a rule that looks at the best payoff.', 'The best payoff of each row is still there.'),
      err('Hurwicz', 'Chose a rule that looks at two extremes.', 'Best and worst payoffs stay the same.'),
    ],
    why: 'Laplace gave the good market two shares out of four and now gives it one out of three. The result depends on how finely the events are listed.',
  },
  {
    stem: 'Plan K pays 500 in one event and 9 in each of nine others. Plan L pays 10 in every event. What does the maximin rule choose, and what does this show?',
    correct: 'L: a gap of 1 counts, and a chance of 500 does not',
    wrong: [
      err('K: 500 is far above every payoff of plan L', 'Gave the reason of maximax.', 'Maximin never sees the 500. It compares 9 with 10.', true),
      err('L: a steady payoff always wins under this rule', 'Took maximin as a rule for steady payoffs.', 'If K paid 11 in the nine events, K would be chosen. Only the worst payoffs count.'),
      err('K: it pays nearly as much and once far more', 'Weighed all the payoffs.', 'That may be sensible, but it is not what maximin does.'),
    ],
    why: 'The worst payoffs are 9 and 10, so the rule takes L. It cannot see how little is saved and how much is given up.',
  },
  {
    stem: 'A firm has worked with a coefficient of optimism of 0.7. After two bad years the board lowers it to 0.2. What happens to its choices?',
    correct: 'Plans with a high worst payoff gain ground',
    wrong: [
      err('Plans with a high best payoff gain ground', 'Turned the coefficient round.', 'The best payoff now counts with 0.2 only.', true),
      err('Plans with a high average gain ground', 'Mixed Hurwicz with Laplace.', 'The payoffs between the extremes still play no part.'),
      err('Nothing changes, as the payoffs are the same', 'Overlooked the weights.', 'Other weights can put another plan at the top.'),
    ],
    why: 'The weight of the worst payoff goes from 0.3 to 0.8. The firm moves towards maximin.',
  },
  {
    stem: 'A trader has kept a note of demand on each of the last 400 days and still wants to use the maximin rule for the daily stock. What is the best objection?',
    correct: 'The notes give chances, which maximin ignores',
    wrong: [
      err('Maximin can be used only for yearly decisions', 'Invented a limit of the rule.', 'It can be used for any payoff table.', true),
      err('Maximin will buy too much stock on most days', 'Turned the effect of the rule round.', 'It buys only the lowest demand, and so too little on most days.'),
      err('With 400 days the result of each day is certain', 'Took many records for certainty.', 'The demand of tomorrow is still open. Only its chances are known.'),
    ],
    why: 'This is a decision under risk. For a choice made day after day, the average that follows from the probabilities is the better guide.',
  },
  {
    stem: 'A clerk applies maximin to a table of **costs** without changing the rule: smallest figure of each row, then the largest of these. What has the clerk found?',
    correct: 'The plan that is dearest even in its best case',
    wrong: [
      err('The plan that is safest against high costs', 'Forgot that costs turn the rule round.', 'For safety, compare the greatest costs and take the smallest.', true),
      err('The plan with the lowest cost of the table', 'Mixed the rule with the one for bold people.', 'The lowest cost of all is the smallest of the smallest figures, not the largest.'),
      err('The plan with the highest average cost', 'Mixed the rule with Laplace.', 'No averages have been worked out.'),
    ],
    why: 'The smallest cost of a row is its best case. The largest of these belongs to the plan that costs most even when all goes well.',
  },
  {
    stem: 'For one event all three plans of a firm make a loss: 20, 35 and 50. The firm has chosen the plan that loses 20, and this event comes. How large is the regret?',
    correct: 'Nil',
    wrong: [
      err('20', 'Took the loss itself as the regret.', 'Regret compares with the best that was possible in this event, and that was a loss of 20.', true),
      err('15', 'Compared with the next plan.', 'The next plan was worse, so nothing was missed.'),
      err('30', 'Compared with the worst plan.', 'That is what the good choice has saved, not what it has missed.'),
    ],
    why: 'No other plan would have done better. The loss is due to the event and not to the choice.',
  },
];
const cases = sceneTemplate({ id: 'C50.how-far-a-rule-can-be-trusted', conceptId: 'c6', difficulty: 'complex', scenes: CASES, hints: ['Which figures of the table does the rule use, and which does it ignore?', 'Write a small table and test each option.'] });

export const wordTemplates: Template[] = [conditions, extremes, regret, rules, words, people, cases].map((t) => twoMarks(t as Template));
