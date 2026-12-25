/** N09.d2: a whole question. One gang or an extra one, compared on the same ten days, with work carried over and a look at the long run. */
import { expectedValue } from '@/engine/operations/simulation';
import { carried, type CarriedDay } from '@/engine/operations/trials';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { INDEPENDENT, SHARING, add, at, bothRuns, chanceTable, drawEvent, drawUntil, grab, longRun, numbersTable, plainCheck, rangesOf, rupeeCheck, steps } from './N09.kit';

const YARDS = [
  { firm: 'Annadata Grain Depot', does: 'unloads trucks of grain', one: 'truck', many: 'trucks', team: 'gang', done: 'unloaded', why: 'the number of loaders who turn up', cost: 'pays the truck owner', soft: 'Truck owners who wait too often will deliver elsewhere, and rain can spoil open loads.' },
  { firm: 'Sagarika Boat Works', does: 'repairs fishing boats', one: 'boat', many: 'boats', team: 'crew', done: 'repaired', why: 'the weather on the slip', cost: 'grants the owner a rebate of', soft: 'A boat on land catches no fish. Owners talk, and a rival yard is near.' },
  { firm: 'Himgiri Bus Depot', does: 'overhauls buses', one: 'bus', many: 'buses', team: 'shift', done: 'overhauled', why: 'the spare parts at hand', cost: 'hires a bus in its place for', soft: 'Hired buses are older, and passengers have complained about them.' },
  { firm: 'Vaibhav Container Yard', does: 'checks containers', one: 'container', many: 'containers', team: 'team', done: 'checked', why: 'the length of the lists', cost: 'pays the shipper', soft: 'A container that misses its ship waits a week, and this cost is not in the figures.' },
] as const;
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const show = (x: number) => String(Math.round(x * 100) / 100);

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(YARDS);
  const base = rng.int(4, 8);
  const can = drawEvent(rng, `${cap(k.many)} the ${k.team} can finish in a day`, steps(base, 1, 3), 10, 'capacity');
  const inn = drawEvent(rng, `${cap(k.many)} that come in on a day`, steps(base - 1, 1, 5), 10, 'arrivals');
  if (!can || !inn) return null;
  const more = rng.pick([1, 2]);
  const now = carried(can.run, inn.run);
  const plus = carried(can.run.map((c) => c + more), inn.run);
  const [n1, n2] = [add(now.map((d) => d.left)), add(plus.map((d) => d.left))];
  if (n1 - n2 < 5) return null;
  const hire = rng.step(300, 1500, 100);
  const even = (10 * hire) / (n1 - n2);
  // Near the break-even, so that both verdicts come up.
  const night = Math.max(100, Math.round((even * rng.int(50, 200)) / 5000) * 50);
  const [cost1, cost2] = [n1 * night, n2 * night + 10 * hire];
  const [In, Can] = [expectedValue(inn.values, inn.chances), expectedValue(can.values, can.chances)];
  const spare = add(plus.map((d) => d.spare));
  if (n2 < 1 || n1 > 40 || !Number.isInteger(even) || Math.abs(cost1 - cost2) < 500 || even === night) return null;
  if (In - Can < 0.2 || Can + more - In < 0.3 || spare < 1 || now.every((d) => d.spare === 0) || at(now, 9).left === 0) return null;
  const cheaper = cost2 < cost1;
  const grid = (days: CarriedDay[], extra: number) => ({
    head: ['Day', 'Capacity', 'Come in', 'Finished', 'Wait overnight', 'Unused'],
    rows: [...days.map((d, i) => [String(i + 1), String(at(can.run, i) + extra), String(at(inn.run, i)), String(d.done), String(d.left), String(d.spare)]), ['**Total**', String(add(can.run) + 10 * extra), String(add(inn.run)), String(add(days.map((d) => d.done))), `**${add(days.map((d) => d.left))}**`, String(add(days.map((d) => d.spare)))]],
  });
  return {
    prompt: {
      text: `${k.firm} ${k.does}. How many ${k.many} its ${k.team} can finish in a day depends on ${k.why}. The number that comes in depends on chance too. A ${k.one} that is not finished waits overnight and comes first the next day. For each ${k.one} and night of waiting, the firm ${k.cost} ${inr(night)}. Nothing waits at the start.\n\nThe firm can hire helpers for ${inr(hire)} a day. With them, it could finish ${more} more ${more === 1 ? k.one : k.many} **every** day. They must be paid even on slack days. The third table gives random numbers for ten days.\n\n(a) Share out the random numbers for both events.\n(b) Simulate the ten days without helpers. Show what is finished, what waits overnight and what capacity stays unused.\n(c) Simulate the same ten days with helpers. Why must the random numbers be the same?\n(d) Compare the costs of the two plans.\n(e) From which cost per night of waiting do the helpers pay for themselves in these ten days?\n(f) Work out how many ${k.many} come in on an average day in the long run, and how many can be finished with and without helpers. What does this say about the ten days?\n(g) Advise the firm.`,
      tables: [chanceTable(can), chanceTable(inn), numbersTable('Day', [can, inn])],
    },
    conventions: [SHARING, INDEPENDENT, `A ${k.one} that still waits after day 10 is counted for the night of day 10, and not after that.`],
    checkpoints: [
      plainCheck('n1', 'Nights of waiting without helpers', n1, `Add up the ${k.many} that wait on each of the ten evenings.`),
      plainCheck('n2', 'Nights of waiting with helpers', n2, 'Start again from day 1 with nothing waiting and the higher capacity.'),
      rupeeCheck('cost1', 'Cost of the ten days without helpers', cost1, 'Nights of waiting times the cost of a night.', (own) => (own.n1 ?? 0) * night),
      rupeeCheck('cost2', 'Cost of the ten days with helpers', cost2, 'Waiting that is left plus ten days of hire.', (own) => (own.n2 ?? 0) * night + 10 * hire),
      rupeeCheck('even', 'Cost per night from which helpers pay', even, 'The hire divided by the nights that are saved.', (own) => (10 * hire) / ((own.n1 ?? 0) - (own.n2 ?? 0))),
      plainCheck('spare', 'Unused capacity with helpers in the ten days', spare, 'Only what is free after all waiting work is done.'),
    ],
    answer: [
      { text: '**(a) Random numbers**', tables: [rangesOf(can), rangesOf(inn)] },
      { text: `**(b) Without helpers**\nWork of a day = what waited overnight + what comes in.`, tables: [grid(now, 0)] },
      { text: `Nights of waiting: **${n1}**. Test: ${add(inn.run)} came in, ${add(now.map((d) => d.done))} were ${k.done}, and ${at(now, 9).left} still ${at(now, 9).left === 1 ? 'waits' : 'wait'} after day 10.` },
      { text: `**(c) With helpers**\nEach day has ${more} more. The arrivals are the same.`, tables: [grid(plus, more)] },
      { text: `Nights of waiting: **${n2}**. Unused capacity: **${spare}**.\nThe random numbers must be the same so that both plans meet the same busy and slack days. Otherwise nobody could tell whether a gap comes from the helpers or from an easier run.` },
      {
        text: '**(d) Costs of ten days**',
        tables: [{ head: ['Cost (₹)', 'Without helpers', 'With helpers'], rows: [[`Waiting: ${n1} and ${n2} ${n2 === 1 ? 'night' : 'nights'} at ${num(night)}`, num(cost1), num(n2 * night)], [`Hire: 10 days at ${num(hire)}`, '—', num(10 * hire)], ['**Total**', `**${num(cost1)}**`, `**${num(cost2)}**`]] }],
      },
      { text: `In these ten days, the plan **${cheaper ? 'with' : 'without'}** helpers is cheaper by ${inr(Math.abs(cost1 - cost2))}. The costs of the present ${k.team} are the same in both plans and are left out.` },
      { text: `**(e) Break-even**\nThe helpers save ${n1} − ${n2} = ${n1 - n2} nights and cost ${inr(10 * hire)}.\n${inr(10 * hire)} ÷ ${n1 - n2} = **${inr(even)}** per night. The true cost is ${inr(night)}, which is ${cheaper ? 'above' : 'below'} this.` },
      { text: `**(f) The long run**\nArrivals: ${show(In)} a day on average. Capacity: ${show(Can)} without helpers and ${show(Can + more)} with them.\nWithout helpers, more ${k.many} come in than can be finished. The queue grows by about ${show(In - Can)} a day, or ${show((In - Can) * 100)} in 100 days. The ten days began with an empty yard, so they show too little waiting. With helpers, capacity is enough on average, and the queue goes down again after busy days.` },
      { text: cheaper
        ? `**(g) Advice**\nHire the helpers. They are cheaper in the ten days, and the long run speaks for them even more, as the queue would grow without them. ${k.soft}\nBefore a long contract is signed, the model should be run for some hundred days, tested against the records of the yard, and run with other numbers of helpers as well.`
        : `**(g) Advice**\nThe ten days speak against the helpers by ${inr(Math.abs(cost1 - cost2))}. This must not settle the matter. Without them, the queue grows without end, and each further week adds more nights of waiting. The present plan cannot go on for long. The firm should hire the helpers, at first for a short time, or only for days with a long queue if this is possible. ${k.soft}\nThe model should then be run for some hundred days, tested against the records of the yard, and used to compare such rules.` },
    ],
    guide: [
      step(0.5, 'Ranges for both events'),
      step(0.5, 'Capacity and arrivals of the ten days looked up'),
      step(1, `Ten days without helpers, with the waiting work carried over: ${n1} nights`),
      step(1, `Ten days with helpers on the same arrivals: ${n2} ${n2 === 1 ? 'night' : 'nights'}`),
      step(0.5, 'Reason for the same random numbers'),
      step(1, `Costs of ${inr(cost1)} and ${inr(cost2)}`),
      step(0.5, `Break-even of ${inr(even)} per night`),
      step(1, 'Long-run arrivals against capacity, and the growing queue'),
      step(1, 'Advice that uses both the ten days and the long run'),
    ],
    watch: [
      'Do not judge each day alone. What waits uses up capacity of the next day.',
      'The helpers are paid on all ten days, also when capacity is unused.',
      'The result of ten days is not yet a decision. Look at the averages of the long run.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [can, inn] = bothRuns(s);
  const [night, hire] = [grab(s, /night of waiting, the firm .+? ₹ ([\d,]+)\./), grab(s, /helpers for ₹ ([\d,]+) a day/)];
  const more = grab(s, /finish (\d+) more/);
  const play = (extra: number) => {
    let [left, nights, free] = [0, 0, 0];
    inn.forEach((a, i) => { left += a - at(can, i) - extra; if (left < 0) { free -= left; left = 0; } nights += left; });
    return { nights, free };
  };
  const [x, y] = [play(0), play(more)];
  return longRun(s, 1) > longRun(s, 0) && longRun(s, 1) < longRun(s, 0) + more
    && agrees(s, { n1: x.nights, n2: y.nights, cost1: x.nights * night, cost2: y.nights * night + 10 * hire, even: (10 * hire) / (x.nights - y.nights), spare: y.free });
}
export const gangUnit = unitsFor('N09')(2, 'Extra helpers or a longer queue?', 'Two plans on the same ten days with work carried over, their costs, a break-even, the long run, and advice', { build: drawUntil(build, 3000), verify });
