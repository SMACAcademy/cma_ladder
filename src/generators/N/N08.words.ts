/** N08 word templates: what a mix is, which method fits a table, the graph, and the linear programme as far as the syllabus goes. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N07.shared';

const METHODS = classifyTemplate({
  id: 'N08.method-for-the-table',
  conceptId: 'c4',
  difficulty: 'easy',
  ask: 'Which way of solving fits this game best?',
  hints: ['First ask for a saddle point. Then count the rows and columns that are left.'],
  cats: {
    saddle: { label: 'Read off the saddle point', means: 'This fits where maximin and minimax are equal.' },
    odds: { label: 'Method of odds', means: 'This fits where two choices are left on each side and there is no saddle point.' },
    graph: { label: 'Graph', means: 'This fits where one side has two choices left, the other more, and there is no saddle point.' },
    simplex: { label: 'Linear programme', means: 'This fits where at least three choices are left on each side after dominance, and there is no saddle point.' },
  },
  items: [
    item('Two shops have two offers each. The maximin is 3 and the minimax is 5.', 'odds', 'graph', 'There are two choices on each side and no saddle point.'),
    item('Two shops have two offers each. The maximin and the minimax are both 4.', 'saddle', 'odds', 'Maximin equals minimax. The method of odds would give a wrong answer here.'),
    item('One firm has two plans, its rival has five. The maximin is −1 and the minimax is 2. Dominance strikes out nothing.', 'graph', 'simplex', 'One side has two choices only, so each choice of the other side is one line on a graph.'),
    item('Each of two airlines has four fares. Maximin and minimax differ, and no line can be struck out.', 'simplex', 'graph', 'With more than two choices left on both sides, the simplex method solves the game as a linear programme.'),
    item('Each of two dairies has three plans. Maximin and minimax differ. Dominance removes one row and one column.', 'odds', 'simplex', 'Two rows and two columns are left, and there is no saddle point.'),
    item('Each of two banks has five schemes. One cell is the lowest of its row and the highest of its column.', 'saddle', 'simplex', 'Such a cell is a saddle point. The size of the table does not matter then.'),
    item('A union has four demands, the management two offers. Maximin and minimax differ, and no line can be struck out.', 'graph', 'odds', 'The management has two choices only, so each demand is one line on a graph.'),
    item('Each of two makers of fans has three plans. Maximin and minimax differ. No line can go, not even by an average.', 'simplex', 'odds', 'The table stays at three by three, and there is no saddle point.'),
    item('A bus firm has two fares and its rival three. The highest row low is 6, and so is the lowest column high.', 'saddle', 'graph', 'Maximin and minimax are both 6. Each side has one best choice, and no graph is needed.'),
    item('Each of two hotels has three offers. Maximin and minimax differ. Dominance removes one offer of the first hotel only.', 'graph', 'odds', 'Two rows and three columns are left, so the graph shows which columns count.'),
    item('Each of two papers has two prices. No cell is both the lowest of its row and the highest of its column.', 'odds', 'saddle', 'There is no saddle point, and the table has two rows and two columns.'),
    item('One maker of soap has three plans and the other four. There is no saddle point, and no choice beats another.', 'simplex', 'graph', 'Both sides have more than two choices left, so neither odds nor a graph will do.'),
  ],
});

const MIXING: Fact[] = [
  fact('In a game without a saddle point, at least one side must mix its choices.', 'In a game without a saddle point, each side does best to keep to one fixed choice.', 'If both sides kept to fixed choices, one of them could always gain by a change. As a rule, both sides mix.'),
  fact('The shares of all choices of one player add up to 1.', 'The shares of the two players together add up to 1.', 'In each play, each player takes exactly one of its own choices.'),
  fact('In a mixed strategy, the choice for each play is left to chance in fixed shares.', 'In a mixed strategy, the choices follow each other in a fixed order.', 'A fixed order could be seen through, and the rival would then be one step ahead.'),
  fact('The value of a game without a saddle point is never below the maximin and never above the minimax.', 'The value of a game without a saddle point is always equal to the maximin.', 'By mixing, the row player can as a rule get more than the maximin, and the column player can pay less than the minimax.'),
  fact('The value of a game with a mix is an average over many plays.', 'The value of a game with a mix is the exact result of each play.', 'A single play brings one of the figures of the table. The value need not stand in the table at all.'),
  fact('The method of odds needs a two by two game without a saddle point.', 'The method of odds works for every two by two game.', 'If there is a saddle point, the odds give shares that are not the best answer.'),
  fact('In the method of odds, the odds of a row come from the figures of the other row.', 'In the method of odds, the odds of a row come from its own figures.', 'The share of each row is chosen so that both columns cost the rival the same. This turns the differences round.'),
  fact('A best mix brings the same pay-off against each choice that the other side uses.', 'A best mix brings its highest pay-off against the best choice of the other side.', 'If one choice of the rival were cheaper for it, the rival would take this one more often.'),
  fact('A choice that dominance has struck out has a share of 0 in the best plan.', 'A choice that dominance has struck out gets an equal share in the best plan.', 'Another choice is always as good or better, so nobody needs the one that went.'),
  fact('If one side keeps to its best mix, it gets at least the value on average, whatever the other side does.', 'If one side keeps to its best mix, it gets the value only if the other side plays its best mix too.', 'The best mix protects its user against each choice of the rival, also against mistakes.'),
];
const trueMix = factTemplate({ id: 'N08.true-about-mixing', conceptId: 'c1', difficulty: 'easy', about: 'games without a saddle point', facts: MIXING, hints: ['What happens if the other side can guess your next choice?'] });
const tfMix = tfTemplate({ id: 'N08.tf-mixing', conceptId: 'c1', difficulty: 'medium', facts: MIXING, hints: ['Think of two shops that choose the offer of each week.'] });

const GRAPH: Fact[] = [
  fact('If the row player has two choices, each column is one line on the graph.', 'If the row player has two choices, each row is one line on the graph.', 'The line shows what the row player expects against this column for every share of the two rows.'),
  fact('For a row player with two choices, the lower edge of the lines counts.', 'For a row player with two choices, the upper edge of the lines counts.', 'The column player answers with the column that costs least, and this is the lowest line.'),
  fact('For a row player with two choices, the best share lies at the highest point of the lower edge.', 'For a row player with two choices, the best share lies at the lowest point of the lower edge.', 'The row player looks for the best of the worst cases.'),
  fact('For a column player with two choices, the best share lies at the lowest point of the upper edge.', 'For a column player with two choices, the best share lies at the highest point of the lower edge.', 'The row player takes the row with the highest line, and the column player keeps this as low as possible.'),
  fact('The two lines that meet at the best point show the choices which the other side uses.', 'The two highest lines of the graph show the choices which the other side uses.', 'All other lines run past the best point, so these choices would be worse for their owner.'),
  fact('After the graph has shown the two lines, the shares follow from a two by two game.', 'After the graph has shown the two lines, dominance must still remove one of them.', 'The two lines and the two choices of the first player leave a small table, which the method of odds solves.'),
  fact('A graph with lines works only if one side has no more than two choices left.', 'A graph with lines works for a game of three rows and three columns.', 'One share, from 0 to 1, must describe the whole mix of a player. With three choices, two shares are needed.'),
  fact('At the left and right end of the graph, the player with two choices always takes the same one.', 'At the left and right end of the graph, the player with two choices takes both equally often.', 'At the ends, the share of one choice is 0 or 1. Equal shares lie in the middle.'),
];
const graphFacts = factTemplate({ id: 'N08.true-about-the-graph', conceptId: 'c5', difficulty: 'medium', about: 'solving a game by a graph', facts: GRAPH, hints: ['The table shows the gains of the row player. Which line hurts whom?'] });
const graphRules = statementsTemplate({ id: 'N08.three-statements-on-the-graph', conceptId: 'c6', difficulty: 'complex', about: 'solving a game by a graph, with a table of the row player’s gains', facts: GRAPH, hints: ['Decide first which side has only two choices, and whether it collects or pays.'] });

const PROGRAMME: Fact[] = [
  fact('A game with three or more choices left on each side can be solved as a linear programme.', 'A game with three or more choices left on each side can be solved by the method of odds.', 'Odds need two rows and two columns. The simplex method has no such limit.'),
  fact('Before a game is written as a linear programme, a constant is added if the value might not be above nil.', 'Before a game is written as a linear programme, all minus signs are left out.', 'The shares are divided by the value, so the value must be above nil. Leaving out signs would change the game.'),
  fact('Adding the same number to all pay-offs leaves the best shares as they are.', 'Adding the same number to all pay-offs changes the best shares.', 'Every line rises by the same amount, so the comparison between the choices stays.'),
  fact('After the solution, the constant that was added must be taken off the value.', 'After the solution, the constant that was added must be taken off each share.', 'The shares did not change through the constant. Only the value rose by it.'),
  fact('The programmes of the two players of a game are duals of each other.', 'The programmes of the two players of a game have nothing in common.', 'One is a maximum and the other a minimum over the same table, and both end at the same value.'),
  fact('In the programme of the row player, there is one constraint for each column.', 'In the programme of the row player, there is one constraint for each row.', 'The mix of the rows must bring at least the value against every column.'),
  fact('In a game as a linear programme, 1 divided by the sum of the unknowns gives the value of the changed table.', 'In a game as a linear programme, the sum of the unknowns gives the value of the changed table.', 'Each unknown is a share divided by the value. As the shares add up to 1, the unknowns add up to 1 divided by the value.'),
  fact('If a large game has a saddle point, no linear programme is needed.', 'If a large game has a saddle point, only a linear programme can find it.', 'The saddle point is found from the row lows and the column highs, whatever the size of the table.'),
];
const lpRules = statementsTemplate({ id: 'N08.three-statements-on-larger-games', conceptId: 'c7', difficulty: 'complex', about: 'larger games', facts: PROGRAMME, hints: ['Ask what each unknown stands for, and what a constant does to it.'] });
const lpFacts = factTemplate({ id: 'N08.true-about-larger-games', conceptId: 'c7', difficulty: 'medium', about: 'games with many choices on both sides', facts: PROGRAMME, hints: ['Which methods stop at two choices?'] });

const terms = matchTemplate({
  id: 'N08.match-terms',
  conceptId: 'c4',
  difficulty: 'medium',
  intro: 'Match each term with its meaning. The table shows the gains of the row player.',
  heads: ['Term', 'Meaning'],
  hints: ['Begin with the term that you know best, and strike out its meaning.'],
  pairs: [
    ['Mixed strategy', 'Two or more choices taken by chance in fixed shares'],
    ['Odds of a row', 'The difference between the two figures of the other row'],
    ['Lower edge', 'The lowest line at each share of a row player with two choices'],
    ['Upper edge', 'The highest line at each share of a column player with two choices'],
    ['Expected pay-off', 'The average over many plays, with the shares as weights'],
    ['Dominated choice', 'A choice that has a share of 0 in the best plan'],
    ['Constant in the programme', 'A number added to all pay-offs to bring the value above nil'],
    ['Saddle point', 'A cell that makes any mix unnecessary'],
  ],
});

const PRACTICE: Scene[] = [
  {
    stem: 'A sweet shop finds that its best plan is a price offer in 60% of the weeks and a gift in 40%. The owner wants to run the price offer for 31 weeks first and the gift for the other 21. What is wrong?',
    correct: 'The rival can foresee each week and answer it',
    why: 'The shares are right, but the order must be left to chance. In a long run of the same offer, the rival takes its best answer every week.',
    wrong: [err('Nothing, as the shares are kept over the year', 'Looked only at the shares.', 'A mix protects only if the rival cannot guess the next choice.', true), err('The gift should come first, as it is used less', 'Changed the order instead of removing it.', 'Any fixed order can be seen through.'), err('Both offers should have 26 weeks', 'Took a mix for equal shares.', 'The shares come from the pay-offs, and here they are 60% and 40%.')],
  },
  {
    stem: 'A manager gets the result “plan A 0.3, plan B 0.7” and wants to spend 30% of the budget on plan A and 70% on plan B every month. What did the solution mean?',
    correct: 'One plan a month, A in 30% and B in 70% of the months',
    why: 'The shares are chances of a choice in one play. The pay-offs were given for a whole plan, not for a part of it.',
    wrong: [err('A budget split of 30% and 70% in each month', 'Took shares of plays for shares of money.', 'The table shows what a full plan brings. Nobody has said what a part of a plan brings.', true), err('Plan B always, as it has the larger share', 'Rounded the mix to a fixed choice.', 'A fixed choice could be foreseen by the rival.'), err('Plan A first, and plan B when A has failed', 'Took the mix for a sequence.', 'The choice is left to chance each time and does not wait for a result.')],
  },
  {
    stem: 'A trainee applies the method of odds to a two by two table with a saddle point and gets shares of 20% and 80%. What should be done with this result?',
    correct: 'Drop it and take the saddle point',
    why: 'With a saddle point, each side has one best choice. The method of odds holds only where maximin and minimax differ.',
    wrong: [err('Use it, as the shares add up to 100%', 'Took the sum of the shares for a proof.', 'Odds always add up to 100%, even where they are not allowed.', true), err('Use it for the rows and the saddle point for the columns', 'Mixed the two methods.', 'At a saddle point, both sides have a fixed best choice.'), err('Round 80% up to a fixed choice', 'Tried to mend the result.', 'The fixed choice of the saddle point may be the other row.')],
  },
  {
    stem: 'The value of a game is 4.4 thousand buyers a week for Rohini Stores. In the first week it wins only 1 thousand, though both sides used their best mix. What follows?',
    correct: 'Nothing, as 4.4 is an average over many weeks',
    why: 'Each week brings one of the figures of the table. Only over many weeks does the average come near to the value.',
    wrong: [err('The value was worked out wrongly', 'Took the value for the result of each play.', 'A single week can lie far below or above the average.', true), err('Rohini should now use the other choice', 'Let one result change the plan.', 'The next week does not know the last one. The shares stay as they are.'), err('The rival has found out the plan', 'Took a bad week for a leak.', 'Low weeks belong to the mix even if nobody knows anything.')],
  },
  {
    stem: 'Mohini Snacks uses its best mix against a rival. The rival plays badly and always takes a choice that its best plan would never use. What can Mohini expect on average?',
    correct: 'At least the value of the game',
    why: 'The best mix brings the value against the choices that the rival should use, and as much or more against all others.',
    wrong: [err('Less than the value, as the table was not built for this', 'Took a mistake of the rival for a danger.', 'A choice that is not used is one that costs the rival as much or more.', true), err('Exactly the maximin of the table', 'Mixed up the mix with the best fixed choice.', 'The maximin is what one fixed row can be sure of. The mix is sure of more.'), err('Nothing can be said', 'Overlooked what the mix guarantees.', 'The best mix is made to hold against every choice of the rival.')],
  },
  {
    stem: 'Two bakeries have a game without a saddle point. The second bakery learns that the first throws a die each Monday to choose its offer, and also knows the shares. Is this knowledge worth anything to it?',
    correct: 'No, as the mix gives the same result against its good choices',
    why: 'The best shares are set so that the rival cannot profit from knowing them. Only the result of the throw would help.',
    wrong: [err('Yes, as it can now answer the larger share', 'Took known shares for a known choice.', 'With the best shares, each good answer of the rival costs it the same.', true), err('Yes, as the die may fall the same way twice', 'Looked for a pattern in chance.', 'One throw says nothing about the next.'), err('No, as a mix may never be known', 'Took secrecy for the reason.', 'The mix may be known. Only the choice of the week must stay secret.')],
  },
  {
    stem: 'In a wage game, the table shows what the works pay. The accountant puts the works in the rows and solves the game as if the rows collected the figures. How can this be put right with the least work?',
    correct: 'Turn the table, so that the union stands in the rows',
    why: 'All rules of this topic are made for rows that collect. After the change of rows and columns, the figures are gains of the side in the rows.',
    wrong: [err('Leave the table and change the sign of the value', 'Changed the result instead of the game.', 'The shares would still be those of the wrong aim.', true), err('Add a constant to all figures', 'Used the rule for negative values.', 'A constant changes no aim. The works would still look for high costs.'), err('Take the figures below the average only', 'Threw away part of the game.', 'All pay-offs are needed to find the shares.')],
  },
  {
    stem: 'Dominance has brought a table of four by four down to two by two. The solution gives 25% and 75% for the two rows that are left. What does the full plan of the row player look like?',
    correct: '25% and 75% for these rows, 0% for the other two',
    why: 'The rows that were struck out are never needed. In the full plan they keep their place with a share of nil.',
    wrong: [err('25% for each of the four rows', 'Spread the shares over all rows.', 'Struck-out rows bring no more than another choice in any case.', true), err('12.5% and 37.5%, and 50% for the other two', 'Gave half of the plays to the struck-out rows.', 'The shares of the small game already add up to 100%.'), err('The plan cannot be given for the full table', 'Took the small game for another game.', 'Dominance changes neither the value nor the best plan of the lines that stay.')],
  },
  {
    stem: 'A firm has two plans and its rival four. On the graph, two lines meet at the best point, and the other two run above it. The rival asks whether to use all four of its plans. What is right?',
    correct: 'It uses the two plans whose lines meet there',
    why: 'At the best point these two cost the rival least. The lines above it stand for plans that would cost the rival more.',
    wrong: [err('It uses the two plans whose lines run above', 'Read the graph from the wrong side.', 'High lines are high losses for the rival.', true), err('It uses all four plans equally', 'Took a mix for equal shares.', 'Two of the plans cost more at the best share of the firm.'), err('It uses the plan with the lowest end point', 'Looked at one end of the graph.', 'The firm does not play at the end of the graph but at the best point.')],
  },
  {
    stem: 'All pay-offs of a game are raised by 10 because the works will also save ₹ 10 in each case. What happens to the best plan?',
    correct: 'The shares stay, and the value rises by 10',
    why: 'Every choice gains the same amount against every answer. So no choice becomes better or worse than another.',
    wrong: [err('The larger share becomes still larger', 'Expected a shift between the choices.', 'All rows gain the same amount.', true), err('The value stays, and the shares change', 'Turned the rule round.', 'Each play now brings 10 more, and so does the average.'), err('The game must be solved from the beginning', 'Overlooked that the differences stay.', 'The odds are differences, and a constant cancels out in them.')],
  },
  {
    stem: 'Two fruit sellers have the same two stalls to choose from each morning. The game has no saddle point. One of them says: “I take the stall with the higher average each day.” What is the weak point?',
    correct: 'The other seller will know the stall and answer it',
    why: 'A fixed choice brings only its lowest figure against a rival who thinks. The average of a row counts only against somebody who chooses by chance.',
    wrong: [err('The average must be taken over the columns', 'Looked for the mistake in the sum.', 'No average of the table solves the game, whether by row or by column.', true), err('Nothing, as the average is the expected pay-off', 'Gave the columns equal shares.', 'The rival chooses its shares and will not take equal ones to please the first seller.'), err('The lower average would be safer', 'Turned the advice round.', 'Any fixed stall can be foreseen.')],
  },
  {
    stem: 'A game is played once only: two firms hand in one sealed bid each, and there is no second round. The game has no saddle point. Does a mixed strategy make sense?',
    correct: 'Yes, it keeps the other side from guessing the bid',
    why: 'The shares are then the chances with which the one choice is drawn. The value is the expected result and not what the single play will bring.',
    wrong: [err('No, as shares need many plays', 'Took the shares for a count of plays only.', 'A share is also a chance. One draw decides the single play.', true), err('No, as the maximin is then the value', 'Gave the fixed choice the value of the game.', 'Without a saddle point, a mix can as a rule be sure of more than the maximin.'), err('Yes, and the result will be the value', 'Expected the average from one play.', 'One play brings one figure of the table.')],
  },
];
const practice = sceneTemplate({ id: 'N08.mixing-in-practice', conceptId: 'c1', difficulty: 'medium', scenes: PRACTICE, hints: ['Why does a side mix at all?'] });

export const wordTemplates: Template[] = [METHODS, trueMix, tfMix, graphFacts, graphRules, lpFacts, lpRules, terms, practice].map((t) => twoMarks(t as Template));
