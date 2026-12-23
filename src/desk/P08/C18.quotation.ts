/** C18.d1: a quotation for a job, from last year's overhead rates by department. */
import type { Rng } from '@/generators/rng';
import { pickJobNo, pickPart, pickWorkshop } from '@/generators/C/C18.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { unitOf } from './C18.shared';
import { agrees, clean, figure, inr, num, step } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, job, part] = [pickWorkshop(rng), pickJobNo(rng), pickPart(rng)];
  const [hoursM, hoursA, machine] = [500 * rng.int(8, 20), 500 * rng.int(8, 20), 500 * rng.int(10, 30)];
  const [oldM, oldA] = [rng.step(100, 160, 10), rng.step(80, 130, 10)];
  const [rateM, rateA] = [rng.step(120, 260, 10), rng.step(40, 90, 5)];
  const pct = rng.pick([10, 15, 20, 25]);
  const lastWages = [hoursM * oldM, hoursA * oldA] as const;
  const lastOh = [machine * rateM, hoursA * rateA] as const;
  const direct = lastWages[0] + lastWages[1] + lastOh[0] + lastOh[1];
  // Material makes last year's works cost a round lakh, so that the office rate comes out exactly.
  const lastWorks = 100_000 * Math.ceil((direct * rng.pick([1.6, 1.8, 2])) / 100_000);
  const lastMaterial = lastWorks - direct;
  const lastOffice = (lastWorks * pct) / 100;

  const rise = rng.pick([5, 10, 20]);
  const [jm, ja, jMachine] = [rng.step(40, 120, 10), rng.step(30, 100, 10), rng.step(50, 150, 10)];
  const [wageM, wageA] = [(oldM * (100 + rise)) / 100, (oldA * (100 + rise)) / 100];
  const wages = jm * wageM + ja * wageA;
  const oh = jMachine * rateM + ja * rateA;
  const p = rng.pick([10, 20, 25]);
  const units = rng.pick([50, 100, 200]);
  const works = 100 * Math.ceil((wages + oh) * rng.pick([2, 2.4, 2.8]) / 100);
  const material = works - wages - oh;
  const total = (works * (100 + pct)) / 100;
  const price = (total * 100) / (100 - p);
  if (!clean(wages, wageM, wageA, material, total, price, lastOffice) || jm === ja || rateM === rateA || machine === hoursM || jMachine === jm) return null;

  const checkpoints: Checkpoint[] = [
    { id: 'rateM', label: 'Machining overhead rate, a machine hour', unit: 'rupees', value: rateM, tolerance: 0.05, look: 'Last year’s machining overheads ÷ machine hours, not labour hours.' },
    { id: 'rateA', label: 'Assembly overhead rate, a labour hour', unit: 'rupees', value: rateA, tolerance: 0.05, look: 'Last year’s assembly overheads ÷ assembly labour hours.' },
    { id: 'wages', label: 'Direct wages of the job', unit: 'rupees', value: wages, tolerance: 1, look: 'Last year’s wage rate in each department is wages ÷ labour hours. Raise it by the increase, then multiply by the hours of the job.' },
    { id: 'works', label: 'Works cost of the job', unit: 'rupees', value: works, tolerance: 1, look: 'Material, wages, machine hours × machining rate and assembly hours × assembly rate.', fromOwn: (own) => material + (own.wages ?? 0) + jMachine * (own.rateM ?? 0) + ja * (own.rateA ?? 0) },
    { id: 'total', label: 'Total cost of the job', unit: 'rupees', value: total, tolerance: 1, look: 'Office and selling overheads last year ÷ works cost last year gives the percentage to add.', fromOwn: (own) => ((own.works ?? 0) * (100 + pct)) / 100 },
    { id: 'price', label: 'Price to quote for the job', unit: 'rupees', value: price, tolerance: 1, look: `The profit is ${p}% of the price, so total cost is ${100 - p}% of it.`, fromOwn: (own) => ((own.total ?? 0) * 100) / (100 - p) },
  ];
  return {
    prompt: {
      text: `${firm} has two departments. A customer asks for a quotation for ${units} ${part}, to be made as Job ${job}. The job needs direct material of ${inr(material)}, ${jm} labour hours and ${jMachine} machine hours in machining, and ${ja} labour hours in assembly. Wage rates are now ${rise}% higher than last year. Overheads are to be charged at last year’s rates: machining by the machine hour, assembly by the labour hour, and office and selling overheads as a percentage of works cost. The firm wants a profit of ${p}% of the price. Last year’s figures are below.\n\n(a) Work out the overhead rates.\n(b) Prepare an estimated cost sheet for Job ${job} that ends in the price to be quoted.\n(c) What would each unit cost the customer?`,
      tables: [
        {
          head: ['Last year', 'Machining', 'Assembly', 'Whole firm'],
          rows: [
            ['Direct material', '—', '—', inr(lastMaterial)],
            ['Direct wages', inr(lastWages[0]), inr(lastWages[1]), inr(lastWages[0] + lastWages[1])],
            ['Works overheads', inr(lastOh[0]), inr(lastOh[1]), inr(lastOh[0] + lastOh[1])],
            ['Labour hours', num(hoursM), num(hoursA), num(hoursM + hoursA)],
            ['Machine hours', num(machine), '—', num(machine)],
            ['Office and selling overheads', '—', '—', inr(lastOffice)],
          ],
        },
      ],
    },
    conventions: ['Last year’s overhead rates are taken to hold for this job.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Rates**',
        tables: [
          {
            head: ['Rate', 'Working', 'Result'],
            rows: [
              ['Machining, a machine hour', `${inr(lastOh[0])} ÷ ${num(machine)}`, inr(rateM)],
              ['Assembly, a labour hour', `${inr(lastOh[1])} ÷ ${num(hoursA)}`, inr(rateA)],
              ['Works cost last year', `${num(lastMaterial)} + ${num(lastWages[0] + lastWages[1])} + ${num(lastOh[0] + lastOh[1])}`, inr(lastWorks)],
              ['Office and selling, on works cost', `${inr(lastOffice)} ÷ ${inr(lastWorks)}`, `${pct}%`],
              ['Wage rate, machining', `${inr(lastWages[0])} ÷ ${num(hoursM)} = ${inr(oldM)}, raised by ${rise}%`, inr(wageM)],
              ['Wage rate, assembly', `${inr(lastWages[1])} ÷ ${num(hoursA)} = ${inr(oldA)}, raised by ${rise}%`, inr(wageA)],
            ],
          },
        ],
      },
      {
        text: `**(b) Estimated cost sheet, Job ${job}: ${units} ${part}**`,
        tables: [
          {
            head: ['Particulars', 'Working', '₹'],
            rows: [
              ['Direct material', '', num(material)],
              ['Direct wages', `${jm} × ${num(wageM)} + ${ja} × ${num(wageA)}`, num(wages)],
              ['**Prime cost**', '', `**${num(material + wages)}**`],
              ['Machining overheads', `${jMachine} × ${num(rateM)}`, num(jMachine * rateM)],
              ['Assembly overheads', `${ja} × ${num(rateA)}`, num(ja * rateA)],
              ['**Works cost**', '', `**${num(works)}**`],
              ['Office and selling overheads', `${pct}% of works cost`, num(total - works)],
              ['**Total cost**', '', `**${num(total)}**`],
              ['Profit', `${p}% of the price`, num(price - total)],
              ['**Price to quote**', `${num(total)} ÷ ${100 - p}%`, `**${num(price)}**`],
            ],
          },
        ],
      },
      { text: `**(c)** Price of one unit: ${inr(price)} ÷ ${units} = ₹ ${(price / units).toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(price / units) ? 0 : 2, maximumFractionDigits: 2 })}.` },
    ],
    guide: [
      step(1, `Machining rate of ${inr(rateM)} a machine hour`),
      step(0.5, `Assembly rate of ${inr(rateA)} a labour hour`),
      step(1, `Works cost of last year found, and office and selling overheads at ${pct}% of it`),
      step(1, `Wage rates raised by ${rise}%, and direct wages of ${inr(wages)}`),
      step(1, 'Overheads of the job by department, machining on machine hours'),
      step(0.5, `Works cost of ${inr(works)} with prime cost shown on the way`),
      step(0.5, `Total cost of ${inr(total)}`),
      step(1, `Profit measured on the price, and a price of ${inr(price)}`),
      step(0.5, 'Price of one unit'),
    ],
    watch: [
      'Machining overheads follow machine hours. The machining labour hours are there only for the wage rate.',
      'The office percentage is on last year’s works cost, which includes material. Add that up before you divide.',
      `A profit of ${p}% of the price is not ${p}% of cost. Divide the total cost by ${100 - p}%.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const get = (re: RegExp) => Number((re.exec(t)?.[1] ?? '').replace(/,/g, ''));
  const [material, jm, jMachine, ja] = [get(/material of ₹ ([\d,]+)/), get(/, (\d+) labour hours and/), get(/and (\d+) machine hours/), get(/and (\d+) labour hours in assembly/)];
  const up = 1 + get(/now (\d+)% higher/) / 100;
  const rateM = figure(s, 'Works overheads', 1) / figure(s, 'Machine hours', 1);
  const rateA = figure(s, 'Works overheads', 2) / figure(s, 'Labour hours', 2);
  const wages = up * ((jm * figure(s, 'Direct wages', 1)) / figure(s, 'Labour hours', 1) + (ja * figure(s, 'Direct wages', 2)) / figure(s, 'Labour hours', 2));
  const works = material + wages + jMachine * rateM + ja * rateA;
  const office = figure(s, 'Office and selling overheads', 3) / (figure(s, 'Direct material', 3) + figure(s, 'Direct wages', 3) + figure(s, 'Works overheads', 3));
  const total = works + works * office;
  return agrees(s, { rateM, rateA, wages, works, total, price: total / (1 - get(/profit of (\d+)%/) / 100) });
}

export const quotationUnit = unitOf(1, 'Quotation for a job from last year’s rates', 'Overhead rates by department, an estimated cost sheet and the price', { build, verify });
