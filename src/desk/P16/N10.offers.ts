/** N10.d1, a whole question: conditions in words turned into a network with several dummies, four floats, and two offers that use the same float. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { FINISH_START, OVERLAPS, after, at, before, conditionLines, drawFrom, drawUntil, dummyLines, eventsTable, floatOf, floatsByChains, floatsTable, grab, jobPath, jobsOf, lengthOf, listed, longer, longestFirst, pathsTable, pickPlan, readConditions, rowOf, rupeeCheck, schedule, span, timeCheck } from './N10.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const COUNT = ['no dummy', 'one dummy', 'two dummies', 'three dummies'];
const days = (n: number) => span(n, 'days');
/** Independent float from the latest ends of the work before, and not from the latest time of the event. */
function independentByWork(jobs: ReturnType<typeof jobsOf>, id: string): number {
  const s = schedule(jobs);
  const r = rowOf(s, id);
  const ready = Math.max(0, ...jobs.filter((j) => at(jobs.filter((k) => k.id === id), 0).after.includes(j.id)).map((j) => rowOf(s, j.id).lf));
  return Math.max(0, r.ef + r.free - ready - r.time);
}

function build(rng: Rng): DeskSheet | null {
  const arrows = drawFrom(rng, OVERLAPS, 3, 14);
  const jobs = jobsOf(arrows);
  const end = lengthOf(jobs);
  const paths = longestFirst(jobs);
  if (at(paths, 0).t === at(paths, 1).t) return null;
  const good = jobs.filter((j) => { const f = floatOf(arrows, j.id); return f.free > 0 && f.interfering > 0; });
  if (good.length === 0) return null;
  const x = rng.pick(good).id;
  const f = floatOf(arrows, x);
  // Behind an event that only dummies reach, the times of the events can hide independent float. The words of part (d) must hold in both readings.
  if (f.independent !== independentByWork(jobs, x)) return null;
  const friends = jobs.filter((j) => j.id !== x && (before(jobs, x).includes(j.id) || before(jobs, j.id).includes(x)) && floatOf(arrows, j.id).total > 0).map((j) => j.id);
  if (friends.length === 0) return null;
  const y = rng.pick(friends);
  const [dx, dy] = [rng.int(2, Math.min(8, f.total + 1)), rng.int(2, Math.min(8, floatOf(arrows, y).total + 1))];
  const lateOf = (more: Record<string, number>) => lengthOf(longer(jobs, more)) - end;
  const late = [lateOf({ [x]: dx }), lateOf({ [y]: dy }), lateOf({ [x]: dx, [y]: dy })];
  if (at(late, 2) <= at(late, 0) + at(late, 1) || at(late, 0) + at(late, 1) > 1 || dx <= f.free) return null;
  const [p, sx, sy] = [rng.step(4000, 12000, 1000), rng.step(5000, 30000, 1000), rng.step(5000, 30000, 1000)];
  const nets = [sx - at(late, 0) * p, sy - at(late, 1) * p, sx + sy - at(late, 2) * p];
  const order = [0, ...nets].sort((a, b) => b - a);
  if (at(order, 0) - at(order, 1) < 2000 || at(order, 0) === 0) return null;
  const best = nets.indexOf(at(order, 0));
  const plan = pickPlan(rng);
  const lines = dummyLines(arrows);
  const names = [`Only ${x}`, `Only ${y}`, 'Both'];
  const money = (n: number) => (n < 0 ? `(${num(-n)})` : n === 0 ? 'Nil' : num(n));
  const pick = ['the offer for ' + x, 'the offer for ' + y, 'both offers'][best] as string;
  const crit = at(paths, 0);
  // By itself, one of the offers may end a day late, but never both.
  const slow = at(late, 0) > 0 ? 0 : 1;
  const alone = at(late, 0) + at(late, 1) === 0 ? 'By itself, each offer fits into it.' : `By itself, the offer for ${[x, y][slow]} makes the project ${days(at(late, slow))} late. The offer for ${[y, x][slow]} alone does not move the end.`;
  return {
    prompt: {
      text: `${plan.who} plans to ${plan.job}. The planner has written down how long each activity takes, and what has to wait for what:\n\n${conditionLines(jobs).join('\n')}\n\n(a) Write for each activity what it comes right after. How many dummies does a drawing with arrows need at least, and where?\n(b) Number the events, and find their earliest and latest times. How long does the project take, and which path is critical?\n(c) Find the total, free, independent and interfering float of every activity.\n(d) Say in words what the four floats of **${x}** mean for the manager.\n(e) The firm agrees with its client to hand over on the day found in (b). Each day after that costs ₹ ${num(p)}. Then two subcontractors write. The one for **${x}** would take ${inr(sx)} less if it may take ${days(dx)} longer. The one for **${y}** would take ${inr(sy)} less if it may take ${days(dy)} longer. Each offer can only be taken as a whole. Which offers should the firm take?`,
      tables: [{ head: ['Activity', 'Time (days)'], rows: jobs.map((j) => [j.id, String(j.time)]) }],
    },
    conventions: [FINISH_START, 'The project starts at time 0. Floats are worked out from the times of the events.', 'In part (e), all other work goes by the plan, and later work can be moved without cost.'],
    checkpoints: [
      timeCheck('end', 'Length of the project in days', end, 'The highest figure at the last event of the way forward.'),
      timeCheck('total', `Total float of ${x} in days`, f.total, 'Latest time at its end, less earliest time at its start, less its own time.'),
      timeCheck('free', `Free float of ${x} in days`, f.free, 'Use the earliest times at both ends.'),
      timeCheck('inter', `Interfering float of ${x} in days`, f.interfering, 'What is left of the total float without the free float.', (own) => (own.total ?? 0) - (own.free ?? 0)),
      timeCheck('late', 'Days late if both offers are taken', at(late, 2), 'List the paths again with both new times.'),
      rupeeCheck('cost', 'Cost of the late days if both offers are taken', at(late, 2) * p, 'Days late times the cost of one day.', (own) => (own.late ?? 0) * p),
    ],
    answer: [
      { text: `**(a) Conditions and dummies**\nThe drawing needs **${COUNT[lines.length]}**:\n${lines.map((l) => `- ${l}.`).join('\n')}\nEach is there because two activities share only a part of what they wait for${lines.some((l) => l.includes('otherwise')) ? ', or would share both events' : ''}. All other activities start straight from the event where the work before them ends.`, tables: [{ head: ['Activity', 'Comes right after'], rows: jobs.map((j) => [j.id, after(j)]) }] },
      { text: `**(b) Times of the events**\nForward, the highest figure counts where arrows meet. Back, the lowest figure counts where arrows part. Dummies count with a time of 0. The numbers below follow one possible drawing. The activities and their events stand in the table of part (c).\nThe project takes **${days(end)}**. The critical path is **${jobPath(crit.p)}**. The next longest is ${jobPath(at(paths, 1).p)} with ${days(at(paths, 1).t)}.`, tables: [eventsTable(arrows), pathsTable(jobs, 'days')] },
      { text: `**(c) Floats**\nTotal = latest end − earliest start − time. Free = earliest end − earliest start − time. Independent = earliest end − latest start − time, and never below 0. Interfering = total − free.`, tables: [floatsTable(arrows)] },
      { text: `**(d) What the floats of ${x} say**\n- Total float ${f.total}: ${x} can be ${days(f.total)} late before the project is late.\n- Free float ${f.free}: the first ${f.free === 1 ? 'day' : days(f.free)} of a delay ${f.free === 1 ? 'is' : 'are'} felt by nobody else.\n- Interfering float ${f.interfering}: the next ${f.interfering === 1 ? 'day moves' : `${days(f.interfering)} move`} later work, so its team has to be told.\n- Independent float ${f.independent}: ${f.independent === 0 ? 'if the work before ends as late as it may, no time to spare is safe from others' : `even if the work before ends as late as it may and later work starts early, ${days(f.independent)} ${f.independent === 1 ? 'remains' : 'remain'}`}.` },
      {
        text: `**(e) The two offers**\n${x} and ${y} lie on one path, so they draw on the same float. ${alone} With both, the longest path takes ${days(end + at(late, 2))}, so the project is **${days(at(late, 2))}** late. That costs ${at(late, 2)} × ${inr(p)} = **${inr(at(late, 2) * p)}**.\nThe firm should take **${pick}**, for a gain of **${inr(at(nets, best))}**. ${best === 2 ? 'The project is then late, but the two savings are worth more than the late days cost. The client must hear of the new date early.' : 'Taking both would use the same float twice.'}${best !== 2 && at(late, best) === 0 && (best === 1 ? dy > floatOf(arrows, y).free : dx > f.free) ? ` The end stays where it is, but later work has to move. Its team must be told.` : ''}${best !== 2 && at(late, best) > 0 ? ` The project is then ${days(at(late, best))} late. The saving is worth more than that, but the client must hear of the new date early.` : ''}`,
        tables: [{ caption: 'What each choice brings (₹)', head: ['Offers taken', 'Saved', 'Days late', 'Cost of late days', 'Gain'], rows: names.map((n, i) => [n, num([sx, sy, sx + sy][i] as number), String(at(late, i)), money(at(late, i) * p), i === best ? `**${money(at(nets, i))}**` : money(at(nets, i))]) }],
      },
    ],
    guide: [
      step(0.5, 'The conditions turned round: what each activity comes right after'),
      step(1, `${COUNT[lines.length]?.charAt(0).toUpperCase()}${COUNT[lines.length]?.slice(1)}, each in its place, and none that tells nothing new`),
      step(1, 'Earliest and latest times of all events'),
      step(0.5, `Length of ${days(end)} and the critical path ${jobPath(crit.p)}`),
      step(1, 'Table with the four floats of every activity'),
      step(1, `The floats of ${x} explained: who feels a delay, and from which day on`),
      step(0.5, `Seen that ${listed([x, y].sort())} share one path and its float`),
      step(0.5, `Both offers together: ${days(at(late, 2))} late`),
      step(1, `The choices compared in rupees, with ${pick} as the best`),
    ],
    watch: [
      'A dummy counts on the way back too. The event before it may not come later than the event after it.',
      'Do not add up the total floats of two activities on one path. It is one reserve.',
      'Free float looks at the earliest start of later work, and total float at the end of the project.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = readConditions(s);
  const [x, y] = [/floats of \*\*(\w)\*\* mean/.exec(s.prompt.text)?.[1] ?? '', /less if it may .+? The one for \*\*(\w)\*\*/.exec(s.prompt.text)?.[1] ?? ''];
  const [dx, dy] = [...s.prompt.text.matchAll(/may take (\d+) days? longer/g)].map((m) => Number(m[1])) as [number, number];
  const f = floatsByChains(jobs, x);
  const end = lengthOf(jobs);
  const late = lengthOf(longer(jobs, { [x]: dx, [y]: dy })) - end;
  return agrees(s, { end, total: f.total, free: f.free, inter: f.total - f.free, late, cost: late * grab(s, /after that costs ₹ ([\d,]+)/) });
}
export const offersUnit = unitsFor('N10')(1, 'A network from its conditions, and two offers', 'Dummies from conditions in words, event times, all four floats, and two cheaper offers that use the same float', { build: drawUntil(build, 200), verify });
