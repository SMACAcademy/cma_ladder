/** C27.d4: theory. One of four questions in four points, then the key factor or the working of budgetary control in three. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Scene {
  firm: string;
  makes: string;
  /** What moves with output. */
  variable: string;
  /** What does not. */
  fixed: string;
  /** What holds the firm back this year. */
  scarce: string;
}

const SCENES: Scene[] = [
  { firm: 'Kesari Foods', makes: 'fruit jam', variable: 'fruit, sugar and jars', fixed: 'the rent of the plant', scarce: 'cold storage space' },
  { firm: 'Tapti Industries', makes: 'water pumps', variable: 'castings, copper and piece wages', fixed: 'the salaries of the supervisors', scarce: 'hours on the lathes' },
  { firm: 'Malwa Garments', makes: 'school uniforms', variable: 'cloth, thread and piece wages', fixed: 'the rent of the cutting hall', scarce: 'trained tailors' },
  { firm: 'Narmada Coolers', makes: 'air coolers', variable: 'fans, pumps and plastic parts', fixed: 'the insurance of the works', scarce: 'imported motors' },
  { firm: 'Sahyadri Stationers', makes: 'exercise books', variable: 'paper, ink and binding', fixed: 'the depreciation of the press', scarce: 'hours on the printing press' },
  { firm: 'Vaigai Umbrellas', makes: 'umbrellas', variable: 'cloth, ribs and handles', fixed: 'the salary of the works manager', scarce: 'waterproof cloth' },
  { firm: 'Ganga Woollens', makes: 'shawls', variable: 'wool, dye and piece wages', fixed: 'the rent of the weaving shed', scarce: 'skilled weavers' },
  { firm: 'Indravati Bikes', makes: 'bicycles', variable: 'tubes, tyres and paint', fixed: 'the rent of the assembly hall', scarce: 'hours in the paint shop' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const PARTS: Record<'flexible' | 'standards' | 'zero' | 'forecast', (x: Scene) => Part> = {
  flexible: (x) => ({
    ask: '(a) State four ways in which a flexible budget differs from a fixed budget. (4 marks)',
    title: '(a) Flexible and fixed budgets',
    points: [
      '**Levels covered.** A fixed budget is drawn up for one level of activity. A flexible budget gives figures for any level within a range.',
      `**Behaviour of costs.** A flexible budget must divide costs into fixed, such as ${x.fixed}, and variable, such as ${x.variable}, and split the mixed ones. A fixed budget can be made without this.`,
      `**Change in output.** If the output of ${x.makes} differs from the plan, a fixed budget stays as it is. A flexible budget is worked out again for the output reached.`,
      '**Use in control.** A fixed budget compares the costs of two different volumes. A flexible budget compares actual cost with what that same output should have cost, so the gap shows how well costs were controlled.',
    ],
    guide: ['One level of activity against a range of levels', 'Costs divided by behaviour, which only the flexible budget needs', 'Stays unchanged against being worked out for the output reached', 'Fair measure of cost control only under the flexible budget'],
  }),
  standards: (x) => ({
    ask: '(a) State four ways in which budgetary control differs from standard costing. (4 marks)',
    title: '(a) Budgetary control and standard costing',
    points: [
      `**Reach.** Budgets are set for every function of ${x.firm}, such as sales, cash and research. Standards are set mainly for production costs, such as ${x.variable}.`,
      `**Unit or total.** A standard says what one unit of output should cost. A budget states totals for a department and a period.`,
      '**Aim.** Standard costing serves the control of cost. Budgetary control plans and guides the whole business, up to its profit and financial position.',
      '**Study of differences.** Standard costing splits a variance into causes such as price and usage. A budget report usually shows the difference in total.',
    ],
    guide: ['All functions of the firm against mainly production', 'Totals for a period against the cost of one unit', 'Planning of profit and position against control of cost', 'Differences in total against variances split by cause'],
  }),
  zero: (x) => ({
    ask: '(a) State two ways in which zero-based budgeting differs from incremental budgeting, one gain from it and one difficulty. (4 marks)',
    title: '(a) Zero-based budgeting',
    points: [
      `**Difference: starting point.** An incremental budget begins with last year’s figures. A zero-based budget begins with nothing: even ${x.fixed} has to be justified afresh.`,
      `**Difference: what is looked at.** Incremental budgeting looks at the change from last year. Zero-based budgeting describes every activity of ${x.firm} in a decision package and ranks the packages by cost and benefit.`,
      '**Gain.** Activities that are no longer worth their cost come to light, and money goes where it does most good.',
      '**Difficulty.** Preparing and ranking many packages takes much time and paper, and the ranking depends partly on opinion.',
    ],
    guide: ['Starting point: nothing, against last year’s figures', 'Whole activities described and ranked, against a look at changes only', 'A gain: useless activities end, or money goes to the best use', 'A difficulty: time and cost, judgement in ranking, or fear among staff'],
  }),
  forecast: (x) => ({
    ask: '(a) State four ways in which a budget differs from a forecast. (4 marks)',
    title: '(a) Budgets and forecasts',
    points: [
      `**Nature.** A forecast is an estimate of what is likely to happen. A budget is a target that ${x.firm} means to reach.`,
      `**Order.** The forecast comes first, for example of the demand for ${x.makes}. The budget is then built on it.`,
      `**Reach.** A forecast may cover events that nobody in the firm can control, such as the weather. A budget covers what its managers can do something about, such as spending on ${x.variable}.`,
      '**Use.** Actual results are compared with the budget, and managers answer for the gap. A forecast sets nobody a target, so it is no measure of a manager’s work.',
    ],
    guide: ['An estimate of what is likely, against a target to be reached', 'The forecast first, and the budget built on it', 'Events outside the firm’s control, against action by its managers', 'Only the budget serves to compare results and fix responsibility'],
  }),
};

const ENDS: Record<'factor' | 'steps', (x: Scene) => Part> = {
  factor: (x) => ({
    ask: '(b) What is meant by the key factor (principal budget factor)? What is it here, and how does it affect the order in which the budgets are prepared? (3 marks)',
    title: '(b) The key factor',
    points: [
      '**Meaning.** The key factor is what limits the activity of a firm most in the budget period. It may be demand, machine time, labour, material or cash.',
      `**Here.** Customers would buy more ${x.makes} than can be made, so demand is not the limit. The shortage of ${x.scarce} is.`,
      `**Order.** The use of ${x.scarce} is planned first. The production and sales budgets are then fitted to it, and after them the other budgets, up to the master budget. If demand were the limit, the sales budget would come first.`,
    ],
    guide: ['Explains the key factor as the limit on activity in the period', `Names ${x.scarce} as the key factor here`, 'Its budget comes first, and the others are fitted to it'],
  }),
  steps: (x) => ({
    ask: '(b) Explain the three steps of budgetary control that follow once the budgets of the departments have been approved. (3 marks)',
    title: '(b) After the budgets are approved',
    points: [
      `**Compare.** Actual results are set beside the budget all through the period, for example the monthly cost of ${x.variable}.`,
      '**Find and act.** The reason for each large difference is found, the manager of the budget centre answers for it, and what went wrong is put right.',
      `**Revise.** If conditions have really changed, for example if more ${x.scarce} can be had after all, the budget itself is changed, so that it stays a useful guide.`,
    ],
    guide: ['Continuous comparison of results with the budget', 'Finding reasons, fixing responsibility and putting things right', 'Revising the budget when conditions have changed'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const a = PARTS[rng.pick(['flexible', 'standards', 'zero', 'forecast'] as const)](x);
  const b = ENDS[rng.pick(['factor', 'steps'] as const)](x);
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  return {
    prompt: {
      text: `${x.firm} makes ${x.makes}. Its main variable costs are ${x.variable}, and its fixed costs include ${x.fixed}. It could sell more than it makes, but it is short of ${x.scarce}. The directors want to bring in a full system of budgets next year.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point one or two sentences. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${g.charAt(0).toLowerCase()}${g.slice(1)}`)), ...b.guide.map((g) => step(1, `Part (b): ${g.charAt(0).toLowerCase()}${g.slice(1)}`))],
    watch: [
      'Give separate points, one for each mark. The same point in other words earns nothing more.',
      'In a comparison, speak of **both** sides in every point.',
      'Tie at least some of the points to this business.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return (
    x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) &&
    [x.fixed, x.variable, x.makes, x.scarce].every((w) => s.prompt.text.includes(w)) && text.includes(x.scarce)
  );
}

export const theoryUnit = unitsFor('C27')(4, 'Theory: budgets and budgetary control', 'Seven separate points in two parts', { build, verify });
