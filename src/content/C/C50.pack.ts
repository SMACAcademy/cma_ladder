/**
 * C50 Decisions under certainty and uncertainty: the topic pack. Choices, events and payoff tables; the careful and
 * the bold rule, equal weights, a weight for hope, regret; and what each rule leaves out.
 */
import { averages, best, greatestRegret, hurwicz, regrets, stockPayoff, worst } from '@/engine/costing/decisions';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C50';

const concepts: Concept[] = [
  { id: 'c1', title: 'Certainty, risk and uncertainty', oneLiner: 'One known outcome; several with known chances; or several whose chances nobody can state.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Building a payoff table', oneLiner: 'Rows for the choices, columns for the events, and in each cell what this choice brings if that event comes.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The careful and the bold rule', oneLiner: 'Maximin takes the best of the worst payoffs, maximax the best of the best; for costs the careful rule is minimax.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Equal weights, or a weight for hope', oneLiner: 'Laplace averages all payoffs of a row; Hurwicz weighs its best against its worst.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Regret: what might be missed', oneLiner: 'Best payoff of the event less the payoff received; choose the row whose greatest regret is smallest.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Choosing among the rules', oneLiner: 'The rules stand for attitudes, so they may disagree; a dominated choice can be dropped under all of them.', links: ['c3', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Utsav Caterers: size of the hall against the number of guests, profit in ₹ thousand. */
export const HALLS = ['Large hall', 'Medium hall', 'Small hall'] as const;
export const GUESTS = ['Few guests', 'Usual guests', 'Many guests'] as const;
export const PAYOFFS = [[-20, 40, 120], [10, 65, 75], [30, 35, 40]] as const;
export const HOPE = 0.6;
const round = (x: number) => Math.round(x * 100) / 100;
export const RESULTS = {
  worst: worst(PAYOFFS), best: best(PAYOFFS), average: averages(PAYOFFS).map(round), hurwicz: hurwicz(PAYOFFS, HOPE).map(round),
  regrets: regrets(PAYOFFS), greatest: greatestRegret(PAYOFFS),
};
const show = (x: number) => (x < 0 ? `−${-x}` : String(x));
/** A stall that buys 40 or 60 cakes at ₹ 30 and sells them at ₹ 50; the rest go for ₹ 10. */
export const CAKES = [40, 60].map((stock) => [40, 60].map((demand) => stockPayoff({ price: 50, cost: 30, salvage: 10, stock, demand })));
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Utsav Caterers learns of a fourth choice: a garden that brings ₹ 32 thousand whatever the number of guests. What does the maximin rule choose now?',
    hints: ['What is the worst payoff of the garden?'],
    working: 'Worst payoffs: large −20, medium 10, small 30, garden 32.',
    explanation: 'The garden. It guarantees 32, against 30 for the small hall.',
    choices: [
      ['Still the small hall, as it may bring 40', 'Looked at the best payoff.', 'Maximin compares only the worst: 30 for the small hall and 32 for the garden.', 'key'],
      ['The large hall, as it may bring 120', 'Used the maximax rule.', 'A careful person looks at the loss of 20 there.'],
      'The garden, as it brings at least 32',
      ['The medium hall, as its average is highest', 'Used the Laplace rule.', 'Maximin does not work with averages.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Suppose the large hall were not on offer at all. What would the minimax regret rule choose between the medium and the small hall?',
    conventions: ['Profits in ₹ thousand: medium hall 10, 65, 75; small hall 30, 35, 40.'],
    hints: ['Find the best payoff of each column again. The 120 is gone.'],
    working: 'Best of each event: 30, 65, 75. Regrets of the medium hall: 20, 0, 0. Regrets of the small hall: 0, 30, 35.',
    explanation: 'The medium hall, with a greatest regret of 20 against 35.',
    choices: [
      ['The small hall, as its regret with few guests is nil', 'Looked at one event only.', 'With many guests it misses 35.', 'key'],
      'The medium hall, with a greatest regret of 20',
      ['The medium hall, with a greatest regret of 45', 'Kept the payoff of 120 from the large hall.', 'Without that hall the best possible with many guests is 75.'],
      ['Both alike, as each has a regret of nil somewhere', 'Compared the smallest regrets.', 'The rule compares the greatest ones.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Deciding without knowing**',
      'You leave the house in the morning. Umbrella or not? If it rains, the umbrella is worth a lot. If the sun shines, you carry it for nothing. Managers face the same kind of question with more money at stake. It always has three parts:',
      '',
      '- **choices** (acts), which are in our hands,',
      '- **events** (states of nature), which are not,',
      '- a **payoff** for each pair of choice and event.',
      '',
      '**What do we know about the events?**',
      '- **Certainty**: each choice has one known outcome. Work out all of them and take the best.',
      '- **Risk**: several outcomes, with known probabilities. The next topic deals with it.',
      '- **Uncertainty**: several outcomes, and nobody can say how likely each is. This is our subject here.',
      '',
      'If the outcome depends on a rival who thinks too, that is a matter for the theory of games.',
      '',
      '**The payoff table.** Give each choice a row and each event a column. A trader who buys 60 cakes at ₹ 30, sells them at ₹ 50 and lets the rest go for ₹ 10 earns on a day with a demand of 40: 40 × ₹ 50 + 20 × ₹ 10 − 60 × ₹ 30 = ₹ 400. With 40 cakes the profit would have been ₹ 800.',
      '',
      '**First clean the table.** If one row is never better than another and at least once worse, it is **dominated**. Strike it out.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: which hall?',
    md: [
      'Utsav Caterers must book a hall for a food festival today. How many guests will come is not known, and there is no basis for probabilities. The table gives the profit in ₹ thousand.',
      '',
      '**Maximin** (careful, linked with the name of Wald): worst payoffs −20, 10, 30. The highest is 30, so **small hall**.',
      '',
      '**Maximax** (bold): best payoffs 120, 75, 40. The highest is 120, so **large hall**.',
      '',
      `**Laplace** (equal weights): averages ${RESULTS.average.join(', ')}. The highest is 50, so **medium hall**.`,
      '',
      '**Hurwicz** (a weight for hope) with a coefficient of optimism of 0.6: large 0.6 × 120 + 0.4 × (−20) = 64; medium 0.6 × 75 + 0.4 × 10 = 49; small 0.6 × 40 + 0.4 × 30 = 36. The highest is 64, so **large hall**.',
    ].join('\n'),
    table: { caption: 'Profit (₹ thousand)', head: ['Choice', ...GUESTS], rows: HALLS.map((h, i) => [h, ...PAYOFFS[i]!.map(show)]) },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Minimax regret (Savage)',
    steps: [
      { title: 'Best of each column', md: 'Few guests 30, usual 65, many 120. This is the best anyone could have done if the event had been known.' },
      { title: 'Regret of each cell', md: 'Best of the column − payoff. For the large hall: 30 − (−20) = **50**, 65 − 40 = **25**, 120 − 120 = **0**. Medium hall: 20, 0, 45. Small hall: 0, 30, 80.' },
      { title: 'Greatest regret of each row', md: 'Large 50, medium 45, small 80.' },
      { title: 'Choose the smallest', md: '45, so **medium hall**. Whatever comes, at most ₹ 45 thousand will have been missed.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do the rules disagree?**',
      'They answer different questions. Maximin asks what is guaranteed. Maximax asks how much is possible. Laplace asks what comes out on average if all events are alike. Hurwicz mixes hope and fear in a stated proportion. Minimax regret asks how much we may have to reproach ourselves for afterwards.',
      '',
      'None of them is the right one in itself. A firm that a loss would ruin has good reason to be careful. A firm with ample reserves can afford to look at averages.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The rules side by side',
      head: ['Rule', 'With profits', 'With costs', 'What it ignores'],
      rows: [
        ['Careful', 'Maximin: highest of the lowest payoffs', 'Minimax: lowest of the highest costs', 'All payoffs but the worst'],
        ['Bold', 'Maximax: highest of the highest payoffs', 'Minimin: lowest of the lowest costs', 'All payoffs but the best'],
        ['Laplace', 'Highest plain average', 'Lowest plain average', 'That some events may be likelier'],
        ['Hurwicz', 'a × best + (1 − a) × worst, highest', 'Best is the lowest cost, worst the highest; take the lowest result', 'Payoffs between the extremes'],
        ['Minimax regret', 'Column best − payoff', 'Cost − lowest cost of the column', 'The size of the payoffs themselves'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Take care**',
      '- **Costs turn the rules round.** Read the caption of the table before you begin.',
      '- **The coefficient of optimism is the weight of the best payoff.** Some questions give the weight of pessimism. Then the best payoff gets the rest.',
      '- **Regret goes down the column**, never along the row, and it is never below nil.',
      '- **Regret depends on the list of choices.** If one is dropped, even one that nobody wanted, work out the regrets again.',
      '- **Laplace depends on the list of events.** If one event is split in two, it gets a double weight.',
      '- If sound probabilities can be had, use them. A rule for uncertainty throws such knowledge away.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Certainty', 'Each choice has one outcome, and it is known. Work out all and take the best.', 'Three machines for an order of fixed size.', 'Using a rule for uncertainty where nothing is uncertain.'),
  card('c1', 'Risk and uncertainty', 'Under risk the probabilities of the events are known. Under uncertainty they are not.', 'Demand noted on 300 days: risk. A product of a new kind: uncertainty.', 'Using the two words for the same thing.'),
  card('c1', 'Choice and event', 'A choice is made by us. An event comes from outside and cannot be controlled.', 'Hall: choice. Number of guests: event.', 'Putting events in the list of choices.'),
  card('c2', 'Payoff table', 'Rows for choices, columns for events, and in each cell the result of the pair.', 'Large hall, few guests: −20.', 'Mixing profits and costs in one table.'),
  card('c2', 'Payoff of a stock', 'Sold × price + left over × what it still brings − bought × cost.', '40 × ₹ 50 + 20 × ₹ 10 − 60 × ₹ 30 = ₹ 400.', 'Selling more than is demanded or in stock.'),
  card('c2', 'Dominated choice', 'It is never better than another one and at least once worse. Strike it out.', '20, 40, 45 against 30, 40, 50.', 'Striking out a row that is better in one event.'),
  card('c3', 'Maximin', 'Lowest payoff of each row, then the highest of these.', '−20, 10, 30: take 30.', 'Taking the lowest of the highest payoffs.'),
  card('c3', 'Maximax', 'Highest payoff of each row, then the highest of these.', '120, 75, 40: take 120.', 'Overlooking the losses in the same row.'),
  card('c3', 'Careful rule for costs', 'Minimax: highest cost of each row, then the lowest of these.', '160, 130, 125: take 125.', 'Using maximin on a table of costs.'),
  card('c4', 'Laplace', 'All events count alike, so take the row with the highest plain average.', '(10 + 65 + 75) ÷ 3 = 50.', 'Giving the best event a greater weight.'),
  card('c4', 'Hurwicz', 'a × best payoff + (1 − a) × worst payoff, where a is the coefficient of optimism.', '0.6 × 120 + 0.4 × (−20) = 64.', 'Giving a to the worst payoff.'),
  card('c4', 'Hurwicz at its ends', 'With a = 1 it is maximax, with a = 0 it is maximin.', 'a = 0: only the worst payoff counts.', 'Thinking that a = 0.5 gives Laplace.'),
  card('c5', 'Regret', 'Best payoff of the event − payoff received. Also called opportunity loss.', '30 − (−20) = 50.', 'Comparing along the row.'),
  card('c5', 'Minimax regret', 'Greatest regret of each row, then the smallest of these.', '50, 45, 80: take 45.', 'Taking the largest of the greatest regrets.'),
  card('c5', 'Regret with costs', 'Cost − lowest cost of the column.', 'Costs 100, 60, 75: regrets 40, 0, 15.', 'Subtracting from the highest cost.'),
  card('c6', 'Why the rules disagree', 'Each stands for an attitude: safety, hope, equal treatment, a mixture, or fear of missing something.', 'Small, large and medium hall from one table.', 'Looking for the one correct rule.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Three plans have these yearly **costs** in ₹ thousand: P 40, 90, 100; Q 60, 65, 85; R 70, 72, 74. The board uses the Hurwicz rule with a coefficient of optimism of 0.5. Which plan does it take?',
    hints: ['With costs, which figure of a row is the best one?', 'Weigh the lowest and the highest cost, then look for the lowest result.'],
    working: 'P: 0.5 × 40 + 0.5 × 100 = 70. Q: 0.5 × 60 + 0.5 × 85 = 72.5. R: 0.5 × 70 + 0.5 × 74 = 72.',
    explanation: 'Plan P, with 70. The best outcome of a cost is the lowest one, and so is the best result.',
    choices: [
      'Plan P, with a weighed cost of 70',
      ['Plan Q, with a weighed cost of 72.5', 'Took the highest result, as with profits.', 'These are costs, so the lowest result wins.', 'key'],
      ['Plan Q, with an average cost of 70', 'Used the plain average of all three figures.', 'That is Laplace. Hurwicz leaves out the figure in the middle.'],
      ['Plan R, with a greatest cost of 74', 'Used the careful rule for costs.', 'Hurwicz also gives weight to the lowest cost.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A shop has written down for 200 days how many loaves were asked for. Its owner orders tomorrow’s bread. Under which condition is this decision made?',
    hints: ['Can a probability be given for each number of loaves?'],
    working: 'The notes show how often each demand came. These frequencies serve as probabilities.',
    explanation: 'Under risk: tomorrow’s demand is open, but its chances are known.',
    choices: [
      ['Certainty, as 200 days are a long record', 'Took known chances for a known result.', 'Nobody knows how many loaves will be asked for tomorrow.', 'key'],
      ['Uncertainty, as tomorrow’s demand is not known', 'Overlooked the record.', 'It is not known, but probabilities can be given.'],
      'Risk, as the notes give probabilities',
      ['Conflict, as other shops sell bread too', 'Brought in a rival.', 'Nobody answers the move of this shop here.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'The regrets of plan X are 0, 30 and 45, those of plan Y 25, 0 and 0. In event 2 plan Y pays 80, and in event 3 it pays 100. What does plan X pay in events 2 and 3?',
    conventions: ['X and Y are the only plans. All figures are profits in ₹ thousand.'],
    hints: ['A regret of nil marks the best payoff of the column.'],
    working: 'Event 2: best 80, so X pays 80 − 30 = 50. Event 3: best 100, so X pays 100 − 45 = 55.',
    explanation: 'X pays 50 and 55. A regret table can be turned back into payoffs if the best payoff of each column is known.',
    choices: [
      ['110 and 145', 'Added the regrets.', 'X pays less than the best plan, by the amount of its regret.', 'key'],
      ['30 and 45', 'Took the regrets as payoffs.', 'They are the distance from the best payoff.'],
      ['55 and 100', 'Took the regrets along the row.', 'Each regret belongs to the best payoff of its own column.'],
      '50 and 55',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A stall pays ₹ 40 for a garland and sells it at ₹ 70. For each garland left over it has to pay ₹ 5 to have it taken away. It bought 50, and only 30 were asked for. What is the result of the day?',
    hints: ['Left over garlands bring nothing. They even cost something more.'],
    working: '30 × ₹ 70 = ₹ 2,100. Less 50 × ₹ 40 = ₹ 2,000 and 20 × ₹ 5 = ₹ 100.',
    explanation: 'Nil. The profit of ₹ 900 on 30 garlands is eaten up by 20 × ₹ 45 on those left over.',
    choices: [
      ['A profit of ₹ 900', 'Forgot the garlands that were left over.', 'They were paid for and removed at a cost.', 'key'],
      ['A profit of ₹ 100', 'Left out the cost of removal.', '20 garlands cost ₹ 5 each to take away.'],
      'Neither profit nor loss',
      ['A profit of ₹ 200', 'Added ₹ 5 for each garland left over.', 'The ₹ 5 is paid, not received.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A consultant writes: “Maximin gave plan A and maximax gave plan B. One of the two workings must be wrong.” What is the best answer?',
    hints: ['Do both rules look at the same figures?'],
    working: 'One rule compares the worst payoffs, the other the best.',
    explanation: 'Both can be right. They look at different figures, because they stand for different attitudes.',
    choices: [
      ['Right: sound rules lead to one choice', 'Expected all rules to agree.', 'They would agree only if one plan had both the best floor and the best ceiling.', 'key'],
      'Wrong: the rules look at different payoffs',
      ['Right: maximax is not meant for profits', 'Mixed up profits and costs.', 'Maximax is made for profits. For costs it becomes minimin.'],
      ['Wrong: the plan between the two should be taken', 'Looked for a compromise.', 'Neither rule says so, and there need not be such a plan.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: choosing when nobody knows'),
  cardsLevel(T, 2, 'Cards: tables, rules and regret'),
  questionLevel(T, 3, 'recognition', 'Know the rules', 10, 0.8, {
    templateIds: ['C50.certainty-risk-or-uncertainty', 'C50.true-rules-for-uncertainty', 'C50.match-rules-and-ideas', 'C50.tf-careful-and-bold-rules', 'C50.rule-that-fits-the-person'],
  }),
  questionLevel(T, 4, 'practice', 'First choices', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 5, 'guided', 'Weights and regret, step by step', 8, 0.7, {
    templateIds: ['C50.choice-when-all-events-count-alike', 'C50.choice-with-a-weight-for-hope', 'C50.regret-of-one-choice-in-one-event', 'C50.most-that-can-be-missed'],
    handwrittenIds: hwIds(T, 4),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Payoffs, costs and weights', 10, 0.7, {
    templateIds: ['C50.cheapest-way-at-a-known-output', 'C50.careful-choice-from-a-table-of-costs', 'C50.choice-with-a-weight-for-hope', 'C50.profit-when-stock-meets-demand', 'C50.tf-careful-and-bold-rules'],
  }),
  questionLevel(T, 7, 'medium', 'Regret and the choice of a rule', 10, 0.7, {
    templateIds: ['C50.most-that-can-be-missed', 'C50.three-statements-on-regret', 'C50.rule-that-fits-the-person', 'C50.choice-with-the-least-regret', 'C50.match-rules-and-ideas'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Choice (act)', definition: 'One of the courses open to the person who decides.' },
  { term: 'Event (state of nature)', definition: 'Something that may happen and that the person who decides cannot control.' },
  { term: 'Payoff', definition: 'The result, in profit or cost, of one choice when one event comes.' },
  { term: 'Decision under uncertainty', definition: 'A decision whose events can be listed, while their probabilities cannot be stated.' },
  { term: 'Dominated choice', definition: 'A choice that is never better than another one and at least once worse.' },
  { term: 'Maximin', definition: 'The rule that takes the choice with the highest worst payoff.' },
  { term: 'Maximax', definition: 'The rule that takes the choice with the highest best payoff.' },
  { term: 'Laplace rule', definition: 'The rule that treats all events as equally likely and compares plain averages.' },
  { term: 'Hurwicz rule', definition: 'The rule that weighs the best and the worst payoff of each choice by a coefficient of optimism.' },
  { term: 'Coefficient of optimism', definition: 'The weight, between 0 and 1, that the Hurwicz rule gives to the best payoff.' },
  { term: 'Regret (opportunity loss)', definition: 'The best payoff possible in an event less the payoff received.' },
  { term: 'Minimax regret', definition: 'The rule that takes the choice whose greatest regret is smallest.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M10',
    unitTitle: 'Decision theory',
    title: 'Decisions under certainty and uncertainty',
    summary:
      'How a decision is laid out in choices, events and payoffs; certainty, risk and uncertainty; the maximin, maximax, Laplace, Hurwicz and minimax regret rules, for profits and for costs; and what each rule leaves out.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
