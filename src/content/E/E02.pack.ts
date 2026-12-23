/**
 * E02 Basic problems, wealth and production: the topic pack. One invented island economy runs through the lesson. The
 * features of each factor and its reward are E06's subject and are only named here.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'E02';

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
  { id: 'c2', title: 'The three basic problems', oneLiner: 'Every economy must settle what to produce, how to produce it and for whom.', links: ['c3', 'c5', 'c8'] },
  { id: 'c3', title: 'Production possibility curve', oneLiner: 'The limit of what two goods an economy can make; moving along it shows opportunity cost, and growth shifts it out.', links: ['c2', 'c12'] },
  { id: 'c5', title: 'Money, markets and technique', oneLiner: 'A market is a system of contact that settles price and quantity; at market prices firms pick the cheapest technique.', links: ['c2', 'c8'] },
  { id: 'c8', title: 'Economic systems', oneLiner: 'Capitalist, socialist and mixed economies differ in who owns the means of production and what guides them.', links: ['c2', 'c13'] },
  { id: 'c10', title: 'Wealth', oneLiner: 'The stock of transferable goods that a person or a nation owns; income, by contrast, is a flow.', links: ['c12'] },
  { id: 'c11', title: 'Production and its factors', oneLiner: 'Production creates utility for sale, with land, labour, capital and organisation as inputs.', links: ['c13'] },
  { id: 'c12', title: 'Saving, capital and investment', oneLiner: 'Saving is income not consumed; investment adds to the capital stock; net investment allows for depreciation.', links: ['c10', 'c3'] },
  { id: 'c13', title: 'Means of production', oneLiner: 'The tools, materials and land that labour works with; who owns them shapes the relations of production.', links: ['c8', 'c11'] },
];

const lessonChecks = [
  mcq(
    'lesson:E02:01', 'c3', 'easy',
    'With all its workers busy, the island catches 100 more baskets of fish and builds 5 fewer boats. What is this on its production possibility curve?',
    [
      ['An outward shift', 'Saw one output rise and took it for growth.', 'Growth lets both goods increase. Here one rises only as the other falls.', 'key'],
      ['A move from inside the curve on to it', 'Thought that idle workers had been put to work.', 'All workers were already busy.'],
      'A movement along the curve',
      ['A move beyond the curve', 'Took more fish for a point that is out of reach.', 'A point beyond the curve cannot be reached with present resources.'],
    ],
    'Did the island’s resources change?', 'Same resources, fully used; more of one good, less of the other.', 'Moving along the curve gives up one good for the other. The boats given up are the opportunity cost of the fish.',
  ),
  mcq(
    'lesson:E02:02', 'c10', 'easy',
    'Which of these is a stock?',
    [
      'The number of boats owned on 1 January',
      ['The fish sold in a week', 'Took sales for something owned.', 'Sales are measured over a period, so they are a flow.', 'key'],
      ['The wages paid in March', 'Overlooked the period.', 'Wages for a month are a flow.'],
      ['The boats built during a year', 'Took an addition for the total.', 'What is added during a year is a flow into the stock.'],
    ],
    'Which one is measured at a single moment?', 'The count on 1 January needs no period of time.', 'Wealth is a stock, held at a point of time. Income, saving and investment are flows.',
  ),
] as const;

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**An island with two goods**',
      'The people of a small island can catch fish or build boats. They have a fixed number of workers and a fixed stock of tools. Three questions come up at every meeting.',
      '**What** should be produced, and how much of each? **How**: with many hands, or with more tools? And **for whom**: who gets the fish? Every economy, rich or poor, has to answer these three.',
    ].join('\n\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The most that the island can make in a month',
      head: ['Point', 'Boats', 'Baskets of fish', 'Fish given up for each extra boat'],
      rows: [
        ['A', '0', '900', '—'],
        ['B', '10', '800', '10'],
        ['C', '20', '600', '20'],
        ['D', '30', '300', '30'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why each extra boat costs more fish**',
      'The first boats are built by those who are poor at fishing, so little fish is lost. Later, the best fishers must be moved to the yard, and much more fish is lost for each boat.',
      'That is why the curve slopes down and bulges outward from the origin. Its slope is the marginal rate of transformation, which is the opportunity cost. If the cost stayed the same at every step, the curve would be a straight line.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Reading the curve**',
      '• **On it**: resources are fully used. **Inside it**: some are idle. **Beyond it**: out of reach for now.',
      '• **Shift outward**: economic growth, from more resources or better technique.',
      '',
      '**Who decides?**',
      '• **Capitalist** economy: private owners, wage labour, and prices set in the market.',
      '• **Socialist** economy: common ownership and a plan.',
      '• **Mixed** economy: private firms and the State side by side, as in India.',
      'A **market** is any system that brings buyers and sellers into contact, directly or not. It settles the price and the quantity. The **market mechanism** is all the markets of the economy taken together.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[0] },
  {
    type: 'text',
    md: [
      '**Wealth, production and the means of production**',
      '• **Wealth** is a stock of transferable goods owned by a person or by a nation. A Government bond is wealth to its holder, but not to the nation, because the Government owes it. **Income** is a flow over a period.',
      '• **Production** creates utility for sale. A doll made to sell is production; a doll made to play with at home is not. The inputs are land, labour, capital and organisation.',
      '• The **means of production** are the tools, materials and land that labour works with. Capital is a **produced** means of production: people first have to make it.',
      '• Marx called the owners of these means the **bourgeoisie** and the wage workers the **proletariat**. What labour adds and the owner keeps is **surplus value**.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] },
  {
    type: 'steps',
    title: 'Worked example: saving, investment and next year’s boats',
    steps: [
      { title: 'Saving', md: 'The island’s income is worth ₹ 500 lakh and it consumes ₹ 420 lakh. Saving = income − consumption = ₹ 80 lakh.' },
      { title: 'Gross investment', md: 'New boats worth ₹ 60 lakh (fixed investment) and a rise in the stock of timber of ₹ 20 lakh (inventory investment) make ₹ 80 lakh. In equilibrium, saving equals investment.' },
      { title: 'Net investment', md: 'Old boats worth ₹ 30 lakh wear out. Net investment = gross investment − depreciation = ₹ 80 lakh − ₹ 30 lakh = ₹ 50 lakh.' },
      { title: 'What does not count', md: 'If one islander buys old shares of a boat firm from another, no capital is added, so it is no investment. Buying **new** shares is portfolio investment. In the world of finance that name often covers old shares too, so go by the meaning a question gives.' },
    ],
  },
];

const cards: Card[] = [
  card(3, 'c2', 'What to produce?', 'The choice of goods and services and of how much of each, including the choice between consumer goods for now and capital goods for later.', 'A country decides whether its steel goes into tractors or cars.', 'Mixing it up with the choice of technique.'),
  card(4, 'c2', 'How to produce?', 'The choice of technique: labour-intensive (more labour) or capital-intensive (more machines). It depends on how plentiful labour and capital are.', 'A country with many workers and few machines builds roads with large gangs of workers.', 'Thinking the capital-intensive method is always better.'),
  card(5, 'c2', 'For whom to produce?', 'The question of who gets the output. The pattern of production gives a clue to it.', 'More ordinary buses and fewer luxury cars suggest production for the poor.', 'Confusing it with what to produce, which is about the goods and not the people.'),
  card(7, 'c3', 'Production possibility curve', 'It shows the largest combinations of two goods that an economy can make with its given resources and technology. It slopes down and is concave to the origin.', 'With all its workers busy, an island can have 20 boats and 600 baskets of fish, or 30 boats and 300 baskets.', 'Thinking that an economy is always on the curve. With idle resources it is inside.'),
  card(8, 'c3', 'Opportunity cost on the curve', 'The amount of one good given up for one more unit of the other. It is the slope of the curve, also called the marginal rate of transformation. If it is constant, the curve is a straight line.', 'Giving up 200 baskets of fish for 10 more boats is a cost of 20 baskets a boat.', 'Giving the total sacrifice in place of the sacrifice per unit.'),
  card(9, 'c3', 'Movements and shifts of the curve', 'Moving resources from one good to the other is a movement along the curve. More resources or better technology shift the whole curve out: economic growth. Loss of resources shifts it in.', 'New irrigation and new machines let a country make more of both goods.', 'Taking a fall in unemployment for a shift. It is a move from inside the curve towards it.'),
  card(22, 'c5', 'Market and market mechanism', 'A market is a system by which buyers and sellers are in contact, directly or through others. It settles the price and the quantity. The market mechanism is all markets taken together.', 'Growers and buyers who trade online form a market though they never meet.', 'Thinking that a market has to be a place.'),
  card(23, 'c5', 'Choosing the technique at market prices', 'In a market economy a firm picks the technique with the lowest total cost at the going wage and machine rates.', 'When wages rise, a mill may change from hand looms to power looms.', 'Costing only the labour or only the machines.'),
  card(24, 'c8', 'Capitalist, socialist and mixed economies', 'Capitalist: private ownership, profit and the market. Socialist: common ownership and a plan. Mixed: both side by side.', 'India has private and public sector banks: a mixed economy.', 'Thinking that a socialist economy has no scarcity.'),
  card(25, 'c10', 'Personal and national wealth', 'Personal wealth is what one person owns; national wealth is what the nation owns, including common property and the property of its citizens. Only transferable goods count.', 'A bridge and a citizen’s mill are both part of national wealth.', 'Counting a Government bond as wealth of the nation. The Government owes it.'),
  card(26, 'c10', 'Wealth, income and welfare', 'Wealth is a stock, held at one moment. Income is a flow, measured over a period, and the part that is saved adds to wealth. More wealth need not mean more welfare if it is badly shared or if health suffers.', 'A house is wealth; its monthly rent is income.', 'Calling a yearly income wealth.'),
  card(27, 'c11', 'Production', 'The creation of utility for sale. Goods and services both count.', 'A maker of dolls who sells them is a producer; a child who makes a doll to play with is not.', 'Leaving out services such as transport and teaching.'),
  card(28, 'c11', 'Factors of production', 'The inputs: land (gifts of nature), labour (human work), capital (made aids to production) and organisation (combining the rest and bearing the risk).', 'A canal is capital; the river that feeds it is land.', 'Calling a salaried manager the organiser. The manager is labour.'),
  card(29, 'c12', 'Saving and investment', 'Saving is income less consumption. Investment is an addition to the capital stock. In equilibrium the two are equal, but savers and investors are different people with different aims.', 'Income ₹ 500 lakh less consumption ₹ 420 lakh leaves saving of ₹ 80 lakh.', 'Thinking that saving and investment must always be equal.'),
  card(30, 'c12', 'Gross and net investment', 'Gross investment is fixed investment plus inventory investment. Net investment is gross investment less depreciation.', 'Gross ₹ 80 lakh less depreciation ₹ 30 lakh gives net ₹ 50 lakh.', 'Adding depreciation in place of taking it away.'),
  card(31, 'c12', 'Real and portfolio investment', 'Real investment adds to machines, buildings and stocks of goods. Portfolio investment is the purchase of new shares. Buying old shares from another holder is neither, though finance often uses the name for them as well.', 'Taking up shares in a company’s first issue is portfolio investment.', 'Treating every purchase of shares as an investment for the economy.'),
  card(32, 'c13', 'Means of production', 'The land, tools, machines and materials that labour works with to make output. Capital is a produced means of production.', 'Looms and yarn are means of production in a weaving mill.', 'Thinking the means can produce anything without labour.'),
  card(33, 'c13', 'Terms used by Karl Marx', 'Bourgeoisie: the owners of the means of production. Proletariat: the wage workers. Surplus value: what labour adds and the owner keeps. Relations of production: the ties between owners and workers. Mode of production: means and labour power joined in a given society.', 'A mill owner and a weaver paid by the month stand in a relation of production.', 'Swapping the names of the two classes.'),
];

const handwritten: McqQuestion[] = [
  mcq(
    hw(4), 'c3', 'easy', 'An economy produces at a point inside its production possibility curve. What does this show?',
    [
      ['Economic growth', 'Took being inside for a shift of the curve.', 'Growth moves the curve itself outward.'],
      'Unused resources',
      ['Full employment', 'Mixed up inside the curve with on the curve.', 'On the curve resources are fully used.', 'key'],
      ['Better technology', 'Thought technique had changed.', 'Better technology would move the curve out.'],
    ],
    'Could the economy make more of both goods?', 'Inside the curve → more of both is possible → some resources are idle.', 'A point below the curve can be reached, but it leaves resources idle or badly used.',
  ),
  mcq(
    hw(11), 'c10', 'medium', 'Savitri holds a Government of India bond of ₹ 50,000. How does it enter personal and national wealth?',
    [
      ['Part of both', 'Added a claim that the nation owes to itself.', 'What Savitri owns, the Government owes, so for the nation it cancels.', 'key'],
      ['Part of national wealth only', 'Took the Government’s name on the bond for ownership.', 'The Government is the borrower. The bond belongs to Savitri.'],
      ['Part of neither', 'Thought paper claims are never wealth.', 'Savitri can sell the bond, so it is personal wealth.'],
      'Part of personal wealth only',
    ],
    'Who owns it, and who owes it?', 'Savitri: an asset of ₹ 50,000. Government: a debt of ₹ 50,000. Nation: nil.', 'A Government bond held by a citizen is personal wealth, but it is a liability of the Government and adds nothing to national wealth.',
  ),
  mcq(
    hw(12), 'c12', 'medium', 'An economy’s income is ₹ 12,000 crore, of which ₹ 9,600 crore is consumed. If saving equals investment and depreciation is ₹ 700 crore, what is net investment?',
    [
      '₹ 1,700 crore',
      ['₹ 2,400 crore', 'Stopped at gross investment.', 'Depreciation has still to be taken away.', 'key'],
      ['₹ 3,100 crore', 'Added depreciation.', 'Worn-out capital is deducted, not added.'],
      ['₹ 8,900 crore', 'Took depreciation from consumption.', 'Net investment starts from saving, not from consumption.'],
    ],
    'Find saving first.', 'Saving = ₹ 12,000 crore − ₹ 9,600 crore = ₹ 2,400 crore = gross investment. Net = ₹ 2,400 crore − ₹ 700 crore = ₹ 1,700 crore.', 'In equilibrium investment equals saving. Net investment is what is left after depreciation.',
  ),
  mcq(
    hw(13), 'c13', 'medium', 'Why is capital, and not land, called a produced means of production?',
    [
      ['It alone helps to produce goods.', 'Thought that land gives no help.', 'Land helps too. The word to explain is “produced”.'],
      ['It is owned by private persons.', 'Mixed up origin and ownership.', 'Land can be privately owned as well.', 'key'],
      'It has itself to be made with the help of other factors.',
      ['It wears out and has to be replaced.', 'Named depreciation.', 'Wearing out is true of capital, but it is not why it is called “produced”.'],
    ],
    'Where does a machine come from? Where does land come from?', 'Machine ← labour + materials + older tools. Land ← nature.', 'Capital is an output before it becomes an input. Land is a gift of nature.',
  ),
  mcq(
    hw(14), 'c3', 'complex', 'The production possibility curve of country P is a straight line and that of country Q is concave to the origin. What does this tell us about the opportunity cost of a good as more of it is made?',
    [
      ['It rises in both', 'Gave the usual shape to both.', 'A straight line has one slope throughout.'],
      ['It is constant in Q and rises in P', 'Swapped the two shapes.', 'A straight line means a constant slope.', 'key'],
      ['It falls in Q and is constant in P', 'Read a concave curve as falling cost.', 'Along a concave curve each extra unit costs more of the other good.'],
      'It is constant in P and rises in Q',
    ],
    'The slope of the curve is the opportunity cost.', 'Straight line: same slope → constant cost. Concave: slope grows steeper → rising cost.', 'The slope of the curve is the marginal rate of transformation, so its shape shows how opportunity cost behaves.',
  ),
];

const ladder = [
  lessonLevel(T, 1, 'Lesson: fish, boats and three questions'),
  cardsLevel(T, 2, 'Cards: problems, wealth and production'),
  questionLevel(T, 3, 'recognition', 'Name the idea', 8, 0.8, { templateIds: ['E02.which-basic-problem', 'E02.ppc-term', 'E02.national-wealth', 'E02.which-factor', 'E02.kind-of-investment'], handwrittenIds: [hw(4)] }),
  questionLevel(T, 4, 'practice', 'First steps', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Figures with hints', 8, 0.7, { templateIds: ['E02.opportunity-cost', 'E02.net-investment', 'E02.least-cost-technique', 'E02.capital-stock-next-year'], handwrittenIds: [hw(12)] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Wealth, systems and markets', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: [hw(11), hw(13)] }),
  questionLevel(T, 7, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: [hw(14)] }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Labour-intensive technique', definition: 'A method of production that uses relatively more labour and less capital.' },
  { term: 'Capital-intensive technique', definition: 'A method of production that uses relatively more capital and less labour.' },
  { term: 'Production possibility curve', definition: 'A curve of the largest combinations of two goods that an economy can make with its resources and technology.' },
  { term: 'Marginal rate of transformation', definition: 'The slope of the production possibility curve: how much of one good is given up for one more unit of the other.' },
  { term: 'Market mechanism', definition: 'All the markets of an economy taken together, settling the prices and quantities of goods and services.' },
  { term: 'Wealth', definition: 'The stock of transferable goods owned by a person or a nation at a point of time.' },
  { term: 'Income', definition: 'The flow of purchasing power to a person or a nation over a period.' },
  { term: 'Saving', definition: 'Income less consumption.' },
  { term: 'Capital stock', definition: 'All the machines, buildings and stocks of goods that an economy has at a point of time.' },
  { term: 'Net investment', definition: 'Gross investment less depreciation.' },
  { term: 'Mixed economy', definition: 'An economy in which private firms and the State both own means of production.' },
  { term: 'Surplus value', definition: 'In Marx’s theory, the value that labour adds and the owner of the means of production keeps.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P04',
    unitId: 'P04-M1',
    unitTitle: 'Basic concepts',
    title: 'Basic problems, wealth and production',
    summary: 'What, how and for whom to produce; the production possibility curve and opportunity cost; markets and economic systems; wealth, income and welfare; production and its factors; saving, capital and investment; and the means of production.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
