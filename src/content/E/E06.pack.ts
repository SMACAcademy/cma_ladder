/**
 * E06 Theory of production: the topic pack (concepts, lesson, cards, hand-written questions, ladder
 * and glossary). Conventions: marginal product of a worker is the rise in total product from the row
 * before; average product is total product ÷ workers; stage 1 ends where marginal product equals
 * average product, stage 2 where marginal product is zero; MRTS of X for Y is the Y given up per
 * extra unit of X, reported as a positive number. Curves are given in words or tables.
 */
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';

const T = 'E06';
const HW = 'hw';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c1',
    title: 'What production means',
    oneLiner: 'Production is the creation of utility for sale. Its four factors earn rent, wages, interest and profit.',
    links: ['c2', 'c5'],
  },
  {
    id: 'c2',
    title: 'Features of land and labour',
    oneLiner: 'Land is a limited, immobile gift of nature; labour is perishable and cannot be separated from the worker.',
    links: ['c1', 'c3', 'c4'],
  },
  {
    id: 'c3',
    title: 'Capital and what it does',
    oneLiner: 'Capital is made by people: it supplies tools, materials and transport, and pays factors before goods are sold.',
    links: ['c2', 'c4'],
  },
  {
    id: 'c4',
    title: 'The entrepreneur',
    oneLiner: 'The entrepreneur starts the business, takes the main decisions, chooses the technology, innovates and bears the result.',
    links: ['c2', 'c3'],
  },
  {
    id: 'c5',
    title: 'Production function and the two runs',
    oneLiner: 'Q = f(L, K) gives the most output from given inputs and technology; the short run has a fixed input, the long run has none.',
    links: ['c1', 'c6', 'c8'],
  },
  {
    id: 'c6',
    title: 'Total, average and marginal product',
    oneLiner: 'AP = TP ÷ L and MP = TPₙ − TPₙ₋₁; marginal product above the average pulls it up, and below the average pulls it down.',
    links: ['c5', 'c7'],
  },
  {
    id: 'c7',
    title: 'Law of variable proportions',
    oneLiner: 'With one input varied, returns rise, then diminish, then turn negative; a rational producer stays in stage 2.',
    links: ['c6', 'c8'],
  },
  {
    id: 'c8',
    title: 'Returns to scale',
    oneLiner: 'With all inputs varied together, output rises more than, as much as, or less than in proportion.',
    links: ['c5', 'c7'],
  },
];

// ---------------------------------------------------------------- the story schedule

const MP = [30, 70, 80, 60, 40, 20, 0, -20];
const TP = MP.map((_, i) => MP.slice(0, i + 1).reduce((a, b) => a + b, 0));
const AP = TP.map((t, i) => t / (i + 1));
const show = (x: number) => (x < 0 ? `−${Math.abs(x)}` : Number.isInteger(x) ? String(x) : toDecimals(x, 2));

const STAGE = ['Stage 1', 'Stage 1', 'Stage 1', 'Stage 1 ends', 'Stage 2', 'Stage 2', 'Stage 2 ends', 'Stage 3'];

// ---------------------------------------------------------------- lesson checks

const lessonChecks: McqQuestion[] = [
  {
    id: 'lesson:E06:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c6',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'With 5 workers a workshop makes 350 trays a day. With 6 workers it makes 390 trays. What is the marginal product of the 6th worker?' },
    conventions: ['Marginal product of a worker = total product with that worker − total product without that worker.'],
    hints: ['Marginal product is the rise in total product when one more worker joins.'],
    working: [{ title: 'Marginal product', text: '390 − 350 = 40 trays' }],
    explanation: 'The 6th worker raises output from 350 to 390 trays, so adds 40 trays.',
    options: [
      { id: 'a', text: '65 trays' },
      { id: 'b', text: '40 trays' },
      { id: 'c', text: '70 trays' },
      { id: 'd', text: '390 trays' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Gave average product.', why: '390 ÷ 6 is the output per worker, not what the 6th worker adds.', key: true },
      { value: 'c', mistake: 'Gave the average product of the 5 workers.', why: '350 ÷ 5 is the earlier average, not an addition.' },
      { value: 'd', mistake: 'Gave total product.', why: 'Marginal product is the rise in the total, not the total.' },
    ],
  },
  {
    id: 'lesson:E06:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c8',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'A firm raises all its inputs by 20% and its output rises by 12%. What does this show?' },
    conventions: ['Technology does not change, and all inputs are varied in the same proportion.'],
    hints: ['Compare the percentage rise in output with the percentage rise in inputs.'],
    working: [{ title: 'Compare', text: 'Output rises by 12%, less than the 20% rise in all inputs.' }],
    explanation: 'Output rises less than in proportion to all the inputs, so returns to scale are decreasing.',
    options: [
      { id: 'a', text: 'Increasing returns to scale' },
      { id: 'b', text: 'Constant returns to scale' },
      { id: 'c', text: 'Decreasing returns to scale' },
      { id: 'd', text: 'Negative returns to a variable factor' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Thought any rise in output shows increasing returns.', why: 'Returns to scale compare proportions: output must rise by more than 20%.', key: true },
      { value: 'b', mistake: 'Took an equal rise in inputs to mean an equal rise in output.', why: 'Constant returns need output to rise by the same 20%.' },
      { value: 'd', mistake: 'Used the short-run law.', why: 'That law needs a fixed input, and here output is rising.' },
    ],
  },
];

// ---------------------------------------------------------------- lesson

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One small kitchen in Nashik**',
      'Meera makes pickles for sale in a rented kitchen with one cooker and one long table. The kitchen stays as it is for now, so the only thing Meera can change is the number of workers.',
      '',
      'One worker alone has to chop, cook and pack, and gets 30 jars done in a day. A second worker lets them split the jobs, and the day’s output jumps to 100 jars. A third takes it to 180. The fourth is useful too, but by the sixth the table is crowded, the seventh just stands and waits, and the eighth gets in everyone’s way, so that output falls.',
      '',
      'Meera’s kitchen shows nearly all of this topic: production, a fixed factor, a variable factor, and the three stages of returns. Later Meera will take a bigger kitchen with more of everything, and that raises a different question.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Production and its four factors**',
      '**Production** in economics is the creation of utility, in goods or services, **for sale**. A meal cooked for one’s own family is not production; the same meal sold in a hotel is.',
      [
        '• **Land** means all natural resources. It is a gift of nature, limited in supply, immobile and of varied fertility, and early writers held that it is subject to diminishing returns. It earns **rent**.',
        '• **Labour** is physical or mental work done to earn an income. It is perishable, inseparable from the worker and unequal in efficiency, and its bargaining power is weak. At high wages people may choose leisure, so its supply curve can bend backward. It earns **wages**.',
        '• **Capital** is made by people. It supplies tools, machines, raw materials and transport, raises the output of each worker, and pays wages before the goods are sold. It earns **interest**.',
        '• The **entrepreneur** starts the business, takes the main decisions, chooses the technology, innovates, pays the other factors and bears the **profit** or loss.',
      ].join('\n'),
      '',
      '**The production function**',
      'A **production function**, Q = f(L, K), states the technical relationship between inputs and output: the most output that given inputs can yield in a period, under a given state of technology. A new technique means a new function.',
      '',
      'The **short run** is a period in which at least one input is fixed. The **long run** is one in which all inputs can vary. The difference is not a number of months: it is about what the firm is able to change. Short-run behaviour is the subject of the law of variable proportions, and long-run behaviour is the subject of returns to scale.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Meera’s kitchen: output in jars a day',
      head: ['Workers', 'Total product', 'Marginal product', 'Average product', 'Where it lies'],
      rows: MP.map((m, i) => [String(i + 1), String(TP[i]), show(m), show(AP[i] as number), STAGE[i] as string]),
    },
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'why',
    md: [
      '**Why marginal product pulls the average with it**',
      'Think of a cricket batter’s average. A score above the average lifts it, and a score below the average lowers it, even if that score is better than the last one. So while marginal product is above average product, the average rises; where they are equal, the average is at its highest; once marginal product is below it, the average falls.',
      'That is also why marginal product can start falling while the average still rises: it only has to stay above the average. In Meera’s kitchen the 4th worker adds less than the 3rd, yet the average does not fall, because 60 jars equals the average of 60.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Worked example: reading the three stages from a table',
    steps: [
      { title: 'The law and what it assumes', md: 'The law of variable proportions (also the law of diminishing returns, or of returns to a variable input) says that as more of one input joins fixed inputs, its marginal product must eventually fall. It assumes given technology and at least one fixed input, and it deals in physical quantities, not money. It does not apply where factors must be used in fixed proportions: there the marginal product of the extra input is zero, not diminishing.' },
      { title: 'Work out MP and AP', md: 'MP is the gap between neighbouring totals; AP is the total divided by workers. The table above has both.' },
      { title: 'Stage 1 (increasing returns)', md: 'It runs until MP equals AP, at 4 workers. Total product first rises at an increasing rate while MP rises, up to the point of inflexion, and then at a falling rate. AP rises throughout. The fixed kitchen is under-used, and workers can specialise.' },
      { title: 'Stage 2 (diminishing returns)', md: 'It runs from 4 to 7 workers, where MP reaches zero and total product is highest. Both MP and AP fall but stay positive, because the fixed factor is now inadequate and no perfect substitute for it exists.' },
      { title: 'Stage 3 (negative returns)', md: 'Beyond 7 workers MP is negative and total product falls. Workers get in each other’s way.' },
      { title: 'The rational producer', md: 'Stage 1 leaves the fixed factor under-used and stage 3 wastes the variable factor, so both are stages of economic absurdity. A rational producer works in stage 2, and the exact point depends on factor prices.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Law of variable proportions and returns to scale compared',
      head: ['Point', 'Law of variable proportions', 'Returns to scale'],
      rows: [
        ['Period', 'Short run', 'Long run'],
        ['What varies', 'One input, others fixed', 'All inputs, in the same proportion'],
        ['Factor proportions', 'Change', 'Stay the same'],
        ['Possible results', 'Increasing, diminishing, negative returns', 'Increasing, constant, decreasing returns'],
        ['Main causes', 'Use of the fixed factor; imperfect substitutes', 'Indivisibility, specialisation; difficulties of management'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Returns to scale**',
      'Now all inputs change together. If output rises by a **larger** proportion, returns to scale are **increasing** (lumpy factors get fully used, specialisation grows, a bigger container holds much more for the material used). If it rises in the **same** proportion, they are **constant**, also called a linear homogeneous production function. If it rises by a **smaller** proportion, they are **decreasing**, because management, coordination and control get harder. Returns to scale are settled by technology, not by the firm’s economic decisions or by the market.',
      '',
      'Do not confuse increasing returns to scale (long run, all inputs) with increasing marginal returns (short run, one input).',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why growth in size helps at first and hurts later**',
      'A bigger kitchen lets Meera give each worker one job, and it lets a costly packing machine run all day. That is division of labour and fuller use of an indivisible factor, so output grows faster than the inputs.',
      'With ten kitchens, orders go astray and nobody can watch every table. Trouble in managing and coordinating then makes output grow more slowly than the inputs.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `E06.card-${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

const cards: Card[] = [
  card(
    1,
    'c1',
    'Production in economics',
    'The creation of utility, in goods or in services, for sale in the market.',
    'A paid tutor produces; a parent teaching a child at home out of affection does not.',
    'Thinking production means making material goods only, or creating matter.',
  ),
  card(
    3,
    'c2',
    'Land as a factor of production',
    'All natural resources: a gift of nature, limited in total supply, immobile and of varied fertility. Its supply is perfectly inelastic to the economy and relatively elastic to one firm. Its reward is rent.',
    'A town’s total land does not grow when rents rise, yet one shopkeeper can rent a second plot.',
    'Saying land’s supply is perfectly inelastic to a single firm too.',
  ),
  card(
    4,
    'c2',
    'Labour as a factor of production',
    'Mental or physical effort done for a reward. It is perishable, inseparable from the worker and unequal in efficiency, with poor bargaining power. Its supply curve can bend backward at high wages. Its reward is wages.',
    'A driver who misses a day cannot store that day’s work for later; a person singing for fun is not supplying labour.',
    'Counting work done out of love and affection as labour.',
  ),
  card(
    5,
    'c3',
    'Capital',
    'The part of wealth used for further production: a produced means of production. It is a stock that yields a flow of income. Idle wealth is not capital. Its reward is interest.',
    'A family’s gold kept in a locker is wealth; the looms a weaver works with are capital.',
    'Calling capital a primary factor, or treating all wealth as capital.',
  ),
  card(
    8,
    'c4',
    'Functions of the entrepreneur',
    'Starting the business, taking the main decisions, choosing the technology, bringing in new methods and products, paying the other factors, and bearing the profit or loss.',
    'After a poor season a hotel owner still pays the staff in full and bears the loss.',
    'Thinking profit is fixed in advance like wages or interest.',
  ),
  card(
    10,
    'c5',
    'Production function',
    'The technical relationship between inputs and output: the maximum output from given inputs, in a given period, under a given state of technology. Written Q = f(L, K).',
    'A new machine design gives more shirts from the same inputs, so the whole function changes.',
    'Bringing input prices into it: a production function is about quantities.',
  ),
  card(
    11,
    'c5',
    'Short run and long run',
    'The short run has at least one fixed input. In the long run all inputs can vary. The two are told apart by what can change, not by months or years.',
    'More workers in the same factory is the short run; a new factory with more workers is the long run.',
    'Defining the short run as less than a year.',
  ),
  card(
    12,
    'c6',
    'TP, AP and MP',
    'Total product is all the output. Average product = TP ÷ units of the variable factor. Marginal product = TPₙ − TPₙ₋₁. Adding up all the marginal products gives total product.',
    'If 4 workers make 240 units and 5 make 280, then AP at 5 is 56 units and MP of the 5th is 40 units.',
    'Dividing total product by the workers and calling it marginal product.',
  ),
  card(
    13,
    'c6',
    'How MP and AP are related',
    'When AP rises, MP is above AP. When AP is highest, MP equals AP. When AP falls, MP is below AP. MP can fall while AP is still rising.',
    'With an average of 60 and a new worker’s MP of 80, the average rises; with an MP of 40, it falls.',
    'Thinking AP falls as soon as MP falls.',
  ),
  card(
    14,
    'c7',
    'Law of variable proportions: the stages',
    'Stage 1 runs up to the highest AP, where MP equals AP. Stage 2 runs from there until MP is zero and TP is highest. In stage 3 MP is negative and TP falls. Assumes given technology, a fixed input and variable proportions.',
    'If MP equals AP at 4 workers and MP is zero at 7, then 5 workers are in stage 2 and 8 workers are in stage 3.',
    'Ending stage 1 where MP is highest instead of where AP is highest.',
  ),
  card(
    15,
    'c7',
    'Where a rational producer works',
    'In stage 2 only. Stage 1 leaves the fixed factor under-used and stage 3 has a negative MP, so these are stages of economic absurdity. The exact point in stage 2 depends on factor prices.',
    'Even if extra workers were free, a firm would not go past the point where MP is zero.',
    'Choosing stage 1 because returns are rising there.',
  ),
  card(
    16,
    'c8',
    'Returns to scale',
    'All inputs change in the same proportion. Output up by more: increasing. Output up by the same: constant, or linear homogeneous. Output up by less: decreasing.',
    'All inputs up 10% and output up 15% shows increasing returns to scale.',
    'Mixing this up with the law of variable proportions, where one input is fixed.',
  ),
  card(
    22,
    'c3',
    'Functions of capital',
    'It supplies tools and machines, raises the output of each worker, supplies raw materials, provides transport, creates jobs, and pays factors before the goods are sold.',
    'A builder pays masons every week, long before the flats are sold.',
    'Treating all money as capital. Money is capital only when it helps in further production.',
  ),
  card(
    23,
    'c7',
    'Why returns diminish',
    'The fixed factor becomes too small for the variable one, the factors cannot fully replace each other, and the mix moves away from the best proportion.',
    'Eight workers at one table get in one another’s way.',
    'Blaming the extra workers. The law assumes that all units of labour are alike.',
  ),
  card(
    24,
    'c8',
    'Causes of changing returns to scale',
    'Increasing: division of labour, indivisible factors, discounts on large orders. Decreasing: trouble in managing and coordinating a very large firm.',
    'A packing machine too big for a small unit is fully used in a large one.',
    'Giving crowding on a fixed machine as the cause. That belongs to the short run.',
  ),
];

// ---------------------------------------------------------------- hand-written questions

interface HwSpec {
  n: number;
  conceptId: string;
  difficulty: 'easy' | 'medium' | 'complex';
  text: string;
  conventions: string[];
  hints: string[];
  working: [string, string][];
  explanation: string;
  /** Options in display order a to d. */
  options: [string, string, string, string];
  answer: OptionId;
  /** Mistakes for the three wrong options, by option id; `key` marks the most important one. */
  errors: Partial<Record<OptionId, { mistake: string; why: string; key?: true }>>;
}

const IDS: OptionId[] = ['a', 'b', 'c', 'd'];

function hw(s: HwSpec): McqQuestion {
  return {
    id: `hw:${T}:${String(s.n).padStart(2, '0')}`,
    templateId: HW,
    topicId: T,
    conceptId: s.conceptId,
    kind: 'mcq',
    difficulty: s.difficulty,
    marks: 1,
    prompt: { text: s.text },
    conventions: s.conventions,
    hints: s.hints,
    working: s.working.map(([title, text]) => ({ title, text })),
    explanation: s.explanation,
    options: s.options.map((text, i) => ({ id: IDS[i] as OptionId, text })),
    answer: s.answer,
    errors: IDS.filter((id) => id !== s.answer).map((id) => {
      const e = s.errors[id];
      if (!e) throw new Error(`hw ${s.n}: option ${id} has no mistake`);
      return e.key ? { value: id, mistake: e.mistake, why: e.why, key: true } : { value: id, mistake: e.mistake, why: e.why };
    }),
  };
}

const handwritten: Question[] = [
  hw({
    n: 2,
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Which of these is true of the supply of land?',
    conventions: [],
    hints: ['Think of the whole economy first, then one firm.'],
    working: [['Reasoning', 'Total land cannot change with demand, but one firm can get more of it by outbidding others.']],
    explanation: 'Land is perfectly inelastic in supply to the economy and relatively elastic to a single firm.',
    options: [
      'Fixed for the economy, but elastic to one firm',
      'Fixed for one firm, but elastic to the economy',
      'Perfectly elastic to the economy and to one firm',
      'Relatively elastic to the economy whenever rent rises',
    ],
    answer: 'a',
    errors: {
      b: { mistake: 'Swapped the economy and the firm.', why: 'One firm can get more land; the economy cannot.', key: true },
      c: { mistake: 'Thought land can be had in any amount.', why: 'Land is strictly limited in quantity.' },
      d: { mistake: 'Thought a higher rent brings more land into existence.', why: 'No change in demand affects the amount of land that exists.' },
    },
  }),
  hw({
    n: 4,
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Which function of an entrepreneur can never be handed to a paid manager?',
    conventions: [],
    hints: ['Ask who stands to lose if the business fails.'],
    working: [['Reasoning', 'Almost all tasks can be delegated, but the final risk of the business stays with the entrepreneur.']],
    explanation: 'Risk and uncertainty bearing cannot be delegated, which makes it the entrepreneur’s most important function.',
    options: ['Supervising the workers', 'Keeping the accounts', 'Bearing uncertainty', 'Buying raw materials'],
    answer: 'c',
    errors: {
      a: { mistake: 'Thought supervision cannot be delegated.', why: 'Supervision is the very work of a paid manager.', key: true },
      b: { mistake: 'Thought accounts need the entrepreneur.', why: 'Accountants are hired for this.' },
      d: { mistake: 'Thought purchasing needs the entrepreneur.', why: 'A purchase officer can do this.' },
    },
  }),
  hw({
    n: 5,
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'What separates the short run from the long run in production?',
    conventions: [],
    hints: ['Think about what the firm is able to change.'],
    working: [['Test', 'If at least one input cannot be changed, it is the short run.']],
    explanation: 'The short run has at least one fixed input; in the long run all inputs can vary.',
    options: [
      'Whether at least one input is fixed',
      'Whether the period is under one year',
      'Whether the firm makes a profit',
      'Whether technology is given',
    ],
    answer: 'a',
    errors: {
      b: { mistake: 'Measured the runs by the calendar.', why: 'The distinction is not related to any particular measure of time.', key: true },
      c: { mistake: 'Brought in profit.', why: 'The runs are about inputs, not results.' },
      d: { mistake: 'Took a shared assumption for the difference.', why: 'A production function assumes given technology in both runs.' },
    },
  }),
  hw({
    n: 6,
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The average product of 5 workers is 48 units, and the average product of 6 workers is 45 units. What is the marginal product of the 6th worker?',
    conventions: ['Marginal product of a worker = total product with that worker − total product without that worker.', 'Average product = total product ÷ number of workers.'],
    hints: ['Turn each average back into a total first.'],
    working: [
      ['Totals', '5 × 48 = 240 and 6 × 45 = 270'],
      ['Marginal product', '270 − 240 = 30 units'],
    ],
    explanation: 'The totals are 240 and 270, so the 6th worker adds 30 units. It is below the average, so the average falls.',
    options: ['45 units', '18 units', '30 units', '270 units'],
    answer: 'c',
    errors: {
      a: { mistake: 'Took the new average to be the marginal product.', why: 'The two are equal only where average product is highest.', key: true },
      b: { mistake: 'Multiplied the fall in the average by the 6 workers.', why: 'The two totals use different numbers of workers, so this skips a step.' },
      d: { mistake: 'Stopped at total product.', why: 'Marginal product is the rise in total product.' },
    },
  }),
  hw({
    n: 7,
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'At a firm’s present employment, marginal product is falling and positive, and is below average product. In which stage of the law of variable proportions is the firm?',
    conventions: ['Stage 1 ends at the employment where marginal product equals average product. Stage 2 ends at the employment where marginal product is zero.'],
    hints: ['Marginal product below average means that the average is already falling.'],
    working: [['Reasoning', 'AP is falling and MP is above zero, so the firm is past stage 1 and has not reached stage 3.']],
    explanation: 'Marginal and average product both falling and positive is stage 2, the stage a rational producer chooses.',
    options: ['Stage 2', 'Stage 3', 'Stage 1, with marginal product rising', 'Stage 1, with marginal product falling'],
    answer: 'a',
    errors: {
      b: { mistake: 'Took falling marginal product for negative marginal product.', why: 'Stage 3 needs a negative marginal product.' },
      c: { mistake: 'Ignored that marginal product is falling.', why: 'The question says it is falling.' },
      d: { mistake: 'Did not compare marginal product with average product.', why: 'In stage 1 marginal product stays above average product.', key: true },
    },
  }),
  hw({
    n: 8,
    conceptId: 'c8',
    difficulty: 'easy',
    text: 'Which of these describes constant returns to scale?',
    conventions: [],
    hints: ['Returns to scale vary all inputs together.'],
    working: [['Definition', 'All inputs doubled and output doubled.']],
    explanation: 'Under constant returns to scale, output rises in the same proportion as all the inputs.',
    options: [
      'One input doubled and output doubled',
      'All inputs doubled and output more than doubled',
      'All inputs doubled and output less than doubled',
      'All inputs doubled and output exactly doubled',
    ],
    answer: 'd',
    errors: {
      a: { mistake: 'Varied one input only.', why: 'Returns to scale need all inputs to change together.', key: true },
      b: { mistake: 'Described increasing returns to scale.', why: 'Constant returns need output to rise in the same proportion.' },
      c: { mistake: 'Described decreasing returns to scale.', why: 'Constant returns need output to rise in the same proportion.' },
    },
  }),
];

// ---------------------------------------------------------------- ladder

const hwIds = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: one small kitchen'),
  cardsLevel(T, 2, 'Cards: factors, stages and scale'),
  questionLevel(T, 3, 'recognition', 'Spot the idea', 10, 0.8, {
    templateIds: ['E06.factor-reward', 'E06.feature-of-a-factor', 'E06.what-capital-does', 'E06.short-or-long-run'],
    handwrittenIds: hwIds(2, 5, 8),
  }),
  questionLevel(T, 4, 'practice', 'First schedules', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(2) }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(6) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Production and its factors', 10, 0.7, {
    templateIds: [
      'E06.is-it-production',
      'E06.land-or-labour',
      'E06.function-of-the-entrepreneur',
      'E06.production-function-ideas',
    ],
    handwrittenIds: hwIds(4),
  }),
  questionLevel(T, 7, 'medium', 'Products, stages and scale', 10, 0.7, {
    templateIds: [
      'E06.mp-from-ap',
      'E06.mp-meets-ap',
      'E06.stage-from-behaviour',
      'E06.marginal-falls-from',
      'E06.scale-causes',
    ],
    handwrittenIds: hwIds(6, 7),
  }),
  questionLevel(T, 8, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, {
    kinds: ['mcq'],
    difficulty: ['easy', 'medium', 'complex'],
    handwrittenIds: hwIds(7),
  }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Production', definition: 'The creation of utility in goods and services with the intention to exchange them in the market.' },
  { term: 'Factors of production', definition: 'The inputs used in production: land, labour, capital and the entrepreneur.' },
  { term: 'Entrepreneur', definition: 'The person who starts a business, brings the factors together, innovates and bears the profit or loss.' },
  { term: 'Production function', definition: 'The technical relationship between inputs and the maximum output, for a given period and state of technology.' },
  { term: 'Short run', definition: 'A period in which at least one input is fixed.' },
  { term: 'Long run', definition: 'A period in which all inputs can be varied.' },
  { term: 'Total product', definition: 'All the output obtained from the factors employed.' },
  { term: 'Average product', definition: 'Total product divided by the units of the variable factor.' },
  { term: 'Marginal product', definition: 'The change in total product from one more unit of the variable factor.' },
  { term: 'Law of variable proportions', definition: 'As more of one input is used with others fixed, its marginal product must eventually fall; also called the law of diminishing returns.' },
  { term: 'Returns to scale', definition: 'The behaviour of output when all inputs change in the same proportion.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P04',
    unitId: 'P04-M1',
    unitTitle: 'Basic concepts',
    title: 'Theory of production',
    summary:
      'What production means, the four factors with their features, functions and rewards, the production function, the short and long run, total, average and marginal product, the law of variable proportions, and returns to scale.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
