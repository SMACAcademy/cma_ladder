/**
 * Q01 Ratio, proportion and variation: the topic pack (concepts, lesson, cards, hand-written
 * questions, ladder and glossary). The lesson opens with a story a new learner can follow before
 * any formula. Paper 3 conventions: ratios are written a:b in lowest terms, and the numbers of a
 * proportion are taken in the order given.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';

const T = 'Q01';
const HW = 'hw';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c1',
    title: 'Ratio basics and operations',
    oneLiner: 'A ratio a:b compares two quantities of the same kind in the same unit; in lowest terms it shares an amount, joins with another ratio and changes when numbers are added.',
    links: ['c3'],
  },
  {
    id: 'c2',
    title: 'Duplicate and triplicate ratios',
    oneLiner: 'Squaring both terms of a:b gives its duplicate ratio a²:b², and cubing them the triplicate a³:b³; the sub-duplicate takes square roots and the sub-triplicate cube roots.',
    links: ['c3', 'c4'],
  },
  {
    id: 'c3',
    title: 'Compounded ratio',
    oneLiner: 'The ratio compounded of a:b and c:d is ac:bd: multiply the first terms together and the second terms together.',
    links: ['c1', 'c2'],
  },
  {
    id: 'c4',
    title: 'Proportion and continued proportion',
    oneLiner: 'a, b, c, d are in proportion when a:b = c:d, that is ad = bc; a, b, c are in continued proportion when a:b = b:c, so b² = ac.',
    links: ['c5', 'c2'],
  },
  {
    id: 'c5',
    title: 'Third, fourth and mean proportional',
    oneLiner: 'The fourth proportional to a, b, c is bc ÷ a; the third proportional to a and b is b² ÷ a; the mean proportional between a and b is √(ab).',
    links: ['c4'],
  },
  {
    id: 'c6',
    title: 'Componendo and dividendo',
    oneLiner: 'If a/b = c/d then (a + b)/(a − b) = (c + d)/(c − d); it turns a sum over a difference into a plain ratio.',
    links: ['c4'],
  },
  {
    id: 'c9',
    title: 'Direct and inverse variation',
    oneLiner: 'y varies directly as x when y = kx, so y ÷ x is fixed; y varies inversely as x when y = k/x, so xy is fixed.',
    links: ['c4', 'c10'],
  },
  {
    id: 'c10',
    title: 'Joint variation and part-fixed totals',
    oneLiner: 'z varies jointly as x and y when z = kxy; a total that is part fixed and part varying is F + kn, found from two known cases.',
    links: ['c9'],
  },
];

// ---------------------------------------------------------------- lesson

/** The story: rice for the guests, cooks for the job, and a bill that is part fixed. */
const STORY = { guests: 40, moreGuests: 60, rice: 8, moreRice: 12, cooks: 4, moreCooks: 6, hours: 9, fewerHours: 6, bill: 11000, moreBill: 14000 };

/** A straight line through the origin for y = kx beside the falling curve of y = k/x. */
function variationDiagram(): string {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 200">',
    '<g stroke="currentColor" stroke-width="1.5" fill="none">',
    '<path d="M25 25 V160 H150"/>',
    '<path d="M25 160 L140 45"/>',
    '<path d="M205 25 V160 H330"/>',
    '<path d="M215 35 C222 110 250 140 325 150"/>',
    '</g>',
    '<g fill="currentColor" font-size="13" text-anchor="middle">',
    '<text x="88" y="180">Direct: y = kx</text>',
    '<text x="268" y="180">Inverse: y = k/x</text>',
    '<text x="88" y="196">y ÷ x is fixed</text>',
    '<text x="268" y="196">x × y is fixed</text>',
    '<text x="14" y="34">y</text>',
    '<text x="150" y="154">x</text>',
    '<text x="194" y="34">y</text>',
    '<text x="332" y="142">x</text>',
    '</g>',
    '</svg>',
  ].join('');
}

const lessonChecks: McqQuestion[] = [
  {
    id: 'lesson:Q01:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c1',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: `Asha and Ravi share ${r(45000)} in the ratio 4:5. How much does Ravi get?` },
    conventions: ['The whole amount is shared out, in the order the names are given.'],
    hints: ['The ratio has 4 + 5 = 9 parts in all.'],
    working: [
      { title: 'One part', text: `${r(45000)} ÷ 9 = ${r(5000)}` },
      { title: 'Ravi', text: `5 × ${r(5000)} = ${r(25000)}` },
    ],
    explanation: `One part is ${r(5000)}, and Ravi has 5 of the 9 parts: ${r(25000)}.`,
    options: [
      { id: 'a', text: r(20000) },
      { id: 'b', text: r(5000) },
      { id: 'c', text: r(25000) },
      { id: 'd', text: r(22500) },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Gave Asha’s share.', why: 'Ravi’s term in the ratio is 5, not 4.', key: true },
      { value: 'b', mistake: 'Stopped at the value of one part.', why: `One part is ${r(45000)} ÷ 9 = ${r(5000)}, and Ravi has 5 of the parts.` },
      { value: 'd', mistake: 'Shared the amount equally.', why: 'The ratio 4:5 says the shares are not equal.' },
    ],
  },
  {
    id: 'lesson:Q01:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c9',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: '8 workers finish a job in 15 days. How many days would 12 workers take for the same job?' },
    conventions: ['Everyone works at the same steady rate.'],
    hints: ['More workers need fewer days: workers × days is fixed.'],
    working: [
      { title: 'Fixed product', text: '8 × 15 = 120 worker-days' },
      { title: 'New time', text: '120 ÷ 12 = 10 days' },
    ],
    explanation: 'The job is 120 worker-days whoever does it, so 12 workers need 120 ÷ 12 = 10 days.',
    options: [
      { id: 'a', text: '11 days' },
      { id: 'b', text: '10 days' },
      { id: 'c', text: '22.5 days' },
      { id: 'd', text: '6 days' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Took 4 days off because there are 4 more workers.', why: 'Inverse variation keeps the product fixed, not the sum.' },
      { value: 'c', mistake: 'Used direct variation: 15 × 12/8.', why: 'More workers must need fewer days, so multiply by 8/12.', key: true },
      { value: 'd', mistake: 'Divided 120 by 8 + 12.', why: 'Only 12 workers do the job in the second case.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A lunch that grew**',
      `Kavya is cooking a lunch for ${STORY.guests} guests and has bought ${STORY.rice} kg of rice. Then the family adds more names, and there will be ${STORY.moreGuests} guests. One guest eats about as much as another, so the rice must grow in step with the guests: ${STORY.moreRice} kg.`,
      '',
      `The kitchen is a different matter. ${STORY.cooks} cooks were going to need ${STORY.hours} hours for the vegetables. If ${STORY.moreCooks} cooks share the same pile, the work goes faster: ${STORY.fewerHours} hours, not more.`,
      '',
      `The bill is different again. The hall costs the same however many people come, and only the plates depend on the guests. The bill for ${STORY.guests} was ${r(STORY.bill)}; for ${STORY.moreGuests} it is ${r(STORY.moreBill)}, which is less than half as much again. This topic is about such comparisons: how to write them as ratios, and how one figure moves when another does.`,
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why a ratio needs one unit, and why only its lowest terms matter**',
      'A ratio says how many times one quantity is of another, so both must be measured the same way: 45 minutes to 2 hours is 45:120, not 45:2.',
      'The answer has no unit, and dividing both terms by the same number does not change it. So 45:120 and 3:8 say the same thing, and we write the shorter one. A proportion simply says that two ratios are the same once each is in lowest terms.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**From the story to the rules**',
      '• **Ratio** a:b: same kind, same unit, lowest terms. To share S in a:b, one part is S ÷ (a + b). To join A:B = a:b and B:C = c:d, make B’s terms equal: A:B:C = ac : bc : bd.',
      '• **Duplicate** a²:b², **triplicate** a³:b³, **sub-duplicate** √a:√b, **sub-triplicate** ∛a:∛b.',
      '• **Compounded ratio** of a:b and c:d is ac:bd.',
      '• **Proportion**: a:b = c:d exactly when ad = bc (product of the extremes = product of the means). **Continued proportion**: a:b = b:c, so b² = ac, and a:c is the duplicate ratio of a:b.',
      '• **Fourth proportional** to a, b, c is bc ÷ a. **Third proportional** to a and b is b² ÷ a. **Mean proportional** between a and b is √(ab).',
      '• **Componendo and dividendo**: if a/b = c/d, then (a + b)/(a − b) = (c + d)/(c − d).',
      '• **Direct variation**, y ∝ x: y = kx, and y ÷ x is fixed. **Inverse variation**, y ∝ 1/x: y = k/x, and xy is fixed. **Joint variation**, z ∝ xy: z = kxy.',
      '• **Part fixed, part varying**: total = F + kn. Two known totals give k (difference of the totals ÷ difference of the numbers) and then F.',
      '• If a varies as b, and b varies as c, then a varies as c; and aⁿ varies as bⁿ.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Kavya’s lunch: what each figure does when the other grows in the ratio 2:3',
      head: ['Pair of figures', 'Before', 'After', 'What stays fixed', 'Kind'],
      rows: [
        ['Guests and rice', '40 and 8 kg', '60 and 12 kg', 'Rice ÷ guests = 0.2 kg', 'Direct'],
        ['Cooks and hours', '4 and 9', '6 and 6', 'Cooks × hours = 36', 'Inverse'],
        ['Guests and bill', '40 and ₹ 11,000', '60 and ₹ 14,000', '₹ 5,000 for the hall and ₹ 150 a plate', 'Part fixed, part varying'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'diagram',
    svg: variationDiagram(),
    alt: 'Two small graphs. On the left, direct variation: a straight line rises from the origin, so doubling x doubles y, and y ÷ x is fixed. On the right, inverse variation: a curve falls steeply and then flattens towards the x-axis without touching it, so doubling x halves y, and x × y is fixed.',
  },
  { type: 'check', question: lessonChecks[1] as Question },
  {
    type: 'steps',
    title: 'Worked example: componendo and dividendo',
    steps: [
      { title: 'The equation', md: 'Solve (x + 6) ÷ (x − 6) = 5/3.' },
      { title: 'Add and subtract the terms on each side', md: 'Top + bottom: (x + 6) + (x − 6) = 2x. Top − bottom: (x + 6) − (x − 6) = 12. On the right, 5 + 3 = 8 and 5 − 3 = 2.' },
      { title: 'Componendo and dividendo', md: '2x ÷ 12 = 8 ÷ 2, so x ÷ 6 = 4.' },
      { title: 'Solve', md: 'x = 24.' },
      { title: 'Check', md: '(24 + 6) ÷ (24 − 6) = 30 ÷ 18 = 5/3. Correct.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why componendo and dividendo works**',
      'Start from a/b = c/d. Add 1 to both sides: (a + b)/b = (c + d)/d. Take 1 from both sides: (a − b)/b = (c − d)/d. Divide the first result by the second and the b and d cancel, leaving (a + b)/(a − b) = (c + d)/(c − d).',
      'The rule is a shortcut for those three steps, so it is safe whenever a − b and c − d are not zero.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `Q01.card-${String(n).padStart(2, '0')}`,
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
    'Writing a ratio of two quantities',
    'Put both quantities in the same unit, then divide both terms by their highest common factor. A ratio has no unit.',
    '45 minutes to 2 hours: 45 minutes to 120 minutes, 45:120 = 3:8.',
    'Comparing 45 with 2 without changing the hours into minutes.',
  ),
  card(
    2,
    'c1',
    'Dividing an amount in a given ratio',
    'Add the terms to get the number of parts; one part is the amount ÷ that total; each share is its own term × one part.',
    `${r(36000)} in the ratio 4:5: 9 parts of ${r(4000)}, so the shares are ${r(16000)} and ${r(20000)}.`,
    `Working out ${r(36000)} × 4/5, which divides by the other term instead of by all 9 parts.`,
  ),
  card(
    3,
    'c1',
    'Joining A:B and B:C into A:B:C',
    'B appears in both ratios: scale them so that B has the same term in each, then read A:B:C straight across.',
    'A:B = 2:3 and B:C = 4:5: 8:12 and 12:15, so A:B:C = 8:12:15.',
    'Writing 2:3:5 without making B’s terms equal.',
  ),
  card(
    4,
    'c1',
    'Incomes and expenditures in given ratios',
    'Use one multiplier for the incomes (ax, bx) and another for the expenditures (cy, dy); equal savings give two equations.',
    `Incomes 4:5, expenditures 3:5, each saves ${r(10000)}: 4x − 3y = 5x − 5y gives x = 2y, so y = ${r(2000)}, x = ${r(4000)} and the incomes are ${r(16000)} and ${r(20000)}.`,
    'Using the same multiplier for both ratios.',
  ),
  card(
    5,
    'c2',
    'Duplicate and triplicate ratios',
    'Square both terms of a:b for the duplicate ratio, a²:b²; cube them for the triplicate ratio, a³:b³.',
    '2:3 has duplicate ratio 4:9 and triplicate ratio 8:27.',
    'Doubling the terms: 4:6 is still 2:3, not the duplicate ratio.',
  ),
  card(
    6,
    'c2',
    'Sub-duplicate and sub-triplicate ratios',
    'The sub-duplicate ratio of a:b is √a:√b; the sub-triplicate ratio is ∛a:∛b.',
    'The sub-duplicate ratio of 49:64 is 7:8; the sub-triplicate ratio of 8:125 is 2:5.',
    'Halving the terms, which leaves the ratio unchanged.',
  ),
  card(
    7,
    'c3',
    'Compounded ratio',
    'The ratio compounded of a:b and c:d is ac:bd. With more ratios, keep multiplying first terms and second terms.',
    '2:3 compounded with 5:7 is 10:21.',
    'Adding the terms instead: 7:10.',
  ),
  card(
    8,
    'c4',
    'Testing a proportion',
    'Four numbers a, b, c, d, in that order, are in proportion when a:b = c:d, that is when ad = bc.',
    '3, 5, 12, 20: 3 × 20 = 60 and 5 × 12 = 60, so they are in proportion.',
    'Checking equal differences: 3, 5, 12, 14 are not in proportion.',
  ),
  card(
    9,
    'c4',
    'Continued proportion',
    'a, b, c are in continued proportion when a:b = b:c, so b² = ac and a:c is the duplicate ratio of a:b. Four numbers a, b, c, d run a, ar, ar², ar³.',
    '4, 6, 9: 6² = 36 = 4 × 9; and 4:9 is the duplicate ratio of 2:3.',
    'Taking a:c to be the same as a:b.',
  ),
  card(
    10,
    'c5',
    'Fourth and third proportional',
    'The fourth proportional to a, b, c is x with a:b = c:x, so x = bc ÷ a. The third proportional to a and b is x with a:b = b:x, so x = b² ÷ a.',
    'Fourth proportional to 4, 6, 10 is 60 ÷ 4 = 15; third proportional to 4 and 6 is 36 ÷ 4 = 9.',
    'Swapping the order: the third proportional to 6 and 4 is 16 ÷ 6, a different number.',
  ),
  card(
    11,
    'c5',
    'Mean proportional',
    'The mean proportional between a and b is x with a:x = x:b, so x = √(ab).',
    'Between 4 and 25: √100 = 10, since 4:10 = 10:25.',
    'Taking the average, 14.5, which gives equal differences, not equal ratios.',
  ),
  card(
    12,
    'c6',
    'Componendo and dividendo',
    'If a/b = c/d then (a + b)/(a − b) = (c + d)/(c − d). Use it when one side is a sum over a difference.',
    '(x + 4) ÷ (x − 4) = 5/3: 2x ÷ 8 = 8 ÷ 2, so x ÷ 4 = 4 and x = 16.',
    'Turning the result over: x ÷ 4 = 2/8.',
  ),
  card(
    18,
    'c9',
    'Direct variation',
    'y varies directly as x (y ∝ x) when y = kx for a fixed k. The quotient y ÷ x never changes, so y₂ = y₁ × x₂/x₁.',
    '12 metres of cloth cost ₹ 960, so k = 80 and 20 metres cost 80 × 20 = ₹ 1,600.',
    'Adding the difference: 8 more metres do not mean ₹ 8 more.',
  ),
  card(
    19,
    'c9',
    'Inverse variation',
    'y varies inversely as x (y ∝ 1/x) when y = k/x. The product xy never changes, so y₂ = y₁ × x₁/x₂.',
    '6 pumps empty a tank in 10 hours: 60 pump-hours, so 15 pumps need 60 ÷ 15 = 4 hours.',
    'Multiplying by 15/6, which gives more pumps a longer time.',
  ),
  card(
    20,
    'c9',
    'Varying as a square',
    'If y varies as the square of x, then y = kx² and y changes in the ratio of the squares: y₂ = y₁ × (x₂/x₁)².',
    'A circle’s area varies as the square of its radius: a radius 3 times as large gives 9 times the area.',
    'Taking three times the radius to mean three times the area.',
  ),
  card(
    21,
    'c10',
    'Joint variation',
    'z varies jointly as x and y when z = kxy. If it varies directly as x and inversely as y, then z = kx/y.',
    '5 workers for 6 days cost ₹ 18,000: k = 18,000 ÷ 30 = ₹ 600, so 4 workers for 10 days cost 600 × 40 = ₹ 24,000.',
    'Adding the two measures (5 + 6) instead of multiplying them.',
  ),
  card(
    22,
    'c10',
    'Part fixed, part varying',
    'Write the total as F + kn. From two cases, k = difference of the totals ÷ difference of the numbers; then F = total − kn.',
    '₹ 3,000 for 20 people and ₹ 3,600 for 30: k = 600 ÷ 10 = ₹ 60, F = 3,000 − 1,200 = ₹ 1,800.',
    'Scaling the whole ₹ 3,000 by 30/20 as if none of it were fixed.',
  ),
  card(
    23,
    'c10',
    'Joining variations',
    'Direct variation passes along: when a moves with b and b moves with c, a ∝ c. Powers keep it: a ∝ b gives aⁿ ∝ bⁿ. From a ∝ bc you may write b ∝ a/c.',
    'If x ∝ y and y ∝ 1/z, then x = k × m/z, so x varies inversely as z: when z doubles, x is halved, from 10 to 5 say.',
    'Losing the turned-over ratio on the way and calling x directly proportional to z.',
  ),
];

// ---------------------------------------------------------------- hand-written questions

interface HwSpec {
  n: number;
  conceptId: string;
  difficulty: McqQuestion['difficulty'];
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

const LOW = 'Ratios in the options are written in their lowest terms.';

const handwritten: Question[] = [
  hw({
    n: 1,
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A pencil costs ₹ 2.40 and an eraser costs 60 paise. What is the ratio of the cost of the pencil to the cost of the eraser?',
    conventions: [LOW],
    hints: ['Put both costs in paise first.'],
    working: [
      ['Same unit', '₹ 2.40 = 240 paise'],
      ['Ratio', '240:60 = 4:1'],
    ],
    explanation: 'In paise the costs are 240 and 60, so the ratio is 4:1: the pencil costs four times as much.',
    options: ['4:1', '1:25', '1:4', '2:5'],
    answer: 'a',
    errors: {
      b: { mistake: 'Compared 2.40 with 60 without changing rupees into paise.', why: 'Both costs must be in the same unit before they are compared.', key: true },
      c: { mistake: 'Wrote the ratio the wrong way round.', why: 'The pencil comes first in the question.' },
      d: { mistake: 'Took ₹ 2.40 as 24 paise.', why: '₹ 1 is 100 paise, so ₹ 2.40 is 240 paise.' },
    },
  }),
  hw({
    n: 2,
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'What is the sub-triplicate ratio of 64:27?',
    conventions: [LOW],
    hints: ['Take the cube root of each term.'],
    working: [['Cube roots', '∛64 = 4 and ∛27 = 3, so 4:3']],
    explanation: '4 × 4 × 4 = 64 and 3 × 3 × 3 = 27, so the sub-triplicate ratio is 4:3.',
    options: ['8:3', '64:27', '16:9', '4:3'],
    answer: 'd',
    errors: {
      a: { mistake: 'Took the square root of 64 but the cube root of 27.', why: 'Both terms take the same root: the cube root.' },
      b: { mistake: 'Divided each term by 3 instead of taking the cube root.', why: 'Dividing both terms by 3 leaves the ratio unchanged.', key: true },
      c: { mistake: 'Gave the duplicate ratio of the answer.', why: 'The sub-triplicate ratio is the cube root of each term, 4:3, with nothing squared.' },
    },
  }),
  hw({
    n: 3,
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'If a, b, c and d, in that order, are in proportion, which of these must be true?',
    conventions: ['a, b, c and d are positive numbers.'],
    hints: ['a:b = c:d means a/b = c/d. Cross-multiply.'],
    working: [['Cross-multiply', 'a/b = c/d gives ad = bc']],
    explanation: 'In a proportion the product of the extremes (a and d) equals the product of the means (b and c).',
    options: ['ab = cd', 'ad = bc', 'ac = bd', 'a + d = b + c'],
    answer: 'b',
    errors: {
      a: { mistake: 'Multiplied the first pair and the second pair.', why: 'The extremes a and d multiply to the product of the means b and c.', key: true },
      c: { mistake: 'Multiplied the first and third terms.', why: 'a and c are not a pair in a:b = c:d; cross-multiplying gives ad = bc.' },
      d: { mistake: 'Took a proportion as equal sums.', why: 'A proportion is about equal ratios, so it is a statement about products.' },
    },
  }),
  hw({
    n: 4,
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'If a/b = c/d, then (a + b)/(a − b) must equal which of these?',
    conventions: ['a ≠ b and c ≠ d, and all four are positive.'],
    hints: ['This is componendo and dividendo.'],
    working: [
      ['Componendo', '(a + b)/b = (c + d)/d'],
      ['Dividendo', '(a − b)/b = (c − d)/d'],
      ['Divide', '(a + b)/(a − b) = (c + d)/(c − d)'],
    ],
    explanation: 'Adding 1 and taking 1 from both sides of a/b = c/d, then dividing, gives (a + b)/(a − b) = (c + d)/(c − d).',
    options: ['(c − d)/(c + d)', '(c + d)/d', '(c + d)/(c − d)', '(a + c)/(b + d)'],
    answer: 'c',
    errors: {
      a: { mistake: 'Turned the result upside down.', why: 'The sum is on top on both sides.', key: true },
      b: { mistake: 'Applied componendo only.', why: 'The question divides by a − b, so dividendo is needed as well.' },
      d: { mistake: 'Added the tops and the bottoms of the two fractions.', why: '(a + c)/(b + d) equals a/b, not (a + b)/(a − b).' },
    },
  }),
  hw({
    n: 5,
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'What is the mean proportional between 0.25 and 0.16?',
    conventions: [],
    hints: ['The mean proportional between a and b is √(ab).'],
    working: [
      ['Product', '0.25 × 0.16 = 0.04'],
      ['Square root', '√0.04 = 0.2'],
    ],
    explanation: '0.25:0.2 and 0.2:0.16 are both 5:4, so 0.2 is the mean proportional.',
    options: ['0.205', '0.04', '0.1024', '0.2'],
    answer: 'd',
    errors: {
      a: { mistake: 'Took the average of the two numbers.', why: 'The average gives equal differences; the mean proportional gives equal ratios.', key: true },
      b: { mistake: 'Multiplied but did not take the square root.', why: 'x² = 0.04, so x is the square root of 0.04.' },
      c: { mistake: 'Gave the third proportional to 0.25 and 0.16.', why: 'The third proportional comes after the two numbers; the mean proportional lies between them.' },
    },
  }),
  hw({
    n: 8,
    conceptId: 'c1',
    difficulty: 'complex',
    text: `A sum of money is shared among Gita, Hari and Irfan so that Gita’s share : Hari’s = 2:3 and Hari’s : Irfan’s = 4:5. Irfan gets ${r(14000)} more than Gita. What is Hari’s share?`,
    conventions: ['The whole sum is shared among the three.'],
    hints: ['Make Hari’s term the same in both ratios: 8:12 and 12:15.', 'Irfan − Gita is 15 − 8 = 7 parts.'],
    working: [
      ['Join the ratios', 'Gita : Hari : Irfan = 8:12:15'],
      ['One part', `${r(14000)} ÷ 7 = ${r(2000)}`],
      ['Hari', `12 × ${r(2000)} = ${r(24000)}`],
    ],
    explanation: `The ratio is 8:12:15, so Irfan has 7 parts more than Gita; one part is ${r(2000)} and Hari’s 12 parts are ${r(24000)}.`,
    options: [r(16000), r(30000), r(14000), r(24000)],
    answer: 'd',
    errors: {
      a: { mistake: 'Gave Gita’s share.', why: 'Gita has 8 parts; the question asks for Hari’s 12.' },
      b: { mistake: 'Gave Irfan’s share.', why: 'Irfan has 15 parts; the question asks for Hari’s 12.' },
      c: { mistake: 'Joined the ratios as 2:3:5 without making Hari’s terms equal.', why: 'Hari is 3 in the first ratio and 4 in the second, so both must be scaled to 12 first.', key: true },
    },
  }),
  hw({
    n: 9,
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'If (5x + 3y) : (5x − 3y) = 7:3, what is x:y?',
    conventions: [LOW, 'x and y are positive.'],
    hints: ['Componendo and dividendo: 10x : 6y = (7 + 3) : (7 − 3).', 'Then divide out the 10 and the 6.'],
    working: [
      ['Componendo and dividendo', '10x : 6y = 10 : 4'],
      ['Simplify', '5x : 3y = 5 : 2, so x : y = 5 × 3 : 2 × 5 = 15:10 = 3:2'],
    ],
    explanation: 'Taking x = 3 and y = 2: (15 + 6):(15 − 6) = 21:9 = 7:3, as required.',
    options: ['5:2', '3:2', '2:3', '7:3'],
    answer: 'b',
    errors: {
      a: { mistake: 'Stopped at 5x : 3y = 5:2 and read it as x:y.', why: 'The 5 and the 3 beside x and y still have to be divided out.', key: true },
      c: { mistake: 'Turned the answer upside down.', why: 'x comes first in the ratio asked for.' },
      d: { mistake: 'Took x:y to be the given ratio.', why: 'The given ratio is of 5x + 3y to 5x − 3y, not of x to y.' },
    },
  }),
  hw({
    n: 11,
    conceptId: 'c9',
    difficulty: 'medium',
    text: 'x varies directly as y, and y varies inversely as z. How does x vary with z?',
    conventions: ['All the quantities are positive.'],
    hints: ['Write x = ky and y = m/z, then put the second into the first.'],
    working: [
      ['Write both', 'x = ky and y = m/z'],
      ['Join them', 'x = km/z, and km is a constant'],
    ],
    explanation: 'x = km/z with km fixed, so x varies inversely as z.',
    options: ['Directly as z', 'Directly as the square of z', 'Inversely as z', 'x does not depend on z'],
    answer: 'c',
    errors: {
      a: { mistake: 'Dropped the inverse step.', why: 'y falls when z rises, and x moves with y, so x falls too.', key: true },
      b: { mistake: 'Multiplied two variations as if both were direct.', why: 'Only one z appears, and it is in the denominator.' },
      d: { mistake: 'Took the direct and the inverse variation to cancel.', why: 'x follows y, and y depends on z, so x depends on z.' },
    },
  }),
  hw({
    n: 12,
    conceptId: 'c10',
    difficulty: 'complex',
    text: 'If a + b varies directly as a − b, which of these must be true?',
    conventions: ['a and b are positive variables with a greater than b, and the constant of variation is more than 1.'],
    hints: ['Write a + b = k(a − b) and collect a on one side and b on the other.'],
    working: [
      ['Write the variation', 'a + b = k(a − b)'],
      ['Collect terms', '(k − 1)a = (k + 1)b'],
      ['Divide', 'a/b = (k + 1)/(k − 1), a constant'],
    ],
    explanation: 'a ÷ b comes out as a fixed number, so a varies directly as b.',
    options: ['a varies directly as b', 'a varies inversely as b', 'a varies directly as the square of b', 'a and b are each constant'],
    answer: 'a',
    errors: {
      b: { mistake: 'Read a − b as a turned-over b.', why: 'The working gives a fixed quotient a/b, not a fixed product ab.', key: true },
      c: { mistake: 'Multiplied out (a + b)(a − b).', why: 'The statement divides one by the other; no squares are left.' },
      d: { mistake: 'Took a constant ratio to mean constant quantities.', why: 'a and b can both change as long as a/b stays the same.' },
    },
  }),
  hw({
    n: 13,
    conceptId: 'c10',
    difficulty: 'easy',
    text: 'z varies jointly as x and y. If z = 60 when x = 3 and y = 5, what is the constant of variation?',
    conventions: ['z = kxy.'],
    hints: ['Put the three figures into z = kxy.'],
    working: [['Solve', 'k = 60 ÷ (3 × 5) = 4']],
    explanation: '60 = k × 3 × 5, so k = 60 ÷ 15 = 4.',
    options: ['7.5', '900', '20', '4'],
    answer: 'd',
    errors: {
      a: { mistake: 'Divided by 3 + 5.', why: 'Joint variation is as the product of x and y, not the sum.', key: true },
      b: { mistake: 'Multiplied all three figures.', why: 'z is already k × x × y, so divide z by xy.' },
      c: { mistake: 'Divided by x only.', why: 'y is part of the product too: divide by 3 × 5.' },
    },
  }),
];

// ---------------------------------------------------------------- ladder

const hwIds = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a lunch that grew'),
  cardsLevel(T, 2, 'Cards: ratio, proportion and variation'),
  questionLevel(T, 3, 'recognition', 'Spot the idea', 10, 0.8, {
    templateIds: [
      'Q01.ratio-different-units',
      'Q01.duplicate-triplicate',
      'Q01.compounded-ratio',
      'Q01.which-are-in-proportion',
      'Q01.componendo-dividendo-value',
      'Q01.variation-kind',
    ],
    handwrittenIds: hwIds(1, 3),
  }),
  questionLevel(T, 4, 'practice', 'First calculations', 10, 0.7, {
    kinds: ['mcq'],
    difficulty: ['easy'],
    handwrittenIds: hwIds(1, 2, 13),
  }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(5, 11) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Ratios and proportions at work', 10, 0.7, {
    templateIds: [
      'Q01.combine-ratios',
      'Q01.ratio-after-adding',
      'Q01.sub-duplicate-triplicate',
      'Q01.compound-of-powers',
      'Q01.continued-proportion-ratio',
      'Q01.subtract-to-make-proportion',
      'Q01.third-proportional',
      'Q01.componendo-dividendo-solve',
    ],
    handwrittenIds: hwIds(4),
  }),
  questionLevel(T, 7, 'medium', 'Variation at work', 10, 0.7, {
    templateIds: ['Q01.direct-variation', 'Q01.inverse-variation', 'Q01.variation-as-square', 'Q01.inverse-percent-change', 'Q01.joint-variation'],
    handwrittenIds: hwIds(11),
  }),
  questionLevel(T, 8, 'complex', 'Harder problems', 8, 0.7, {
    kinds: ['mcq'],
    difficulty: ['complex'],
    handwrittenIds: hwIds(8, 9, 12),
  }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, {
    kinds: ['mcq'],
    difficulty: ['easy', 'medium', 'complex'],
    handwrittenIds: hwIds(5, 9),
  }),
  questionLevel(
    T,
    10,
    'challenge',
    'Challenge: exam pace',
    20,
    0.6,
    { kinds: ['mcq'], difficulty: ['medium', 'complex'] },
    { timerSeconds: 45 },
  ),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Ratio', definition: 'A comparison of two quantities of the same kind, in the same unit, by division; written a:b.' },
  { term: 'Lowest terms', definition: 'A ratio whose terms have no common factor other than 1.' },
  { term: 'Inverse ratio', definition: 'The ratio with its terms swapped: the inverse of a:b is b:a.' },
  { term: 'Duplicate ratio', definition: 'The ratio of the squares of the terms: a²:b².' },
  { term: 'Triplicate ratio', definition: 'The ratio of the cubes of the terms: a³:b³.' },
  { term: 'Sub-duplicate ratio', definition: 'The ratio of the square roots of the terms: √a:√b.' },
  { term: 'Sub-triplicate ratio', definition: 'The ratio of the cube roots of the terms: ∛a:∛b.' },
  { term: 'Compounded ratio', definition: 'The ratio of the products of the first terms and of the second terms of two or more ratios.' },
  { term: 'Proportion', definition: 'An equality of two ratios, a:b = c:d; a and d are the extremes, b and c the means.' },
  { term: 'Continued proportion', definition: 'Numbers a, b, c, ... with a:b = b:c = ..., each the one before times the same ratio.' },
  { term: 'Fourth proportional', definition: 'The number x with a:b = c:x for given a, b, c: x = bc ÷ a.' },
  { term: 'Third proportional', definition: 'The number x with a:b = b:x for given a and b: x = b² ÷ a.' },
  { term: 'Mean proportional', definition: 'The number x with a:x = x:b for given a and b: x = √(ab).' },
  { term: 'Componendo and dividendo', definition: 'The rule that a/b = c/d gives (a + b)/(a − b) = (c + d)/(c − d).' },
  { term: 'Direct variation', definition: 'y varies directly as x when y = kx: the two change in the same ratio and their quotient is fixed.' },
  { term: 'Inverse variation', definition: 'y varies inversely as x when y = k/x: one falls in the ratio in which the other rises, and their product is fixed.' },
  { term: 'Joint variation', definition: 'z varies jointly as x and y when it varies directly as their product: z = kxy.' },
  { term: 'Constant of variation', definition: 'The fixed number k in y = kx, y = k/x or z = kxy, found from one known set of figures.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P03',
    unitId: 'P03-M1',
    unitTitle: 'Arithmetic',
    title: 'Ratio, proportion and variation',
    summary:
      'Comparing quantities: ratios in lowest terms and the operations on them, duplicate, triplicate and compounded ratios, proportion and continued proportion, the third, fourth and mean proportional, componendo and dividendo, and how one quantity varies with others: directly, inversely, jointly, or in part while the rest stays fixed.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
