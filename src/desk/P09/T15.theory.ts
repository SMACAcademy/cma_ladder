/** T15.d4: theory. The steps of job evaluation, merit rating told apart, and the choice of a method for a firm's own case. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  size: string;
  /** Few jobs that all judges know, or many that nobody knows in full. */
  few: boolean;
  duties: string;
  asks: string;
  person: string;
  grudge: string;
}
const CASES: Case[] = [
  { firm: 'Annapurna Bakery', size: 'nine different jobs under one roof', few: true, duties: 'the oven hand loads two ovens and watches heat and time', asks: 'a year of practice and care with fire', person: 'the present oven hand is slow in the mornings', grudge: 'the pay of the packers was fixed by chance years ago' },
  { firm: 'Narmada Steel Works', size: 'more than three hundred different jobs in six departments', few: false, duties: 'the crane driver moves ladles of hot metal over the shop floor', asks: 'a licence, a steady hand and care for others', person: 'one crane driver gets on badly with the foreman', grudge: 'the union wants to know why a fitter earns more than a moulder' },
  { firm: 'Sagarika Handicrafts', size: 'seven different jobs, all known to the two owners', few: true, duties: 'the finisher sands, stains and checks each piece', asks: 'a sharp eye and some months of practice', person: 'the finisher has been with the firm for twenty years', grudge: 'a new carver was hired at a higher rate than the finisher' },
  { firm: 'Uttara Hospitals', size: 'about two hundred different jobs in four hospitals', few: false, duties: 'the ward nurse gives medicines and keeps the records of twelve patients', asks: 'three years of training and calm in an emergency', person: 'one nurse is praised by all patients', grudge: 'the same job is paid at different rates in the four hospitals' },
  { firm: 'Palani Transport', size: 'more than one hundred and fifty different jobs in ten depots', few: false, duties: 'the depot clerk plans loads and settles freight bills', asks: 'sound arithmetic and knowledge of the routes', person: 'one depot clerk makes more errors than the others', grudge: 'drivers cannot see why clerks stand in a higher grade' },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const steps = [
    `**Describe the job.** Study the work and write a job description: duties, tools, responsibility and conditions. Here, for example, ${x.duties}.`,
    `**Specify what it asks for.** The job specification is drawn from the description. Here the job asks for ${x.asks}. Then the job is rated against the others from these papers.`,
    `**Keep the person out.** That ${x.person} has no place in the rating of the job. How a person works is the subject of merit rating, which is made for each worker and can change from year to year.`,
  ];
  const methods = [
    '**Ranking and grading.** Both judge the job as a whole. Ranking puts the jobs in order. Grading fits each job into a grade that was described before. They are quick and cheap, but they give few reasons for a result.',
    '**Factor comparison.** The pay of accepted key jobs is spread over factors such as skill and effort. Every other job is compared with them, factor by factor, and the amounts of money are added. It fails if the pay of the key jobs is in doubt.',
    '**Points.** Each factor has a scale of points, with a higher top for factors that matter more. The points of a job are added and then turned into pay. It takes long to set up, but every result can be explained.',
    x.few
      ? `**Advice.** ${x.firm} has ${x.size}, so judges can know every job. Ranking by several judges, with their places averaged, is enough. A system of points would cost more time than it is worth. The complaint that ${x.grudge} can be settled by the new order of the jobs.`
      : `**Advice.** ${x.firm} has ${x.size}, so no judge knows them all, and ranking would be guesswork. Weighted points suit it best. The complaint that ${x.grudge} can be answered with the points for each factor. The cost of setting up the system is spread over many jobs.`,
  ];
  return {
    prompt: { text: `${x.firm} has ${x.size}. There are complaints about pay: ${x.grudge}. The firm wants to use job evaluation. In the first meeting, somebody points out that ${x.person}.\n\n(a) Explain the steps that lead to the rating of a job, and say what the remark in the meeting has to do with it. (3 marks)\n(b) Describe the main methods of job evaluation, and advise the firm which one to use. (4 marks)` },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) From the job to its rating**', ...steps.map((t, i) => `${i + 1}. ${t}`)].join('\n') },
      { text: ['**(b) Methods and advice**', ...methods.map((t, i) => `${i + 1}. ${t}`)].join('\n') },
    ],
    guide: [
      step(1, 'Part (a): job description, with its content'),
      step(1, 'Part (a): job specification drawn from it, as the ground for the rating'),
      step(1, 'Part (a): the remark placed under merit rating, since it is about a person'),
      step(1, 'Part (b): ranking and grading, which judge the whole job'),
      step(1, 'Part (b): factor comparison with key jobs and amounts of money'),
      step(1, 'Part (b): points, with weights for the factors'),
      step(1, `Part (b): a method advised that suits a firm with ${x.few ? 'few' : 'many'} jobs, with a reason`),
    ],
    watch: [
      'Do not mix up description and specification. One tells what is done, the other what is asked for.',
      'The advice must use the size of the firm and the complaint, not general praise of a method.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const advice = points[6] ?? '';
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.size, x.grudge, x.person].every((f) => s.prompt.text.includes(f)) && (x.few ? /is enough/ : /suit it best/).test(advice);
}

export const theoryUnit = unitsFor('T15')(4, 'Theory: rating the jobs of a firm', 'The steps of job evaluation, merit rating told apart, four methods, and advice for the firm', { build, verify });
