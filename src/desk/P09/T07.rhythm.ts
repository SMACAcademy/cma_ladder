/** T07.d1: goods that come in day by day. Economic batch, rhythm of the runs, highest stock, and what the present batch costs too much. */
import { runPlan } from '@/engine/operations/runs';
import type { Rng } from '@/generators/rng';
import { pickBatcher, runCase, whole } from '@/generators/T/T07.shared';
import type { DeskSheet } from '../types';
import { count, dec, drawUntil, grab, plainCheck, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const m = pickBatcher(rng);
  const prep = rng.int(1, 3);
  const got = drawUntil(() => {
    const c = runCase(rng);
    if (c === null) return null;
    const old = c.size * rng.pick([0.4, 0.5, 0.8, 1.25, 2, 2.5]);
    const now = runPlan(c, old);
    const gap = Math.round((now.total - c.plan.total) * 1e6) / 1e6;
    return whole(old, now.runs, now.setUp, now.highest, now.hold, gap) && c.plan.free > prep + 1 && c.plan.runs >= 3 && gap >= 100 ? { c, old, now, gap } : null;
  });
  if (!got) return null;
  const { c, old, now, gap } = got;
  const p = c.plan;
  const share = 1 - c.use / c.make;
  return {
    prompt: {
      text: `${m.firm} sells ${count(c.use)} ${m.goods} on each of its ${c.days} working days a year. Its machine makes ${count(c.make)} a day. The output of each day goes into the store at once, and customers are served from there also while the machine runs. A set-up costs ${inr(c.setUp)}, and holding a unit costs ${inr(c.hold)} a year. At present, batches of ${count(old)} are made.\n\n(a) Find the economic batch quantity.\n(b) For this batch, how many days does a run take, and for how many days is the machine then free?\n(c) What is the highest stock?\n(d) What do set-ups and stock cost in a year with the economic batch? How much is saved against the present batch?\n(e) Getting the machine ready takes ${prep} ${prep === 1 ? 'day' : 'days'}. At which stock must this begin? Is there a limit to the length of the preparation?`,
    },
    conventions: ['Demand is even. Each run starts when the store is empty, and no safety stock is held.', 'The average stock is half of the highest stock.'],
    checkpoints: [
      unitCheck('ebq', 'Economic batch quantity', c.size, 'Multiply the holding cost by 1 − demand of a day ÷ output of a day.'),
      plainCheck('making', 'Days of a run', p.making, 'Batch ÷ output of a day.', (o) => (o.ebq ?? 0) / c.make),
      plainCheck('free', 'Days without a run in each round', p.free, 'Days that the batch lasts, less days of the run.', (o) => (o.ebq ?? 0) / c.use - (o.making ?? 0)),
      unitCheck('top', 'Highest stock', p.highest, 'Growth of the stock in a day × days of the run.', (o) => (c.make - c.use) * (o.making ?? 0)),
      rupeeCheck('cost', 'Cost of set-ups and stock in a year', p.total, 'Runs × cost of a set-up + half of the highest stock × holding cost.'),
      rupeeCheck('gap', 'Saving in a year against the present batch', gap, 'Work out the same two costs for the present batch.', (o) => now.total - (o.cost ?? 0)),
    ],
    answer: [
      { text: `**(a) Economic batch**\nDemand of a year: ${count(c.use)} × ${c.days} = ${count(c.demand)}. Share of the output that is stored: 1 − ${count(c.use)} ÷ ${count(c.make)} = ${dec(share, 3)}.\n√(2 × ${count(c.demand)} × ${count(c.setUp)} ÷ (${c.hold} × ${dec(share, 3)})) = √${count(c.size * c.size)} = **${count(c.size)} units**.` },
      { text: `**(b) Rhythm**\nA run takes ${count(c.size)} ÷ ${count(c.make)} = **${p.making} days**. The batch lasts for ${count(c.size)} ÷ ${count(c.use)} = ${p.cycle} days. So the machine is free for ${p.cycle} − ${p.making} = **${p.free} days**.` },
      { text: `**(c) Highest stock**\nThe stock grows by ${count(c.make)} − ${count(c.use)} = ${count(c.make - c.use)} units a day: ${count(c.make - c.use)} × ${p.making} = **${count(p.highest)} units**.` },
      {
        text: '**(d) Cost of a year**',
        tables: [
          {
            caption: 'The two batches compared',
            head: ['', `Batch of ${count(c.size)}`, `Batch of ${count(old)}`],
            rows: [
              ['Runs a year', dec(p.runs, 2), dec(now.runs, 2)],
              [`Set-ups (× ${inr(c.setUp)})`, inr(p.setUp), inr(now.setUp)],
              ['Highest stock (units)', count(p.highest), count(now.highest)],
              [`Stock (half of it × ${inr(c.hold)})`, inr(p.hold), inr(now.hold)],
              ['**Together**', `**${inr(p.total)}**`, `**${inr(now.total)}**`],
            ],
          },
        ],
      },
      { text: `The economic batch saves **${inr(gap)}** a year. As a check, its two costs are equal.` },
      { text: `**(e) Start of the preparation**\nDuring the preparation, ${count(c.use)} × ${prep} = **${count(c.use * prep)} units** are sold. It has to begin when the stock has fallen to this level.\nThe machine is free for ${p.free} days in each round. The preparation has to fit into this time. The longer it takes, the less time is left for other goods.` },
    ],
    guide: [
      step(1, `Share of the output that is stored: ${dec(share, 3)}`),
      step(1, `Economic batch of ${count(c.size)} units`),
      step(1, `Run of ${p.making} days and ${p.free} free days`),
      step(1, `Highest stock of ${count(p.highest)} units`),
      step(1, `Yearly cost of ${inr(p.total)} with the economic batch`),
      step(1, `Saving of ${inr(gap)} against the present batch`),
      step(1, `Preparation from a stock of ${count(c.use * prep)} units, within the ${p.free} free days`),
    ],
    watch: [
      'The holding cost is multiplied by the share that is stored, and not by the share that is sold during the run.',
      `The highest stock is ${count(p.highest)} units and not the full batch.`,
      'Use the highest stock for the average as well. Half the batch would be too much.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [use, days, make] = [grab(s, /sells ([\d,]+)/), grab(s, /its (\d+) working/), grab(s, /makes ([\d,]+) a day/)];
  const [setUp, hold, old] = [grab(s, /set-up costs ₹ ([\d,]+)/), grab(s, /unit costs ₹ ([\d,]+) a year/), grab(s, /batches of ([\d,]+) are made/)];
  // Cost of a year for a run of so many days.
  const cost = (run: number) => ((use * days) / (run * make)) * setUp + (((make - use) * run) / 2) * hold;
  let making = 1;
  while (cost(making + 1) < cost(making)) making++;
  return agrees(s, { ebq: making * make, making, free: (making * (make - use)) / use, top: making * (make - use), cost: cost(making), gap: cost(old / make) - cost(making) });
}

export const rhythmUnit = unitsFor('T07')(1, 'Batches that come in day by day', 'Economic batch, days of the run, free days, highest stock and yearly cost, against the present batch', { build, verify });
