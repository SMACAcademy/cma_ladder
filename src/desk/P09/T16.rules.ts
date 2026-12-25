/** T16.d3: two priority rules for one machine compared by finishing days, delays and cost. */
import { toDecimals } from '@/engine/math/round';
import { criticalRatio, orderBy, runOne, slackOf, type DueJob, type OneMachineRun } from '@/engine/operations/sequencing';
import type { Rng } from '@/generators/rng';
import { drawDue, dueTable, orderText } from '@/generators/T/T16.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { grab, plainCheck, rowsOf, rupeeCheck } from './T16.kit';

const SHOPS = [
  ['Sangam Upholstery', 'sofas to be covered anew'],
  ['Girnar Motor Works', 'engines to be rebuilt'],
  ['Kalpana Engravers', 'plates to be engraved'],
  ['Yamuna Boat Repairs', 'boats to be mended'],
  ['Mayur Instruments', 'harmoniums to be tuned and repaired'],
  ['Deccan Mould Shop', 'moulds to be made'],
] as const;
const RULES = {
  short: { name: 'shortest work first', key: (j: DueJob) => j.time },
  due: { name: 'earliest due date', key: (j: DueJob) => j.due },
  slack: { name: 'least slack', key: slackOf },
  ratio: { name: 'lowest critical ratio', key: criticalRatio },
} as const;
type RuleName = keyof typeof RULES;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function build(rng: Rng): DeskSheet | null {
  const jobs = drawDue(rng, 5, 2, 10);
  if (!jobs) return null;
  const [firm, work] = rng.pick(SHOPS);
  const [r1, r2] = rng.pick([['short', 'due'], ['short', 'slack'], ['due', 'ratio']] as const) as readonly [RuleName, RuleName];
  if (new Set(jobs.map((j) => toDecimals(criticalRatio(j), 2))).size < 5) return null;
  const [stay, late] = [rng.step(100, 300, 50), rng.step(400, 1500, 100)];
  const [a, b] = [r1, r2].map((r) => runOne(jobs, orderBy(jobs, RULES[r].key))) as [OneMachineRun, OneMachineRun];
  const cost = (r: OneMachineRun) => r.flow * stay + r.late * late;
  const [ca, cb] = [cost(a), cost(b)];
  if (a.late === 0 || b.late === 0 || a.late === b.late || a.flow === b.flow || Math.abs(ca - cb) < 200) return null;
  const [best, bestCost, bestName] = ca < cb ? [a, ca, RULES[r1].name] : [b, cb, RULES[r2].name];
  const order = (r: OneMachineRun) => orderText(r.rows.map((x) => x.id));
  const sheetOf = (r: OneMachineRun, name: string) => ({
    caption: `${cap(name)}: ${order(r)}`,
    head: ['Job', 'Work (days)', 'Finished on day', 'Promised for day', 'Days late'],
    rows: [...r.rows.map((x) => [x.id, String(x.time), String(x.finish), String(x.due), x.late === 0 ? 'Nil' : String(x.late)]), ['**Total**', `**${r.elapsed}**`, `**${r.flow}**`, '', `**${r.late}**`]],
  });
  const costText = (r: OneMachineRun) => `${r.flow} × ${inr(stay)} + ${r.late} × ${inr(late)} = ${inr(cost(r))}`;
  const wip = toDecimals(best.flow / best.elapsed, 2);
  return {
    prompt: {
      text: `${firm} has five ${work}, and one person who can do it. The table shows the days of work and the days, counted from now, for which each job is promised. A job costs ${inr(stay)} for storage and insurance for each day until it is finished. For each day after the promise the firm pays the customer ${inr(late)}.\n\n(a) Put the jobs in order by the rule “${RULES[r1].name}”. Find the day on which each is finished and the days late.\n(b) Do the same by the rule “${RULES[r2].name}”.\n(c) Find the cost of both plans. Which one should the firm choose, and how many jobs are in the shop on average under it?\n(d) A trainee expects the better rule to finish all the work sooner. What do you say?`,
      tables: [dueTable(jobs)],
    },
    conventions: ['All jobs are in the shop now. They are done one after the other without a break, beginning at once.', 'A job finished before or on the promised day is not late. Round the average number of jobs to two decimal places.', ...(r2 === 'slack' ? ['Slack is the days until the promise less the days of work, taken once at the start.'] : []), ...(r2 === 'ratio' ? ['The critical ratio is the days until the promise divided by the days of work, taken once at the start. Round it to two decimal places.'] : [])],
    checkpoints: [
      plainCheck('flow1', `${cap(RULES[r1].name)}: total of the finishing days`, a.flow, 'Each job ends after its own work and that of all jobs before it.'),
      plainCheck('late1', `${cap(RULES[r1].name)}: total days late`, a.late, 'Compare each finishing day with the promise. Early jobs count as nil.'),
      rupeeCheck('cost1', `${cap(RULES[r1].name)}: cost`, ca, 'Total finishing days at the cost of storage, plus days late at the payment to customers.', (own) => (own.flow1 ?? 0) * stay + (own.late1 ?? 0) * late),
      plainCheck('flow2', `${cap(RULES[r2].name)}: total of the finishing days`, b.flow, 'Put the jobs in the new order and add up again.'),
      plainCheck('late2', `${cap(RULES[r2].name)}: total days late`, b.late, 'Compare each finishing day with the promise. Early jobs count as nil.'),
      rupeeCheck('cost2', `${cap(RULES[r2].name)}: cost`, cb, 'The same two costs as before.', (own) => (own.flow2 ?? 0) * stay + (own.late2 ?? 0) * late),
    ],
    answer: [
      { text: '**(a) First rule**', tables: [sheetOf(a, RULES[r1].name)] },
      { text: `**(b) Second rule**${r2 === 'slack' ? `\nSlack: ${jobs.map((j) => `${j.id} ${j.due} − ${j.time} = ${j.due - j.time}`).join('; ')}` : r2 === 'ratio' ? `\nCritical ratio: ${jobs.map((j) => `${j.id} ${j.due} ÷ ${j.time} = ${toDecimals(criticalRatio(j), 2)}`).join('; ')}` : ''}`, tables: [sheetOf(b, RULES[r2].name)] },
      {
        text: [
          '**(c) Cost and choice**',
          `${cap(RULES[r1].name)}: ${costText(a)}`,
          `${cap(RULES[r2].name)}: ${costText(b)}`,
          `The firm should work by the rule “${bestName}”. It is cheaper by ${inr(Math.abs(ca - cb))}.`,
          `Average number of jobs in the shop: total finishing days ÷ total time = ${best.flow} ÷ ${best.elapsed} = **${wip}**.`,
        ].join('\n'),
      },
      { text: `**(d) Will the work be finished sooner?**\nNo. The five jobs take ${a.elapsed} days in every order, as one person does them without a break. The rule decides only which jobs wait, and so how long goods are stored and who is served late.` },
    ],
    guide: [
      step(1, `Order ${order(a)} for “${RULES[r1].name}”, with finishing days adding to ${a.flow}`),
      step(1, `Days late under this rule: ${a.late}, with early jobs at nil`),
      step(1, `Order ${order(b)} for “${RULES[r2].name}”, with finishing days adding to ${b.flow}`),
      step(1, `Days late under this rule: ${b.late}`),
      step(1, `Costs of ${inr(ca)} and ${inr(cb)}`),
      step(0.5, `Chooses “${bestName}”, cheaper at ${inr(bestCost)}`),
      step(0.5, `Average number of jobs in the shop: ${wip}`),
      step(1, `Says that all orders take ${num(a.elapsed)} days in total`),
    ],
    watch: [
      'The finishing day of a job contains the work on all jobs before it. The days of work alone are not enough.',
      'A job that is early does not make up for one that is late. Its delay is nil.',
      'No rule is best for everything. The shortest job first gives the lowest total of finishing days, but it does not look at any promise.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = rowsOf(s).map(({ id, x }) => ({ id, time: x[0] as number, due: x[1] as number }));
  const [stay, late] = [grab(s, /costs ₹ ([\d,]+) for storage/), grab(s, /pays the customer ₹ ([\d,]+)/)];
  const keyOf = (text: string) => (Object.values(RULES).find((r) => text.includes(`“${r.name}”`)) ?? RULES.short).key;
  const parts = s.prompt.text.split('\n').filter((l) => /^\((a|b)\)/.test(l));
  const plan = (line: string) => {
    const f = keyOf(line);
    // Each job ends after its own time and that of all jobs that stand before it.
    const ends = jobs.map((j) => ({ j, end: jobs.filter((x) => f(x) <= f(j)).reduce((a, x) => a + x.time, 0) }));
    return { flow: ends.reduce((a, e) => a + e.end, 0), late: ends.reduce((a, e) => a + Math.max(0, e.end - e.j.due), 0) };
  };
  const [a, b] = [plan(parts[0] ?? ''), plan(parts[1] ?? '')];
  return agrees(s, { flow1: a.flow, late1: a.late, cost1: a.flow * stay + a.late * late, flow2: b.flow, late2: b.late, cost2: b.flow * stay + b.late * late });
}

export const rulesUnit = unitsFor('T16')(3, 'Two priority rules compared', 'Finishing days, delays and cost under two rules for one machine, and the choice', { build, verify });
