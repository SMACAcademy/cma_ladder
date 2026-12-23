/**
 * Q03 Quadratic equations: the topic pack (concepts, lesson, cards, hand-written questions, ladder
 * and glossary). The lesson opens with a mat whose length and width are tied together by its area.
 * Roots are described as real or imaginary, and b² − 4ac is the discriminant.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';

const T = 'Q03';
const HW = 'hw';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c6',
    title: 'Solving a quadratic',
    oneLiner: 'Bring it to ax² + bx + c = 0, then use factors, square roots when there is no x term, or x = (−b ± √(b² − 4ac)) ÷ 2a.',
    links: ['c7', 'c10'],
  },
  {
    id: 'c7',
    title: 'Nature of the roots',
    oneLiner: 'The discriminant b² − 4ac decides: zero gives real equal roots, a positive perfect square rational roots, other positive values irrational roots, a negative value imaginary roots.',
    links: ['c6', 'c8'],
  },
  {
    id: 'c8',
    title: 'Sum, product and forming equations',
    oneLiner: 'The roots add up to −b/a and multiply to c/a, so a quadratic is x² − (sum)x + (product) = 0; reciprocal roots mean c = a and opposite roots mean b = 0.',
    links: ['c6', 'c7'],
  },
  {
    id: 'c10',
    title: 'Word problems that give a quadratic',
    oneLiner: 'Name the unknown, turn the story into an equation, solve it, and drop a root the story cannot allow, such as a negative length.',
    links: ['c6', 'c11'],
  },
  {
    id: 'c11',
    title: 'Equations that turn into a quadratic',
    oneLiner: 'When one block and its square both appear (x² and x⁴, √x and x, 2^x and 4^x), name the block y, solve for y, and go back to x.',
    links: ['c6', 'c10'],
  },
];

// ---------------------------------------------------------------- lesson

const ROOT_OPTIONS: McqQuestion['options'] = [
  { id: 'a', text: 'x = −5 or x = 3' },
  { id: 'b', text: 'x = −3 or x = 5' },
  { id: 'c', text: 'x = 3 or x = 5' },
  { id: 'd', text: 'x = −15 or x = 1' },
];

const NATURE_OPTIONS: McqQuestion['options'] = [
  { id: 'a', text: 'Real and equal' },
  { id: 'b', text: 'Real, rational and unequal' },
  { id: 'c', text: 'Real, irrational and unequal' },
  { id: 'd', text: 'Imaginary' },
];

const lessonChecks: McqQuestion[] = [
  {
    id: 'lesson:Q03:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c6',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'Solve for x: x² − 2x − 15 = 0.' },
    conventions: [],
    hints: ['Find two numbers with product −15 and sum −2.'],
    working: [
      { title: 'Factors', text: '−5 × 3 = −15 and −5 + 3 = −2, so (x − 5)(x + 3) = 0' },
      { title: 'Roots', text: 'x − 5 = 0 or x + 3 = 0, so x = 5 or x = −3' },
    ],
    explanation: 'Put them back: 25 − 10 − 15 = 0 and 9 + 6 − 15 = 0.',
    options: ROOT_OPTIONS,
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Read the roots off the brackets without changing sign.', why: 'x − 5 = 0 gives x = 5, and x + 3 = 0 gives x = −3.', key: true },
      { value: 'c', mistake: 'Dropped the minus sign of one root.', why: 'The roots must multiply to −15, so one of them is negative.' },
      { value: 'd', mistake: 'Used factors of −15 whose sum is not 2.', why: '−15 + 1 = −14, but the roots must add up to 2.' },
    ],
  },
  {
    id: 'lesson:Q03:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c7',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'What is the nature of the roots of x² − 6x + 9 = 0?' },
    conventions: [],
    hints: ['Work out b² − 4ac.'],
    working: [{ title: 'Discriminant', text: '(−6)² − 4 × 1 × 9 = 36 − 36 = 0' }],
    explanation: 'The discriminant is 0, so the two roots are real and equal: both are 3.',
    options: NATURE_OPTIONS,
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Treated 0 as a positive perfect square.', why: 'A discriminant of 0 gives equal roots, not unequal ones.', key: true },
      { value: 'c', mistake: 'Took the discriminant to be positive and not a perfect square.', why: 'The discriminant here is 0.' },
      { value: 'd', mistake: 'Took the discriminant to be negative.', why: 'The discriminant here is 0.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The mat behind the stall**',
      'Farida runs a sugarcane juice stall at a village fair and wants a mat for customers to sit on. The maker says a mat 3 metres longer than it is wide will cover exactly 40 square metres. How wide is it?',
      '',
      'Trying numbers works here: a width of 5 metres means a length of 8 metres, and that covers 40. But something odd turns up on paper. The unknown width gets multiplied by a length that also contains it, so the unknown ends up multiplied by itself, and the sum has two answers. The second is minus 8, which no mat can have.',
      '',
      'Whenever an unknown is multiplied by itself, expect two answers. This topic shows how to find them both, how to tell what kind of numbers they are without finding them, and how to choose the one that fits the story.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why the brackets give the roots**',
      'If two numbers multiply to zero, at least one of them must be zero. So (x − 5)(x + 8) = 0 can be true in only two ways: x − 5 = 0 or x + 8 = 0. That is why everything is first brought to one side, leaving 0 on the other.',
      'The trick works for zero alone. From (x − 5)(x + 8) = 14 nothing can be read off, because many pairs of numbers multiply to 14.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The rules**',
      '• **Quadratic** ax² + bx + c = 0, a not zero: **pure** when b = 0, **affected** otherwise. A value that satisfies the equation is a **root**: x = (−b ± √(b² − 4ac)) ÷ 2a. Sum of the roots = −b/a; product = c/a. A quadratic has two roots, and one with given roots is x² − (sum)x + (product) = 0.',
      '• **Special roots**: irrational roots come in conjugate pairs, m + √n with m − √n. Reciprocal roots mean c = a. Roots equal in size and opposite in sign mean b = 0. If c = 0, one root is 0.',
      '• **Equations that turn into a quadratic**: put u = x², y = √x, y = 2^x (2 raised to the power x) or p = x + 1/x, solve the quadratic, then go back to x.',
      '• **Word problems**: check both roots against the story and keep only the one that fits.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What the discriminant b² − 4ac says about the roots',
      head: ['b² − 4ac', 'Roots', 'Example', 'Value'],
      rows: [
        ['Zero', 'Real and equal', 'x² − 10x + 25 = 0', '0'],
        ['Positive, perfect square', 'Real, rational and unequal', 'x² − 5x + 4 = 0', '9'],
        ['Positive, not a perfect square', 'Real, irrational and unequal', 'x² − 4x + 2 = 0', '8'],
        ['Negative', 'Imaginary', 'x² + 2x + 5 = 0', '−16'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0] as Question },
  { type: 'check', question: lessonChecks[1] as Question },
  {
    type: 'steps',
    title: 'Worked example: a plot behind the stall',
    steps: [
      { title: 'The problem', md: 'A rectangular plot is 12 m longer than it is wide, and its area is 640 sq m. Find its width.' },
      { title: 'Name the unknown', md: 'Let the width be x metres, so the length is x + 12 metres.' },
      { title: 'Write the equation', md: 'x(x + 12) = 640, so x² + 12x − 640 = 0.' },
      { title: 'Factorise', md: 'Two numbers with product −640 and sum 12 are 32 and −20: (x + 32)(x − 20) = 0.' },
      { title: 'Choose the root', md: 'x = 20 or x = −32. A width cannot be negative, so the width is 20 m.' },
      { title: 'Check', md: '20 × 32 = 640. Correct.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why the roots add up to −b/a and multiply to c/a**',
      'If the roots are α and β, then ax² + bx + c = a(x − α)(x − β) = ax² − a(α + β)x + aαβ. Matching the terms gives b = −a(α + β) and c = aαβ, which rearrange to the two rules.',
      'So the coefficients already hold the sum and the product, and a question about them can be answered without finding the roots.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `Q03.card-${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

const cards: Card[] = [
  card(12, 'c6', 'Pure and affected quadratics', 'ax² + bx + c = 0 is pure when b = 0 and affected when b is not 0. A pure quadratic has roots ±√(−c/a) when −c/a is positive.', '4x² − 25 = 0 is pure: x = ±5/2. 4x² − 25x = 0 is affected, because c is the term that is zero.', 'Giving only the positive root of a pure quadratic.'),
  card(13, 'c6', 'Roots by factors or formula', 'Split the middle term using two numbers with product ac and sum b, or use x = (−b ± √(b² − 4ac)) ÷ 2a.', '2x² − 7x + 3 = 0: (2x − 1)(x − 3) = 0, so x = 1/2 or x = 3.', 'Reading the root off a bracket with the wrong sign: x + 3 = 0 gives x = −3, not 3.'),
  card(14, 'c11', 'Disguised quadratics', 'Spot the repeated block and name it: y = 2^x in 4^x − 6 × 2^x + 8 = 0, p = x + 1/x, or y = √x. Solve in the new letter, then go back to x.', '4^x − 6 × 2^x + 8 = 0: y² − 6y + 8 = 0, y = 2 or 4, so x = 1 or 2.', 'Stopping at the values of the new letter.'),
  card(15, 'c10', 'Rejecting a root', 'A word problem can produce a root the story cannot allow, such as a negative length; √x cannot be negative. Keep only the root that fits, and check it in the original.', 'x − √x = 6: y² − y − 6 = 0, so y = 3 or −2. Only √x = 3 works, so x = 9.', 'Squaring the rejected root: x = 4 gives 4 − 2 = 2, not 6.'),
  card(16, 'c7', 'Nature of the roots', 'Discriminant b² − 4ac: 0 gives real and equal roots; a positive perfect square gives real, rational, unequal roots; other positive values give real, irrational, unequal roots; a negative value gives imaginary roots.', 'x² − 3x + 5 = 0: 9 − 20 = −11, so the roots are imaginary.', 'Using b² + 4ac, or forgetting that b is squared with its sign.'),
  card(17, 'c7', 'Finding a constant from the roots', 'Equal roots mean b² − 4ac = 0. Real roots mean b² − 4ac is 0 or more, which includes the equal case.', 'x² − 6x + k = 0 has equal roots when 36 − 4k = 0, so k = 9.', 'Writing “greater than” for real roots and losing the equal case.'),
  card(18, 'c8', 'Sum and product of the roots', 'For ax² + bx + c = 0, the sum of the roots is −b/a and the product is c/a.', '3x² − 12x + 5 = 0: the sum is 4 and the product is 5/3.', 'Dropping the minus sign in the sum.'),
  card(19, 'c8', 'Forming a quadratic from its roots', 'Put the sum of the roots, sign changed, beside x, and their product at the end: x² − (sum)x + (product) = 0.', 'Roots 2 and −5: the sum is −3 and the product −10, so x² + 3x − 10 = 0.', 'Writing x² + (sum)x + (product) = 0.'),
  card(20, 'c8', 'Reciprocal, opposite and conjugate roots', 'One root the reciprocal of the other: c = a. Roots equal in size and opposite in sign: b = 0. An irrational root m + √n brings m − √n with it, when the coefficients are rational.', 'Root 3 + √2: the sum is 6 and the product 7, so x² − 6x + 7 = 0.', 'Setting c = 1 for reciprocal roots, when it is c/a that equals 1.'),
  card(21, 'c8', 'Values built from the roots', 'Rewrite in terms of the sum and product: α² + β² = (α + β)² − 2αβ and α³ + β³ = (α + β)³ − 3αβ(α + β). The equation with roots 1/α and 1/β has the coefficients in reverse: cx² + bx + a = 0.', 'x² − 7x + 10 = 0: α² + β² = 49 − 20 = 29, and 4 + 25 = 29.', 'Taking α² + β² as (α + β)².'),
  card(23, 'c6', 'Solving by square roots', 'When x appears only inside one square, take the square root of both sides and keep both signs.', '(x − 2)² = 49: x − 2 = 7 or −7, so x = 9 or x = −5.', 'Writing x − 2 = 7 only, which loses the root −5.'),
  card(24, 'c10', 'From a story to a quadratic', 'Name the unknown x, write every other quantity in terms of x, and use the last fact as the equation. Clear any fraction, then bring all terms to one side.', 'Two positive numbers differ by 4 and multiply to 96: x(x + 4) = 96, x² + 4x − 96 = 0, (x − 8)(x + 12) = 0, so the numbers are 8 and 12.', 'Naming two unknowns with two letters and stopping there, when one letter is enough.'),
  card(25, 'c11', 'A root inside a root, for ever', 'If x = √(n + √(n + …)) without end, the part inside the first root contains x again, so x² = n + x. Keep the positive root.', 'x = √(56 + √(56 + …)): x² − x − 56 = 0, (x − 8)(x + 7) = 0, so x = 8.', 'Giving 7, the size of the negative root that has to be dropped.'),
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

const handwritten: Question[] = [
  hw({
    n: 2,
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'Which of these is a pure quadratic equation?',
    conventions: [],
    hints: ['A pure quadratic has no x term: b = 0.'],
    working: [['Check b', 'In 3x² − 48 = 0 the coefficient of x is 0, and the highest power is 2']],
    explanation: '3x² − 48 = 0 has degree 2 and no x term, so it is pure.',
    options: ['3x² − 48x = 0', '3x² − 48 = 0', '3x − 48 = 0', '3x³ − 48 = 0'],
    answer: 'b',
    errors: {
      a: { mistake: 'Took a missing constant term as the sign of a pure quadratic.', why: 'Pure means b = 0, and here it is c that is 0; this one is affected.', key: true },
      c: { mistake: 'Picked a linear equation.', why: 'The highest power is 1, so this is not a quadratic.' },
      d: { mistake: 'Picked a cubic equation.', why: 'The highest power is 3, so this is not a quadratic.' },
    },
  }),
  hw({
    n: 3,
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'Solve for x: 4x² = 100.',
    conventions: [],
    hints: ['Divide by 4 first, and remember that a square has two square roots.'],
    working: [
      ['Divide', 'x² = 25'],
      ['Square roots', 'x = 5 or x = −5'],
    ],
    explanation: 'x² = 25 has two roots, since both 5 and −5 square to 25.',
    options: ['x = 5 only', 'x = 25 or x = −25', 'x = 10 or x = −10', 'x = 5 or x = −5'],
    answer: 'd',
    errors: {
      a: { mistake: 'Kept only the positive square root.', why: '(−5)² is also 25, so a quadratic has both roots.', key: true },
      b: { mistake: 'Stopped at x² = 25.', why: '25 is the value of x², so x is its square root.' },
      c: { mistake: 'Took the square root of 100 without dividing by 4.', why: '4x² = 100 gives x² = 25 first.' },
    },
  }),
  hw({
    n: 6,
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'For which values of k are the roots of x² − 4x + k = 0 real?',
    conventions: [],
    hints: ['Real roots need b² − 4ac to be 0 or more.'],
    working: [
      ['Discriminant', '16 − 4k'],
      ['Condition', '16 − 4k ≥ 0, so k ≤ 4'],
    ],
    explanation: 'At k = 4 the roots are real and equal, so 4 itself is included.',
    options: ['k < 4', 'k ≥ 4', 'k ≤ 2', 'k ≤ 4'],
    answer: 'd',
    errors: {
      a: { mistake: 'Left out the equal roots.', why: 'At k = 4 the discriminant is 0 and the equal roots are real.', key: true },
      b: { mistake: 'Turned the inequality the wrong way.', why: '16 − 4k ≥ 0 gives 4k ≤ 16.' },
      c: { mistake: 'Divided 4 by 2 instead of 16 by 4.', why: 'The condition is 16 − 4k ≥ 0, so k ≤ 16 ÷ 4.' },
    },
  }),
  hw({
    n: 7,
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'For which values of p does x² − 2(p + 1)x + (4p + 1) = 0 have equal roots?',
    conventions: [],
    hints: ['Set b² − 4ac = 0 and expand.', 'Do not divide by p: that loses a root.'],
    working: [
      ['Discriminant', '4(p + 1)² − 4(4p + 1) = 4p² − 8p'],
      ['Factors', '4p(p − 2) = 0, so p = 0 or p = 2'],
    ],
    explanation: 'p = 0 gives x² − 2x + 1 = 0, and p = 2 gives x² − 6x + 9 = 0; both have equal roots.',
    options: ['p = 0 or p = 2', 'p = 2 only', 'p = 0 or p = −2', 'p = 0 or p = 4'],
    answer: 'a',
    errors: {
      b: { mistake: 'Divided 4p² − 8p = 0 by p.', why: 'Dividing by p throws away p = 0, which is a solution.', key: true },
      c: { mistake: 'Read the root from (p − 2) with the wrong sign.', why: 'p − 2 = 0 gives p = 2.' },
      d: { mistake: 'Squared p + 1 as p² + 1.', why: '(p + 1)² = p² + 2p + 1, so the discriminant is 4p² − 8p, not 4p² − 16p.' },
    },
  }),
  hw({
    n: 8,
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'One root of x² − 9x + m = 0 is twice the other. What is m?',
    conventions: [],
    hints: ['Call the roots α and 2α, and use the sum first.'],
    working: [
      ['Sum', 'α + 2α = 9, so α = 3 and the roots are 3 and 6'],
      ['Product', 'm = 3 × 6 = 18'],
    ],
    explanation: 'The roots are 3 and 6, so m is their product, 18.',
    options: ['6', '18', '81/4', '9'],
    answer: 'b',
    errors: {
      a: { mistake: 'Took the product as 2α instead of 2α².', why: 'α × 2α = 2α² = 18.', key: true },
      c: { mistake: 'Took the roots as equal.', why: 'Equal roots would need 81 − 4m = 0, but here one root is twice the other.' },
      d: { mistake: 'Used the sum of the roots as m.', why: 'm is the product of the roots; 9 is their sum.' },
    },
  }),
  hw({
    n: 11,
    conceptId: 'c10',
    difficulty: 'medium',
    text: 'The sum of a positive number and its reciprocal is 13/6. The number is greater than 1. What is it?',
    conventions: ['The reciprocal of x is 1/x.'],
    hints: ['Write x + 1/x = 13/6 and multiply through by 6x.'],
    working: [
      ['Equation', '6x² − 13x + 6 = 0'],
      ['Factors', '(3x − 2)(2x − 3) = 0, so x = 2/3 or x = 3/2'],
      ['Choose', 'The number is greater than 1, so x = 3/2'],
    ],
    explanation: '3/2 + 2/3 = 9/6 + 4/6 = 13/6, and 3/2 is greater than 1.',
    options: ['2/3', '13/12', '3/2', '6/5'],
    answer: 'c',
    errors: {
      a: { mistake: 'Kept the root that is less than 1.', why: 'Both roots satisfy the equation, but the question says the number is greater than 1.', key: true },
      b: { mistake: 'Halved the sum.', why: 'Halving would need the number and its reciprocal to be equal, and only 1 is its own positive reciprocal.' },
      d: { mistake: 'Guessed from the digits of 13/6.', why: '6/5 + 5/6 = 61/30, which is not 13/6.' },
    },
  }),
  hw({
    n: 12,
    conceptId: 'c11',
    difficulty: 'medium',
    text: 'How many different real values of x satisfy x^4 − 5x² + 4 = 0?',
    conventions: ['x^4 means x raised to the power 4.'],
    hints: ['Put u = x² and solve for u.', 'Each positive value of u gives two values of x.'],
    working: [
      ['Substitute', 'u² − 5u + 4 = 0, so u = 1 or u = 4'],
      ['Back to x', 'x = ±1 or x = ±2'],
    ],
    explanation: 'The values are 1, −1, 2 and −2: four in all.',
    options: ['2', '4', '1', '3'],
    answer: 'b',
    errors: {
      a: { mistake: 'Counted the values of u.', why: 'u = 1 and u = 4 each give two values of x, one positive and one negative.', key: true },
      c: { mistake: 'Kept only one root of the quadratic in u.', why: 'Both u = 1 and u = 4 are positive, so both give real values of x.' },
      d: { mistake: 'Took u = 1 to give one value of x.', why: 'x² = 1 has the roots 1 and −1.' },
    },
  }),
];

// ---------------------------------------------------------------- ladder

const hwIds = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: the mat behind the stall'),
  cardsLevel(T, 2, 'Cards: quadratics and their roots'),
  questionLevel(T, 3, 'recognition', 'Spot the idea', 10, 0.8, {
    templateIds: ['Q03.sum-product-of-roots', 'Q03.form-from-roots', 'Q03.square-root-method', 'Q03.the-other-root'],
    handwrittenIds: hwIds(2),
  }),
  questionLevel(T, 4, 'practice', 'First calculations', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(3) }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(6, 11) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Solving at work', 10, 0.7, {
    templateIds: ['Q03.roots-with-coefficient', 'Q03.plot-from-area-and-fence', 'Q03.two-numbers', 'Q03.fourth-power', 'Q03.nested-roots'],
    handwrittenIds: hwIds(11, 12),
  }),
  questionLevel(T, 7, 'medium', 'What the coefficients tell you', 10, 0.7, {
    templateIds: [
      'Q03.nature-of-roots',
      'Q03.equal-roots-constant',
      'Q03.reciprocal-or-opposite-roots',
      'Q03.sum-of-squares-of-roots',
      'Q03.conjugate-root',
    ],
    handwrittenIds: hwIds(6),
  }),
  questionLevel(T, 8, 'complex', 'Harder problems', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(7, 8) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'], handwrittenIds: hwIds(8) }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 45 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Quadratic equation', definition: 'An equation that can be brought to ax² + bx + c = 0 with a not zero, so its highest power is 2.' },
  { term: 'Root', definition: 'A value of the variable that satisfies an equation; also called a solution.' },
  { term: 'Degree', definition: 'The highest power of the variable in an equation after simplifying.' },
  { term: 'Pure quadratic', definition: 'A quadratic equation with no x term, so b = 0.' },
  { term: 'Affected quadratic', definition: 'A quadratic equation with an x term, so b is not 0.' },
  { term: 'Discriminant', definition: 'The value b² − 4ac, which decides the nature of the roots of ax² + bx + c = 0.' },
  { term: 'Imaginary roots', definition: 'Roots that are not real numbers; they arise when the discriminant is negative.' },
  { term: 'Conjugate roots', definition: 'A pair such as m + √n and m − √n; irrational roots of a quadratic with rational coefficients come this way.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P03',
    unitId: 'P03-M2',
    unitTitle: 'Algebra',
    title: 'Quadratic equations',
    summary:
      'Equations in which the unknown is squared: solving by factors, square roots and the formula, the discriminant and the nature of the roots, the sum and product of the roots and forming an equation from them, word problems, and equations that turn into a quadratic.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
