/**
 * Q11 Sets and Venn diagrams: the topic pack (concepts, lesson, cards, hand-written
 * questions, ladder and glossary). Every question here is a four-option MCQ
 * whose wrong options are named slips. Venn situations are given in words or small tables; the one
 * diagram is in the lesson, as teaching, and no question needs it.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';

const T = 'Q11';
const HW = 'hw';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c1',
    title: 'Set operations and their laws',
    oneLiner: 'Union, intersection, difference and complement pick out elements by where they sit; De Morgan’s laws turn the complement of a union into an intersection.',
    links: ['c2', 'c4'],
  },
  {
    id: 'c2',
    title: 'Counting two groups',
    oneLiner: 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B): those in both are counted twice, so they come out once.',
    links: ['c1', 'c3'],
  },
  {
    id: 'c3',
    title: 'Counting three groups',
    oneLiner: 'Add the three groups, take away the three overlaps, and add back those in all three.',
    links: ['c2'],
  },
  {
    id: 'c4',
    title: 'Subsets and power sets',
    oneLiner: 'A set of n elements has 2^n subsets, so its power set has 2^n elements; 2^n − 1 of the subsets are proper.',
    links: ['c5', 'c9'],
  },
  {
    id: 'c5',
    title: 'Product sets',
    oneLiner: 'A × B holds every ordered pair with its first entry from A and its second from B, so n(A × B) = n(A) × n(B).',
    links: ['c1', 'c4'],
  },
  {
    id: 'c9',
    title: 'Writing sets and naming their kinds',
    oneLiner: 'A set is written as a list or by a rule; it may be empty, a singleton, finite or infinite, and two sets may be equal or only equivalent.',
    links: ['c1', 'c4'],
  },
];

// ---------------------------------------------------------------- lesson

/** The story: 60 volunteers, 38 on the stage team, 30 on the food team, everyone on at least one. */
const STORY = { people: 60, stage: 38, food: 30 };
const storyBoth = STORY.stage + STORY.food - STORY.people;

/** Two overlapping circles with the count in each region of the story. */
function vennDiagram(): string {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 200">',
    '<g fill="none" stroke="currentColor" stroke-width="1.5">',
    '<rect x="6" y="6" width="328" height="188" rx="6"/>',
    '<circle cx="130" cy="108" r="70"/>',
    '<circle cx="210" cy="108" r="70"/>',
    '</g>',
    '<g fill="currentColor" font-size="13" text-anchor="middle">',
    '<text x="22" y="26" text-anchor="start">U: the 60 volunteers</text>',
    '<text x="100" y="78">Stage</text>',
    '<text x="240" y="78">Food</text>',
    `<text x="100" y="114">${STORY.stage - storyBoth}</text>`,
    `<text x="170" y="114">${storyBoth}</text>`,
    `<text x="240" y="114">${STORY.food - storyBoth}</text>`,
    '<text x="100" y="134">stage only</text>',
    '<text x="170" y="134">both</text>',
    '<text x="240" y="134">food only</text>',
    '</g>',
    '</svg>',
  ].join('');
}

const lessonChecks: McqQuestion[] = [
  {
    id: 'lesson:Q11:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c2',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'A club has 50 members. 28 of them like tea and 30 like coffee, and every member likes at least one of the two. How many like both?' },
    conventions: ['The figure for each drink counts everyone who likes it, including those who like both.'],
    hints: ['n(A ∪ B) = n(A) + n(B) − n(A ∩ B), and here n(A ∪ B) = 50.'],
    working: [
      { title: 'Rule', text: '50 = 28 + 30 − n(both)' },
      { title: 'Both', text: 'n(both) = 58 − 50 = 8' },
    ],
    explanation: 'The two groups add up to 58 although there are only 50 members, so 8 members have been counted twice: they like both.',
    options: [
      { id: 'a', text: '22' },
      { id: 'b', text: '58' },
      { id: 'c', text: '8' },
      { id: 'd', text: '20' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Gave the members who like coffee only.', why: '50 − 28 = 22 is everyone outside the tea group.' },
      { value: 'b', mistake: 'Added the two groups.', why: 'The 58 counts the members who like both twice; the overlap is what 58 exceeds 50 by.', key: true },
      { value: 'd', mistake: 'Gave the members who like tea only.', why: '50 − 30 = 20 is everyone outside the coffee group.' },
    ],
  },
  {
    id: 'lesson:Q11:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c9',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'Which list is the set {x : x is an odd number and 5 ≤ x < 13}?' },
    conventions: ['{x : rule} is read “the set of all x that fit the rule”.'],
    hints: ['≤ lets the end number in, < keeps it out.'],
    working: [
      { title: 'Ends', text: '5 is in (≤) and 13 is out (<)' },
      { title: 'List', text: '{5, 7, 9, 11}' },
    ],
    explanation: 'The odd numbers from 5 up to, but not including, 13 are 5, 7, 9 and 11.',
    options: [
      { id: 'a', text: '{5, 7, 9, 11}' },
      { id: 'b', text: '{5, 7, 9, 11, 13}' },
      { id: 'c', text: '{7, 9, 11}' },
      { id: 'd', text: '{7, 9, 11, 13}' },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Let 13 in.', why: 'x < 13 keeps 13 out.', key: true },
      { value: 'c', mistake: 'Left 5 out.', why: '5 ≤ x lets 5 in.' },
      { value: 'd', mistake: 'Read both signs the wrong way.', why: '5 is in and 13 is out.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Sixty volunteers, sixty-eight names**',
      `A college fest has ${STORY.people} volunteers, and every one of them works with the stage team, the food team, or both. The stage list has ${STORY.stage} names and the food list has ${STORY.food}.`,
      '',
      `The organiser adds the two lists, gets ${STORY.stage + STORY.food}, and orders that many badges. On the day, ${STORY.stage + STORY.food - STORY.people} badges are left over.`,
      '',
      `Nobody was missing. The ${storyBoth} volunteers who worked on both teams were on both lists, so they were counted twice. Counting the people in two groups means counting the overlap once, not twice.`,
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why the overlap comes out once**',
      `Adding the two lists counts each stage-only volunteer once, each food-only volunteer once, and each volunteer on both teams twice. Taking the overlap away once leaves everyone counted exactly once: ${STORY.stage} + ${STORY.food} − ${storyBoth} = ${STORY.people}.`,
      'With three groups the same idea runs one step further: someone in all three is added three times and taken away three times with the overlaps, so must be added back once.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The volunteers by region',
      head: ['Region', 'Volunteers'],
      rows: [
        ['Stage only', String(STORY.stage - storyBoth)],
        ['Food only', String(STORY.food - storyBoth)],
        ['Both teams', String(storyBoth)],
        ['Total', String(STORY.people)],
      ],
    },
  },
  {
    type: 'diagram',
    svg: vennDiagram(),
    alt: `A rectangle for all 60 volunteers holds two overlapping circles, Stage and Food. The stage-only part holds ${STORY.stage - storyBoth}, the overlap holds ${storyBoth} and the food-only part holds ${STORY.food - storyBoth}.`,
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'text',
    md: [
      '**From the story to the rules**',
      '• **Writing a set**: as a list, {2, 4, 6}, or by a rule, {x : x is even and 0 < x < 7}. The order of a list does not matter and an element counts once however often it is written.',
      '• **Kinds of sets**: the empty set ∅ has no element, a singleton has one; a finite set can be counted to the end, an infinite set cannot. **Equal** sets have the same elements; **equivalent** sets have only the same number of elements.',
      '• **Set operations**: A ∪ B (in A or B or both), A ∩ B (in both), A − B (in A, not in B), A Δ B (in exactly one of the two), A′ (in U, not in A). De Morgan: (A ∪ B)′ = A′ ∩ B′ and (A ∩ B)′ = A′ ∪ B′.',
      '• **Two groups**: n(A ∪ B) = n(A) + n(B) − n(A ∩ B). Neither = total − n(A ∪ B).',
      '• **Three groups**: n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A ∩ B) − n(B ∩ C) − n(C ∩ A) + n(A ∩ B ∩ C).',
      '• **Subsets**: a set of n elements has 2^n subsets (each element is in or out); every one except the set itself is proper, the empty set included, so 2^n − 1 are proper. The power set P(A) is the set of all subsets, so n(P(A)) = 2^n.',
      '• **Product set**: A × B is the set of ordered pairs (a, b) with a in A and b in B; n(A × B) = mn when A has m elements and B has n. A × B and B × A are different sets unless A = B or one of them is empty.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Worked example: three groups',
    steps: [
      {
        title: 'The facts',
        md: 'Of 100 students, 45 take Accounts (A), 40 Economics (E) and 35 Law (L). 15 take A and E, 12 take E and L, 10 take L and A, and 5 take all three.',
      },
      { title: 'Add the groups', md: '45 + 40 + 35 = 120, which counts some students more than once.' },
      { title: 'Take away the overlaps', md: '120 − (15 + 12 + 10) = 83. The 5 who take all three have now been added three times and taken away three times.' },
      { title: 'Add back all three', md: '83 + 5 = 88 students take at least one subject.' },
      { title: 'The rest', md: '100 − 88 = 12 students take none of the three.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why a set of n elements has 2^n subsets**',
      'To build a subset, go through the elements one by one and decide: in or out. That is 2 choices for each element, and the choices multiply: 2 × 2 × … × 2, n times, which is 2^n. Choosing “out” every time gives the empty set; choosing “in” every time gives the set itself.',
      'It is 2^n, not 2n: one more element doubles the number of subsets, because every old subset can be kept as it is or have the new element added.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `Q11.card-${String(n).padStart(2, '0')}`,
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
    'Union and intersection',
    'A ∪ B holds every element in A or in B or in both. A ∩ B holds only the elements in both. Sets with nothing in common are disjoint: their intersection is ∅.',
    'A = {2, 5, 9} and B = {5, 7, 9}: A ∪ B = {2, 5, 7, 9} and A ∩ B = {5, 9}.',
    'Swapping the two: giving the common elements when the union is asked.',
  ),
  card(
    2,
    'c1',
    'Difference and complement',
    'A − B holds the elements of A that are not in B, so A − B and B − A differ. The complement A′ holds every element of the universal set U that is not in A.',
    'U = {1, 2, 3, 4, 5}, A = {1, 2, 3}, B = {2, 3, 4}: A − B = {1}, B − A = {4}, A′ = {4, 5}.',
    'Taking the difference the wrong way round, or leaving out of A′ the elements that are in neither set.',
  ),
  card(
    3,
    'c1',
    'De Morgan’s laws',
    'The complement of a union is the intersection of the complements, and the complement of an intersection is the union of the complements: (A ∪ B)′ = A′ ∩ B′ and (A ∩ B)′ = A′ ∪ B′.',
    'U = {1, 2, 3, 4, 5}, A = {1, 2}, B = {2, 3}: (A ∪ B)′ = {4, 5}, and A′ ∩ B′ = {3, 4, 5} ∩ {1, 4, 5} = {4, 5}.',
    'Keeping ∪ as ∪ when the complement is taken.',
  ),
  card(
    4,
    'c2',
    'Counting two groups',
    'n(A ∪ B) = n(A) + n(B) − n(A ∩ B). Those in both are in each group’s count, so they come out once.',
    'In a class 25 play cricket, 18 play football and 7 play both: 25 + 18 − 7 = 36 play at least one.',
    'Adding the two groups without taking out the overlap.',
  ),
  card(
    5,
    'c2',
    'Only one group, and neither',
    'A only = n(A) − n(A ∩ B). Exactly one of the two = n(A) + n(B) − 2 × n(A ∩ B). Neither = total − n(A ∪ B).',
    'Of 50 people, 25 cricket, 18 football, 7 both: cricket only 18, exactly one 29, neither 50 − 36 = 14.',
    'Forgetting those who are in neither group when the total is given.',
  ),
  card(
    6,
    'c3',
    'Counting three groups',
    'n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A ∩ B) − n(B ∩ C) − n(C ∩ A) + n(A ∩ B ∩ C).',
    'Groups 20, 18, 15; overlaps 7, 5, 6; all three 3: 53 − 18 + 3 = 38 in at least one.',
    'Leaving out the last term, + n(A ∩ B ∩ C).',
  ),
  card(
    7,
    'c3',
    'Exactly one, exactly two',
    'Exactly two = (sum of the three overlaps) − 3 × (all three). A only = n(A) − n(A ∩ B) − n(C ∩ A) + n(A ∩ B ∩ C).',
    'Overlaps 7, 5, 6 and all three 3: exactly two = 18 − 9 = 9. With n(A) = 20: A only = 20 − 7 − 6 + 3 = 10.',
    'Taking the overlaps as the number in exactly two, when each overlap also holds those in all three.',
  ),
  card(
    8,
    'c4',
    'How many subsets',
    'A set of n elements has 2^n subsets, counting the empty set and the set itself. The power set P(A) is the set of all of them, so it has 2^n elements.',
    'A = {a, b, c}: 2³ = 8 subsets: ∅, three of one element, three of two, and A itself.',
    'Writing 2n in place of 2^n.',
  ),
  card(
    9,
    'c4',
    'Proper subsets and fixed elements',
    'Every subset except the set itself is proper, the empty set included: 2^n − 1. Leaving out the empty set as well gives the non-empty proper subsets: 2^n − 2. Subsets that must contain a chosen element: 2^(n − 1), since only the other n − 1 elements are free.',
    'A = {1, 2, 3, 4}: 15 proper subsets, 14 of them non-empty; 8 subsets contain the element 1.',
    'Leaving out the empty set, which is a proper subset of every non-empty set.',
  ),
  card(
    10,
    'c5',
    'Cartesian product',
    'A × B is the set of ordered pairs (a, b) with a from A and b from B. Order matters, so A × B and B × A differ, and n(A × B) = n(A) × n(B).',
    'A = {1, 2}, B = {x, y, z}: A × B has 2 × 3 = 6 pairs, such as (1, x); (x, 1) is in B × A instead.',
    'Writing the pairs the wrong way round, or adding the sizes instead of multiplying.',
  ),
  card(
    17,
    'c9',
    'Two ways to write a set',
    'List form names every element inside braces. Rule form states the test an element must pass: {x : rule}. In a rule, ≤ lets the end number in and < keeps it out.',
    '{x : x is a multiple of 3 and 6 ≤ x < 18} = {6, 9, 12, 15}.',
    'Putting 18 in the list although the sign beside it is <.',
  ),
  card(
    18,
    'c9',
    'How many elements: the kinds of sets',
    'No element: empty set, written ∅ or { }. One element: singleton. A count that comes to an end: finite. A count that never ends: infinite. The number of elements of a finite set A is n(A).',
    '{0} is a singleton, because 0 is an element; ∅ has n(∅) = 0.',
    'Calling {0} the empty set.',
  ),
  card(
    19,
    'c9',
    'Equal and equivalent',
    'Equal sets have exactly the same elements in any order. Equivalent sets have the same number of elements. Equal finite sets are always equivalent; equivalent sets need not be equal.',
    '{1, 2, 3} = {3, 1, 2}. {1, 2, 3} and {a, b, c} are equivalent, not equal.',
    'Calling two sets equal because their counts match.',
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

const COMPLEMENT = 'A′ is the complement of A: every element of the universal set U that is not in A.';
const BOTH_INCLUDES_ALL = 'A figure for two groups together counts everyone in both of them, including anyone who is also in the third group.';
const handwritten: Question[] = [
  hw({
    n: 1,
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'U = {1, 2, 3, 4, 5, 6, 7, 8}, A = {2, 4, 6, 8} and B = {1, 2, 3, 4}. Which set is A ∩ B′?',
    conventions: [COMPLEMENT],
    hints: ['First list B′, the elements of U outside B.', 'Then keep the elements of A that are in B′.'],
    working: [
      ['Complement', 'B′ = {5, 6, 7, 8}'],
      ['Intersection', 'A ∩ B′ = {6, 8}'],
    ],
    explanation: 'A ∩ B′ keeps the elements of A that are not in B, which is the same as A − B = {6, 8}.',
    options: ['{1, 3}', '{6, 8}', '{2, 4}', '{5, 7}'],
    answer: 'b',
    errors: {
      a: { mistake: 'Took the elements of B that are not in A.', why: 'That is B ∩ A′, the difference the wrong way round.', key: true },
      c: { mistake: 'Kept the elements common to A and B.', why: 'A ∩ B′ keeps only elements of A outside B.' },
      d: { mistake: 'Took the elements in neither set.', why: 'That is A′ ∩ B′; the elements must be in A.' },
    },
  }),
  hw({
    n: 2,
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In a group of students, 32 take Mathematics, 26 take Economics and 12 take both. How many take at least one of the two?',
    conventions: ['The figure for each subject counts everyone who takes it, including those who take both.'],
    hints: ['n(A ∪ B) = n(A) + n(B) − n(A ∩ B).'],
    working: [['At least one', '32 + 26 − 12 = 46']],
    explanation: 'The 12 who take both are in both counts, so they are taken out once: 46.',
    options: ['34', '70', '58', '46'],
    answer: 'd',
    errors: {
      a: { mistake: 'Took the overlap out twice.', why: 'That counts only those who take exactly one subject.' },
      b: { mistake: 'Added the overlap instead of taking it out.', why: 'Those who take both are already counted twice in 32 + 26.' },
      c: { mistake: 'Added the two groups without taking out the overlap.', why: 'The 12 who take both would be counted twice.', key: true },
    },
  }),
  hw({
    n: 3,
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'How many proper subsets does the set {p, q, r, s, t} have?',
    conventions: ['The empty set is a proper subset of a set; only the set itself is not.'],
    hints: ['A set of n elements has 2^n subsets.', 'Only the set itself is not proper.'],
    working: [
      ['Subsets', '2⁵ = 32'],
      ['Proper subsets', '32 − 1 = 31'],
    ],
    explanation: 'Of the 32 subsets, every one except the set itself is proper: 31.',
    options: ['31', '32', '10', '30'],
    answer: 'a',
    errors: {
      b: { mistake: 'Counted the set itself as a proper subset.', why: 'A proper subset must differ from the set.', key: true },
      c: { mistake: 'Used 2 × 5 in place of 2⁵.', why: 'Each element is in or out: 2 multiplied by itself 5 times.' },
      d: { mistake: 'Also left out the empty set.', why: 'The empty set is a proper subset of every non-empty set; 30 counts only the non-empty proper subsets.' },
    },
  }),
  hw({
    n: 5,
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In a survey, n(A) = 20, n(B) = 18, n(C) = 15, n(A ∩ B) = 7, n(B ∩ C) = 5, n(C ∩ A) = 6 and n(A ∩ B ∩ C) = 3. How many people are in at least one of A, B and C?',
    conventions: [BOTH_INCLUDES_ALL],
    hints: ['Add the groups, take away the overlaps, add back all three.'],
    working: [['At least one', '20 + 18 + 15 − 7 − 5 − 6 + 3 = 38']],
    explanation: 'Those in all three are added three times and taken away three times, so they go back once: 38.',
    options: ['35', '38', '53', '32'],
    answer: 'b',
    errors: {
      a: { mistake: 'Did not add back those in all three.', why: 'They have been taken away as often as they were added.', key: true },
      c: { mistake: 'Did not take out any overlap.', why: 'Anyone in two or three groups is then counted more than once.' },
      d: { mistake: 'Took those in all three away instead of adding them back.', why: 'They were already taken away three times with the overlaps.' },
    },
  }),
  hw({
    n: 10,
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'In a housing society of 200 families, 90 read paper A, 80 read paper B and 70 read paper C. 30 read A and B, 25 read B and C, 20 read C and A, and 10 read all three. How many families read none of the three?',
    conventions: [BOTH_INCLUDES_ALL, 'Every family answered the survey.'],
    hints: ['First find how many read at least one paper.'],
    working: [
      ['At least one', '90 + 80 + 70 − 30 − 25 − 20 + 10 = 175'],
      ['None', '200 − 175 = 25'],
    ],
    explanation: '175 families read at least one paper, so 200 − 175 = 25 read none.',
    options: ['35', '25', '45', '175'],
    answer: 'b',
    errors: {
      a: { mistake: 'Did not add back those who read all three.', why: 'They are added three times and taken away three times, so they go back once.', key: true },
      c: { mistake: 'Took those who read all three away instead of adding them back.', why: 'They were already taken away three times with the overlaps.' },
      d: { mistake: 'Gave the number who read at least one paper.', why: 'The question asks for those who read none.' },
    },
  }),
  hw({
    n: 11,
    conceptId: 'c9',
    difficulty: 'easy',
    text: 'Which of these is a singleton set?',
    conventions: ['{x : rule} is read “the set of all x that fit the rule”.'],
    hints: ['Solve or list each one and count the elements.'],
    working: [
      ['x + 4 = 4', 'only x = 0 fits, so the set is {0}: one element'],
      ['The others', '{−3, 3}, ∅ and {1, 2, 3, 4, 6, 12}'],
    ],
    explanation: '{0} has one element, the number 0, so it is a singleton.',
    options: ['{x : x² = 9}', '{x : x is a whole number and 2 < x < 3}', '{x : x + 4 = 4}', '{x : x is a factor of 12}'],
    answer: 'c',
    errors: {
      a: { mistake: 'Took only the positive root.', why: '(−3)² is also 9, so the set is {−3, 3} with two elements.', key: true },
      b: { mistake: 'Took a set with no element for a singleton.', why: 'No whole number lies between 2 and 3, so this is the empty set.' },
      d: { mistake: 'Counted the rule, not the elements.', why: 'One rule can give many elements; 12 has six factors.' },
    },
  }),
  hw({
    n: 12,
    conceptId: 'c9',
    difficulty: 'medium',
    text: 'A is the set of the letters of the word TALLY, and B is the set of the factors of 6. Which statement is true?',
    conventions: ['Two finite sets are equivalent when they have the same number of elements.', 'An element written more than once still counts once.'],
    hints: ['List both sets, writing each element once.'],
    working: [
      ['A', '{T, A, L, Y}, so n(A) = 4'],
      ['B', '{1, 2, 3, 6}, so n(B) = 4'],
    ],
    explanation: 'Both sets have 4 elements, but letters are not numbers: A and B are equivalent, not equal.',
    options: ['A and B are equal', 'A and B are equivalent but not equal', 'n(A) = 5 and n(B) = 4', 'n(A) = 4 and n(B) = 3'],
    answer: 'b',
    errors: {
      a: { mistake: 'Took the same count to mean equal sets.', why: 'Equal sets have the same elements; these have none in common.' },
      c: { mistake: 'Counted the letter L twice.', why: 'An element counts once however often it is written, so n(A) = 4.', key: true },
      d: { mistake: 'Left out one factor of 6.', why: '1, 2, 3 and 6 all divide 6.' },
    },
  }),
  hw({
    n: 13,
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'n(U) = 80, n(A) = 45, n(B) = 38 and n(A ∩ B) = 15, where A and B are subsets of U. What is n(A ∪ B′)?',
    conventions: [COMPLEMENT],
    hints: ['Which elements of U are left out of A ∪ B′?'],
    working: [
      ['Left out', 'elements in B but not in A: 38 − 15 = 23'],
      ['Size', '80 − 23 = 57'],
    ],
    explanation: 'An element misses A ∪ B′ only when it is outside A and inside B. There are 23 of those, so 57 remain.',
    options: ['57', '87', '30', '50'],
    answer: 'a',
    errors: {
      b: { mistake: 'Added n(A) and n(B′).', why: '45 + 42 counts the 30 elements of A outside B twice, and it is more than n(U).', key: true },
      c: { mistake: 'Counted A ∩ B′.', why: '45 − 15 = 30 is the part in both A and B′; the union needs only one of them.' },
      d: { mistake: 'Swapped A and B.', why: '80 − 30 = 50 is n(A′ ∪ B).' },
    },
  }),
];

// ---------------------------------------------------------------- ladder

const hwIds = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: sixty volunteers, sixty-eight names'),
  cardsLevel(T, 2, 'Cards: rules and words'),
  questionLevel(T, 3, 'recognition', 'Spot the idea', 10, 0.8, {
    templateIds: ['Q11.set-terms', 'Q11.set-operation', 'Q11.ordered-pair', 'Q11.kind-of-set', 'Q11.list-from-rule'],
    handwrittenIds: hwIds(1, 11),
  }),
  questionLevel(T, 4, 'practice', 'First counts', 10, 0.7, {
    kinds: ['mcq'],
    difficulty: ['easy'],
    handwrittenIds: hwIds(2, 3),
  }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(5, 12) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Sets and counting', 10, 0.7, {
    templateIds: [
      'Q11.set-laws',
      'Q11.two-set-neither',
      'Q11.three-set-union',
      'Q11.three-set-exactly',
      'Q11.subsets-with-condition',
      'Q11.product-of-overlaps',
    ],
    handwrittenIds: hwIds(5),
  }),
  questionLevel(T, 7, 'medium', 'Rules, lists and counts', 10, 0.7, {
    templateIds: ['Q11.elements-from-rule', 'Q11.equal-or-equivalent', 'Q11.subsets-with-condition', 'Q11.two-set-neither'],
    handwrittenIds: hwIds(12),
  }),
  questionLevel(T, 8, 'complex', 'Harder problems', 8, 0.7, {
    kinds: ['mcq'],
    difficulty: ['complex'],
    handwrittenIds: hwIds(10, 13),
  }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, {
    kinds: ['mcq'],
    difficulty: ['easy', 'medium', 'complex'],
    handwrittenIds: hwIds(5),
  }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 20, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 45 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Set', definition: 'A well-defined collection of distinct objects, called its elements.' },
  { term: 'Empty set', definition: 'The set with no elements, written ∅.' },
  { term: 'Singleton set', definition: 'A set with exactly one element.' },
  { term: 'Equivalent sets', definition: 'Sets with the same number of elements, whatever the elements are.' },
  { term: 'Proper subset', definition: 'A subset that is not equal to the set it is taken from.' },
  { term: 'Universal set', definition: 'The set that holds every element under discussion, written U.' },
  { term: 'Complement', definition: 'The elements of the universal set that are not in a given set, written A′.' },
  { term: 'Disjoint sets', definition: 'Two sets that have no element in common.' },
  { term: 'Venn diagram', definition: 'A picture in which a rectangle stands for the universal set and overlapping circles for the sets inside it.' },
  { term: 'Power set', definition: 'The set of all the subsets of a given set, written P(A); a set of n elements has 2^n subsets.' },
  { term: 'Product set', definition: 'Also called the Cartesian product: A × B, the set of ordered pairs (a, b) with a from A and b from B.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P03',
    unitId: 'P03-M2',
    unitTitle: 'Algebra',
    title: 'Sets and Venn diagrams',
    summary:
      'Writing sets as lists and by rules, the kinds of sets, set operations and De Morgan’s laws, counting two and three overlapping groups with Venn diagrams, subsets and power sets, and product sets.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
