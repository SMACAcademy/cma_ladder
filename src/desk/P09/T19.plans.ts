/** T19.d1 and T19.d3: a line planned from its tasks, and two rules for placing the same tasks. */
import { toDecimals } from '@/engine/math/round';
import type { Table } from '@/content/types';
import { assignTasks, bestPlan, efficiency, followersOf, leastStations, type LineTask, type Station } from '@/engine/operations/balancing';
import type { Rng } from '@/generators/rng';
import { CYCLES, NUMBER, WHOLE_TASKS, cap, drawTasks, inWords, stationsText, taskTable, work } from '@/generators/T/T19.shared';
import type { DeskSheet } from '../types';
import { agrees, clean, inr, num, step, unitsFor } from './kit';
import { grab, plainCheck, rowsOf, rupeeCheck } from './T16.kit';
import { drawAgain } from './T18.kit';

const unitOf = unitsFor('T19');

const FIRMS = [
  { firm: 'Dhruv Coolers', goods: 'air coolers' },
  { firm: 'Mayura Sewing Machines', goods: 'sewing machines' },
  { firm: 'Trishul Pumps', goods: 'hand pumps' },
  { firm: 'Chandan Clocks', goods: 'wall clocks' },
  { firm: 'Anvesh Scooters', goods: 'electric scooters' },
  { firm: 'Prayag Furniture', goods: 'folding tables' },
] as const;

const pct = (x: number) => `${toDecimals(100 * x, 1)}%`;
const time = (tasks: readonly LineTask[], id: string) => tasks.find((t) => t.id === id)?.time ?? 0;
/** Hours to two decimal places, marked if they are rounded. */
const hoursText = (h: number) => { const r = Math.round(h * 100) / 100; return Math.abs(r - h) < 1e-9 ? String(r) : `about ${r}`; };
const planTable = (tasks: readonly LineTask[], plan: readonly Station[], caption?: string): Table => ({
  ...(caption ? { caption } : {}),
  head: ['Station', 'Tasks', 'Work', 'Idle'],
  rows: [
    ...plan.map((s, i) => [String(i + 1), s.tasks.map((id) => `${id} (${time(tasks, id)})`).join(' + '), String(s.work), String(s.idle)]),
    ['**Total**', '', `**${work(tasks)}**`, `**${plan.reduce((a, s) => a + s.idle, 0)}**`],
  ],
});
/** The tasks of the printed table, read back without the generator’s own reader. */
const tasksOf = (s: DeskSheet): LineTask[] =>
  (s.prompt.tables?.[0]?.rows ?? []).map(([id = '', t = '', after = '']) => ({ id, time: Number(t), after: after.split(', ').filter((a) => /^[A-J]$/.test(a)) }));
/** Stations counted by a priority list that is searched from the top. */
function countByList(tasks: readonly LineTask[], cycle: number, key: (t: LineTask) => number): number {
  const list = [...tasks].sort((a, b) => key(b) - key(a));
  const done = new Set<string>();
  let [stations, room] = [1, cycle];
  while (done.size < tasks.length) {
    const t = list.find((x) => !done.has(x.id) && x.time <= room && x.after.every((a) => done.has(a)));
    if (t) { done.add(t.id); room -= t.time; }
    else { stations += 1; room = cycle; }
    if (stations > tasks.length) return NaN;
  }
  return stations;
}

interface Shift { sec: number; hours: number; shift: number; rest: number; units: number }
function drawShift(rng: Rng): Shift | null {
  const [sec, hourly] = rng.pick(CYCLES.filter(([x]) => x >= 40));
  const [shift, rest] = rng.pick([[8, 30], [8, 60], [9, 60], [9, 90], [10, 60], [10, 120]] as const);
  const hours = shift - rest / 60;
  return Number.isInteger(hours * hourly) ? { sec, hours, shift, rest, units: hours * hourly } : null;
}
const cycleLines = (x: Shift) => `Working time: ${x.shift} × 60 − ${x.rest} = ${num(x.hours * 60)} minutes = ${num(x.hours * 3600)} seconds\nCycle time: ${num(x.hours * 3600)} ÷ ${num(x.units)} = **${x.sec} seconds**`;
const shiftText = (x: Shift) => `in a shift of ${x.shift} hours. The line stands still for ${x.rest} minutes of it`;

// ---------------------------------------------------------------- d1: from the tasks to a plan

function buildPlan(rng: Rng): DeskSheet | null {
  const f = rng.pick(FIRMS);
  const x = drawShift(rng);
  if (!x) return null;
  const tasks = drawTasks(rng, 8, Math.round(x.sec * 0.15), Math.round(x.sec * 0.7));
  if (!tasks) return null;
  const plan = assignTasks(tasks, x.sec);
  const best = bestPlan(tasks, x.sec);
  const content = work(tasks);
  const [N, low] = [plan.length, leastStations(content, x.sec)];
  // The last part has a clear answer only if the plan meets the lower limit, or if some plan does.
  if (N < 3 || N > 6 || (N > low && best.length > low) || (N === low && rng.bool(0.6))) return null;
  const idle = N * x.sec - content;
  const pay = rng.step(80, 200, 10);
  const lost = (idle * x.units * pay) / 3600;
  if (!clean(lost) || lost <= 100 || idle < 8) return null;
  return {
    prompt: {
      text: `${f.firm} sets up a line for ${num(x.units)} ${f.goods} ${shiftText(x)}. The table gives the tasks on one unit. Each station has one worker at ${inr(pay)} an hour.\n\n(a) Find the cycle time and the lowest number of stations.\n(b) Place the tasks by the rule below, and show the work and the idle time of each station.\n(c) Find the efficiency, the balance delay and the wages paid in a day for idle time on the running line.\n(d) Is there a plan with fewer stations? Give a reason or show such a plan.`,
      tables: [taskTable(tasks)],
    },
    conventions: [
      'Rule: fill one station after the other. Of the tasks that may come now and still fit, take the longest. No two tasks take the same time. If none fits, open the next station.',
      `${WHOLE_TASKS} Round rates to one decimal place.`,
    ],
    checkpoints: [
      plainCheck('sec', 'Cycle time in seconds', x.sec, 'Take the standstill off the shift, then divide by the units wanted.'),
      plainCheck('work', 'Seconds of work on one unit', content, 'The sum of all task times.'),
      plainCheck('n', 'Number of stations in the plan', N, 'Place the tasks one by one. Which may come now, and which of them fit?'),
      plainCheck('idle', 'Idle seconds of all stations for one unit', idle, 'Stations × cycle time, less the work on one unit.', (own) => (own.n ?? 0) * (own.sec ?? 0) - (own.work ?? 0)),
      rupeeCheck('lost', 'Wages for idle time in a day', lost, 'Idle seconds for one unit × units of the day, turned into hours, × the hourly wage.', (own) => ((own.idle ?? 0) * x.units * pay) / 3600),
    ],
    answer: [
      { text: `**(a) Cycle time and lowest number of stations**\n${cycleLines(x)}\nWork on one unit: ${tasks.map((t) => t.time).join(' + ')} = ${content} seconds\nLowest number of stations: ${content} ÷ ${x.sec} = ${toDecimals(content / x.sec, 2)}, so **${low}**` },
      { text: '**(b) Plan (seconds)**', tables: [planTable(tasks, plan)] },
      { text: `**(c) Measures**\nEfficiency: ${content} ÷ (${N} × ${x.sec}) = ${content} ÷ ${N * x.sec} = **${pct(efficiency(content, N, x.sec))}**\nBalance delay: ${idle} ÷ ${N * x.sec} = **${pct(idle / (N * x.sec))}**\nIdle time in a day: ${idle} × ${num(x.units)} ÷ 3,600 = ${hoursText((idle * x.units) / 3600)} hours, at ${inr(pay)}: **${inr(lost)}**` },
      N === low
        ? { text: `**(d) Fewer stations**\nNo. ${cap(NUMBER[N - 1] as string)} stations offer only ${N - 1} × ${x.sec} = ${(N - 1) * x.sec} seconds in a cycle, and one unit needs ${content}. The plan already has the lowest number possible.` }
        : { text: `**(d) Fewer stations**\nYes. The rule is an aid and does not always find the best plan. With ${NUMBER[low]} stations, for example:`, tables: [planTable(tasks, best)] },
    ],
    guide: [
      step(1, `Working time of ${num(x.hours * 3600)} seconds and a cycle time of ${x.sec} seconds`),
      step(1, `${content} seconds of work, and at least ${low} stations after rounding up`),
      step(1, `Station 1 has ${inWords(plan[0]?.tasks ?? [])}, by the rule`),
      step(1, `The other tasks are placed by the rule, ${N} stations in all`),
      step(1, `Efficiency of ${pct(efficiency(content, N, x.sec))} and balance delay of ${pct(idle / (N * x.sec))}`),
      step(1, `${idle} idle seconds for a unit, and ${inr(lost)} in a day`),
      step(1, N === low ? `Says that ${NUMBER[N - 1]} stations offer too few seconds` : `Shows a plan with ${NUMBER[low]} stations that keeps the order and the cycle time`),
    ],
    watch: [
      'After each task, look again at what is free. A task that was blocked a moment ago may be the longest one now.',
      'A long task that does not fit does not close the station. A shorter one may still fit.',
      'The lowest number of stations is a limit, not the plan. Efficiency is worked out with the stations of the plan.',
    ],
  };
}

/** The facts of the shift, read from the text: seconds of running time and units. */
const shiftOf = (s: DeskSheet) => ({
  seconds: grab(s, /shift of (\d+) hours/) * 3600 - grab(s, /still for (\d+) minutes/) * 60,
  units: grab(s, /line for ([\d,]+) /),
  pay: grab(s, /at ₹ ([\d,]+) an hour/),
});
const longest = (t: LineTask) => t.time;

function verifyPlan(s: DeskSheet): boolean {
  const tasks = tasksOf(s);
  const { seconds, units, pay } = shiftOf(s);
  const sec = seconds / units;
  const n = countByList(tasks, sec, longest);
  const content = rowsOf(s).reduce((a, r) => a + (r.x[0] ?? NaN), 0);
  // Paid hours of the day less hours of work.
  const lost = ((n * seconds) / 3600 - (content * units) / 3600) * pay;
  return agrees(s, { sec, work: content, n, idle: n * sec - content, lost });
}

export const planUnit = unitOf(1, 'From the tasks to a balanced line', 'Cycle time, a plan by the longest-task rule, efficiency and the wages for idle time', { build: drawAgain(buildPlan), verify: verifyPlan });

// ---------------------------------------------------------------- d3: two rules

function buildRules(rng: Rng): DeskSheet | null {
  const f = rng.pick(FIRMS);
  const x = drawShift(rng);
  if (!x) return null;
  const tasks = drawTasks(rng, 8, Math.round(x.sec * 0.15), Math.round(x.sec * 0.7));
  if (!tasks) return null;
  const a = assignTasks(tasks, x.sec, 'longest');
  const b = assignTasks(tasks, x.sec, 'followers');
  if (a.length === b.length || Math.min(a.length, b.length) < 3) return null;
  const content = work(tasks);
  const pay = rng.step(80, 200, 10);
  const wages = (n: number) => n * x.shift * pay;
  const gap = Math.abs(wages(a.length) - wages(b.length));
  const [good, bad, name] = a.length < b.length ? [a, b, 'rule 1'] : [b, a, 'rule 2'];
  const low = leastStations(content, x.sec);
  const best = bestPlan(tasks, x.sec);
  const count = (id: string) => followersOf(tasks, id);
  return {
    prompt: {
      text: `${f.firm} plans a line for ${num(x.units)} ${f.goods} ${shiftText(x)}. Two rules for placing the tasks are to be compared. Each station has one worker at ${inr(pay)} an hour, paid for the whole shift.\n\n(a) Find the cycle time and the number of followers of each task.\n(b) Place the tasks by rule 1.\n(c) Place the tasks by rule 2.\n(d) Compare the two plans by efficiency and by the wages of a day. Will the better rule here be the better one on every line?`,
      tables: [taskTable(tasks)],
    },
    conventions: [
      'Both rules: fill one station after the other, take only tasks that may come now and still fit, and open the next station if none fits.',
      '**Rule 1:** take the longest of these tasks. **Rule 2:** take the one with the most followers. If two have the same number, take the longer one.',
      `Followers are all tasks that must wait for a task, directly or through others. ${WHOLE_TASKS} Round rates to one decimal place.`,
    ],
    checkpoints: [
      plainCheck('sec', 'Cycle time in seconds', x.sec, 'Take the standstill off the shift, then divide by the units wanted.'),
      plainCheck('n1', 'Stations by rule 1', a.length, 'At each step, list the tasks that are free and fit. Take the longest.'),
      rupeeCheck('w1', 'Wages of a day by rule 1', wages(a.length), 'Stations × hours of the whole shift × hourly wage.', (own) => wages(own.n1 ?? 0)),
      plainCheck('n2', 'Stations by rule 2', b.length, 'At each step, list the tasks that are free and fit. Take the one with the most followers.'),
      rupeeCheck('w2', 'Wages of a day by rule 2', wages(b.length), 'Stations × hours of the whole shift × hourly wage.', (own) => wages(own.n2 ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Cycle time and followers**\n${cycleLines(x)}`,
        tables: [{ head: ['Task', 'Seconds', 'Followers', 'Number'], rows: tasks.map((t) => [t.id, String(t.time), count(t.id).join(', ') || 'none', String(count(t.id).length)]) }],
      },
      { text: '**(b) Rule 1: longest task (seconds)**', tables: [planTable(tasks, a)] },
      { text: '**(c) Rule 2: most followers (seconds)**', tables: [planTable(tasks, b)] },
      {
        text: '**(d) Comparison**',
        tables: [{
          head: ['', 'Rule 1', 'Rule 2'],
          rows: [
            ['Stations', String(a.length), String(b.length)],
            [`Efficiency: ${content} ÷ (stations × ${x.sec})`, pct(efficiency(content, a.length, x.sec)), pct(efficiency(content, b.length, x.sec))],
            ['Wages of a day', inr(wages(a.length)), inr(wages(b.length))],
          ],
        }],
      },
      { text: `Here ${name} saves ${NUMBER[bad.length - good.length] === 'one' ? 'one station' : `${NUMBER[bad.length - good.length]} stations`} and **${inr(gap)}** of wages a day. ${good.length === low ? `Its ${NUMBER[good.length]} stations are also the lowest number possible: ${content} ÷ ${x.sec} = ${toDecimals(content / x.sec, 2)}, rounded up.` : `The division ${content} ÷ ${x.sec} = ${toDecimals(content / x.sec, 2)} would even allow ${NUMBER[low]} stations. ${best.length < good.length ? `Neither rule finds it, but a plan with ${NUMBER[best.length]} stations exists: ${stationsText(best)}.` : `But whole tasks in this order cannot be done with fewer than ${NUMBER[good.length]}, whatever the rule.`}`}\nThis does not hold for every line. Both rules are only aids. With other times or another order, the other rule may do better, so it pays to try both.` },
    ],
    guide: [
      step(1, `Cycle time of ${x.sec} seconds`),
      step(1, `Followers counted through other tasks as well: ${tasks.map((t) => `${t.id} ${count(t.id).length}`).join(', ')}`),
      step(1, `Rule 1: station 1 has ${inWords(a[0]?.tasks ?? [])}`),
      step(1, `Rule 1: all tasks placed in ${a.length} stations`),
      step(1, `Rule 2: all tasks placed in ${b.length} stations`),
      step(1, `Efficiencies of ${pct(efficiency(content, a.length, x.sec))} and ${pct(efficiency(content, b.length, x.sec))}, and a difference of ${inr(gap)} in wages`),
      step(1, 'Says that neither rule is best on every line'),
    ],
    watch: [
      'Count all followers down to the last task, not only the next one.',
      'A rule only orders the tasks that are free. It never breaks the order of the work.',
      'The workers are paid for the breaks too, but the line makes nothing in them. So the wages use the whole shift and the cycle time does not.',
    ],
  };
}

function verifyRules(s: DeskSheet): boolean {
  const tasks = tasksOf(s);
  const { seconds, units, pay } = shiftOf(s);
  const sec = seconds / units;
  // Followers by going down the table; the time decides between equal numbers.
  const behind = (id: string) => {
    const marked = new Set([id]);
    for (const t of tasks) if (t.after.some((a) => marked.has(a))) marked.add(t.id);
    return marked.size - 1;
  };
  const [n1, n2] = [countByList(tasks, sec, longest), countByList(tasks, sec, (t) => 1000 * behind(t.id) + t.time)];
  const day = grab(s, /shift of (\d+) hours/) * pay;
  return agrees(s, { sec, n1, n2, w1: n1 * day, w2: n2 * day });
}

export const rulesUnit = unitOf(3, 'Two rules for the same line', 'Followers, two plans, and their efficiency and wages compared', { build: drawAgain(buildRules), verify: verifyRules });
