/**
 * T23 figure templates: reading a bar chart, hours over capacity, dates from links, and costs from hours and rates.
 * Each `check` reads the printed table or text again.
 */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { COUNT, RUPEES, computedTextTemplate, err, figureTemplate, grab, readNumber, rupees, sum } from '../C/costing.shared';
import { TIMES, listed } from './T24.figures';
import { pickProject } from './T24.networks';
import { FILLED, FROM_ZERO, LINKS, MARKS, PLAIN, WEEKS, chart, dates, drawTasks, endOf, readChart, readTasks, startWorking, taskTable, type Bar, type Dated, type Task } from './T23.plans';

const names = (bars: readonly { id: string }[]) => listed(bars.map((b) => b.id));

// ---------------------------------------------------------------- c6: bar charts

const barsInAWeek = computedTextTemplate({
  id: 'T23.bars-in-a-week',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const weeks = WEEKS;
    const bars: Bar[] = Array.from({ length: 6 }, (_, i) => {
      const from = i === 0 ? 1 : rng.int(1, weeks - 1);
      return { id: 'ABCDEF'.charAt(i), from, to: Math.min(weeks, from + rng.int(1, 4)) };
    }).sort((a, b) => a.from - b.from || a.to - b.to).map((b, i) => ({ ...b, id: 'ABCDEF'.charAt(i) }));
    const k = rng.int(3, weeks - 2);
    const on = bars.filter((b) => b.from <= k && b.to >= k);
    const started = bars.filter((b) => b.from <= k);
    const starting = bars.filter((b) => b.from === k);
    const strict = on.filter((b) => b.to > k);
    const next = bars.filter((b) => b.from <= k + 1 && b.to >= k + 1);
    const before = bars.filter((b) => b.from <= k - 1 && b.to >= k - 1);
    if (on.length < 2 || on.length > 3 || !bars.some((b) => b.to === weeks)) return null;
    const errors = [
      err(names(started), `Counted everything that has begun by week ${k}.`, `Some of these bars have already ended.`, true),
      ...(strict.length > 0 ? [err(names(strict), `Left out work that ends with week ${k}.`, 'A bar that covers the week belongs to it, even if it ends there.')] : []),
      ...(starting.length > 0 ? [err(names(starting), `Took only what begins in week ${k}.`, 'Work that began earlier and is not finished goes on too.')] : []),
      err(names(before), `Read the column of week ${k - 1}.`, `Look at the column with the number ${k}.`),
      err(names(next), `Read the column of week ${k + 1}.`, `Look at the column with the number ${k}.`),
    ];
    const seen = new Set([names(on)]);
    const usable = errors.filter((e) => e.value !== '' && !seen.has(e.value) && seen.add(e.value));
    if (usable.length < 3 || !usable[0]?.key) return null;
    return {
      text: `The bar chart shows the plan of a project to ${pickProject(rng)}. On which activities is work planned in **week ${k}**?`,
      tables: [chart(bars, weeks, 'Bar chart by weeks')],
      conventions: [PLAIN],
      hints: [`Go down the column of week ${k}.`],
      working: [{ title: `Column ${k}`, text: `W stands in the lines of ${names(on)}. ${bars.filter((b) => b.to < k).length > 0 ? `Already over: ${names(bars.filter((b) => b.to < k))}. ` : ''}${bars.some((b) => b.from > k) ? `Not yet begun: ${names(bars.filter((b) => b.from > k))}.` : ''}`.trim() }],
      explanation: `In week ${k}, the bars of ${names(on)} have begun and not yet ended.`,
      correct: names(on),
      errors: usable.slice(0, 3),
    };
  },
  check: (q) => {
    const k = grab(q, /\*\*week (\d+)\*\*/);
    return listed((q.prompt.tables?.[0]?.rows ?? []).filter((r) => r[k] !== MARKS.none).map((r) => r[0] as string));
  },
});

const late = (b: Bar, k: number) => Math.max(0, Math.min(b.to, k) - b.from + 1) - (b.done ?? 0);
const weeksText = (n: number) => `${n} ${n === 1 ? 'week' : 'weeks'}`;
const furthestBehind = computedTextTemplate({
  id: 'T23.furthest-behind',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [weeks, k] = [WEEKS, rng.int(4, 6)];
    const long = (from: number, atLeast: number) => Math.min(weeks, from + rng.int(atLeast, 5));
    const [p, r, s, t] = [rng.int(1, 3), rng.int(1, 3), rng.int(2, 4), rng.int(k, k + 1)];
    const plan = [
      { from: p, to: long(p, 3) },
      { from: r, to: long(r, 3) },
      { from: s, to: long(s, 4) },
      { from: t, to: long(t, 3) },
    ];
    const due = plan.map((b) => Math.max(0, Math.min(b.to, k) - b.from + 1));
    const behind = [rng.int(2, 3), 1, rng.pick([0, 0, -1]), 0];
    const bars = rng.shuffle(plan.map((b, i) => ({ ...b, id: '', done: (due[i] as number) - (behind[i] as number), main: i === 0 }))).map((b, i) => ({ ...b, id: 'KLMN'.charAt(i) }));
    if (bars.some((b) => b.done < 0 || b.done > b.to - b.from + 1) || !bars.some((b) => b.to === weeks)) return null;
    const main = bars.find((b) => b.main) as (typeof bars)[number];
    const left = (b: Bar) => b.to - b.from + 1 - (b.done ?? 0);
    const others = bars.filter((b) => !b.main);
    const most = [...others].sort((a, b) => left(b) - left(a))[0] as (typeof bars)[number];
    const least = [...others].sort((a, b) => (a.done ?? 0) - (b.done ?? 0))[0] as (typeof bars)[number];
    const second = others.find((b) => late(b, k) === 1) as (typeof bars)[number];
    const say = (b: Bar, n: number) => `${b.id}, by ${weeksText(n)}`;
    const all = [
      ...(left(most) > left(main) ? [err(say(most, left(most)), 'Looked for the most work that is still to be done.', `Much of this work is not due yet. Compare the work done with the weeks up to week ${k}.`, true as const)] : [err(say(main, left(main)), 'Counted all the work that is still to be done.', `Weeks after week ${k} are not due yet.`, true as const)]),
      err(say(second, late(second, k)), 'Stopped at the first activity that is behind.', 'Another one is further behind.'),
      err(say(main, left(main)), 'Counted all the work that is still to be done.', `Weeks after week ${k} are not due yet.`),
      ...(main.from > 1 ? [err(say(main, k - main.done), 'Counted from the first week of the project.', `Its bar begins only in week ${main.from}.`)] : []),
      ...(main.to > k ? [err(say(main, late(main, k) + 1), 'Counted the next week as well.', `The report was made at the end of week ${k}.`)] : []),
      err(say(least, Math.max(1, k - (least.done ?? 0))), 'Counted from the first week of the project.', 'An activity cannot be behind before its bar has begun.'),
    ];
    const seen = new Set([say(main, late(main, k))]);
    const usable = all.filter((e) => !seen.has(e.value) && seen.add(e.value));
    if (usable.length < 3 || !usable[0]?.key) return null;
    return {
      text: `The bar chart shows a project to ${pickProject(rng)}, with the progress reported at the **end of week ${k}**. Which activity is furthest behind its plan, and by how much?`,
      tables: [chart(bars, weeks, 'Plan and progress')],
      conventions: [FILLED],
      hints: [`Up to week ${k}, every planned week should show a D. Where does a T stand instead?`],
      working: bars.map((b) => {
        const d = Math.max(0, Math.min(b.to, k) - b.from + 1);
        const l = late(b, k);
        return { title: b.id, text: `Due by the end of week ${k}: ${weeksText(d)}. Done: ${b.done}. ${l > 0 ? `Behind by ${l}.` : l < 0 ? `Ahead by ${-l}.` : 'On time.'}` };
      }),
      explanation: `${main.id} is furthest behind: by the end of week ${k}, ${weeksText(late(main, k) + main.done)} of its work ${late(main, k) + main.done === 1 ? 'was' : 'were'} due and ${main.done === 0 ? 'none' : main.done} ${main.done === 1 || main.done === 0 ? 'is' : 'are'} done. Work planned for later weeks does not count as late.`,
      correct: say(main, late(main, k)),
      errors: usable.slice(0, 3),
    };
  },
  check: (q) => {
    const k = grab(q, /end of week (\d+)/);
    const worst = readChart(q).sort((a, b) => late(b, k) - late(a, k))[0] as Bar;
    return `${worst.id}, by ${weeksText(late(worst, k))}`;
  },
});

const CENTRES = [['Cutting', 'Welding', 'Painting'], ['Weaving', 'Dyeing', 'Sewing'], ['Turning', 'Drilling', 'Grinding'], ['Printing', 'Folding', 'Binding'], ['Sawing', 'Planing', 'Polishing']] as const;
const overCapacity = figureTemplate({
  id: 'T23.hours-over-capacity',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const centres = rng.pick(CENTRES);
    const rows = centres.map((name) => ({ name, cap: rng.int(8, 20) * 10, load: [] as number[] }));
    // Two or three cells are too full; the others leave room.
    const full = new Set(rng.shuffle(Array.from({ length: 12 }, (_, i) => i)).slice(0, rng.int(2, 3)));
    rows.forEach((r, i) => { for (let w = 0; w < 4; w += 1) r.load.push(r.cap + (full.has(i * 4 + w) ? rng.int(2, 8) : -rng.int(0, 5)) * 5); });
    const gaps = rows.flatMap((r) => r.load.map((h) => h - r.cap));
    const over = gaps.filter((g) => g > 0);
    const answer = sum(over);
    const room = -sum(gaps.filter((g) => g < 0));
    const byCentre = sum(rows.map((r) => Math.max(0, sum(r.load) - 4 * r.cap)));
    const loads = sum(rows.filter((r) => r.load.some((h) => h > r.cap)).flatMap((r) => r.load.filter((h) => h > r.cap)));
    if (room === answer || Math.abs(answer - room) === answer) return null;
    return {
      text: 'The load chart shows the hours of work planned for three work centres, week by week. How many hours in all have to be moved away or worked as overtime, since they are more than the centre can do in that week?',
      tables: [table(['Work centre', 'Hours it can do a week', 'Week 1', 'Week 2', 'Week 3', 'Week 4'], rows.map((r) => [r.name, String(r.cap), ...r.load.map(String)]), 'Load chart (hours)')],
      conventions: ['Free hours of other weeks or centres are not taken into account here.'],
      hints: ['Compare each cell with the hours that its centre can do in a week.'],
      working: [...rows.map((r) => ({ title: r.name, text: r.load.some((h) => h > r.cap) ? r.load.flatMap((h, w) => (h > r.cap ? [`week ${w + 1}: ${h} − ${r.cap} = ${h - r.cap}`] : [])).join('; ') : 'No week is too full.' })), { title: 'Together', text: `${over.join(' + ')} = ${answer}` }],
      explanation: `Only the cells above the capacity count, each by its excess: ${over.join(' + ')} = ${answer} hours.`,
      answer,
      errors: [
        err(Math.abs(answer - room), 'Gave the difference between the excess and the free hours.', 'The question asks for the excess alone. A free hour in week 1 does not help in week 3 by itself.', true),
        err(byCentre, 'Compared the four weeks together with the capacity of four weeks.', 'A full week is not made better by an empty one, unless the work is moved.'),
        err(Math.max(...over), 'Took the fullest cell only.', 'Other cells are too full as well.'),
        err(room, 'Added up the free hours.', 'These are the hours that could still be filled.'),
        err(answer + room, 'Added all gaps, whether over or under.', 'Free hours do not have to be moved.'),
        err(loads, 'Gave all hours of the weeks that are too full.', 'Only the part above the capacity has to go.'),
      ],
    };
  },
  check: (q) => sum((q.prompt.tables?.[0]?.rows ?? []).flatMap((r) => r.slice(2).map((h) => Math.max(0, Number(h) - Number(r[1]))))),
});

// ---------------------------------------------------------------- c7: links

const PAIRS = [['dig the trench', 'lay the pipes'], ['write the texts', 'draw the pictures'], ['build the shelves', 'sort the books'], ['put up the walls', 'pull the cables'], ['plough the field', 'lay the hoses'], ['install the servers', 'train the users'], ['clear the site', 'mark out the plots']] as const;
const startFromLink = figureTemplate({
  id: 'T23.start-from-a-link',
  conceptId: 'c7',
  difficulty: 'medium',
  format: TIMES,
  build(rng) {
    const [first, second] = rng.pick(PAIRS);
    const type = rng.pick(['FS', 'SS', 'FF'] as const);
    const [s, a, b, lag] = [rng.int(3, 15), rng.int(6, 16), rng.int(3, 12), rng.int(2, 5)];
    const link = (t: 'FS' | 'SS' | 'FF', l: number) => (t === 'FS' ? s + a + l : t === 'SS' ? s + l : s + a + l - b);
    const answer = link(type, lag);
    if (link('FF', lag) <= 0 || new Set([link('FS', lag), link('SS', lag), link('FF', lag)]).size < 3) return null;
    const words = { FS: 'finish to start', SS: 'start to start', FF: 'finish to finish' };
    const slip = {
      FS: err(link('FS', lag), 'Read the link as finish to start.', type === 'SS' ? 'The second task waits for the start of the first, not for its end.' : 'The link ties the two ends. The second task may start before the first is over.', true as const),
      SS: err(link('SS', lag), 'Read the link as start to start.', 'The first letter of the link is F: the end of the first task counts.', type === 'FS' ? true as const : undefined),
      FF: err(link('FF', lag), 'Read the link as finish to finish.', 'The second letter of the link is S: it gives the start of the second task.'),
    };
    return {
      text: `In project software, the first task “${first}” starts after ${s} days and takes ${a} days. The second task “${second}” takes ${b} days. The link from the first to the second is **${type} + ${lag} days** (${words[type]}, ${lag} days later). After how many days does the second task start, if it starts as early as the link allows?`,
      conventions: [FROM_ZERO],
      hints: ['Which point of the first task counts, and which point of the second does the link give?'],
      working: [
        { title: 'First task', text: `Starts at ${s}, ends at ${s} + ${a} = ${s + a}` },
        ...(type === 'FF'
          ? [{ title: 'End of the second task', text: `${s + a} + ${lag} = ${s + a + lag}` }, { title: 'Its start', text: `${s + a + lag} − ${b} = ${answer}` }]
          : [{ title: 'Start of the second task', text: `${type === 'FS' ? s + a : s} + ${lag} = ${answer}` }]),
      ],
      explanation: { FS: 'With FS, the end of the first task sets the start of the second.', SS: 'With SS, the start of the first task sets the start of the second.', FF: 'With FF, the end of the first task sets the end of the second. Its start follows by taking off its own time.' }[type] + ` It starts after ${answer} days.`,
      answer,
      errors: [
        ...(['FS', 'SS', 'FF'] as const).filter((t) => t !== type).map((t) => slip[t]),
        err(link(type, 0), 'Left out the days of waiting.', `The link says ${lag} days later.`),
        ...(type === 'FF' ? [err(s + a + lag, 'Gave the end of the second task.', `Take off the ${b} days that it needs.`)] : [err(answer + b, 'Gave the end of the second task.', 'The question asks for its start.')]),
      ],
    };
  },
  check: (q) => {
    const [s, a, b, lag] = [grab(q, /starts after (\d+)/), grab(q, /and takes (\d+)/), grab(q, /” takes (\d+)/), grab(q, /\+ (\d+) days\*\*/)];
    const type = (/\*\*(FS|SS|FF)/.exec(q.prompt.text)?.[1] ?? 'SF') as 'FS';
    return dates([{ id: 'X', days: s }, { id: 'A', days: a, link: { to: 'X', type: 'FS', lag: 0 } }, { id: 'B', days: b, link: { to: 'A', type, lag } }]).B?.start ?? NaN;
  },
});

const endOfPlan = figureTemplate({
  id: 'T23.end-of-a-linked-plan',
  conceptId: 'c7',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const tasks = drawTasks(rng, 4);
    if (!tasks) return null;
    const kinds = new Set(tasks.flatMap((t) => (t.link ? [t.link.type] : [])));
    if (kinds.size < 2) return null;
    const at = dates(tasks);
    const answer = endOf(tasks);
    const change = (f: (l: NonNullable<Task['link']>) => NonNullable<Task['link']>) => endOf(tasks.map((t) => (t.link ? { ...t, link: f(t.link) } : t)));
    const last = tasks[3] as Task;
    return {
      text: `A project to ${pickProject(rng)} is typed into project software with these tasks and links. After how many days does it end?`,
      tables: [taskTable(tasks)],
      conventions: [LINKS, FROM_ZERO],
      hints: ['Go down the list. For each task, note its start and its end.'],
      working: tasks.map((t) => ({ title: `Task ${t.id}`, text: startWorking(t, at) })),
      explanation: `The project ends when all its tasks are finished. ${last.id} is the last one, after ${answer} days. SS and FF let tasks run side by side.`,
      answer,
      errors: [
        err(change((l) => ({ ...l, type: 'FS' })), 'Took all links as finish to start.', 'With SS and FF, tasks run side by side.', true),
        err(change((l) => ({ ...l, lag: 0 })), 'Left out the days of waiting.', '“+ 2” means two days later.'),
        err(change((l) => ({ ...l, type: l.type === 'FF' ? 'SS' : l.type })), 'Took FF for SS.', 'FF ties the end of the task to the end of the other.'),
        err(change((l) => ({ ...l, type: l.type === 'SS' ? 'FF' : l.type })), 'Took SS for FF.', 'SS ties the start of the task to the start of the other.'),
        err((at[last.id] as Dated).start, 'Gave the start of the last task.', 'The project ends with the end of the last task.'),
        err(sum(tasks.map((t) => t.days)), 'Added the days of all tasks.', 'That would be right only if they came one after another without waiting.'),
      ],
    };
  },
  check: (q) => endOf(readTasks(q)),
});

// ---------------------------------------------------------------- c7: work, people and costs

const JOBS = [['design the pages', 'Designer', 'Programmer'], ['wire the hall', 'Electrician', 'Helper'], ['test the pump', 'Engineer', 'Fitter'], ['lay the tiles', 'Mason', 'Helper'], ['translate the manual', 'Translator', 'Editor'], ['survey the land', 'Surveyor', 'Assistant']] as const;
const costOfTask = figureTemplate({
  id: 'T23.cost-of-a-task',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [task, one, two] = rng.pick(JOBS);
    const [h1, h2] = [rng.int(2, 9) * 8, rng.int(1, 8) * 8];
    const [r1, r2] = [rng.int(8, 20) * 50, rng.int(3, 9) * 50];
    if (h1 === h2 || r1 <= r2) return null;
    const answer = h1 * r1 + h2 * r2;
    return {
      text: `In project software, two people are assigned to the task “${task}”. What cost does the software show for the task?`,
      tables: [table(['Resource', 'Work (hours)', 'Rate per hour'], [[one, String(h1), rupees(r1)], [two, String(h2), rupees(r2)]], 'Assignments')],
      hints: ['Cost = work × rate, for each person.'],
      working: [{ title: one, text: `${h1} × ${rupees(r1)} = ${rupees(h1 * r1)}` }, { title: two, text: `${h2} × ${rupees(r2)} = ${rupees(h2 * r2)}` }, { title: 'Task', text: `${rupees(h1 * r1)} + ${rupees(h2 * r2)} = ${rupees(answer)}` }],
      explanation: `The hours of each person are multiplied by the rate of that person. Together the task costs ${rupees(answer)}.`,
      answer,
      errors: [
        err((h1 + h2) * r1, 'Used the higher rate for all hours.', 'Each person has a rate of their own.', true),
        err(h1 * r2 + h2 * r1, 'Mixed up the two rates.', 'The rate stands in the row of the person.'),
        err(h1 * r1, 'Left out the second person.', 'All people on the task are paid.'),
        err((h1 + h2) * (r1 + r2), 'Multiplied all hours by both rates together.', 'Then each person would be paid for the hours of the other as well.'),
        err(((h1 + h2) * (r1 + r2)) / 2, 'Used the average of the rates.', 'That is right only if both work the same hours.'),
      ],
    };
  },
  check: (q) => sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => readNumber(r[1]) * readNumber(r[2]))),
});

const OUTLINES = [
  [['Design', ['Sketch the rooms', 'Draw the plans']], ['Building', ['Raise the walls', 'Fit the windows', 'Paint']]],
  [['Preparation', ['Choose the crops', 'Test the soil']], ['Planting', ['Dig the beds', 'Lay the hoses', 'Set the plants']]],
  [['Concept', ['Ask the customers', 'Write the outline']], ['Programming', ['Build the pages', 'Link the payments', 'Test']]],
  [['Script', ['Do the research', 'Write the scenes']], ['Shooting', ['Hire the crew', 'Film', 'Cut the film']]],
] as const;
const summaryCost = figureTemplate({
  id: 'T23.cost-on-the-summary-line',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const phases = rng.pick(OUTLINES).map(([name, tasks], p) => ({ name, tasks: tasks.map((t, i) => ({ no: `${p + 1}.${i + 1}`, name: t, hours: rng.int(2, 9) * 8, rate: rng.int(4, 14) * 50 })) }));
    const at = rng.int(0, 1);
    const phase = phases[at] as (typeof phases)[number];
    const other = phases[1 - at] as (typeof phases)[number];
    const cost = (ts: typeof phase.tasks) => sum(ts.map((t) => t.hours * t.rate));
    const answer = cost(phase.tasks);
    const hours = sum(phase.tasks.map((t) => t.hours));
    const dearest = Math.max(...phase.tasks.map((t) => t.hours * t.rate));
    const mean = sum(phase.tasks.map((t) => t.rate)) / phase.tasks.length;
    if (cost(other.tasks) === answer || !Number.isInteger(hours * mean)) return null;
    return {
      text: `A plan in project software has two summary tasks. Their costs are worked out from the subtasks. What cost does the line **${at + 1} ${phase.name}** show?`,
      tables: [table(['No.', 'Task', 'Work (hours)', 'Rate per hour'], phases.flatMap((p, i) => [[String(i + 1), p.name, '(sum)', '(sum)'], ...p.tasks.map((t) => [t.no, t.name, String(t.hours), rupees(t.rate)])]), 'Outline of the project')],
      conventions: ['One person works on each subtask. The numbers show the outline: 1.1 and 1.2 are subtasks of 1.'],
      hints: ['Which lines are subtasks of this summary task?'],
      working: [...phase.tasks.map((t) => ({ title: `${t.no} ${t.name}`, text: `${t.hours} × ${rupees(t.rate)} = ${rupees(t.hours * t.rate)}` })), { title: 'Summary task', text: `${phase.tasks.map((t) => rupees(t.hours * t.rate)).join(' + ')} = ${rupees(answer)}` }],
      explanation: `A summary task adds up the costs of its subtasks, here ${phase.tasks.map((t) => t.no).join(', ')}: ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer + cost(other.tasks), 'Added up the whole project.', `The subtasks of ${2 - at} belong to the other summary task.`, true),
        err(dearest, 'Took the dearest subtask only.', 'All subtasks are added up.'),
        err(hours * mean, 'Multiplied all hours by the average rate.', 'The hours are not the same for all rates. Work line by line.'),
        err(cost(other.tasks), 'Took the other summary task.', 'The first digit of the number shows to which one a subtask belongs.'),
        err(answer - (phase.tasks.at(-1)?.hours ?? 0) * (phase.tasks.at(-1)?.rate ?? 0), 'Left out the last subtask.', 'All lines with this first digit count.'),
      ],
    };
  },
  check: (q) => {
    const no = /\*\*(\d) /.exec(q.prompt.text)?.[1] ?? '';
    return sum((q.prompt.tables?.[0]?.rows ?? []).filter((r) => r[0]?.startsWith(`${no}.`)).map((r) => readNumber(r[2]) * readNumber(r[3])));
  },
});

const secondPerson = figureTemplate({
  id: 'T23.second-person',
  conceptId: 'c7',
  difficulty: 'complex',
  format: TIMES,
  build(rng) {
    const [task] = rng.pick(JOBS);
    const half = rng.bool();
    const a = rng.int(2, 7);
    const b = half ? rng.int(1, 5) * 2 : rng.int(2, 9);
    const daily = half ? 12 : 16;
    const work = 8 * a + daily * b;
    if (a === b) return null;
    const answer = a + b;
    const join = half ? 'joins for half of each day' : 'joins full time';
    return {
      text: `The task “${task}” is estimated at ${work} hours of work. One person starts on it and works 8 hours a day. After ${a} days a colleague ${join}. The hours of work stay the same. How many days does the whole task take?`,
      conventions: ['The software takes it that both can work side by side without getting in each other’s way.'],
      hints: ['How many hours are left when the colleague joins?'],
      working: [
        { title: 'Done by the first person alone', text: `${a} × 8 = ${8 * a} hours` },
        { title: 'Still to do', text: `${work} − ${8 * a} = ${work - 8 * a} hours` },
        { title: 'Both together', text: `8 + ${daily - 8} = ${daily} hours a day; ${work - 8 * a} ÷ ${daily} = ${b} days` },
        { title: 'Whole task', text: `${a} + ${b} = ${answer} days` },
      ],
      explanation: `The first ${8 * a} hours take ${a} days, the other ${daily * b} hours ${b} days. The task takes ${answer} days instead of ${work / 8}.`,
      answer,
      errors: [
        err(work / daily, 'Counted the colleague from the first day.', `In the first ${a} days, only 8 hours a day are worked.`, true),
        err(b, 'Gave only the days on which both work.', `The first ${a} days belong to the task too.`),
        err(a + work / daily, 'Forgot what was already done when the colleague came.', `Only ${work - 8 * a} hours are left then.`),
        err(work / 8, 'Left the colleague out.', 'From then on, more hours are worked each day.'),
        err(a + (work - 8 * a) / (half ? 16 : 24), half ? 'Took the colleague as full time.' : 'Took it that two colleagues join.', half ? 'Half a day is 4 hours.' : 'There are two people in all, with 16 hours a day.'),
      ],
    };
  },
  check: (q) => {
    // Day by day until the hours are used up.
    let left = grab(q, /estimated at (\d+)/);
    const [alone, extra] = [grab(q, /After (\d+) days/), /half of each day/.test(q.prompt.text) ? 4 : 8];
    let day = 0;
    while (left > 0 && day < 200) { day += 1; left -= day > alone ? 8 + extra : 8; }
    return left === 0 ? day : NaN;
  },
});

export const figureTemplates: Template[] = [costOfTask, barsInAWeek, startFromLink, summaryCost, furthestBehind, overCapacity, endOfPlan, secondPerson].map((t) => twoMarks(t) as unknown as Template);
