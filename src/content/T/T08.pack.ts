/**
 * T08 Product design, product life cycle and design thinking: the topic pack. What design decides, from wish to figure, the
 * marks of a good design, fewer parts and kinds, the four stages of a life cycle and what fits them, and design thinking.
 */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { lineChart } from './T02.drawing';

const T = 'T08';

const concepts: Concept[] = [
  { id: 'c1', title: 'What product design decides', oneLiner: 'Value, cost, ease of making and time to market are settled on the drawing.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'From a wish to a figure', oneLiner: 'The voice of the customer becomes requirements that can be measured.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Marks of a good design', oneLiner: 'Easy to use, reliable, durable, pleasing, easy to repair, safe.', links: ['c2'] },
  { id: 'c4', title: 'Fewer parts, fewer kinds', oneLiner: 'Simplify, standardise, build from modules, and weigh function against cost.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'The life of a product', oneLiner: 'Introduction, growth, maturity, decline.', links: ['c6'] },
  { id: 'c6', title: 'What fits each stage', oneLiner: 'Make it known, keep up, stand out, leave in good order.', links: ['c5', 'c1'] },
  { id: 'c7', title: 'Design thinking', oneLiner: 'Empathise, define, ideate, prototype, test, and back again.', links: ['c2', 'c3'] },
];

// ---------------------------------------------------------------- the worked example: a lunch box that leaks

/** Six parts instead of eleven; each part costs ₹ 3 to buy, store and fit. The better seal costs ₹ 4 more. */
export const BOX = { before: 11, after: 6, part: 3, seal: 4, tools: 198_000, yearly: 40_000 };
export const SAVED = (BOX.before - BOX.after) * BOX.part - BOX.seal;
export const NEEDED = BOX.tools / SAVED;

/** Sales over a life: the soap climbs slowly and stays, the phone rises and falls. In thousands, at chosen points of time. */
const SOAP: [number, number][] = [[0, 0], [1, 4], [2, 9], [3, 18], [4, 32], [5, 46], [6, 56], [7, 61], [8, 63], [9, 64], [10, 64], [11, 63], [12, 61], [13, 57], [14, 50], [15, 41], [16, 32]];
const PHONE: [number, number][] = [[0, 0], [0.6, 6], [1.2, 22], [1.8, 50], [2.4, 76], [3, 88], [3.6, 86], [4.2, 70], [4.8, 44], [5.4, 22], [6, 9], [6.6, 2]];
const curves = lineChart({
  x: { from: 0, to: 16, ticks: [[0, 'launch']], title: 'Time' },
  y: { from: 0, to: 100, ticks: [], title: 'Sales' },
  curves: [
    { points: SOAP, thick: true, name: { text: 'Soap', at: [10.2, 68] } },
    { points: PHONE, dashed: true, name: { text: 'Phone', at: [3.9, 90] } },
  ],
});

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'The team has 40 ideas for a better lid on cards. What is the next stage of design thinking?',
    hints: ['How can ideas be shown to users without spending much?'],
    working: 'Empathise, define, ideate, then prototype and test.',
    explanation: 'Prototype. The most promising ideas become quick, cheap models that people can hold in their hands.',
    choices: [
      ['Test', 'Skipped a stage.', 'Users can only try what is there to be tried. First a model is needed.', 'key'],
      'Prototype',
      ['Define', 'Went back without a reason.', 'The problem has been stated: the lid leaks when the bag tips over.'],
      ['Empathise', 'Began again from the start.', 'The talks with users have been held. A test may bring the team back to them later.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Sales of a snack were 30, 52 and 90 lakh in the last three years. This year they are 97 lakh, and next year 98 lakh are expected. Which stage has the snack reached?',
    hints: ['Look at the growth from year to year, not only at the level.'],
    working: 'Growth: 73%, 73%, 8%, 1%.',
    explanation: 'Maturity. After two years of strong growth, sales now hardly rise. The market is nearly full.',
    choices: [
      ['Growth, as sales still rise', 'Looked at the direction only.', 'From 73% to 8% and then 1%: the curve has flattened.', 'key'],
      ['Decline, as the growth rate has fallen', 'Took a falling rate for falling sales.', 'Sales themselves are at their highest.'],
      ['Introduction, as next year is still uncertain', 'Took doubt for a beginning.', 'The snack has been selling well for years.'],
      'Maturity, as sales are high and nearly level',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A lunch box that leaks**',
      'It costs little, looks nice and sells well. Then curry runs over the school books, and nobody buys it twice. The fault lies in the drawing, not in the works.',
      '',
      '**Product design** settles what a product does, looks like and is made of. With it, much else is settled:',
      '- **Value:** does it do what people need, also what they do not say?',
      '- **Cost:** material, parts and processes follow from the drawing. Later, little can be changed.',
      '- **Ease of making:** can our machines and people make it well?',
      '- **Time to market:** who comes late misses the first buyers and the best prices.',
      '',
      '**What the designer has to weigh:** function, form and cost pull against each other. A new product may take buyers from our own older ones. It has to be packed and shown. And it should work with what people already have, with room for a later upgrade.',
      '',
      '**From wish to figure.** “It must not leak” is the **voice of the customer**. The works needs a requirement: “no drop in 10 minutes upside down”. On the way to the shop stand five steps: collect ideas, **screen** them, draw up the **specification**, build and test **prototypes**, and **launch**.',
      '',
      '**Marks of a good design:** easy to use, reliable (works each time), durable (lasts long), pleasing to the eye, easy to clean and repair, and safe, even if used wrongly. All this at a cost that buyers will pay for.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Design thinking: five stages, with the lunch box',
    steps: [
      { title: 'Empathise', md: 'Watch and listen. A team goes to school with ten children. The boxes lie in the bag on their side, and small hands do not press the lid down fully.' },
      { title: 'Define', md: 'State the problem from the user’s side: “A child of seven must be able to close the box tightly without help.” Not: “We need a new clip.” That would be a solution already.' },
      { title: 'Ideate', md: 'Collect many ideas. Nobody judges yet. A screw lid? A magnet? A lid that clicks loudly?' },
      { title: 'Prototype', md: 'Make cheap models of the best three. Cardboard and glue will do.' },
      { title: 'Test', md: 'Children close the models, and the team looks on. The click works, but the lid is hard to open. So **back** to the ideas.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Four tools against needless cost',
      head: ['Tool', 'What it does', 'With the lunch box'],
      rows: [
        ['Simplification', 'Fewer parts, steps or kinds', 'Clip and lid in one piece'],
        ['Standardisation', 'One agreed size or part for many uses', 'The same seal in all boxes of the firm'],
        ['Modular design', 'Many products from a few ready blocks', 'One box, three inserts, five colours of lid'],
        ['Value analysis', 'What does a part do, and can the same be had for less?', 'The metal name plate shows the name: print it instead'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: does the new box pay?',
    md: [
      `The new box has ${BOX.after} parts instead of ${BOX.before}. Each part costs ₹ ${BOX.part} to buy, store and fit. The better seal costs ₹ ${BOX.seal} more. New tools cost ₹ 1,98,000.`,
      '',
      `**1. Saved a box:** ${BOX.before - BOX.after} parts × ₹ ${BOX.part} − ₹ ${BOX.seal} = **₹ ${SAVED}**.`,
      `**2. Boxes that pay for the tools:** ₹ 1,98,000 ÷ ₹ ${SAVED} = **${NEEDED.toLocaleString('en-IN')} boxes**.`,
      `**3. Compare with the life that is left.** At 40,000 boxes a year, the tools are paid for in ${(NEEDED / BOX.yearly) * 12} months.`,
      '',
      'If the box were near the end of its life, with 10,000 more to be sold, the same redesign would lose money. So look at the life cycle before you spend on a design. And the box no longer leaks, which is worth more than the ₹ 11.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: curves,
    alt: 'Two curves of sales over time. The thick curve for soap rises slowly, stays high and level for a long time, and then falls slowly. The dashed curve for a phone rises steeply to a higher peak soon after the launch and falls back to almost nothing while the soap is still growing.',
  },
  {
    type: 'table',
    table: {
      caption: 'The life cycle of a product',
      head: ['Stage', 'Sales and profit', 'What the firm does', 'Production'],
      rows: [
        ['Introduction', 'Low sales, often a loss', 'Makes the product known, finds first buyers', 'Small lots, frequent changes'],
        ['Growth', 'Sales climb quickly, profit rises, rivals come', 'Wins buyers and dealers fast', 'Adds capacity, moves towards a line'],
        ['Maturity', 'Highest sales, hardly any growth; margins under pressure', 'Stands out, cuts cost, keeps its customers, finds new uses', 'Large steady volume, low cost'],
        ['Decline', 'Sales fall for years', 'Harvests, sells the line or ends it in good order', 'Frees capacity, keeps spare parts'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does a firm need products of different ages?**',
      'A new product costs more than it brings. A mature one brings more than it needs. If all products are mature, the firm earns well today and has nothing for tomorrow. If all are new, it may run out of money first.',
      '- The top of maturity is called **saturation**: nearly everybody who wants the product has it. Some lists count it as a stage of its own, before decline, and so arrive at five stages.',
      '- A new use, a new group of buyers or a better variant can **stretch** the life of a product.',
      '- The curve is a picture of what is usual, not a law. A rainy month is no decline, and some goods stay mature for fifty years.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Product design', 'Settling what a product does, what it looks like, what it is made of and how it can be made.', 'Lid, seal, size and plastic of a lunch box.', 'Taking it for the look only.'),
  card('c1', 'Why does cost depend on design?', 'Material, parts and processes follow from the drawing. Later, only a small part of the cost can still be changed.', '11 parts or 6: settled on paper.', 'Hoping that the works will save the money afterwards.'),
  card('c2', 'Voice of the customer', 'What buyers want in their own words. Designers translate it into technical requirements.', '“Light” becomes “1.4 kg at most”.', 'Writing “comfortable” into the specification.'),
  card('c2', 'Five steps of development', 'Ideas, screening, specification, prototypes and tests, launch.', '60 ideas, 2 designs, 1 product.', 'Testing for the first time after the launch.'),
  card('c2', 'Hidden needs', 'Needs that people do not name, but show in what they do.', 'Loosening the laces each evening.', 'Relying on surveys only.'),
  card('c3', 'Reliable or durable?', 'Reliable: works each time it is needed. Durable: lasts for a long time.', 'Starts at each kick – runs for twenty years.', 'Using the words for the same thing.'),
  card('c3', 'Six marks of a good design', 'Easy to use, reliable, durable, pleasing, easy to maintain, safe.', 'The iron switches itself off.', 'Adding functions that nobody uses.'),
  card('c4', 'Simplification', 'Fewer parts, steps or kinds, with the same use.', 'Hinge and lid in one piece.', 'Leaving out something that users need.'),
  card('c4', 'Standardisation', 'One agreed size or part for many uses.', 'One bulb holder for all lamps.', 'Making all products look alike.'),
  card('c4', 'Modular design', 'Many products from a few ready blocks.', 'Nine cupboards, hundreds of kitchens.', 'Taking it for making one product only.'),
  card('c4', 'Value analysis', 'Asking what a part does, and whether the same function can be had for less.', 'A printed name instead of a metal plate.', 'Choosing the cheaper part even if it fails sooner.'),
  card('c5', 'Four stages of the life cycle', 'Introduction, growth, maturity, decline. Lists of five put saturation between the last two.', 'Electric cycle – air fryer – ceiling fan – film roll.', 'Calling two rainy months a decline.'),
  card('c5', 'Everyday goods or high-tech goods', 'Everyday goods stay long in maturity. High-tech goods rise and fall quickly.', 'Soap: decades. Phone: 18 months.', 'Drawing the same curve for all.'),
  card('c6', 'What matters most in growth?', 'Keeping up: capacity, dealers, parts.', 'A second shift each half-year.', 'Letting customers wait while rivals deliver.'),
  card('c6', 'How can maturity be stretched?', 'New uses, new groups of buyers, new variants.', 'Biscuits as food for athletes.', 'Explaining to everybody what a fan is.'),
  card('c7', 'Five stages of design thinking', 'Empathise, define, ideate, prototype, test.', 'Watch, state, collect, model, try out.', 'Going through them once and in one direction only.'),
  card('c7', 'What makes a good problem statement?', 'It names a need of the user, and leaves the solution open.', '“A child must be able to close the box alone.”', '“Customers need our new clip.”'),
  card('c7', 'When does design thinking pay?', 'If the problem or the needs are unclear.', 'Why do patients miss their dates?', 'Using it to mend a wrong tax rate.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Customers say: “The torch is no use when the power fails, because I cannot find it.” Which requirement answers this best?',
    hints: ['When do they need it, and what can they not do then?'],
    working: 'The need: find it in the dark. The requirement must be something that can be checked.',
    explanation: 'A ring that glows for ten hours after light has fallen on it. It answers the need, and it can be measured.',
    choices: [
      ['A beam that reaches 200 metres', 'Improved what the torch is known for.', 'The beam is of no use while the torch cannot be found.', 'key'],
      'A ring that glows in the dark for ten hours',
      ['A torch that is easy to find', 'Repeated the wish.', 'Nobody can build or check “easy”. A figure is missing.'],
      ['A price below ₹ 150', 'Changed the subject.', 'The customers did not speak of the price.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A new design of a stove saves ₹ 45 a unit and needs tools for ₹ 5,40,000. The stove is in decline: 6,000 units are expected next year, 3,000 the year after, and then the end. What do you advise?',
    hints: ['How many units pay for the tools? How many will still be sold?'],
    working: '5,40,000 ÷ 45 = 12,000 units. Expected: 6,000 + 3,000 = 9,000. 9,000 × 45 = 4,05,000.',
    explanation: 'Do not do it. The tools need 12,000 units, and only 9,000 will be sold. The firm would lose ₹ 1,35,000.',
    choices: [
      ['Do it, as ₹ 45 a unit is a clear saving', 'Looked at one unit only.', 'The saving of 9,000 units is ₹ 4,05,000, less than the tools cost.', 'key'],
      ['Do it, as it pays within two years', 'Did not count the units.', 'After two years, only 9,000 of the 12,000 units needed have been sold.'],
      'Do not do it, as only 9,000 of the 12,000 units needed will be sold',
      ['Do not do it, as designs must never be changed in a decline', 'Took a rule for a reason.', 'With 15,000 units to come, the same change would pay.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A maker of electric kettles has 30% of a market that has not grown for four years. Which plan fits best?',
    hints: ['What stage is it, and where can more sales come from?'],
    working: 'A level market with strong makers: maturity. New buyers are few, so the firm must stand out, cut cost or find new uses.',
    explanation: 'A quieter kettle for hospitals at the same price. In maturity, a firm grows by being different or by reaching a new group.',
    choices: [
      ['A second works, to be ready for the next growth', 'Acted as in the growth stage.', 'The market has been level for four years.', 'key'],
      ['A campaign to explain what an electric kettle does', 'Acted as in the introduction.', 'Everybody knows it.'],
      ['A last date for orders, and the end of the line', 'Acted as in the decline.', 'Sales are high and steady.'],
      'A quiet version for hospitals, at the same price',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A hospital orders “a faster lift, as visitors complain about waiting”. A team watches for two days: the wait is 70 seconds, but nobody can see where the lift is. With a display in one house, complaints fall by two thirds. What has the team done right?',
    hints: ['What did the order contain: a problem or a solution?'],
    working: 'The order named a solution. By watching, the team found the need (to know how long it takes), stated it anew and tested a cheap answer.',
    explanation: 'It looked behind the order, found the real need and tested a cheap answer before spending a large sum.',
    choices: [
      ['It has carried out the order at a lower cost than was planned', 'Took the order for the need.', 'The lift is as slow as before. What changed is what people know.', 'key'],
      'It has found the need behind the order, and tested a cheap answer to it',
      ['It has shown that complaints of visitors need not be taken seriously', 'Drew the wrong lesson.', 'The complaints led to the solution.'],
      ['It has skipped the prototype, as a display is a finished product', 'Overlooked the trial.', 'One display in one house was the trial.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'A firm can launch a camera in March with 90% of the planned functions, or in September with all of them. A rival will launch in July. Buyers say that the missing functions “would be nice”. What is the strongest reason for March?',
    hints: ['What is lost by waiting, and what is lost by going early?'],
    working: 'March: four months without a rival, at better prices. The missing functions are not decisive for buyers, and can follow in the next version.',
    explanation: 'Four months alone in the market are worth more than functions that would merely be nice. They can come with the next version.',
    choices: [
      ['Nothing: a design must be complete before it is launched', 'Put completeness above all.', 'A design is good when it gives value in time. These functions decide little.', 'key'],
      ['The lower cost: the missing functions will never have to be designed', 'Expected a saving that is not there.', 'They can still follow in the next version. Then their design is paid for all the same.'],
      'Four months without a rival, while the missing functions decide little',
      ['The faults: buyers will find them for the firm free of charge', 'Mixed up missing functions and faults.', 'What is launched has to work. Only extras may come later.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from the wish to the last sale'),
  cardsLevel(T, 2, 'Cards: designs, stages and tools'),
  questionLevel(T, 3, 'recognition', 'Which mark, which stage?', 10, 0.8, {
    templateIds: ['T08.mark-of-a-good-design', 'T08.stage-of-life', 'T08.stage-of-design-thinking', 'T08.true-product-design'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Terms, stages and fewer parts', 10, 0.7, {
    templateIds: ['T08.terms-and-meanings', 'T08.saving-by-fewer-parts', 'T08.stage-of-development', 'T08.stage-of-design-thinking'],
  }),
  questionLevel(T, 5, 'guided', 'From wishes to requirements', 10, 0.7, {
    templateIds: ['T08.wishes-and-requirements', 'T08.lever-of-the-designer', 'T08.aim-of-a-design-choice', 'T08.tf-simplification'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Life cycle and design thinking', 10, 0.7, {
    templateIds: ['T08.true-life-cycle', 'T08.what-fits-the-stage', 'T08.share-of-mature-products', 'T08.units-to-pay-for-a-redesign', 'T08.true-design-thinking'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'All of it, at medium level', 10, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'] }),
  questionLevel(T, 8, 'complex', 'Cases: what would you advise?', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Product design', definition: 'Settling the functions, form, materials and measures of a product.' },
  { term: 'Voice of the customer', definition: 'What buyers want, said in their own words or shown in what they do.' },
  { term: 'Specification', definition: 'The measures, materials and limits that a product has to keep.' },
  { term: 'Prototype', definition: 'A first model of a product or idea, made in order to learn from it.' },
  { term: 'Simplification', definition: 'Doing with fewer parts, steps or kinds.' },
  { term: 'Standardisation', definition: 'Agreeing on one size or part for many uses.' },
  { term: 'Modular design', definition: 'Building many products from a few ready blocks.' },
  { term: 'Value analysis', definition: 'Weighing what each part does against its cost, in order to get the same function for less.' },
  { term: 'Product life cycle', definition: 'The usual path of a product’s sales: introduction, growth, maturity, decline.' },
  { term: 'Saturation', definition: 'The point at which nearly all possible buyers have the product. It ends maturity, or is counted as a stage of its own.' },
  { term: 'Design thinking', definition: 'A way of solving unclear problems that starts from the users and learns from quick models.' },
  { term: 'Persona', definition: 'An invented user who stands for a group found in the research.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M3',
    unitTitle: 'Designing of operational system and control',
    title: 'Product design, product life cycle and design thinking',
    theory: true,
    summary:
      'How a product is designed and how it lives: aims of product design, from the voice of the customer to a specification, marks of a good design, simplification, standardisation, modules and value analysis, the four stages of the life cycle, and the five stages of design thinking.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
