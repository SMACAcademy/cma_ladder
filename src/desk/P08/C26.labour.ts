/** C26.d1 to C26.d3: rate, idle time and efficiency of a workshop with two products, the variances of a gang, and one statement for material and labour. */
import { costVariances } from '@/engine/costing/variances';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, follow, tag, towards, way } from './C25.kit';
import { grab, rupeeCheck, statement } from './C22.kit';
import { agrees, clean, figure, inr, num, pickFirm, pickMonth, printed, step, unitsFor } from './kit';

const unitOf = unitsFor('C26');
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const signed = (rng: Rng, xs: readonly number[]) => rng.pick([-1, 1]) * rng.pick(xs);
const apart = (...xs: number[]) => xs.every((x) => Math.abs(x) >= 200);
const IDLE_APART = 'The rate variance is worked on hours paid. Idle time is shown apart, at the standard rate, and efficiency is worked on hours actually worked.';

// ---------------------------------------------------------------- d1

const PAIRS = [['doors', 'windows'], ['shirts', 'jackets'], ['stools', 'cupboards'], ['frames', 'gates'], ['saddles', 'bags'], ['fans', 'heaters']] as const;
const STOPS = ['a power cut', 'a breakdown of the main machine', 'late delivery of material', 'a flooded workshop'] as const;

function buildCrew(rng: Rng): DeskSheet | null {
  const [a, b] = rng.pick(PAIRS);
  const ha = rng.int(2, 4);
  const hb = ha + rng.int(1, 4);
  const [ua, ub] = [rng.step(150, 500, 10), rng.step(80, 300, 10)];
  const standard = ua * ha + ub * hb;
  const worked = standard + signed(rng, [30, 40, 50, 60, 80, 100]);
  const idle = rng.step(30, 110, 10);
  const paid = worked + idle;
  const sr = rng.int(70, 140);
  const ar = sr + signed(rng, [2, 3, 4, 5]);
  const v = costVariances([{ standard, standardPrice: sr, actual: paid, actualPrice: ar, idle }]);
  if (!apart(v.cost, v.usage + v.idle)) return null;
  const why = rng.pick(STOPS);
  const mixed = v.usage + v.idle;

  return {
    prompt: {
      text: `The workshop of ${pickFirm(rng)} makes ${a} and ${b}. In ${pickMonth(rng)} its workers were paid ${inr(paid * ar)} for ${num(paid)} hours. Of these, ${num(idle)} hours were lost through ${why}.\n\n(a) Find the standard hours produced.\n(b) Find the labour rate, idle time, efficiency and cost variances, and show that they agree.\n(c) The manager’s own report leaves idle time inside efficiency. What efficiency variance does it show, and why can this mislead?`,
      tables: [
        {
          head: ['Particulars', a.charAt(0).toUpperCase() + a.slice(1), b.charAt(0).toUpperCase() + b.slice(1)],
          rows: [
            ['Units made', num(ua), num(ub)],
            ['Standard time per unit', `${ha} hours`, `${hb} hours`],
            ['Standard rate', `${inr(sr)} an hour`, `${inr(sr)} an hour`],
          ],
        },
      ],
    },
    conventions: [IDLE_APART, 'The lost hours are beyond what the standard time allows for.', AMOUNT_ONLY],
    checkpoints: [
      { id: 'hours', label: 'Standard hours produced', unit: 'plain', value: standard, tolerance: 0, look: 'Units made × standard time, for each product, then add.' },
      rupeeCheck('rate', towards('Labour rate variance', v.price), Math.abs(v.price), 'Hours paid at the standard rate, against the wages paid.'),
      rupeeCheck('idle', towards('Idle time variance', v.idle), Math.abs(v.idle), 'Lost hours × standard rate.'),
      rupeeCheck('efficiency', towards('Labour efficiency variance', v.usage), Math.abs(v.usage), 'Standard hours less hours worked, at the standard rate.', (own) => Math.abs((own.hours ?? 0) - worked) * sr),
      rupeeCheck('cost', towards('Labour cost variance', v.cost), Math.abs(v.cost), 'Rate, idle time and efficiency together, each with its direction.', follow({ rate: v.price, idle: v.idle, efficiency: v.usage })),
      rupeeCheck('mixed', towards('Efficiency variance in the manager’s report', mixed), Math.abs(mixed), 'Compare the standard hours with all the hours paid.', follow({ efficiency: v.usage, idle: v.idle })),
    ],
    answer: [
      { text: `**(a) Standard hours produced**\n${num(ua)} × ${ha} + ${num(ub)} × ${hb} = ${num(ua * ha)} + ${num(ub * hb)} = ${num(standard)} hours.` },
      {
        text: `**(b) Labour variances**\nHours worked: ${num(paid)} − ${num(idle)} = ${num(worked)}. Rate paid: ${inr(paid * ar)} ÷ ${num(paid)} = ${inr(ar)} an hour.`,
        tables: [
          statement('Labour variances', ['Working', '₹'], [
            ['Rate: hours paid × (standard rate − rate paid)', `${num(paid)} × (${inr(sr)} − ${inr(ar)})`, tag(v.price)],
            ['Idle time: lost hours × standard rate', `${num(idle)} × ${inr(sr)}`, tag(v.idle)],
            ['Efficiency: (standard hours − hours worked) × standard rate', `(${num(standard)} − ${num(worked)}) × ${inr(sr)}`, tag(v.usage)],
            ['**Labour cost variance**', null, tag(v.cost)],
          ]),
        ],
      },
      { text: `Check: standard cost ${num(standard)} × ${inr(sr)} = ${inr(standard * sr)}, wages paid ${inr(paid * ar)}. The difference is ${way(v.cost)}.` },
      {
        text: `**(c) Idle time left inside efficiency**\n(${num(standard)} − ${num(paid)}) × ${inr(sr)} = ${way(mixed)}.\nThis blames the workers for hours lost through ${why}. In the hours they could work, they were ${v.usage > 0 ? 'faster' : 'slower'} than standard, and the variance on that is ${way(v.usage)}. The lost hours have another cause and need another person to act.`,
      },
    ],
    guide: [
      step(1, `Standard hours produced: ${num(standard)}, from both products`),
      step(1, `Rate variance of ${way(v.price)}, on all the hours paid`),
      step(1, `Idle time variance of ${way(v.idle)}, at the standard rate`),
      step(1, `Efficiency variance of ${way(v.usage)}, on ${num(worked)} hours worked`),
      step(1, `Cost variance of ${way(v.cost)}, checked against standard cost and wages`),
      step(1, `Efficiency in the manager’s report: ${way(mixed)}`),
      step(1, 'Says that the lost hours were not in the hands of the workers and hide their real pace'),
    ],
    watch: [
      'Take the rate variance on hours **paid** and efficiency on hours **worked**.',
      'Idle time is always adverse, and is valued at the standard rate.',
      'Do not add the units of the two products. Add their standard hours.',
    ],
  };
}

function verifyCrew(s: DeskSheet): boolean {
  const [units, time] = ['Units made', 'Standard time per unit'].map((l) => [figure(s, l, 1), figure(s, l, 2)]) as [number[], number[]];
  const hours = units[0]! * time[0]! + units[1]! * time[1]!;
  const sr = figure(s, 'Standard rate', 1);
  const [wages, paid, idle] = [grab(s, /paid ₹ ([\d,]+) for/), grab(s, /for ([\d,]+) hours\./), grab(s, /Of these, ([\d,]+) hours/)];
  return agrees(s, { hours, rate: Math.abs(paid * sr - wages), idle: idle * sr, efficiency: Math.abs(hours - paid + idle) * sr, cost: Math.abs(hours * sr - wages), mixed: Math.abs(hours - paid) * sr });
}

// ---------------------------------------------------------------- d2

const JOBS = [['cubic feet of wall', 'bricklaying'], ['square metres of wall', 'painting'], ['metres of pipe', 'pipe-laying'], ['square metres of floor', 'tiling'], ['metres of fence', 'fencing'], ['metres of cable', 'cable-laying']] as const;
const GRADES = ['Skilled', 'Semi-skilled', 'Unskilled'] as const;

function buildGang(rng: Rng): DeskSheet | null {
  const [unit, trade] = rng.pick(JOBS);
  const planned = [rng.int(6, 16), rng.int(6, 16), rng.int(6, 16)];
  const [d1, d2] = [signed(rng, [1, 2, 3, 4]), signed(rng, [1, 2, 3, 4])];
  const sent = [planned[0]! + d1, planned[1]! + d2, planned[2]! - d1 - d2];
  if (sent.some((m) => m < 2) || d1 + d2 === 0) return null;
  const low = rng.int(50, 75);
  const sr = [low + rng.int(45, 75), low + rng.int(15, 35), low];
  const ar = sr.map((r) => r + signed(rng, [1, 2, 3, 4]));
  const week = rng.pick([40, 44, 48]);
  const lost = rng.int(2, 5);
  const run = week - lost;
  const need = run + signed(rng, [1, 2, 3]);
  const pace = rng.pick([20, 25, 30, 40, 50]);
  const v = costVariances(GRADES.map((_, i) => ({ standard: planned[i]! * need, standardPrice: sr[i]!, actual: sent[i]! * week, actualPrice: ar[i]!, idle: sent[i]! * lost })));
  if (!apart(v.price, v.mix, v.yield, v.usage, v.cost) || need === week) return null;
  const hour = add(planned.map((m, i) => m * sr[i]!));
  const line = (f: (i: number) => number) => GRADES.map((_, i) => tag(f(i)));

  return {
    prompt: {
      text: `A ${trade} gang of ${pickFirm(rng)} should finish ${pace} ${unit} an hour. In one week every worker was paid for ${week} hours, but no work could be done for ${lost} of them because of heavy rain. The gang finished ${num(pace * need)} ${unit}.\n\nFind the labour rate, idle time, mix (gang composition), yield (sub-efficiency), efficiency and cost variances, and show that they agree.`,
      tables: [
        {
          head: ['Grade', 'Workers in the standard gang', 'Workers sent', 'Standard rate an hour', 'Rate paid an hour'],
          rows: GRADES.map((g, i) => [g, String(planned[i]), String(sent[i]), inr(sr[i]!), inr(ar[i]!)]),
        },
      ],
    },
    conventions: [IDLE_APART, 'Mix and yield are worked on the hours actually worked, at standard rates.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('rate', towards('Labour rate variance', v.price), Math.abs(v.price), `Workers sent × ${week} hours × (standard rate − rate paid).`),
      rupeeCheck('idle', towards('Idle time variance', v.idle), Math.abs(v.idle), `Workers sent × ${lost} hours × standard rate, for each grade.`),
      rupeeCheck('mix', towards('Labour mix variance', v.mix), Math.abs(v.mix), `(Workers planned − workers sent) × ${run} hours × standard rate.`),
      rupeeCheck('yield', towards('Labour yield variance', v.yield), Math.abs(v.yield), 'Compare the gang hours that the output should have taken with the hours worked, at the cost of the standard gang.'),
      rupeeCheck('efficiency', towards('Labour efficiency variance', v.usage), Math.abs(v.usage), 'Mix and yield together, each with its direction.', follow({ mix: v.mix, yield: v.yield })),
      rupeeCheck('cost', towards('Labour cost variance', v.cost), Math.abs(v.cost), 'Rate, idle time and efficiency together.', follow({ rate: v.price, idle: v.idle, efficiency: v.usage })),
    ],
    answer: [
      {
        text: `**Working: hours**\n1. Hours worked by each worker: ${week} − ${lost} = ${run}.\n2. Standard time for the output: ${num(pace * need)} ÷ ${pace} = ${need} gang hours.`,
        tables: [
          statement('Hours of each grade', [...GRADES, 'Total'], [
            [`Paid: workers sent × ${week}`, ...sent.map((m) => m * week), add(sent) * week],
            [`Worked: workers sent × ${run}`, ...sent.map((m) => m * run), add(sent) * run],
            [`Worked, in the standard gang: workers planned × ${run}`, ...planned.map((m) => m * run), add(planned) * run],
            [`Standard for the output: workers planned × ${need}`, ...planned.map((m) => m * need), add(planned) * need],
          ]),
        ],
      },
      {
        text: '**Variances**',
        tables: [
          statement('Labour variances (₹)', [...GRADES, 'Total'], [
            ['Rate: hours paid × (standard rate − rate paid)', ...line((i) => sent[i]! * week * (sr[i]! - ar[i]!)), tag(v.price)],
            [`Idle time: ${lost} hours a worker × standard rate`, ...line((i) => -sent[i]! * lost * sr[i]!), tag(v.idle)],
            ['Mix: standard rate × (hours in the standard gang − hours worked)', ...line((i) => (planned[i]! - sent[i]!) * run * sr[i]!), tag(v.mix)],
            ['Yield: standard rate × (standard hours − hours in the standard gang)', ...line((i) => planned[i]! * (need - run) * sr[i]!), tag(v.yield)],
          ]),
        ],
      },
      {
        text: [
          '**Agreement**',
          `1. Efficiency = mix + yield = ${way(v.mix)} and ${way(v.yield)} = ${way(v.usage)}.`,
          `2. Cost = rate + idle time + efficiency = ${way(v.price)}, ${way(v.idle)} and ${way(v.usage)} = ${way(v.cost)}.`,
          `3. Check: an hour of the standard gang costs ${planned.map((m, i) => `${m} × ${inr(sr[i]!)}`).join(' + ')} = ${inr(hour)}, so the output should cost ${need} × ${inr(hour)} = ${inr(need * hour)}. Wages paid are ${inr(add(sent.map((m, i) => m * week * ar[i]!)))}. The difference is ${way(v.cost)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Hours worked of ${run} a worker, and ${need} gang hours as standard for the output`),
      step(1, `Rate variance of ${way(v.price)}, on the hours paid`),
      step(1, `Idle time variance of ${way(v.idle)}, each grade at its own standard rate`),
      step(1, `Mix variance of ${way(v.mix)}, on ${run} hours`),
      step(1, `Yield variance of ${way(v.yield)}`),
      step(1, `Efficiency variance of ${way(v.usage)}, as mix and yield together`),
      step(1, `Cost variance of ${way(v.cost)}, checked against standard cost and wages`),
    ],
    watch: [
      `Work the mix on ${run} hours and not on ${week}. The rain is in the idle time variance already.`,
      'Value the idle hours of each grade at its own rate, for the workers **sent**.',
      'A favourable mix and an adverse yield are set off against each other. Do not add the bare amounts.',
    ],
  };
}

function verifyGang(s: DeskSheet): boolean {
  const rows = GRADES.map((g) => ({ planned: figure(s, g, 1), sent: figure(s, g, 2), sr: figure(s, g, 3), ar: figure(s, g, 4) }));
  const [week, lost] = [grab(s, /paid for (\d+) hours/), grab(s, /for (\d+) of them/)];
  const need = grab(s, /finished ([\d,]+) /) / grab(s, /should finish (\d+) /);
  const [plan, sent, wage] = [add(rows.map((r) => r.planned * r.sr)), add(rows.map((r) => r.sent * r.sr)), add(rows.map((r) => r.sent * r.ar))];
  const run = week - lost;
  return agrees(s, {
    rate: Math.abs(sent - wage) * week, idle: sent * lost, mix: Math.abs(plan - sent) * run, yield: Math.abs(need - run) * plan,
    efficiency: Math.abs(plan * need - sent * run), cost: Math.abs(plan * need - wage * week),
  });
}

// ---------------------------------------------------------------- d3

const GOODS = [['canvas tents', 'canvas'], ['iron grills', 'iron'], ['cotton quilts', 'cotton'], ['wooden cots', 'timber'], ['leather sofas', 'leather'], ['bamboo screens', 'bamboo']] as const;

function buildBoth(rng: Rng): DeskSheet | null {
  const [product, material] = rng.pick(GOODS);
  const [kg, sp, hrs, sr] = [rng.int(3, 8), rng.int(40, 110), rng.int(2, 5), rng.int(70, 130)];
  const units = rng.step(300, 900, 20);
  const planned = units + 20 * signed(rng, [1, 2, 3, 4]);
  // A cheaper material with more waste and slower work, or a better one with the opposite.
  const cheap = rng.bool() ? 1 : -1;
  const ap = sp - cheap * rng.int(3, 7);
  const used = units * kg + cheap * rng.step(20, 120, 10);
  const worked = units * hrs + cheap * rng.step(20, 90, 5);
  const idle = rng.step(10, 50, 5);
  const ar = sr + signed(rng, [1, 2, 3]);
  const m = costVariances([{ standard: units * kg, standardPrice: sp, actual: used, actualPrice: ap }]);
  const l = costVariances([{ standard: units * hrs, standardPrice: sr, actual: worked + idle, actualPrice: ar, idle }]);
  const total = m.cost + l.cost;
  const net = m.price + m.usage + l.usage;
  if (!apart(m.price, m.usage, l.price, l.usage, total, net)) return null;
  const standardCost = units * (kg * sp + hrs * sr);
  const actual = used * ap + (worked + idle) * ar;
  const paid = worked + idle;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${product}. For ${pickMonth(rng)} it planned ${num(planned)} units and made ${num(units)}. The buyer had changed to ${cheap > 0 ? 'cheaper' : 'better but dearer'} ${material} at the start of the month. A power cut took ${num(idle)} of the hours paid.\n\n(a) Find the material price and usage variances and the labour rate, idle time and efficiency variances.\n(b) Prepare a statement that leads from the standard cost of the output to the actual cost.\n(c) Did the change of ${material} pay? Take only the variances that it is likely to have caused.`,
      tables: [
        {
          head: ['Particulars', 'Standard for one unit', 'Actual for the month'],
          rows: [
            [`Material: ${material}`, `${kg} kg at ${inr(sp)} a kg`, `${num(used)} kg, cost ${inr(used * ap)}`],
            ['Labour', `${hrs} hours at ${inr(sr)} an hour`, `${num(paid)} hours paid, wages ${inr(paid * ar)}`],
          ],
        },
      ],
    },
    conventions: ['The material price variance is worked on the quantity used.', IDLE_APART, AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('price', towards('Material price variance', m.price), Math.abs(m.price), 'Quantity used at the standard price, against what was paid for it.'),
      rupeeCheck('usage', towards('Material usage variance', m.usage), Math.abs(m.usage), 'Standard quantity for the units made less the quantity used, at the standard price.'),
      rupeeCheck('rate', towards('Labour rate variance', l.price), Math.abs(l.price), 'Hours paid at the standard rate, against the wages.'),
      rupeeCheck('efficiency', towards('Labour efficiency variance', l.usage), Math.abs(l.usage), 'Standard hours for the units made less the hours worked, at the standard rate.'),
      rupeeCheck('total', towards('Total of all five variances', total), Math.abs(total), 'Add the idle time variance to the other four, each with its direction. It equals standard cost less actual cost.', (own) => follow({ price: m.price, usage: m.usage, rate: l.price, efficiency: l.usage, idle: l.idle })({ ...own, idle: Math.abs(l.idle) })),
      rupeeCheck('net', towards(`Net effect of the change of ${material}`, net), Math.abs(net), 'Take price, usage and labour efficiency together.', follow({ price: m.price, usage: m.usage, efficiency: l.usage })),
    ],
    answer: [
      {
        text: '**(a) Variances**',
        tables: [
          statement('Material and labour variances', ['Working', '₹'], [
            ['Material price', `${num(used)} × ${inr(sp)} − ${inr(used * ap)}`, tag(m.price)],
            ['Material usage', `(${num(units * kg)} − ${num(used)}) × ${inr(sp)}`, tag(m.usage)],
            ['Labour rate', `${num(paid)} × ${inr(sr)} − ${inr(paid * ar)}`, tag(l.price)],
            ['Idle time', `${num(idle)} × ${inr(sr)}`, tag(l.idle)],
            ['Labour efficiency', `(${num(units * hrs)} − ${num(worked)}) × ${inr(sr)}`, tag(l.usage)],
          ]),
        ],
      },
      { text: `The standard quantities are for the ${num(units)} units made: ${num(units)} × ${kg} = ${num(units * kg)} kg and ${num(units)} × ${hrs} = ${num(units * hrs)} hours. Hours worked: ${num(paid)} − ${num(idle)} = ${num(worked)}.` },
      {
        text: '**(b) From standard cost to actual cost**',
        tables: [
          statement('Statement for the month', ['Adverse (₹)', 'Favourable (₹)', '₹'], [
            [`Standard cost: ${num(units)} × ${inr(kg * sp + hrs * sr)}`, null, null, standardCost],
            ...([['Material price', m.price], ['Material usage', m.usage], ['Labour rate', l.price], ['Idle time', l.idle], ['Labour efficiency', l.usage]] as const).map(([name, x]) => [name, x < 0 ? -x : null, x > 0 ? x : null, null] as const),
            [total < 0 ? 'Add: Net adverse variance' : 'Less: Net favourable variance', null, null, Math.abs(total)],
            [`**Actual cost: ${inr(used * ap)} + ${inr(paid * ar)}**`, null, null, actual],
          ]),
        ],
      },
      {
        text: `**(c) The change of ${material}**\nPrice, usage and probably the pace of work go back to the ${material}: ${way(m.price)}, ${way(m.usage)} and ${way(l.usage)}. Together they come to ${way(net)}, so the change **${net > 0 ? 'paid' : 'did not pay'}** on these figures. The rate of pay and the power cut have other causes. The firm should also ask whether the quality of the ${product} has changed.`,
      },
    ],
    guide: [
      step(1, `Material price variance of ${way(m.price)}`),
      step(1, `Material usage variance of ${way(m.usage)}, for the ${num(units)} units made`),
      step(1, `Labour rate variance of ${way(l.price)}, on the hours paid`),
      step(1, `Idle time of ${way(l.idle)} and efficiency of ${way(l.usage)}, shown apart`),
      step(1, `Statement from ${inr(standardCost)} to ${inr(actual)}, with adverse variances added and favourable ones deducted`),
      step(1, `Net effect of the change: ${way(net)}, from price, usage and efficiency`),
      step(1, 'Reason given for leaving out rate and idle time, or for looking at quality as well'),
    ],
    watch: [
      `Use the ${num(units)} units made for every standard. The planned output is not needed.`,
      'Adverse variances **raise** standard cost to reach actual cost. Favourable ones lower it.',
      'Do not judge the buyer by the price variance alone.',
    ],
  };
}

function verifyBoth(s: DeskSheet): boolean {
  const name = s.prompt.tables?.[0]?.rows[0]?.[0] ?? '';
  const [kg, sp] = printed(s, name, 1) as [number, number];
  const [used, cost] = printed(s, name, 2) as [number, number];
  const [hrs, sr] = printed(s, 'Labour', 1) as [number, number];
  const [paid, wages] = printed(s, 'Labour', 2) as [number, number];
  const [units, idle] = [grab(s, /and made ([\d,]+)\./), grab(s, /took ([\d,]+) of the hours paid/)];
  const [price, usage, eff] = [used * sp - cost, (units * kg - used) * sp, (units * hrs - paid + idle) * sr];
  return clean(units) && agrees(s, {
    price: Math.abs(price), usage: Math.abs(usage), rate: Math.abs(paid * sr - wages), efficiency: Math.abs(eff),
    total: Math.abs(units * (kg * sp + hrs * sr) - cost - wages), net: Math.abs(price + usage + eff),
  });
}

export const crewUnit = unitOf(1, 'Rate, idle time and efficiency of a workshop', 'Standard hours from two products, four variances, and idle time hidden in efficiency', { build: buildCrew, verify: verifyCrew });
export const gangUnit = unitOf(2, 'Variances of a gang', 'Rate, idle time, gang composition, sub-efficiency and cost variances that agree', { build: buildGang, verify: verifyGang });
export const bothUnit = unitOf(3, 'One statement for material and labour', 'Five variances, a statement from standard to actual cost, and whether a change of material paid', { build: buildBoth, verify: verifyBoth });
