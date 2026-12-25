/** T19.d2: a running line and two ways to more output, a task moved or a second worker at the slowest station. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { CYCLES, NUMBER, inWords } from '@/generators/T/T19.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { grab, plainCheck, rowsOf, rupeeCheck } from './T16.kit';
import { add, drawAgain } from './T18.kit';

const FIRMS = [
  { firm: 'Vayu Drones', goods: 'toy drones', tool: 'a second press' },
  { firm: 'Ujjwal Torches', goods: 'torches', tool: 'a second soldering set' },
  { firm: 'Gomti Shoes', goods: 'pairs of sandals', tool: 'a second stitching machine' },
  { firm: 'Akshar Printers', goods: 'label printers', tool: 'a second test set' },
  { firm: 'Suhasini Bags', goods: 'school bags', tool: 'a second riveter' },
  { firm: 'Barsana Umbrellas', goods: 'umbrellas', tool: 'a second clamp' },
] as const;
const HOURS = 8;
const DAY = HOURS * 3600;
const pct = (x: number) => `${toDecimals(100 * x, 1)}%`;

function build(rng: Rng): DeskSheet | null {
  const f = rng.pick(FIRMS);
  const secs = [...CYCLES.map(([x]) => x), 96, 100, 120].filter((x) => x >= 40);
  // The pace now, after the task is moved, and with a second worker at the slowest station.
  const [third, second, now] = [rng.pick(secs), rng.pick(secs), rng.pick(secs)];
  if (!(third < second && second < now) || now / 2 > third || now - second > 0.4 * now) return null;
  const n = rng.int(4, 5);
  const [slow, to, next] = rng.shuffle(Array.from({ length: n }, (_, i) => i)) as [number, number, number];
  // The second pace comes from the slowest station itself, or from the one that takes the task over.
  const self = rng.bool(0.5);
  const task = self ? now - second : now - second + rng.int(1, 8);
  const loads = Array.from({ length: n }, () => third - rng.int(2, Math.round(third * 0.3)));
  loads[slow] = now;
  loads[next] = third;
  loads[to] = self ? second - task - rng.int(1, 8) : second - task;
  if ((loads[to] as number) >= third || (loads[to] as number) < third * 0.4) return null;
  const moved = loads.map((x, i) => (i === slow ? x - task : i === to ? x + task : x));
  const [out0, out1, out2] = [now, second, third].map((x) => DAY / x) as [number, number, number];
  const gain = rng.int(3, 24);
  const [rent, pay] = [rng.step(100, 900, 50), rng.step(90, 200, 5)];
  const [g1, g2] = [(out1 - out0) * gain - rent, (out2 - out0) * gain - HOURS * pay];
  if (Math.min(g1, g2) <= 100 || Math.abs(g1 - g2) <= 100 || Math.max(...moved) !== second) return null;
  const better = g1 > g2 ? 1 : 2;
  const quick = loads.indexOf(Math.min(...loads));
  const list = (xs: readonly number[]) => xs.join(', ');
  const total = add(loads);
  const paced = loads.flatMap((x, i) => (x === third ? [String(i + 1)] : []));
  return {
    prompt: {
      text: `${f.firm} makes ${f.goods} on a line with ${NUMBER[n]} stations and one worker at each. The line runs for ${HOURS} hours a day, and the table shows the work at each station. All units can be sold, and each one brings a contribution of ${inr(gain)} before the costs named here. Two plans are on the table.\n\n**Plan 1:** a task of ${task} seconds moves from station ${slow + 1} to station ${to + 1}. For this, ${f.tool} is rented for ${inr(rent)} a day.\n**Plan 2:** a second worker is placed at station ${slow + 1}, at ${inr(pay)} an hour for ${HOURS} hours.\n\n(a) Find the output of a day and the efficiency of the line today.\n(b) Find the output of a day under each plan.\n(c) By how much does each plan raise the profit of a day? Which one do you advise?\n(d) The foreman proposes to speed up station ${quick + 1} instead. What do you answer?`,
      tables: [{ head: ['Station', 'Seconds for one unit'], rows: loads.map((x, i) => [String(i + 1), String(x)]) }],
    },
    conventions: [
      'The slowest station sets the pace of the line. The order of the tasks allows the move.',
      `With two workers at a station, each works on a unit of their own, so a unit leaves the station in half the time. The wages of the ${NUMBER[n]} present workers do not change. Round rates to one decimal place.`,
    ],
    checkpoints: [
      plainCheck('out0', 'Units a day at present', out0, 'Seconds of the day, divided by the work of the slowest station.'),
      plainCheck('out1', 'Units a day under plan 1', out1, 'Write down the work of all stations after the move. Which one is the slowest now?'),
      plainCheck('out2', 'Units a day under plan 2', out2, 'Halve the time of the station with two workers. Which station is the slowest now?'),
      rupeeCheck('gain1', 'Rise in the profit of a day, plan 1', g1, 'More units × contribution, less the rent.', (own) => ((own.out1 ?? 0) - (own.out0 ?? 0)) * gain - rent),
      rupeeCheck('gain2', 'Rise in the profit of a day, plan 2', g2, 'More units × contribution, less the wages of the second worker.', (own) => ((own.out2 ?? 0) - (own.out0 ?? 0)) * gain - HOURS * pay),
    ],
    answer: [
      { text: `**(a) The line today**\nSlowest: station ${slow + 1} with ${now} seconds. Output: ${HOURS} × 3,600 ÷ ${now} = ${num(DAY)} ÷ ${now} = **${num(out0)} units**\nEfficiency: ${loads.join(' + ')} = ${total} seconds of work; ${total} ÷ (${n} × ${now}) = **${pct(total / (n * now))}**` },
      { text: `**(b) Output under each plan**\nPlan 1: the stations need ${list(moved)} seconds. Slowest: ${second} seconds. ${num(DAY)} ÷ ${second} = **${num(out1)} units**\nPlan 2: station ${slow + 1} releases a unit every ${now} ÷ 2 = ${now / 2} seconds. Slowest is now station ${inWords(paced)} with ${third} seconds. ${num(DAY)} ÷ ${third} = **${num(out2)} units**` },
      {
        text: '**(c) Profit of a day**',
        tables: [{
          head: ['', 'Plan 1', 'Plan 2'],
          rows: [
            ['More units', `${num(out1)} − ${num(out0)} = ${num(out1 - out0)}`, `${num(out2)} − ${num(out0)} = ${num(out2 - out0)}`],
            [`Contribution at ${inr(gain)}`, inr((out1 - out0) * gain), inr((out2 - out0) * gain)],
            ['Less: rent, or wages', inr(rent), inr(HOURS * pay)],
            ['**Rise in profit**', `**${inr(g1)}**`, `**${inr(g2)}**`],
          ],
        }],
      },
      { text: `**Plan ${better}** is better by ${inr(Math.abs(g1 - g2))} a day.` },
      { text: `**(d) Station ${quick + 1}**\nThis brings nothing. Station ${quick + 1} needs only ${loads[quick]} seconds and already waits for ${now - (loads[quick] as number)} seconds in every cycle. If it became quicker, it would wait longer. The output changes only if the slowest station, number ${slow + 1}, is relieved.` },
    ],
    guide: [
      step(1, `Station ${slow + 1} is the slowest, with an output of ${num(out0)} units a day`),
      step(1, `Efficiency of ${pct(total / (n * now))}`),
      step(1, `Plan 1: new slowest time of ${second} seconds and ${num(out1)} units`),
      step(1, `Plan 2: new slowest time of ${third} seconds and ${num(out2)} units`),
      step(1, `Plan 1 raises the profit by ${inr(g1)} a day`),
      step(1, `Plan 2 raises it by ${inr(g2)} a day, and plan ${better} is advised`),
      step(1, `Says that speeding up station ${quick + 1} only adds idle time`),
    ],
    watch: [
      'After each change, look for the slowest station again. It is often another one.',
      'Two workers halve the time of one station, not of the line.',
      'More output is not yet more profit. Set the extra cost against the extra contribution.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const loads = rowsOf(s).map((r) => r.x[0] ?? NaN);
  const t = s.prompt.text;
  const [, task, from, to] = (/task of (\d+) seconds moves from station (\d) to station (\d)/.exec(t) ?? []).map(Number) as [number, number, number, number];
  const at = Number(/worker is placed at station (\d)/.exec(t)?.[1]);
  // Units that each station can pass in a day; the line makes the smallest of them.
  const pass = (xs: readonly number[], hands: (i: number) => number) => Math.min(...xs.map((x, i) => (hands(i) * grab(s, /runs for (\d+) hours/) * 3600) / x));
  const one = () => 1;
  const out0 = pass(loads, one);
  const out1 = pass(loads.map((x, i) => (i + 1 === from ? x - task : i + 1 === to ? x + task : x)), one);
  const out2 = pass(loads, (i) => (i + 1 === at ? 2 : 1));
  const gain = grab(s, /contribution of ₹ ([\d,]+)/);
  return agrees(s, {
    out0, out1, out2,
    gain1: out1 * gain - grab(s, /rented for ₹ ([\d,]+)/) - out0 * gain,
    gain2: out2 * gain - grab(s, /at ₹ ([\d,]+) an hour/) * 8 - out0 * gain,
  });
}

export const fasterUnit = unitsFor('T19')(2, 'Two ways to a faster line', 'Output and efficiency today, output under two plans, and the plan that adds more profit', { build: drawAgain(build), verify });
