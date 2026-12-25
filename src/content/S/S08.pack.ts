/**
 * S08 SWOTC analysis: the topic pack. The four cells, the steps, entries inside and outside the firm, the way from the
 * matrix to strategies, benefits and dangers, and the analysis of a whole industry.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { MATRIX_ALT, matrixPicture } from './S08.drawing';

const T = 'S08';

const concepts: Concept[] = [
  { id: 'c1', title: 'The four cells', oneLiner: 'Strengths and weaknesses inside, opportunities and threats (challenges) outside.', links: ['c3', 'c4'] },
  { id: 'c2', title: 'How the analysis is made', oneLiner: 'Set the objective, collect, pick what matters, draw strategies.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Looking inside', oneLiner: 'A strength is real if buyers care about it and the firm does it better than others.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'Looking outside', oneLiner: 'Changes around the firm: weigh both what they can do and how likely they are.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'From the matrix to strategies', oneLiner: 'Join an inner cell with an outer one: use, defend, repair or withdraw.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'Benefits and dangers', oneLiner: 'Simple, cheap and flexible, but easily too long, too vague or coloured.', links: ['c2', 'c5'] },
  { id: 'c7', title: 'The matrix of a whole industry', oneLiner: 'Inside: what most of its firms share. Outside: what acts on all of them.', links: ['c1', 'c3'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Bela Bags adds one more point: “Shops look for bags that can be washed.” Where does it belong?',
    hints: ['Who has the wish: Bela or its surroundings?'],
    working: 'The wish of the shops comes from outside and could bring orders.',
    explanation: 'Opportunities: a change outside that can help.',
    choices: [
      ['Strengths, since Bela’s cloth can be washed', 'Took a chance outside for something that the firm has.', 'That its cloth can be washed is a strength. The wish of the shops is another point.', 'key'],
      'Opportunities, since shops ask for something new',
      ['Weaknesses, since Bela has not used it yet', 'Took an unused chance for a fault.', 'The point speaks of the shops and not of a lack at Bela.'],
      ['Threats, since other makers may be quicker', 'Thought of what might go wrong.', 'Quick rivals would be a point of their own.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Which strategy joins Bela’s weakness “no money of its own for machines” with the opportunity “a ban on plastic bags”?',
    hints: ['The weakness must be made smaller, so that the chance can be used.'],
    working: 'More orders need machines. A leased machine needs little money at the start.',
    explanation: 'To lease machines closes the gap just where the new demand arises.',
    choices: [
      ['Give the bags away until shops know the name', 'Made the weakness worse.', 'Without income there will be still less money for machines.', 'key'],
      ['Sew leather bags for rich buyers instead', 'Left the opportunity aside.', 'The ban brings buyers for simple cloth bags.'],
      ['Wait until enough money has been saved', 'Let the chance pass.', 'By then others will have taken the orders.'],
      'Lease machines and pay for them out of new orders',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One page for the whole situation**',
      'Bela sews cloth bags in Tiruppur with nine workers. A large shop asks whether Bela can deliver ten times as many. Should Bela say yes? Studies of the surroundings and of the firm itself fill many pages. **SWOTC analysis** brings the main points on one page: **s**trengths, **w**eaknesses, **o**pportunities, and **t**hreats or **c**hallenges. Some speak of SWOT or SWOC and mean the same.',
    ].join('\n'),
  },
  { type: 'diagram', svg: matrixPicture(), alt: MATRIX_ALT },
  {
    type: 'text',
    md: [
      '**Two questions place each point**',
      '- **Inside or outside?** Could the firm change it by its own decision? Its people, machines, money, methods and name are inside. Buyers, rivals, laws, weather and prices in the market are outside.',
      '- **Helpful or harmful?** That depends on the **objective**. A quiet village is good for a school for monks and bad for a cinema.',
      '',
      'Three pairs are easily mixed up:',
      '- “The market is growing” is an **opportunity**, not a strength: rivals can use it just as well.',
      '- “Our oven is old” is a **weakness**, not a threat: the oven is ours.',
      '- What **all** rivals have, such as a licence, is no strength. A strength is something that buyers care about and that the firm does **better than others**.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'How to make the analysis',
    steps: [
      { title: 'Set the objective', md: 'What do we want to reach, for which unit, and by when? Bela: supply large shops within two years.' },
      { title: 'Collect', md: 'People from several departments write down points for each cell. PESTEL and the five forces feed the outer cells, the value chain the inner ones. Facts beat feelings.' },
      { title: 'Pick what matters', md: 'Cross out what has no effect. For threats, weigh the possible loss **and** the chance that it comes. A loss of ₹ 20 lakh with a chance of 10% counts for ₹ 2 lakh, a loss of ₹ 9 lakh with a chance of 50% for ₹ 4.5 lakh.' },
      { title: 'Draw strategies', md: 'Join inside with outside, compare the possible strategies with the objective, and choose. Exam answers often split this step into five: build on the strengths, reduce the weaknesses, use the opportunities, guard against the threats, and recommend strategies.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: Bela Bags',
    md: 'The four main points of Bela are: neat sewing that hardly ever comes back (S); no money of its own for machines (W); a ban on plastic bags in the state (O); a mill in the next town that begins to sew bags by machine (T). The table joins the cells. Bela says yes to the shop, leases three machines and keeps the hand-sewn line for gifts.',
    table: {
      caption: 'Four ways to join the cells',
      head: ['Joined', 'Idea', 'At Bela Bags'],
      rows: [
        ['Strength + opportunity', 'Use what you are good at', 'Offer shops a bag with a guarantee that it lasts a year'],
        ['Strength + threat', 'Defend yourself with it', 'Hand-sewn gift bags that no machine can make'],
        ['Weakness + opportunity', 'Close the gap', 'Lease machines and pay for them out of the new orders'],
        ['Weakness + threat', 'Limit the damage', 'Leave the cheapest bags to the mill'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why do so many SWOTC charts change nothing?**',
      'The tool is simple, cheap and flexible. It makes people talk, clears up what the real issues are, and is a good start for deeper study. But its simplicity is also a trap:',
      '- **The list gets too long**, and nobody weighs the points.',
      '- **The words are too general.** “Good staff” explains nothing.',
      '- **Inside and outside are mixed up**, or a point that is both chance and danger is seen from one side only.',
      '- **The writer’s own view colours it**, or it is made afterwards to defend a decision.',
      '- **It looks only at present strengths**, although a new strength could be built for a new chance.',
      '',
      'It does not replace the value chain, the five forces or the study of success factors, which ask for the reasons.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The same page for a whole industry**',
      'The matrix can describe an industry too. Inside stands what **most of its firms share**; outside, what acts on all of them. For the cotton bag trade of a country this might be: plenty of cotton and skilled hands (S); small workshops with dear loans (W); bans on plastic and buyers abroad who want natural goods (O); paper bags and cheap imports (T).',
      '',
      'What an industry shares does **not** set one firm apart from its neighbour. So a firm needs a matrix of its own, and reads both together.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'SWOTC', 'Strengths, weaknesses, opportunities, threats or challenges: a picture of the firm and its surroundings on one page.', 'Neat sewing (S), a ban on plastic (O).', 'Taking T and C for two different cells that must both be filled.'),
  card('c1', 'Inside or outside?', 'Strengths and weaknesses are inside the firm, opportunities and threats outside.', 'Own oven: inside. Price of gas: outside.', 'Entering a growing market as a strength.'),
  card('c1', 'One change, two cells', 'The same change can be a chance for one firm and a danger for another, or both for one firm.', 'A fat rule helps the careful dairy and costs it money.', 'Looking for the one right cell without naming the firm.'),
  card('c2', 'Steps of a SWOTC analysis', 'Set the objective; collect points and pick what matters; build on strengths; reduce weaknesses; use opportunities; guard against threats; recommend strategies.', 'Sixty cards become five, and five become a plan.', 'Stopping when the four cells are full.'),
  card('c2', 'Why the objective comes first', 'Only the aim tells whether a point helps or harms.', 'A quiet village: good for a rest home, bad for a cinema.', 'Collecting points before the subject is clear.'),
  card('c2', 'Where do the entries come from?', 'Outer cells: PESTEL and five forces. Inner cells: value chain and comparison with rivals.', 'A look at each step from purchase to service.', 'Filling the cells from memory.'),
  card('c3', 'Real strength', 'Buyers care about it, and the firm does it better than its rivals.', 'Delivery in two days where others need five.', 'Listing what every rival has as well.'),
  card('c3', 'Weakness', 'Something inside the firm that it lacks or does worse than others.', 'Only the founder knows the accounts.', 'Calling an old machine a threat because it may break.'),
  card('c4', 'Opportunity', 'A change outside that the firm could put to good use.', 'A new road brings tourists.', 'Entering a plan of the firm, such as “buy a press”.'),
  card('c4', 'Threat or challenge', 'A change outside that could harm the firm.', 'Guests turn to private flats.', 'Entering the late deliveries of the firm itself.'),
  card('c4', 'Putting threats in order', 'Weigh the possible loss and the chance together: expected loss = loss × chance.', '₹ 9 lakh × 50% is more than ₹ 20 lakh × 10%.', 'Going by the largest loss alone.'),
  card('c5', 'Strength and opportunity', 'Use what the firm does well for a change that can help.', 'Good eye doctors open a department for old people.', 'Chasing a chance that fits no strength and no plan.'),
  card('c5', 'Strength against a threat', 'Defend the firm with what it does well.', 'A trusted baker against a cheap chain.', 'Fighting with the weapon in which the rival is stronger.'),
  card('c5', 'Weakness and opportunity', 'Close the gap that stands in the way: train, borrow, lease or find a partner.', 'Language courses for guides, as guests from abroad arrive.', 'Giving up a good chance because a strength is missing today.'),
  card('c5', 'Weakness and threat', 'Cut back, merge or withdraw, so that the damage stays small.', 'A mill gives up plain cloth.', 'Expanding on weak ground in the face of danger.'),
  card('c6', 'Benefits of SWOTC analysis', 'Simple, cheap, flexible, brings people together, clears up issues, starting point for deeper study.', 'One afternoon with six managers.', 'Taking it for a complete study.'),
  card('c6', 'Dangers of SWOTC analysis', 'Long lists, vague words, mixed-up cells, coloured views, looking only at present strengths.', '94 entries and no conclusion.', 'Judging the work by the number of entries.'),
  card('c7', 'SWOTC of an industry', 'Inside: what most firms of the trade share. Outside: what acts on all of them.', 'Rich ore: strength. Plastics: threat.', 'Taking a shared strength for a lead of one firm.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Pine Lodge notes: “Our cook has won three prizes.” In which cell does it belong, and why?',
    hints: ['Does the lodge have it, or does it happen around the lodge?'],
    working: 'The cook works for the lodge, and few rivals have one with prizes.',
    explanation: 'Strengths: the cook is a part of the lodge and sets it apart.',
    choices: [
      ['Opportunities, as prizes may bring guests', 'Went on to what may follow.', 'More guests may follow. The point itself is something that the lodge has.', 'key'],
      'Strengths, as the lodge has the cook and others do not',
      ['Threats, as another hotel may hire the cook', 'Thought of what might go wrong.', 'That would be another point, with another wording.'],
      ['No cell, as prizes are given by people outside', 'Looked at who gives the prize.', 'The skill belongs to the lodge, whoever praises it.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'Four points stand under **strengths** in the matrix of Setu Couriers. Which one should stay there?',
    hints: ['Is it inside, is it better than at rivals, and does it matter to customers?'],
    working: 'More parcels are sent: outside. A licence: all have one. A new carpet: no customer cares. Fewer losses than any rival: inside, better and important.',
    explanation: 'The low number of lost parcels: it is Setu’s own work, rivals do worse, and customers care.',
    choices: [
      ['People send more parcels from year to year', 'Took a growing market for a strength.', 'It is an opportunity that every courier can use.', 'key'],
      ['We hold the licence that every courier needs', 'Took what all have for a lead.', 'It lets Setu take part, no more.'],
      'We lose fewer parcels than any of our rivals',
      ['Our head office has just got a new carpet', 'Listed what no customer notices.', 'It is inside and new, but has no effect on the business.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Gomti Looms has patient hand weavers (S) and few funds (W). Museums ask for exact copies of old cloth (O). Power looms make plain cloth ever cheaper (T). Which plan uses the matrix best?',
    hints: ['Which plan needs patience more than money?'],
    working: 'Copies for museums need patient hands and little capital, and power looms cannot make them.',
    explanation: 'Weave copies for museums: the strength meets the demand, away from the threat.',
    choices: [
      ['Buy power looms and make plain cloth as well', 'Copied the rivals.', 'It needs funds that are missing, and the patient hands would have no use.', 'key'],
      ['Sell plain cloth at the price of the power looms', 'Fought where the threat is strongest.', 'Hand weaving can never be as cheap for plain cloth.'],
      ['Send the weavers to other mills and let the hall', 'Gave the strength away.', 'It would throw away what museums are asking for.'],
      'Weave copies of old cloth for the museums',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The matrix of a hospital has been made by its finance head alone. It names “high wages of nurses” as the greatest weakness. The nurses say that patients come because of them. What should the hospital do first?',
    hints: ['What is the danger if one person makes the matrix?'],
    working: 'One view has shaped the picture. Others see the same fact from another side.',
    explanation: 'It should go through the matrix again with people from several departments and with facts from patients.',
    choices: [
      'Go over the matrix with several departments',
      ['Cut the wages, as the weakness has been found', 'Acted on one person’s view.', 'If patients come because of the nurses, this would harm the hospital.', 'key'],
      ['Move the wages to the cell for threats', 'Changed the cell instead of the view.', 'Wages are inside the hospital, so it would be the wrong cell too.'],
      ['Give up such analyses, as they cause quarrels', 'Threw the tool away.', 'The quarrel shows that a second look is worth while.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The country has the longest coast and the best shrimp farmers of the region. Is this a strength of Lagoon Foods, one of 200 firms that sell shrimps?',
    hints: ['Who else has this advantage?'],
    working: 'All 200 firms profit from coast and farmers.',
    explanation: 'It is a strength of the industry. It does not set Lagoon Foods apart from the other firms.',
    choices: [
      ['Yes, as the firm cannot do without them', 'Took what is needed for a lead.', 'All 200 firms need them and have them.', 'key'],
      ['No, as coasts and farmers are a threat', 'Went from one cell to the opposite one.', 'They help the trade. They are a strength, but a shared one.'],
      'It is one of the industry, not of this firm alone',
      ['It is none at all, as nature cannot be a strength', 'Made up a rule.', 'Natural wealth can well be a strength of an industry.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'the situation on one page',
  cards: 'cells, steps, strategies and dangers',
  know: { title: 'Know the cells', from: ['which-cell', 'true-of-swotc', 'pick-inside-or-outside', 'pick-industry-or-firm', 'match-swotc-words'] },
  easy: [1],
  guided: { title: 'Fill and use the matrix, step by step', from: ['empty-cell', 'which-step', 'which-combination', 'which-danger'], hw: [4] },
  first: { title: 'Making the analysis', from: ['empty-cell', 'which-step', 'true-of-the-steps', 'true-of-an-industry', 'tf-benefits-and-limits'], hw: [5] },
  second: { title: 'Using it, and its dangers', from: ['which-combination', 'which-danger', 'true-of-benefits-and-limits', 'true-of-an-industry'] },
  hard: [2, 3],
});

const glossary = [
  { term: 'SWOTC analysis', definition: 'A summary of strengths, weaknesses, opportunities and threats or challenges on one page.' },
  { term: 'Strength', definition: 'Something inside the firm that it has or does better than others and that buyers care about.' },
  { term: 'Weakness', definition: 'Something inside the firm that it lacks or does worse than others.' },
  { term: 'Opportunity', definition: 'A change outside the firm that it could put to good use.' },
  { term: 'Threat', definition: 'A change outside the firm that could harm it; also called a challenge.' },
  { term: 'Brainstorming', definition: 'Collecting many ideas in a group first and judging them later.' },
  { term: 'Expected loss', definition: 'The possible loss multiplied by the chance that it occurs.' },
  { term: 'Matching', definition: 'Joining a strength of the firm with an opportunity that suits it.' },
  { term: 'Converting', definition: 'Turning a weakness or threat into something that no longer hurts, or even helps.' },
  { term: 'Industry matrix', definition: 'A SWOTC analysis of what the firms of an industry share and of what acts on all of them.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M9',
    unitTitle: 'Strategic analysis and strategic planning',
    title: 'SWOTC analysis',
    summary:
      'The four cells of the matrix: strengths, weaknesses, opportunities, and threats or challenges; the steps of the analysis; what makes a strength real and how threats are put in order; joining the cells into strategies; benefits and dangers of the tool; and the analysis of a whole industry.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
