/** T10.d3: theory. The steps of an operations research study for a given problem, then three points on methods, limits or uses. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Problem {
  firm: string;
  text: string;
  aim: string;
  model: string;
  solve: string;
  use: string;
}
const PROBLEMS: Problem[] = [
  { firm: 'Surabhi Dairy', text: 'Its vans take milk to several hundred shops. The tours have grown by habit, and shops at the end of a tour get their milk late.', aim: 'The aim is the lowest cost of all tours. Limits are the litres that a van can hold and the hour by which each shop needs its milk', model: 'Distances, litres and minutes of unloading are measured. A tour becomes a list of shops, and its cost a sum of kilometres and hours', solve: 'A program improves the tours step by step. Then the tours of a past week are worked out with the model and compared with the real times', use: 'When a shop is added or a road is closed, the tours are worked out again. Two vans begin, and their drivers say what does not work' },
  { firm: 'Nilgagan Textiles', text: 'It weaves five kinds of cloth on the same looms. Yarn is scarce, and nobody knows which kinds should come first.', aim: 'The aim is the highest contribution of a month. Limits are loom hours, kilos of yarn, and the metres of each kind that can be sold', model: 'The metres of each kind are the unknowns. Aim and limits are written as sums of these unknowns, as in linear programming', solve: 'The simplex method finds the best mix. The hours and kilos of last month are put in, to see whether the model gives what the looms really can do', use: 'For the prices of yarn, limits are set within which the plan stays good. The planners of the weaving hall are shown how to work it out anew' },
  { firm: 'Karuna Hospital', text: 'In the morning, patients wait at the registration for up to an hour. At noon, the clerks have nothing to do.', aim: 'The aim is a short wait at a cost that the hospital can bear. Limits are the number of rooms and the working hours of the clerks', model: 'Arrivals and the time for each patient are noted for some weeks. Patients then form a waiting line in the model, and counters serve it', solve: 'Several numbers of counters are tried out on a computer with arrivals by chance. The waits of the present day must come out as they were really seen', use: 'If the number of patients changes much, the study is repeated. The clerks help to draw up the new roster and learn a second task for the quiet hours' },
  { firm: 'Himgiri Paper', text: 'Three mills send paper to eight depots. Each mill chooses its depots itself, and some lorries pass each other on the road.', aim: 'The aim is the lowest cost of transport. Limits are the output of each mill and the need of each depot', model: 'A table shows the cost of a tonne from each mill to each depot. The tonnes on each road are the unknowns', solve: 'The transport method improves a first plan step by step. The cost of the present roads is worked out as well and must agree with the bills', use: 'New rates of the hauliers are put into the table each quarter. The managers of the mills agree on the roads before the plan begins' },
  { firm: 'Jaldhara Pumps', text: 'Its store holds spare parts for years, and yet urgent parts are often missing.', aim: 'The aim is the lowest cost of ordering, of keeping stock and of missing parts together. Limits are the space and the money for stock', model: 'Use, price and time of delivery are collected for each group of parts. Order quantity and order level are the unknowns', solve: 'A formula gives the order quantity. Then the orders and the missing parts of last year are played through with the new rules', use: 'If use or delivery time changes much, the figures are worked out again. The storekeeper is trained, and the new rules begin with one group of parts' },
];

const study = (x: Problem): Part => ({
  ask: '(a) Show how a study by operations research would run here: stating the problem, the model, solving and checking it, and bringing the result into use. (4 marks)',
  title: '(a) The steps of the study',
  points: [
    `**State the problem.** ${x.aim}.`,
    `**Build the model.** ${x.model}.`,
    `**Solve and validate.** ${x.solve}.`,
    `**Set controls and implement.** ${x.use}.`,
  ],
  guide: ['Aim and limits of this problem', 'A model, with the figures it needs or its unknowns', 'A way of solving it, and a check against real facts', 'Control when the data change, and use with the people concerned'],
});

const ENDS: Record<'ways' | 'limits' | 'uses', () => Part> = {
  ways: () => ({
    ask: '(b) Explain three ways of solving a model: analytical, iterative and by simulation. Give an example of each. (3 marks)',
    title: '(b) Three ways to a solution',
    points: [
      '**Analytical.** A formula or a graph gives the answer directly. The economic order quantity is an example.',
      '**Iterative.** A first solution is improved step by step until nothing better can be found. The simplex method works like this.',
      '**Simulation.** The process is imitated many times with chance events, and the results are compared. This helps with waiting lines for which no formula fits.',
    ],
    guide: ['Analytical way with an example', 'Iterative way with an example', 'Simulation with an example'],
  }),
  limits: () => ({
    ask: '(b) The head says: “The model decides, so we need no managers.” Answer with three limits of operations research. (3 marks)',
    title: '(b) Three limits',
    points: [
      '**Not everything is a figure.** Trust, habits and good will have no place in the model. Managers must weigh them.',
      '**A model is a simple picture.** It follows mostly one aim and rests on data that may be wrong or change. Its answer is best for the model, and not always for the firm.',
      '**People have to accept it.** Experts and managers often do not understand each other. A plan that nobody trusts is not carried out. Cost and time of the study would be another good point.',
    ],
    guide: ['Points that cannot be put into figures', 'A simplified model, a single aim or uncertain data', 'The gap between experts and managers, or cost and time'],
  }),
  uses: () => ({
    ask: '(b) Name three problems of production planning that operations research can help with, and the technique for each. (3 marks)',
    title: '(b) Three uses in production planning',
    points: [
      '**What to make.** With scarce hours and materials, linear programming finds the best mix of products.',
      '**Who does what, and in what order.** The assignment method gives each job to a person or machine. Sequencing finds the order with the least idle time.',
      '**How many places or how much stock.** Queuing theory weighs waiting against the cost of service. Inventory models do the same for orders and stock. Network plans for projects would be another good answer.',
    ],
    guide: ['One problem with a technique that fits it', 'A second problem with a technique that fits it', 'A third problem with a technique that fits it'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(PROBLEMS);
  const a = study(x);
  const b = ENDS[rng.pick(['ways', 'limits', 'uses'] as const)]();
  return {
    prompt: { text: `Read this about ${x.firm}. ${x.text}\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES, 'Other models and checks that fit the case earn the same marks.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Do not begin with the formula. Begin with the aim and the limits.',
      'Check the model against facts before anybody works by its result.',
      'Operations research prepares a decision. Managers take it.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = PROBLEMS.find((v) => s.prompt.text.startsWith(`Read this about ${v.firm}. ${v.text}`));
  return x !== undefined && sevenPoints(s) && s.answer[0]?.text.includes(x.aim) === true;
};

export const studyUnit = unitsFor('T10')(3, 'Theory: a study by operations research', 'The steps of a study for a given problem, then three points on ways of solving, limits or uses', { build, verify });
