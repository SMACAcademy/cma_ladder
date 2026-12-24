/** C34.d3: quotations for two jobs with overhead on labour hours and on machine hours. */
import type { Rng } from '@/generators/rng';
import { rupeeCheck, statement } from '../P08/C22.kit';
import type { DeskSheet } from '../types';
import { pickMaker, read } from './C32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C34');

function buildQuotes(rng: Rng): DeskSheet | null {
  const [a, b] = [rng.int(8, 20), rng.int(6, 16)];
  const t = rng.int(Math.ceil(40 / a), Math.floor(140 / a));
  const [labour, machine, onMachine, onLabour] = [1000 * a, 1000 * b, a * t, b * t];
  const overhead = labour * onLabour;
  const wage = 10 * rng.int(6, 12);
  const margin = rng.pick([10, 20, 25]);
  // Job A leans on machines, job B on workers.
  const jobs = [{ h: rng.int(4, 10), k: rng.int(16, 30) }, { h: rng.int(18, 32), k: rng.int(3, 9) }];
  const made = jobs.map(({ h, k }) => {
    const material = 100 * rng.int(10, 40);
    const costs = [material + h * wage + h * onLabour, material + h * wage + k * onMachine] as const;
    return { h, k, material, costs, prices: costs.map((c) => (c * (100 + margin)) / 100) as [number, number] };
  });
  const [p, q] = made as [(typeof made)[0], (typeof made)[0]];
  if (a === b || !clean(...p.prices, ...q.prices) || p.prices[1] - p.prices[0] < 300 || q.prices[0] - q.prices[1] < 300) return null;
  const firm = pickMaker(rng);
  const job = (caption: string, j: (typeof made)[0]) =>
    statement(caption, ['On labour hours', 'On machine hours'], [
      ['Materials', j.material, j.material],
      [`Wages, ${j.h} hours at ${inr(wage)}`, j.h * wage, j.h * wage],
      ['Overhead', j.h * onLabour, j.k * onMachine],
      ['**Total cost**', ...j.costs],
      [`Profit at ${margin}% of cost`, j.prices[0] - j.costs[0], j.prices[1] - j.costs[1]],
      ['**Quotation**', ...j.prices],
    ]);

  return {
    prompt: {
      text: `${firm} quotes for jobs at total cost plus ${margin}%. Its budget for the year shows overhead of ${inr(overhead)}, ${num(labour)} labour hours and ${num(machine)} machine hours. Most of the overhead is power, upkeep and depreciation of machines. So far it has absorbed overhead on labour hours. Wages are ${inr(wage)} an hour. Two buyers have asked for quotations.\n\n(a) Work out the overhead rate on labour hours and on machine hours.\n(b) Prepare the quotation for each job on both bases.\n(c) The firm wins most jobs like A and loses most jobs like B, and its profit is falling. Explain why, and advise on the basis.\n(d) Name two weak points of cost-plus prices that a better basis would not cure.`,
      tables: [{
        head: ['Particulars', 'Job A', 'Job B'],
        rows: [
          ['Materials', inr(p.material), inr(q.material)],
          ['Labour hours', String(p.h), String(q.h)],
          ['Machine hours', String(p.k), String(q.k)],
        ],
      }],
    },
    conventions: ['One rate is used for the whole works.'],
    checkpoints: [
      rupeeCheck('rl', 'Overhead rate for a labour hour', onLabour, 'Overhead of the year ÷ labour hours of the year.', undefined, 0.05),
      rupeeCheck('rm', 'Overhead rate for a machine hour', onMachine, 'Overhead of the year ÷ machine hours of the year.', undefined, 0.05),
      rupeeCheck('al', 'Job A: quotation on labour hours', p.prices[0], 'Materials, wages and overhead, then the profit on the total.', (o) => ((p.material + p.h * wage + p.h * (o.rl ?? 0)) * (100 + margin)) / 100),
      rupeeCheck('am', 'Job A: quotation on machine hours', p.prices[1], 'Only the overhead changes. The profit then changes with it.', (o) => ((p.material + p.h * wage + p.k * (o.rm ?? 0)) * (100 + margin)) / 100),
      rupeeCheck('bl', 'Job B: quotation on labour hours', q.prices[0], 'Use the hours of job B.', (o) => ((q.material + q.h * wage + q.h * (o.rl ?? 0)) * (100 + margin)) / 100),
      rupeeCheck('bm', 'Job B: quotation on machine hours', q.prices[1], 'Few machine hours, so little overhead.', (o) => ((q.material + q.h * wage + q.k * (o.rm ?? 0)) * (100 + margin)) / 100),
    ],
    answer: [
      { text: `**(a) Overhead rates**\nOn labour hours: ${inr(overhead)} ÷ ${num(labour)} = ${inr(onLabour)} an hour.\nOn machine hours: ${inr(overhead)} ÷ ${num(machine)} = ${inr(onMachine)} an hour.` },
      { text: '**(b) Quotations**', tables: [job('Job A (₹)', p), job('Job B (₹)', q)] },
      {
        text: [
          '**(c) Why profit is falling**',
          `1. The overhead comes mostly from machines. Job A uses ${p.k} machine hours but is charged by its ${p.h} labour hours, so it is quoted ${inr(p.prices[1] - p.prices[0])} too low. Buyers are glad to accept, and the job does not pay for the machines it uses.`,
          `2. Job B uses machines for only ${q.k} hours but carries overhead on ${q.h} labour hours. It is quoted ${inr(q.prices[0] - q.prices[1])} too high, and rivals win it.`,
          '3. The firm should absorb this overhead on machine hours. Better still, it should keep machine costs apart and charge the rest of the overhead on labour hours.',
        ].join('\n'),
      },
      {
        text: [
          '**(d) Weak points that remain**',
          '1. Cost-plus ignores what buyers will pay and what rivals charge.',
          '2. It takes budgeted hours as given. If fewer hours are worked, overhead is left over, and if the rate is raised to recover it, prices rise when demand is weak.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Rates of ${inr(onLabour)} a labour hour and ${inr(onMachine)} a machine hour`),
      step(1, `Job A: ${inr(p.prices[0])} on labour hours and ${inr(p.prices[1])} on machine hours`),
      step(1, `Job B: ${inr(q.prices[0])} on labour hours and ${inr(q.prices[1])} on machine hours`),
      step(0.5, 'Statement form, with cost and profit shown apart'),
      step(1, 'Job A priced too low, as its machine time is not charged'),
      step(0.5, 'Job B priced too high, so it goes to rivals'),
      step(1, 'Advice: machine hours, because machines cause most of the overhead'),
      step(0.5, 'First weak point: demand and rivals are ignored'),
      step(0.5, 'Second weak point: the rate depends on the hours assumed'),
    ],
    watch: [
      'Multiply the labour rate by labour hours and the machine rate by machine hours. Do not cross them.',
      'The profit percentage is on total cost, with overhead in it.',
      'The total overhead of the firm is the same on both bases. Only its share-out differs.',
    ],
  };
}

function verifyQuotes(s: DeskSheet): boolean {
  const n = (re: RegExp) => read(re.exec(s.prompt.text)?.[1]);
  const [plus, overhead, labour, machine, wage] = [n(/plus (\d+)%/), n(/overhead of ₹ ([\d,]+)/), n(/, ([\d,]+) labour hours/), n(/and ([\d,]+) machine hours/), n(/Wages are ₹ (\d+)/)];
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const quote = (c: number, rate: number, row: number) => (read(rows[0]?.[c]) + read(rows[1]?.[c]) * wage + (rate * read(rows[row]?.[c]))) * (1 + plus / 100);
  const [rl, rm] = [overhead / labour, overhead / machine];
  return agrees(s, { rl, rm, al: quote(1, rl, 1), am: quote(1, rm, 2), bl: quote(2, rl, 1), bm: quote(2, rm, 2) });
}

export const quotesUnit = unitOf(3, 'Two quotations on two overhead bases', 'Overhead rates, quotations for two jobs both ways, why profit falls, and the limits of cost-plus', { build: buildQuotes, verify: verifyQuotes });
