/**
 * N08 Games with mixed strategies: the topic pack. Two juice stalls lead through all of it: no fixed choice holds,
 * the odds give the shares, a third juice shows the graph, and a last table is set up as a linear programme.
 */
import { maximin, minimax, solveTwo, solveTwoColumns, solveTwoRows } from '@/engine/operations/games';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { edgePicture } from './N08.drawing';

const T = 'N08';

const concepts: Concept[] = [
  { id: 'c1', title: 'Why a player mixes', oneLiner: 'Without a saddle point, any fixed choice can be answered. So chance decides, in fixed shares.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Two by two: the method of odds', oneLiner: 'The odds of a row are the difference between the two figures of the other row.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Expected pay-off and value', oneLiner: 'Weigh the figures with the shares. The best mix brings the same against each good answer.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Which method for which table?', oneLiner: 'Saddle point, then dominance, then odds, graph or linear programme.', links: ['c2', 'c5', 'c7'] },
  { id: 'c5', title: 'Two rows: the lower edge', oneLiner: 'One line for each column. The row player takes the highest point of the lower edge.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Two columns: the upper edge', oneLiner: 'One line for each row. The column player takes the lowest point of the upper edge.', links: ['c5'] },
  { id: 'c7', title: 'Larger games', oneLiner: 'Three or more choices on both sides need a linear programme.', links: ['c4'] },
];

// ---------------------------------------------------------------- worked figures

/** Gains of Rasila Juice (rows) from Amrit Juice (columns), in tens of customers a day. */
export const STALLS = [[2, 9], [8, 5]];
export const SOLVED = solveTwo(STALLS);
/** The same with a third juice of the rival. */
export const THREE = [[2, 9, 5], [8, 5, 7]];
export const EDGE = solveTwoRows(THREE);
/** Three rows against two columns. */
export const UPPER = [[7, 1], [6, 2], [3, 7]];
export const UPPER_SOLVED = solveTwoColumns(UPPER);
/** Three by three without a saddle point or dominance, its shares, and the constant that was added. */
export const LARGE = [[2, -1, 3], [1, 2, -1], [-1, 3, 1]];
export const LARGE_SHARES = [40, 40, 20];
export const ADDED = 2;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In the example, Rasila sells mango juice in 30% and sugarcane juice in 70% of the days. Why does mango juice get the smaller share, although it can bring 9?',
    hints: ['Where do the odds of a row come from?'],
    working: 'Odds of mango juice: |8 − 5| = 3, from the other row. Odds of sugarcane juice: |2 − 9| = 7.',
    explanation: 'The mango row swings from 2 to 9, so it is easy to answer. The sugarcane row, with 8 and 5, is steadier and gets the larger share.',
    choices: [
      ['Its average is lower than that of sugarcane juice', 'Compared the averages of the rows.', 'The averages are 5.5 and 6.5, but the shares do not come from them. They come from the differences.', 'key'],
      'Its two figures lie further apart',
      ['Its lowest figure is the lowest of the table', 'Looked at one cell only.', 'The lowest figure alone gives no share. Both figures of both rows count.'],
      ['It stands in the first row', 'Took the place in the table for a reason.', 'The order of the rows changes nothing.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Amrit thinks about a fourth juice that would cost it 6 against mango and 6 against sugarcane. How would this line look on the graph, and does it change the value of 6.2?',
    hints: ['How high is a line that has the same figure at both ends?'],
    working: 'At each share the line is at 6. At 30% the lower edge stood at 6.2, and now it stands at 6.',
    explanation: 'It is a level line at 6. This is below 6.2, so it cuts off the top of the lower edge. The value falls to 6, and Amrit should always sell this juice.',
    choices: [
      ['A level line at 6, and the value stays', 'Compared the line with the ends only.', 'At the best point the edge stood at 6.2. The new line runs below it.', 'key'],
      ['A rising line, and the value becomes higher', 'Expected that another choice helps Rasila.', 'A new choice of the rival can never raise the value for Rasila.'],
      'A level line at 6, and the value falls to 6',
      ['A level line at 6, and the value falls to 5', 'Went back to the maximin.', 'With shares of about 30% and 70%, Rasila is still sure of 6.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**When every fixed choice has an answer**',
      'Two juice stalls stand at the same fair each day. Rasila Juice sells mango or sugarcane juice. Amrit Juice sells lemon or orange juice. In the morning each stall opens with one juice, and neither knows the choice of the other.',
      '',
      `Rasila can be sure of ${maximin(STALLS)} with a fixed choice, and Amrit can hold its loss to ${minimax(STALLS)}. Maximin and minimax differ, so there is **no saddle point**. If Rasila always sells sugarcane juice, Amrit answers with orange juice. Then mango juice would be better for Rasila. Then lemon juice for Amrit, and so on.`,
      '',
      'The way out is a **mixed strategy**. Each choice gets a fixed share of the days, and **chance** picks the juice of the day. The rival may know the shares. It must not know the choice of the day.',
      '',
      '- A share is the chance of a choice in one play. All shares of one player add up to 1.',
      '- The value is now an **expected pay-off**: an average over many days.',
      '- Look for a saddle point first. If there is one, the odds below give a **wrong** answer.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the method of odds',
    md: [
      'The table shows what **Rasila** gains from Amrit, in tens of customers a day.',
      '',
      '**Odds.** This is also called the arithmetic method. Take the difference between the two figures of each row. Then **change them over**: the difference of one row is the odds of the **other** row. Do the same with the columns.',
      '',
      '**Shares of Rasila:** mango 3 ÷ (3 + 7) = 30%, sugarcane 7 ÷ 10 = 70%.',
      '**Shares of Amrit:** lemon 4 ÷ (4 + 6) = 40%, orange 6 ÷ 10 = 60%.',
      '',
      '**Value.** Weigh one column with the shares of Rasila:',
      '- Against lemon: 30% × 2 + 70% × 8 = **6.2**',
      '- Against orange: 30% × 9 + 70% × 5 = **6.2**',
      '',
      'Both give the same. This is the test of a right answer: Amrit can do nothing to push Rasila below 6.2. In the same way, 40% × 2 + 60% × 9 and 40% × 8 + 60% × 5 are both 6.2, so Rasila cannot get more.',
      '',
      `The value lies between maximin ${maximin(STALLS)} and minimax ${minimax(STALLS)}, as it must.`,
    ].join('\n'),
    table: {
      caption: 'Gain of Rasila (rows) from Amrit (columns), in tens of customers a day',
      head: ['Juice of Rasila', 'Lemon', 'Orange', 'Odds', 'Share'],
      rows: [['Mango', '2', '9', '|8 − 5| = 3', '30%'], ['Sugarcane', '8', '5', '|2 − 9| = 7', '70%'], ['Odds', '|9 − 5| = 4', '|2 − 8| = 6', 'Sum 10', '—'], ['Share', '40%', '60%', '—', '100%']],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Which method for which table?',
    steps: [
      { title: 'Saddle point?', md: 'Compare maximin and minimax. If they are equal, the game is solved.' },
      { title: 'Dominance?', md: 'Strike out lower rows and higher columns, also by an average. A struck-out choice has a share of 0. Say Rasila also has sweet lime with 1 and 4. Mango juice beats it in both columns, so it goes.' },
      { title: 'Two by two left', md: 'Use the odds. Put the shares back into the full table, with 0 for the choices that went.' },
      { title: 'Two choices on one side only', md: 'Use a graph. It shows which two choices of the other side count. Then use the odds.' },
      { title: 'Three or more on both sides', md: 'Use a linear programme and the simplex method.' },
    ],
  },
  {
    type: 'diagram',
    svg: edgePicture(THREE, { share: 0.3, value: 6.2 }, { row: 'mango juice', lines: ['Lemon', 'Orange', 'Coconut water'] }),
    alt: 'A graph. The share of mango juice runs from 0% to 100%, the average gain of Rasila from 0 to 10. The line of lemon falls from 8 to 2, the line of orange rises from 5 to 9, and the broken line of coconut water falls from 7 to 5. The lower edge rises along orange, turns at 30% and 6.2, and falls along lemon. Coconut water runs above this point, at 6.4.',
  },
  {
    type: 'text',
    md: [
      '**Reading the graph**',
      'Amrit adds coconut water, which costs it 5 against mango and 7 against sugarcane. Rasila still has two choices, so one share describes its whole plan.',
      '',
      '**Two rows, many columns.** Each column is one line. At the left end Rasila always sells sugarcane juice, at the right end always mango juice. Amrit answers with the **lowest** line. So Rasila can count only on the **lower edge**, and takes its **highest point**. There lemon and orange meet, at 30% and 6.2. Coconut water runs above, at 6.4. Amrit does not use it.',
      '',
      '**Many rows, two columns.** Now the column player has the single share, and each row is one line. The row player answers with the **highest** line. So the column player looks at the **upper edge** and takes its **lowest point**.',
      'Say the rows are (7, 1), (6, 2) and (3, 7). The first and the third row meet at 60% for the first column, at 4.6. There the second row brings only 60% × 6 + 40% × 2 = 4.4, so it is not used.',
      '',
      'If more than two lines pass through the best point, or the edge is level there, several plans are equally good. The value is the same for all.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Larger games**',
      'Take three choices on each side, with the gains (2, −1, 3), (1, 2, −1) and (−1, 3, 1). There is no saddle point, and nothing can be struck out. The simplex method solves such games. You should be able to set up the programme and read its answer.',
      '',
      '1. **Add a constant** so that the value is surely above nil. With 2 added, all figures are above nil: (4, 1, 5), (3, 4, 1), (1, 5, 3).',
      '2. **Unknowns:** each share divided by the value V of the new table. As the shares add up to 1, the unknowns add up to 1 ÷ V.',
      '3. **Programme of the row player:** make x₁ + x₂ + x₃ as small as possible, so that V is as large as possible. There is one constraint for each column: 4x₁ + 3x₂ + x₃ ≥ 1, x₁ + 4x₂ + 5x₃ ≥ 1, 5x₁ + x₂ + 3x₃ ≥ 1.',
      '4. **Programme of the column player:** its dual, a maximum with one constraint of “≤ 1” for each row.',
      '5. **Answer:** x = 2/15, 2/15, 1/15. The sum is 1/3, so V = 3. The shares are 3 × 2/15 = 40%, 40% and 20%.',
      '6. **Take the constant off:** the value of the game is 3 − 2 = 1.',
      '',
      '**Test it:** against each column, 40%, 40% and 20% must bring at least 1. Here all three columns bring exactly 1.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why do the differences change places?**',
      'Rasila wants shares at which Amrit gets nothing from switching. Lemon instead of orange saves Amrit 7 on a mango day, and costs it 3 more on a sugarcane day.',
      'The two effects must cancel out. So there must be 3 mango days for 7 sugarcane days. The row with the large swing gets the small share.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Mixed strategy', 'Two or more choices are taken in fixed shares, and chance picks one for each play.', 'Mango juice on 30% of the days, sugarcane on 70%, by a draw each morning.', 'Taking the choices in a fixed order.'),
  card('c1', 'When does a player mix choices in a game?', 'When there is no saddle point, so maximin and minimax differ. As a rule, both sides then mix.', 'Maximin 5, minimax 8: mix.', 'Mixing although the game has a saddle point.'),
  card('c1', 'What may the rival know about a mixed strategy?', 'The shares may be known. The choice of the single play must not.', 'Amrit knows the 30%, but not today’s juice.', 'Keeping the shares secret and running a fixed order.'),
  card('c1', 'Value of a game without a saddle point', 'An average over many plays. It lies between maximin and minimax.', 'Between 5 and 8: here 6.2.', 'Expecting it from each play.'),
  card('c2', 'Method of odds', 'For a two by two game without a saddle point: take the difference in each row and change the two over. Do the same with the columns.', 'Differences 7 and 3 give odds of 3 and 7.', 'Leaving each difference in its own row.'),
  card('c2', 'Share from odds', 'Odds of the choice ÷ sum of the odds of both choices.', '3 ÷ (3 + 7) = 30%.', 'Using the odds of the columns for the rows.'),
  card('c2', 'What happens if odds are used in a game with a saddle point?', 'They give shares that add up to 1 but are wrong. The best plan is one fixed choice.', 'Rows (0, 5) and (3, 7): always the second row.', 'Trusting the shares because they add up.'),
  card('c3', 'Expected pay-off against one choice of the rival', 'Weigh the figures of this column with the shares of the rows, and add up.', '30% × 2 + 70% × 8 = 6.2.', 'Taking the plain average of the column.'),
  card('c3', 'Test of a best mix', 'It must bring at least the value against every choice of the rival, and exactly the value against those which the rival uses.', 'Lemon 6.2, orange 6.2, coconut water 6.4.', 'Testing one column only.'),
  card('c3', 'What if the rival does not play at its best?', 'The best mix still brings at least the value. If the poor shares of the rival never change, one fixed choice may bring more.', 'Amrit sells orange on 90% of the days: mango juice brings 8.3.', 'Staying with the mix without looking.'),
  card('c4', 'Order of methods for a game', 'Saddle point, dominance, then odds for two by two, a graph for two choices on one side, a linear programme for the rest.', 'Three by three cut down to two by two: odds.', 'Starting with the odds.'),
  card('c4', 'Share of a choice struck out by dominance', 'Nil. In the full plan it is written as 0.', '(30%, 70%, 0).', 'Giving all choices some share.'),
  card('c5', 'Graph for two rows and many columns', 'One line for each column over the share of the first row. Its ends are the two figures of the column.', 'Lemon runs from 8 to 2.', 'Drawing a line for each row.'),
  card('c5', 'Lower edge', 'The lowest line at each share. The row player takes its highest point.', 'It turns at 30% and 6.2.', 'Taking the highest crossing of any two lines.'),
  card('c6', 'Graph for many rows and two columns', 'One line for each row over the share of the first column.', 'Row (7, 1) runs from 1 to 7.', 'Looking at the lower edge.'),
  card('c6', 'Upper edge', 'The highest line at each share. The column player takes its lowest point.', 'It turns at 60% and 4.6.', 'Taking the point that is best for the row player.'),
  card('c7', 'Game as a linear programme: the constant', 'Add one number to all pay-offs so that the value is above nil. Take it off the value at the end. The shares do not change.', 'Lowest figure −1: add 2.', 'Taking it off the shares.'),
  card('c7', 'Game as a linear programme: the unknowns', 'Each is a share divided by the value of the changed table. Their sum is 1 divided by this value.', '2/15 + 2/15 + 1/15 = 1/3, so the value is 3.', 'Reading the unknowns as shares.'),
  card('c7', 'Programmes of the two players of a game', 'They are duals: a minimum for the row player and a maximum for the column player, with the same end.', 'Three constraints of “≥ 1” against three of “≤ 1”.', 'Expecting two different values.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Two taxi firms choose each evening between the railway station and the airport. The game has no saddle point. What does the best plan of a firm look like?',
    hints: ['Can the other firm answer a fixed choice?'],
    working: 'Without a saddle point, each fixed choice has an answer. So chance must decide, in fixed shares.',
    explanation: 'The firm fixes a share for each place and draws the place of the evening by chance.',
    choices: [
      ['Station and airport in turn, evening by evening', 'Took a fixed order for a mix.', 'The other firm would see the order after a few evenings.', 'key'],
      'A draw each evening, with a fixed share for each place',
      ['Always the place with the higher row low', 'Stopped at the maximin.', 'This is sure of less than a mix, as the other firm knows where the taxis are.'],
      ['Half of the taxis at each place', 'Split the taxis instead of the evenings.', 'The table shows what a whole choice brings, not half of one.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A two by two table shows the gains of the row player: first row 4 and 9, second row 6 and 11. A trainee finds differences of 5 and 5 and gives each row 50%. What is right?',
    hints: ['Look for a saddle point before you use the odds.'],
    working: 'Row lows 4 and 6: maximin 6. Column highs 6 and 11: minimax 6.',
    explanation: 'There is a saddle point: second row, first column, value 6. The row player always takes the second row, and shares of 50% would bring only 5 against the first column.',
    choices: [
      ['50% each, as the odds are equal', 'Used odds in a game with a saddle point.', 'Maximin and minimax are both 6. The second row beats the first in both columns.', 'key'],
      'Always the second row, with a value of 6',
      ['Always the second row, with a value of 11', 'Took the best figure of the row.', 'The column player takes the first column, which costs it only 6.'],
      ['50% each, with a value of 7.5', 'Took the average of the four figures.', 'The column player never needs to pay more than 6.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'In the lesson, Rasila uses its best shares of 30% mango and 70% sugarcane juice. By mistake, Amrit sells lemon on 90% and orange on 10% of the days. Lemon and orange juice each bring Rasila 6.2 on average. What does Rasila gain on average now?',
    hints: ['What does the best mix bring against each single juice?'],
    working: '90% × 6.2 + 10% × 6.2 = 6.2',
    explanation: 'Still 6.2. The best mix brings the same against both juices, so it does not matter how often each is sold. To gain from the mistake, Rasila would have to sell more sugarcane juice.',
    choices: [
      ['More than 6.2, as a mistake of the rival always pays', 'Expected a gain without a change of plan.', 'The mix brings 6.2 against lemon and 6.2 against orange, so also against any mix of them.', 'key'],
      ['Less than 6.2, as the shares no longer fit', 'Feared the change of the rival.', 'The best mix is sure of 6.2 against each choice.'],
      '6.2, as before',
      ['7.7, the result of sugarcane against these shares', 'Worked out what a fixed choice would bring.', 'Rasila still mixes. It would get 7.7 only if it always sold sugarcane juice.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'On a graph for a row player with two choices, four lines are drawn. At the highest point of the lower edge the lines of P and S cross. Q runs above this point. R runs above it too, but is the lowest line at the right end. How many choices does the column player use?',
    hints: ['Which lines pass through the best point?'],
    working: 'Only P and S pass through the best point.',
    explanation: 'Two, P and S. The row player does not play at the right end, so it does not matter that R is cheapest there.',
    choices: [
      ['Three: P, S and R', 'Took all lines that form the lower edge somewhere.', 'R belongs to the edge only near the right end, and the best point is elsewhere.', 'key'],
      ['One: R, as it ends lowest', 'Read the graph at its end.', 'At the best share of the row player, R costs more than P and S.'],
      ['Four, as there is no saddle point', 'Took a mix for a mix of all choices.', 'Choices whose lines run above the best point have a share of 0.'],
      'Two: P and S',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A game is solved as a linear programme after 6 has been added to all pay-offs. The unknowns of the row player are 1/20, 1/10 and 1/10. What are the value of the original game and the share of the first row?',
    hints: ['Add up the unknowns first.'],
    working: 'Sum 1/20 + 2/20 + 2/20 = 1/4, so the value of the changed table is 4. Value of the game 4 − 6 = −2. Share 1/20 × 4 = 20%.',
    explanation: 'The value is −2, a loss for the row player, and the first row has a share of 20%. The constant changes the value only.',
    choices: [
      ['Value 4, share 20%', 'Forgot to take off the constant.', 'The 4 belongs to the changed table, in which each figure is 6 higher.', 'key'],
      'Value −2, share 20%',
      ['Value −2, share 5%', 'Read the unknown as a share.', 'The unknowns add up to 1/4 and not to 1. Each must be multiplied by 4.'],
      ['Value 10, share 20%', 'Added the constant again.', 'It was added at the start and is taken off at the end.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: two juice stalls'),
  cardsLevel(T, 2, 'Cards: shares, odds and edges'),
  questionLevel(T, 3, 'recognition', 'Fixed or mixed?', 10, 0.8, {
    templateIds: ['N08.fixed-or-mixed', 'N08.true-about-mixing', 'N08.method-for-the-table', 'N08.share-of-a-row'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Odds, shares and the value', 10, 0.7, {
    templateIds: ['N08.share-of-a-row', 'N08.value-of-a-small-game', 'N08.share-of-a-column', 'N08.weeks-in-a-season'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'What a mix brings', 8, 0.7, {
    templateIds: ['N08.expected-against-one-choice', 'N08.height-of-a-line', 'N08.choice-never-used', 'N08.tf-mixing'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Lines, terms and practice', 10, 0.7, {
    templateIds: ['N08.true-about-the-graph', 'N08.share-from-the-upper-edge', 'N08.match-terms', 'N08.mixing-in-practice', 'N08.constant-for-the-programme', 'N08.true-about-larger-games', 'N08.share-from-the-programme'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'complex', 'Dominance, graphs and poor mixes', 10, 0.7, {
    templateIds: ['N08.value-after-dominance', 'N08.pair-at-the-best-point', 'N08.value-from-the-lower-edge', 'N08.value-from-the-upper-edge', 'N08.answer-to-a-poor-mix', 'N08.sure-of-with-a-mix', 'N08.unknown-pay-off', 'N08.value-from-the-programme'],
    handwrittenIds: hwIds(T, 3, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Mixed strategy', definition: 'Choices taken by chance in fixed shares.' },
  { term: 'Share of a choice', definition: 'The chance with which a player takes this choice in one play.' },
  { term: 'Odds', definition: 'The two differences in a two by two table, changed over, from which the shares follow. The method of odds is also called the arithmetic method.' },
  { term: 'Expected pay-off', definition: 'The average pay-off over many plays, with the shares as weights.' },
  { term: 'Probabilistic game', definition: 'A game without a saddle point, in which chance picks the choice of each play.' },
  { term: 'Lower edge', definition: 'The lowest line at each share, for a row player with two choices. Also called the lower envelope.' },
  { term: 'Upper edge', definition: 'The highest line at each share, for a column player with two choices. Also called the upper envelope.' },
  { term: 'Maximin point', definition: 'The highest point of the lower edge.' },
  { term: 'Minimax point', definition: 'The lowest point of the upper edge.' },
  { term: 'Simplex method', definition: 'The step-by-step solution of a linear programme, also used for games with many choices on both sides.' },
  { term: 'Dual programme', definition: 'The programme of the other player over the same table, with the same value.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M9',
    unitTitle: 'Game theory',
    title: 'Games with mixed strategies',
    summary:
      'What to do when no fixed choice holds: shares left to chance, the method of odds, expected pay-offs and the value, dominance before the odds, graphs with two rows or two columns, and larger games set up as a linear programme.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
