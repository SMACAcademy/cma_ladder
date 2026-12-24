/**
 * N02 The simplex method and special cases: the topic pack. Paper 9 turns a table for ceilings and a cheapest feed; here
 * floors and equations enter a maximum, a batch of fixed size is made cheapest, and one small pottery shows all special
 * cases as its promise and prices change. The last row is Cj − Zj, as in the reading for this paper.
 */
import { solveModel, type Model } from '@/engine/operations/programme';
import { stageTable } from '@/generators/N/N02.shared';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'N02';

const concepts: Concept[] = [
  { id: 'c1', title: 'Standard form and the first basis', oneLiner: 'Slack for ≤, surplus and artificial variable for ≥, artificial variable for =.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Reading and completing a table', oneLiner: 'Zj is the sum of Cb × figure. Any one missing figure follows from the rest.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Carrying the work on', oneLiner: 'The last row says who enters, the lowest ratio who leaves, the pivot gives the new rows.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Lowest cost with big M', oneLiner: 'Artificial variables cost +M. The most negative Cj − Zj enters.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Floors and equations in a maximum', oneLiner: 'Artificial variables carry −M, so promises are met before profit counts.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'No plan and no end in the table', oneLiner: 'An artificial variable that stays, or a column with nothing above nil.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Several best plans and ties', oneLiner: 'A nil outside the basis is another best plan. Two equal ratios leave a basic variable at nil.', links: ['c6', 'c3'] },
];

// ---------------------------------------------------------------- worked figures

/** Mrittika Pottery: jars (x₁) and lamps (x₂); clay, wheel hours, and a promise of lamps. */
export const POTTERY: Model = {
  aim: 'max',
  worth: [30, 20],
  needs: [{ takes: [2, 1], sense: '<=', rhs: 40 }, { takes: [1, 1], sense: '<=', rhs: 30 }, { takes: [0, 1], sense: '>=', rhs: 24 }],
};
export const POTTERY_SOLVED = solveModel(POTTERY);
export const TIED: Model = { ...POTTERY, worth: [20, 20] };
export const CLASH: Model = { ...POTTERY, needs: POTTERY.needs.map((n, i) => (i === 2 ? { ...n, rhs: 34 } : n)) };
/** Annapurna Mills: a batch of exactly 100 kg from three flours, with at least 220 units of protein. */
export const BATCH: Model = { aim: 'min', worth: [9, 4, 6], needs: [{ takes: [1, 1, 1], sense: '=', rhs: 100 }, { takes: [3, 1, 2], sense: '>=', rhs: 220 }] };
export const BATCH_SOLVED = solveModel(BATCH);
const [p1, p2, p3] = POTTERY_SOLVED.stages;
const [b1] = BATCH_SOLVED.stages;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Mrittika Pottery must also deliver exactly 6 jars to a temple: x₁ = 6. How does this enter the first table?',
    hints: ['An equation leaves nothing over.'],
    working: 'x₁ + A₄ = 6, with −M for A₄ in this maximum.',
    explanation: 'An equation needs an artificial variable only. There is nothing unused and nothing beyond.',
    choices: [
      'x₁ + A₄ = 6, with −M for A₄',
      ['x₁ + s₄ = 6, with nil for s₄', 'Took the equation for a ceiling.', 'A slack would allow fewer than 6 jars.'],
      ['x₁ − s₄ + A₄ = 6, with −M for A₄', 'Gave the equation a surplus.', 'A surplus would allow more than 6 jars.', 'key'],
      ['x₁ + A₄ = 6, with +M for A₄', 'Used the penalty of a minimum.', 'In a maximum, +M would make A₄ the most welcome variable of all.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A dealer asks Mrittika Pottery for at least 38 lamps, not 24. There are 40 kg of clay and 30 wheel hours. A lamp takes 1 kg and 1 hour. What will the last table show?',
    hints: ['How many lamps can be made at most?'],
    working: '30 wheel hours allow 30 lamps. 38 − 30 = 8 are missing.',
    explanation: 'The artificial variable of the promise stays in the basis with 8. No plan keeps all limits.',
    choices: [
      ['A surplus of 8 in the basis', 'Took missing lamps for lamps beyond the promise.', 'A surplus appears if more than 38 were made.', 'key'],
      ['A slack of 8 in the basis', 'Took missing lamps for unused hours.', 'All 30 hours are used.'],
      'An artificial variable of 8 in the basis',
      ['A column that has nothing above nil', 'Mixed up “no plan” and “no end”.', 'Wheel hours stop every product here.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The same method, with harder limits**',
      'You know the table from “The simplex method and the dual”. Here it must cope with promises, equations and mixed limits, and you must read the special cases from it.',
      '',
      '**Mind the last row.** In Paper 9 it was Zj − Cj. In this paper it is mostly **Cj − Zj**, the **net evaluation row**. The plan is the same:',
      '- **Maximum:** every sign turns. A product that had −30 now has +30. The highest positive Cj − Zj enters. The plan is best when none is positive.',
      '- **Minimum:** Paper 9 turned the costs round and solved a maximum. Here the costs stay as they are, and Cj − Zj gives the same figures as before. The most negative one enters. The plan is best when none is negative.',
      '- Read in the question which row is used, and write it beside your own table.',
      '',
      '**Standard form.** Every limit becomes an equation, and no right side may be below nil. If it is, multiply the line by −1. Then ≤ and ≥ change places.',
      '- **≤** add a slack. It starts the basis and is worth nil.',
      '- **≥** take off a surplus and add an **artificial variable**. The surplus has −1 and cannot start.',
      '- **=** add an artificial variable only.',
      '',
      'An artificial variable carries **−M in a maximum** and **+M in a minimum**. M is larger than any other figure. So the method first drives these variables out, and only then looks at rupees. Once out, such a variable never comes back. You may drop its column.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a promise in a maximum',
    md: [
      'Mrittika Pottery makes jars (x₁) at a contribution of ₹ 30 and lamps (x₂) at ₹ 20. A jar takes 2 kg of clay and 1 wheel hour, a lamp 1 and 1. There are 40 kg and 30 hours. A temple was promised at least 24 lamps.',
      '',
      'Maximise Z = 30x₁ + 20x₂ + 0s₁ + 0s₂ + 0s₃ − MA₃, with',
      '2x₁ + x₂ + s₁ = 40, x₁ + x₂ + s₂ = 30 and x₂ − s₃ + A₃ = 24.',
      '',
      '**Table 1.** The basis is s₁, s₂, A₃. For x₂, Zj = 0 × 1 + 0 × 1 + (−M) × 1 = −M, so Cj − Zj = 20 − (−M) = M + 20. This beats 30, as M is larger than any figure. x₂ enters. The ratios are 40, 30 and 24, so A₃ leaves.',
    ].join('\n'),
    ...(p1 ? { table: stageTable(p1, { caption: 'Table 1 (the column of A₃ is left out)' }) } : {}),
  },
  {
    type: 'example',
    title: 'Tables 2 and 3',
    md: [
      'In table 2, 24 lamps are made and Z is ₹ 480. Now x₁ has 30 and enters. The ratios are (40 − 24) ÷ 2 = 8 and (30 − 24) ÷ 1 = 6, so s₂ leaves.',
      '',
      'Table 3 has nothing positive in the last row. The best plan is **6 jars and 24 lamps, with ₹ 660**. It says more:',
      '- **s₁ = 4**: 4 kg of clay are left.',
      '- **s₃ has −10**: one lamp more than promised lowers Z by ₹ 10. It takes the hour of a jar.',
      '- **Without the promise** the pottery would make 10 jars and 20 lamps for ₹ 700. The promise costs ₹ 40.',
    ].join('\n'),
    ...(p3 ? { table: stageTable(p3, { caption: 'Table 3: no positive figure in Cj − Zj' }) } : {}),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: a cheapest batch of fixed size',
    md: [
      'Annapurna Mills mixes exactly 100 kg from three flours at ₹ 9, ₹ 4 and ₹ 6 a kg. A kg holds 3, 1 and 2 units of protein. The batch needs at least 220 units.',
      '',
      'Minimise Z = 9x₁ + 4x₂ + 6x₃ + 0s₂ + MA₁ + MA₂, with x₁ + x₂ + x₃ + A₁ = 100 and 3x₁ + x₂ + 2x₃ − s₂ + A₂ = 220.',
      '',
      'For x₁, Zj = M × 1 + M × 3 = 4M, so Cj − Zj = 9 − 4M. This is the most negative figure, so x₁ enters. The ratios are 100 and 220/3, and A₂ leaves. Then x₂ enters and A₁ leaves. At last x₃ takes the place of x₂.',
      '',
      `The cheapest batch has **20 kg of the first and 80 kg of the third flour** and costs **₹ ${BATCH_SOLVED.last.z.k.toNumber()}**. The first table costs 320M: 100 + 220 artificial units at M each. That is a way of saying that nothing has been mixed yet.`,
    ].join('\n'),
    ...(b1 ? { table: stageTable(b1, { caption: 'Table 1 of the batch (columns of A₁ and A₂ left out)' }) } : {}),
  },
  {
    type: 'text',
    md: [
      '**A table with gaps.** Exams like a table in which figures are missing. These rules fill it:',
      '- A basic variable has 1 in its own row, nil in the others, and nil in Cj − Zj.',
      '- Zj = sum of Cb × figure. So Cj = Zj + (Cj − Zj).',
      '- Z = sum of Cb × quantity.',
      '- The plan must keep the first limits: hours used + slack = hours there.',
      '- Next Z = old Z + lowest ratio × Cj − Zj of the variable that enters.',
      '',
      '**Special cases, shown on the pottery**',
      '- **No plan (infeasible).** If 34 lamps were promised, the last table would keep A₃ = 4 in the basis. The hours allow 30 lamps. The figure of A₃ is what is missing.',
      '- **Several best plans (multiple optimum).** If a jar earned ₹ 20 as well, Cj − Zj of s₃ would be nil, although s₃ is outside the basis. Let it enter: 0 jars and 30 lamps earn ₹ 600, just as 6 and 24 do. Every mixture of the two plans is as good.',
      '- **No end (unbounded).** A variable should enter, but its column has no figure above nil. No row stops it. Take Z = 3x₁ + x₂ with x₁ − x₂ ≤ 5 alone: once x₁ is in, each x₂ adds 4 for ever. A limit was forgotten.',
      '- **Degenerate plan.** Two rows tie for the lowest ratio. One leaves, and the other stays in the basis at nil. The next turn may leave Z as it is. In rare cases the tables go round in a circle (**cycling**). The other row is then chosen at the tie.',
      '- **Tie for entering.** Take either column. The end is the same Z.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does the lowest ratio leave?**',
      'The variable that enters takes from every row with a figure above nil. The ratio says how many units each row can feed. The smallest one runs out first.',
      'If you let another row leave, you bring in more units than this row can feed. Its quantity falls below nil, and the plan breaks a limit. So a negative quantity in your table is a sign that the wrong row has left.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Extra variables for ≤, ≥ and =', '≤: slack. ≥: surplus and artificial. =: artificial only.', 'x₂ − s₃ + A₃ = 24.', 'Giving an equation a slack.'),
  card('c1', 'A right side below nil', 'Multiply the line by −1. Then ≤ becomes ≥, and ≥ becomes ≤.', 'x₁ − 2x₂ ≥ −10 becomes −x₁ + 2x₂ ≤ 10.', 'Turning the figures but not the sign ≤ or ≥.'),
  card('c1', 'Sign of M', '−M in a maximum, +M in a minimum. It must make the plan worse.', '30x₁ + 20x₂ − MA₃.', 'Using −M in a minimum that is solved as it stands.'),
  card('c1', 'Which variables start the basis?', 'The slack of each ≤, the artificial variable of each ≥ and =.', 's₁, s₂, A₃.', 'Starting with a surplus.'),
  card('c2', 'Zj and Z', 'Zj = sum of Cb × figure of the column. Z = sum of Cb × quantity.', '30 × 6 + 20 × 24 + 0 × 4 = 660.', 'Adding slacks as if they were money.'),
  card('c2', 'Missing contribution in a table', 'Cj = Zj + (Cj − Zj).', 'Zj = 42 and last row −7: Cj = 35.', 'Taking the last row off instead of adding it.'),
  card('c2', 'Test of a finished table', 'Put the plan into the first limits. Use + slack must give what is there.', '2 × 6 + 24 + 4 = 40.', 'Trusting the last row alone.'),
  card('c3', 'Who enters, with Cj − Zj?', 'Maximum: the highest positive figure. Minimum: the most negative one.', '30 enters before 20.', 'Using the rule of Zj − Cj in a maximum.'),
  card('c3', 'Who leaves?', 'The row with the lowest ratio of quantity to a figure above nil.', '16 ÷ 2 = 8 and 6 ÷ 1 = 6: the second leaves.', 'Using figures of nil or below.'),
  card('c3', 'Next Z without the next table', 'Old Z + lowest ratio × Cj − Zj of the entering variable.', '480 + 6 × 30 = 660.', 'Multiplying by the quantity and not by the ratio.'),
  card('c4', 'Cj − Zj in the first table of a minimum', 'Cost − M × (sum of its figures in the rows ≥ and =).', '9 − 4M.', 'Counting the rows ≤ as well.'),
  card('c4', 'When is a minimum finished?', 'When no Cj − Zj is negative and no artificial variable is above nil.', '20 and 80 kg, ₹ 660.', 'Stopping while a term −M is left.'),
  card('c5', 'M against rupees', 'Any term in M outweighs every plain figure.', 'M + 20 beats 30.', 'Choosing by contribution while M is in the row.'),
  card('c5', 'Cj − Zj of a surplus in the last table', 'What one unit beyond the promise does to Z.', '−10: one more lamp lowers Z by ₹ 10.', 'Reading it as lamps left over.'),
  card('c6', 'Sign of “no plan”', 'No turn is left, but an artificial variable is above nil. Its quantity is what is missing.', 'A₃ = 4: 30 of 34 lamps.', 'Calling the plan best.'),
  card('c6', 'Sign of “no end”', 'A variable should enter, and its column has no figure above nil.', 'Column −1, 0, −2.', 'Stopping because no ratio can be formed.'),
  card('c7', 'Sign of several best plans', 'A nil in Cj − Zj outside the basis of the last table.', 's₃ with 0.', 'Counting the nils of basic variables.'),
  card('c7', 'Degenerate plan', 'A basic variable is nil. It comes from a tie for the lowest ratio.', 'Two ratios of 6.', 'Letting both rows leave.'),
  card('c7', 'Mixtures of two best plans', 'Any part of one and the rest of the other is a best plan too.', 'Half of (6, 24) and half of (0, 30): (3, 27).', 'Offering the two corners only.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'In a table of a maximum, x₃ enters. Its column has 2, −1 and 4, beside the quantities 18, 5 and 20. Z is ₹ 900, and Cj − Zj of x₃ is 12. What are the new quantity of the second row and the new Z?',
    hints: ['The third row allows 5 units, the first 9.'],
    working: 'x₃ = 20 ÷ 4 = 5. Second row: 5 − (−1) × 5 = 10. Z = 900 + 5 × 12 = 960.',
    explanation: '10, and ₹ 960. With −1 in the column, the second quantity rises as x₃ enters.',
    choices: [
      ['0, and ₹ 960', 'Took the figure −1 for +1.', '5 − (−1) × 5 is 10. The quantity rises.', 'key'],
      ['14, and ₹ 1,008', 'Let 9 units enter, by the higher ratio.', 'The third row allows 5 units only.'],
      '10, and ₹ 960',
      ['10, and ₹ 912', 'Let one unit enter when working out Z.', 'Five units enter, and each adds ₹ 12.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'In a minimum, the last row Cj − Zj is 12 − 5M, 10 − 5M and 3 − 2M for the three materials. Which one enters, and why?',
    hints: ['Compare the terms in M first. What decides between equal terms?'],
    working: '−5M is lower than −2M. Between 12 − 5M and 10 − 5M, the lower one is 10 − 5M.',
    explanation: 'The second material. Both of the first two drive out as much M, and the second is the cheaper one by this measure.',
    choices: [
      ['The first, as 12 − 5M is met first', 'Broke the tie in M by the order.', '10 − 5M is lower by 2.', 'key'],
      'The second, as 10 − 5M is the lowest',
      ['The third, as 3 is the lowest cost', 'Looked at the plain figures only.', 'M is larger than any plain figure.'],
      ['None, as M has no known value', 'Wanted a number for M.', 'It is enough to know that M is larger than all other figures.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The last table of a maximum has the surplus of a promise, s₃, in the basis with 15. The promise was “at least 40 cots”. What does the firm know?',
    hints: ['A surplus is what lies above a floor.'],
    working: '40 + 15 = 55 cots are made.',
    explanation: 'The best plan makes 55 cots by itself. The promise does not hold it back and costs nothing.',
    choices: [
      ['Only 25 cots can be made', 'Took the surplus for an artificial variable.', 'What is missing would stand in A₃.', 'key'],
      ['Each further cot lowers Z by ₹ 15', 'Took a quantity for a figure of the last row.', '15 stands in the column of quantities.'],
      ['15 hours of the cot shop are free', 'Took the surplus for a slack.', 's₃ belongs to the promise and is counted in cots.'],
      'The plan makes 55 cots, so the promise costs nothing',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A last table of a maximum has the basis x₁ = 8, x₃ = 6 and s₂ = 0. All Cj − Zj outside the basis are below nil. What describes this result?',
    hints: ['Count the variables above nil and look for nils outside the basis.'],
    working: 'Three limits, but only two variables above nil: degenerate. No nil outside the basis: one best plan.',
    explanation: 'One best plan, which is degenerate. The second resource is used up as well, although the other two limits already fix the plan.',
    choices: [
      ['Several best plans, as one quantity is nil', 'Took a nil quantity for a nil in the last row.', 'Another best plan needs Cj − Zj = 0 outside the basis.', 'key'],
      ['No plan, as a basic variable is nil', 'Took nil for “not met”.', 's₂ is a slack. At nil, the resource is just used up.'],
      'One best plan, and it is degenerate',
      ['A plan that needs one more turn', 'Wanted to drive s₂ out.', 'No figure of the last row is positive, so the work is done.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A last table has x₂ (Cb 45) with the figures 1/3 in the column of s₁ and x₁ (Cb 60) with 1/2. Cj of s₁ is nil. Which figure stands in Cj − Zj under s₁?',
    hints: ['Zj = 45 × 1/3 + 60 × 1/2.'],
    working: 'Zj = 15 + 30 = 45, so Cj − Zj = 0 − 45 = −45.',
    explanation: '−45. One unit of s₁, an hour set aside, would lower Z by ₹ 45.',
    choices: [
      ['45', 'Gave Zj, or used Zj − Cj.', 'Cj is nil, so Cj − Zj is below nil.', 'key'],
      '−45',
      ['−105', 'Added the two Cb without their figures.', 'Each Cb is multiplied by the figure of its row.'],
      ['0', 'Took the Cj of a slack for its Cj − Zj.', 'Only basic variables must have nil here.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: promises, equations and special cases'),
  cardsLevel(T, 2, 'Cards: tables and their signs'),
  questionLevel(T, 3, 'recognition', 'The first table', 10, 0.8, {
    templateIds: ['N02.true-about-the-start', 'N02.columns-of-the-first-table', 'N02.first-basis', 'N02.objective-with-penalties', 'N02.tf-start'],
  }),
  questionLevel(T, 4, 'practice', 'Signs of a table', 10, 0.7, {
    templateIds: ['N02.next-turn', 'N02.first-total-in-m', 'N02.sign-and-meaning', 'N02.which-variable-tells-it', 'N02.line-with-a-negative-right-side'],
  }),
  questionLevel(T, 5, 'guided', 'A table with gaps', 8, 0.7, {
    templateIds: ['N02.worth-behind-an-index-figure', 'N02.quantity-behind-the-total', 'N02.hours-behind-a-last-table', 'N02.true-about-a-table'],
    handwrittenIds: hwIds(T, 5),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Big M and special cases', 10, 0.7, {
    templateIds: ['N02.first-index-of-a-material', 'N02.entering-with-m-in-a-maximum', 'N02.what-the-table-shows', 'N02.most-that-can-be-promised', 'N02.other-best-plan', 'N02.tie-of-two-rows', 'N02.tf-special-cases'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'complex', 'Carried on to the end', 10, 0.7, {
    templateIds: ['N02.highest-z-from-a-middle-table', 'N02.wrong-figure-in-the-last-row', 'N02.lowest-cost-with-an-equation', 'N02.highest-z-with-an-equation', 'N02.plan-on-the-open-side', 'N02.mixture-of-two-best-plans', 'N02.slip-in-a-solution'],
    handwrittenIds: hwIds(T, 1, 2, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions of all kinds', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 270 }),
];

const glossary = [
  { term: 'Simplex method', definition: 'A method that moves from corner to corner of the feasible region, in tables, until no move makes Z better.' },
  { term: 'Standard form', definition: 'The problem with equations only, right sides of nil or more, and no variable below nil.' },
  { term: 'Slack variable', definition: 'What a plan leaves unused of a “no more than” limit.' },
  { term: 'Surplus variable', definition: 'What a plan gives beyond an “at least” limit.' },
  { term: 'Artificial variable', definition: 'A helper that starts the row of a limit ≥ or =. It must leave the plan again.' },
  { term: 'Big M method', definition: 'Artificial variables get a very heavy penalty M in the objective, so that the method drives them out first.' },
  { term: 'Basis', definition: 'The variables that have a row and a quantity in the table. All others are nil.' },
  { term: 'Net evaluation row', definition: 'The row Cj − Zj: the change of Z for one unit of each variable. Also called the index row.' },
  { term: 'Pivot element', definition: 'The figure where the entering column meets the leaving row. Also called the key element.' },
  { term: 'Replacement ratio', definition: 'Quantity ÷ figure of the entering column, for figures above nil. The lowest one leaves.' },
  { term: 'Infeasible solution', definition: 'A last table in which an artificial variable is above nil: the limits exclude each other.' },
  { term: 'Unbounded solution', definition: 'A variable should enter, but no figure of its column is above nil. Z has no end.' },
  { term: 'Alternative optimum', definition: 'Another plan with the same best Z. Its sign is a nil in Cj − Zj outside the basis.' },
  { term: 'Degeneracy', definition: 'A basic variable has the quantity nil, often after a tie for the lowest ratio.' },
  { term: 'Cycling', definition: 'A rare case in which degenerate tables repeat in a circle and never come to an end.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M6',
    unitTitle: 'Linear programming',
    title: 'The simplex method and special cases',
    summary:
      'Standard form for ≤, ≥ and =, tables read, completed and carried on by hand with the row Cj − Zj, the big M method for a highest and a lowest Z, and the signs of no plan, no end, several best plans and ties.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
export const POTTERY_TABLES = [p1, p2, p3];
