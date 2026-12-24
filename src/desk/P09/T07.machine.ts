/** T07.d3: two goods on one machine. Each has its economic batch, but the set-ups do not fit into the hours; all batches are stretched by one factor. */
import type { Rng } from '@/generators/rng';
import { pickBatcher, whole } from '@/generators/T/T07.shared';
import type { DeskSheet } from '../types';
import { add, count, dec, drawUntil, grab, plainCheck, printedColumn, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, inr, step, unitsFor } from './kit';

const KINDS = ['Plain', 'Fancy'] as const;

function build(rng: Rng): DeskSheet | null {
  const m = pickBatcher(rng);
  const got = drawUntil(() => {
    const [k, multiple] = rng.pick([[1.25, 5], [1.5, 3], [2, 2], [1.2, 6]] as const);
    const rate = 50 * rng.int(3, 12);
    const goods = KINDS.map(() => {
      const [hours, runs, hold, speed] = [rng.int(2, 9), multiple * rng.int(2, Math.floor(36 / multiple)), rng.int(2, 24), 10 * rng.int(3, 24)];
      const size = (2 * runs * rate * hours) / hold;
      const demand = size * runs;
      return { hours, runs, hold, speed, size, demand, work: demand / speed, stretched: size * k };
    });
    if (!goods.every((g) => whole(g.size / 10, g.work, g.stretched) && g.size >= 200 && g.size <= 6000 && g.work >= 60 && g.work <= 1800)) return null;
    const [set, make] = [add(goods.map((g) => g.runs * g.hours)), add(goods.map((g) => g.work))];
    const room = make + set / k;
    const cost = add(goods.map((g) => g.size * g.hold));
    const extra = cost * ((k + 1 / k) / 2 - 1);
    return whole(room / 10, extra) && goods[0]!.hours !== goods[1]!.hours && goods[0]!.size !== goods[1]!.size ? { k, rate, goods, set, make, room, missing: set - set / k, cost, extra: Math.round(extra) } : null;
  });
  if (!got) return null;
  const { k, rate, goods, set, make, room, missing, cost, extra } = got;
  const [a, b] = goods as [(typeof goods)[number], (typeof goods)[number]];
  const left = room - make;
  return {
    prompt: {
      text: `${m.firm} makes two kinds of ${m.goods} on one machine, which can work ${count(room)} hours a year. While the machine is being set up, it makes nothing. Each hour of setting up costs ${inr(rate)}.\n\n(a) Find the economic batch of each kind.\n(b) How many hours do making and set-ups need in a year, and how many hours are missing?\n(c) The firm stretches both batches by the same factor until the hours are enough. Find this factor and the new batches.\n(d) What do set-ups and stock cost in a year with the economic batches, and how much more with the stretched ones?\n(e) Name two other ways out, and say when the extra cost in (d) makes them worth a look.`,
      tables: [{ head: ['Kind', 'Demand a year (units)', 'Units made in an hour', 'Hours for a set-up', 'Holding a unit for a year (₹)'], rows: goods.map((g, i) => [KINDS[i] as string, count(g.demand), String(g.speed), String(g.hours), String(g.hold)]) }],
    },
    conventions: ['Demand is even. A batch comes into the store all at once.', 'If all batches are stretched by a factor, the number of set-ups is divided by it.'],
    checkpoints: [
      unitCheck('one', 'Economic batch of the plain kind', a.size, 'Cost of a set-up = its hours × cost of an hour.'),
      unitCheck('two', 'Economic batch of the fancy kind', b.size, 'Cost of a set-up = its hours × cost of an hour.'),
      plainCheck('set', 'Hours of set-ups in a year, both kinds', set, 'Demand ÷ batch × hours for a set-up, kind by kind.', (o) => (a.demand / (o.one || 1)) * a.hours + (b.demand / (o.two || 1)) * b.hours, 0.2),
      plainCheck('missing', 'Hours missing in a year', missing, 'Making + set-ups − hours of the machine.', (o) => make + (o.set ?? 0) - room),
      rupeeCheck('cost', 'Yearly cost with the economic batches', cost, 'At the economic batch: batch × holding cost of a unit, for each kind.', (o) => (o.one ?? 0) * a.hold + (o.two ?? 0) * b.hold),
      rupeeCheck('extra', 'Extra cost of a year with the stretched batches', extra, 'Set-ups are divided by the factor, stock is multiplied by it.'),
    ],
    answer: [
      { text: `**(a) Economic batches**\n${goods.map((g, i) => `${KINDS[i]}: a set-up costs ${g.hours} × ${inr(rate)} = ${inr(g.hours * rate)}. √(2 × ${count(g.demand)} × ${count(g.hours * rate)} ÷ ${g.hold}) = **${count(g.size)} units**.`).join('\n')}` },
      {
        text: '**(b) Hours of a year**',
        tables: [
          {
            caption: 'Hours needed with the economic batches',
            head: ['Kind', 'Making', 'Set-ups', 'Hours for set-ups'],
            rows: [...goods.map((g, i) => [KINDS[i] as string, `${count(g.demand)} ÷ ${g.speed} = ${count(g.work)}`, `${count(g.demand)} ÷ ${count(g.size)} = ${g.runs}`, `${g.runs} × ${g.hours} = ${count(g.runs * g.hours)}`]), ['**Together**', `**${count(make)}**`, `**${a.runs + b.runs}**`, `**${count(set)}**`]],
          },
        ],
      },
      { text: `Needed: ${count(make)} + ${count(set)} = ${count(make + set)} hours. The machine has ${count(room)}. So **${count(missing)} hours** are missing.` },
      { text: `**(c) Stretched batches**\nThe hours for making cannot be cut. For set-ups, ${count(room)} − ${count(make)} = ${count(left)} hours are left. Factor: ${count(set)} ÷ ${count(left)} = **${dec(k, 2)}**.\n${goods.map((g, i) => `${KINDS[i]}: ${count(g.size)} × ${dec(k, 2)} = **${count(g.stretched)} units** in ${count(g.runs / k)} runs.`).join(' ')}` },
      { text: `**(d) Cost of a year**\nWith the economic batches: ${goods.map((g) => `${count(g.size)} × ${inr(g.hold)}`).join(' + ')} = **${inr(cost)}**, half for set-ups and half for stock.\nWith the stretched ones: ${inr(cost / 2)} ÷ ${dec(k, 2)} + ${inr(cost / 2)} × ${dec(k, 2)} = ${inr(cost + extra)}. This is **${inr(extra)}** more.` },
      { text: `**(e) Other ways out**\n- **Shorter set-ups:** they save hours and money at once, and the batches may even get smaller.\n- **More hours:** overtime, or some of the work given to another firm.\n- **A machine that works faster,** as this cuts the hours for making.\nEach of these is worth a look if it brings the ${count(missing)} hours for less than ${inr(extra)} a year.` },
    ],
    guide: [
      step(1, `Economic batch of the plain kind: ${count(a.size)} units`),
      step(1, `Economic batch of the fancy kind: ${count(b.size)} units`),
      step(1, `${count(make)} hours of making and ${count(set)} hours of set-ups`),
      step(1, `${count(missing)} hours missing`),
      step(1, `Factor ${dec(k, 2)} and batches of ${count(a.stretched)} and ${count(b.stretched)} units`),
      step(1, `Yearly cost of ${inr(cost)}, and ${inr(extra)} more with the stretched batches`),
      step(1, `Two other ways out, measured against ${inr(extra)} a year`),
    ],
    watch: [
      'The table gives hours for a set-up. Turn them into rupees before you use the formula.',
      'The factor comes from the hours for set-ups only. Hours for making stay as they are.',
      'With larger batches, set-ups get cheaper and stock gets dearer. Work out both.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [d, speed, hours, hold] = [1, 2, 3, 4].map((c) => printedColumn(s, c)) as [number[], number[], number[], number[]];
  const [room, rate] = [grab(s, /can work ([\d,]+) hours/), grab(s, /setting up costs ₹ ([\d,]+)/)];
  const cost = (i: number, x: number) => (d[i]! / x) * hours[i]! * rate + (x / 2) * hold[i]!;
  const best = [0, 1].map((i) => {
    let x = 10;
    while (cost(i, x + 10) < cost(i, x)) x += 10;
    return x;
  });
  const set = add(best.map((x, i) => (d[i]! / x) * hours[i]!));
  const make = add(d.map((x, i) => x / speed[i]!));
  const old = add(best.map((x, i) => cost(i, x)));
  const k = set / (room - make);
  return agrees(s, { one: best[0]!, two: best[1]!, set, missing: set + make - room, cost: old, extra: add(best.map((x, i) => cost(i, x * k))) - old });
}

export const machineUnit = unitsFor('T07')(3, 'Two goods, one machine, too few hours', 'Economic batches, hours of set-ups, batches stretched to fit, and what this costs', { build, verify });
