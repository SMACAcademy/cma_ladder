/**
 * T19 figure templates: cycle time and output, the lowest number of stations, orders that are allowed, placing tasks
 * by the longest-task rule, efficiency and balance delay, idle time and its cost, and the slowest station. Each
 * `check` reads the printed tables and works the plan again on a list sorted by time.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { assignTasks, balanceDelay, efficiency, followersOf, leastStations, openTasks, type LineTask, type Station } from '@/engine/operations/balancing';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, rupees, sum } from '../C/costing.shared';
import { CYCLES, LONGEST, NUMBER, ONE_PERCENT, WHOLE, WHOLE_TASKS, byRule, cap, drawTasks, inWords, pickLine, readTasks, stationsText, taskTable, twoMarks, work } from './T19.shared';

const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const cells = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]));
const stationTable = (loads: readonly number[]) => table(['Station', 'Work on one unit (seconds)'], loads.map((x, i) => [String(i + 1), String(x)]));
const PACE = 'The belt moves at the pace of the slowest station.';

// ---------------------------------------------------------------- c2: cycle time and output

const cycle = figureTemplate({
  id: 'T19.cycle-time-for-an-output',
  conceptId: 'c2',
  difficulty: 'easy',
  format: WHOLE,
  build(rng) {
    const l = pickLine(rng);
    const [sec, hourly] = rng.pick(CYCLES);
    const shift = rng.pick([8, 9, 10] as const);
    const rest = rng.pick([30, 60, 90, 120] as const);
    const hours = shift - rest / 60;
    const out = hours * hourly;
    if (!Number.isInteger(out)) return null;
    return {
      text: `${l.firm} must make ${count(out)} ${l.goods} in a shift of ${shift} hours. The line stands still for ${rest} minutes of the shift, for breaks and cleaning. What cycle time does it need, in seconds?`,
      hints: ['For how many seconds does the line run?'],
      working: [
        { title: 'Working time', text: `${shift} × 60 − ${rest} = ${hours * 60} minutes = ${count(hours * 3600)} seconds` },
        { title: 'Cycle time', text: `${count(hours * 3600)} ÷ ${count(out)} = ${sec} seconds` },
      ],
      explanation: `The line runs for ${count(hours * 3600)} seconds and must bring out ${count(out)} units, so one unit must leave it every ${sec} seconds.`,
      answer: sec,
      errors: [
        err((shift * 3600) / out, 'Left out the time in which the line stands still.', `Only ${hours * 60} of ${shift * 60} minutes bring output.`, true),
        err(((shift + rest / 60) * 3600) / out, 'Added the breaks to the shift.', 'The breaks are a part of the shift, so they are taken off.'),
        err(out / hours, 'Gave the output of an hour.', 'The cycle time is the time for one unit.'),
        err(((shift - (2 * rest) / 60) * 3600) / out, 'Took off the breaks twice.', `The line stands still for ${rest} minutes in all.`),
      ],
    };
  },
  check: (q) => (grab(q, /shift of (\d+) hours/) * 60 - grab(q, /still for (\d+) minutes/)) * (60 / grab(q, /make ([\d,]+)/)),
});

const output = figureTemplate({
  id: 'T19.output-of-a-line',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const l = pickLine(rng);
    const [sec, hourly] = rng.pick(CYCLES);
    const n = rng.int(4, 5);
    const slow = rng.int(0, n - 1);
    const loads = Array.from({ length: n }, (_, i) => (i === slow ? sec : sec - rng.int(2, Math.round(sec * 0.35))));
    const hours = rng.pick([6, 7, 8] as const);
    const out = hours * hourly;
    const by = (x: number) => (hours * 3600) / x;
    return {
      text: `The table shows the work of the ${NUMBER[n]} stations of ${l.firm}. How many ${l.goods} can the line make in ${hours} hours of work?`,
      tables: [stationTable(loads)],
      conventions: [PACE, 'The line is full of units at the start.'],
      hints: ['How often does a finished unit leave the line?'],
      working: [{ title: 'Cycle time', text: `the slowest station: ${sec} seconds` }, { title: 'Output', text: `${hours} × 3,600 ÷ ${sec} = ${count(out)}` }],
      explanation: `Station ${slow + 1} needs ${sec} seconds, and no unit can pass it faster. So a unit leaves the line every ${sec} seconds: ${count(out)} in ${hours} hours.`,
      answer: out,
      errors: [
        err(by(sum(loads) / n), 'Took the average of the stations.', 'Quick stations must wait for the slowest one.', true),
        err(by(Math.min(...loads)), 'Took the fastest station.', 'The slowest station sets the pace.'),
        err(by(sum(loads)), 'Let one unit be finished before the next one begins.', 'All stations work at the same time, each on another unit.'),
        err(by(at(loads, slow === n - 1 ? 0 : n - 1)), 'Took the work of one of the other stations.', `Station ${slow + 1} needs more time.`),
        err(out - hourly, 'Counted one hour too few.', `The line works for ${hours} hours.`),
      ],
    };
  },
  check: (q) => Math.min(...cells(q).map((x) => (grab(q, /in (\d+) hours/) * 3600) / x)),
});

// ---------------------------------------------------------------- c3: lowest number of stations

const least = figureTemplate({
  id: 'T19.lowest-number-of-stations',
  conceptId: 'c3',
  difficulty: 'easy',
  format: WHOLE,
  build(rng) {
    const l = pickLine(rng);
    const [sec, hourly] = rng.pick(CYCLES);
    const n = rng.int(3, 8);
    const content = Math.round(sec * (n - 1 + rng.int(15, 90) / 100));
    if (leastStations(content, sec) !== n) return null;
    return {
      text: `All tasks on one unit at ${l.firm} take ${content} seconds together. The line is to bring out ${hourly} ${l.goods} an hour. How many stations are needed at least?`,
      conventions: ['Each station has one worker.'],
      hints: ['Find the cycle time first. What does it mean if the division leaves a rest?'],
      working: [{ title: 'Cycle time', text: `3,600 ÷ ${hourly} = ${sec} seconds` }, { title: 'Stations', text: `${content} ÷ ${sec} = ${toDecimals(content / sec, 2)}, rounded up: ${n}` }],
      explanation: `${NUMBER[n - 1] === undefined ? '' : cap(NUMBER[n - 1] as string)} stations have ${(n - 1) * sec} seconds in a cycle, and ${content} are needed. So there must be at least ${NUMBER[n]}. The real plan may need more, as tasks cannot be cut up freely.`,
      answer: n,
      errors: [
        err(n - 1, 'Rounded down.', `${cap(NUMBER[n - 1] as string)} stations offer only ${(n - 1) * sec} seconds in a cycle.`, true),
        err(n + 1, 'Added one more station after rounding up.', `${cap(NUMBER[n] as string)} stations offer ${n * sec} seconds, and this is enough.`),
        err(Math.ceil(content / 60), 'Divided by 60 seconds.', `The cycle time is ${sec} seconds.`),
        err(Math.ceil(hourly / sec + 0.001), 'Divided the output by the cycle time.', 'The work on one unit is shared out among the stations.'),
        err(Math.ceil(content / hourly), 'Divided the seconds of work by the units of an hour.', 'First turn the output into a cycle time.'),
        err(n + 2, 'Left a large reserve.', 'The question asks for the lowest number.'),
      ],
    };
  },
  check: (q) => {
    const [content, hourly] = [grab(q, /take (\d+) seconds/), grab(q, /bring out (\d+) /)];
    let n = 1;
    while (n * 3600 < content * hourly) n++;
    return n;
  },
});

// ---------------------------------------------------------------- c1: orders that are allowed

/** One allowed order, drawn at random. */
function allowedOrder(rng: Rng, tasks: readonly LineTask[]): string[] {
  const out: string[] = [];
  while (out.length < tasks.length) out.push(rng.pick(openTasks(tasks, out)).id);
  return out;
}
const firstBreach = (tasks: readonly LineTask[], order: readonly string[]) => {
  for (const id of order) for (const a of tasks.find((t) => t.id === id)?.after ?? []) if (order.indexOf(a) > order.indexOf(id)) return [id, a] as const;
  return null;
};
const allowed = computedTextTemplate({
  id: 'T19.order-that-is-allowed',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const l = pickLine(rng);
    const tasks = drawTasks(rng, 6, 10, 40);
    if (!tasks) return null;
    const right = allowedOrder(rng, tasks);
    if (right.join('') === 'ABCDEF') return null;
    const say = (o: readonly string[]) => o.join(' – ');
    const wrong = new Map<string, readonly [string, string]>();
    for (let i = 0; i < 40 && wrong.size < 3; i++) {
      const o = allowedOrder(rng, tasks);
      const k = rng.int(0, 4);
      [o[k], o[k + 1]] = [at(o, k + 1), at(o, k)];
      const breach = firstBreach(tasks, o);
      // At least two of the three wrong orders begin with the right task, so that the first letter does not decide.
      if (breach && (o[0] === 'A' || ![...wrong.keys()].some((x) => !x.startsWith('A')))) wrong.set(say(o), breach);
    }
    if (wrong.size < 3) return null;
    return {
      text: `The table shows which task on the line of ${l.firm} must wait for which other. In which order may one worker do all six tasks?`,
      tables: [taskTable(tasks)],
      hints: ['Go through the order from left to right. Has everything been done that each task must wait for?'],
      working: [{ title: 'Check', text: right.map((id) => { const a = tasks.find((t) => t.id === id)?.after ?? []; return a.length ? `${id} after ${inWords(a)}` : `${id} is free`; }).join('; ') }],
      explanation: `In the order ${say(right)}, each task comes after all those that it must wait for. The letters need not follow the alphabet.`,
      correct: say(right),
      errors: [...wrong].map(([o, [id, a]], i) => err(o, `Placed ${id} before ${a}.`, `${id} must come after ${a}.`, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const tasks = readTasks(q);
    const good = q.options.map((o) => o.text).filter((o) => firstBreach(tasks, o.split(' – ')) === null);
    return good.length === 1 ? at(good, 0) : '';
  },
});

const followers = figureTemplate({
  id: 'T19.followers-of-a-task',
  conceptId: 'c1',
  difficulty: 'easy',
  format: WHOLE,
  build(rng) {
    const tasks = drawTasks(rng, 7, 10, 40);
    if (!tasks) return null;
    const t = at(tasks, rng.int(0, 3));
    const all = followersOf(tasks, t.id);
    const direct = tasks.filter((x) => x.after.includes(t.id)).map((x) => x.id);
    const later = tasks.length - 1 - tasks.indexOf(t);
    if (all.length === direct.length) return null;
    return {
      text: `One rule for placing tasks begins with the task that has the most followers. How many followers does **task ${t.id}** have on this line of ${pickLine(rng).firm}?`,
      tables: [taskTable(tasks)],
      conventions: ['Followers are all tasks that must wait for it, directly or through other tasks.'],
      hints: ['First find the tasks that wait for it directly. Then ask which tasks wait for those.'],
      working: [{ title: 'Directly after it', text: direct.join(', ') }, { title: 'All that must wait', text: `${all.join(', ')}: ${all.length}` }],
      explanation: `${inWords(all)} cannot begin before ${t.id} is done. These are ${NUMBER[all.length]} followers.`,
      answer: all.length,
      errors: [
        err(direct.length, 'Counted only the tasks that come directly after it.', `${inWords(all.filter((x) => !direct.includes(x)))} must wait too, through other tasks.`, true),
        err(later, 'Counted all tasks further down in the table.', 'Only those count that are bound to it by the order.'),
        err(all.length + 1, 'Counted the task itself.', 'A task is not its own follower.'),
        err(all.length - 1, 'Left out the last task of the line.', `The last task, ${tasks.at(-1)?.id}, closes the line and waits for all others.`),
        err(tasks.length, 'Counted all tasks of the line.', `Only tasks that must wait for ${t.id} count.`),
      ],
    };
  },
  check: (q) => {
    const tasks = readTasks(q);
    // Down the table: a task is marked if one of its forerunners is marked.
    const marked = new Set([/task ([A-J])\*\*/.exec(q.prompt.text)?.[1] ?? '']);
    for (const t of tasks) if (t.after.some((a) => marked.has(a))) marked.add(t.id);
    return marked.size - 1;
  },
});

// ---------------------------------------------------------------- c4: placing tasks

/** A line with its cycle time and its plan by the longest-task rule. */
function lineCase(rng: Rng, n: number): { tasks: LineTask[]; sec: number; hourly: number; plan: Station[] } | null {
  const [sec, hourly] = rng.pick(CYCLES);
  const tasks = drawTasks(rng, n, Math.round(sec * 0.15), Math.round(sec * 0.75));
  if (!tasks) return null;
  return { tasks, sec, hourly, plan: assignTasks(tasks, sec) };
}

const nextTask = computedTextTemplate({
  id: 'T19.task-placed-next',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const c = lineCase(rng, 7);
    if (!c) return null;
    const { tasks, sec, plan } = c;
    const s = rng.int(0, Math.min(1, plan.length - 1));
    const station = at(plan, s);
    if (station.tasks.length < 2) return null;
    const k = rng.int(1, station.tasks.length - 1);
    const here = station.tasks.slice(0, k);
    const before = plan.slice(0, s).flatMap((x) => x.tasks);
    const placed = [...before, ...here];
    const time = (id: string) => tasks.find((t) => t.id === id)?.time as number;
    const room = sec - sum(here.map(time));
    const open = openTasks(tasks, placed);
    const right = at(station.tasks, k);
    const why = (t: LineTask) => {
      const missing = t.after.filter((a) => !placed.includes(a));
      if (missing.length) return { mistake: `Placed ${t.id} before the tasks that must come first.`, why: `${t.id} must wait for ${inWords(missing)}.` };
      if (t.time > room) return { mistake: `Placed ${t.id}, though it does not fit.`, why: `Only ${room} ${room === 1 ? 'second is' : 'seconds are'} left, and ${t.id} needs ${t.time}.` };
      return { mistake: 'Did not take the longest task.', why: `${t.id} fits with ${t.time} seconds, but ${right} is longer with ${time(right)}.` };
    };
    const rest = tasks.filter((t) => !placed.includes(t.id) && t.id !== right);
    if (rest.length < 3 || open.length < 2) return null;
    // The most tempting slip: the longest task that is open but too long, or else the longest one that must still wait.
    const tempt = [...rest].sort((a, b) => Number(open.includes(b)) - Number(open.includes(a)) || b.time - a.time)[0] as LineTask;
    return {
      text: `A line is planned with a cycle time of ${sec} seconds.${before.length ? ` Station 1 has the tasks ${before.join(', ')}.` : ''} Station ${s + 1} has ${here.length === 1 ? 'task' : 'the tasks'} **${here.join(', ')}** so far. Which task is placed next at this station?`,
      tables: [taskTable(tasks)],
      conventions: [LONGEST],
      hints: ['Which tasks may come now? Which of them fit into the time that is left?'],
      working: [
        { title: 'Time left', text: `${sec} − ${here.map(time).join(' − ')} = ${room} ${room === 1 ? 'second' : 'seconds'}` },
        { title: 'May be placed', text: open.map((t) => `${t.id} (${t.time})`).join(', ') },
        { title: 'Longest that fits', text: `${right} (${time(right)})` },
      ],
      explanation: `${room} ${room === 1 ? 'second is' : 'seconds are'} left. The tasks that may come now are ${open.map((t) => `${t.id} with ${t.time}`).join(', ')}. The longest that fits is ${right}.`,
      correct: `Task ${right}`,
      errors: [tempt, ...rng.shuffle(rest.filter((t) => t !== tempt)).slice(0, 2)].map((t, i) => err(`Task ${t.id}`, why(t).mistake, why(t).why, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const plan = byRule(readTasks(q), grab(q, /cycle time of (\d+)/));
    const [, station, here] = /Station (\d) has (?:task|the tasks) \*\*([A-J, ]+)\*\*/.exec(q.prompt.text) as RegExpExecArray;
    return `Task ${plan[Number(station) - 1]?.[(here as string).split(', ').length]}`;
  },
});

const secondStation = computedTextTemplate({
  id: 'T19.tasks-of-a-station',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const c = lineCase(rng, 7);
    if (!c) return null;
    const { tasks, sec, plan } = c;
    if (plan.length < 3 || at(plan, 1).tasks.length < 2) return null;
    const say = (ids: readonly string[]) => inWords([...ids].sort());
    const right = say(at(plan, 1).tasks);
    const time = (id: string) => tasks.find((t) => t.id === id)?.time as number;
    const loose = (skip: 'order' | 'long'): string[] => {
      // The same plan with one part of the rule forgotten.
      const placed: string[] = [];
      const out: string[][] = [[]];
      let room = sec;
      while (placed.length < tasks.length && out.length < 4) {
        const open = tasks.filter((t) => !placed.includes(t.id) && t.time <= room && (skip === 'order' || t.after.every((a) => placed.includes(a))));
        const pick = skip === 'order' ? [...open].sort((a, b) => b.time - a.time)[0] : open[0];
        if (!pick) { out.push([]); room = sec; continue; }
        placed.push(pick.id);
        (out.at(-1) as string[]).push(pick.id);
        room -= pick.time;
      }
      return out[1] ?? [];
    };
    const first = loose('long');
    const free = loose('order');
    const slips = [
      ...(first.length > 0 ? [{ ids: first, mistake: 'Took the tasks in the order of the table.', why: 'Of the tasks that fit, the longest goes first, wherever it stands in the table.' }] : []),
      ...(free.length > 0 ? [{ ids: free, mistake: 'Took the longest tasks without looking at their order.', why: 'A task may be placed only when all tasks before it are placed.' }] : []),
      { ids: at(plan, 2).tasks, mistake: 'Gave the tasks of station 3.', why: `The plan is ${stationsText(plan)}.` },
      { ids: at(plan, 0).tasks, mistake: 'Gave the tasks of station 1.', why: `The plan is ${stationsText(plan)}.` },
      { ids: at(plan, 1).tasks.slice(0, -1), mistake: 'Closed station 2 too early.', why: `There is still room for ${at(plan, 1).tasks.at(-1)} with ${time(at(plan, 1).tasks.at(-1) as string)} seconds.` },
    ].map((x) => ({ ...x, text: say(x.ids) }));
    const seen = new Set([right]);
    const kept = slips.filter((x) => (seen.has(x.text) ? false : (seen.add(x.text), true))).slice(0, 3);
    if (kept.length < 3) return null;
    return {
      text: `The line for a new product at ${pickLine(rng).firm} is planned with a cycle time of ${sec} seconds. Which tasks does **station 2** get?`,
      tables: [taskTable(tasks)],
      conventions: [LONGEST, 'The options name the tasks in the order of the alphabet.'],
      hints: ['Fill station 1 to the end first. After each step, look again at what may be placed.'],
      working: plan.map((s, i) => ({ title: `Station ${i + 1}`, text: `${s.tasks.map((id) => `${id} (${time(id)})`).join(', then ')}; ${s.idle} ${s.idle === 1 ? 'second' : 'seconds'} left` })),
      explanation: `By the rule, the plan is ${stationsText(plan)}.`,
      correct: right,
      errors: kept.map((x, i) => err(x.text, x.mistake, x.why, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const ids = [...(byRule(readTasks(q), grab(q, /cycle time of (\d+)/))[1] ?? [])].sort();
    return ids.length < 2 ? ids.join('') : `${ids.slice(0, -1).join(', ')} and ${ids.at(-1)}`;
  },
});

const stationsNeeded = figureTemplate({
  id: 'T19.stations-in-the-plan',
  conceptId: 'c4',
  difficulty: 'complex',
  format: WHOLE,
  build(rng) {
    const n = rng.int(7, 8);
    const c = lineCase(rng, n);
    if (!c) return null;
    const { tasks, sec, hourly, plan } = c;
    const low = leastStations(work(tasks), sec);
    const N = plan.length;
    // Often a line on which the plan needs more than the lowest number.
    if (N < 3 || (N === low && rng.bool(0.3))) return null;
    const l = pickLine(rng);
    return {
      text: `${l.firm} wants ${hourly} ${l.goods} an hour from this line. How many stations does the plan have?`,
      tables: [taskTable(tasks)],
      conventions: [LONGEST, WHOLE_TASKS],
      hints: ['Find the cycle time. Then place the tasks one by one. The division alone gives only the lowest number possible.'],
      working: [{ title: 'Cycle time', text: `3,600 ÷ ${hourly} = ${sec} seconds` }, ...plan.map((s, i) => ({ title: `Station ${i + 1}`, text: `${s.tasks.join(', ')}: ${s.work} seconds` }))],
      explanation: `The plan has ${NUMBER[N]} stations: ${stationsText(plan)}. The lowest number possible by division is ${work(tasks)} ÷ ${sec}, rounded up: ${low}.${N > low ? ' Whole tasks and their order do not fit so well here.' : ''}`,
      answer: N,
      errors: [
        N !== low ? err(low, 'Only divided the work by the cycle time.', 'This is the lowest number possible. Whole tasks in their order may need more.', true) : err(N + 1, 'Opened a new station too early.', `The plan is ${stationsText(plan)}.`, true),
        err(low - 1, 'Divided the work by the cycle time and rounded down.', `${low - 1} × ${sec} = ${(low - 1) * sec} seconds do not even hold the work of ${work(tasks)}.`),
        err(N - 1, 'Placed more in a station than fits.', `No station may have more than ${sec} seconds.`),
        err(N + 1, 'Opened a new station too early.', `The plan is ${stationsText(plan)}.`),
        err(n, 'Gave each task a station of its own.', 'Short tasks can share a station.'),
        err(N + 2, 'Opened a new station whenever the next task in the table did not fit.', 'Look at all tasks that may be placed, not only at the next one in the table.'),
      ],
    };
  },
  check: (q) => byRule(readTasks(q), 3600 / grab(q, /wants (\d+) /)).length,
});

// ---------------------------------------------------------------- c5: efficiency and balance delay

/** Loads of some stations, the slowest of which sets the pace. */
function loadsOf(rng: Rng): { loads: number[]; sec: number; hourly: number } {
  const [sec, hourly] = rng.pick(CYCLES);
  const n = rng.int(3, 6);
  const slow = rng.int(0, n - 1);
  return { sec, hourly, loads: Array.from({ length: n }, (_, i) => (i === slow ? sec : sec - rng.int(1, Math.round(sec * 0.4)))) };
}

const eff = figureTemplate({
  id: 'T19.efficiency-of-a-line',
  conceptId: 'c5',
  difficulty: 'easy',
  format: ONE_PERCENT,
  build(rng) {
    const l = pickLine(rng);
    const [sec] = rng.pick(CYCLES);
    const n = rng.int(3, 7);
    const content = Math.round(n * sec * (rng.int(62, 97) / 100));
    if (content <= (n - 1) * sec * 0.8) return null;
    const e = 100 * efficiency(content, n, sec);
    return {
      text: `The work on one unit at ${l.firm} takes ${content} seconds. The line has ${NUMBER[n]} stations and a cycle time of ${sec} seconds. What is its efficiency?`,
      hints: ['How many seconds of station time are paid for each unit?'],
      working: [{ title: 'Paid time for a unit', text: `${n} × ${sec} = ${n * sec} seconds` }, { title: 'Efficiency', text: `${content} ÷ ${n * sec} = ${toDecimals(e, 1)}%` }],
      explanation: `For each unit, ${NUMBER[n]} stations are paid for ${sec} seconds each, ${n * sec} in all. Work fills ${content} of them: ${toDecimals(e, 1)}%.`,
      answer: e,
      errors: [
        err(100 - e, 'Gave the share that is lost.', 'This is the balance delay. Efficiency is the share that is used.', true),
        err((100 * content) / ((n + 1) * sec), 'Counted one station too many.', `The line has ${NUMBER[n]} stations.`),
        err((100 * content) / ((n - 1) * sec), 'Counted one station too few.', `The line has ${NUMBER[n]} stations.`),
        err((100 * n * sec) / content, 'Divided the paid time by the work.', 'The work stands on top. An efficiency cannot be above 100%.'),
        err((100 * content) / (60 * n), 'Took a cycle of 60 seconds.', `The cycle time is ${sec} seconds.`),
      ],
    };
  },
  check: (q) => {
    const n = NUMBER.indexOf(/has (\w+) stations/.exec(q.prompt.text)?.[1] as 'three');
    const sec = grab(q, /cycle time of (\d+)/);
    return 100 - (100 * (n * sec - grab(q, /takes (\d+) seconds/))) / (n * sec);
  },
});

const delay = figureTemplate({
  id: 'T19.balance-delay',
  conceptId: 'c5',
  difficulty: 'medium',
  format: ONE_PERCENT,
  build(rng) {
    const l = pickLine(rng);
    const { loads, sec } = loadsOf(rng);
    const n = loads.length;
    const content = sum(loads);
    const d = 100 * balanceDelay(content, n, sec);
    if (d < 4) return null;
    return {
      text: `The table shows the work of the stations of ${l.firm}. What is the balance delay of the line?`,
      tables: [stationTable(loads)],
      conventions: [PACE],
      hints: ['How much of the paid time is idle?'],
      working: [
        { title: 'Cycle time', text: `the slowest station: ${sec} seconds` },
        { title: 'Work', text: `${loads.join(' + ')} = ${content}` },
        { title: 'Balance delay', text: `(${n} × ${sec} − ${content}) ÷ (${n} × ${sec}) = ${n * sec - content} ÷ ${n * sec} = ${toDecimals(d, 1)}%` },
      ],
      explanation: `Of ${n * sec} seconds paid for each unit, ${n * sec - content} are idle: ${toDecimals(d, 1)}%. The efficiency is the rest, ${toDecimals(100 - d, 1)}%.`,
      answer: d,
      errors: [
        err(100 - d, 'Gave the efficiency.', 'The balance delay is the share of idle time.', true),
        err((100 * (n * sec - content)) / content, 'Set the idle time against the work.', 'The base is all paid time: stations × cycle time.'),
        err((100 * (sec - Math.min(...loads))) / sec, 'Took only the station with the least work.', 'The idle time of all stations counts.'),
        err((100 * (n * sec - content)) / ((n - 1) * sec), 'Left out the slowest station in the base.', `All ${NUMBER[n]} stations are paid for.`),
        err((100 * (n * sec - content - (sec - Math.min(...loads)))) / (n * sec), 'Left out the station with the least work.', 'Its idle time is the longest, and it is paid like the rest.'),
        err((100 * (n * sec - content)) / ((n + 1) * sec), 'Counted one station too many in the base.', `The line has ${NUMBER[n]} stations.`),
      ],
    };
  },
  check: (q) => {
    const loads = cells(q);
    const top = Math.max(...loads);
    return (100 * sum(loads.map((x) => top - x))) / (loads.length * top);
  },
});

const effOfPlan = figureTemplate({
  id: 'T19.efficiency-of-the-plan',
  conceptId: 'c5',
  difficulty: 'complex',
  format: ONE_PERCENT,
  build(rng) {
    const c = lineCase(rng, 7);
    if (!c) return null;
    const { tasks, sec, hourly, plan } = c;
    const N = plan.length;
    const content = work(tasks);
    const low = leastStations(content, sec);
    if (N < 3 || N > 6) return null;
    const e = 100 * efficiency(content, N, sec);
    const l = pickLine(rng);
    return {
      text: `${l.firm} plans a line for ${hourly} ${l.goods} an hour. Place the tasks and find the efficiency of the plan at this output.`,
      tables: [taskTable(tasks)],
      conventions: [LONGEST, WHOLE_TASKS],
      hints: ['Cycle time first, then the stations. How much time is paid for each unit?'],
      working: [
        { title: 'Cycle time', text: `3,600 ÷ ${hourly} = ${sec} seconds` },
        { title: 'Plan', text: stationsText(plan) },
        { title: 'Efficiency', text: `${content} ÷ (${N} × ${sec}) = ${toDecimals(e, 1)}%` },
      ],
      explanation: `The plan needs ${NUMBER[N]} stations. For each unit, ${N} × ${sec} = ${N * sec} seconds are paid for and ${content} are used: ${toDecimals(e, 1)}%.`,
      answer: e,
      errors: [
        N > low ? err((100 * content) / (low * sec), 'Used the lowest number of stations.', `By the rule the plan needs ${NUMBER[N]} stations, not ${NUMBER[low]}.`, true) : err(100 - e, 'Gave the balance delay.', 'Efficiency is the share of the paid time that is used.', true),
        err(100 - e, 'Gave the balance delay.', 'Efficiency is the share of the paid time that is used.'),
        err((100 * content) / ((N + 1) * sec), 'Opened one station too many.', `The plan is ${stationsText(plan)}.`),
        err((100 * content) / (7 * sec), 'Gave each task a station of its own.', 'Several tasks can share a station.'),
        err((100 * content) / (N * Math.max(...plan.map((s) => s.work))), 'Took the slowest station for the cycle time.', `The line is to bring out ${hourly} an hour, so the belt moves every ${sec} seconds.`),
      ],
    };
  },
  check: (q) => {
    const tasks = readTasks(q);
    const sec = 3600 / grab(q, /line for (\d+) /);
    return (100 * sum(tasks.map((t) => t.time))) / (byRule(tasks, sec).length * sec);
  },
});

// ---------------------------------------------------------------- c6: idle time and its cost

const idleTime = figureTemplate({
  id: 'T19.idle-seconds-for-a-unit',
  conceptId: 'c6',
  difficulty: 'medium',
  format: WHOLE,
  build(rng) {
    const l = pickLine(rng);
    const { loads, sec } = loadsOf(rng);
    const n = loads.length;
    const idle = n * sec - sum(loads);
    if (idle < 5) return null;
    const low = Math.min(...loads);
    return {
      text: `The table shows the work of the stations of ${l.firm}. How many seconds are the workers idle for each unit, all stations together?`,
      tables: [stationTable(loads)],
      conventions: [PACE, 'Each station has one worker.'],
      hints: ['Compare each station with the slowest one.'],
      working: [{ title: 'Cycle time', text: `the slowest station: ${sec} seconds` }, { title: 'Idle time', text: `${loads.map((x) => sec - x).join(' + ')} = ${idle} seconds` }],
      explanation: `Each station has ${sec} seconds for a unit. Together the ${NUMBER[n]} stations lose ${idle} seconds.`,
      answer: idle,
      errors: [
        err(sec - low, 'Took only the station with the least work.', 'All stations that are quicker than the slowest one lose time.', true),
        err(sum(loads.map((x) => x - low)), 'Compared each station with the quickest one.', 'The slowest station sets the cycle.'),
        err(idle / n, 'Gave the average for a station.', 'The question asks for all stations together.'),
        err(idle + sec, 'Counted the slowest station as idle too.', 'It works for the whole cycle.'),
        err(idle - (sec - low), 'Left out the station with the least work.', 'Its idle time is the longest.'),
        err(sec, 'Gave the cycle time.', 'Idle time is the part of the cycle that a station does not need.'),
      ],
    };
  },
  check: (q) => sum(cells(q).map((x) => Math.max(...cells(q)) - x)),
});

const labour = figureTemplate({
  id: 'T19.labour-cost-of-a-unit',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const l = pickLine(rng);
    const [sec, hourly] = rng.pick(CYCLES);
    const n = rng.int(4, 8);
    const pay = rng.step(90, 270, 5);
    const cost = (n * pay) / hourly;
    const content = Math.round(n * sec * (rng.int(68, 92) / 100));
    if (!Number.isInteger(cost) || cost < 6) return null;
    return {
      text: `The line of ${l.firm} has ${NUMBER[n]} stations with one worker each and brings out ${hourly} ${l.goods} an hour. All tasks on one unit take ${content} seconds together. A worker is paid ${rupees(pay)} an hour. What do the wages for one unit come to?`,
      conventions: ['The workers are paid for the whole time in which the line runs.'],
      hints: ['What is paid in an hour, and how many units come out in this hour?'],
      working: [{ title: 'Wages of an hour', text: `${n} × ${rupees(pay)} = ${rupees(n * pay)}` }, { title: 'For one unit', text: `${rupees(n * pay)} ÷ ${hourly} = ${rupees(cost)}` }],
      explanation: `In an hour, ${rupees(n * pay)} are paid for ${hourly} units: ${rupees(cost)} for each. Idle time is in this figure, since it is paid like work.`,
      answer: cost,
      errors: [
        err((content * pay) / 3600, 'Paid only for the seconds of work.', `The idle time of the line is paid too: ${n * sec} seconds for each unit, not ${content}.`, true),
        err((n * pay) / sec, 'Divided the wages of an hour by the cycle time.', `The hour brings out ${hourly} units.`),
        err(((n + 1) * pay) / hourly, 'Counted one worker too many.', `The line has ${NUMBER[n]} stations.`),
        err(((n - 1) * pay) / hourly, 'Counted one worker too few.', `The line has ${NUMBER[n]} stations.`),
        err(cost + (content * pay) / 3600, 'Added the seconds of work to the wages of the line.', 'The wages of the line pay for the work already.'),
      ],
    };
  },
  check: (q) => {
    const n = NUMBER.indexOf(/has (\w+) stations/.exec(q.prompt.text)?.[1] as 'three');
    return (n * (3600 / grab(q, /brings out (\d+) /)) * (amounts(q)[0] ?? NaN)) / 3600;
  },
});

const idleCost = figureTemplate({
  id: 'T19.wages-for-idle-time',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const l = pickLine(rng);
    const { loads, sec, hourly } = loadsOf(rng);
    const n = loads.length;
    const idle = n * sec - sum(loads);
    const pay = rng.step(90, 240, 10);
    const units = hourly * rng.pick([5, 6, 8] as const);
    const hours = units / hourly;
    const answer = (idle * units * pay) / 3600;
    if (idle < 6 || Math.abs(answer - Math.round(answer)) > 1e-9) return null;
    return {
      text: `The table shows the work of the stations of ${l.firm}. Each station has one worker at ${rupees(pay)} an hour. The line makes ${count(units)} ${l.goods} in a day. What do the idle times cost in wages in a day?`,
      tables: [stationTable(loads)],
      conventions: [PACE],
      hints: ['How many seconds are lost on one unit, and how many on all units of the day?'],
      working: [
        { title: 'Idle for a unit', text: `${loads.map((x) => sec - x).join(' + ')} = ${idle} seconds` },
        { title: 'Idle in a day', text: `${idle} × ${count(units)} ÷ 3,600 = ${Math.round(((idle * units) / 3600) * 100) / 100} ${idle * units === 3600 ? 'hour' : 'hours'}` },
        { title: 'Wages', text: `× ${rupees(pay)} = ${rupees(answer)}` },
      ],
      explanation: `The line runs for ${hours} hours, and ${NUMBER[n]} workers are paid ${rupees(n * hours * pay)}. ${rupees(answer)} of this is for time without work.`,
      answer,
      errors: [
        err(((sec - Math.min(...loads)) * units * pay) / 3600, 'Counted only the station with the least work.', 'All stations that are quicker than the slowest one lose time.', true),
        err((sum(loads) * units * pay) / 3600, 'Gave the wages for the time with work.', 'The question asks for the idle time.'),
        err(n * hours * pay, 'Gave all wages of the day.', `Only ${idle} of ${n * sec} seconds are idle.`),
        err(answer / n, 'Divided by the number of stations.', 'The idle seconds of all stations are paid for.'),
        err((sum(loads.map((x) => x - Math.min(...loads))) * units * pay) / 3600, 'Compared each station with the quickest one.', 'The slowest station sets the cycle.'),
      ],
    };
  },
  check: (q) => {
    const loads = cells(q);
    const units = grab(q, /makes ([\d,]+) /);
    const paidHours = (Math.max(...loads) * units) / 3600;
    return (amounts(q)[0] ?? NaN) * (loads.length * paidHours - (sum(loads) * units) / 3600);
  },
});

// ---------------------------------------------------------------- c7: the slowest station

const parallel = figureTemplate({
  id: 'T19.places-side-by-side',
  conceptId: 'c7',
  difficulty: 'medium',
  format: WHOLE,
  build(rng) {
    const l = pickLine(rng);
    const [sec, hourly] = rng.pick(CYCLES);
    const n = rng.int(2, 6);
    const task = Math.round(sec * (n - 1 + rng.int(10, 95) / 100));
    if (Math.ceil(task / sec) !== n) return null;
    return {
      text: `One task at ${l.firm} takes ${task} seconds and cannot be split or speeded up. The line must bring out ${hourly} ${l.goods} an hour. How many equal places side by side are needed for this task?`,
      conventions: ['Each place works on a unit of its own from start to end.'],
      hints: ['How many units can one place finish in an hour?'],
      working: [{ title: 'Cycle time', text: `3,600 ÷ ${hourly} = ${sec} seconds` }, { title: 'Places', text: `${task} ÷ ${sec} = ${toDecimals(task / sec, 2)}, rounded up: ${n}` }],
      explanation: `A unit is due every ${sec} seconds, and one place is busy with a unit for ${task}. With ${NUMBER[n]} places, one becomes free every ${String(Math.round((10 * task) / n) / 10)} seconds on average, and this is quick enough.`,
      answer: n,
      errors: [
        err(n - 1, 'Rounded down.', `With ${NUMBER[n - 1]} ${n === 2 ? 'place, one is free only' : 'places, one becomes free only'} every ${String(Math.round((10 * task) / (n - 1)) / 10)} seconds.`, true),
        err(n + 1, 'Added one more place after rounding up.', `${cap(NUMBER[n] as string)} places are enough.`),
        ...(sec === 60 ? [] : [err(Math.ceil(task / 60), 'Took a cycle of 60 seconds.', `At ${hourly} an hour, a unit is due every ${sec} seconds.`)]),
        err(Math.ceil(hourly / task), 'Divided the output by the seconds of the task.', 'Compare the time of the task with the cycle time.'),
        err(n + 2, 'Left a large reserve.', 'The question asks how many are needed.'),
      ],
    };
  },
  check: (q) => {
    const [task, hourly] = [grab(q, /takes (\d+) seconds/), grab(q, /bring out (\d+) /)];
    let n = 1;
    while (n * (3600 / task) < hourly - 1e-9) n++;
    return n;
  },
});

const moreOutput = figureTemplate({
  id: 'T19.output-gained-by-a-move',
  conceptId: 'c7',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const l = pickLine(rng);
    const nice = CYCLES.map(([s]) => s);
    const [after, before] = [rng.pick(nice), rng.pick([...nice, 100, 120])] as [number, number];
    if (before <= after || before - after > 32) return null;
    const n = rng.int(3, 5);
    const slow = rng.int(0, n - 1);
    let to = rng.int(0, n - 1);
    if (to === slow) to = (to + 1) % n;
    const other = Array.from({ length: n }, (_, i) => i).find((i) => i !== slow && i !== to) as number;
    // After the move, the pace is set by the old slowest station, by the one that takes the task, or by a third one.
    const who = rng.pick([slow, to, other]);
    const task = who === slow ? before - after : rng.int(before - after + 1, before - after + 12);
    const loads = Array.from({ length: n }, (_, i) =>
      i === slow ? before : i === to ? (who === to ? after - task : after - task - rng.int(1, 6)) : who === i ? after : after - rng.int(1, 9));
    if (Math.min(...loads) < after * 0.3 || task >= before / 2) return null;
    const next = loads.map((x, i) => (i === slow ? x - task : i === to ? x + task : x));
    if (Math.max(...next) !== after) return null;
    const hours = 8;
    const out = (s: number) => (hours * 3600) / s;
    const answer = out(after) - out(before);
    const naive = out(before - task) - out(before);
    return {
      text: `The table shows the work of the stations of ${l.firm}. A task of ${task} seconds is moved from station ${slow + 1} to station ${to + 1}. By how many units does the output of a day of ${hours} hours rise?`,
      tables: [stationTable(loads)],
      conventions: [PACE, 'The order of the tasks allows the move.'],
      hints: ['Write down the work of all stations after the move. Which one is the slowest now?'],
      working: [
        { title: 'Before', text: `slowest station ${before} seconds: 28,800 ÷ ${before} = ${count(out(before))}` },
        { title: 'After', text: `${next.join(', ')}; slowest ${after} seconds: 28,800 ÷ ${after} = ${count(out(after))}` },
        { title: 'Rise', text: `${count(out(after))} − ${count(out(before))} = ${count(answer)}` },
      ],
      explanation: `The cycle time falls from ${before} to ${after} seconds. ${who === slow ? `Station ${slow + 1} is still the slowest.` : `Station ${who + 1} is now the slowest.`} The output rises by ${count(answer)} units a day.`,
      answer,
      errors: [
        who === slow
          ? err((answer * before) / after, 'Worked out the rise from the new output.', `Take the difference of the two outputs: ${count(out(after))} − ${count(out(before))}.`, true)
          : err(naive, `Let station ${slow + 1} set the pace after the move.`, `Station ${who + 1} now needs ${after} seconds, more than any other.`, true),
        err((answer * before) / after, 'Set the seconds saved against the new cycle.', `Take the difference of the two outputs: ${count(out(after))} − ${count(out(before))}.`),
        err((answer * after) / before, 'Set the seconds saved against the old cycle.', `Take the difference of the two outputs: ${count(out(after))} − ${count(out(before))}.`),
        err(out(sum(next) / n) - out(before), 'Took the average of the stations after the move.', 'The slowest station sets the pace.'),
        err(answer / hours, 'Gave the rise in an hour.', `The day has ${hours} hours.`),
        err(out(after), 'Gave the new output.', 'The question asks for the rise.'),
      ],
    };
  },
  check: (q) => {
    const loads = cells(q);
    const [, task, from, to] = (/task of (\d+) seconds is moved from station (\d) to station (\d)/.exec(q.prompt.text) ?? []).map(Number) as [number, number, number, number];
    const old = 28_800 / Math.max(...loads);
    loads[from - 1] = at(loads, from - 1) - task;
    loads[to - 1] = at(loads, to - 1) + task;
    return 28_800 / Math.max(...loads) - old;
  },
});

export const figureTemplates: Template[] = [
  cycle, output, least, followers, allowed, nextTask, secondStation, stationsNeeded, eff, delay, effOfPlan, idleTime, labour, idleCost, parallel, moreOutput,
].map((t) => twoMarks(t as Template));
