/**
 * E28 VUCAFU: the topic pack. The letters are volatility, uncertainty, complexity, ambiguity, fear of the unknown and
 * unprecedentedness. Each term is tied to one mark, so that cases can be told apart: swings, an open
 * outcome, many links, several fair readings, dread that stops action, and no past case.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'E28';

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `${T}.card.${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

/** The right option is a bare text; a wrong one carries its mistake and the reason. */
type Option = string | readonly [text: string, mistake: string, why: string, key?: 'key'];

function mcq(id: string, conceptId: string, difficulty: Difficulty, text: string, options: readonly Option[], hint: string, working: string, explanation: string, conventions: string[] = []): McqQuestion {
  const letters: OptionId[] = ['a', 'b', 'c', 'd'];
  const right = options.findIndex((o) => typeof o === 'string');
  return {
    id,
    templateId: id.startsWith('hw') ? 'hw' : 'lesson',
    topicId: T,
    conceptId,
    kind: 'mcq',
    difficulty,
    marks: 1,
    prompt: { text },
    conventions,
    hints: [hint],
    working: [{ title: 'Working', text: working }],
    explanation,
    options: options.map((o, i) => ({ id: letters[i] as OptionId, text: typeof o === 'string' ? o : o[0] })),
    answer: letters[right] as OptionId,
    errors: options.flatMap((o, i) =>
      typeof o === 'string' ? [] : [{ value: letters[i] as OptionId, mistake: o[1], why: o[2], ...(o[3] === 'key' ? { key: true as const } : {}) }],
    ),
  };
}
const hw = (n: number) => `hw:${T}:${String(n).padStart(2, '0')}`;

const concepts: Concept[] = [
  { id: 'c1', title: 'From VUCA to VUCAFU', oneLiner: 'Six conditions of a hard-to-read environment: four named in 1987, two added with the pandemic.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Volatility', oneLiner: 'Large, fast and unsteady swings, even where the cause is known.', links: ['c3', 'c7'] },
  { id: 'c3', title: 'Uncertainty', oneLiner: 'Nobody can say which outcome will come. Maximax and minimax are rules for choosing all the same.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Complexity', oneLiner: 'Many parts depend on one another, so that one change spreads and causes are hard to trace.', links: ['c5', 'c7'] },
  { id: 'c5', title: 'Ambiguity', oneLiner: 'One set of facts can fairly be read in more than one way.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'Fear of the unknown and unprecedentedness', oneLiner: 'Dread that stops people from acting, and an event with no past case to learn from.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'How a business responds', oneLiner: 'Match the remedy with the condition: stock, information, specialists, experiments, plain news, short plans and ready cash.', links: ['c2', 'c4', 'c6'] },
];

const lessonChecks = [
  mcq(
    'lesson:E28:01', 'c2', 'easy',
    'The price of tomatoes is ₹ 20, ₹ 70, ₹ 25 and ₹ 80 a kg in four weeks running. Which condition is this?',
    [
      ['Complexity', 'Took big changes for many linked parts.', 'Only one price is moving; no web of parts is described.', 'key'],
      ['Unprecedentedness', 'Took a large change for a new one.', 'Nothing says that this has not happened before.'],
      'Volatility',
      ['Ambiguity', 'Took movement for unclear meaning.', 'The figures are plain; they swing.'],
    ],
    'Look at the size and the speed of the change.', '₹ 20 → ₹ 70 → ₹ 25 → ₹ 80: large, quick swings.', 'Large and fast swings are the mark of volatility.',
  ),
  mcq(
    'lesson:E28:02', 'c7', 'easy',
    'Test sales of a new soap support two readings equally well: buyers dislike the scent, or they dislike the colour. What should the firm do?',
    [
      'Try a new scent and a new colour in separate small trials',
      ['Hold a larger stock of the soap in every shop', 'Used the cure for volatility.', 'Stock does not show what buyers dislike.', 'key'],
      ['Follow the reading that most managers like best', 'Settled a question of fact by a vote.', 'A vote adds no evidence about buyers.'],
      ['Change the scent and the colour together everywhere', 'Made a test from which nothing can be learned.', 'The firm would not know which change had worked.'],
    ],
    'How can the firm learn which reading is right?', 'Two fair readings → ambiguity → experiment, one change at a time.', 'Ambiguity is met by small experiments. Each trial tests one reading.',
  ),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Six ways in which the world is hard to read**',
      'Rukmini runs a firm in Madurai that sells spice mixes. Pepper prices leap and plunge. A rival may or may not enter. Exports touch twelve sets of rules. A survey can be read in two ways. Each trouble is different, and so is its cure.',
      '',
      '**VUCA** was first used in 1987, drawing on ideas about leadership, and the US Army War College used it for the world after the Cold War. Its letters stand for **volatility, uncertainty, complexity** and **ambiguity**. The COVID-19 pandemic added two more, **fear of the unknown** and **unprecedentedness**, and VUCA became **VUCAFU**.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Each term has one mark and one main remedy',
      head: ['Term', 'Mark', 'In the spice firm', 'Main remedy'],
      rows: [
        ['Volatility', 'Large, fast swings', 'Pepper rises by a third and falls again within a month', 'Extra stock, fixed-price contracts'],
        ['Uncertainty', 'The outcome is not known', 'Will the rival enter?', 'Collect and share information'],
        ['Complexity', 'Many linked parts', 'Twelve countries, each with its own rules', 'Specialists, a clearer structure'],
        ['Ambiguity', 'Several fair readings', 'Is “nice smell” praise or politeness?', 'Small experiments'],
        ['Fear of the unknown', 'Dread stops action', 'Staff too frightened to come to work', 'Plain facts, safety, small steps'],
        ['Unprecedentedness', 'No past case', 'Every market in the State shut at once for the first time', 'Ready cash, short plans, new methods'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0] as McqQuestion },
  {
    type: 'why',
    md: [
      '**Why keep the terms apart?**',
      'Because the wrong remedy wastes money. Extra pepper in store helps when supply swings. It does nothing to show what a survey means. Three pairs need care.',
      '',
      'Volatility or uncertainty: a price may swing wildly for a reason that everyone knows, and a calm market may still hide an open question. Uncertainty or ambiguity: in the first we do not know what will happen, in the second we do not agree on what the facts mean. Fear or unprecedentedness: the first is in people’s minds, the second is in the record of the past.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Choosing when the outcome is not known',
    md: 'Rukmini’s firm can launch a gift box or a small sachet. The gift box would earn ₹ 30 lakh if demand is strong and lose ₹ 12 lakh if it is weak. The sachet would earn ₹ 14 lakh or lose ₹ 3 lakh. The **maximax** rule compares the best results, ₹ 30 lakh and ₹ 14 lakh, and chooses the gift box. The **minimax** rule compares the greatest losses, ₹ 12 lakh and ₹ 3 lakh, and chooses the smaller loss: the sachet. The first rule is for the hopeful, the second for the cautious. Neither tells what demand will be.',
  },
  { type: 'check', question: lessonChecks[1] as McqQuestion },
  {
    type: 'text',
    md: [
      '**When several come together**',
      'The six are distinct, but they often arrive in company. In the pandemic, demand swung (V), nobody knew how long it would last (U), supply chains tangled (C), early figures could be read in several ways (A), people were afraid (F) and living memory held nothing like it (the last U). Firms that coped kept staff and customers safe, protected their cash, moved work and sales online and changed their plans often.',
      '',
      'In a question, look for the words that show the mark: swings, not known, linked, two readings, dread, no past case.',
    ].join('\n'),
  },
];

const cards: Card[] = [
  card(1, 'c1', 'VUCAFU', 'Volatility, Uncertainty, Complexity, Ambiguity, Fear of the unknown, Unprecedentedness: six conditions that make the environment hard to read and to manage.', 'A pandemic can bring all six at once.', 'Reading both Us as uncertainty.'),
  card(2, 'c1', 'VUCA: beginnings', 'First used in 1987, drawing on ideas about leadership; used by the US Army War College for the world after the Cold War; later taken up by business.', 'A term for armies became a term for markets.', 'Dating VUCA from the pandemic.'),
  card(3, 'c1', 'Why FU was added', 'The COVID-19 pandemic brought dread and a situation with no recent parallel, which the four older letters did not name.', 'Shops shut all over the world within weeks.', 'Taking F and U for responses.'),
  card(4, 'c2', 'Volatility', 'Change that is large, fast and unsteady. Its cause may be well known.', 'Onions at ₹ 25, ₹ 60 and ₹ 30 a kg in three weeks.', 'Thinking that volatile means unexplained.'),
  card(5, 'c2', 'Buffer stock', 'Extra stock kept to cover sudden gaps between supply and orders. It is a main remedy for volatility in goods that keep.', 'Output 500 a week, orders 560 and 540: a stock of 100 covers both weeks.', 'Using it for goods that spoil in days.'),
  card(6, 'c3', 'Uncertainty', 'It is not known which of several outcomes will come, or how likely each one is.', 'Will a rival open next door?', 'Calling every swing in price uncertainty.'),
  card(7, 'c3', 'Maximax rule', 'Take the best result of each plan and choose the plan whose best result is highest. A rule for the hopeful.', 'Best results 30 and 14: choose the plan with 30.', 'Looking at the total of all results.'),
  card(8, 'c3', 'Minimax rule', 'Find the greatest loss that each plan could bring and choose the plan for which it is smallest. A rule for the cautious.', 'Greatest losses 12 and 3: choose the plan with 3.', 'Choosing the cheapest plan in place of the smallest loss.'),
  card(9, 'c4', 'Complexity', 'Many parts depend on one another, so that a change in one spreads to others and it is hard to trace what caused what.', 'A delay at one supplier stops work at nine plants.', 'Calling a single hard question complex.'),
  card(10, 'c4', 'Remedy for complexity', 'Specialists for each part, a clearer structure and enough resources to run the links.', 'Regional teams with their own tax and shipping experts.', 'Putting one person in charge of everything.'),
  card(11, 'c5', 'Ambiguity', 'The same facts can fairly be read in more than one way, so that their meaning or cause is in doubt.', 'Low sales may point to the price or to the taste.', 'Taking it for a lack of figures; the figures are there but have two readings.'),
  card(12, 'c5', 'Remedy for ambiguity', 'State a guess, test it in a small experiment and change one thing at a time.', 'A new price in one town, a new bottle in another.', 'Changing everything at once and learning nothing.'),
  card(13, 'c5', 'Uncertainty or ambiguity?', 'Uncertainty: what will happen? Ambiguity: what does this mean?', '“Will the court allow it?” is uncertain. “What does the judge’s remark mean?” is ambiguous.', 'Using the two words for the same thing.'),
  card(14, 'c6', 'Fear of the unknown', 'Dread of dangers that people cannot see or name, strong enough to stop decisions and work.', 'Staff stay away from a plant that has been declared safe.', 'Using it for any new event, even when people stay calm.'),
  card(15, 'c6', 'Unprecedentedness', 'An event has no past case, so that experience and old plans give no guide.', 'All the airports of the world shut on one day.', 'Using it for a disaster that comes every year.'),
  card(16, 'c7', 'Matching remedy and condition', 'V: stock and fixed prices. U: information. C: specialists. A: experiments. F: plain facts and safety. Last U: ready cash and short plans.', 'Two fair readings of a survey call for a trial, not for more stock.', 'Using one favourite remedy for every trouble.'),
  card(17, 'c7', 'Responses to fear and to a crisis without a past case', 'Keep staff and customers safe, tell them what is known, protect cash, move work and sales online, and revise plans often.', 'A bank moves staff to work from home and customers to its app.', 'Following last year’s plan to the letter.'),
];

const handwritten = [
  mcq(
    hw(1), 'c3', 'easy', 'The State may or may not extend a railway line to a town. A hotel firm must decide now if it will build there. Which condition does the firm face?',
    [
      ['Volatility', 'Took an open question for a swing.', 'Nothing is moving up and down.', 'key'],
      ['Fear of the unknown', 'Took doubt for dread.', 'Nobody is said to be frozen by dread.'],
      ['Complexity', 'Took a hard decision for many linked parts.', 'There is one open question, not a web of parts.'],
      'Uncertainty',
    ],
    'What does the firm not know?', 'Line or no line? The outcome is open → uncertainty.', 'The firm has to act before it knows which of two outcomes will come: this is uncertainty.',
    ['Choose the condition that the case shows most directly.'],
  ),
  mcq(
    hw(2), 'c3', 'medium', 'Four plans could end with these results in ₹ lakh, for good and bad demand: P: 40 or −15; Q: 25 or −6; R: 18 or −9; S: 30 or −11. A minus sign shows a loss. Which plan does the minimax rule choose?',
    [
      ['Plan P', 'Chose the highest profit, which is the maximax rule.', 'The minimax rule looks at the greatest loss of each plan.', 'key'],
      'Plan Q',
      ['Plan R', 'Took the plan with the smallest gap between its two results.', 'The gap is 27 for R, but its loss of 9 is greater than that of Q.'],
      ['Plan S', 'Took the second-highest profit as a middle way.', 'The rule compares only losses: 11 for S is greater than 6 for Q.'],
    ],
    'Write down the loss of each plan and find the smallest.', 'Greatest losses: P 15, Q 6, R 9, S 11. The smallest is 6.', 'Plan Q can lose at most ₹ 6 lakh, less than any other plan.',
    ['The minimax rule chooses the plan whose greatest loss is smallest.'],
  ),
  mcq(
    hw(3), 'c6', 'medium', 'Which sentence describes an unprecedented event and not a frightening one?',
    [
      ['The staff dare not open the letters that arrive each day', 'Took dread for the lack of a past case.', 'This is about a feeling that stops work.', 'key'],
      ['The river floods the market again, as it does in most years', 'Took a harmful event for a new one.', 'It happens in most years, so there are many past cases.'],
      'No record, here or abroad, shows a case like this one',
      ['The owner is so worried that all plans have been put off', 'Took worry for the lack of a past case.', 'This is about a feeling that stops decisions.'],
    ],
    'Look for the past record, not for feelings.', 'No record of a like case → unprecedented.', 'Unprecedentedness is about the past: there is no earlier case to learn from.',
  ),
  mcq(
    hw(4), 'c7', 'complex', 'A firm in Coimbatore has two troubles. Its cotton supply jumps up and down from week to week, and a survey about its new towel can be read in two opposite ways. Which pair of steps fits, in that order?',
    [
      'Hold more cotton; run small trials of the towel',
      ['Run small trials of cotton; hold more towels', 'Swapped the two remedies.', 'Stock evens out the supply, and a trial settles the meaning of the survey.', 'key'],
      ['Hold more cotton; hold more towels', 'Used the cure for volatility twice.', 'More towels do not show what the survey means.'],
      ['Appoint cotton experts; hire tax experts', 'Used the cure for complexity twice.', 'Neither trouble is a web of linked parts.'],
    ],
    'Name each condition first.', 'Supply jumps → volatility → stock. Two readings → ambiguity → experiment.', 'Swings in supply are cushioned by stock. Doubt about meaning is settled by an experiment.',
  ),
  mcq(
    hw(5), 'c5', 'complex', 'A firm already knows all the facts about a trial sale, and its experts agree on every figure. Yet they read the figures in two opposite ways, both sound. Why will buying the same figures again not help?',
    [
      ['The figures are changing too quickly to be of any use', 'Took ambiguity for volatility.', 'The figures are settled; everyone agrees on them.', 'key'],
      ['The firm does not yet know enough of the figures', 'Took ambiguity for a lack of facts.', 'The firm knows all of them.'],
      ['The experts are too afraid to look at the figures', 'Took ambiguity for fear.', 'They have read the figures and agree on them.'],
      'The doubt is about what they mean, not what they are',
    ],
    'What do the experts agree on, and what do they not?', 'Facts agreed, meaning not agreed → ambiguity.', 'More of the same facts would leave both readings standing. The firm needs an experiment whose result will differ according to which reading is right.',
  ),
];

const ladder = [
  lessonLevel(T, 1, 'Lesson: six ways the world is hard to read'),
  cardsLevel(T, 2, 'Cards: six terms and their remedies'),
  questionLevel(T, 3, 'recognition', 'Name the condition', 8, 0.8, { templateIds: ['E28.letters', 'E28.meaning', 'E28.volatile-uncertain', 'E28.complex-ambiguous', 'E28.fear-unprecedented'], handwrittenIds: [hw(1)] }),
  questionLevel(T, 4, 'practice', 'First steps', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Rules and remedies with hints', 8, 0.7, { templateIds: ['E28.response-aim', 'E28.responses', 'E28.maximax', 'E28.terms'], handwrittenIds: [hw(2)] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Telling the terms apart', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: [hw(3)] }),
  questionLevel(T, 7, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: [hw(4), hw(5)] }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'VUCAFU', definition: 'Volatility, uncertainty, complexity, ambiguity, fear of the unknown and unprecedentedness.' },
  { term: 'Volatility', definition: 'Large, fast and unsteady change.' },
  { term: 'Uncertainty', definition: 'Not knowing which outcome will come.' },
  { term: 'Complexity', definition: 'A state in which many parts depend on one another, so that causes are hard to trace.' },
  { term: 'Ambiguity', definition: 'A state in which the same facts can fairly be read in more than one way.' },
  { term: 'Fear of the unknown', definition: 'Dread of unseen or unnamed dangers that keeps people from acting.' },
  { term: 'Unprecedentedness', definition: 'The lack of any earlier case of the same kind.' },
  { term: 'Buffer stock', definition: 'Extra stock kept to cover sudden gaps in supply or jumps in demand.' },
  { term: 'Maximax rule', definition: 'Choose the plan whose best result is highest.' },
  { term: 'Minimax rule', definition: 'Choose the plan whose greatest loss is smallest.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P04',
    unitId: 'P04-M4',
    unitTitle: 'Economic and business environment',
    title: 'VUCAFU: six conditions of a changing environment',
    summary: 'What each letter of VUCAFU stands for, how to tell the six conditions apart in a case, how to choose when the outcome is not known, and which response suits which condition.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
