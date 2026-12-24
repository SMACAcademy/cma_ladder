/** C41.d1 to C41.d4: six variances with a calendar, a part of a yearly budget on units, missing figures, and variable with fixed overheads. */
import { fixedOverhead, variableOverhead } from '@/engine/costing/overheadSales';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, add, apart, directed, eitherWay, follow, grab, pickFirm, rupeeCheck, sign, statement, tag, towards, unitCheck, way } from './C40.kit';
import { agrees, clean, figure, inr, num, pickMonth, step, unitsFor } from './kit';

const unitOf = unitsFor('C41');
const ON_HOURS = 'Fixed overheads are absorbed on standard hours for the output, at budgeted overheads ÷ budgeted hours.';
const REVISED = 'Show the calendar variance apart: the capacity variance then compares the hours worked with the hours budgeted for the days really worked.';
const GOODS = ['pressure cookers', 'sewing machines', 'school desks', 'electric irons', 'garden chairs', 'steel racks'] as const;

// ---------------------------------------------------------------- d1

function buildSix(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const workers = rng.step(20, 60, 5);
  const shift = 8;
  const days = rng.pick([24, 25, 26]);
  const open = days + rng.pick([-2, -1, 1, 2]);
  const per = rng.pick([2, 4, 5]);
  const rate = rng.int(15, 45);
  const daily = workers * shift;
  const [budgeted, possible] = [daily * days, daily * open];
  const worked = possible + eitherWay(rng, [40, 60, 80, 100, 140, 180, 220]);
  const standard = Math.round(worked / (per * 10)) * per * 10 + eitherWay(rng, [2, 4, 6, 8, 10]) * per * 10;
  const units = standard / per;
  const actual = budgeted * rate + eitherWay(rng, [1800, 2600, 3300, 4100, 5200, 6400]);
  const v = fixedOverhead({ rate, budgetedHours: budgeted, possibleHours: possible, standardHours: standard, hoursWorked: worked, actual });
  if (!clean(units, budgeted / per) || !apart(v.cost, v.volume, v.efficiency, v.capacity) || Math.abs(standard - worked) > 0.12 * worked || Math.abs(possible - worked) > 0.1 * possible) return null;
  const mixed = (worked - budgeted) * rate;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${goods}. A change in public holidays altered the number of working days in ${pickMonth(rng)}.\n\n(a) Find the standard rate and the fixed overheads absorbed.\n(b) Find the expenditure, efficiency, capacity and calendar variances. Show that they lead to the volume and the cost variance.\n(c) The accountant reports a capacity variance of ${way(mixed)} and also the calendar variance. What is wrong with that?`,
      tables: [
        {
          head: ['Particulars', 'Budget', 'Actual'],
          rows: [
            ['Workers', String(workers), String(workers)],
            ['Normal hours a day', String(shift), String(shift)],
            ['Working days', String(days), String(open)],
            ['Hours worked in all', 'To be found', num(worked)],
            ['Output in units', num(budgeted / per), num(units)],
            ['Fixed overheads', inr(budgeted * rate), inr(actual)],
          ],
        },
      ],
    },
    conventions: [ON_HOURS, REVISED, AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('absorbed', 'Fixed overheads absorbed', v.absorbed, 'Budgeted hours = workers × hours × days. They give the rate an hour and the standard hours a unit.'),
      rupeeCheck('expenditure', towards('Expenditure variance', v.expenditure), Math.abs(v.expenditure), 'The budget against the overheads incurred. Hours and output play no part.'),
      rupeeCheck('efficiency', towards('Efficiency variance', v.efficiency), Math.abs(v.efficiency), 'Overheads absorbed against the hours worked at the standard rate.', (own) => Math.abs((own.absorbed ?? 0) - worked * rate)),
      rupeeCheck('capacity', towards('Capacity variance', v.capacity), Math.abs(v.capacity), 'Hours worked against workers × hours × the days really worked.'),
      rupeeCheck('calendar', towards('Calendar variance', v.calendar), Math.abs(v.calendar), 'Budgeted overheads of one day × the change in days.'),
      rupeeCheck('cost', towards('Cost variance', v.cost), Math.abs(v.cost), 'All four variances together, each with its direction.', (own) => follow({ expenditure: v.expenditure, efficiency: (own.absorbed ?? 0) - worked * rate, capacity: v.capacity, calendar: v.calendar })(own)),
    ],
    answer: [
      {
        text: `**(a) Rate and overheads absorbed**\nBudgeted hours: ${workers} × ${shift} × ${days} = ${num(budgeted)}. Standard time: ${num(budgeted)} ÷ ${num(budgeted / per)} units = ${per} hours a unit.\nStandard rate: ${inr(budgeted * rate)} ÷ ${num(budgeted)} = ${inr(rate)} an hour.\nStandard hours for the output: ${num(units)} × ${per} = ${num(standard)}.\nOverheads absorbed: ${num(standard)} × ${inr(rate)} = ${inr(v.absorbed)}.\nHours budgeted for ${open} days: ${workers} × ${shift} × ${open} = ${num(possible)}.`,
      },
      {
        text: '**(b) Variances**',
        tables: [
          statement('Fixed overhead variances', ['Working', '₹'], [
            ['Efficiency', `(${num(standard)} − ${num(worked)}) × ${inr(rate)}`, tag(v.efficiency)],
            ['Capacity', `(${num(worked)} − ${num(possible)}) × ${inr(rate)}`, tag(v.capacity)],
            ['Calendar', `(${num(possible)} − ${num(budgeted)}) × ${inr(rate)}`, tag(v.calendar)],
            ['**Volume variance**', `${num(v.absorbed)} − ${num(v.budget)}`, tag(v.volume)],
            ['Expenditure', `${num(v.budget)} − ${num(actual)}`, tag(v.expenditure)],
            ['**Cost variance**', `${num(v.absorbed)} − ${num(actual)}`, tag(v.cost)],
          ]),
        ],
      },
      {
        text: `**(c) The accountant’s report**\n${way(mixed)} compares the hours worked with the ${num(budgeted)} hours of ${days} days. The change in days is in that figure already. Reported beside a calendar variance of ${way(v.calendar)}, it counts the change twice, and the parts no longer add up to the volume variance.\nEither give one capacity variance of ${way(mixed)} and no calendar variance, or split it into ${way(v.capacity)} and ${way(v.calendar)}.`,
      },
    ],
    guide: [
      step(0.5, `Standard rate of ${inr(rate)} an hour`),
      step(1, `Overheads absorbed: ${inr(v.absorbed)}, from ${num(standard)} standard hours`),
      step(0.5, `Hours budgeted for ${open} days: ${num(possible)}`),
      step(0.5, `Expenditure variance of ${way(v.expenditure)}`),
      step(1, `Efficiency variance of ${way(v.efficiency)}`),
      step(1, `Capacity variance of ${way(v.capacity)}`),
      step(1, `Calendar variance of ${way(v.calendar)}`),
      step(0.5, `Volume of ${way(v.volume)} and cost of ${way(v.cost)}, both checked`),
      step(1, 'Part (c): the change in days would be counted twice'),
    ],
    watch: [
      'Find the hours budgeted for the days really worked before you start on capacity.',
      'More hours, more days or more output than the figure before are favourable. More rupees spent are adverse.',
      'Show both checks: three parts make the volume variance, and volume with expenditure makes the cost variance.',
    ],
  };
}

function verifySix(s: DeskSheet): boolean {
  const [men, day, days, open] = [figure(s, 'Workers'), figure(s, 'Normal hours a day'), figure(s, 'Working days'), figure(s, 'Working days', 2)];
  const worked = figure(s, 'Hours worked in all', 2);
  const [bud, act] = [figure(s, 'Fixed overheads'), figure(s, 'Fixed overheads', 2)];
  // Everything as a share of the budget.
  const absorbed = (bud * figure(s, 'Output in units', 2)) / figure(s, 'Output in units');
  const forHours = (bud * worked) / (men * day * days);
  return agrees(s, {
    absorbed, expenditure: Math.abs(bud - act), efficiency: Math.abs(absorbed - forHours), capacity: Math.abs(forHours - (bud * open) / days),
    calendar: Math.abs((bud * (open - days)) / days), cost: Math.abs(absorbed - act),
  });
}

// ---------------------------------------------------------------- d2

/** 97.5, not 97.50. */
const trim = (x: number): string => String(Math.round(x * 100) / 100);

function buildYear(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const pace = rng.int(3, 8);
  const [weeks, part] = [50, rng.pick([4, 5])];
  const lines = rng.int(3, 6);
  const weekly = lines * 40;
  const rate = rng.int(12, 40);
  const budgetedHours = weekly * part;
  const planned = budgetedHours * pace;
  const worked = budgetedHours + eitherWay(rng, [10, 20, 30, 40, 50]);
  const units = worked * pace + eitherWay(rng, [5, 8, 12, 15, 18]) * pace;
  const actual = planned * rate + eitherWay(rng, [1200, 1900, 2700, 3400, 4300]);
  const v = fixedOverhead({ rate: rate * pace, budgetedHours, standardHours: units / pace, hoursWorked: worked, actual });
  const pct = (100 * units) / planned;
  if (!clean(pct * 100) || !apart(v.volume, v.cost, v.efficiency)) return null;
  const year = planned * (weeks / part);

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${goods} on ${lines} equal lines. Its yearly budget is for ${weeks} weeks of 40 hours a line: ${num(year)} units and fixed overheads of ${inr(year * rate)}, spread evenly over the weeks.\nIn a period of ${part} weeks the lines worked ${num(worked)} hours in all and made ${num(units)} units. Fixed overheads were ${inr(actual)}.\n\n(a) Find the budgeted output and overheads of the period, and the overheads absorbed.\n(b) Work **on units** and find the expenditure, volume, capacity, efficiency and cost variances.\n(c) Find the activity ratio, and show that it leads to the same volume variance.`,
    },
    conventions: ['Fixed overheads are absorbed on units, at budgeted overheads ÷ budgeted units.', 'On units, the capacity variance compares the standard output of the hours worked with the budgeted output. The efficiency variance compares the output with the standard output of the hours worked.', AMOUNT_ONLY],
    checkpoints: [
      unitCheck('planned', 'Budgeted output of the period', planned, `The yearly output × ${part}/${weeks}. Do not take a twelfth.`),
      rupeeCheck('absorbed', 'Fixed overheads absorbed', units * rate, 'Units made × rate a unit. The rate is the same for a year and for a week.'),
      rupeeCheck('volume', towards('Volume variance', v.volume), Math.abs(v.volume), 'Units made against the budgeted units of the period, at the rate a unit.', (own) => Math.abs((own.absorbed ?? 0) - (own.planned ?? 0) * rate)),
      rupeeCheck('capacity', towards('Capacity variance', v.capacity), Math.abs(v.capacity), 'Hours worked × standard output an hour, against the budgeted units.', (own) => Math.abs(worked * pace - (own.planned ?? 0)) * rate),
      rupeeCheck('efficiency', towards('Efficiency variance', v.efficiency), Math.abs(v.efficiency), 'Units made against hours worked × standard output an hour.', (own) => Math.abs((own.absorbed ?? 0) - worked * pace * rate)),
      rupeeCheck('cost', towards('Cost variance', v.cost), Math.abs(v.cost), 'Overheads absorbed against overheads incurred.', (own) => Math.abs((own.absorbed ?? 0) - actual)),
    ],
    answer: [
      {
        text: `**(a) Figures of the period**\nRate: ${inr(year * rate)} ÷ ${num(year)} = ${inr(rate)} a unit.\nBudgeted output: ${num(year)} × ${part}/${weeks} = ${num(planned)} units. Budgeted overheads: ${num(planned)} × ${inr(rate)} = ${inr(planned * rate)}.\nOverheads absorbed: ${num(units)} × ${inr(rate)} = ${inr(units * rate)}.\nBudgeted hours: ${lines} × 40 × ${part} = ${num(budgetedHours)}. Standard output: ${num(planned)} ÷ ${num(budgetedHours)} = ${pace} units an hour, so ${num(worked)} hours should yield ${num(worked * pace)} units.`,
      },
      {
        text: '**(b) Variances**',
        tables: [
          statement('Fixed overhead variances', ['Working', '₹'], [
            ['Capacity', `(${num(worked * pace)} − ${num(planned)}) × ${inr(rate)}`, tag(v.capacity)],
            ['Efficiency', `(${num(units)} − ${num(worked * pace)}) × ${inr(rate)}`, tag(v.efficiency)],
            ['**Volume variance**', `(${num(units)} − ${num(planned)}) × ${inr(rate)}`, tag(v.volume)],
            ['Expenditure', `${num(planned * rate)} − ${num(actual)}`, tag(v.expenditure)],
            ['**Cost variance**', `${num(units * rate)} − ${num(actual)}`, tag(v.cost)],
          ]),
        ],
      },
      {
        text: `**(c) Activity ratio**\n${num(units)} ÷ ${num(planned)} = ${trim(pct)}%. So ${trim(Math.abs(pct - 100))}% of ${inr(planned * rate)} was ${pct > 100 ? 'absorbed beyond the budget' : 'not absorbed'}: ${way(v.volume)}, as in (b).`,
      },
    ],
    guide: [
      step(1, `Budgeted output of the period: ${num(planned)} units`),
      step(0.5, `Budgeted overheads of the period: ${inr(planned * rate)}`),
      step(1, `Overheads absorbed: ${inr(units * rate)}`),
      step(0.5, `Expenditure variance of ${way(v.expenditure)}`),
      step(1, `Volume variance of ${way(v.volume)}`),
      step(1, `Capacity variance of ${way(v.capacity)}`),
      step(1, `Efficiency variance of ${way(v.efficiency)}`),
      step(0.5, `Cost variance of ${way(v.cost)}, checked against its parts`),
      step(0.5, `Activity ratio of ${trim(pct)}% and the same volume variance`),
    ],
    watch: [
      `Bring the yearly figures to ${part} weeks before you compare anything.`,
      'The rate a unit is the same for the year and for the period. Only the totals change.',
      'Say in one line that you work on units, and keep to units in every variance.',
    ],
  };
}

function verifyYear(s: DeskSheet): boolean {
  const [yearUnits, yearRupees, spent] = [grab(s, /a line: ([\d,]+) units/), grab(s, /fixed overheads of ₹ ([\d,]+), spread/), grab(s, /Fixed overheads were ₹ ([\d,]+)/)];
  const share = grab(s, /period of (\d+) weeks/) / grab(s, /is for (\d+) weeks/);
  const rate = yearRupees / yearUnits;
  // On hours: an hour bears the yearly overheads ÷ the yearly hours.
  const yearHours = grab(s, /on (\d+) equal lines/) * grab(s, /is for (\d+) weeks/) * 40;
  const [hour, worked, units] = [yearRupees / yearHours, grab(s, /worked ([\d,]+) hours/), grab(s, /made ([\d,]+) units/)];
  return agrees(s, {
    planned: yearUnits * share, absorbed: units * rate, volume: Math.abs(units * rate - yearRupees * share), capacity: Math.abs(worked - yearHours * share) * hour,
    efficiency: Math.abs((units * yearHours) / yearUnits - worked) * hour, cost: Math.abs(units * rate - spent),
  });
}

// ---------------------------------------------------------------- d3

function buildBack(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const per = rng.int(2, 6);
  const rate = rng.int(12, 40);
  const planned = rng.step(700, 1800, 50);
  const budgeted = planned * per;
  const worked = budgeted + eitherWay(rng, [80, 120, 150, 180, 240]);
  const units = Math.round(worked / per / 10) * 10 + eitherWay(rng, [10, 20, 30, 40]);
  const standard = units * per;
  const spend = eitherWay(rng, [1500, 2300, 3100, 4200, 5300]);
  const actual = budgeted * rate - spend;
  const v = fixedOverhead({ rate, budgetedHours: budgeted, standardHours: standard, hoursWorked: worked, actual });
  if (!apart(v.cost, v.volume, v.efficiency, v.capacity) || units === planned || Math.abs(v.efficiency) === Math.abs(v.capacity) || Math.abs(standard - worked) > 0.12 * worked) return null;

  return {
    prompt: {
      text: `The cost clerk of ${pickFirm(rng)}, which makes ${goods}, left before the report for ${pickMonth(rng)} was complete. These notes were found:\n1. Fixed overheads incurred: ${inr(actual)}.\n2. Expenditure variance: ${way(spend)}.\n3. Capacity variance: ${way(v.capacity)}.\n4. Hours worked: ${num(worked)}.\n5. Cost variance: ${way(v.cost)}.\n6. Standard time: ${per} hours a unit. The month had the budgeted number of working days.\n\nFind the budgeted fixed overheads, the volume and efficiency variances, the standard rate, the budgeted hours and the units made.`,
    },
    conventions: [ON_HOURS, 'The capacity variance compares the hours worked with the budgeted hours.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('budget', 'Budgeted fixed overheads', v.budget, 'Overheads incurred, moved by the expenditure variance.'),
      rupeeCheck('volume', towards('Volume variance', v.volume), Math.abs(v.volume), 'Cost variance less expenditure variance, with their directions.'),
      rupeeCheck('efficiency', towards('Efficiency variance', v.efficiency), Math.abs(v.efficiency), 'Volume variance less capacity variance, with their directions.', (own) => Math.abs(Math.sign(v.volume) * (own.volume ?? 0) - v.capacity)),
      rupeeCheck('rate', 'Standard rate an hour', rate, 'Budget + capacity variance is the hours worked at the standard rate.', (own) => ((own.budget ?? 0) + v.capacity) / worked, 0),
      { id: 'hours', label: 'Budgeted hours', unit: 'plain', value: budgeted, tolerance: 0, look: 'Budgeted overheads ÷ the standard rate.', fromOwn: (own) => (own.budget ?? 0) / (own.rate || NaN) },
      unitCheck('units', 'Units made', units, 'Overheads absorbed ÷ (standard hours a unit × rate).', (own) => (actual + v.cost) / ((own.rate || NaN) * per)),
    ],
    answer: [
      {
        text: [
          '**1. Budget**',
          `Incurred ${inr(actual)}, and the expenditure variance is ${way(spend)}: ${inr(actual)} ${sign(spend)} ${inr(Math.abs(spend))} = ${inr(v.budget)}.`,
          '',
          '**2. Missing variances**',
          `Volume = cost − expenditure: ${way(v.volume)}.`,
          `Efficiency = volume − capacity: ${way(v.efficiency)}.`,
          '',
          '**3. Rate and budgeted hours**',
          `Hours worked at the standard rate: ${inr(v.budget)} ${sign(v.capacity)} ${inr(Math.abs(v.capacity))} = ${inr(worked * rate)}.`,
          `Rate: ${inr(worked * rate)} ÷ ${num(worked)} hours = ${inr(rate)} an hour.`,
          `Budgeted hours: ${inr(v.budget)} ÷ ${inr(rate)} = ${num(budgeted)}.`,
          '',
          '**4. Units made**',
          `Absorbed: ${inr(actual)} ${sign(v.cost)} ${inr(Math.abs(v.cost))} = ${inr(v.absorbed)}. A unit bears ${per} × ${inr(rate)} = ${inr(per * rate)}.`,
          `Units: ${inr(v.absorbed)} ÷ ${inr(per * rate)} = ${num(units)}.`,
        ].join('\n'),
      },
      {
        text: '**5. The report, complete**',
        tables: [
          statement('Fixed overhead variances', ['Working', '₹'], [
            ['Efficiency', `(${num(standard)} − ${num(worked)}) × ${inr(rate)}`, tag(v.efficiency)],
            ['Capacity', `(${num(worked)} − ${num(budgeted)}) × ${inr(rate)}`, tag(v.capacity)],
            ['**Volume**', null, tag(v.volume)],
            ['Expenditure', null, tag(spend)],
            ['**Cost**', null, tag(v.cost)],
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Budgeted fixed overheads: ${inr(v.budget)}`),
      step(1, `Volume variance of ${way(v.volume)}`),
      step(1, `Efficiency variance of ${way(v.efficiency)}`),
      step(1, `Standard rate of ${inr(rate)} an hour, from the hours worked`),
      step(1, `Budgeted hours: ${num(budgeted)}`),
      step(1, `Overheads absorbed: ${inr(v.absorbed)}`),
      step(1, `Units made: ${num(units)}, with the finished report as a check`),
    ],
    watch: [
      'Begin with the notes that have only one unknown: 1 with 2, and 2 with 5.',
      'Keep the direction beside every amount. One wrong sign spoils all that follows.',
      'The rate cannot be found by dividing the overheads incurred by the hours worked.',
    ],
  };
}

function verifyBack(s: DeskSheet): boolean {
  const [spend = NaN, cap = NaN, cost = NaN] = directed(s.prompt.text);
  const spent = grab(s, /incurred: ₹ ([\d,]+)/);
  const [worked, per] = [grab(s, /Hours worked: ([\d,]+)/), grab(s, /time: (\d+) hours a unit/)];
  const rate = (spent + spend + cap) / worked;
  const hours = worked - cap / rate;
  const units = (hours * rate + cost - spend) / (rate * per);
  return agrees(s, { budget: hours * rate, volume: Math.abs(cost - spend), efficiency: Math.abs(units * per - worked) * rate, rate, hours, units });
}

// ---------------------------------------------------------------- d4

function buildBoth(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const per = rng.int(2, 5);
  const [variable, fixed] = [rng.int(8, 24), rng.int(14, 40)];
  const planned = rng.step(800, 2000, 100);
  const units = planned + eitherWay(rng, [40, 60, 80, 100, 120]);
  const [budgeted, standard] = [planned * per, units * per];
  const worked = standard + eitherWay(rng, [40, 60, 90, 120, 150]);
  const [spentV, spentF] = [worked * variable + eitherWay(rng, [900, 1400, 2100, 2800]), budgeted * fixed + eitherWay(rng, [1600, 2500, 3300, 4700])];
  const v = variableOverhead({ rate: variable, standardHours: standard, hoursWorked: worked, actual: spentV });
  const f = fixedOverhead({ rate: fixed, budgetedHours: budgeted, standardHours: standard, hoursWorked: worked, actual: spentF });
  const total = v.cost + f.cost;
  if (variable === fixed || !apart(v.cost, v.efficiency, f.cost, f.volume, f.capacity, f.efficiency, total)) return null;

  return {
    prompt: {
      text: `The overhead records of ${pickFirm(rng)}, a maker of ${goods}, for ${pickMonth(rng)} are below. The standard time is ${per} hours a unit, and ${num(worked)} hours were worked.\n\n(a) Prepare a statement of variable and fixed overhead variances, with the volume variance split into efficiency and capacity.\n(b) Which of these variances rest on the same hours lost or saved?\n(c) Why does only one of the two kinds of overheads have a capacity variance?`,
      tables: [
        {
          head: ['Particulars', 'Budget', 'Actual'],
          rows: [
            ['Output in units', num(planned), num(units)],
            ['Variable overheads', inr(budgeted * variable), inr(spentV)],
            ['Fixed overheads', inr(budgeted * fixed), inr(spentF)],
          ],
        },
      ],
    },
    conventions: ['Both kinds of overheads are absorbed on standard hours for the output. The month had the budgeted number of working days.', 'The variable overhead expenditure variance is worked on the hours worked. The capacity variance compares the hours worked with the budgeted hours.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('varSpend', towards('Variable overheads: expenditure variance', v.expenditure), Math.abs(v.expenditure), 'Hours worked × variable rate, against the amount spent.'),
      rupeeCheck('varPace', towards('Variable overheads: efficiency variance', v.efficiency), Math.abs(v.efficiency), 'Standard hours for the output less hours worked, at the variable rate.'),
      rupeeCheck('fixSpend', towards('Fixed overheads: expenditure variance', f.expenditure), Math.abs(f.expenditure), 'The budget against the amount spent.'),
      rupeeCheck('fixPace', towards('Fixed overheads: efficiency variance', f.efficiency), Math.abs(f.efficiency), 'The same hours as for variable overheads, at the fixed rate.', (own) => (Math.abs(own.varPace ?? 0) * fixed) / variable),
      rupeeCheck('fixCap', towards('Fixed overheads: capacity variance', f.capacity), Math.abs(f.capacity), 'Hours worked less budgeted hours, at the fixed rate.'),
      rupeeCheck('total', towards('All overheads: cost variance', total), Math.abs(total), 'All five variances together, each with its direction.', follow({ varSpend: v.expenditure, varPace: v.efficiency, fixSpend: f.expenditure, fixPace: f.efficiency, fixCap: f.capacity })),
    ],
    answer: [
      {
        text: `**Workings**\nBudgeted hours: ${num(planned)} × ${per} = ${num(budgeted)}. Rates: ${inr(budgeted * variable)} ÷ ${num(budgeted)} = ${inr(variable)} variable and ${inr(budgeted * fixed)} ÷ ${num(budgeted)} = ${inr(fixed)} fixed.\nStandard hours for the output: ${num(units)} × ${per} = ${num(standard)}.`,
      },
      {
        text: '**(a) Statement of overhead variances**',
        tables: [
          statement('Overhead variances (₹)', ['Variable', 'Fixed', 'Total'], [
            ['Expenditure', tag(v.expenditure), tag(f.expenditure), tag(v.expenditure + f.expenditure)],
            ['Efficiency', tag(v.efficiency), tag(f.efficiency), tag(v.efficiency + f.efficiency)],
            ['Capacity', 'None', tag(f.capacity), tag(f.capacity)],
            ['**Cost variance**', tag(v.cost), tag(f.cost), tag(total)],
          ]),
        ],
      },
      { text: `Fixed overhead volume variance: efficiency and capacity together, ${way(f.volume)}.\nCheck: absorbed ${num(standard)} × ${inr(variable + fixed)} = ${inr(standard * (variable + fixed))}, less ${inr(spentV + spentF)} incurred, is ${way(total)}.` },
      {
        text: `**(b) The same hours**\nBoth efficiency variances come from ${num(Math.abs(standard - worked))} hours ${standard > worked ? 'saved' : 'lost'}. They differ only in the rate. Labour efficiency rests on these hours too.\n\n**(c) Capacity**\nFixed overheads are spent whether the plant is used or not, so the hours of the budget leave their mark. Variable overheads should follow the hours worked. If fewer hours are worked, less is allowed and less should be spent, and no part of a fixed sum is left over.`,
      },
    ],
    guide: [
      step(0.5, `Rates of ${inr(variable)} variable and ${inr(fixed)} fixed an hour`),
      step(1, `Variable expenditure variance of ${way(v.expenditure)}`),
      step(1, `Variable efficiency variance of ${way(v.efficiency)}`),
      step(1, `Fixed expenditure variance of ${way(f.expenditure)}`),
      step(1, `Fixed efficiency variance of ${way(f.efficiency)}`),
      step(1, `Fixed capacity variance of ${way(f.capacity)}`),
      step(0.5, `Total cost variance of ${way(total)}, with a check`),
      step(0.5, `Part (b): the two efficiency variances rest on ${num(Math.abs(standard - worked))} hours`),
      step(0.5, 'Part (c): only a fixed sum can be left without output to carry it'),
    ],
    watch: [
      'Two allowances: the hours worked for variable overheads, and the budget for fixed overheads.',
      'Never set the budgeted variable overheads against those incurred.',
      'Put variable and fixed side by side. The statement then checks itself across and down.',
    ],
  };
}

function verifyBoth(s: DeskSheet): boolean {
  const per = grab(s, /time is (\d+) hours/);
  const worked = grab(s, /and ([\d,]+) hours were/);
  const [plan, made] = [figure(s, 'Output in units'), figure(s, 'Output in units', 2)];
  const [bv, av, bf, af] = [figure(s, 'Variable overheads'), figure(s, 'Variable overheads', 2), figure(s, 'Fixed overheads'), figure(s, 'Fixed overheads', 2)];
  // As shares of the budget: output, and hours.
  const [o, h] = [made / plan, worked / (plan * per)];
  const parts = { varSpend: bv * h - av, varPace: bv * (o - h), fixSpend: bf - af, fixPace: bf * (o - h), fixCap: bf * (h - 1) };
  return agrees(s, { ...Object.fromEntries(Object.entries(parts).map(([k, x]) => [k, Math.abs(x)])), total: Math.abs(add([(bv + bf) * o, -av, -af])) });
}

export const sixUnit = unitOf(1, 'Six variances, with a change in working days', 'Rate, overheads absorbed, six variances with two checks, and a holiday counted twice', { build: buildSix, verify: verifySix });
export const yearUnit = unitOf(2, 'A few weeks of a yearly budget, on units', 'Budget of the period, five variances on units, and the activity ratio', { build: buildYear, verify: verifyYear });
export const backUnit = unitOf(3, 'An unfinished report', 'Budget, rate, hours, units and two variances found from six notes', { build: buildBack, verify: verifyBack });
export const bothUnit = unitOf(4, 'Variable and fixed overheads side by side', 'One statement of variances for both kinds of overheads, and what they share', { build: buildBoth, verify: verifyBoth });
