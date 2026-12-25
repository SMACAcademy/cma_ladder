/** T18.d5: theory. The four steps of a simulation for a given case, then one of three shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { NO_FIGURES, guidePart, listPart, sevenPoints, type Part } from './T16.kit';

interface Scene {
  firm: string;
  wants: string;
  /** What is compared and measured. */
  problem: string;
  /** What varies by chance, and a rule. */
  model: string;
  run: string;
  test: string;
}
const SCENES: Scene[] = [
  { firm: 'Navjeevan Hospital', wants: 'wants to know whether a third ambulance is needed', problem: 'two and three ambulances are compared by the minutes until help arrives', model: 'the hours of the calls and the length of each trip vary by chance, and the nearest free ambulance goes', run: 'some thousand calls are played through with two and with three ambulances', test: 'the times found with two ambulances are set against the records of last year' },
  { firm: 'Setu Ferry Service', wants: 'wants to know whether to buy a larger boat', problem: 'the old boat and a larger one are compared by the vehicles left behind and by the profit', model: 'the number of vehicles for each crossing varies by chance, and those left behind wait for the next boat', run: 'a year of crossings is played through with each boat', test: 'the vehicles left behind by the old boat are compared with those counted at the pier' },
  { firm: 'Sahyadri Dairy', wants: 'wants to know how many tankers to send to the villages', problem: 'four, five and six tankers are compared by the milk that turns sour and by the cost', model: 'the milk of each village and the state of the roads vary by chance, and each tanker has a fixed route', run: 'two hundred mornings are played through for each number of tankers', test: 'the sour milk found for the present five tankers is compared with the books' },
  { firm: 'Kalinga Port', wants: 'wants to know whether a second crane pays', problem: 'one and two cranes are compared by the days that ships lie in port', model: 'the arrivals of the ships and the tons in each vary by chance, and ships are unloaded as they come', run: 'three hundred ships are played through with one and with two cranes', test: 'the days in port found for one crane are compared with the log of the port' },
  { firm: 'Vasudha Seeds', wants: 'wants to know how much seed to have ready before the rains', problem: 'three quantities are compared by the profit and by the farmers who are sent away', model: 'the day on which the rains begin and the demand vary by chance, and old seed is worth little next year', run: 'some hundred seasons are played through for each quantity', test: 'the demand found is compared with the sales of the last ten seasons' },
];

const steps = (x: Scene): Part => ({
  ask: '(a) Explain the four steps of a simulation, and show for each what the firm would do. (4 marks)',
  title: '(a) Four steps of a simulation',
  points: [
    `**State the problem.** Say what is to be found out, which plans are compared, and by what they are judged. Here ${x.problem}.`,
    `**Build the model.** Fix the rules, find the chances from past records, and share out the random numbers. Here ${x.model}.`,
    `**Run the model.** Draw random numbers and work through case after case, with the same numbers for all plans. Here ${x.run}.`,
    `**Read and test the results.** Sum up the run, compare the plans, and check whether the model fits what is known. Here ${x.test}.`,
  ],
  guide: ['State the problem: question, plans and measure, in this case', 'Build the model: rules, chances and random numbers, in this case', 'Run the model: many cases, with the same numbers for all plans, in this case', 'Read and test the results: comparison with real records, in this case'],
});

const ENDS: Record<'limits' | 'merits' | 'numbers', (x: Scene) => Part> = {
  limits: (x) => ({
    ask: '(b) The manager expects the simulation to give “the best answer, for certain”. Name three limits of the method. (3 marks)',
    title: '(b) Limits of simulation',
    points: [
      '**It describes and does not optimise.** Only the plans that were put in are compared. A better plan that nobody thought of will not turn up.',
      '**Its results are estimates.** Another run with other random numbers gives other averages. Only long runs, or many of them, make the result firm.',
      `**It is no better than its model.** If the chances are out of date or a rule is wrong, the results are wrong too, however long the run. For ${x.firm} this means that the records must fit the time ahead.`,
    ],
    guide: ['Compares given plans and does not find the best one', 'Results are estimates that vary from run to run', 'Wrong chances or rules give wrong results'],
  }),
  merits: (x) => ({
    ask: '(b) Why is a simulation used here, and not a trial in real life or a formula? Give three reasons. (3 marks)',
    title: '(b) Reasons for a simulation',
    points: [
      `**It costs little and does no harm.** A real trial would mean paying for the new plan first, and a failure would hurt people or profit. On paper, ${x.firm} can try it freely.`,
      '**It saves time.** Months or years are played through in a short while, and rare events come up as well.',
      '**It can follow involved processes.** Formulas need simple conditions. Here several things vary by chance and act on each other, and a model can follow them step by step.',
    ],
    guide: ['Little cost and no harm, compared with a real trial', 'Long periods in a short time', 'Works where no simple formula fits'],
  }),
  numbers: () => ({
    ask: '(b) How do two-digit random numbers turn chances into cases? Explain in three points, with an example of three outcomes. (3 marks)',
    title: '(b) From chances to cases',
    points: [
      '**Equal weight.** There are 100 numbers from 00 to 99, and each is as likely as any other. So each stands for a chance of 1%.',
      '**Sharing out.** An outcome gets as many numbers as its chance in per cent. With chances of 20%, 50% and 30%, the ranges are 00 to 19, 20 to 69 and 70 to 99. There is no gap and no overlap.',
      '**Drawing.** Numbers are taken from a list or a computer, and each is looked up. 07 stands for the first outcome and 70 for the third. Over many draws, each outcome comes up about as often as its chance says.',
    ],
    guide: ['100 equally likely numbers, each for 1%', 'Ranges by the sums of the chances, with an example', 'Each number drawn is looked up, and the shares come out right in the long run'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const [a, b] = [steps(x), ENDS[rng.pick(['limits', 'merits', 'numbers'] as const)](x)];
  return {
    prompt: { text: `${x.firm} ${x.wants}. A consultant proposes a simulation. The firm has good records of the past.\n\n${a.ask}\n${b.ask}` },
    conventions: [NO_FIGURES.replace('No figures are needed.', 'No calculation for the firm is needed.')],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Apply every step to the firm. A list of four names is only the beginning.',
      'Say by what the plans are judged. Without this, the results cannot be compared.',
      'Do not promise a best answer. A simulation shows what given plans lead to.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} `));
  return x !== undefined && sevenPoints(s) && [x.problem, x.model, x.run, x.test].every((t) => s.answer[0]?.text.includes(t));
};

export const theoryUnit = unitsFor('T18')(5, 'Theory: steps and limits of a simulation', 'Four steps applied to a firm, then three points on a second question', { build, verify });
