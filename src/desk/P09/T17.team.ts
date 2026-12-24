/** T17.d3: how many loaders should work as one team, when trucks cost money while they stand in the yard. */
import { singleServer } from '@/engine/operations/queue';
import type { Rng } from '@/generators/rng';
import { SIMPLE, short } from '@/generators/T/T17.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { grab, rupeeCheck } from './T16.kit';

const YARDS = [
  { firm: 'Vamsa Grain Market', things: 'trucks', one: 'truck', people: 'loaders', person: 'loader', does: 'unload' },
  { firm: 'Kolar Quarry', things: 'lorries', one: 'lorry', people: 'helpers', person: 'helper', does: 'load' },
  { firm: 'Bhadra River Port', things: 'barges', one: 'barge', people: 'dockers', person: 'docker', does: 'unload' },
  { firm: 'Saras Dairy', things: 'tankers', one: 'tanker', people: 'cleaners', person: 'cleaner', does: 'clean' },
  { firm: 'Rewa Bus Depot', things: 'buses', one: 'bus', people: 'washers', person: 'washer', does: 'wash' },
] as const;
const WORD = ['no', 'one', 'two', 'three', 'four', 'five'] as const;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One size of the team with its figures for a day. */
interface Plan {
  n: number;
  spare: number;
  inside: number;
  use: number;
  wages: number;
  lost: number;
}

function build(rng: Rng): DeskSheet | null {
  const y = rng.pick(YARDS);
  const each = rng.int(2, 5);
  const come = rng.int(3, 9);
  const least = Math.floor(come / each) + 1;
  if (least < 2 || least > 3) return null;
  const pay = rng.step(80, 200, 10);
  const stand = rng.step(240, 720, 60);
  const hours = 8;
  const plans = [least, least + 1, least + 2].map((n) => {
    const q = singleServer(come, n * each);
    return { n, spare: n * each - come, inside: q.inSystem, use: q.use, wages: n * pay * hours, lost: Math.round(q.inSystem * stand * hours * 1e6) / 1e6 };
  }) as [Plan, Plan, Plan];
  const total = (p: Plan) => p.wages + p.lost;
  // Averages with two decimal places at most, so that nobody's rounding changes the cost.
  if (!plans.every((p) => Number.isInteger(p.lost) && Math.abs(100 * p.inside - Math.round(100 * p.inside)) < 1e-9)) return null;
  const sorted = [...plans].sort((a, b) => total(a) - total(b)) as [Plan, Plan, Plan];
  const best = sorted[0];
  if (total(sorted[1]) - total(best) < 100) return null;
  const [p1, p2, p3] = plans;
  const word = (n: number) => WORD[n] as string;
  return {
    prompt: {
      text: `At ${y.firm}, ${come} ${y.things} arrive in an hour on average. One ${y.person} can ${y.does} ${each} ${y.things} an hour on average. If several work together on one ${y.one}, the speed grows with their number. A ${y.person} is paid ${inr(pay)} an hour. A ${y.one} costs its owner, the firm, ${inr(stand)} for each hour from its arrival until it can leave. The yard works for ${hours} hours a day.\n\n(a) Show that ${word(least - 1)} ${least - 1 === 1 ? y.person : y.people} cannot do the work.\n(b) Find the cost of a day with a team of ${word(least)}, ${word(least + 1)} and ${word(least + 2)}. The whole team always works on one ${y.one} at a time.\n(c) Which of the three teams should the firm choose?\n(d) For what share of the time is this team idle? The manager calls that waste. What do you say?`,
    },
    conventions: [SIMPLE.replace('There is one server and one queue', 'The team counts as one server, and there is one queue'), `The ${y.people} are paid for all hours of the day.`],
    checkpoints: plans.flatMap((p, i) => [
      rupeeCheck(`lost${i + 1}`, `Team of ${word(p.n)}: cost of the ${y.things} in the yard in a day`, p.lost, `Average number of ${y.things} in the yard, times the hours and the cost of an hour.`),
      rupeeCheck(`cost${i + 1}`, `Team of ${word(p.n)}: total cost of a day`, total(p), 'Add the wages of the whole team for the day.', (own) => (own[`lost${i + 1}`] ?? 0) + p.wages),
    ]),
    answer: [
      { text: `**(a) Smallest team**\n${cap(word(least - 1))} ${least - 1 === 1 ? y.person : y.people} can ${y.does} ${(least - 1) * each} an hour, and ${come} arrive. The service rate must be **above** the arrival rate, or the queue grows without end. So at least ${word(least)} are needed.` },
      {
        text: `**(b) Cost of a day**\nIn the yard on average: λ ÷ (μ − λ), with λ = ${come}`,
        tables: [{
          head: ['Team', 'Service rate μ', `${cap(y.things)} in the yard`, 'Cost of standing (₹)', 'Wages (₹)', 'Total (₹)'],
          rows: plans.map((p) => [cap(word(p.n)), num(p.n * each), `${come} ÷ ${p.spare} = ${short(p.inside)}`, num(p.lost), num(p.wages), `**${num(total(p))}**`]),
        }],
      },
      { text: `Cost of standing: ${come} ÷ (μ − λ) × ${hours} × ${inr(stand)}. Wages: number in the team × ${hours} × ${inr(pay)}.` },
      { text: `**(c) Choice**\nThe firm should employ **${word(best.n)} ${y.people}**. This costs ${inr(total(best))} a day, ${inr(total(sorted[1]) - total(best))} less than the next best team.${best === p3 ? ' As the largest team is the cheapest of the three, the firm should work out the cost of a still larger one too.' : ''}` },
      { text: `**(d) Idle time**\nThe team is busy for ${come} ÷ ${best.n * each} = ${short(100 * best.use)}% of the time and idle for **${short(100 * (1 - best.use))}%**. This is not waste. The arrivals come by chance, and queues are cleared only in spare time. With less spare time, the ${y.things} would stand longer, and that costs more than the wages saved.` },
    ],
    guide: [
      step(1, `${cap(word(least - 1))} cannot do it: ${(least - 1) * each} an hour is not above ${come}`),
      step(1, `Team as one server with rates of ${plans.map((p) => p.n * each).join(', ')} an hour`),
      step(1, `Average numbers in the yard: ${plans.map((p) => short(p.inside)).join(', ')}`),
      step(1, `Cost of standing: ${inr(p1.lost)}, ${inr(p2.lost)}, ${inr(p3.lost)}`),
      step(1, `Total cost of a day: ${inr(total(p1))}, ${inr(total(p2))}, ${inr(total(p3))}`),
      step(1, `Chooses a team of ${word(best.n)}`),
      step(1, `Idle for ${short(100 * (1 - best.use))}% of the time, and why this is needed`),
    ],
    watch: [
      `A team that works on one ${y.one} is one server with a higher rate. It is not a number of servers side by side.`,
      `Count all ${y.things} in the yard. The one being worked on stands there too.`,
      'Equal rates are not enough. The service rate must be above the arrival rate.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [come, each] = [grab(s, /, (\d+) \S+ arrive/), grab(s, /can \w+ (\d+) /)];
  const [pay, stand, hours] = [grab(s, /is paid ₹ ([\d,]+)/), grab(s, /the firm, ₹ ([\d,]+)/), grab(s, /works for (\d+) hours/)];
  let n = 1;
  while (n * each <= come) n++;
  const want: Record<string, number> = {};
  for (let i = 0; i < 3; i++) {
    // Visits in a day, each of 1 ÷ (μ − λ) hours.
    want[`lost${i + 1}`] = Math.round(((come * hours) / ((n + i) * each - come)) * stand);
    want[`cost${i + 1}`] = (want[`lost${i + 1}`] as number) + (n + i) * pay * hours;
  }
  return agrees(s, want);
}

export const teamUnit = unitsFor('T17')(3, 'How large should the team be?', 'The smallest team that can cope, the cost of three team sizes, and the meaning of idle time', { build, verify });
