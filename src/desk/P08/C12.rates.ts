/** C12.d1 and C12.d2: a comprehensive machine hour rate with set-up time, and blanket against departmental rates. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { RATE_SLACK, agrees, clean, figure, inr, num, pickFirm, printed, slack, step, unitsFor } from './kit';

const unitOf = unitsFor('C12');
const whole = (x: number) => Math.round(x * 1e6) / 1e6;

// ---------------------------------------------------------------- d1: the machine hour rate

const M = {
  running: 'Running hours in the year',
  setup: 'Set-up hours in the year',
  upkeep: 'Hours of planned maintenance in the year',
  cost: 'Cost of the machine, with installation',
  scrap: 'Scrap value after its life',
  life: 'Life in years',
  rent: 'Rent and lighting of the shop for the year',
  area: 'Floor area: machine, and whole shop (sq. m)',
  foreman: 'Salary of the foreman for the year',
  machines: 'Machines under the foreman, who gives each the same time',
  operator: 'Wages and benefits of the operator for the year',
  repairs: 'Repairs of the machine for the year',
  power: 'Units of power for a running hour, and price of a unit',
  interest: 'Interest for the year on the loan for the machine',
} as const;
const MINDED = 2;

function buildRate(rng: Rng): DeskSheet | null {
  const [running, setup] = rng.pick([[1800, 200], [2000, 200], [2000, 400], [1600, 400], [2100, 300], [2200, 200]] as const);
  const hours = running + setup;
  const upkeep = rng.step(60, 160, 20);
  const [rent, foreman, operator] = [rng.int(6, 20), rng.int(8, 24), rng.int(25, 60)];
  const [dep, rep] = [rng.int(18, 60), rng.int(4, 18)];
  const [units, tariff] = [rng.int(4, 12), rng.int(7, 11)];
  const [parts, machines, life] = [rng.pick([4, 5, 8, 10]), rng.int(4, 9), rng.pick([8, 10, 12])];
  const area = rng.step(20, 60, 5);
  const scrap = rng.step(20_000, 90_000, 10_000);
  const cost = dep * running * life + scrap;
  const interest = 100 * rng.int(180, 620);
  const [js, jr] = [rng.int(2, 9), rng.int(15, 60)];
  const standing = rent + foreman;
  const setupRate = standing + operator;
  const runRate = setupRate + dep + rep + units * tariff;
  const job = js * setupRate + jr * runRate;
  const firm = pickFirm(rng);

  const checkpoints: Checkpoint[] = [
    { id: 'hours', label: 'Hours over which rent, supervision and the operator are spread', unit: 'plain', value: hours, tolerance: 0, look: 'Jobs pay for running and for set-up. They do not pay for maintenance hours.' },
    { id: 'standing', label: 'Standing charges for one hour', unit: 'rupees', value: standing, tolerance: RATE_SLACK, look: 'Take only this machine’s part of the rent and of the foreman’s salary. Interest is not a standing charge of the machine hour rate.', fromOwn: (o) => (standing * hours) / (o.hours ?? NaN) },
    { id: 'setup', label: 'Rate for a set-up hour', unit: 'rupees', value: setupRate, tolerance: RATE_SLACK, look: `Standing charges and the operator. The operator minds ${MINDED} machines, so each bears half the wages. No power is used.`, fromOwn: (o) => (o.standing ?? 0) + (operator * hours) / (o.hours ?? NaN) },
    { id: 'running', label: 'Rate for a running hour', unit: 'rupees', value: runRate, tolerance: 2 * RATE_SLACK, look: 'Add depreciation, repairs and power for one running hour to the set-up rate.', fromOwn: (o) => (o.setup ?? 0) + dep + rep + units * tariff },
    { id: 'job', label: 'Overheads and operator charged to the job', unit: 'rupees', value: job, tolerance: slack(js + jr), look: 'Set-up hours at the one rate and running hours at the other.', fromOwn: (o) => js * (o.setup ?? 0) + jr * (o.running ?? 0) },
  ];

  return {
    prompt: {
      text: `The figures below are for a machine of ${firm}. One operator minds this machine and another one like it.\n\n(a) Work out the comprehensive machine hour rate, for a set-up hour and for a running hour. (6 marks)\n(b) Find the amount charged to a job that needs ${js} hours of set-up and ${jr} hours of running. (1 mark)`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            [M.running, num(running)],
            [M.setup, num(setup)],
            [M.upkeep, num(upkeep)],
            [M.cost, inr(cost)],
            [M.scrap, inr(scrap)],
            [M.life, num(life)],
            [M.rent, inr(rent * hours * parts)],
            [M.area, `${num(area)} and ${num(area * parts)}`],
            [M.foreman, inr(foreman * hours * machines)],
            [M.machines, num(machines)],
            [M.operator, inr(operator * hours * MINDED)],
            [M.repairs, inr(rep * running)],
            [M.power, `${num(units)} units at ${inr(tariff)}`],
            [M.interest, inr(interest)],
          ],
        },
      ],
    },
    conventions: [
      'Set-up hours are productive and are charged to jobs. No power is used during set-up.',
      'Depreciation is by the straight line method. Depreciation and repairs are spread over running hours.',
      'The operator gives equal time to the two machines, during running and set-up alike.',
    ],
    checkpoints,
    answer: [
      {
        text: '**(a) Comprehensive machine hour rate**',
        tables: [
          {
            caption: 'Computation of the rate (₹)',
            head: ['Particulars', 'For the year', 'Hours', 'Set-up hour', 'Running hour'],
            rows: [
              ['**Standing charges**', '', '', '', ''],
              ['Rent and lighting (note 1)', num(rent * hours), num(hours), num(rent), num(rent)],
              ['Foreman (note 2)', num(foreman * hours), num(hours), num(foreman), num(foreman)],
              ['Total standing charges', num(standing * hours), num(hours), num(standing), num(standing)],
              ['Operator (note 3)', num(operator * hours), num(hours), num(operator), num(operator)],
              ['**Machine expenses**', '', '', '', ''],
              ['Depreciation (note 4)', num(dep * running), num(running), '—', num(dep)],
              ['Repairs', num(rep * running), num(running), '—', num(rep)],
              ['Power (note 5)', num(units * tariff * running), num(running), '—', num(units * tariff)],
              ['**Comprehensive machine hour rate**', '', '', `**${num(setupRate)}**`, `**${num(runRate)}**`],
            ],
          },
        ],
      },
      {
        text: [
          '**Working notes**',
          `Hours charged to jobs: ${num(running)} + ${num(setup)} = ${num(hours)}. Maintenance hours are left out.`,
          `1. Rent: ${inr(rent * hours * parts)} × ${num(area)} ÷ ${num(area * parts)} = ${inr(rent * hours)}.`,
          `2. Foreman: ${inr(foreman * hours * machines)} ÷ ${machines} machines = ${inr(foreman * hours)}.`,
          `3. Operator: ${inr(operator * hours * MINDED)} ÷ ${MINDED} machines = ${inr(operator * hours)}.`,
          `4. Depreciation: (${inr(cost)} − ${inr(scrap)}) ÷ ${life} years = ${inr(dep * running)} a year.`,
          `5. Power: ${units} × ${inr(tariff)} = ${inr(units * tariff)} an hour.`,
          `6. Interest of ${inr(interest)} is a finance cost and is left out of overheads.`,
        ].join('\n'),
      },
      { text: `**(b) Charge to the job**\n${js} × ${inr(setupRate)} + ${jr} × ${inr(runRate)} = ${inr(js * setupRate)} + ${inr(jr * runRate)} = **${inr(job)}**` },
    ],
    guide: [
      step(1, `Effective hours of ${num(hours)}, with set-up hours in and maintenance hours out`),
      step(0.5, 'Rent shared on floor area'),
      step(0.5, 'Foreman’s salary shared among the machines supervised'),
      step(1, `Operator’s wages divided between the ${MINDED} machines, ${inr(operator)} an hour`),
      step(1, `Depreciation of ${inr(dep)} an hour, with the scrap value deducted and running hours as divisor`),
      step(0.5, `Repairs of ${inr(rep)} and power of ${inr(units * tariff)} for a running hour only`),
      step(0.5, 'Interest left out, with the reason'),
      step(0.5, `Rate for a set-up hour, ${inr(setupRate)}`),
      step(0.5, `Rate for a running hour, ${inr(runRate)}`),
      step(1, `Charge to the job, ${inr(job)}`),
    ],
    watch: [
      'Say in one line how you treated set-up hours. The whole answer rests on it.',
      'Check how many machines the foreman and the operator look after before you use their pay.',
      'Power, repairs and depreciation go with running hours only.',
    ],
  };
}

function verifyRate(s: DeskSheet): boolean {
  const f = (k: keyof typeof M) => figure(s, M[k]);
  const hours = f('running') + f('setup');
  const [own = NaN, shop = NaN] = printed(s, M.area);
  const [units = NaN, tariff = NaN] = printed(s, M.power);
  const standing = whole(((f('rent') / shop) * own + f('foreman') / f('machines')) / hours);
  const setup = whole(standing + f('operator') / 2 / hours);
  const running = whole(setup + ((f('cost') - f('scrap')) / f('life') + f('repairs')) / f('running') + units * tariff);
  const [js = NaN, jr = NaN] = [.../needs (\d+) hours of set-up and (\d+) hours/.exec(s.prompt.text)!.slice(1)].map(Number);
  return agrees(s, { hours, standing, setup, running, job: whole(js * setup + jr * running) });
}

export const machineHourUnit = unitOf(1, 'Comprehensive machine hour rate with set-up time', 'A computation of the rate for set-up and running hours, and the charge to a job', { build: buildRate, verify: verifyRate });

// ---------------------------------------------------------------- d2: blanket and departmental rates

const B = { overheads: 'Overheads', wages: 'Direct wages', machine: 'Machine hours', labour: 'Direct labour hours' } as const;
const J = { prime: 'Material used', wages: 'Direct wages, both departments', machine: 'Machine hours in Machining', labour: 'Direct labour hours in Assembly' } as const;

function buildBlanket(rng: Rng): DeskSheet | null {
  const machineHours = rng.step(4000, 12_000, 1000);
  const labourHours = rng.step(6000, 16_000, 1000);
  const [mRate, aRate] = [rng.step(60, 140, 5), rng.step(10, 30, 2)];
  const [mCost, aCost] = [machineHours * mRate, labourHours * aRate];
  const pct = rng.pick([80, 100, 120, 125, 150]);
  const wages = ((mCost + aCost) * 100) / pct;
  const mWages = 1000 * Math.round((wages * (0.25 + 0.2 * rng.next())) / 1000);
  const jobWages = rng.step(2000, 6000, 200);
  const jobMaterial = rng.step(3000, 12_000, 500);
  const heavy = rng.bool();
  const jobMachine = heavy ? rng.int(45, 90) : rng.int(4, 14);
  const jobLabour = heavy ? rng.int(10, 30) : rng.int(40, 90);
  const one = (jobWages * pct) / 100;
  const two = jobMachine * mRate + jobLabour * aRate;
  const [c1, c2] = [jobMaterial + jobWages + one, jobMaterial + jobWages + two];
  const [p1, p2] = [c1 * 1.25, c2 * 1.25];
  if (!clean(wages, wages - mWages, one, p1, p2) || Math.abs(one - two) < 600 || two > one !== heavy) return null;
  const firm = pickFirm(rng);

  const checkpoints: Checkpoint[] = [
    { id: 'blanket', label: 'Blanket rate, as a percentage of direct wages', unit: 'percent', value: pct, tolerance: 0.1, look: 'Overheads of both departments ÷ direct wages of both departments × 100.' },
    { id: 'p1', label: 'Price at the blanket rate', unit: 'rupees', value: p1, tolerance: Math.min(slack(jobWages / 4), Math.floor(p1 * 0.009)), look: 'Material, wages and overheads at the blanket rate give the cost. A profit of 20% of the price is 25% of the cost.', fromOwn: (o) => 1.25 * (jobMaterial + jobWages + (jobWages * (o.blanket ?? 0)) / 100) },
    { id: 'm', label: 'Rate of Machining for a machine hour', unit: 'rupees', value: mRate, tolerance: RATE_SLACK, look: 'Overheads of Machining ÷ its machine hours.' },
    { id: 'a', label: 'Rate of Assembly for a direct labour hour', unit: 'rupees', value: aRate, tolerance: RATE_SLACK, look: 'Overheads of Assembly ÷ its direct labour hours.' },
    { id: 'p2', label: 'Price at the departmental rates', unit: 'rupees', value: p2, tolerance: slack(jobMachine + jobLabour) + 1, look: 'Charge the machine hours at the rate of Machining and the labour hours at the rate of Assembly. Then add profit as before.', fromOwn: (o) => 1.25 * (jobMaterial + jobWages + jobMachine * (o.m ?? 0) + jobLabour * (o.a ?? 0)) },
  ];

  return {
    prompt: {
      text: `${firm} has two production departments, Machining and Assembly. It absorbs all production overheads at one blanket rate, a percentage of direct wages. The budget for the year and the details of one enquiry, Job 214, are given below.\n\n(a) Find the price of Job 214 at the blanket rate. (2½ marks)\n(b) Find its price with a machine hour rate for Machining and a direct labour hour rate for Assembly. (3½ marks)\n(c) Which price should be quoted, and why? (1 mark)`,
      tables: [
        {
          caption: 'Budget for the year',
          head: ['Particulars', 'Machining', 'Assembly'],
          rows: [
            [B.overheads, inr(mCost), inr(aCost)],
            [B.wages, inr(mWages), inr(wages - mWages)],
            [B.machine, num(machineHours), '—'],
            [B.labour, num(1000 * Math.round(machineHours / 4000)), num(labourHours)],
          ],
        },
        {
          caption: 'Job 214',
          head: ['Particulars', 'Details'],
          rows: [
            [J.prime, inr(jobMaterial)],
            [J.wages, inr(jobWages)],
            [J.machine, num(jobMachine)],
            [J.labour, num(jobLabour)],
          ],
        },
      ],
    },
    conventions: ['Price is fixed so that profit is 20% of the price.', 'Leave out administrative and selling overheads.'],
    checkpoints,
    answer: [
      {
        text: [
          '**Rates**',
          `Blanket: (${inr(mCost)} + ${inr(aCost)}) ÷ ${inr(wages)} × 100 = ${pct}% of direct wages.`,
          `Machining: ${inr(mCost)} ÷ ${num(machineHours)} = ${inr(mRate)} a machine hour.`,
          `Assembly: ${inr(aCost)} ÷ ${num(labourHours)} = ${inr(aRate)} a direct labour hour.`,
        ].join('\n'),
      },
      {
        text: '**(a) and (b) Price of Job 214**',
        tables: [
          {
            head: ['Particulars', 'Blanket rate ₹', 'Departmental rates ₹'],
            rows: [
              ['Material', num(jobMaterial), num(jobMaterial)],
              ['Direct wages', num(jobWages), num(jobWages)],
              [`Overheads: ${pct}% of ${num(jobWages)}`, num(one), '—'],
              [`Overheads of Machining: ${jobMachine} × ${mRate}`, '—', num(jobMachine * mRate)],
              [`Overheads of Assembly: ${jobLabour} × ${aRate}`, '—', num(jobLabour * aRate)],
              ['Overheads in all', num(one), num(two)],
              ['**Works cost**', `**${num(c1)}**`, `**${num(c2)}**`],
              ['Profit, 20% of price or 25% of cost', num(c1 / 4), num(c2 / 4)],
              ['**Price**', `**${num(p1)}**`, `**${num(p2)}**`],
            ],
          },
        ],
      },
      {
        text: `**(c) Price to quote**\nQuote ${inr(p2)}, the price at the departmental rates. The two departments have very different overheads, and this job uses ${heavy ? 'much machine time, which the blanket rate does not see. At the blanket rate it would be sold too cheaply' : 'little machine time, which the blanket rate does not see. At the blanket rate it would look too dear, and the order might be lost'}. The difference is ${inr(Math.abs(p1 - p2))}.`,
      },
    ],
    guide: [
      step(1, `Blanket rate of ${pct}% on the wages of both departments`),
      step(0.5, `Overheads of ${inr(one)} at the blanket rate`),
      step(1, `Profit taken as 25% of cost, and a price of ${inr(p1)}`),
      step(0.5, `Machine hour rate of ${inr(mRate)}`),
      step(1, `Labour hour rate of ${inr(aRate)}, on the labour hours of Assembly alone`),
      step(1, `Overheads of ${inr(two)} at the two rates`),
      step(1, `Price of ${inr(p2)} with the same margin`),
      step(1, 'Part (c): departmental price chosen, because the job uses the two departments in its own pattern'),
    ],
    watch: [
      'Profit of 20% of the **price** is 25% of the cost. Adding 20% to the cost is a common slip.',
      'The labour hours of Machining are printed as well. They have no part in either rate.',
      'In part (c) speak about this job: say whether it is heavy or light on machine time.',
    ],
  };
}

function verifyBlanket(s: DeskSheet): boolean {
  const both = (l: string) => figure(s, l) + figure(s, l, 2);
  const blanket = whole((both(B.overheads) / both(B.wages)) * 100);
  const [m, a] = [whole(figure(s, B.overheads) / figure(s, B.machine)), whole(figure(s, B.overheads, 2) / figure(s, B.labour, 2))];
  const prime = figure(s, J.prime) + figure(s, J.wages);
  const price = (cost: number) => whole(cost / 0.8);
  return agrees(s, { blanket, p1: price(prime + figure(s, J.wages) * (blanket / 100)), m, a, p2: price(prime + figure(s, J.machine) * m + figure(s, J.labour) * a) });
}

export const blanketUnit = unitOf(2, 'A quotation at blanket and at departmental rates', 'Three overhead rates, two prices for one job, and a reasoned choice', { build: buildBlanket, verify: verifyBlanket });
