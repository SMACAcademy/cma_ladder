/**
 * E27 PESTEL analysis: the topic pack. The six factors are those of the Paper 4 syllabus: political, economic, societal,
 * technological, environmental and legal. Other planning tools are left out: they are not in the
 * syllabus of this paper. Events are classified by the change itself, not by its later effects.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'E27';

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
  { id: 'c1', title: 'Internal and external environment', oneLiner: 'Inside is what the firm controls; outside is what it must respond to.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Micro and macro environment', oneLiner: 'Micro is the firm’s own circle of suppliers, customers, rivals and intermediaries; macro is the wide forces that PESTEL studies.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Political and legal factors', oneLiner: 'Political: who governs and how they stand towards business. Legal: laws in force and rulings.', links: ['c4', 'c7'] },
  { id: 'c4', title: 'Economic and societal factors', oneLiner: 'Economic: income, prices, interest, exchange rates, jobs. Societal: numbers, age, habits and beliefs of people.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Technological and environmental factors', oneLiner: 'Technological: inventions and methods. Environmental: weather, climate, pollution and natural resources.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Using the analysis', oneLiner: 'List the changes, judge what each means for this firm, plan a response, and review.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Limits of the analysis', oneLiner: 'It ages, rests on judgement, overlaps, does not rank, and leaves out rivals and the firm itself.', links: ['c6'] },
];

const lessonChecks = [
  mcq(
    'lesson:E27:01', 'c1', 'easy',
    'Which of these belongs to the internal environment of a furniture firm?',
    [
      ['The price of timber in the market', 'Took a cost of the firm for a decision of the firm.', 'The firm pays the price but does not set it.', 'key'],
      ['The taste of buyers for steel furniture', 'Took its buyers for a part of the firm.', 'Tastes are formed outside the firm.'],
      'The way it trains its carpenters',
      ['A law on the felling of trees', 'Took a rule it must obey for a rule it makes.', 'Laws are made outside the firm.'],
    ],
    'Which one can the firm change by its own decision?', 'Training → decided by the firm → internal.', 'The firm decides how to train its own staff. The other three are outside its control.',
  ),
  mcq(
    'lesson:E27:02', 'c5', 'easy',
    'Rivers near a dye works run dry for four months every year. Under which PESTEL factor does this change come?',
    [
      'Environmental',
      ['Economic', 'Went on to the effect on cost.', 'Costs may rise later, but the change itself is in a natural resource.', 'key'],
      ['Technological', 'Thought of the machines that need water.', 'No method or invention has changed.'],
      ['Societal', 'Thought of the people who live by the river.', 'The change is in nature, not in habits or population.'],
    ],
    'What exactly has changed?', 'The change is in the flow of rivers: nature.', 'Water is a natural resource, so its shortage is an environmental factor. The higher cost is only a later effect.',
    ['Classify the change itself, not its later effects.'],
  ),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What a firm decides, and what it has to live with**',
      'Farida runs a biscuit factory in Rajkot. The factory decides on its own recipes, staff, machines and loans: this is the **internal environment**. It does not decide the price of wheat, the food law or the taste for less sugar: this is the **external environment**. Looking inside shows what the firm does well or badly. Looking outside shows opportunities and threats.',
      '',
      'The external environment has two rings. The **micro environment** is the firm’s own circle: suppliers, customers, competitors and the intermediaries who carry its goods to buyers. The **macro environment** is made of wide forces that reach firms in general. **PESTEL** is a list of six headings for studying the macro environment.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[0] as McqQuestion },
  {
    type: 'table',
    table: {
      caption: 'The six factors, with one event for the biscuit factory under each',
      head: ['Factor', 'What it is about', 'Example event'],
      rows: [
        ['Political', 'Who governs, how firmly, relations with other countries, attitude to business', 'A new government says it will favour small producers'],
        ['Economic', 'Growth, income, inflation, interest and exchange rates, jobs', 'Household incomes rise by 6%'],
        ['Societal', 'Population, age, lifestyle, attitudes, culture', 'More families want snacks with little sugar'],
        ['Technological', 'Inventions, automation, research, new methods', 'An oven appears that bakes in half the time'],
        ['Environmental', 'Weather, climate, pollution, natural resources', 'A drought ruins the wheat crop'],
        ['Legal', 'Laws in force, rulings of courts and regulators', 'An Act makes sugar content on the packet compulsory'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why does each change get only one heading here?**',
      'Changes spill over. A drought (environmental) makes wheat dear (economic) and may bring a law on stocks (legal). If every effect were listed, each event would stand under every letter. So ask what has changed first. The rain failed: that is environmental. Political and legal are the closest pair: a party’s stance or a change of government is political; once a law is in force or a court has ruled, it is legal.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as McqQuestion },
  {
    type: 'steps',
    title: 'Farida uses the analysis',
    steps: [
      { title: 'List', md: 'Farida notes the changes under six headings: the drought, higher incomes, the taste for less sugar, the faster oven, the new labelling law.' },
      { title: 'Judge', md: 'For each one, ask how likely it is and what it does to this firm. Dear wheat is a threat. The taste for less sugar is an opportunity if the firm acts, and a threat if it does not.' },
      { title: 'Respond', md: 'The factory agrees wheat prices in advance, develops a low-sugar biscuit and prints new packets before the law starts.' },
      { title: 'Review', md: 'Six months later Farida goes through the list again, because the outside world has moved on.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**What it will not do**',
      'The analysis is simple and makes managers think ahead. It is useful above all before a firm enters a new country. But it has limits. It goes out of date. It rests on the judgement of those who write it. Its headings overlap. It does not say which factor matters most. It leaves out rivals and suppliers (micro) and the firm’s own faults (internal), so these must be studied separately. And a list that nobody acts on changes nothing.',
    ].join('\n'),
  },
];

const cards: Card[] = [
  card(1, 'c1', 'Business environment', 'All the conditions and forces, inside and outside a firm, that affect how it works.', 'For a biscuit factory: its ovens and staff, but also wheat prices and food law.', 'Taking “environment” to mean only nature.'),
  card(2, 'c1', 'Internal environment', 'What lies within the firm’s control: its aims and values, structure, staff, plant and way of financing itself.', 'A firm changes its shift plan.', 'Including suppliers because they are close to the firm.'),
  card(3, 'c1', 'External environment', 'What lies outside the firm’s control and to which it must respond. It brings opportunities and threats.', 'A new food law; a rival’s price cut.', 'Thinking that what cannot be controlled can be ignored.'),
  card(4, 'c2', 'Micro environment', 'The part of the external environment closest to the firm: suppliers, customers, competitors and marketing intermediaries.', 'A wholesaler asks for a larger margin.', 'Calling it internal.'),
  card(5, 'c2', 'Macro environment', 'Wide outside forces that reach firms in general. PESTEL sorts them under six headings.', 'Inflation, an ageing population, a warmer climate.', 'Placing a single rival’s price cut here.'),
  card(6, 'c2', 'PESTEL', 'Political, Economic, Societal, Technological, Environmental, Legal: six headings for studying the macro environment.', 'The older form, PEST, had only the first four.', 'Counting E once and finding five factors.'),
  card(7, 'c3', 'Political factors', 'The government and its stance: stability, change of government, relations with other countries, attitude to business, corruption.', 'A coalition breaks up; two countries call their ambassadors home.', 'Placing a law in force here in place of L.'),
  card(8, 'c3', 'Legal factors', 'Laws in force and rulings of courts and regulators: on consumers, competition, employment, patents, safety.', 'A court strikes down a patent.', 'Placing an election here because parties make laws later.'),
  card(9, 'c3', 'Political or legal?', 'Ask whether the change is in who governs and what they intend, or in a rule that already binds.', 'A party promises shorter working hours: political. The Act comes into force: legal.', 'Treating the two as one factor.'),
  card(10, 'c4', 'Economic factors', 'The state of the economy: growth, income, inflation, interest rates, exchange rates and employment.', 'The rupee falls against the dollar.', 'Placing every event that costs money here.'),
  card(11, 'c4', 'Societal factors', 'People and how they live: numbers, age, family size, education, lifestyle, attitudes, beliefs. Also called social or socio-cultural.', 'More people live alone and buy small packs.', 'Mixing up what people earn (economic) with what they like (societal).'),
  card(12, 'c5', 'Technological factors', 'Inventions, automation, research and the spread of new methods. They create products and make others obsolete.', 'Phone cameras cut the sale of simple cameras.', 'Thinking only of computers.'),
  card(13, 'c5', 'Environmental factors', 'Nature: weather, climate change, pollution and the supply of natural resources.', 'Ground water runs low near a bottling plant.', 'Reading “environmental” as the whole business environment.'),
  card(14, 'c6', 'Opportunity and threat', 'An outside change that can help the firm is an opportunity; one that can harm it is a threat. One event can be both, for different firms.', 'A weaker rupee helps an exporter and hurts an importer.', 'Marking every change as a threat.'),
  card(15, 'c6', 'Steps of a PESTEL analysis', 'List the changes, judge how likely and how important each one is for this firm, plan the response, and review later.', 'A noise law from April: redesign the pumps before then.', 'Stopping when the list is complete.'),
  card(16, 'c7', 'Limits: what it leaves out', 'It does not cover rivals, suppliers and customers (micro) or the firm’s own strong and weak points (internal).', 'All six factors look good, yet a new shop next door takes the buyers.', 'Using it as the only study before a decision.'),
  card(17, 'c7', 'Limits: how far to trust it', 'It goes out of date, rests on judgement, does not rank the factors, and its headings overlap. It shows what may happen, not what will.', 'Two managers read the same election in opposite ways.', 'Treating a neat table as a forecast.'),
];

const handwritten = [
  mcq(
    hw(1), 'c4', 'easy', 'More and more people in Kochi live alone and want small packs of food. Which PESTEL factor is this?',
    [
      ['Economic', 'Took any change in buying for an economic factor.', 'Incomes and prices have not changed; the way people live has.', 'key'],
      ['Legal', 'Thought of rules on packs.', 'No law is mentioned.'],
      'Societal',
      ['Environmental', 'Thought of the waste from small packs.', 'The change is in how people live, not in nature.'],
    ],
    'What has changed: earnings, or the way of living?', 'Change in households → people → societal.', 'The size of households and the habits of people belong to the societal factor.',
    ['Classify the change itself, not its later effects.'],
  ),
  mcq(
    hw(2), 'c3', 'medium', 'Which of these is a legal factor and not a political one?',
    [
      ['A party that wants shorter working hours gains support', 'Took a possible law for a law.', 'Until a law is passed, the change is in politics.', 'key'],
      ['A minister known to favour foreign firms leaves the cabinet', 'Took a change of person in government for a change in law.', 'It is a change in who governs.'],
      ['Two States quarrel over who should host a new port', 'Took a dispute between governments for a legal case.', 'No law or ruling is mentioned.'],
      'An Act that cuts the working day comes into force',
    ],
    'In which case is there a rule that already binds?', 'Act in force → legal. Support for a party, a minister leaving, a quarrel of governments → political.', 'Only an Act in force creates a legal duty. The others are about who governs and what they want.',
    ['Classify the change itself, not its later effects.'],
  ),
  mcq(
    hw(3), 'c2', 'medium', 'A maker of school bags studies its micro environment. Which of these will it look at?',
    [
      'The shops that stock its bags',
      ['The number of children in the country', 'Took a societal factor for the firm’s own circle.', 'Population is part of the macro environment.', 'key'],
      ['Its own stitching machines', 'Went inside the firm.', 'Machines belong to the internal environment.'],
      ['The rate of inflation', 'Took an economic factor for the firm’s own circle.', 'Inflation is part of the macro environment.'],
    ],
    'Who are the firm’s direct contacts outside its walls?', 'Shops are intermediaries → micro. Children and inflation → macro. Machines → internal.', 'The shops are marketing intermediaries, which belong to the micro environment.',
  ),
  mcq(
    hw(4), 'c6', 'complex', 'A firm in Surat sells woollen shawls only. Its PESTEL analysis shows warmer winters, rising incomes and a growing taste for hand-made goods. Which plan fits all three findings?',
    [
      ['Heavier shawls at a lower price', 'Went against the first two findings.', 'Warmer winters call for lighter goods, and buyers can pay more.', 'key'],
      'Light hand-woven stoles at a higher price',
      ['Light machine-made stoles at the lowest price', 'Met the first finding and missed the others.', 'Buyers earn more and want hand-made goods.'],
      ['Heavy hand-woven shawls at a higher price', 'Met the last two findings and missed the first.', 'Warmer winters cut the demand for heavy wool.'],
    ],
    'Take the findings one at a time: weight, price, make.', 'Warmer winters → light. Rising incomes → higher price possible. Taste for hand-made → hand-woven.', 'The plan has to answer the environmental, the economic and the societal finding together.',
  ),
  mcq(
    hw(5), 'c7', 'complex', 'Before it opens a hotel in Shillong, a firm makes a careful and recent PESTEL analysis. What must it still find out by other means?',
    [
      ['Whether incomes in the region are rising', 'Named something that the analysis covers.', 'Income is an economic factor.', 'key'],
      ['Whether heavy rain closes the roads', 'Named something that the analysis covers.', 'Weather is an environmental factor.'],
      ['Whether the law allows hotels in the area', 'Named something that the analysis covers.', 'Laws are a legal factor.'],
      'What nearby hotels charge and offer',
    ],
    'Which of these lies outside all six headings?', 'Income → E, rain → E (environmental), law → L. Rival hotels → micro environment, not covered.', 'PESTEL covers the macro environment. Rivals are part of the micro environment and have to be studied separately.',
  ),
];

const ladder = [
  lessonLevel(T, 1, 'Lesson: what a firm has to live with'),
  cardsLevel(T, 2, 'Cards: six factors'),
  questionLevel(T, 3, 'recognition', 'Name the factor', 8, 0.8, { templateIds: ['E27.letters', 'E27.political-legal', 'E27.economic-societal', 'E27.technological-environmental'], handwrittenIds: [hw(1)] }),
  questionLevel(T, 4, 'practice', 'First steps', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Near or far, chance or danger: with hints', 8, 0.7, { templateIds: ['E27.in-out', 'E27.micro-part', 'E27.micro-macro', 'E27.opportunity-threat'], handwrittenIds: [hw(3)] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Factors and their use', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: [hw(2)] }),
  questionLevel(T, 7, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: [hw(4), hw(5)] }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Business environment', definition: 'All conditions and forces inside and outside a firm that affect its work.' },
  { term: 'Internal environment', definition: 'The conditions within a firm that it can control, such as its structure, staff and finance.' },
  { term: 'External environment', definition: 'The conditions outside a firm that it cannot control but must respond to.' },
  { term: 'Micro environment', definition: 'The outside parties a firm deals or competes with: suppliers, customers, rivals and intermediaries.' },
  { term: 'Macro environment', definition: 'The wide outside forces that reach firms in general.' },
  { term: 'PESTEL analysis', definition: 'A study of the macro environment under political, economic, societal, technological, environmental and legal headings.' },
  { term: 'Marketing intermediary', definition: 'A person or firm that helps to bring goods to the buyer, such as a wholesaler or an agent.' },
  { term: 'Opportunity', definition: 'An outside change that a firm can use to its advantage.' },
  { term: 'Threat', definition: 'An outside change that can harm a firm if it does not respond.' },
  { term: 'Demographic change', definition: 'A change in the size, age or make-up of the population.' },
  { term: 'Obsolete', definition: 'Out of use because something newer does the job better.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P04',
    unitId: 'P04-M4',
    unitTitle: 'Economic and business environment',
    title: 'PESTEL analysis',
    summary: 'The internal and external environment of a business, the six PESTEL factors and how to place an event under the right one, how a firm uses the analysis, and what the analysis leaves out.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
