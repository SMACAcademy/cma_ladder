/**
 * E01 Nature and scope of economics: the topic pack. The lesson follows one town council's list of decisions
 * through the parts, branches, definitions and methods of the subject.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'E01';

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
  { id: 'c1', title: 'Wants, scarcity and choice', oneLiner: 'Wants are many and resources are scarce with alternative uses, so people, firms and nations must choose.', links: ['c10', 'c9'] },
  { id: 'c2', title: 'Microeconomics and macroeconomics', oneLiner: 'Microeconomics studies individual units, even a whole industry; macroeconomics studies totals for the whole economy.', links: ['c10'] },
  { id: 'c3', title: 'Positive and normative economics', oneLiner: 'A positive statement says what is and can be tested; a normative statement says what ought to be and rests on values.', links: ['c4'] },
  { id: 'c4', title: 'A science and an art', oneLiner: 'As a science economics explains cause and effect; as an art it applies that knowledge to reach a given end.', links: ['c3', 'c11'] },
  { id: 'c9', title: 'Four definitions of economics', oneLiner: 'Wealth (Smith), welfare (Marshall), scarcity (Robbins) and growth (Samuelson): each puts a different idea first.', links: ['c1'] },
  { id: 'c10', title: 'The parts of the subject', oneLiner: 'Consumption, production, exchange and distribution: using, making, trading and sharing the income.', links: ['c1', 'c2'] },
  { id: 'c11', title: 'Deductive and inductive methods', oneLiner: 'Deduction reasons from general assumptions to a case; induction builds a general law from particular facts.', links: ['c4'] },
];

const lessonChecks = [
  mcq(
    'lesson:E01:01', 'c10', 'easy',
    'The town council of Hosapete pays its street cleaners their wages for the month. Which part of the subject of economics studies how such wages are fixed?',
    [
      ['Consumption', 'Thought of what the wages will be spent on.', 'Spending the wages would be consumption. The question is how the wage itself is fixed.'],
      ['Exchange', 'Took any payment for trade in goods.', 'Exchange is about goods given for goods or money. A wage is the share of labour.', 'key'],
      ['Production', 'Looked at the cleaning and not at the payment.', 'Cleaning is production; the wage is the reward for it.'],
      'Distribution',
    ],
    'Which part shares income among the factors?', 'Wage = the reward of labour, a factor of production.', 'Distribution studies how rent, wages, interest and profit are fixed and shared.',
  ),
  mcq(
    'lesson:E01:02', 'c3', 'easy',
    'Which of these remarks at the council meeting is a positive statement?',
    [
      ['Water ought to be free for poor homes.', 'Took a view of what is right for a fact.', '“Ought” marks a value judgement, which facts alone cannot settle.', 'key'],
      'A higher water charge will cut the use of water.',
      ['Parks matter more than roads.', 'Overlooked a judgement made without the word “should”.', 'Ranking two goals rests on values.'],
      ['It is unfair to charge shops and homes alike.', 'Took fairness for something that can be measured.', 'What is fair is a matter of values.'],
    ],
    'Which one could records prove right or wrong?', 'The effect of a charge on use can be checked against meter readings.', 'A positive statement can be tested, even if the test shows it to be false.',
  ),
] as const;

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One council, one crore, many wants**',
      'The town council of Hosapete has ₹ 1 crore to spend. People want a park, wider roads, a clinic and cleaner water. The money will not cover them all.',
      'So the council must choose, and whatever it chooses, something else is given up. Economics begins here: wants are many, and the means to meet them are few and can be used in more than one way.',
    ].join('\n\n'),
  },
  {
    type: 'text',
    md: [
      '**From want to satisfaction**',
      'A want leads to an effort, and the effort brings satisfaction. In economics a want is more than a wish: it can be met, and the person can pay for it. The subject has four parts:',
      '• **Consumption**: using goods and services to satisfy wants. A house bought to live in is consumption; one bought to let out is an investment.',
      '• **Production**: creating utility by turning resources into goods and services.',
      '• **Exchange**: trading, once by barter and now mostly through money.',
      '• **Distribution**: sharing income among the factors as rent, wages, interest and profit. How one factor is priced is **micro** distribution; how the national income is shared among all factors is **macro** distribution.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[0] },
  {
    type: 'table',
    table: {
      caption: 'Four ways of defining economics',
      head: ['Definition', 'Linked with', 'What comes first', 'What critics said'],
      rows: [
        ['Wealth', 'Adam Smith, J. B. Say', 'How riches are made and used', 'It forgets people'],
        ['Welfare', 'Alfred Marshall', 'People and their material well-being', 'It leaves out services and harmful goods that are still bought and sold'],
        ['Scarcity', 'Lionel Robbins', 'Choice between many ends with scarce means', 'It is static and leaves out growth'],
        ['Growth', 'Paul Samuelson', 'Choice over time, with growth', '—'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why the definitions kept changing**',
      'The first writers wanted to explain why some nations are rich, so they put wealth first. Critics replied that riches are of use only when they serve people, and Marshall put welfare first.',
      'Robbins then pointed out that the same problem of choice arises with any goal, good or bad. Samuelson added what was still missing: resources grow, and today’s choice shapes tomorrow’s.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Two branches, two kinds of statement**',
      '• **Microeconomics** (price theory) studies single units: a consumer, a firm, an industry. It explains the prices of goods and of factors.',
      '• **Macroeconomics** (the theory of income and employment) studies totals: national income, jobs, the price level, trade cycles and growth. It helps in framing policies and plans. The two terms were introduced by Ragnar Frisch, and each branch needs the other.',
      '• **Positive** economics says what is. **Normative** economics says what ought to be. Economics is both.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] },
  {
    type: 'steps',
    title: 'Worked example: how the council’s economist works',
    steps: [
      { title: 'Deduce', md: 'From the general rule that people buy less at a higher price, the economist reasons that a higher water charge will cut use. General to particular: the **deductive** (abstract, analytical) method.' },
      { title: 'Collect facts', md: 'Meter readings from 40 towns are then compared, and a general pattern is drawn from them. Particular to general: the **inductive** (historical, statistical) method.' },
      { title: 'Explain', md: 'The tested link between charge and use is economics as a **science**: it is about knowing.' },
      { title: 'Apply', md: 'The council uses the link to set a charge that meets its target. That is economics as an **art**: it is about doing.' },
    ],
  },
];

const cards: Card[] = [
  card(1, 'c1', 'Economics', 'The study of how people, firms and societies use resources that are scarce and have alternative uses to satisfy wants that are many. Scarcity forces choice, and that choice is the economic problem.', 'A town with one plot of land must choose between a school and a market; it cannot have both on the same plot.', 'Thinking economics would be needed in the same way if resources were unlimited.'),
  card(3, 'c2', 'Microeconomics (price theory)', 'The branch of economics that studies individual units: one consumer, one firm, one industry or one market, and how the prices of goods and factors are determined there.', 'The price of onions in a wholesale market, the demand for one company’s scooters, and the output of the cement industry are all microeconomic questions.', 'Calling an industry macroeconomic because it is large; an industry is still one market.'),
  card(4, 'c2', 'Macroeconomics (income and employment theory)', 'The branch of economics that studies the economy as a whole: national income, total employment, the general price level, trade cycles and growth.', 'The rate of inflation, unemployment in the whole country and the growth of national income are macroeconomic questions.', 'Calling the general price level microeconomic because it is about prices.'),
  card(5, 'c3', 'Positive economics', 'Statements about what is, was or will be. A positive statement can be checked against facts, even if the check shows it to be false.', '‘If the minimum wage is set above the market wage, some workers will lose their jobs’ is positive, whether or not it proves right.', 'Thinking a positive statement must be true, or that any statement about a policy is normative.'),
  card(6, 'c3', 'Normative economics', 'Statements about what ought to be. A normative statement rests on value judgements, so people who agree on every fact can still disagree about it.', '‘Bus fares should be cut to ₹ 15’ and ‘Controlling inflation matters more than reducing unemployment’ are both normative.', 'Thinking a statement with figures in it, or without the word should, must be positive.'),
  card(19, 'c4', 'Economics as a science', 'A systematic body of knowledge that traces cause and effect. It observes and classifies facts, draws general laws from them and tests the laws against the real world.', 'Records show that each rise in the bus fare was followed by fewer riders.', 'Thinking it cannot be a science because it runs no laboratory experiments.'),
  card(20, 'c4', 'Economics as an art', 'The use of economic knowledge to reach a given end: framing rules and policies. Science is about knowing, art about doing.', 'A council uses what it knows about riders and fares to set a fare that meets its target.', 'Swapping the two: explaining is the science side, applying is the art side.'),
  card(21, 'c1', 'Want, in economics', 'A wish that can be met and is backed by the means to pay. Wants lead to efforts, and efforts lead to satisfaction.', 'A wish to buy a bicycle, with the money saved, is a want. A wish to walk on the moon is not.', 'Counting every wish as a want.'),
  card(22, 'c9', 'Wealth definition', 'Economics as the science of wealth: how it is produced, exchanged, distributed and consumed. It is linked with Adam Smith and J. B. Say, and pictures an ‘economic man’ moved by gain.', 'Asking what makes one nation richer than another.', 'Linking it with Marshall, who put people before wealth.'),
  card(23, 'c9', 'Welfare definition', 'Economics as the study of people in everyday life and of how they gain and use the material things that make for well-being. It is linked with Alfred Marshall: people first, wealth second.', 'Studying how better food and housing raise the well-being of workers.', 'Thinking it covers every good; it leaves out those that do not promote well-being.'),
  card(24, 'c9', 'Scarcity definition', 'Economics as the study of choice when ends are many and means are scarce and have alternative uses. It is linked with Lionel Robbins and is neutral between ends.', 'A council choosing between a park and a road with the same money.', 'Thinking it judges which ends are good. It takes the ends as given.'),
  card(25, 'c9', 'Growth definition', 'Economics as the study of how society employs scarce resources over time, for use now or later, with growth as part of the problem. It is linked with Paul Samuelson.', 'Using steel for machines today so that more goods can be made in later years.', 'Thinking it rejects scarcity. It accepts scarcity and adds time.'),
  card(26, 'c10', 'Consumption and production', 'Consumption uses up utility to satisfy a want. Production creates utility, with the help of land, labour, capital and organisation.', 'Baking bread is production; eating it is consumption.', 'Calling a car bought to run as a taxi consumption. It is an investment.'),
  card(27, 'c10', 'Exchange', 'Giving one good for another (barter) or for money. Barter needs two people each of whom has what the other wants.', 'A farmer with rice and a potter with pots can trade only if each wants the other’s goods.', 'Confusing exchange with distribution, which shares out income.'),
  card(28, 'c10', 'Micro and macro distribution', 'Distribution is the sharing of income among the factors. Micro distribution explains the price of one unit of a factor; macro distribution explains how the national income is shared among all factors.', 'How the rent of a plot is fixed is micro; labour’s share in the national income is macro.', 'Taking distribution to mean the delivery of goods to shops.'),
  card(29, 'c11', 'Deductive method', 'Reasoning from general assumptions to a particular conclusion. It is also called the abstract or analytical method, and classical economists used it.', 'People want more satisfaction, so this buyer will take the better offer.', 'Calling it the historical method, which is the other one.'),
  card(30, 'c11', 'Inductive method', 'Building a general law from particular facts. It is also called the historical or statistical method.', 'Forming a rule about food spending from the budgets of 600 families.', 'Thinking a law found in this way starts from an assumption.'),
];

const handwritten: McqQuestion[] = [
  mcq(
    hw(1), 'c1', 'easy', 'Why does the economic problem arise?',
    [
      ['Prices keep on rising from year to year.', 'Took inflation for the basic problem.', 'The problem of choice exists even when prices are steady.'],
      'Wants are many, while resources are scarce and have several uses.',
      ['Some people are too poor to buy what they need.', 'Tied the problem to poverty.', 'Rich people and rich nations must choose too.', 'key'],
      ['Governments do not print enough money.', 'Took money for resources.', 'More notes do not create more land, labour or machines.'],
    ],
    'Would there be a problem if everything were free?', 'Many wants + scarce means with several uses = a need to choose.', 'Scarcity in relation to wants, together with alternative uses, forces choice on everyone.',
  ),
  mcq(
    hw(2), 'c2', 'easy', 'Microeconomics is also known as',
    [
      ['income theory', 'Gave the other name of macroeconomics.', 'Income and employment theory is macroeconomics.', 'key'],
      ['growth theory', 'Named a part of macroeconomics.', 'The growth of the whole economy is a macroeconomic subject.'],
      'price theory',
      ['the theory of trade cycles', 'Named another part of macroeconomics.', 'Ups and downs of the whole economy are macroeconomic.'],
    ],
    'What does it explain about single goods and factors?', 'It explains how the prices of goods and of factors are fixed.', 'Because the prices of single goods and factors are its centre, microeconomics is called price theory.',
  ),
  mcq(
    hw(5), 'c3', 'medium', 'Two economists agree that a tax on plastic bags would cut their use by about a third, but they disagree about whether the tax should be imposed. Their disagreement is about',
    [
      'a normative question',
      ['a positive question', 'Took any question about a tax for one of fact.', 'They agree on the facts. What they dispute is what ought to be done.', 'key'],
      ['a question of method', 'Thought they had reasoned in different ways.', 'Both reached the same forecast.'],
      ['a macroeconomic total', 'Looked at the branch and not at the kind of question.', 'The use of one good is a microeconomic matter, and its size is not in dispute.'],
    ],
    'Could more data end the dispute?', 'Facts agreed; what ought to be done is not.', 'Whether a tax should be imposed rests on value judgements, so it is a normative question.',
  ),
  mcq(
    hw(12), 'c9', 'medium', '“Economics looks at how people act when their aims are many and their means are few and can be put to other uses.” Whose definition does this express in other words?',
    [
      ['Adam Smith’s', 'Took few means for a lack of riches.', 'Smith’s view is about how wealth is made and used.'],
      ['Alfred Marshall’s', 'Took people’s aims for their well-being.', 'Marshall’s view is about material welfare.', 'key'],
      ['Paul Samuelson’s', 'Passed over the missing idea of time.', 'Samuelson’s view adds growth over time, which is not mentioned here.'],
      'Lionel Robbins’s',
    ],
    'Aims, means, other uses: which leading word do they give?', 'Many ends + scarce means + alternative uses = the scarcity definition.', 'The scarcity definition is linked with Lionel Robbins.',
  ),
  mcq(
    hw(13), 'c10', 'complex', 'Nilima buys two cars. One is for family trips. The other is let out as a taxi. How does economics treat the two purchases?',
    [
      ['Both as consumption', 'Looked at the good and not at its use.', 'A taxi earns income, so buying it is an investment.', 'key'],
      'The first as consumption, the second as investment',
      ['The first as investment, the second as consumption', 'Swapped the two uses.', 'Family trips satisfy the owner’s own wants; the taxi earns income.'],
      ['Both as investment', 'Took every lasting good for an investment.', 'How long a good lasts does not decide it. Its purpose does.'],
    ],
    'What is each car for?', 'Family trips → own wants. Taxi → income.', 'The reason for a purchase decides whether it is consumption or investment.',
  ),
  mcq(
    hw(14), 'c11', 'medium', 'Farhan studies the output of 300 farms and then states a general law of returns on land. Which method is this?',
    [
      ['Deductive, as it ends in a law', 'Thought that only deduction gives laws.', 'Both methods can end in a law. What matters is where the reasoning starts.', 'key'],
      ['Deductive, as it uses logic', 'Took all logic for deduction.', 'Drawing a law out of cases is logical too, and it is induction.'],
      'Inductive, as it goes from cases to a rule',
      ['Inductive, as it starts from an assumption', 'Named the right method for a wrong reason.', 'Induction starts from facts. Deduction starts from assumptions.'],
    ],
    'Where did the work begin?', '300 farms (particular) → one law (general).', 'Moving from particular facts to a general law is the inductive, or statistical, method.',
  ),
];

const ladder = [
  lessonLevel(T, 1, 'Lesson: one crore, many wants'),
  cardsLevel(T, 2, 'Cards: the language of economics'),
  questionLevel(T, 3, 'recognition', 'Name the idea', 8, 0.8, { templateIds: ['E01.economic-wants', 'E01.micro-or-macro', 'E01.positive-or-normative', 'E01.which-definition', 'E01.part-of-the-subject'], handwrittenIds: [hw(1), hw(2)] }),
  questionLevel(T, 4, 'practice', 'First steps', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Definitions and methods with hints', 8, 0.7, { templateIds: ['E01.definitions-and-thinkers', 'E01.spot-the-part', 'E01.inductive-or-not', 'E01.methods-of-economics'], handwrittenIds: [hw(12), hw(14)] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Branches, statements and choice', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: [hw(5)] }),
  questionLevel(T, 7, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: [hw(13)] }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Economics', definition: 'The study of how people, firms and societies use scarce resources with alternative uses to satisfy many wants.' },
  { term: 'Economic problem', definition: 'The need to choose how to use resources, which arises because resources are scarce and have alternative uses while wants are many.' },
  { term: 'Economic want', definition: 'A wish that can be met and is backed by the means to pay for it.' },
  { term: 'Microeconomics', definition: 'The study of individual units such as a consumer, a firm, an industry or a market; also called price theory.' },
  { term: 'Macroeconomics', definition: 'The study of the economy as a whole: national income, employment, the price level and growth; also called income and employment theory.' },
  { term: 'Positive economics', definition: 'Statements about what is, was or will be, which can be checked against facts.' },
  { term: 'Normative economics', definition: 'Statements about what ought to be, which rest on value judgements.' },
  { term: 'Exchange', definition: 'Giving one good for another, or for money.' },
  { term: 'Barter', definition: 'The direct exchange of goods for goods, without money.' },
  { term: 'Distribution', definition: 'The sharing of income among the factors of production as rent, wages, interest and profit.' },
  { term: 'Deductive method', definition: 'Reasoning from general assumptions to a particular conclusion.' },
  { term: 'Inductive method', definition: 'Building a general law from particular facts.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P04',
    unitId: 'P04-M1',
    unitTitle: 'Basic concepts',
    title: 'Nature and scope of economics',
    summary: 'Wants, scarcity and choice; the four parts of the subject; its wealth, welfare, scarcity and growth definitions; microeconomics and macroeconomics; positive and normative statements; economics as a science and an art; and the deductive and inductive methods.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
