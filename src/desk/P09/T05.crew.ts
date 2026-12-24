/** T05.d3: the staff of four months: hiring and lay-off against a steady crew that works overtime. */
import { changes } from '@/engine/operations/aggregate';
import type { Rng } from '@/generators/rng';
import { pickMaker } from '@/generators/T/T05.shared';
import type { DeskSheet } from '../types';
import { add, count, drawUntil, grab, plainCheck, printedColumn, rupeeCheck } from './T02.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const MONTHS = ['May', 'June', 'July', 'August'] as const;

function build(rng: Rng): DeskSheet | null {
  const m = pickMaker(rng);
  const steadyWins = rng.bool();
  const got = drawUntil(() => {
    const [each, hours, wage] = [rng.pick([2, 4, 5]), rng.pick([160, 180, 200]), 5 * rng.int(16, 30)];
    const crew = MONTHS.map(() => rng.int(18, 40));
    const steady = rng.int(22, 32);
    const [hire, fire] = [1000 * rng.int(10, 26), 1000 * rng.int(8, 20)];
    const units = crew.map((w) => (w * hours) / each);
    const c = changes(crew, steady);
    if (!clean(...units) || new Set([steady, ...crew]).size < 5 || !crew.some((w) => w > steady) || !crew.some((w) => w < steady) || c.up < 4 || c.down < 4) return null;
    const over = crew.map((w) => Math.max(0, w - steady) * hours);
    const idle = crew.map((w) => Math.max(0, steady - w) * hours);
    // Staff of plan A is paid for the hours needed; of plan B for the hours of the crew, and overtime at double pay.
    const wagesA = add(crew) * hours * wage;
    const costA = wagesA + c.up * hire + c.down * fire;
    const wagesB = steady * 4 * hours * wage;
    const costB = wagesB + add(over) * wage * 2;
    const gap = Math.abs(costA - costB);
    return gap > 10_000 && steadyWins === costB < costA && crew.every((w) => w <= steady * 1.35) ? { each, hours, wage, crew, steady, hire, fire, units, c, over, idle, wagesA, costA, wagesB, costB, gap } : null;
  });
  if (!got) return null;
  const { each, hours, wage, crew, steady, hire, fire, units, c, over, idle, wagesA, costA, wagesB, costB, gap } = got;
  const wins = costA < costB;
  return {
    prompt: {
      text: `${m.firm} employs ${steady} workers in April. A unit of its ${m.goods} takes ${each} hours of work. A worker gives ${hours} hours a month at ${inr(wage)} an hour. The table shows the output needed in the next four months. Stock is not held.\n\n(a) How many workers does the output of each month need in regular hours?\n(b) Plan A employs just as many workers in each month as are needed. Hiring a worker costs ${inr(hire)} and laying one off ${inr(fire)}. Work out the cost of plan A for wages, hiring and lay-off.\n(c) Plan B keeps ${steady} workers all the time. They are paid for ${hours} hours in quiet months as well. In busy months, hours beyond that are overtime at double pay. Work out the cost of plan B for wages and overtime.\n(d) Which plan is cheaper? How many paid hours stay idle under plan B, and how could the firm use them?`,
      tables: [{ head: ['Month', 'Output (units)'], rows: MONTHS.map((x, i) => [x, count(units[i] as number)]) }],
    },
    conventions: ['Hiring and lay-off take place at the start of a month. The first change is the one from April to May.'],
    checkpoints: [
      plainCheck('months', 'Workers needed, the four months added up', add(crew), 'Units × hours a unit ÷ hours of a worker, month by month.'),
      rupeeCheck('moves', 'Plan A: hiring and lay-off', c.up * hire + c.down * fire, 'Compare each month with the one before, and May with April.'),
      rupeeCheck('costA', 'Plan A: total', costA, 'Wages of all workers needed, plus hiring and lay-off.', (o) => (o.months ?? 0) * hours * wage + (o.moves ?? 0)),
      plainCheck('over', 'Plan B: hours of overtime', add(over), 'Only months that need more workers than the crew has.'),
      rupeeCheck('costB', 'Plan B: total', costB, 'Regular wages of the crew for four months, plus overtime at double pay.', (o) => wagesB + (o.over ?? 0) * wage * 2),
      plainCheck('idle', 'Plan B: paid hours that stay idle', add(idle), 'Only months that need fewer workers than the crew has.'),
    ],
    answer: [
      {
        text: `**(a) Workers needed**\nA worker makes ${hours} ÷ ${each} = ${hours / each} units a month.`,
        tables: [{ caption: 'Workers of each month', head: ['Month', 'Output', 'Hours of work', 'Workers'], rows: MONTHS.map((x, i) => [x, count(units[i] as number), count((units[i] as number) * each), `**${crew[i]}**`]) }],
      },
      {
        text: '**(b) Plan A**',
        tables: [
          {
            caption: 'Plan A: changes of the crew',
            head: ['Month', 'Workers', 'Hired', 'Laid off'],
            rows: [...crew.map((w, i) => { const s = w - (i === 0 ? steady : (crew[i - 1] as number)); return [MONTHS[i] as string, String(w), s > 0 ? String(s) : '0', s < 0 ? String(-s) : '0']; }), ['**Together**', `**${add(crew)}**`, `**${c.up}**`, `**${c.down}**`]],
          },
        ],
      },
      { text: `Wages: ${add(crew)} × ${hours} × ${inr(wage)} = ${inr(wagesA)}.\nHiring and lay-off: ${c.up} × ${inr(hire)} + ${c.down} × ${inr(fire)} = **${inr(c.up * hire + c.down * fire)}**.\nTogether: **${inr(costA)}**.` },
      {
        text: `**(c) Plan B**\nThe crew gives ${steady} × ${hours} = ${count(steady * hours)} hours a month.`,
        tables: [
          {
            caption: 'Plan B: hours',
            head: ['Month', 'Hours needed', 'Overtime', 'Idle'],
            rows: [...crew.map((w, i) => [MONTHS[i] as string, count(w * hours), count(over[i] as number), count(idle[i] as number)]), ['**Together**', `**${count(add(crew) * hours)}**`, `**${count(add(over))}**`, `**${count(add(idle))}**`]],
          },
        ],
      },
      { text: `Regular wages: ${steady} × 4 × ${hours} × ${inr(wage)} = ${inr(wagesB)}.\nOvertime: ${count(add(over))} × ${inr(wage * 2)} = ${inr(add(over) * wage * 2)}.\nTogether: **${inr(costB)}**.` },
      { text: `**(d) Choice**\n**Plan ${wins ? 'A' : 'B'}** is cheaper by ${inr(gap)}. Under plan B, **${count(add(idle))} paid hours** stay idle. The firm could use them for repairs and training. If the goods keep, it could also make units for the busy months in these hours, which would save overtime.${wins ? ' Plan B still has points in its favour: skilled people stay, and their trust as well.' : ''}` },
    ],
    guide: [
      step(1, `Workers needed: ${crew.join(', ')}`),
      step(1, `${c.up} hired and ${c.down} laid off, with the change from April to May`),
      step(1, `Cost of plan A: ${inr(costA)}`),
      step(1, `Overtime of ${count(add(over))} hours`),
      step(1, `Regular wages of ${inr(wagesB)} and overtime at double pay`),
      step(1, `Cost of plan B: ${inr(costB)}, so plan ${wins ? 'A' : 'B'} is cheaper`),
      step(1, `${count(add(idle))} idle hours, with a sensible use for them`),
    ],
    watch: [
      'Under plan B, idle hours are paid as well. Do not set them off against overtime.',
      `The first change is the one from the ${steady} workers of April.`,
      'Wages differ between the two plans here, so they belong in the comparison.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const units = printedColumn(s, 1);
  const [each, hours, wage, crew] = [grab(s, /takes (\d+) hours of work/), grab(s, /gives (\d+) hours a month/), grab(s, /at ₹ (\d+) an hour/), grab(s, /employs (\d+) workers/)];
  const [hire, fire] = [grab(s, /worker costs ₹ ([\d,]+) and/), grab(s, /one off ₹ ([\d,]+)\./)];
  const need = units.map((u) => u * each);
  const room = crew * hours;
  let [last, moves] = [crew, 0];
  for (const h of need) {
    const w = h / hours;
    moves += w > last ? (w - last) * hire : (last - w) * fire;
    last = w;
  }
  const over = need.reduce((t, h) => t + Math.max(0, h - room), 0);
  // Idle hours follow from the balance: hours paid = hours needed − overtime + idle hours.
  return units.length === 4 && agrees(s, { months: add(need) / hours, moves, costA: add(need) * wage + moves, over, costB: (4 * room + 2 * over) * wage, idle: 4 * room + over - add(need) });
}

export const crewUnit = unitsFor('T05')(3, 'A crew that changes or a crew that stays', 'Workers needed, hiring and lay-off, overtime and idle hours, and the cost of both plans', { build, verify });
