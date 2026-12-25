/**
 * D07 Data analysis and data mining: the topic pack, a theory topic with small figures. The steps of analytics and what it
 * brings, the four steps of data mining, association rules, trees, networks, nearest neighbours, and uses in finance.
 */
import { toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'D07';

const concepts: Concept[] = [
  { id: 'c1', title: 'Data analytics and its steps', oneLiner: 'Group, collect, organise, clean, and choose the kind of analysis.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'What analytics brings', oneLiner: 'Better decisions, more efficient work, better service.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Data mining in four steps', oneLiner: 'Objective, preparation, mining, evaluation and use.', links: ['c1', 'c4', 'c7'] },
  { id: 'c4', title: 'Association rules', oneLiner: 'What goes together: support, confidence and lift.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Trees and neural networks', oneLiner: 'A chain of questions, or layers of weighted sums.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Nearest neighbours', oneLiner: 'A new case is treated like the known cases closest to it.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Uses in finance, and limits', oneLiner: 'Crime, credit, marketing, data stores. A finding still has to be judged.', links: ['c2', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

/** Bills of a tea shop: all, with tea, with biscuits, with both, and with a carrier bag. */
export const BILLS = { all: 1000, tea: 400, biscuits: 300, both: 180, bags: 900, teaAndBag: 360 } as const;
export const support = (100 * BILLS.both) / BILLS.all;
export const confidence = (100 * BILLS.both) / BILLS.tea;
export const lift = confidence / ((100 * BILLS.biscuits) / BILLS.all);
export const bagConfidence = (100 * BILLS.teaAndBag) / BILLS.tea;
export const bagLift = bagConfidence / ((100 * BILLS.bags) / BILLS.all);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A team starts mining with great zeal. After weeks, a manager asks what the firm wants to find out. Nobody can say. Which step has been left out?',
    hints: ['What comes before the first look at the data?'],
    working: 'Data mining begins with the business objective. It decides which data are needed and which findings matter.',
    explanation: 'The first step, setting the business objective, has been left out.',
    choices: [
      ['Preparing the data', 'Named the second step.', 'Data can be prepared well only when the question is known.', 'key'],
      'Setting the business objective',
      ['Building the model', 'Named the third step.', 'This is what the team has been doing for weeks.'],
      ['Using the results', 'Named the last step.', 'There can be no useful results without a question.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A rule says, “Whoever buys soap also buys a carrier bag”, with a confidence of 80%. In all bills together, 80% contain a bag. What does the rule tell the shop?',
    hints: ['Do soap buyers differ from the others?'],
    working: 'Lift = 80% ÷ 80% = 1. Soap buyers take a bag as often as everybody else.',
    explanation: 'Nothing new: the lift is 1, so soap buyers take bags as often as everybody else.',
    choices: [
      ['Soap sells bags, since 80% is a high figure', 'Judged by the confidence alone.', 'All other buyers take a bag just as often.', 'key'],
      ['Soap buyers take fewer bags than other people', 'Misread the figures.', 'Both figures are 80%.'],
      'Nothing new, as soap buyers are like all others',
      ['Eight of ten bags are sold to soap buyers', 'Turned the rule round.', 'The confidence starts from the bills with soap, not from those with a bag.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From raw data to a conclusion**',
      '**Data analytics** examines raw data in order to draw conclusions from them. The usual steps are:',
      '- Settle how the data will be **grouped**, such as by age, income or town.',
      '- **Collect** them from tills, web pages, staff or public sources.',
      '- **Organise** them, for example in a spreadsheet.',
      '- **Clean** them of double entries, gaps and errors.',
      '- Choose the **kind of analysis**: what happened, why, what may come, or what to do. The next topic is about these four.',
      '',
      'Some texts clean before they organise. What matters is that both are done before the analysis.',
      '',
      '**What it brings**',
      'It leads to **better decisions**, since guesses give way to facts. Work gets **more efficient**. Customers, staff and others get **better service**, as offers fit them. It does not remove all doubt, for it rests on past data.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Data mining**',
      '**Data mining** looks for patterns in large sets of data. It is also called **knowledge discovery in data** (KDD). It can describe the data at hand or predict new cases. It has four steps:',
      '- **Set the business objective**, managers and analysts together. This is often the hardest step.',
      '- **Prepare the data**: pick what matters, clean it, and keep only the useful features.',
      '- **Build the model and mine for patterns**.',
      '- **Evaluate the results and use them**. A finding should be valid, new, useful and easy to understand.',
      '',
      'If the results of old cases are known, a program can learn to **classify** new ones or to forecast a figure. If not, it can form groups of like cases, which is **clustering**.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Four techniques of data mining, and clustering',
      head: ['Technique', 'Idea', 'Example'],
      rows: [
        ['Association rules', 'Which things occur together?', 'Tea and biscuits on one bill'],
        ['Decision tree', 'A chain of questions leads to a class or a figure', 'Income? Late payments? Approve'],
        ['Neural network', 'Layers of nodes add up weighted inputs; the weights are learnt', 'Reading cheques'],
        ['K-nearest neighbour', 'The k closest known cases vote', 'Rating a new borrower'],
        ['Clustering', 'Groups of like cases without given labels', 'Kinds of customers'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: tea and biscuits',
    md: [
      `Of ${BILLS.all.toLocaleString('en-IN')} bills, ${BILLS.tea} contain tea, ${BILLS.biscuits} contain biscuits, and ${BILLS.both} contain both. The rule is “whoever buys tea also buys biscuits”.`,
      '',
      `- **Support**: ${BILLS.both} ÷ ${BILLS.all.toLocaleString('en-IN')} = **${support}%** of all bills contain both.`,
      `- **Confidence**: ${BILLS.both} ÷ ${BILLS.tea} = **${confidence}%** of the bills with tea also contain biscuits.`,
      `- **Lift**: ${confidence}% ÷ ${(100 * BILLS.biscuits) / BILLS.all}% = **${lift}**. Tea buyers take biscuits one and a half times as often as buyers in general.`,
      '',
      `Now a carrier bag: ${BILLS.bags} of all bills have one, and ${BILLS.teaAndBag} of the bills with tea. The confidence is ${bagConfidence}%, twice as high as before. Yet the lift is ${bagConfidence} ÷ 90 = ${bagLift}. The rule tells nothing, since everybody takes a bag.`,
    ].join('\n'),
    table: {
      caption: 'Two rules compared',
      head: ['Rule', 'Support', 'Confidence', 'Lift'],
      rows: [
        ['Tea, then biscuits', `${support}%`, `${confidence}%`, toDecimals(lift, 2)],
        ['Tea, then a bag', `${(100 * BILLS.teaAndBag) / BILLS.all}%`, `${bagConfidence}%`, toDecimals(bagLift, 2)],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**How the other techniques work**',
      '- **Tree**: begin at the first question and follow the branches. Each result can be explained. With too many branches it follows chance details.',
      '- **Neural network**: a node multiplies each input by its weight, adds up, and adds a **bias**. If the result is high enough, it passes a signal on. The network learns by shifting its weights so that the error gets smaller. Its results are hard to explain.',
      '- **K-nearest neighbour**: measure the distance to all known cases, often the **Euclidean distance**. With differences of 3 and 4 it is √(9 + 16) = 5. Then the k closest vote. For a figure, take their average. Bring all features to a like scale first.',
      '',
      '**Uses in finance and management**',
      '- Finding signs of **money laundering** and other financial crime.',
      '- Judging whether a **loan** will be repaid, and setting credit policy.',
      '- **Target marketing**: offers for those whom they suit.',
      '- Planning a **data warehouse**, so that large amounts can be studied.',
      '',
      'A sign is not a proof. A model that fits the old cases perfectly may fail on new ones, which is called **overfitting**. So test it on data it has not seen. A model also learns the unfairness in its examples.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why must a pattern be tested on other data?**',
      'Look long enough at anything, and you will find a pattern. Toss ten coins for each of a thousand people, and one of them will probably get ten heads. That person has no special gift.',
      '',
      'A program that compares thousands of features finds such “gifts” by the dozen. In the data in which they were found, they look perfect. Only fresh data can tell chance from knowledge: what was chance does not come again, and what was real does.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Data analytics', 'Examining raw data in order to draw conclusions from them.', 'Why did returns rise in the south?', 'Taking the storing of data for analytics.'),
  card('c1', 'Steps of data analytics', 'Settle the grouping, collect, organise, clean, choose the kind of analysis.', 'By age and town; from the tills; into a spreadsheet.', 'Analysing before the data are clean.'),
  card('c2', 'Three benefits of analytics', 'Better decisions, more efficient work, better service to customers and others.', 'Fewer letters, sent to likely buyers.', 'Believing that all doubt is gone.'),
  card('c2', 'Cost for each buyer', 'Cost of all offers ÷ number of buyers.', '10,000 letters at ₹ 6 and 600 buyers: ₹ 100.', 'Comparing the number of letters only.'),
  card('c3', 'Data mining', 'Searching large sets of data for patterns. Also called knowledge discovery in data.', 'Which customers are about to leave?', 'Mistaking it for collecting data.'),
  card('c3', 'Four steps of data mining', 'Objective, preparation, model and mining, evaluation and use.', 'Fewer lost customers; clean records; a model; a new offer.', 'Starting with the program.'),
  card('c3', 'What makes a finding good?', 'It is valid, new, useful and easy to understand.', 'Bread with milk: valid, but not new.', 'Taking each printed pattern for a discovery.'),
  card('c4', 'Support', 'Bills with both ÷ all bills.', '180 of 1,000: 18%.', 'Dividing by the bills with the first item.'),
  card('c4', 'Confidence of “A, then B”', 'Bills with both ÷ bills with A.', '180 of 400: 45%.', 'Dividing by the bills with B, which is the opposite rule.'),
  card('c4', 'Lift', 'Confidence ÷ share of B in all bills. Above 1: together more often than by chance.', '45% ÷ 30% = 1.5.', 'Trusting a high confidence when nearly all buy B.'),
  card('c5', 'Decision tree', 'A chain of questions whose branches lead to a class or a figure.', 'Income? Late payments? Approve.', 'Growing it until it fits each old case.'),
  card('c5', 'What does a node of a neural network do?', 'It adds up weighted inputs and a bias, and passes a signal on if the result is high enough.', '5 × 0.4 + 6 × 0.5 − 1 = 4.', 'Forgetting the bias.'),
  card('c5', 'How does a neural network learn?', 'It shifts its weights so that its errors on known examples get smaller.', 'Thousands of cheques that have been read before.', 'Thinking that somebody writes the rules into it.'),
  card('c6', 'K-nearest neighbour', 'A new case gets the most common class, or the average, of the k closest known cases.', 'k = 3: two “pays on time”, one “late”: on time.', 'Letting all known cases vote.'),
  card('c6', 'Euclidean distance', 'The root of the sum of the squared differences.', 'Differences 6 and 8: √100 = 10.', 'Adding the differences: 14.'),
  card('c6', 'Why bring features to a like scale?', 'Otherwise the feature with the largest numbers rules the distance.', 'Rupees would drown years.', 'Mixing ₹ 5,000 with 30 years.'),
  card('c7', 'Four uses in finance and management', 'Financial crime, loans and credit policy, target marketing, planning a data warehouse.', 'Many deposits just below a limit.', 'Treating a sign as a proof of guilt.'),
  card('c7', 'Overfitting', 'A model has learnt the old cases with their chance details, and fails on new ones.', 'No mistake on old loans, 40% on new ones.', 'Judging a model by the cases it learnt from.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'An analyst has collected and cleaned data, and drawn a splendid forecast of next year’s sales. The manager had asked why this year’s sales had fallen. What went wrong?',
    hints: ['Which question did the analysis answer?'],
    working: 'The manager asked “why”. A forecast answers “what may come”. The kind of analysis has to fit the question.',
    explanation: 'The wrong kind of analysis was chosen: a forecast does not tell why something happened.',
    choices: [
      ['The data had not been cleaned enough', 'Blamed the data.', 'The data were clean. They were used for another question.', 'key'],
      ['The forecast should have been for two years', 'Wanted more of the same.', 'Two years ahead still do not explain the past.'],
      'The kind of analysis does not fit the question',
      ['Nothing, since a forecast is of use to anybody', 'Accepted another answer.', 'The manager still does not know why sales fell.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Of 2,000 bills, 100 contain a camera, 400 contain batteries, and 60 contain both. The shop wants to hang one of the two beside the other. Which rule is the stronger one, “camera, then batteries” or “batteries, then camera”?',
    hints: ['Work out both confidences.'],
    working: 'Camera, then batteries: 60 ÷ 100 = 60%. Batteries, then camera: 60 ÷ 400 = 15%.',
    explanation: '“Camera, then batteries”, with 60% against 15%. So batteries belong beside the cameras.',
    choices: [
      ['Both alike, since 60 bills contain both', 'Compared the support.', 'The support is the same for both, 3%. The confidence is not.', 'key'],
      ['“Batteries, then camera”, since 400 is more than 100', 'Went by the number of bills.', 'Only 60 of these 400 bills contain a camera.'],
      ['Neither, since the support is only 3%', 'Dismissed a useful rule.', 'Cameras are rarely bought, so the support is small. Still, 60% is a strong rule.'],
      '“Camera, then batteries”, with 60% against 15%',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A bank compares borrowers by monthly income in rupees and by age in years, without changing the scales. Two borrowers of 25 and 60 years with nearly the same income count as “very close”. Why?',
    hints: ['Which difference has the larger numbers?'],
    working: 'A gap of 35 years counts as 35. A gap of ₹ 2,000 in income counts as 2,000. The distance is ruled by income.',
    explanation: 'Income has much larger numbers than age, so a gap of 35 years hardly counts. Both should be brought to a like scale.',
    choices: [
      ['Age has no bearing on loans in any case', 'Gave an opinion on the feature.', 'Then it should be left out on purpose, not drowned by accident.', 'key'],
      'Rupees have far larger numbers than years',
      ['Euclidean distance works for one feature only', 'Misunderstood the distance.', 'It works for two or more, if their scales are alike.'],
      ['The bank has chosen too large a number k', 'Blamed the number of neighbours.', 'The distance is worked out before k comes into play.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Of 1,000 bills, 700 contain bread. Of the 200 bills with fish, 110 contain bread. A clerk says, “More than half of the fish buyers take bread, so fish helps to sell bread.” What do the figures show?',
    hints: ['How often do buyers in general take bread?'],
    working: 'Confidence: 110 ÷ 200 = 55%. Share of bread in all bills: 70%. Lift: 55 ÷ 70 = 0.79.',
    explanation: 'Fish buyers take bread less often than buyers in general: 55% against 70%, a lift of about 0.79.',
    choices: [
      ['The clerk is right, since 55% is more than half', 'Compared with one half.', 'The yardstick is the share in all bills, 70%.', 'key'],
      ['The clerk is right, since the support is 11%', 'Took the support for a proof.', 'The support tells how many bills contain both, not whether they go together.'],
      'Fish buyers take bread less often than others do',
      ['Fish and bread have nothing to do with each other', 'Took the lift for 1.', 'The lift is about 0.79, so they go together less often than by chance.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A model marks payments as suspicious. Of 10,000 payments, 20 are really criminal. The model marks 215, among them 15 of the 20. Which statement is right?',
    hints: ['How many of the marked payments are criminal? How many criminal ones were found?'],
    working: 'Found: 15 of 20 = 75%. Right among the marked ones: 15 of 215 = 7%. So 200 honest payments were marked.',
    explanation: 'It finds three quarters of the criminal payments, but 200 of the 215 marked ones are honest. People have to look into each of them.',
    choices: [
      ['It is right in 75% of the payments that it marks', 'Mixed up two shares.', '75% is the share of criminal payments that were found. Of the marked ones, 7% are criminal.', 'key'],
      ['It is useless, since most marked payments are honest', 'Expected certainty.', 'Looking into 215 payments finds 15 crimes. Looking at all would take 10,000.'],
      ['It has proved 215 payments to be criminal', 'Took a mark for a proof.', '200 of them are honest.'],
      'It finds 15 of 20 crimes, but most marked payments are honest',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from data to patterns'),
  cardsLevel(T, 2, 'Cards: analytics, mining and techniques'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['D07.which-step-of-analytics', 'D07.true-of-analytics', 'D07.tf-analytics', 'D07.which-benefit', 'D07.which-use-of-mining'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Steps, uses and support', 10, 0.7, { templateIds: ['D07.which-step-of-analytics', 'D07.support-of-a-rule', 'D07.which-use-of-mining', 'D07.which-step-of-mining'] }),
  questionLevel(T, 5, 'guided', 'Rules, trees and votes', 10, 0.7, { templateIds: ['D07.confidence-of-a-rule', 'D07.follow-the-tree', 'D07.vote-of-the-nearest'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Figures of data mining', 10, 0.7, {
    templateIds: ['D07.confidence-of-a-rule', 'D07.cost-for-each-buyer', 'D07.sum-at-a-node', 'D07.vote-of-the-nearest'],
    handwrittenIds: hwIds(T, 2, 3),
  }),
  questionLevel(T, 7, 'medium', 'Steps and techniques', 10, 0.7, { templateIds: ['D07.which-technique', 'D07.which-step-of-mining', 'D07.true-of-data-mining', 'D07.true-of-nearest-neighbours'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Data analytics', definition: 'Examining raw data in order to draw conclusions from them.' },
  { term: 'Data mining', definition: 'Searching large sets of data for patterns. Also called knowledge discovery in data.' },
  { term: 'Association rule', definition: 'A statement of the kind “whoever buys A also buys B”, found in data.' },
  { term: 'Support', definition: 'The share of all cases in which the things named by a rule occur together.' },
  { term: 'Confidence', definition: 'The share of the cases with the first thing that also contain the second.' },
  { term: 'Lift', definition: 'The confidence of a rule divided by the share of the second thing in all cases.' },
  { term: 'Decision tree', definition: 'A model that leads by a chain of questions to a class or a figure.' },
  { term: 'Neural network', definition: 'A model of layers of nodes that add up weighted inputs, with weights that are learnt.' },
  { term: 'Bias (neural network)', definition: 'A fixed amount that a node adds to the sum of its weighted inputs.' },
  { term: 'K-nearest neighbour', definition: 'A method that treats a new case like the k known cases closest to it.' },
  { term: 'Euclidean distance', definition: 'The length of the straight line between two points: the root of the sum of the squared differences.' },
  { term: 'Clustering', definition: 'Forming groups of like cases without labels given beforehand.' },
  { term: 'Overfitting', definition: 'The fault of a model that has learnt chance details of old cases and fails on new ones.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M11',
    unitTitle: 'Data analysis and modelling',
    title: 'Data analysis and data mining',
    summary:
      'The steps and benefits of data analytics, the four steps of data mining, association rules with support, confidence and lift, decision trees, neural networks and nearest neighbours in small figures, and uses in finance with their limits.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
