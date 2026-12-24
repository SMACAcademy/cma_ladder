/**
 * V05 Capital rationing and integer programming: the topic pack. When a ranking holds, projects that are tied to each other or
 * can wait, several budgets as a linear or a 0-1 programme, a search by feasible sets, and what a dual price says.
 */
import { feasibleSets, highestLoanRate, splitPlan, type Proposal } from '@/engine/investment/rationing';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { region } from './V05.drawing';

const T = 'V05';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Limits, and when a ranking holds', oneLiner: 'One short budget and projects that can be split: then NPV per rupee is a safe guide.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Projects that are tied to each other', oneLiner: 'Exclusive, dependent, or cheaper together: compare sets, not single projects.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Projects that can wait a year', oneLiner: 'What counts is the NPV that is lost by waiting.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Several budgets as a linear programme', oneLiner: 'One variable for each share, one line for each budget, NPV as the aim.', links: ['c5', 'c7'] },
  { id: 'c5', title: 'The 0-1 programme', oneLiner: 'Variables that are 0 or 1, and lines for “only one”, “only with” and “at least one”.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Solving by feasible sets', oneLiner: 'Strike out what breaks a line, then compare the totals that are left.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'The dual price of a budget', oneLiner: 'The NPV of one more rupee: a guide for loans, new projects and larger budgets.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked example, in ₹ lakh

export const PROJECTS: Proposal[] = [
  { outlays: [50, 20], npv: 24 },
  { outlays: [40, 10], npv: 18 },
  { outlays: [30, 30], npv: 15 },
  { outlays: [20, 20], npv: 8 },
  { outlays: [20, 10], npv: 12 },
];
export const RULES = { clash: [[0, 1]], needs: [[4, 2]] } as const;
export const SETS = feasibleSets(PROJECTS, [100, 50], RULES);
export const WIDER = feasibleSets(PROJECTS, [100, 60], RULES);
export const SPLIT = splitPlan([{ outlays: [60, 30], npv: 24 }, { outlays: [40, 60], npv: 26 }], [70, 60]);
export const LOANS = { free: highestLoanRate(0.275, 12), short: highestLoanRate(0.275, 12, 0.25) };
const letters = 'ABCDE';
export const setLabel = (p: readonly number[]) => p.map((i) => letters[i]).join(' + ');

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A firm has one short budget of ₹ 100 lakh. Its projects are P (outlay ₹ 60 lakh, NPV ₹ 30 lakh), Q (₹ 80 lakh, ₹ 32 lakh) and R (₹ 50 lakh, ₹ 10 lakh). Any part of a project can be taken up. What is the highest total NPV?',
    hints: ['NPV for each rupee: P 0.5, Q 0.4, R 0.2.'],
    working: 'P in full costs 60. The other 40 pay for half of Q: 30 + 0.5 × 32 = 46.',
    explanation: '₹ 46 lakh. The first rupees go to P, the rest to Q.',
    choices: [
      ['₹ 42 lakh', 'Started with the highest NPV.', 'Q in full and a third of P add 32 + 10. A rupee in P earns more.', 'key'],
      ['₹ 62 lakh', 'Took P and Q in full.', 'They cost ₹ 140 lakh.'],
      '₹ 46 lakh',
      ['₹ 32 lakh', 'Took whole projects only.', 'Here the projects can be split.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the example, project A has a higher NPV than B, and also a higher NPV for each rupee of outlay now. Why is B in the best set and not A?',
    hints: ['Look at the second budget.'],
    working: 'C and E need 40 of the 50 in a year. A needs 20 more, B only 10.',
    explanation: 'A does not leave enough of next year’s budget for both C and E. B does.',
    choices: [
      'A needs more of next year’s budget, and this pushes E out',
      ['A and C exclude each other, so A would have to stand alone', 'Mixed up the conditions.', 'A excludes B. A and C are a possible set.', 'key'],
      ['A costs more now than the whole budget would allow', 'Misread the table.', 'A costs 50, and there is 100.'],
      ['B has the higher NPV once both of its outlays are discounted', 'Discounted twice.', 'The outlays are in the NPV already.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**When a list is enough, and when it is not**',
      'Under **capital rationing**, sound projects compete for too little money. The aim is always the same: the highest total NPV that the limits allow. From “Choosing projects” you know the short way: rank by **profitability index** (or NPV for each rupee) and go down the list.',
      'That way is safe only if all of this holds:',
      '- **one** budget is short,',
      '- projects can be **split**,',
      '- no project changes another,',
      '- what is not taken up now is **lost**.',
      '',
      'If one of these fails, the list can mislead. Whole projects are compared as **sets**. Exclusive projects never stand in one set, and a dependent one stands there only beside its parent. A pair that is cheaper together is written down as a proposal of its own.',
      '',
      '**Projects that can wait.** If next year’s money is ample, no project is lost. Then only the NPV that is **lost by waiting** counts: NPV now less NPV with a later start, in money of today. If projects can be split, rank them by this loss for each rupee of outlay. If all flows just move by a year, the loss is NPV × (1 − factor of one year).',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: five whole projects, two budgets (₹ lakh)',
    md: [
      'Sahyog Logistics Ltd can spend 100 now and 50 in a year. Money left over now cannot be kept. A and B need the same site. E is a cold room inside the warehouse of project C.',
      '',
      '**1. The programme.** xA to xE are 1 if a project is taken and 0 if not. This is a **0-1 (integer) programme**:',
      '- Highest value of 24xA + 18xB + 15xC + 8xD + 12xE',
      '- Now: 50xA + 40xB + 30xC + 20xD + 20xE ≤ 100',
      '- In a year: 20xA + 10xB + 30xC + 20xD + 10xE ≤ 50',
      '- One site: xA + xB ≤ 1',
      '- Cold room: xE ≤ xC',
      '',
      '**2. Feasible sets.** Of the 32 sets, 18 keep the last two lines. The table shows the best of those that also fit the first budget, with the test of the second.',
      '**3. Choice.** **B, C and E** add **₹ 45 lakh**. A, C and E would add 51, but need 60 in a year.',
      '**4. What a little more would do.** With ₹ 10 lakh more **in a year**, A, C and E become possible, and NPV rises by ₹ 6 lakh. With ₹ 10 lakh more **now**, nothing changes. This is worth telling the board.',
    ].join('\n'),
    table: {
      caption: 'Sets that keep the conditions and the first budget, highest NPV first',
      head: ['Set', 'Now (100)', 'In a year (50)', 'NPV', 'Possible?'],
      rows: [
        ['A + C + E', '100', '60', '51', 'No, second budget'],
        ['A + C + D', '100', '70', '47', 'No, second budget'],
        ['**B + C + E**', '**90**', '**50**', '**45**', '**Yes, the best**'],
        ['B + C + D', '90', '60', '41', 'No, second budget'],
        ['A + C', '80', '50', '39', 'Yes'],
        ['C + D + E', '70', '60', '35', 'No, second budget'],
        ['B + C', '70', '40', '33', 'Yes'],
        ['A + D', '70', '40', '32', 'Yes'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Projects that can be split: a linear programme**',
      'Now each variable is a **share** and may lie anywhere from 0 to 1. Project A costs 60 now and 30 in a year, with NPV 24. Project B costs 40 and 60, with NPV 26. The budgets are 70 and 60.',
      '- Highest value of 24xA + 26xB',
      '- 60xA + 40xB ≤ 70 and 30xA + 60xB ≤ 60, each share at most 1',
      '',
      'The best plan lies at a corner of the shaded region. Here both budgets are used up: xA = 0.75, xB = 0.625, and NPV = 18 + 16.25 = **₹ 34.25 lakh**.',
      'Money that may be **kept** gets a variable of its own: “outlays now + s = 70”, and s is added to the budget in a year. Cash that a project **brings in** during a short year stands in that line with a minus sign.',
    ].join('\n'),
  },
  { type: 'diagram', svg: region, alt: 'Graph with the share of A across and the share of B upwards, each from 0 to 100%. Two sloping lines show the budget now and the budget in a year. The shaded region below both holds all plans that are possible. The lines cross at the best plan: 75% of A and 62.5% of B.' },
  {
    type: 'steps',
    title: 'What the dual price of a budget tells you',
    steps: [
      { title: 'Read it', md: 'The **dual price** (shadow price) of a budget is the NPV that one more rupee of it would add. In the plan above it is ₹ 0.275 for the budget now and ₹ 0.25 for the budget in a year. With one budget it is the NPV for each rupee of the project that is taken in part. A budget that is not used up has a price of nil.' },
      { title: 'Test a loan', md: 'A rupee borrowed now is worth 1.275. If it is paid back in a year from money that is **not** short, at a cost of capital of 12%, the loan pays up to 1.275 × 1.12 − 1 = **42.8%**.' },
      { title: 'Mind who pays it back', md: 'If the repayment comes out of **next year’s short budget**, each rupee paid back costs 0.893 + 0.25. The limit is then 1.275 ÷ 1.143 − 1 = **11.5%** only.' },
      { title: 'Test a new project', md: 'It has to add more than its outlays earn elsewhere. For outlays of 20 and 10 it needs an NPV above 20 × 0.275 + 10 × 0.25 = **₹ 8 lakh**. For the shares of a linear programme this test is exact.' },
      { title: 'Know its limits', md: 'It holds for **small** changes. And it belongs to projects that can be split. With whole projects the total moves in steps, so the best set has to be found again for each budget.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why not just round the shares of the linear programme?**',
      'Because rounded shares answer no question at all. Say the shares are 1, 0.7 and 0.4. Rounded to A and B, the plan may need money that is not there. Rounded down to A alone, it may leave half of the budget idle, while B and C together would have filled it and added more.',
      'The linear programme is useful all the same: whole projects can never add more than its total. If a set comes close to that ceiling, there is little left to search for.',
      'With 5 projects there are 32 sets, with 14 there are 16,384. That is why larger cases go to a solver. Its answer is only as good as the lines that it was given, and writing these is the part that is asked of you.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Aim under capital rationing', 'The highest total NPV that budgets and conditions allow.', 'A set that leaves ₹ 10 lakh unused can be the best one.', 'Spending the budget to the last rupee as an aim.'),
  card('c1', 'When does a ranking by index give the best plan?', 'One short budget, projects that can be split, none tied to another, all of them now or never.', 'P at 0.5, Q at 0.4: P in full, then a part of Q.', 'Using it for whole projects.'),
  card('c1', 'Soft and hard rationing', 'Soft: a limit of the firm’s own. Hard: the market gives no more money.', 'A family that does not want debt: soft.', 'Calling a strict limit of the board “hard”.'),
  card('c1', 'Which outlay belongs in the index?', 'The outlay in the period in which money is short.', '30 now, 60 later, only this year short: divide by 30.', 'Dividing by the outlay of all years.'),
  card('c2', 'Mutually exclusive projects', 'Taking one rules out the other. Compare the best set with each of them.', 'Two uses of one site.', 'Picking the one with the higher NPV first.'),
  card('c2', 'Dependent (contingent) project', 'Possible only together with another one, its parent.', 'A cold room inside a new warehouse.', 'Ranking it as if it stood alone.'),
  card('c2', 'A pair that costs less together', 'Write it down as a third proposal: lower outlay, NPV higher by the saving.', 'Saving 10: outlay 90 − 10, NPV 30 + 10 (no tax).', 'Using the saving for the budget only.'),
  card('c3', 'Projects that can wait: what counts?', 'The NPV lost by waiting, for each rupee of outlay now.', 'NPV 20 now, 15 with a later start: loss 5.', 'Ranking by the full NPV when none is lost.'),
  card('c3', 'Loss when all flows move by a year', 'NPV × (1 − factor of one year).', '₹ 70 lakh at 10%: 70 × 0.091 = ₹ 6.37 lakh.', 'Discounting the outlay instead of the NPV.'),
  card('c4', 'Linear programme for several budgets', 'Variables: shares from 0 to 1. Aim: total NPV. One line for each budget.', '60xA + 40xB ≤ 70.', 'Putting outlays into the aim.'),
  card('c4', 'Cash that a project brings in during a short year', 'It stands with a minus sign among the uses of that year’s budget.', '40xA + 15xB − 40xC ≤ 60.', 'Leaving it out, as it is “already in the NPV”.'),
  card('c4', 'Money that can be kept for next year', 'A variable s: outlays now + s = budget now; s is added to the next budget.', '… ≤ 60 + s.', 'Adding all budgets up into one.'),
  card('c5', 'What does x stand for in a 0-1 programme?', '1 if the project is taken, 0 if not.', 'xC = 1: C is in the plan.', 'Reading 0.7 as “almost yes”.'),
  card('c5', 'Line for “at most one of A and B”', 'xA + xB ≤ 1.', 'Two uses of one site.', 'Writing “= 1”, which forces one of them.'),
  card('c5', 'Line for “E only with C”', 'xE ≤ xC.', 'If xC = 0, then xE = 0.', 'Turning the sign round.'),
  card('c5', 'Lines for “at least one” and “exactly one”', 'xA + xB ≥ 1 and xA + xB = 1.', 'The boiler must be cured by A, by B or by both: ≥ 1.', 'Using ≤ 1 for a duty.'),
  card('c6', 'Solving a small 0-1 programme by hand', 'List the sets that keep all conditions, test each budget, compare the total NPV.', 'B + C + E: 90 and 50, NPV 45.', 'Testing the first budget only.'),
  card('c6', 'How many sets do n projects allow?', '2ⁿ, counting the empty one.', '5 projects: 32. 14 projects: 16,384.', 'n × n.'),
  card('c7', 'Dual price of a budget', 'NPV that one more rupee of the budget adds. Nil if the budget is not used up.', '₹ 0.275 of NPV for each rupee now.', 'Reading it as a rate of interest.'),
  card('c7', 'Highest rate for a one-year loan', '(1 + dual price) × (1 + cost of capital) − 1, if the money paid back is not short.', '1.275 × 1.12 − 1 = 42.8%.', 'Refusing any loan above the cost of capital.'),
  card('c7', 'NPV that a new project needs', 'Its outlays × the dual prices of their budgets, added up.', '20 × 0.275 + 10 × 0.25 = 8.', 'Being content with an NPV above nil.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Money is short this year and ample from next year on. Project T costs ₹ 20 lakh now and ₹ 40 lakh next year, with an NPV of ₹ 9 lakh. Project U costs ₹ 40 lakh now, with an NPV of ₹ 14 lakh. Both can be split. Which one comes first in the ranking?',
    hints: ['Which rupees are scarce?'],
    working: 'T: 9 ÷ 20 = 0.45. U: 14 ÷ 40 = 0.35.',
    explanation: 'T comes first. Each rupee of this year’s money adds ₹ 0.45 there. Next year’s outlay takes nothing away from other projects.',
    choices: [
      ['U, as 14 ÷ 40 is more than 9 ÷ 60', 'Divided by the outlay of both years.', 'Next year’s money is not scarce.', 'key'],
      ['U, as its NPV is higher', 'Ranked by size.', 'While money is short, the gain for each scarce rupee counts.'],
      'T, as 9 ÷ 20 is more than 14 ÷ 40',
      ['Neither, as each of them needs ₹ 40 lakh in one of the years', 'Compared outlays only.', 'What the outlays earn is missing.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A 0-1 programme for four projects holds the line 3xD ≤ xA + xB + xC. What does it say?',
    hints: ['Set xD to 1. What must the others be?', 'Now set xD to 0.'],
    working: 'With xD = 1 the left side is 3, so A, B and C must all be 1. With xD = 0 the line holds for any A, B and C.',
    explanation: 'D is possible only if A, B and C are all carried out.',
    choices: [
      ['D is possible if one or more of A, B and C are carried out', 'Overlooked the 3.', 'That would be xD ≤ xA + xB + xC.', 'key'],
      ['A, B and C must all be carried out, and D as well', 'Read a condition as a duty.', 'With xD = 0 the line asks for nothing.'],
      ['Three of the four projects can be carried out at the most', 'Took the 3 for a number of projects.', 'All four together keep this line.'],
      'D is possible only if A, B and C are all carried out',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Five whole projects are on offer. A and B exclude each other, and E needs C. How many sets, counting the empty one, keep these two conditions, before any budget is looked at?',
    hints: ['A and B: how many ways are left? C and E: how many?'],
    working: 'A and B: none, A or B, 3 ways. C and E: none, C, or both, 3 ways. D: in or out, 2 ways. 3 × 3 × 2 = 18.',
    explanation: '18 of the 32 sets are left. Conditions save work, as fewer sets need a test of the budgets.',
    choices: [
      '18',
      ['24', 'Used the first condition only.', 'E without C is not possible either.', 'key'],
      ['32', 'Counted all sets.', 'Some of them hold both A and B, or E without C.'],
      ['16', 'Struck out half of all sets.', 'Each condition strikes out a quarter, and some sets break both.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'This year’s budget is ₹ 60 lakh, next year’s is ample. Three projects can be split, and each can start now or in a year. A: outlay ₹ 40 lakh, NPV ₹ 16 lakh now or ₹ 15 lakh with a later start. B: ₹ 50 lakh, ₹ 20 lakh or ₹ 15 lakh. C: ₹ 30 lakh, ₹ 12 lakh or ₹ 10.5 lakh. All NPVs are in money of today. What is the lowest loss of NPV through waiting?',
    hints: ['Loss for each rupee of outlay: A 1 ÷ 40, B 5 ÷ 50, C 1.5 ÷ 30.'],
    working: 'Order: B (0.10), C (0.05), A (0.025). B in full costs 50. The other 10 pay for a third of C. A waits: 1. Two thirds of C wait: 1.',
    explanation: '₹ 2 lakh. All three projects have the same NPV for each rupee, so the usual index would give no answer here.',
    choices: [
      ['₹ 5.5 lakh', 'Started with A and gave the rest to C.', 'Then B waits, and B loses the most.', 'key'],
      ['₹ 1 lakh', 'Started B and C in full.', 'They cost ₹ 80 lakh.'],
      '₹ 2 lakh',
      ['₹ 7.5 lakh', 'Let all three projects wait.', '₹ 60 lakh can be spent this year.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Money is short this year only. The dual price of the budget is ₹ 0.30, the cost of capital 10%. A lender offers a small one-year loan at 45%. Should the firm take it to start more of its projects?',
    hints: ['What is a rupee worth in a year if it can be used now?'],
    working: '1.30 × 1.10 = 1.43. A loan at 45% asks for 1.45.',
    explanation: 'No. The limit is 43%. At 45% each rupee borrowed loses ₹ 0.02 in a year.',
    choices: [
      ['Yes, as money is short and each project has an NPV above nil', 'Left out the price of the loan.', 'The loan may cost more than the project adds.'],
      'No, as a loan pays only up to a rate of 43%',
      ['No, as a loan above the cost of capital of 10% always loses value', 'Used the rule for ample money.', 'At 30%, for instance, the loan would pay.', 'key'],
      ['Yes, as 45% is no more than one and a half times the dual price', 'Compared figures of two kinds.', 'The dual price is a gain in NPV and no rate of interest.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: more good projects than money'),
  cardsLevel(T, 2, 'Cards: limits, lines and dual prices'),
  questionLevel(T, 3, 'recognition', 'Tied, free or exclusive?', 10, 0.8, { templateIds: ['V05.how-projects-are-tied', 'V05.match-rationing-terms', 'V05.true-of-the-ranking'] }),
  questionLevel(T, 4, 'practice', 'Small sets, lines and the next rupee', 10, 0.7, { templateIds: ['V05.best-set-of-four', 'V05.condition-as-a-line', 'V05.value-lost-by-waiting-a-year', 'V05.worth-of-the-next-lakh'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Conditions between projects', 8, 0.7, { templateIds: ['V05.best-set-with-conditions', 'V05.pair-that-costs-less-together', 'V05.which-project-waits', 'V05.line-for-the-second-budget'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Programmes and their lines', 10, 0.7, { templateIds: ['V05.three-statements-on-0-1-programmes', 'V05.line-for-the-second-budget', 'V05.best-set-with-conditions', 'V05.what-went-wrong-in-the-choice'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'What a dual price tells', 10, 0.7, { templateIds: ['V05.highest-loan-rate', 'V05.npv-that-a-new-project-needs', 'V05.tf-dual-price', 'V05.what-went-wrong-in-the-choice'] }),
  questionLevel(T, 8, 'complex', 'Two budgets, waiting and advice', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 230 }),
];

const glossary = [
  { term: 'Capital rationing', definition: 'Choosing among sound projects when there is not enough money for all of them.' },
  { term: 'Divisible project', definition: 'A project that can be taken up in part, with the same part of its outlay and of its NPV.' },
  { term: 'Indivisible project', definition: 'A project that is carried out as a whole or not at all.' },
  { term: 'Feasible set', definition: 'A group of projects that keeps every budget and every condition.' },
  { term: 'Contingent project', definition: 'A project that is possible only if another one is carried out. Also called dependent project.' },
  { term: 'Postponable project', definition: 'A project that can start later and keep most of its NPV.' },
  { term: 'Linear programme', definition: 'An aim and limits written as sums of variables, each multiplied by a fixed figure. Variables may take any value within the limits.' },
  { term: '0-1 programme', definition: 'An integer programme in which every variable is 0 or 1. It fits projects that are taken or left.' },
  { term: 'Integer programming', definition: 'Programming in which some or all variables must be whole numbers.' },
  { term: 'Dual price of a budget', definition: 'The NPV that one more rupee of the budget would add. Also called shadow price.' },
  { term: 'Profitability index', definition: 'Present value of the inflows for each rupee of outlay. It equals 1 plus the NPV for each rupee.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M1',
    unitTitle: 'Investment decisions, project planning and control',
    title: 'Capital rationing and integer programming',
    summary: 'More sound projects than money: when a ranking holds, projects that exclude or need each other, projects that can wait a year, several budgets as a linear and as a 0-1 programme, a search by feasible sets, and what the dual price of a budget says about loans and new projects.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
