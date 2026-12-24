/** C40.d1 to C40.d3: all variances with unfinished work, overheads on two bases, and missing figures worked back. */
import { variableOverhead } from '@/engine/costing/overheadSales';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, add, apart, directed, eitherWay, follow, grab, pickFirm, rupeeCheck, sign, statement, tag, towards, unitCheck, way } from './C40.kit';
import { agrees, clean, figure, inr, num, pickMonth, step, unitsFor } from './kit';

const unitOf = unitsFor('C40');
const ON_HOURS = 'Variable overheads are absorbed on direct labour hours. The expenditure variance is worked on the hours actually worked.';
const GOODS = ['ceiling fans', 'water pumps', 'steel trunks', 'office chairs', 'wall clocks', 'bicycle frames'] as const;

// ---------------------------------------------------------------- d1

function buildAll(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const [per, rate] = [rng.int(2, 6), rng.int(10, 32)];
  const done = rng.step(800, 2000, 50);
  const left = rng.step(80, 300, 20);
  const degree = rng.pick([25, 40, 50, 75]);
  const equal = done + (left * degree) / 100;
  const planned = Math.round(equal / 100) * 100 + eitherWay(rng, [100, 200, 300]);
  const standard = equal * per;
  const worked = standard + eitherWay(rng, [60, 80, 100, 120, 150, 200]);
  const idle = rng.step(20, 80, 10);
  const actual = worked * rate + eitherWay(rng, [1500, 2100, 2700, 3200, 3900, 4600]);
  const v = variableOverhead({ rate, standardHours: standard, hoursWorked: worked, actual });
  const budget = planned * per * rate;
  if (!clean(equal, standard) || !apart(v.cost, v.efficiency, budget - actual) || Math.abs(v.cost) === Math.abs(budget - actual)) return null;
  const gap = budget - actual;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${goods}. In ${pickMonth(rng)} it completed ${num(done)} units, and ${num(left)} more were ${degree}% complete at the end. There was no unfinished work at the start. Workers were paid for ${num(worked + idle)} hours, but ${idle} of them were lost in a power cut. Variable overheads of ${inr(actual)} were incurred.\n\n(a) Find the standard rate and the variable overheads absorbed.\n(b) Find the expenditure, efficiency and cost variances, and show that they agree.\n(c) The works manager compares the overheads with the budget and reports a ${gap > 0 ? 'saving' : 'loss'}. How much does the manager report, and why is the figure of no use?`,
      tables: [
        {
          head: ['Budget for the month', 'Figure'],
          rows: [
            ['Output', `${num(planned)} units`],
            ['Standard time', `${per} hours a unit`],
            ['Variable overheads', inr(budget)],
          ],
        },
      ],
    },
    conventions: [ON_HOURS, 'Variable overheads arise only while work is going on.', AMOUNT_ONLY],
    checkpoints: [
      unitCheck('units', 'Work of the month, in complete units', equal, 'Units completed, plus the unfinished units at their degree of completion.'),
      rupeeCheck('absorbed', 'Variable overheads absorbed', standard * rate, 'Complete units × standard hours × standard rate.', (own) => (own.units ?? 0) * per * rate),
      rupeeCheck('expenditure', towards('Expenditure variance', v.expenditure), Math.abs(v.expenditure), 'Hours worked × standard rate, against the overheads incurred. Leave out the hours of the power cut.'),
      rupeeCheck('efficiency', towards('Efficiency variance', v.efficiency), Math.abs(v.efficiency), 'Overheads absorbed against the allowance for the hours worked.', (own) => Math.abs((own.absorbed ?? 0) - worked * rate)),
      rupeeCheck('cost', towards('Cost variance', v.cost), Math.abs(v.cost), 'Expenditure and efficiency together, each with its direction.', (own) => Math.abs(Math.sign(v.expenditure) * (own.expenditure ?? 0) + Math.sign((own.absorbed ?? 0) - worked * rate) * (own.efficiency ?? 0))),
      rupeeCheck('manager', `${gap > 0 ? 'Saving' : 'Loss'} reported by the manager`, Math.abs(gap), 'The original budget against the overheads incurred.'),
    ],
    answer: [
      {
        text: `**(a) Rate and overheads absorbed**\nStandard rate: ${inr(budget)} ÷ (${num(planned)} × ${per} hours) = ${inr(rate)} an hour.\nWork of the month: ${num(done)} + ${num(left)} × ${degree}% = ${num(equal)} complete units.\nStandard hours: ${num(equal)} × ${per} = ${num(standard)}.\nOverheads absorbed: ${num(standard)} × ${inr(rate)} = ${inr(standard * rate)}.`,
      },
      {
        text: `**(b) Variances**\nHours worked: ${num(worked + idle)} − ${idle} = ${num(worked)}.`,
        tables: [
          statement('Variable overhead variances', ['Working', '₹'], [
            ['Expenditure: hours worked × standard rate − actual', `${num(worked)} × ${inr(rate)} − ${inr(actual)}`, tag(v.expenditure)],
            ['Efficiency: (standard hours − hours worked) × standard rate', `(${num(standard)} − ${num(worked)}) × ${inr(rate)}`, tag(v.efficiency)],
            ['**Cost variance**', null, tag(v.cost)],
          ]),
        ],
      },
      { text: `Check: absorbed ${inr(standard * rate)}, incurred ${inr(actual)}. The difference is ${way(v.cost)}.` },
      {
        text: `**(c) The manager’s report**\nBudget ${inr(budget)} against ${inr(actual)}: a ${gap > 0 ? 'saving' : 'loss'} of ${inr(Math.abs(gap))}.\nThe budget was for ${num(planned)} units, and the month’s work was worth ${num(equal)}. Variable overheads should move with the work, so the two figures belong to different outputs. The variances above compare like with like.`,
      },
    ],
    guide: [
      step(0.5, `Standard rate of ${inr(rate)} an hour`),
      step(1, `Work of the month: ${num(equal)} complete units, with the unfinished ones at ${degree}%`),
      step(1, `Overheads absorbed: ${inr(standard * rate)}`),
      step(0.5, `Hours worked: ${num(worked)}, without the power cut`),
      step(1, `Expenditure variance of ${way(v.expenditure)}`),
      step(1, `Efficiency variance of ${way(v.efficiency)}`),
      step(1, `Cost variance of ${way(v.cost)}, checked against absorbed and incurred`),
      step(1, `The manager’s figure of ${inr(Math.abs(gap))}, with the reason: another output`),
    ],
    watch: [
      'Bring unfinished units into the output at their degree of completion. Overheads were spent on them.',
      'Use the hours **worked** in both variances. A power cut uses no power.',
      'Never set variable overheads against the budget for another output.',
    ],
  };
}

function verifyAll(s: DeskSheet): boolean {
  const per = figure(s, 'Standard time');
  const budget = figure(s, 'Variable overheads');
  const rate = budget / (figure(s, 'Output') * per);
  const units = grab(s, /completed ([\d,]+) units/) + (grab(s, /and ([\d,]+) more were/) * grab(s, /were (\d+)% complete/)) / 100;
  const worked = grab(s, /paid for ([\d,]+) hours/) - grab(s, /but (\d+) of them/);
  const actual = grab(s, /Variable overheads of ₹ ([\d,]+) were/);
  return agrees(s, {
    units,
    absorbed: units * per * rate,
    expenditure: Math.abs(worked * rate - actual),
    efficiency: Math.abs(units * per - worked) * rate,
    cost: Math.abs(units * per * rate - actual),
    manager: Math.abs(budget - actual),
  });
}

// ---------------------------------------------------------------- d2

function buildTwo(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const units = rng.step(500, 1500, 50);
  const machine = { hours: rng.int(1, 3), rate: rng.int(24, 60) };
  const labour = { hours: rng.int(4, 8), rate: rng.int(8, 20) };
  const lines = [machine, labour].map((x, i) => {
    const standard = units * x.hours;
    const worked = standard + eitherWay(rng, i === 0 ? [30, 40, 50, 60, 80] : [80, 100, 120, 150, 180]);
    const actual = worked * x.rate + eitherWay(rng, [800, 1100, 1700, 2300, 2900, 3400]);
    return { ...x, standard, worked, actual, v: variableOverhead({ rate: x.rate, standardHours: standard, hoursWorked: worked, actual }) };
  }) as [Line, Line];
  const [m, l] = lines;
  const sum = (k: 'expenditure' | 'efficiency' | 'cost') => m.v[k] + l.v[k];
  if (!apart(m.v.expenditure, m.v.efficiency, l.v.expenditure, l.v.efficiency, sum('expenditure'), sum('efficiency'), sum('cost'), m.v.cost, l.v.cost)) return null;
  const same = m.v.efficiency > 0 === l.v.efficiency > 0;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${goods}. Power and oil follow machine hours. Supplies and the pay of helpers follow labour hours. In ${pickMonth(rng)} it made ${num(units)} units.\n\n(a) Find the expenditure and the efficiency variance of each kind of variable overhead, and the total cost variance. Set them out in one statement.\n(b) The accounts clerk suggests charging all variable overheads on labour hours, “to keep it simple”. Why would the variances then tell less?`,
      tables: [
        {
          head: ['Particulars', 'Power and oil', 'Supplies and helpers'],
          rows: [
            ['Standard hours a unit', `${m.hours} machine ${m.hours === 1 ? 'hour' : 'hours'}`, `${l.hours} labour hours`],
            ['Standard rate', `${inr(m.rate)} a machine hour`, `${inr(l.rate)} a labour hour`],
            ['Hours worked', num(m.worked), num(l.worked)],
            ['Overheads incurred', inr(m.actual), inr(l.actual)],
          ],
        },
      ],
    },
    conventions: ['Each kind of overhead is judged on its own hours. The expenditure variance is worked on the hours actually worked.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('spendMachine', towards('Power and oil: expenditure variance', m.v.expenditure), Math.abs(m.v.expenditure), 'Machine hours worked × their rate, against the power and oil incurred.'),
      rupeeCheck('paceMachine', towards('Power and oil: efficiency variance', m.v.efficiency), Math.abs(m.v.efficiency), 'Standard machine hours for the output, less those worked, at the machine rate.'),
      rupeeCheck('spendLabour', towards('Supplies and helpers: expenditure variance', l.v.expenditure), Math.abs(l.v.expenditure), 'Labour hours worked × their rate, against the amount incurred.'),
      rupeeCheck('paceLabour', towards('Supplies and helpers: efficiency variance', l.v.efficiency), Math.abs(l.v.efficiency), 'Standard labour hours for the output, less those worked, at the labour rate.'),
      rupeeCheck('cost', towards('Total cost variance', sum('cost')), Math.abs(sum('cost')), 'All four variances together, each with its direction.', follow({ spendMachine: m.v.expenditure, paceMachine: m.v.efficiency, spendLabour: l.v.expenditure, paceLabour: l.v.efficiency })),
      rupeeCheck('pace', towards('Efficiency variances together', sum('efficiency')), Math.abs(sum('efficiency')), `The two efficiency variances have ${same ? 'the same direction' : 'opposite directions'}.`, follow({ paceMachine: m.v.efficiency, paceLabour: l.v.efficiency })),
    ],
    answer: [
      { text: `**Working: standard hours for ${num(units)} units**\nMachine hours: ${num(units)} × ${m.hours} = ${num(m.standard)}. Labour hours: ${num(units)} × ${l.hours} = ${num(l.standard)}.` },
      {
        text: '**(a) Statement of variances**',
        tables: [
          statement('Variable overheads (₹)', ['Power and oil', 'Supplies and helpers', 'Total'], [
            ['1. Absorbed: standard hours × rate', m.standard * m.rate, l.standard * l.rate, m.standard * m.rate + l.standard * l.rate],
            ['2. Allowed for the hours worked', m.worked * m.rate, l.worked * l.rate, m.worked * m.rate + l.worked * l.rate],
            ['3. Incurred', m.actual, l.actual, m.actual + l.actual],
            ['Efficiency variance (1 − 2)', tag(m.v.efficiency), tag(l.v.efficiency), tag(sum('efficiency'))],
            ['Expenditure variance (2 − 3)', tag(m.v.expenditure), tag(l.v.expenditure), tag(sum('expenditure'))],
            ['**Cost variance (1 − 3)**', tag(m.v.cost), tag(l.v.cost), tag(sum('cost'))],
          ]),
        ],
      },
      { text: '**(b) One basis for everything?**\n1. Power is used when machines run, whoever stands beside them. On labour hours, a change in the number of workers would look like a change in the efficiency of power.\n2. The true waste or saving of machine hours would be pushed into the expenditure variance, and the wrong person would be asked about it.' },
    ],
    guide: [
      step(1, `Standard hours for the output: ${num(m.standard)} machine hours and ${num(l.standard)} labour hours`),
      step(1, `Power and oil: expenditure variance of ${way(m.v.expenditure)}`),
      step(1, `Power and oil: efficiency variance of ${way(m.v.efficiency)}`),
      step(1, `Supplies and helpers: expenditure variance of ${way(l.v.expenditure)}`),
      step(1, `Supplies and helpers: efficiency variance of ${way(l.v.efficiency)}`),
      step(1, `Total cost variance of ${way(sum('cost'))}, in a statement that adds up both ways`),
      step(0.5, 'Part (b): power follows machines, not the number of workers'),
      step(0.5, 'Part (b): the variance would reach the wrong person'),
    ],
    watch: [
      'Never add machine hours and labour hours.',
      'Set off favourable and adverse amounts. Do not add the bare figures.',
      'Give the check: absorbed less incurred must equal the sum of the four variances.',
    ],
  };
}
interface Line { hours: number; rate: number; standard: number; worked: number; actual: number; v: ReturnType<typeof variableOverhead> }

function verifyTwo(s: DeskSheet): boolean {
  const units = grab(s, /it made ([\d,]+) units/);
  const [a, b] = [1, 2].map((c) => {
    const [h, rate, worked, spent] = ['Standard hours a unit', 'Standard rate', 'Hours worked', 'Overheads incurred'].map((l) => figure(s, l, c)) as [number, number, number, number];
    return { spend: worked * rate - spent, pace: units * h * rate - worked * rate };
  }) as [{ spend: number; pace: number }, { spend: number; pace: number }];
  return agrees(s, {
    spendMachine: Math.abs(a.spend), paceMachine: Math.abs(a.pace), spendLabour: Math.abs(b.spend), paceLabour: Math.abs(b.pace),
    cost: Math.abs(add([a.spend, a.pace, b.spend, b.pace])), pace: Math.abs(a.pace + b.pace),
  });
}

// ---------------------------------------------------------------- d3

function buildBack(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const [per, rate] = [rng.int(3, 6), rng.int(10, 30)];
  const units = rng.step(600, 1500, 50);
  const standard = units * per;
  const lost = eitherWay(rng, [60, 80, 90, 120, 150, 180]);
  const worked = standard - lost;
  const wage = rng.step(70, 120, 5);
  const low = Math.floor(standard / 1000) * 1000;
  const high = low + 2000;
  const fixed = rng.step(40_000, 90_000, 5000);
  const spend = eitherWay(rng, [1300, 1900, 2400, 3100, 3700]);
  const actual = worked * rate - spend;
  const v = variableOverhead({ rate, standardHours: standard, hoursWorked: worked, actual });
  if (!apart(v.efficiency, v.cost) || standard === low || worked === low) return null;

  return {
    prompt: {
      text: `A fire destroyed a part of the records of ${pickFirm(rng)}, which makes ${goods}. For ${pickMonth(rng)} these facts are left:\n1. ${num(units)} units were made. The standard time is ${per} hours a unit and the standard wage ${inr(wage)} an hour. There was no idle time.\n2. The labour efficiency variance was ${way(lost * wage)}.\n3. The variable overhead expenditure variance was ${way(spend)}.\n4. The flexible budget allowed total overheads of ${inr(fixed + low * rate)} for ${num(low)} hours and ${inr(fixed + high * rate)} for ${num(high)} hours. Fixed overheads were spent as budgeted.\n\nFind the hours worked, the standard variable overhead rate, the variable overhead efficiency and cost variances, and the total overheads incurred.`,
    },
    conventions: [ON_HOURS, 'Wages and variable overheads are based on the same labour hours.', AMOUNT_ONLY],
    checkpoints: [
      { id: 'hours', label: 'Hours worked', unit: 'plain', value: worked, tolerance: 0, look: 'The labour efficiency variance ÷ standard wage gives the hours saved or lost against the standard hours.' },
      rupeeCheck('rate', 'Standard variable overhead rate an hour', rate, 'Change in the budget ÷ change in hours.', undefined, 0),
      rupeeCheck('efficiency', towards('Variable overhead efficiency variance', v.efficiency), Math.abs(v.efficiency), 'The same hours saved or lost, at the overhead rate.', (own) => Math.abs(standard - (own.hours ?? 0)) * (own.rate ?? 0)),
      rupeeCheck('cost', towards('Variable overhead cost variance', v.cost), Math.abs(v.cost), 'Expenditure and efficiency together, each with its direction.', (own) => Math.abs(spend + Math.sign(v.efficiency) * (own.efficiency ?? 0))),
      rupeeCheck('variable', 'Variable overheads incurred', actual, 'The allowance for the hours worked, moved by the expenditure variance.', (own) => (own.hours ?? 0) * (own.rate ?? 0) - spend),
      rupeeCheck('total', 'Total overheads incurred', actual + fixed, 'Add the fixed part of the flexible budget.', (own) => (own.variable ?? 0) + fixed + low * rate - low * (own.rate ?? 0)),
    ],
    answer: [
      {
        text: [
          '**1. Hours worked**',
          `Standard hours for the output: ${num(units)} × ${per} = ${num(standard)}.`,
          `Hours ${lost > 0 ? 'saved' : 'lost'}: ${inr(Math.abs(lost * wage))} ÷ ${inr(wage)} = ${num(Math.abs(lost))}.`,
          `Hours worked: ${num(standard)} ${lost > 0 ? '−' : '+'} ${num(Math.abs(lost))} = ${num(worked)}.`,
          '',
          '**2. Overheads in the flexible budget**',
          `Variable rate: (${inr(fixed + high * rate)} − ${inr(fixed + low * rate)}) ÷ 2,000 hours = ${inr(rate)} an hour.`,
          `Fixed part: ${inr(fixed + low * rate)} − ${num(low)} × ${inr(rate)} = ${inr(fixed)}.`,
        ].join('\n'),
      },
      {
        text: '**3. Variances**',
        tables: [
          statement('Variable overhead variances', ['Working', '₹'], [
            ['Expenditure', 'Given', tag(spend)],
            ['Efficiency', `${num(Math.abs(lost))} hours ${lost > 0 ? 'saved' : 'lost'} × ${inr(rate)}`, tag(v.efficiency)],
            ['**Cost variance**', null, tag(v.cost)],
          ]),
        ],
      },
      {
        text: `**4. Overheads incurred**\nAllowed for the hours worked: ${num(worked)} × ${inr(rate)} = ${inr(worked * rate)}.\nVariable overheads incurred: ${inr(worked * rate)} ${sign(-spend)} ${inr(Math.abs(spend))} = ${inr(actual)}.\nWith fixed overheads of ${inr(fixed)}, total overheads were ${inr(actual + fixed)}.\nCheck: absorbed ${num(standard)} × ${inr(rate)} = ${inr(standard * rate)}, less ${inr(actual)} incurred, is ${way(v.cost)}.`,
      },
    ],
    guide: [
      step(1, `Hours ${lost > 0 ? 'saved' : 'lost'}: ${num(Math.abs(lost))}, from the labour variance`),
      step(1, `Hours worked: ${num(worked)}`),
      step(1, `Variable overhead rate of ${inr(rate)} an hour from the two budget levels`),
      step(1, `Efficiency variance of ${way(v.efficiency)}`),
      step(1, `Cost variance of ${way(v.cost)}`),
      step(1, `Variable overheads incurred: ${inr(actual)}`),
      step(1, `Fixed overheads of ${inr(fixed)} and total overheads of ${inr(actual + fixed)}`),
    ],
    watch: [
      'A favourable labour efficiency variance means fewer hours than standard, so take them off.',
      'A favourable expenditure variance means that **less** was spent than allowed.',
      'Do not divide the total overheads by the hours. A part of them is fixed.',
    ],
  };
}

function verifyBack(s: DeskSheet): boolean {
  const [labour = NaN, spend = NaN] = directed(s.prompt.text);
  const hours = [...s.prompt.text.matchAll(/for ([\d,]+) hours/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
  const [t1, t2] = [grab(s, /total overheads of ₹ ([\d,]+) for/), grab(s, /hours and ₹ ([\d,]+) for/)];
  const rate = (t2 - t1) / (hours[1]! - hours[0]!);
  const gap = labour / grab(s, /standard wage ₹ (\d+) an hour/);
  const worked = grab(s, /1\. ([\d,]+) units/) * grab(s, /time is (\d+) hours/) - gap;
  // Total overheads: the budget line at the hours worked, moved by the expenditure variance.
  const total = t1 + (worked - hours[0]!) * rate - spend;
  return agrees(s, { hours: worked, rate, efficiency: Math.abs(gap * rate), cost: Math.abs(gap * rate + spend), variable: worked * rate - spend, total });
}

export const allUnit = unitOf(1, 'All variances, with unfinished work', 'Overheads absorbed, three variances, and a manager’s report set right', { build: buildAll, verify: verifyAll });
export const twoUnit = unitOf(2, 'Overheads on two bases', 'A statement of variances for power on machine hours and supplies on labour hours', { build: buildTwo, verify: verifyTwo });
export const backUnit = unitOf(3, 'Figures worked back from the variances', 'Hours, rate, variances and overheads found from what is left of the records', { build: buildBack, verify: verifyBack });
