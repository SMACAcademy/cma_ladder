/**
 * C51 word templates: where probabilities come from (c1), regret and perfect information (c3, c4), stock (c5), and what
 * an expected value does and does not tell (c6).
 */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

// ---------------------------------------------------------------- c1

const sources = classifyTemplate({
  id: 'C51.where-the-probability-comes-from',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    reason: { label: 'Reasoning before any trial', means: 'All cases are equally likely by their nature, so counting them is enough.' },
    record: { label: 'Records of the past', means: 'The share of past cases in which something happened is taken over.' },
    belief: { label: 'Personal judgement', means: 'Somebody with experience states how strongly the event is expected.' },
    joint: { label: 'Other probabilities', means: 'Two or more known probabilities are multiplied or added.' },
  },
  ask: 'On what does this probability rest?',
  hints: ['Was something counted in the past, reasoned out, judged by a person, or calculated from given probabilities?'],
  items: [
    item('A bag holds 3 red and 7 blue tokens of the same shape. The chance of drawing a red one is put at 0.3.', 'reason', 'record', 'Each token is as likely as any other. Nothing had to be tried out.'),
    item('One of 20 equal parcels in a lot is chosen blindly for a test. Each has a chance of 5%.', 'reason', 'joint', 'The 20 cases are alike, so each has one part in twenty.'),
    item('A prize goes to one of 500 numbered tickets. A buyer of 5 tickets has a chance of 1%.', 'reason', 'belief', 'All tickets are alike, so counting is enough.'),
    item('Of 400 pumps sold, 12 came back within a year. The firm reckons with 3% for the next lot.', 'record', 'belief', 'The share of past returns is used.'),
    item('It rained on 9 of the last 30 days of this festival. The organiser works with a chance of 0.3.', 'record', 'reason', 'The figure is a frequency from the past.'),
    item('A bakery sold more than 80 loaves on 45 of 150 days, and takes 30% as the chance for tomorrow.', 'record', 'joint', 'The days of the past were counted.'),
    item('A head of sales with long experience gives a quite new product a chance of 60%.', 'belief', 'record', 'There is no record of such a product. The figure is an opinion, though an informed one.'),
    item('A lawyer thinks that a law which was never tried before a court will hold with a probability of 70%.', 'belief', 'reason', 'The case has no past, so the figure states how sure the lawyer is.'),
    item('Three managers discuss whether a rival will leave the market, and agree on a chance of one in four.', 'belief', 'joint', 'The managers put a figure on their common opinion.'),
    item('High sales have a chance of 0.4 and low costs one of 0.5, independently. Both together are given 0.2.', 'joint', 'record', 'The two probabilities were multiplied: 0.4 × 0.5.'),
    item('Demand of 50 has a chance of 0.3 and demand of 60 one of 0.2. “50 or 60” is therefore given 0.5.', 'joint', 'reason', 'The two cannot come on the same day, so their probabilities were added.'),
    item('Two machines work independently and stand still on 10% of all days each. The chance that both stand still is put at 1%.', 'joint', 'belief', 'The two probabilities were multiplied: 0.1 × 0.1.'),
  ],
});

const CHANCES: Fact[] = [
  fact('The probabilities of all events in a payoff table must add up to 1.', 'The probabilities of all events in a payoff table may add up to more than 1.', 'Exactly one of the listed events will come.'),
  fact('The probability that two independent events both happen is the product of their probabilities.', 'The probability that two independent events both happen is the sum of their probabilities.', 'Both together are less likely than either one alone.'),
  fact('If two events cannot happen together, the chance of one or the other is the sum of their probabilities.', 'If two events cannot happen together, the chance of one or the other is the product of their probabilities.', 'No case is counted twice, so the two shares may be added.'),
  fact('A probability of 0.9 leaves room for the event not to come.', 'A probability of 0.9 means that the event is certain.', 'In one case out of ten, on average, it fails to come.'),
  fact('Probabilities from past records are of use only if conditions stay much the same.', 'Probabilities from past records stay right even if conditions change.', 'A new rival or a new price can make old frequencies worthless.'),
  fact('The probability of “at least one” can be found by taking the probability of “none” from 1.', 'The probability of “at least one” can be found by taking the probability of “all” from 1.', 'Either none of the events happens, or at least one does.'),
  fact('An event with a probability of 0.2 may come twice in a row.', 'An event with a probability of 0.2 cannot come twice in a row.', 'With independent trials the chance of two in a row is 0.2 × 0.2 = 0.04.'),
  fact('Probabilities may rest on the judgement of an experienced person.', 'Probabilities may never rest on the judgement of a person.', 'Where no records exist, an informed opinion is often all there is. It should be tested for its effect on the decision.'),
];
const chances = tfTemplate({ id: 'C51.tf-working-with-probabilities', conceptId: 'c1', difficulty: 'medium', facts: CHANCES, hints: ['Try the statement with a bag of ten tokens.'] });

// ---------------------------------------------------------------- c3 and c4

const REGRET: Fact[] = [
  fact('The choice with the highest expected profit is also the one with the smallest expected regret.', 'The choice with the highest expected profit may have a larger expected regret than another one.', 'Expected profit and expected regret of each choice add up to the same total, the average of the best profits.'),
  fact('The smallest expected regret equals the value of perfect information.', 'The smallest expected regret equals the highest expected profit.', 'Both measure what is still missed on average by the best choice.'),
  fact('For each choice, expected profit and expected regret add up to the same total.', 'For each choice, expected profit and expected regret are equal.', 'The total is the average profit that would be earned if every event were known first.'),
  fact('An expected regret is never below nil.', 'An expected regret is below nil for the best choice.', 'It is an average of regrets, and none of them is below nil.'),
  fact('If one choice is best in every event, its expected regret is nil.', 'If one choice is best in every event, its expected regret is as large as its expected profit.', 'It never misses anything, whatever comes.'),
  fact('Expected regret changes when the probabilities change.', 'Expected regret stays the same when the probabilities change.', 'The regrets of the cells stay, but their weights are the probabilities.'),
  fact('For a table of costs, regret is each cost less the lowest cost of its column.', 'For a table of costs, regret is each cost less the lowest cost of its row.', 'The choices are compared for one event at a time, and events are the columns.'),
  fact('Expected regret is also called expected opportunity loss.', 'Expected regret is also called expected fixed cost.', 'It is the average of the profit missed, which is an opportunity loss.'),
];
const regret = statementsTemplate({ id: 'C51.three-statements-on-expected-regret', conceptId: 'c3', difficulty: 'medium', about: 'expected regret', facts: REGRET, hints: ['For each choice: expected profit + expected regret = average of the best profits.'] });

const words = matchTemplate({
  id: 'C51.match-measures-of-risk',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Expected value', 'Average of all results, weighed by their probabilities'],
    ['Expected regret', 'Average of what is missed against the best choice for each event'],
    ['Perfect information', 'A forecast that always names the event which will come'],
    ['Value of perfect information', 'The most that a forecast without any error can be worth'],
    ['Standard deviation', 'How far results lie from their average, in rupees'],
    ['Coefficient of variation', 'Spread of the results as a percentage of the expected profit'],
    ['Joint probability', 'The chance that two events happen together'],
  ],
  hints: ['Which of the terms are amounts of money, which are percentages, and which is no figure at all?'],
});

// ---------------------------------------------------------------- c6

const LIMITS: Fact[] = [
  fact('An expected profit need not be equal to any of the results that can really come.', 'An expected profit is always equal to one of the results that can really come.', 'With an even chance of nil and 100 the expected value is 50, and 50 never comes.'),
  fact('Expected values serve best when a decision is repeated many times.', 'Expected values serve best when a decision is made only once.', 'Good and bad results even out only over many cases.'),
  fact('Two plans with the same expected profit can differ widely in risk.', 'Two plans with the same expected profit carry the same risk.', 'The average hides how far the results lie apart.'),
  fact('The expected value is worked out with all the possible results.', 'The expected value is the result with the highest probability.', 'The most likely result is only one of them.'),
  fact('A person who is neutral to risk looks at the expected value alone.', 'A person who is neutral to risk looks at the most likely result alone.', 'Such a person does not mind how widely the results are spread.'),
  fact('A perfect forecast does not change the probabilities of the events.', 'A perfect forecast makes the good events come more often.', 'It only lets us act in time on what is going to come.'),
  fact('An expected profit can be below nil.', 'An expected profit can never be below nil.', 'If losses are large or likely enough, the average is a loss.'),
  fact('A high expected profit does not rule out a loss.', 'A high expected profit rules out a loss.', 'The average may contain a heavy loss with a small probability.'),
];
const limits = factTemplate({ id: 'C51.true-meaning-of-an-expected-value', conceptId: 'c6', difficulty: 'easy', about: 'expected values', ask: 'either', facts: LIMITS, hints: ['Think of a coin: heads brings ₹ 100, tails brings nothing.'] });

const attitudes = classifyTemplate({
  id: 'C51.attitude-behind-a-choice',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    averse: { label: 'Avoids risk', means: 'Such a person accepts a lower expected value for a safer result.' },
    neutral: { label: 'Neutral to risk', means: 'Such a person follows the expected value and does not mind the spread.' },
    seeker: { label: 'Seeks risk', means: 'Such a person gives up expected value for the chance of a great gain.' },
    none: { label: 'Cannot be told', means: 'The option taken is at least as good in every event, so every attitude would lead to it.' },
  },
  ask: 'What does this choice show about the attitude to risk?',
  conventions: ['Gains and losses are in ₹ thousand. “Even chance” means a probability of 0.5 each.'],
  hints: ['Work out the expected value of both options first.', 'Then compare how widely the results are spread.'],
  items: [
    item('A sure 40 is preferred to an even chance of 0 or 100.', 'averse', 'neutral', 'The chance is worth 50 on average, yet the sure 40 is taken.'),
    item('A firm pays 12 a year to insure against a loss of 200 that has a probability of 5%.', 'averse', 'neutral', 'The expected loss is only 10. The firm pays 2 more to be safe.'),
    item('Plan A brings 60 or 80 with an even chance, plan B 0 or 150. The owner takes A.', 'averse', 'neutral', 'A averages 70 and B 75. The owner gives up 5 for a narrow spread.'),
    item('A trader is offered a sure 50 or an even chance of 0 or 120, and takes the chance “because the average is higher, and nothing else counts”.', 'neutral', 'seeker', 'The average of the chance is 60, and the average decides.'),
    item('A board always takes the plan with the highest expected profit and never looks at the spread.', 'neutral', 'averse', 'The spread plays no part in the choice.'),
    item('A person does not care whether to get a sure 30 or a chance of 30% to get 100.', 'neutral', 'averse', 'Both are worth 30 on average, and the risk makes no difference to this person.'),
    item('Tickets that win 500 with a probability of 1% are bought at 8 each, for the thrill of a large win.', 'seeker', 'neutral', 'A ticket is worth 5 on average, but 8 is paid.'),
    item('An owner turns down a sure 60 for an even chance of 0 or 100, and hopes for the 100.', 'seeker', 'neutral', 'The chance averages 50, less than the sure 60.'),
    item('Plan C brings 45 or 55, plan D −50 or 140, each with an even chance. The founder takes D for the sake of the 140.', 'seeker', 'neutral', 'D averages 45 and C 50. The founder gives up 5 for a chance of the large gain.'),
    item('Plan E brings 30 or 70, plan F 20 or 65, in the same two events. The manager takes E.', 'none', 'neutral', 'E brings more in both events, so everybody would take it.'),
    item('A firm can earn 25 in any case, or 10 in one event and 25 in the other. It takes the sure 25.', 'none', 'averse', 'The other option never brings more, so no attitude is needed to turn it down.'),
    item('Of two carriers, one costs 40 when it is dry and 60 when it rains, the other 45 and 70. The first is taken.', 'none', 'averse', 'The first costs less in both events.'),
  ],
});

const CASES: Scene[] = [
  {
    stem: 'A small firm may take one contract. It brings a profit of ₹ 50 lakh with a probability of 0.9 and a loss of ₹ 80 lakh with 0.1. The expected profit is ₹ 37 lakh. The firm’s whole capital is ₹ 60 lakh. What is the best advice?',
    correct: 'Weigh the danger of ruin and not the average alone',
    wrong: [
      err('Take it, as the expected profit is far above nil', 'Looked at the average only.', 'One contract is not a long run. A loss of ₹ 80 lakh would end the firm.', true),
      err('Take it, as the most likely result is a profit', 'Looked at the most likely result only.', 'A chance of one in ten to lose everything must be faced as well.'),
      err('Refuse it, as an expected profit needs many trials', 'Threw the measure away.', 'The average still tells something. It has to be read together with the danger.'),
    ],
    why: 'An expected value takes no notice of whether a loss can be borne. The firm could look for a partner, insure a part, or ask for a different contract.',
  },
  {
    stem: 'A dealer knows that the best daily stock without a forecast brings ₹ 4,200 on average. With each day’s demand known it would be ₹ 4,900. An agency offers forecasts that are “mostly right” for ₹ 700 a day. What follows?',
    correct: 'Refuse: a forecast with errors is worth less than ₹ 700',
    wrong: [
      err('Accept: the forecast adds exactly ₹ 700 a day', 'Took a forecast with errors for a perfect one.', 'Only a forecast that is never wrong would add ₹ 700.', true),
      err('Accept: ₹ 4,900 is far more than the ₹ 700 asked', 'Compared the price with the whole profit.', 'Most of the ₹ 4,900 is earned without any forecast.'),
      err('Refuse: forecasts never change what a dealer earns', 'Denied the value of knowledge.', 'A good forecast can avoid lost sales and goods left over.'),
    ],
    why: 'The value of perfect information is ₹ 4,900 − ₹ 4,200 = ₹ 700. It is the ceiling for every forecast, and one with errors stays below it.',
  },
  {
    stem: 'A shop buys 70 trays a day, the number with the highest expected profit. Yesterday only 40 were asked for. The owner says: “So 70 was the wrong decision.” What is right?',
    correct: 'A sound decision can have a poor result on a single day',
    wrong: [
      err('The owner is right: 40 should have been bought', 'Judged the decision by what was known only afterwards.', 'In the morning nobody could know that 40 would be asked for.', true),
      err('The probabilities must have been wrong all the time', 'Took one day as a proof.', 'A demand of 40 was one of the possible events.'),
      err('From now on 55 should be bought, midway between', 'Mixed one result into the plan without a reason.', 'One day hardly changes the probabilities.'),
    ],
    why: 'Decisions are to be judged by what could be known when they were made. The expected value holds over many days, not for each one.',
  },
  {
    stem: 'Plan X has an expected profit of ₹ 6 lakh and a standard deviation of ₹ 1.2 lakh. Plan Y has an expected profit of ₹ 2 lakh and a standard deviation of ₹ 0.8 lakh. “Y is less risky, as 0.8 is below 1.2.” What is the best answer?',
    correct: 'In relation to profit Y is riskier: 40% against 20%',
    wrong: [
      err('Right: the smaller standard deviation always decides', 'Compared amounts of plans that differ in size.', 'Divide each by its expected profit first.', true),
      err('Wrong: both are equally risky, as both have a spread', 'Did not compare at all.', 'The size of the spread matters, not that there is one.'),
      err('Wrong: risk can be compared only for equal profits', 'Overlooked the relative measure.', 'The coefficient of variation is made for plans of different size.'),
    ],
    why: 'Coefficient of variation: 1.2 ÷ 6 = 20% for X and 0.8 ÷ 2 = 40% for Y.',
  },
  {
    stem: 'A manager gives a new product a chance of 0.7 of success, from experience only. At this figure the launch has a slightly higher expected profit than waiting. What should be done before the decision?',
    correct: 'Test at which probability the choice would change',
    wrong: [
      err('Launch at once, as 0.7 is well above one half', 'Took the probability itself as the test.', 'What counts is the expected profit, and it is only slightly higher.', true),
      err('Drop the product, as an opinion is no probability', 'Rejected every figure from judgement.', 'An informed opinion may be used, if its effect is tested.'),
      err('Raise the figure to 0.8, to be on the safe side', 'Changed the figure to suit the wish.', 'That hides the doubt and does not remove it.'),
    ],
    why: 'If the choice turns at 0.68, the launch rests on a hair’s breadth. If it turns at 0.4, even a large error in the opinion would not matter.',
  },
  {
    stem: 'A firm launches 40 small products a year. Each has the same moderate expected profit, and each may also end in a small loss. They do not influence each other. The board wants to stop them all “because of the risk”. What is the best reply?',
    correct: 'Over 40 independent cases the results largely even out',
    wrong: [
      err('Forty risks together are forty times as dangerous', 'Added up the risks.', 'Losses of some are met by gains of others. That holds as they are independent.', true),
      err('With 40 launches not one of them can bring a loss', 'Took the average for a promise.', 'Single products may well lose. The total is what becomes steady.'),
      err('Expected values may not be used for small products', 'Invented a limit of the measure.', 'Many small, independent cases are just what suits it best.'),
    ],
    why: 'The more independent cases there are, the closer the average result comes to the expected value.',
  },
  {
    stem: 'A clerk works out that perfect information about the weather would be worth −₹ 3,000. What does this figure show?',
    correct: 'A slip in the working, as this value is never below nil',
    wrong: [
      err('Knowing the weather would lower the average profit', 'Tried to give the figure a meaning.', 'With more knowledge one can always act as before, so the average cannot fall.', true),
      err('The forecast should be paid for by the other side', 'Tried to give the figure a meaning.', 'No sensible reading exists for a value below nil.'),
      err('The best choice without a forecast makes a loss', 'Mixed the value with the expected profit.', 'Even then a forecast could only help.'),
    ],
    why: 'At worst a forecast changes nothing, and then it is worth nil. Most likely the clerk compared with the wrong row or subtracted the wrong way round.',
  },
  {
    stem: 'For two plans the expected profits are equal. Plan M brings ₹ 40,000 or ₹ 60,000, plan N ₹ 0 or ₹ 1,00,000, each with an even chance. Which statement is right?',
    correct: 'Someone who avoids risk takes M',
    wrong: [
      err('Someone neutral to risk takes M', 'Mixed neutral with careful.', 'Such a person sees no difference, as both average ₹ 50,000.', true),
      err('Everyone will take N for its 1,00,000', 'Took one attitude for all.', 'Those who avoid risk see the nil as well.'),
      err('Nobody can prefer one plan to the other', 'Looked at the average only.', 'The spread differs, and many people care about that.'),
    ],
    why: 'The averages are equal at ₹ 50,000, but N is spread five times as wide. So the attitude to risk decides.',
  },
];
const cases = sceneTemplate({ id: 'C51.what-an-average-does-not-tell', conceptId: 'c6', difficulty: 'complex', scenes: CASES, hints: ['How often will the decision be made, and what would the worst result mean?', 'Which figure is an average, and which is a real result?'] });

export const wordTemplates: Template[] = [sources, chances, regret, words, limits, attitudes, cases].map((t) => twoMarks(t as Template));
