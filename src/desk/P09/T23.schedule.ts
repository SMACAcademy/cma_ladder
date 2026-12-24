/** T23.d2: a small plan as project software shows it: dates from links, costs rolled up, a late task, and what is still missing. */
import { table } from '@/content/rich';
import { FROM_ZERO, LINKS, dates, endOf, linkText, readTasks, startWorking, type LinkType, type Task } from '@/generators/T/T23.plans';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, letter, rupeeCheck, timeCheck } from './T24.kit';
import { agrees, inr, pickFirm, step, unitsFor } from './kit';

const PLANS = [
  { aim: 'open a rooftop restaurant', phases: ['Design', 'Fitting out'], tasks: ['Measure the roof', 'Draw the plans', 'Build the kitchen', 'Lay the floor', 'Put in the lights'], who: ['Surveyor', 'Architect', 'Fitter', 'Mason', 'Electrician'] },
  { aim: 'start an online shop', phases: ['Concept', 'Building'], tasks: ['Ask the customers', 'Write the concept', 'Build the pages', 'Link the payments', 'Test the shop'], who: ['Interviewer', 'Consultant', 'Programmer', 'Engineer', 'Tester'] },
  { aim: 'plant a herb garden for visitors', phases: ['Preparation', 'Planting'], tasks: ['Test the soil', 'Plan the beds', 'Dig the beds', 'Lay the hoses', 'Set the herbs'], who: ['Chemist', 'Planner', 'Digger', 'Plumber', 'Gardener'] },
  { aim: 'make a film about its town', phases: ['Script', 'Shooting'], tasks: ['Search the archives', 'Write the scenes', 'Film the streets', 'Film the interviews', 'Cut the film'], who: ['Researcher', 'Writer', 'Camera operator', 'Reporter', 'Film editor'] },
  { aim: 'set up a repair workshop', phases: ['Preparation', 'Installation'], tasks: ['Choose the machines', 'Draw the layout', 'Pour the bases', 'Mount the machines', 'Test the machines'], who: ['Buyer', 'Engineer', 'Mason', 'Fitter', 'Tester'] },
] as const;

function build(rng: Rng): DeskSheet | null {
  const plan = rng.pick(PLANS);
  const types: LinkType[] = ['FS', rng.pick(['FS', 'SS']), rng.pick(['FS', 'FF']), rng.pick(['FS', 'FF'])];
  if (types.slice(1).every((t) => t === 'FS')) return null;
  // A and B make the first phase; C may overlap B; C, D and E pass every delay on.
  const tasks: Task[] = types.reduce<Task[]>((list, type, i) => {
    const lag = type === 'FS' ? rng.pick([0, 0, 1, 2]) : rng.int(1, 3);
    return [...list, { id: 'BCDE'.charAt(i), days: rng.int(3, 10), link: { to: 'ABCD'.charAt(i), type, lag } }];
  }, [{ id: 'A', days: rng.int(3, 8) }]);
  const at = dates(tasks);
  const of = (id: string) => at[id] as { start: number; finish: number };
  const c = tasks[2] as Task;
  const today = of('C').start + rng.int(2, c.days);
  const done = today - of('C').start - rng.int(1, 3);
  const end = endOf(tasks);
  if (Object.values(at).some((x) => x.start < 0) || of('E').finish !== end || done < 1 || of('B').finish > today || of('D').start < today || of('E').start < today) return null;
  const behind = today - of('C').start - done;
  const costs = tasks.map((t) => ({ ...t, rate: rng.int(4, 16) * 50 })).map((t) => ({ ...t, cost: t.days * 8 * t.rate }));
  const sumOf = (ids: string) => costs.filter((t) => ids.includes(t.id)).reduce((s, t) => s + t.cost, 0);
  const [one, two] = [sumOf('AB'), sumOf('CDE')];
  if (one === two) return null;
  const name = (i: number) => `${'ABCDE'.charAt(i)} ${plan.tasks[i]}`;
  const cName = plan.tasks[2];
  return {
    prompt: {
      text: `${pickFirm(rng)} wants to ${plan.aim} and types its plan into project software. A and B are the subtasks of the summary task “${plan.phases[0]}”, and C, D and E those of “${plan.phases[1]}”. One person works on each task for 8 hours a day.\n\n(a) Work out the start and the end of each task, and the end of the project.\n(b) What costs does the software show for the two summary tasks and for the project?\n(c) After ${today} days, it is reported that ${done} of the ${c.days} days of work on task C ${done === 1 ? 'is' : 'are'} done. A and B are finished. The rest goes on as planned. By how many days is C behind, and when will the project end now?\n(d) Name two questions of project planning that the software cannot answer for the firm.`,
      tables: [table(['Task', 'Person', 'Rate per hour', 'Days', 'Link'], costs.map((t, i) => [name(i), plan.who[i] as string, inr(t.rate), String(t.days), linkText(t)]), 'Tasks, people and links')],
    },
    conventions: [LINKS, FROM_ZERO],
    checkpoints: [
      timeCheck('end', 'End of the project as planned (days from the start)', end, 'Go down the list, and look at the letters of each link.'),
      rupeeCheck('one', `Cost of “${plan.phases[0]}”`, one, 'Hours × rate for each subtask, then add them up.'),
      rupeeCheck('two', `Cost of “${plan.phases[1]}”`, two, 'Hours × rate for each subtask, then add them up.'),
      rupeeCheck('total', 'Cost of the project', one + two, 'Costs roll up from the summary tasks to the project.', (o) => (o.one ?? 0) + (o.two ?? 0)),
      timeCheck('behind', 'Days by which C is behind', behind, 'How many days of work should be done by now?'),
      timeCheck('late', 'New end of the project (days from the start)', end + behind, 'What follows from C moves with it.', (o) => (o.end ?? 0) + (o.behind ?? 0)),
    ],
    answer: [
      { text: '**(a) Dates**', tables: [table(['Task', 'Link', 'Working', 'Start', 'End'], tasks.map((t, i) => [name(i), linkText(t), startWorking(t, at), String(of(t.id).start), String(of(t.id).finish)]), 'Dates (days from the start)')] },
      { text: `The last task ends after **${end} days**, and with it the project.` },
      { text: '**(b) Costs**', tables: [table(['Task', 'Hours', 'Working', 'Cost'], [
        ...costs.slice(0, 2).map((t, i) => [name(i), String(t.days * 8), `${t.days} × 8 × ${inr(t.rate)}`, inr(t.cost)]),
        [`**${plan.phases[0]}**`, String((costs[0]?.days ?? 0) * 8 + (costs[1]?.days ?? 0) * 8), 'Sum of A and B', `**${inr(one)}**`],
        ...costs.slice(2).map((t, i) => [name(i + 2), String(t.days * 8), `${t.days} × 8 × ${inr(t.rate)}`, inr(t.cost)]),
        [`**${plan.phases[1]}**`, String(costs.slice(2).reduce((s, t) => s + t.days * 8, 0)), 'Sum of C, D and E', `**${inr(two)}**`],
        ['**Project**', String(costs.reduce((s, t) => s + t.days * 8, 0)), 'Sum of both', `**${inr(one + two)}**`],
      ], 'Costs rolled up')] },
      { text: `**(c) The late task**\nC was to start after ${of('C').start} days. After ${today} days, ${today} − ${of('C').start} = ${today - of('C').start} days of its work should be done. Only ${done} ${done === 1 ? 'is' : 'are'}. So C is **${behind} ${behind === 1 ? 'day' : 'days'}** behind.\nIts link passes the delay on to D, and that of D passes it on to E. The project now ends after ${end} + ${behind} = **${end + behind} days**. The agreed end of ${end} days stays in the baseline, so that the delay can be seen.` },
      { text: `**(d) What the software cannot say**\nAny two of these:\n- Which tasks are needed at all? If one is forgotten, no bar shows it.\n- Why is the project done, and is it worth ${inr(one + two)}?\n- How good must the result be, and who judges it?\n- What could go wrong with “${cName}”, and what would the firm do then?` },
    ],
    guide: [
      step(1, 'Dates of tasks linked by FS: the start follows from the end of the other task'),
      step(1, 'Dates of tasks linked by SS or FF, read by the letters of the link'),
      step(1, `End of the project after ${end} days`),
      step(1, `Costs of the subtasks as hours × rate, with sums of ${inr(one)} and ${inr(two)}`),
      step(1, `Cost of the project of ${inr(one + two)}`),
      step(1, `C behind by ${behind}, and the end moved to ${end + behind}`),
      step(1, 'Two questions that people have to answer, such as scope, purpose, quality or risk'),
    ],
    watch: [
      'With FF, first find the end of the task, and only then its start.',
      'Work on C that is planned for later days is not late. Count only up to today.',
      'A summary task has no work of its own. It adds up its subtasks.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const tasks = readTasks({ prompt: s.prompt });
  const rate = (i: number) => Number((s.prompt.tables?.[0]?.rows[i]?.[2] ?? '').replace(/[^\d]/g, ''));
  const cost = tasks.map((t, i) => t.days * 8 * rate(i));
  const [today, done] = [grab(s, /After (\d+) days, it is reported/), grab(s, /reported that (\d+) of/)];
  const at = dates(tasks);
  const behind = today - (at[letter(s, /work on task ([A-E])/)]?.start ?? NaN) - done;
  // The delay is worked in by making the late task longer; those tied to its end move by themselves.
  const now = tasks.map((t) => (t.id === 'C' ? { ...t, days: t.days + behind } : t));
  const moved = dates(now);
  const shift = moved.C && at.C ? moved.C.finish - at.C.finish : 0;
  const late = endOf(tasks) + shift;
  const one = (cost[0] ?? 0) + (cost[1] ?? 0);
  const two = (cost[2] ?? 0) + (cost[3] ?? 0) + (cost[4] ?? 0);
  return agrees(s, { end: endOf(tasks), one, two, total: one + two, behind, late });
}

export const scheduleUnit = unitsFor('T23')(2, 'A plan in project software', 'Dates from links, costs rolled up, a late task and its effect, and what software cannot answer', { build, verify });
