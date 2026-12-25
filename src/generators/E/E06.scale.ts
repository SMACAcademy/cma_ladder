/**
 * E06 returns to scale (c8): classifying by proportions and why returns
 * change as a firm grows. Each verify recomputes the multiples from the
 * printed question.
 */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { pickTemplate, type Sided } from './E01.shared';
import { ALL_INPUTS, FACTORIES, answerText, count, err, mcqMeta, numbersIn, own, textMcq, withRetries, type McqBody } from './E06.shared';

const INCREASING = 'Increasing returns to scale';
const CONSTANT = 'Constant returns to scale';
const DECREASING = 'Decreasing returns to scale';
const DIMINISHING = 'Diminishing returns to a variable factor';

const verdict = (inputs: number, output: number) => (output > inputs ? INCREASING : output < inputs ? DECREASING : CONSTANT);
const pct = (x: number) => `${x}%`;

// ---------------------------------------------------------------- from percentages

export const returnsFromPercentTemplate: Template<McqQuestion> = {
  ...mcqMeta('returns-from-percent', 'c8', 'easy', 2),
  generate: withRetries((rng): McqBody | null => {
    const firm = rng.pick(FACTORIES);
    const x = rng.pick([10, 20, 25, 30, 40, 50]);
    const kind = rng.pick(['up', 'same', 'down'] as const);
    const y = kind === 'same' ? x : kind === 'up' ? x + rng.pick([5, 10, 15, 20]) : x - rng.pick([3, 5, 8]);
    const right = verdict(x, y);
    const swapped = right === INCREASING ? DECREASING : INCREASING;
    const rest = [INCREASING, CONSTANT, DECREASING].filter((v) => v !== right && v !== swapped);
    return textMcq(rng, {
      prompt: rich(`${firm} raises its labour and its capital, both by ${pct(x)}. Its output rises by ${pct(y)}. What does this show?`),
      conventions: [ALL_INPUTS],
      hints: ['Compare the percentage rise in output with the percentage rise in all inputs.'],
      working: [{ title: 'Compare', text: `All inputs rise by ${pct(x)} and output by ${pct(y)}, so output rises ${y > x ? 'more than in proportion to' : y < x ? 'less than in proportion to' : 'in the same proportion as'} inputs.` }],
      explanation: `${right}: output rises ${y > x ? 'more than in proportion to' : y < x ? 'less than in proportion to' : 'in the same proportion as'} all the inputs.`,
      correct: right,
      errors: [
        err(
          swapped,
          right === CONSTANT ? 'Thought any rise in output shows increasing returns.' : 'Read the comparison the wrong way round.',
          `${INCREASING} means output rises by a larger percentage than inputs; ${DECREASING.toLowerCase()} means a smaller one.`,
          true,
        ),
        ...rest.map((v) =>
          v === CONSTANT
            ? err(v, 'Took any equal rise in inputs to mean an equal rise in output.', 'Returns to scale compare the rise in output with the rise in inputs; the two need not match.')
            : err(v, 'Thought a rise in inputs must run into falling returns.', 'Output has risen in the same proportion as inputs, so nothing has fallen short.'),
        ),
        err(DIMINISHING, 'Used the short-run idea.', 'Diminishing returns need a fixed input; here all inputs change.'),
      ],
    });
  }),
  verify(q) {
    const [x, y] = numbersIn(q.prompt.text.replace(/^.*?both by/, ''));
    if (x === undefined || y === undefined) return false;
    return answerText(q) === verdict(x, y);
  },
};

// ---------------------------------------------------------------- from a table

const SCALED: readonly [number, number][] = [
  [2, 1.6],
  [2, 1.8],
  [2, 2.4],
  [2, 2.5],
  [1.5, 1.2],
  [1.5, 1.8],
  [3, 2.4],
  [3, 3.6],
];

export const returnsFromTableTemplate: Template<McqQuestion> = {
  ...mcqMeta('returns-from-table', 'c8', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const firm = rng.pick(FACTORIES);
    const [k, f] = rng.pick(SCALED);
    const l1 = rng.step(10, 40, 10);
    const c1 = rng.step(4, 20, 2);
    const q1 = rng.step(100, 900, 50);
    const [l2, c2, q2] = [l1 * k, c1 * k, q1 * f];
    if (![l2, c2, q2].every(Number.isInteger)) return null;
    const inputsAdded = l2 - l1 + (c2 - c1);
    const added = q2 - q1;
    const up = f > k;
    if (added <= inputsAdded) return null;
    const correct = up
      ? `${INCREASING}: inputs became ${k} times, output ${toDecimals(f, 2)} times`
      : `${DECREASING}: inputs became ${k} times, output only ${toDecimals(f, 2)} times`;
    const errors = [
      err(`${CONSTANT}: both inputs rose in the same proportion`, 'Took an equal rise in inputs to mean an equal rise in output.', 'Inputs rising alike is the test’s starting point; output must then be compared with them.', up ? true : undefined),
      err(`${DIMINISHING}: output per worker changed`, 'Used the short-run law.', 'That law needs a fixed input; here both inputs change.'),
      up
        ? err(`${DECREASING}: output rose only ${toDecimals(f - 1, 2)} times its old level`, 'Compared the rise in output with the multiple of inputs.', `A rise of ${toDecimals(f - 1, 2)} times the old level means output became ${toDecimals(f, 2)} times; multiples must be compared with multiples.`)
        : err(`${INCREASING}: output rose by ${count(added)} units against ${count(inputsAdded)} units of input`, 'Compared units of output with units of input.', 'Output and inputs are in different units; returns to scale compare proportions.', true),
    ];
    return textMcq(rng, {
      prompt: rich(`${firm} changes the scale of its plant as below. What does this show?`, [
        table(['Scale', 'Labour', 'Capital', 'Output (units)'], [
          ['Old', count(l1), count(c1), count(q1)],
          ['New', count(l2), count(c2), count(q2)],
        ]),
      ]),
      conventions: [ALL_INPUTS],
      hints: ['Divide each new figure by the old one.', 'Compare proportions, not units.'],
      working: [
        { title: 'Inputs', text: `${count(l2)} ÷ ${count(l1)} = ${k}, and ${count(c2)} ÷ ${count(c1)} = ${k}` },
        { title: 'Output', text: `${count(q2)} ÷ ${count(q1)} = ${toDecimals(f, 2)}` },
      ],
      explanation: `All inputs became ${k} times and output ${toDecimals(f, 2)} times, so output rose ${up ? 'more' : 'less'} than in proportion.`,
      correct,
      errors,
    });
  }),
  verify(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const read = (r: number) => (rows[r] ?? []).slice(1).map((c) => Number(c.replace(/,/g, '')));
    const [l1, c1, q1] = read(0);
    const [l2, c2, q2] = read(1);
    if (l1 === undefined || c1 === undefined || q1 === undefined || l2 === undefined || c2 === undefined || q2 === undefined) return false;
    if (Math.abs(l2 * c1 - c2 * l1) > 1e-9) return false;
    return answerText(q).startsWith(verdict(l2 / l1, q2 / q1));
  },
};

// ---------------------------------------------------------------- why returns change

export const WHY_INCREASING = 'increasing';
export const WHY_DECREASING = 'decreasing';

export const SCALE_CAUSES: Sided[] = [
  { text: 'A large and lumpy machine works with full efficiency only at a large output.', side: WHY_INCREASING, why: 'Indivisible factors are used fully only at a large scale.', mistake: 'Took indivisibility for a cause of decline.', trap: true },
  { text: 'A larger firm can specialise its land, machines and workers more.', side: WHY_INCREASING, why: 'More specialisation raises output more than in proportion.', mistake: 'Took specialisation for a difficulty of size.' },
  { text: 'A cubical tank twice as wide uses four times the metal but holds eight times as much.', side: WHY_INCREASING, why: 'Capacity grows faster than material, so output rises more than the input.', mistake: 'Read the geometry the wrong way round.' },
  { text: 'A bigger tank uses less metal for each litre that it holds.', side: WHY_INCREASING, why: 'Surface grows more slowly than volume, so a bigger scale saves material.', mistake: 'Thought a bigger tank must use more material for each litre.' },
  { text: 'Top managers cannot keep track of all the plants of a very large firm.', side: WHY_DECREASING, why: 'Control gets harder as a firm grows very large.', mistake: 'Took size for a source of efficiency in every case.', trap: true },
  { text: 'Decisions pass through so many levels that coordination slows down.', side: WHY_DECREASING, why: 'Coordination gets harder at a very large size.', mistake: 'Thought more levels always help.' },
  { text: 'Departments of a very large company begin to work against one another.', side: WHY_DECREASING, why: 'This is a difficulty of coordination.', mistake: 'Thought a larger firm is always better coordinated.' },
  { text: 'A firm that has grown huge can no longer be managed as efficiently as before.', side: WHY_DECREASING, why: 'Difficulties of management set in at a very large size.', mistake: 'Took the fall in efficiency for a gain.' },
];

export const scaleCausesTemplate = own(
  pickTemplate({
    name: 'scale-causes',
    version: 2,
    conceptId: 'c8',
    difficulty: 'medium',
    asks: {
      [WHY_INCREASING]: 'Which of these is a reason for increasing returns to scale?',
      [WHY_DECREASING]: 'Which of these is a reason for decreasing returns to scale?',
    },
    leads: [
      () => 'A firm’s returns change as it grows.',
      (c) => `${c.who} is listing what happens as a firm in ${c.town} grows.`,
    ],
    items: SCALE_CAUSES,
    hints: ['Increasing returns come from indivisibility, specialisation and geometry. Decreasing returns come from difficulties of management, coordination and control.'],
  }),
);
