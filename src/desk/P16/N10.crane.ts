/** N10.d3: one machine that three activities need. The best order, and whether to pay a penalty, hire a second machine or do one job without it. */
import type { Job } from '@/engine/operations/network';
import { machineOrders } from '@/engine/operations/projectPlan';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { FINISH_START, OVERLAPS, at, before, drawFrom, drawUntil, grab, jobPath, jobTable, jobsOf, lengthOf, listed, longer, longestFirst, pickPlan, readJobs, rowOf, rupeeCheck, schedule, span, timeCheck } from './N10.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const days = (n: number) => span(n, 'days');
const MACHINES = [
  { it: 'crane', without: 'with chain hoists' }, { it: 'digger', without: 'by hand' }, { it: 'lifting platform', without: 'from a scaffold' }, { it: 'drilling rig', without: 'with hand drills' },
] as const;
/** The machine tied to an order: each activity also waits for the one before it. */
const tied = (jobs: readonly Job[], order: readonly string[]): Job[] => jobs.map((j) => { const p = order[order.indexOf(j.id) - 1]; return p === undefined || j.after.includes(p) ? j : { ...j, after: [...j.after, p] }; });

function build(rng: Rng): DeskSheet | null {
  const jobs = jobsOf(drawFrom(rng, OVERLAPS, 3, 11));
  const s = schedule(jobs);
  const trio = rng.shuffle(jobs.map((j) => j.id)).slice(0, 3).sort();
  const orders = machineOrders(jobs, trio);
  if (orders.length < 3 || orders.length > 6 || at(orders, 0).duration === at(orders, 1).duration) return null;
  const best = at(orders, 0);
  const free = s.duration;
  // With two machines, the plan of the network must never need three of them.
  const busy = Array.from({ length: free }, (_, d) => trio.filter((id) => { const r = rowOf(s, id); return r.es <= d && d < r.ef; }).length);
  if (Math.max(...busy) !== 2 || best.duration - free < 3) return null;
  const date = free + rng.int(0, 2);
  const hand = rng.pick(trio);
  const slower = rng.int(1, 5);
  const without = at(machineOrders(longer(jobs, { [hand]: slower }), trio.filter((id) => id !== hand)), 0);
  const [late1, late3] = [best.duration - date, Math.max(0, without.duration - date)];
  if (without.duration >= best.duration || without.duration <= free) return null;
  const p = rng.step(4000, 12000, 1000);
  const [hire, extra] = [rng.step(8000, 60000, 1000), rng.step(3000, 24000, 1000)];
  const totals = [late1 * p, hire, extra + late3 * p];
  const sorted = [...totals].sort((a, b) => a - b);
  if (at(sorted, 1) - at(sorted, 0) < 2000) return null;
  const k = totals.indexOf(at(sorted, 0));
  const plan = pickPlan(rng);
  const m = rng.pick(MACHINES);
  const line = (o: readonly string[]) => o.join(', then ');
  const way = (js: readonly Job[], o: readonly string[]) => jobPath(at(longestFirst(tied(js, o)), 0).p);
  const names = [`One ${m.it}, best order`, `Second ${m.it} hired`, `${hand} ${m.without}`];
  const act = [`work with one ${m.it} in the order ${line(best.order)}`, `hire the second ${m.it}`, `do ${hand} ${m.without}`][k] as string;
  const chief = trio.reduce((a, b) => (rowOf(s, b).es < rowOf(s, a).es ? b : a));
  const sooner = rowOf(s, chief).es < rowOf(s, at(best.order, 0)).es;
  const pairs = machineOrders(longer(jobs, { [hand]: slower }), trio.filter((id) => id !== hand)).length;
  return {
    prompt: {
      text: `${plan.who} plans to ${plan.job}. The table shows the plan. The planner has drawn the network and found its length. Then the site head remarks: “**${listed(trio)}** need the ${m.it}, each from its first to its last day. We have only one.”\n\n(a) How long does the project take by the network alone? Why is this figure too low?\n(b) In which orders can the ${m.it} do the three activities? Find the length of the project for each order, and the best one.\n(c) The client allows ${days(date)}. Each day after that costs a penalty of ${inr(p)}. A second ${m.it} can be hired for ${inr(hire)} in all. Would two be enough to keep the plan of the network?\n(d) ${hand} can also be done ${m.without}. That takes ${days(slower)} longer than in the table and costs ${inr(extra)} more. How long does the project take then?\n(e) Compare the three ways, and advise the firm.`,
      tables: [jobTable(jobs, 'days')],
    },
    conventions: [FINISH_START, `Work with the ${m.it} is not interrupted once it has begun.`, 'Finishing before the client’s date brings nothing. The firm chooses one of the three ways and does not mix them.'],
    checkpoints: [
      timeCheck('free', 'Length by the network alone, in days', free, 'The longest path of the plan.'),
      timeCheck('one', `Shortest length with one ${m.it}, in days`, best.duration, 'Add the order to the conditions and look for the longest path again. Do this for every order.'),
      rupeeCheck('pen', `Penalty with one ${m.it}`, late1 * p, 'Days after the client’s date times the penalty of a day.', (own) => ((own.one ?? 0) - date) * p),
      timeCheck('hand', `Length if ${hand} is done without the ${m.it}, in days`, without.duration, `${hand} takes longer, and only two activities share the ${m.it}.`),
      rupeeCheck('third', 'Cost of this way in all', at(totals, 2), 'The extra cost counts in any case, the penalty only for days after the client’s date.', (own) => extra + Math.max(0, (own.hand ?? 0) - date) * p),
    ],
    answer: [
      { text: `**(a) By the network alone**\nThe longest path is ${jobPath(at(longestFirst(jobs), 0).p)} with **${days(free)}**. The network knows only which work needs the result of which. It lets two of the three activities run on the same days, and one ${m.it} cannot do that.` },
      {
        text: `**(b) One ${m.it}**\n${orders.length === 6 ? 'None of the three waits for another by the network, so all six orders are possible.' : `Only ${orders.length} of the 6 orders are possible. The others go against the network${trio.flatMap((a) => trio.filter((b) => before(jobs, b).includes(a)).map((b) => ` ${b} comes after ${a}`)).map((t, i) => (i === 0 ? `:${t}` : t)).join(', and')}.`} Each order adds conditions to the plan.\nThe best order is **${line(best.order)}** with **${days(best.duration)}**.${!sooner ? '' : ` ${chief} could start first, but beginning with it takes longer.`}`,
        tables: [{ caption: `Orders of the ${m.it}`, head: ['Order', 'Longest path', 'Days'], rows: orders.map((o, i) => [line(o.order), way(jobs, o.order), i === 0 ? `**${o.duration}**` : String(o.duration)]) }],
      },
      { text: `**(c) Two of them**\nBy the plan of the network, never more than two of ${listed(trio)} are under way on the same day. So two are enough, and the project takes ${days(free)}. There is no penalty, but the hire costs ${inr(hire)}.` },
      { text: `**(d) ${hand} ${m.without}**\n${hand} takes ${days(rowOf(s, hand).time + slower)}. The ${m.it} does ${line(without.order)}, which is the ${pairs === 1 ? 'only order that the network allows' : 'better order'}. The longest path is then ${way(longer(jobs, { [hand]: slower }), without.order)} with **${days(without.duration)}**.\nCost: ${inr(extra)}${late3 > 0 ? ` + ${late3} × ${inr(p)}` : ' and no penalty'} = **${inr(at(totals, 2))}**` },
      { text: `**(e) Advice**\nThe penalty with one ${m.it} is ${late1} × ${inr(p)} = **${inr(late1 * p)}**.\nThe firm should **${act}**. With ${inr(at(totals, k))}, this is the cheapest way.${k === 0 ? ` A second ${m.it} would be worth its price only below ${inr(late1 * p)}. The client must be told the date of day ${best.duration} now.` : k === 1 ? ` The hire would pay up to a price of ${inr(at(sorted, 1))}, the cost of the next best way.` : ` It saves ${inr(at(sorted, 1) - at(sorted, 0))} against the next best way.${late3 > 0 ? ` The project then ends on day ${without.duration}, ${days(late3)} late, and the client must be told now.` : ''}`}`, tables: [{ caption: 'The three ways (₹)', head: ['Way', 'Days', 'Penalty', 'Extra cost', 'Total'], rows: [[best.duration, late1 * p, 0], [free, 0, hire], [without.duration, late3 * p, extra]].map(([d, a, b], i) => [at(names, i), String(d), a ? num(a) : 'Nil', b ? num(b) : 'Nil', i === k ? `**${num(at(totals, i))}**` : num(at(totals, i))]) }] },
    ],
    guide: [
      step(0.5, `Length of ${days(free)} by the network`),
      step(0.5, `The ${m.it} as a condition that the network does not know`),
      step(1, 'All orders that the network allows, and none that it forbids'),
      step(1, 'Longest path for each order'),
      step(0.5, `Best order with ${days(best.duration)}`),
      step(1, 'Seen that no day of the plan needs a third one'),
      step(1, `Length of ${days(without.duration)} if ${hand} is done ${m.without}`),
      step(1, 'The three ways compared, with penalty and extra cost'),
      step(0.5, `Advice: ${act}`),
    ],
    watch: [
      'Do not simply begin with the activity that can start first. Try every order.',
      `${hand} done ${m.without} takes longer, but it no longer waits for the ${m.it}. Look for the longest path again.`,
      'A day before the client’s date saves no penalty.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const jobs = readJobs(s);
  const trio = (/“\*\*([A-Z, and]+)\*\* need/.exec(s.prompt.text)?.[1] ?? '').match(/[A-Z]/g) ?? [];
  const [date, p, slower, extra] = [grab(s, /client allows (\d+)/), grab(s, /penalty of ₹ ([\d,]+)/), grab(s, /takes (\d+) days? longer/), grab(s, /costs ₹ ([\d,]+) more/)];
  const hand = /\(d\) (\w) can also/.exec(s.prompt.text)?.[1] ?? '';
  // One day after the other: the machine is given to the first of the order that may begin, and all other work starts at once.
  const run = (js: readonly Job[], order: readonly string[]): number => {
    const end = new Map<string, number>();
    for (let t = 0; t < 200 && end.size < js.length; t++) for (const j of js) {
      const i = order.indexOf(j.id);
      if (end.has(j.id) || !j.after.every((q) => (end.get(q) ?? 999) <= t) || (i > 0 && (end.get(order[i - 1] as string) ?? 999) > t)) continue;
      end.set(j.id, t + j.time);
    }
    return end.size === js.length ? Math.max(...end.values()) : Infinity;
  };
  const least = (js: readonly Job[], ids: readonly string[]): number => Math.min(...ids.flatMap((a) => { const r = ids.filter((x) => x !== a); return r.length < 2 ? [run(js, [a, ...r])] : [run(js, [a, ...r]), run(js, [a, ...[...r].reverse()])]; }));
  const one = least(jobs, trio);
  const without = least(longer(jobs, { [hand]: slower }), trio.filter((x) => x !== hand));
  return agrees(s, { free: lengthOf(jobs), one, pen: (one - date) * p, hand: without, third: extra + Math.max(0, without - date) * p });
}
export const craneUnit = unitsFor('N10')(3, 'Three activities and one machine', 'Every order of one scarce machine, a second one for hire, one activity done without it, and advice on the cheapest way', { build: drawUntil(build, 400), verify });
