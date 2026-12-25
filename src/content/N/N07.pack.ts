/**
 * N07 Games with a saddle point, and dominance: the topic pack. No earlier paper teaches games, so it starts from
 * nothing: players, choices and pay-offs, whose gains a table shows, the cautious choice of each side, the saddle
 * point, the value, and how useless choices are struck out.
 */
import { columnHighs, maximin, minimax, reduceGame, rowLows, saddles } from '@/engine/operations/games';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { saddlePicture } from './N07.drawing';

const T = 'N07';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a game is', oneLiner: 'Two sides with opposite aims choose, and the result depends on both choices.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Whose gains does the table show?', oneLiner: 'The table is written for the row player. What the row player gains, the column player loses.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The cautious choice of each side', oneLiner: 'Rows: the highest of the lows. Columns: the lowest of the highs.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Saddle point, value and fair game', oneLiner: 'If both cautious choices meet in one cell, its figure is the value of the game.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Dominance: striking out a line', oneLiner: 'A lower row goes, and a higher column goes. Then look again.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Dominance by an average', oneLiner: 'Two choices, half and half, may beat a third that neither beats alone.', links: ['c5'] },
  { id: 'c7', title: 'From business figures to a game', oneLiner: 'Turn shares into profits first, and ask whether the model fits the case.', links: ['c1', 'c4'] },
];

// ---------------------------------------------------------------- worked figures

export const ROWS = ['Price cut', 'TV campaign', 'Dealer bonus'];
export const COLS = ['Lower price', 'Free kit', 'Longer credit'];
/** Gains of Suvarna Paints from Kinnari Paints, in points of market share. */
export const DEMO = [[2, -3, 5], [6, 4, 7], [9, 1, 3]];
export const CUTS = reduceGame(DEMO).cuts;
/** The same table with 3 in place of 7 beside the saddle point. */
export const CHANGED = [[2, -3, 5], [6, 4, 3], [9, 1, 3]];
/** Three rows of which the last falls to an average. */
export const MEAN = [[9, 1], [2, 8], [4, 4]];
const sg = (n: number) => (n < 0 ? `−${-n}` : String(n));

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In the table, Suvarna’s dealer bonus against Kinnari’s free kit shows 1. Kinnari writes the game again from its own side, with its own choices in the rows. What does it write for this pair?',
    hints: ['Who gains, and who loses?'],
    working: 'Suvarna gains 1 point, so Kinnari loses 1 point.',
    explanation: '−1, in the row “Free kit” and the column “Dealer bonus”. Rows and columns change places, and each sign turns round.',
    choices: [
      ['1, as the pair of choices is the same', 'Kept the sign.', 'The pair is the same, but the new table shows the gains of Kinnari. It loses this point.', 'key'],
      '−1, as Kinnari loses what Suvarna gains',
      ['0, as neither firm gains from the other', 'Took zero-sum for a result of zero.', 'The two results, 1 and −1, add up to zero. Each alone is not zero.'],
      ['99, as the two shares add up to 100', 'Took the gain for a whole share.', 'The table shows points that move from one firm to the other, not whole shares.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'New figures arrive: the TV campaign against longer credit brings Suvarna only 3 points, not 7. All other figures of the example stay. What is right now?',
    hints: ['Find the lows of the rows again. Is 4 still the lowest figure of its row?'],
    working: `Row lows: ${rowLows(CHANGED).map(sg).join(', ')}, so the maximin is ${maximin(CHANGED)}. Column highs: ${columnHighs(CHANGED).join(', ')}, so the minimax is ${minimax(CHANGED)}.`,
    explanation: 'There is no saddle point any more. Suvarna can be sure of 3 with a fixed choice, and Kinnari can hold its loss to 4. The value lies between the two.',
    choices: [
      ['The saddle point stays, as the 4 has not changed', 'Looked at one cell alone.', 'The 4 must be the lowest figure of its row, and now a 3 stands beside it.', 'key'],
      ['The saddle point moves to the new 3', 'Took the new row low for the saddle point.', 'A saddle point must also be the highest of its column. Higher up in its column stands a 5.'],
      'There is no saddle point: maximin 3, minimax 4',
      ['The value of the game falls to 1', 'Took the lowest figure left in the column of the free kit.', 'Suvarna can be sure of 3 with the TV campaign.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**When the other side thinks too**',
      'A farmer who chooses a crop depends on the weather, but the weather does not think. A firm that cuts its price has a rival, and the rival answers.',
      '',
      'A situation in which the result depends on the choices of two or more sides is called a **game**. It need not be fun. A wage dispute is a game, and so is a fight for customers.',
      '',
      'The words you need:',
      '- **Player:** a side that chooses. It may be a whole firm or a union.',
      '- **Strategy:** a plan of choice. A player who always makes the same choice uses a **pure strategy**.',
      '- **Pay-off:** what a player gains or loses for one pair of choices.',
      '- **Two-person zero-sum game:** there are two players, and what one gains, the other loses. The two results add up to nil.',
      '',
      'With more than two players it is an **n-person game**. If both sides can gain together, as when advertising brings new buyers to both, the game is **not zero-sum**.',
      '',
      'We assume that both players know all choices and pay-offs, think clearly, look after their own gain, choose at the same time, and do not talk to each other.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two paint firms',
    md: [
      'Suvarna Paints and Kinnari Paints share a market. The table shows what **Suvarna** gains from Kinnari, in points of market share. Suvarna chooses the row, Kinnari the column.',
      '',
      '**Read one cell first.** Price cut against free kit: −3. The minus sign is a loss to Suvarna. So Suvarna loses 3 points, and Kinnari gains them.',
      '',
      `**Suvarna is careful.** It asks of each row: what is the worst that can happen? The worst is the lowest figure: ${rowLows(DEMO).map(sg).join(', ')}. The best of these is ${maximin(DEMO)}, with the TV campaign. This is the **maximin**: the highest of the row lows.`,
      '',
      `**Kinnari is careful too.** It pays the figures, so its worst case in each column is the highest one: ${columnHighs(DEMO).map(sg).join(', ')}. The best of these for Kinnari is ${minimax(DEMO)}, with the free kit. This is the **minimax**: the lowest of the column highs.`,
      '',
      'Both come to 4, and both point to the same cell. So the game is solved.',
    ].join('\n'),
    table: {
      caption: 'Gain of Suvarna (rows) from Kinnari (columns), in points of market share',
      head: ['Choice of Suvarna', ...COLS, 'Row low'],
      rows: [...DEMO.map((r, i) => [ROWS[i] as string, ...r.map(sg), sg(rowLows(DEMO)[i] as number)]), ['Column high', ...columnHighs(DEMO).map(sg), '—']],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'diagram',
    svg: saddlePicture(DEMO, ROWS, COLS),
    alt: `The pay-off table of Suvarna. The cell of the TV campaign and the free kit holds 4. It is the lowest figure of its row, ${DEMO[1]?.join(', ')}, and the highest of its column, ${DEMO.map((r) => sg(r[1] as number)).join(', ')}. The row lows are ${rowLows(DEMO).map(sg).join(', ')} and the column highs ${columnHighs(DEMO).join(', ')}.`,
  },
  {
    type: 'text',
    md: [
      '**The saddle point**',
      'The 4 is the lowest figure of its row and the highest of its column. Such a cell is a **saddle point**, also called an equilibrium point. Neither side can do better by leaving it alone: in its column all other rows give less than 4, and in its row all other columns cost Kinnari more than 4.',
      '',
      '- The figure at the saddle point is the **value of the game**: what the row player gains when both play at their best. Here it is +4 for Suvarna and −4 for Kinnari.',
      '- If the value is nil, the game is **fair**. Here it is not: it favours Suvarna.',
      '- A table can have several saddle points. They all show the same figure.',
      '- If maximin and minimax differ, there is **no saddle point**. The value then lies between the two. The next topic, “Games with mixed strategies”, solves such games.',
      '',
      '**Look at who pays.** Sometimes the table shows a cost of the side in the rows, such as a wage rise that a mill must pay. Then the rows want low figures. The mill looks for the lowest of the row highs. You can also turn the table round, so that the side that collects stands in the rows.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Dominance: strike out what nobody needs',
    steps: [
      { title: 'Compare the rows', md: 'Suvarna wants high figures. The TV campaign (6, 4, 7) is higher than the price cut (2, −3, 5) in every column. The price cut is **dominated**. Strike out its row.' },
      { title: 'Compare the columns', md: 'Kinnari wants low figures. In the two rows that are left, the free kit (4, 1) is lower than the lower price (6, 9) and than longer credit (7, 3). So the two **higher** columns go.' },
      { title: 'Look again', md: 'One column is left: 4 for the TV campaign and 1 for the dealer bonus. The dealer bonus goes. What is left is the 4, as before.' },
      { title: 'Try an average', md: 'Take rows A (9, 1), B (2, 8) and C (4, 4). Neither A nor B alone beats C. But half A and half B give 5.5 and 4.5, more than 4 in both columns. So C goes. For columns the average must be as low or lower.' },
      { title: 'What it is good for', md: 'Dominance never changes the value. In a game without a saddle point it makes the table small enough to solve. If a line is only equal in some places, it may go too. But an equally good plan can then drop out of sight.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**From business figures to a table**',
      'Pay-offs are seldom given ready to use. A marketing report shows **shares of the market**, and the firm wants **profit**. So work out for each cell: market × share × contribution per unit − cost of the firm’s own campaign. The largest share is often not the highest profit.',
      '',
      'Shares of two firms add up to 100. Such a table can be solved like a zero-sum game, as a constant in every cell changes no best choice. A table of one firm’s **profits** is another matter: the rival does not lose what the firm earns. Maximin still finds the careful plan of the firm. It does not tell what the rival will do.',
      '',
      '**Where the model falls short**',
      '- Firms hardly know their own pay-offs, and still less those of a rival.',
      '- Most markets have more than two players, and then the work grows fast.',
      '- Few conflicts are truly zero-sum. A price war can hurt both sides.',
      '- Players may talk to each other or agree in secret.',
      '- Maximin is very careful. A firm that can bear a loss may want to take more risk.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not go for the highest figure?**',
      'The highest figure is 9, for the dealer bonus against the lower price. Suvarna would like it. But Kinnari chooses the column, and with the free kit it brings the 9 down to 1.',
      'A row does not promise its best figure. It promises only its lowest one. The rest depends on somebody who wants the opposite.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Game (in game theory)', 'A situation in which two or more sides with aims of their own choose, and the result depends on all their choices.', 'Two paint firms that fight for the same customers.', 'Thinking that a game must be played for fun.'),
  card('c1', 'Player', 'A side that chooses in a game. It may be a person, a firm, a union or a country.', 'The management of a mill and its union: two players.', 'Counting every worker of the union as a player.'),
  card('c1', 'Two-person zero-sum game', 'A game with two players in which one gains exactly what the other loses. It is also called a rectangular game.', 'Suvarna gains 4 points of the market, Kinnari loses 4.', 'Thinking that each player ends with nil.'),
  card('c1', 'Game that is not zero-sum', 'The gains and losses of the players do not add up to nil. Both may gain or both may lose.', 'Two cement firms advertise, and both sell more.', 'Solving it like a zero-sum game.'),
  card('c1', 'Pure strategy and mixed strategy', 'Pure: always the same choice. Mixed: several choices in fixed shares, picked by chance.', 'Always the TV campaign; or TV in 60% and a bonus in 40% of the weeks.', 'Calling a mixed strategy a change of mind.'),
  card('c1', 'Assumptions about the players of a game', 'Each has a limited number of choices, knows the pay-offs, thinks clearly, chooses at the same time as the other, and does not talk to the other.', 'Both paint firms know the table and announce their plans on the same day.', 'Letting one side see the move of the other first.'),
  card('c2', 'Pay-off table', 'Rows are the choices of one player, columns those of the other. Each cell shows what the row player gains.', 'Row “Price cut”, column “Free kit”: −3.', 'Reading −3 as a gain of the row player.'),
  card('c2', 'How is a zero-sum table written for the other player?', 'Rows and columns change places, and every sign turns round.', '4 in row 2, column 1 becomes −4 in row 1, column 2.', 'Changing the places but not the signs.'),
  card('c2', 'What if the pay-off table shows a cost of the row player?', 'Then the rows want low figures. Look for the lowest of the row highs, or turn the table round so that the side that collects stands in the rows.', 'Extra wage cost to a mill: the mill takes the row with the lowest high.', 'Using maximin because the player stands in the rows.'),
  card('c3', 'Maximin', 'The highest of the row lows. It is what the row player can be sure of with one fixed choice. It is also called the lower value of the game.', 'Row lows −3, 4, 1: maximin 4.', 'Taking the highest figure of the table.'),
  card('c3', 'Minimax', 'The lowest of the column highs. It is the most that the column player can lose with one fixed choice. It is also called the upper value of the game.', 'Column highs 9, 4, 7: minimax 4.', 'Taking the lowest figures of the columns.'),
  card('c4', 'Saddle point', 'A cell whose figure is the lowest of its row and the highest of its column. There the maximin equals the minimax.', 'The 4 in the row 6, 4, 7 and the column −3, 4, 1.', 'Testing the row only.'),
  card('c4', 'Value of a game', 'What the row player gains when both sides play at their best. With a saddle point it is the figure in that cell.', '+4 for Suvarna, which is −4 for Kinnari.', 'Giving the best figure of the best row.'),
  card('c4', 'Fair game', 'A game whose value is nil. A value above nil favours the row player, below nil the column player.', 'Maximin = minimax = 0.', 'Calling a game fair because both have three choices.'),
  card('c4', 'What if maximin and minimax differ?', 'The game has no saddle point. Its value lies between the two, and mixed strategies are needed.', 'Maximin 3, minimax 4: the value lies from 3 to 4.', 'Taking the average of the two for the value.'),
  card('c5', 'Dominance between rows', 'A row goes if another row is as high or higher in every column.', '2, −3, 5 goes because of 6, 4, 7.', 'Striking out a row with a lower total only.'),
  card('c5', 'Dominance between columns', 'A column goes if another column is as low or lower in every row. For columns, the higher one goes.', '6, 9 goes because of 4, 1.', 'Striking out the lower column.'),
  card('c5', 'Order of work in dominance', 'After each line that goes, compare all rows and columns again. Stop when no line beats another.', 'A column falls only after a row has gone.', 'Going through the table once.'),
  card('c6', 'Dominance by an average', 'A row goes if the average of two or more other rows is as high or higher in every column. A column goes if such an average is as low or lower in every row.', '4, 4 goes: half of 9, 1 and half of 2, 8 give 5.5, 4.5.', 'Taking one row here and the other row there, whichever is higher.'),
  card('c6', 'What does dominance do to the value of a game?', 'Nothing. It takes away choices that nobody needs, and their share in the final plan is nil.', 'The value is 4 with nine cells and with one.', 'Expecting a higher value in the smaller table.'),
  card('c7', 'From market shares to pay-offs', 'Profit of a cell = market × share × contribution per unit − cost of the firm’s own campaign.', '40,000 × 50% × ₹ 6 − ₹ 30,000 = ₹ 90,000.', 'Choosing by the share and forgetting what the campaign costs.'),
  card('c7', 'Limits of game theory in business', 'Pay-offs are hardly known, there are often more than two players, few cases are zero-sum, players may talk, and maximin is very careful.', 'A third firm enters, and the old table is worth nothing.', 'Taking the solution for a forecast of what the rival will do.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A row of a pay-off table shows 12, 7, −2 and 9 for the row player. What can the row player be sure of by choosing this row?',
    hints: ['Who chooses the column?'],
    working: 'The column player picks the column and will take the one that costs least: −2.',
    explanation: 'Only −2, a loss of 2. A row promises no more than its lowest figure, as the other side chooses the column.',
    choices: [
      ['12, the best figure of the row', 'Took the best case for a sure one.', 'The other side would have to choose the first column, which is its worst one.', 'key'],
      ['6.5, the average of the four figures', 'Took the other side for a coin.', 'The column player does not choose by chance.'],
      'A loss of 2, the lowest figure of the row',
      ['Nothing at all can be said', 'Gave up too early.', 'The row has a lowest figure, and it cannot be worse than that.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In a table of the row player’s gains, the row lows are 5, −1 and 5. The column highs are 9, 5, 8 and 5. The figure 5 stands in all four cells where these rows and columns meet. How many saddle points are there, and what is the value?',
    hints: ['Each cell must be the lowest of its row and the highest of its column.'],
    working: 'Rows 1 and 3 have the low 5. Columns 2 and 4 have the high 5. Each of the four cells where they meet holds a 5.',
    explanation: 'Four saddle points, and one value, 5. Each side may take either of its two best choices, and they may be combined freely.',
    choices: [
      ['One saddle point, value 5', 'Stopped at the first cell found.', 'All cells that pass both tests are saddle points.', 'key'],
      ['Four saddle points, value 20', 'Added up the figures.', 'One play brings one pay-off. The value is 5.'],
      ['No saddle point, as there may be only one', 'Took several saddle points for none.', 'Several may exist. They always show the same figure.'],
      'Four saddle points, value 5',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A trainee compares two columns of a table that shows the gains of the row player. Column P holds 3, 8, 5 and column Q holds 4, 8, 9. The trainee strikes out P, “as Q is higher or equal everywhere”. What is right?',
    hints: ['Who chooses the column, and what does this side want?'],
    working: 'The column player pays the figures. P costs 3, 8 or 5, and Q costs 4, 8 or 9.',
    explanation: 'Q must go. The column player never pays more with P than with Q. The equal 8 in the second row does not matter.',
    choices: [
      ['P must go, as the trainee says', 'Used the rule for rows on columns.', 'High figures are good for the rows only. The column player pays them.', 'key'],
      'Q must go, as it never costs less than P',
      ['Neither may go, as both have an 8', 'Asked for a difference in every row.', 'As low or lower is enough. One equal figure does no harm.'],
      ['Both may go, as neither is always lower', 'Overlooked that P is as low or lower everywhere.', 'P is never above Q, so P stays.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Rows A, B and C show the gains of the row player against two columns: A 10 and 0, B 1 and 7, C 5 and 4. The average of A and B is 5.5 and 3.5. Can C be struck out?',
    hints: ['Compare the average with C in both columns.'],
    working: 'First column: 5.5 against 5. Second column: 3.5 against 4.',
    explanation: 'Not by this average. It is higher in the first column but lower in the second. C may still be needed against the second column.',
    choices: [
      ['Yes, as A beats C in the first column and B in the second', 'Took the better row for each column.', 'The row player cannot know the column beforehand. One plan must be as good in both.', 'key'],
      ['Yes, as the average of A and B has the same total as C', 'Compared totals.', 'The totals are 9 and 9, but C is better in the second column.'],
      'No, as the average is below C in the second column',
      ['No, as an average may be used for columns only', 'Limited the rule to one side.', 'The rule holds for rows and for columns.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Pushkar Cycles can take plan A or B. Against the strongest move of its rival, plan A holds 40% of a market of 50,000 cycles and plan B 46%. A cycle contributes ₹ 400. Plan B costs ₹ 15 lakh more than plan A. The strongest move is the worst case for both plans. Which plan does a careful firm take?',
    hints: ['What are 6 points of the market worth?'],
    working: 'Extra share 6% × 50,000 = 3,000 cycles. Extra contribution 3,000 × ₹ 400 = ₹ 12,00,000, against an extra cost of ₹ 15,00,000.',
    explanation: 'Plan A. In the worst case, plan B sells 3,000 cycles more, but this brings ₹ 12 lakh and costs ₹ 15 lakh. The pay-off that counts is profit.',
    choices: [
      ['Plan B, as its lowest share is higher', 'Used maximin on the shares.', 'The larger share costs ₹ 3 lakh more than it brings.', 'key'],
      ['Plan B, as it brings ₹ 12 lakh more', 'Left out the cost of the plan.', 'The extra ₹ 15 lakh must be paid too.'],
      ['Either, as the strongest move hits both plans', 'Took the same rival for the same result.', 'The worst case of plan A is better by ₹ 3 lakh.'],
      'Plan A, as its lowest profit is higher by ₹ 3 lakh',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: two paint firms'),
  cardsLevel(T, 2, 'Cards: words of a game'),
  questionLevel(T, 3, 'recognition', 'Players and pay-offs', 10, 0.8, {
    templateIds: ['N07.kind-of-game', 'N07.true-about-games', 'N07.read-a-cell', 'N07.maximin-choice'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Lows, highs and the value', 10, 0.7, {
    templateIds: ['N07.maximin-choice', 'N07.minimax-choice', 'N07.value-of-the-game', 'N07.table-of-the-other-player'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 5, 'guided', 'Lines to strike out', 8, 0.7, {
    templateIds: ['N07.row-to-strike-out', 'N07.column-to-strike-out', 'N07.pair-at-the-saddle-point', 'N07.tf-games'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Is there a saddle point?', 10, 0.7, {
    templateIds: ['N07.is-the-game-fair', 'N07.limits-of-the-value', 'N07.pair-at-the-saddle-point', 'N07.column-to-strike-out', 'N07.match-terms', 'N07.advice-on-a-game'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'complex', 'Dominance and business figures', 10, 0.7, {
    templateIds: ['N07.size-after-dominance', 'N07.beaten-by-an-average', 'N07.three-statements-on-dominance', 'N07.profit-for-one-pair', 'N07.cautious-campaign', 'N07.choice-of-the-side-that-pays', 'N07.unknown-pay-offs'],
    handwrittenIds: hwIds(T, 4, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Game', definition: 'A situation in which the result depends on the choices of two or more sides.' },
  { term: 'Player', definition: 'A side that chooses in a game.' },
  { term: 'Strategy', definition: 'The plan by which a player makes the choice.' },
  { term: 'Pay-off', definition: 'What a player gains or loses for one pair of choices.' },
  { term: 'Pay-off matrix', definition: 'Another name for the pay-off table, with the gains of the row player in its cells.' },
  { term: 'Zero-sum game', definition: 'A game in which the gains and losses of all players add up to nil.' },
  { term: 'Maximising player', definition: 'The side in the rows, which collects the figures and wants them high.' },
  { term: 'Minimising player', definition: 'The side in the columns, which pays the figures and wants them low.' },
  { term: 'Maximin', definition: 'The highest of the row lows.' },
  { term: 'Minimax', definition: 'The lowest of the column highs.' },
  { term: 'Saddle point', definition: 'A cell that is the lowest of its row and the highest of its column.' },
  { term: 'Equilibrium point', definition: 'Another name for the saddle point: neither side gains by leaving it alone.' },
  { term: 'Value of the game', definition: 'What the row player gains when both sides play at their best.' },
  { term: 'Fair game', definition: 'A game with a value of nil.' },
  { term: 'Dominance', definition: 'One choice is as good as another or better in every case, so the other can be struck out.' },
  { term: 'Deterministic game', definition: 'A game with a saddle point, in which each side has a fixed best choice.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M9',
    unitTitle: 'Game theory',
    title: 'Games with a saddle point, and dominance',
    summary:
      'Players, choices and pay-offs from the beginning; whose gains a table shows; the careful choice of each side; the saddle point, the value and the fair game; striking out choices by dominance, also by an average; and tables built from market shares.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});

/** Used by the tests of the lesson. */
export const SADDLE = saddles(DEMO);
