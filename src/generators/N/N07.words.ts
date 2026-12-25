/** N07 word templates: what a game is, its terms, its assumptions and limits, and the rules of dominance. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N07.shared';

type Kind = 'zero' | 'other' | 'many' | 'none';
const kinds = classifyTemplate<Kind>({
  id: 'N07.kind-of-game',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    zero: { label: 'A two-person zero-sum game', means: 'In such a game there are just two sides, and what one gains is exactly what the other loses.' },
    other: { label: 'A two-person game that is not zero-sum', means: 'In such a game there are two sides, but their gains and losses do not add up to nil: both may win, or both may lose.' },
    many: { label: 'An n-person game', means: 'In such a game more than two sides choose, and each result depends on all of them.' },
    none: { label: 'No game, as nobody plays against the firm', means: 'This fits where only one side chooses. The rest is chance or a fixed fact, and no rival thinks about it.' },
  },
  ask: 'What kind of situation is this?',
  hints: ['Count the sides that choose. Then ask whether one side’s gain is exactly the other side’s loss.'],
  items: [
    item('Two bakeries share all the orders of one town. Each order that one wins is an order less for the other.', 'zero', 'other', 'There are two sides, and the orders only change hands.'),
    item('Two ice cream stalls stand on a beach. The number of buyers is fixed, and every buyer goes to one of the two.', 'zero', 'other', 'One more buyer for one stall is one less for the other.'),
    item('Two lawyers argue over how a sum of ₹ 40 lakh is to be split between their clients.', 'zero', 'other', 'The sum is fixed. A lakh more for one side is a lakh less for the other.'),
    item('A union and a company settle a wage rise. Each rupee that the workers get is a rupee that the company pays, and nothing else changes.', 'zero', 'none', 'The two sides choose their moves, and one side’s gain is the other side’s cost.'),
    item('Two cement makers advertise at the same time. More people build with cement than before, and both sell more.', 'other', 'zero', 'Both gain, so the gains and losses do not add up to nil.'),
    item('Two airlines cut their fares again and again. No new passengers come, and both make a loss.', 'other', 'zero', 'Both lose, so one side’s loss is not the other side’s gain.'),
    item('Two software firms may agree on one file format. If they do, both save money; if not, both pay for changes.', 'other', 'zero', 'Both can gain together. The sum of the pay-offs is not nil.'),
    item('Two hotels both spend on a food festival. It draws new guests to the town, more to one hotel than to the other.', 'other', 'zero', 'The gains differ, but both gain.'),
    item('Five telephone companies set their tariffs, and each looks at the plans of the other four.', 'many', 'zero', 'Five sides choose, so it is more than a two-person game.'),
    item('Three builders bid for the same bridge. Each must guess the bids of the other two.', 'many', 'other', 'Three sides choose. The result for each depends on all three bids.'),
    item('Four villages draw water from one canal, and each decides how much to take.', 'many', 'other', 'Four sides choose, and what is left for one depends on the others.'),
    item('Two parties and an arbitrator who can change the terms all choose their moves in a dispute.', 'many', 'zero', 'The arbitrator chooses too, so there are three players.'),
    item('A farmer decides between rice and millet. The profit depends on the rain.', 'none', 'zero', 'The rain does not think and wants nothing. This is a decision under risk or uncertainty.'),
    item('A shop decides how many umbrellas to buy. Demand depends on the weather.', 'none', 'other', 'Nobody chooses the weather in order to harm the shop.'),
    item('A workshop chooses the cheaper of two machines for a fixed yearly output.', 'none', 'other', 'Costs are known and no one else chooses.'),
    item('A hospital fixes the number of beds. The number of patients varies by chance from day to day.', 'none', 'many', 'The patients do not plan their arrivals against the hospital.'),
  ],
});

const GAMES: Fact[] = [
  fact('In a two-person zero-sum game, the gain of one player is the loss of the other.', 'In a two-person zero-sum game, both players end with a pay-off of zero.', 'The two pay-offs add up to nil. Each alone may be large.'),
  fact('A pure strategy means that a player always makes the same choice.', 'A pure strategy means that a player picks a choice by chance each time.', 'Picking by chance, in fixed shares, is a mixed strategy.'),
  fact('A player can be a whole firm, a union or a group with one aim.', 'A player must be a single person.', 'What counts is that the side acts with one aim.'),
  fact('A negative figure in the pay-off table is a loss to the row player.', 'A negative figure in the pay-off table is a loss to the column player.', 'The table is written from the side of the row player unless it says otherwise.'),
  fact('A game is called fair if its value is zero.', 'A game is called fair if both players have the same number of choices.', 'With a value of zero, neither side gains when both play well.'),
  fact('The value of a game is what the row player gains when both sides play at their best.', 'The value of a game is the highest figure in the pay-off table.', 'The other side will not let the row player have the highest figure.'),
  fact('In the usual model, both players choose at the same time.', 'In the usual model, the column player sees the choice of the row player first.', 'Neither knows the move of the other when choosing. Both know the table.'),
  fact('Game theory assumes that both players think clearly and look after their own gain.', 'Game theory assumes that the rival chooses at random.', 'This is what separates a game from a bet against chance.'),
  fact('Each player has a limited number of choices, and all of them are known.', 'Each player may invent a new choice after seeing the move of the other.', 'The table lists every choice before the play begins.'),
  fact('A game with a saddle point is also called deterministic, as each side has one fixed best choice.', 'A game with a saddle point is also called probabilistic, as each side mixes its choices.', 'Shares and chances are needed only where there is no saddle point.'),
  fact('A two-person zero-sum game is also called a rectangular game, after the shape of its table.', 'A game is called rectangular only if both players have the same number of choices.', 'The table may have any number of rows and columns.'),
  fact('One play of a game is over when each player has made a choice.', 'One play of a game is over when one player gives up.', 'The two choices together fix the pay-off.'),
];
const trueGames = factTemplate({ id: 'N07.true-about-games', conceptId: 'c1', difficulty: 'easy', about: 'games in business', facts: GAMES, hints: ['Think of two shops that share the customers of one street.'] });
const tfGames = tfTemplate({ id: 'N07.tf-games', conceptId: 'c1', difficulty: 'medium', facts: GAMES, hints: ['Test the statement on a small table with two rows and two columns.'] });

const terms = matchTemplate({
  id: 'N07.match-terms',
  conceptId: 'c4',
  difficulty: 'medium',
  intro: 'Match each term of game theory with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Begin with the term that you know best, and strike out its meaning.'],
  pairs: [
    ['Pay-off', 'What a player gains or loses for one pair of choices'],
    ['Strategy', 'The plan by which a player makes the choice'],
    ['Maximin', 'The highest of the lowest figures of the rows'],
    ['Minimax', 'The lowest of the highest figures of the columns'],
    ['Saddle point', 'A figure that is lowest in its row and highest in its column'],
    ['Value of the game', 'The gain of the row player when both sides play at their best'],
    ['Fair game', 'A game whose value is nil'],
    ['Mixed strategy', 'Using several choices in fixed shares, picked by chance'],
    ['Dominated choice', 'A choice that another one matches or beats in every case'],
    ['N-person game', 'A game with more than two players'],
  ],
});

const RULES: Fact[] = [
  fact('A row can be struck out if another row is as high or higher in every column.', 'A row can be struck out if another row is as low or lower in every column.', 'The row player wants high figures, so the lower row is of no use.'),
  fact('A column can be struck out if another column is as low or lower in every row.', 'A column can be struck out if another column is as high or higher in every row.', 'The column player pays the figures, so the higher column is the bad one.'),
  fact('A row that is higher in all columns but one does not dominate the other row.', 'A row that is higher in most columns dominates the other row.', 'The rival may choose just the one column in which it is lower.'),
  fact('After a row is struck out, a column may be dominated that was not dominated before.', 'After a row is struck out, the columns need not be compared again.', 'The columns are now compared over fewer rows.'),
  fact('A row can be struck out if the average of two other rows is as high or higher in every column.', 'A row can be struck out if it is lower than one of two other rows in each column.', 'It must lie at or below their average everywhere. To be beaten here by one row and there by the other is not enough.'),
  fact('Striking out dominated choices leaves the value of the game as it was.', 'Striking out dominated choices raises the value of the game.', 'Players at their best would not have used them, or could do as well without them.'),
  fact('Dominance can be used in games with a saddle point and in games without one.', 'Dominance can be used only in games without a saddle point.', 'With a saddle point it often leads straight to a single cell.'),
  fact('If two rows are equal in every column, one of them can be struck out.', 'If two rows are equal in every column, both must be struck out.', 'One of the two is enough, but one is needed.'),
  fact('A row is compared with a row and a column with a column.', 'A row may be compared with a column to find dominance.', 'Rows are choices of one player and columns those of the other.'),
  fact('A choice that is struck out has a share of nil in the final plan.', 'A choice that is struck out is used now and then to surprise the rival.', 'Another choice does as well or better in every case, so there is no reason to use it.'),
  fact('When a dominated line equals the better one in some places, another, equally good plan may be lost with it.', 'When a dominated line equals the better one in some places, it must stay in the table.', 'It may go, since the value stays the same. Only an equally good plan may drop out of sight.'),
];
const rules = statementsTemplate({ id: 'N07.three-statements-on-dominance', conceptId: 'c6', difficulty: 'complex', about: 'dominance in a table of the row player’s gains', facts: RULES, hints: ['The row player collects the figures, and the column player pays them.'] });

const ADVICE: Scene[] = [
  {
    stem: 'Neelam Foods finds that its game against a rival has a saddle point. The marketing head wants to try another choice “to surprise them”, while the rival stays with its best choice. What will happen?',
    correct: 'Neelam cannot gain by it, and may well lose',
    why: 'The saddle point is the highest figure of its column. As long as the rival stays in that column, every other row gives the same or less.',
    wrong: [err('Neelam gains, as the rival is not prepared', 'Took surprise for a gain.', 'Moves are made at the same time anyway. Against the rival’s best column, no row is higher than the saddle point.', true), err('Nothing changes, as the value of the game is fixed', 'Took the value for a sure result.', 'The value is reached only if both sides play their best choice.'), err('The rival loses, as its choice no longer fits', 'Exchanged the two sides.', 'What Neelam loses by its change, the rival gains.')],
  },
  {
    stem: 'A game shows gains of market share between two makers of steel cupboards. A third maker enters the market and wins customers from both. What does this mean for the old pay-off table?',
    correct: 'It no longer holds, as gains and losses do not balance',
    why: 'The table rests on two players whose gains and losses cancel out. With a third firm, both may lose at the same time.',
    wrong: [err('It holds, as the two old firms are still rivals', 'Looked only at the two old firms.', 'What one of them loses may now go to the third firm, so the figures are wrong for both.', true), err('It holds if a third row is added for the new firm', 'Took the new firm for a new choice of the first one.', 'A row is a choice of the row player. The new firm makes choices of its own.'), err('It holds, but the value must be split into three', 'Divided the value by the players.', 'The value was found for two players. With three, there is another game.')],
  },
  {
    stem: 'The table of a game was drawn up from guesses. In one cell the pay-off may be anything from 3 to 9. The saddle point lies elsewhere, in another row and another column. What follows for the firm?',
    correct: 'The best choices stay as they are, whatever this figure is',
    why: 'A saddle point depends only on its own row and its own column. A figure outside both cannot change it.',
    wrong: [err('The game cannot be solved before the figure is known', 'Took every figure for equally important.', 'The saddle point needs only its row and its column.', true), err('The value of the game lies between 3 and 9', 'Took the doubtful cell for the value.', 'The value is the figure at the saddle point.'), err('The firm should put the middle figure, 6, in the cell', 'Looked for an estimate that is not needed.', 'It does no harm, but the result is the same with 3 and with 9.')],
  },
  {
    stem: 'Two pump makers solve their game and find a value of +5 for the first firm. The second firm asks how it can bring this down to nil by a better choice from the same table. What do you answer?',
    correct: 'It cannot, if the first firm plays at its best',
    why: 'The first firm can be sure of 5 whatever the second one does. Only another table, that is new choices or other pay-offs, can change this.',
    wrong: [err('It must choose the column with the lowest figure', 'Went for the best single figure.', 'The first firm would not choose the row in which this figure stands.', true), err('It must keep its choice secret until the last day', 'Took secrecy for a gain.', 'Both choose at the same time already, and the value is still 5.'), err('It must change its choice from week to week', 'Took a mixed strategy for a way out.', 'With a saddle point, mixing cannot bring the first firm below 5.')],
  },
  {
    stem: 'A table lists the yearly profit of Hansa Tyres for its own three plans and three plans of a rival. The rival’s profit is not shown, and it is not the opposite of Hansa’s. Hansa wants to be cautious. What can it learn from the table?',
    correct: 'The plan whose lowest profit is highest, but not what the rival will do',
    why: 'Each row still shows Hansa’s worst case, so the maximin plan can be read off. The rival looks at its own profit, which is not in the table.',
    wrong: [err('Both best plans, as in every table of pay-offs', 'Took the table for a zero-sum game.', 'The rival does not lose what Hansa gains, so it will not simply choose the lowest column.', true), err('Nothing at all, as only zero-sum tables have a use', 'Threw the table away.', 'The worst case of each plan can still be compared.'), err('The rival’s plan, but not a plan for Hansa', 'Exchanged the two sides.', 'It is the rival’s profit that is missing.')],
  },
  {
    stem: 'A manager solves a game and finds two saddle points, in different rows. The manager thinks that this must be a mistake. What is right?',
    correct: 'It can happen, and both have the same value',
    why: 'All saddle points of a table show the same figure. Either row may be chosen.',
    wrong: [err('It is a mistake, as there is only one value', 'Took one value for one saddle point.', 'There is one value, but it may stand in more than one cell.', true), err('It can happen, and the higher of the two values counts', 'Expected two different values.', 'Two saddle points always show the same figure.'), err('It means that the firm must mix the two rows', 'Took it for a game without a saddle point.', 'Mixing is allowed but not needed. Each of the rows alone gives the value.')],
  },
  {
    stem: 'Two firms that sell bottled gas meet in secret and agree on their prices. What does this do to the solution that game theory gave?',
    correct: 'It loses its basis, as the players no longer choose alone',
    why: 'The model assumes that each side chooses by itself, without talks. Such an agreement may also be against competition law.',
    wrong: [err('It becomes safer, as both now know the moves', 'Took the talks for better information.', 'The model assumes that no such talks take place. The two may even gain together at the cost of their customers.', true), err('It stays right, as the pay-off table is the same', 'Looked only at the figures.', 'The figures may be the same, but the solution assumed that each side works against the other.'), err('It turns into a game with a value of nil', 'Took an agreement for a fair game.', 'A fair game has a value of nil because of its table, not because of talks.')],
  },
  {
    stem: 'Before a tender, Trishul Steel lists six choices for itself and eight for its rival. Many cells are guesses. Which weakness of game theory shows here?',
    correct: 'Pay-offs, above all those that depend on the rival, are seldom known',
    why: 'The solution is only as good as the table. In practice a firm hardly knows its own figures, and still less the results of the rival’s moves.',
    wrong: [err('A table may not have more rows or columns than three', 'Thought of the size of school examples.', 'Any finite number of choices is allowed. A large table only needs more work.', true), err('The number of choices must be the same for both sides', 'Expected a square table.', 'Six rows and eight columns are allowed.'), err('A saddle point can no longer be found with so many cells', 'Took size for an obstacle.', 'The lowest figure of each row and the highest of each column can be found in any table.')],
  },
  {
    stem: 'Two sweet shops each hold half of a town’s customers. A table shows the share of the first shop, in per cent, for each pair of choices. A trainee says: “All figures are positive, so this is not a zero-sum game.” What is right?',
    correct: 'It can be treated as one, as the two shares always add up to 100',
    why: 'If the first shop has 55%, the other has 45%. Measured from 50 each, the gain of one is the loss of the other. Best choices are the same in both tables.',
    wrong: [err('The trainee is right, as a zero-sum table has negative figures', 'Judged by the signs.', 'A constant can be added to every cell without a change in the best choices.', true), err('It can be treated as one only if the first shop has less than 50%', 'Judged by the size of the share.', 'What matters is that the two shares add up to a fixed total.'), err('It is not one, as customers can go to both shops', 'Changed the facts of the case.', 'The table gives shares of the customers, which add up to 100.')],
  },
  {
    stem: 'Gulmohar Hotels plays the row with the highest figure of the whole table, 14. The lowest figure of this row is −9. Its maximin row has 3 as its lowest figure. What do you tell the hotel?',
    correct: 'It hopes for 14, but a clever rival can hold it to −9',
    why: 'The rival chooses the column. It will not choose the one in which it loses 14, as it can gain 9 in another.',
    wrong: [err('It gains 14, as it can choose its row freely', 'Forgot that the rival chooses the column.', 'A row does not fix the pay-off. The column of the rival does the rest.', true), err('It gains 2.5 on average, half of 14 and −9', 'Took the rival’s move for a toss of a coin.', 'The rival does not choose by chance, but in its own interest.'), err('It is right, as 14 is more than the 3 of the other row', 'Compared the best case of one row with the worst case of the other.', 'Compare the lowest figures: −9 against 3.')],
  },
  {
    stem: 'A union and the management of a mill settle a wage rise. The table shows the extra cost to the mill, with the choices of the management in the rows. A clerk looks for the highest row minimum to find the management’s choice. What is wrong?',
    correct: 'The rows pay here, so the management needs the lowest row maximum',
    why: 'The figures are costs of the row side. Its worst case in each row is the highest figure, and it takes the row in which this is lowest.',
    wrong: [err('Nothing, as the row player always uses maximin', 'Went by the place in the table and not by who gains.', 'Maximin is for the side that collects the figures. Here the rows pay them.', true), err('The clerk should have added up each row and taken the lowest total', 'Went by totals.', 'A low total may hide one very high cost, and the union would aim for it.'), err('A wage dispute cannot be a game, as the union does not sell', 'Took rivals in a market for the only players.', 'Any two sides with opposite interests can be players.')],
  },
  {
    stem: 'In a two-person zero-sum game the row firm writes the table again, with 10 added to every pay-off. How do the best choices and the value change?',
    correct: 'The choices stay, and the value rises by 10',
    why: 'All figures move up alike, so the lowest of a row and the highest of a column stand where they stood. Only the value moves with them.',
    wrong: [err('The choices stay, and so does the value', 'Forgot that the figures have moved.', 'The figure at the solution is now higher by 10.', true), err('Both change, as this is a new game', 'Took new figures for a new order.', 'The order of the figures is the same, and with it the best choices.'), err('The choices change, and the value stays', 'Turned the effect round.', 'It is just the other way about.')],
  },
];
const advice = sceneTemplate({ id: 'N07.advice-on-a-game', conceptId: 'c7', difficulty: 'medium', scenes: ADVICE, hints: ['Who chooses the row, who chooses the column, and who gets the figure?'] });

export const wordTemplates: Template[] = [kinds, trueGames, tfGames, terms, rules, advice].map((t) => twoMarks(t as Template));
