/**
 * E02 templates on economic systems (c8) and on the technique a market economy picks (c5). The technique
 * question is a figure question: the wrong options are the exact results of named slips in costing.
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { pickTemplate, type Sided } from './E01.shared';

import { count, err, mcqMeta, numericMcq, own, readNumber, RUPEES, rupeesIn, SAME_JOB, shows, withRetries, type McqBody } from './E02.shared';

// ---------------------------------------------------------------- c8 easy: capitalist or socialist feature

export const CAPITALIST = 'Capitalist';
export const SOCIALIST = 'Socialist';

export const SYSTEM_FEATURES: Sided[] = [
  { text: 'Factories, land and mines may be privately owned and left to heirs.', side: CAPITALIST, why: 'Private ownership is the base of capitalism.', mistake: 'Took private ownership for a socialist feature.' },
  { text: 'The desire for profit drives economic activity.', side: CAPITALIST, why: 'Profit motive is the driving force of a free enterprise economy.', mistake: 'Took the profit motive for a socialist feature.' },
  { text: 'Buyers’ spending decides which goods get made.', side: CAPITALIST, why: 'This is consumer sovereignty, a feature of capitalism.', mistake: 'Thought buyers rule under central planning.', trap: true },
  { text: 'Firms contend with one another for customers.', side: CAPITALIST, why: 'Rivalry among firms is a central feature of capitalism.', mistake: 'Took rivalry among firms for a socialist feature.' },
  { text: 'Market demand and supply set prices without official direction.', side: CAPITALIST, why: 'The price mechanism works by itself under capitalism.', mistake: 'Took market prices for a socialist feature.' },
  { text: 'Anyone may set up a firm of any type and make goods of any kind.', side: CAPITALIST, why: 'This is freedom of enterprise, a feature of capitalism.', mistake: 'Thought a plan leaves people free to set up any firm.' },
  { text: 'The community, through the State, owns the main means of production.', side: SOCIALIST, why: 'Collective ownership is the basis of socialism.', mistake: 'Took collective ownership for a capitalist feature.' },
  { text: 'A central planning authority decides what and how much to produce.', side: SOCIALIST, why: 'Economic planning replaces the market under socialism.', mistake: 'Took central planning for a capitalist feature.', trap: true },
  { text: 'An authority sets prices to meet social and economic objectives.', side: SOCIALIST, why: 'Administered prices are a feature of socialism.', mistake: 'Took administered prices for market prices.', trap: true },
  { text: 'The State is the sole entrepreneur, so firms have no rivals.', side: SOCIALIST, why: 'Competition is absent under socialism.', mistake: 'Took the absence of competition for a capitalist feature.' },
  { text: 'A job is assured to everyone, but the plan limits which occupation a person may take.', side: SOCIALIST, why: 'Occupations follow the plan’s goals under socialism.', mistake: 'Thought a capitalist economy assigns occupations.' },
  { text: 'Differences in income are narrowed by limiting private accumulation of capital.', side: SOCIALIST, why: 'Relatively equal income is a feature of socialism.', mistake: 'Took narrow income gaps for a capitalist feature.' },
];

export const systemFeatureTemplate = own(
  pickTemplate({
    name: 'capitalist-or-socialist',
    conceptId: 'c8',
    difficulty: 'easy',
    asks: { [CAPITALIST]: 'Which of these is a feature of a capitalist economy?', [SOCIALIST]: 'Which of these is a feature of a socialist economy?' },
    leads: [
      () => 'Economic systems differ in who owns resources and who decides.',
      (c) => `${c.who} is listing the features of two economic systems.`,
      (c) => `A class in ${c.town} is comparing two economic systems.`,
    ],
    items: SYSTEM_FEATURES,
    hints: ['Ask who owns and who decides. Private owners and the market point to capitalism; the State and a plan point to socialism.'],
  }),
);

// ---------------------------------------------------------------- c5 complex: the least-cost technique

export const JOBS = ['a kilometre of village road', 'a batch of 10,000 bricks', 'a lot of 5,000 shirts', 'a tonne of packed tea', 'a run of 8,000 cartons'] as const;

export const techniqueTemplate: Template<McqQuestion> = {
  ...mcqMeta('least-cost-technique', 'c5', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const job = rng.pick(JOBS);
    const wage = rng.pick([400, 500, 600, 700, 800, 900]);
    const rate = rng.pick([600, 800, 1000, 1200, 1500]);
    const labourA = 10 * rng.int(8, 15);
    const machineA = rng.int(2, 6);
    const labourB = 10 * rng.int(3, 5);
    const machineB = machineA + 5 * rng.int(3, 6);
    const costA = labourA * wage + machineA * rate;
    const costB = labourB * wage + machineB * rate;
    if (costA === costB) return null;
    const aWins = costA < costB;
    const chosen = aWins ? 'labour-intensive' : 'capital-intensive';
    const labour = aWins ? labourA : labourB;
    const machine = aWins ? machineA : machineB;
    const low = Math.min(costA, costB);
    const high = Math.max(costA, costB);
    return numericMcq(rng, {
      prompt: rich(`Two techniques can produce ${job} in a market economy. Labour costs ₹ ${count(wage)} a labour-day and machine time costs ₹ ${count(rate)} a machine-hour. An entrepreneur picks the technique with the lowest cost. What will the job cost?`, [
        table(['Technique', 'Labour-days', 'Machine-hours'], [['Labour-intensive', count(labourA), count(machineA)], ['Capital-intensive', count(labourB), count(machineB)]]),
      ]),
      conventions: [SAME_JOB],
      hints: ['Cost each technique in full: labour-days × the daily wage + machine-hours × the hourly rate. Then take the lower.'],
      working: [
        { title: 'Labour-intensive', text: `${count(labourA)} × ₹ ${count(wage)} + ${count(machineA)} × ₹ ${count(rate)} = ₹ ${count(costA)}.` },
        { title: 'Capital-intensive', text: `${count(labourB)} × ₹ ${count(wage)} + ${count(machineB)} × ₹ ${count(rate)} = ₹ ${count(costB)}.` },
        { title: 'Choice', text: `The ${chosen} technique costs less, so it is the one chosen.` },
      ],
      explanation: `Relative factor prices decide how to produce: at these prices the ${chosen} technique is the cheaper, at ₹ ${count(low)}.`,
      answer: low,
      errors: [
        err(high, 'Gave the cost of the dearer technique.', `An entrepreneur seeking the lowest cost rejects the technique costing ₹ ${count(high)}.`, true),
        err(labour * wage, 'Costed only the labour of the chosen technique.', 'Machine time is a cost too, so it must be added.'),
        err(machine * rate, 'Costed only the machine time of the chosen technique.', 'Labour is a cost too, so it must be added.'),
        err(labour * rate + machine * wage, 'Applied the wage to machine-hours and the machine rate to labour-days.', 'Each input is priced at its own rate.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const prices = rupeesIn(q.prompt.text);
    const wage = prices[0] ?? NaN;
    const rate = prices[1] ?? NaN;
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    if (rows.length !== 2 || prices.length !== 2) return false;
    const [a, b] = rows.map((r) => [readNumber(r[1]), readNumber(r[2])]) as [[number, number], [number, number]];
    // A second route: the labour saved by the capital-intensive technique against the extra machine bill.
    const saving = (a[0] - b[0]) * wage - (b[1] - a[1]) * rate;
    const cheapest = saving > 0 ? b : a;
    return saving !== 0 && shows(q, cheapest[0] * wage + cheapest[1] * rate);
  },
};
