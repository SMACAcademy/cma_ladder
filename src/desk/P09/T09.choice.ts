/** T09.d2: hand work, a half-automatic and an automatic process compared: where they cross, the choice for a given demand, and its safety. */
import { table } from '@/content/rich';
import { cheapestRanges, sameCost, siteCost } from '@/engine/operations/location';
import { cheapestAt, roomToFall } from '@/engine/operations/process';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, pickFirm, step, unitsFor } from './kit';
import { grab, plainCheck, rupeeCheck } from './T16.kit';

const NAMES = ['By hand', 'Half automatic', 'Automatic'] as const;
const lower = (i: number) => (NAMES[i] as string).toLowerCase();

function build(rng: Rng): DeskSheet | null {
  const goods = rng.pick(['clay lamps', 'cotton masks', 'paper boxes', 'wooden toys', 'brass bells', 'leather belts']);
  const v = [rng.int(40, 60), rng.int(24, 34), rng.int(8, 18)] as const;
  const [x1, x2] = [rng.step(4000, 12_000, 500), rng.step(20_000, 36_000, 1000)];
  const f0 = rng.step(40_000, 120_000, 10_000);
  const f1 = f0 + x1 * (v[0] - v[1]);
  const f2 = f1 + x2 * (v[1] - v[2]);
  const ways = [{ fixed: f0, variable: v[0] }, { fixed: f1, variable: v[1] }, { fixed: f2, variable: v[2] }] as const;
  const top = rng.next() < 0.5;
  const cross = top ? x2 : x1;
  const fall = rng.pick([10, 20, 25, 30, 40]);
  const volume = cross / (1 - fall / 100);
  if (!Number.isInteger(volume) || (!top && volume > 0.85 * x2)) return null;
  const best = cheapestAt(ways, volume);
  const next = best - 1;
  const [bestWay, nextWay] = [ways[best], ways[next]];
  if (!bestWay || !nextWay) return null;
  const costs = ways.map((w) => siteCost(w, volume));
  const total = costs[best] as number;
  // The price leaves a whole profit of the year.
  const price = Math.ceil(total / volume) + rng.int(4, 12);
  const profit = price * volume - total;
  return {
    prompt: {
      text: `${pickFirm(rng)} wants to make ${goods}. Three processes are possible. The table shows their costs. Next year, ${num(volume)} ${goods} can be sold at ${inr(price)} each.\n\n(a) At what volume do “by hand” and “half automatic” cost the same? At what volume do “half automatic” and “automatic”?\n(b) In which range is each process the cheapest?\n(c) Which process should be chosen for next year, and what does it cost in total?\n(d) What is the profit of the year with this process?\n(e) By how many per cent may the volume fall before another process becomes cheaper?\n(f) Give one reason for choosing another process all the same.`,
      tables: [table(['Process', 'Fixed cost a year', 'Cost for each unit'], NAMES.map((n, i) => [n, inr(ways[i]?.fixed ?? 0), inr(ways[i]?.variable ?? 0)]))],
    },
    conventions: ['Total cost = fixed cost + units × cost for each unit.', 'All that is made is sold.'],
    checkpoints: [
      plainCheck('first', 'By hand and half automatic: equal at (units)', x1, 'Divide the extra fixed cost by the saving for each unit.'),
      plainCheck('second', 'Half automatic and automatic: equal at (units)', x2, 'Take the second and the third process now.'),
      rupeeCheck('total', 'Total cost of the best process', total, 'On which side of the two volumes does next year lie?'),
      rupeeCheck('profit', 'Profit of the year', profit, 'Take the total cost from the sales.', (o) => price * volume - (o.total ?? 0)),
      plainCheck('fall', 'The volume may fall by (%)', fall, 'How far is the nearest lower crossing point from the volume of next year?', (o) => (100 * (volume - ((top ? o.second : o.first) ?? 0))) / volume, 0.1),
    ],
    answer: [
      { text: `**(a) Volumes of equal cost**\nBy hand and half automatic: (${inr(f1)} − ${inr(f0)}) ÷ (${inr(v[0])} − ${inr(v[1])}) = ${inr(f1 - f0)} ÷ ${inr(v[0] - v[1])} = **${num(x1)} units**.\nHalf automatic and automatic: (${inr(f2)} − ${inr(f1)}) ÷ (${inr(v[1])} − ${inr(v[2])}) = ${inr(f2 - f1)} ÷ ${inr(v[1] - v[2])} = **${num(x2)} units**.` },
      { text: `**(b) Ranges**\n- Up to ${num(x1)} units: by hand.\n- From ${num(x1)} to ${num(x2)} units: half automatic.\n- Above ${num(x2)} units: automatic.\nAt ${num(x1)} and at ${num(x2)} units themselves, two processes cost the same, and either will do.` },
      {
        text: `**(c) Choice for ${num(volume)} units**`,
        tables: [table(['Process', 'Fixed cost', 'Cost of the units', 'Total'], NAMES.map((n, i) => {
          const bold = (s: string) => (i === best ? `**${s}**` : s);
          return [bold(n), inr(ways[i]?.fixed ?? 0), `${num(volume)} × ${inr(ways[i]?.variable ?? 0)} = ${inr(volume * (ways[i]?.variable ?? 0))}`, bold(inr(costs[i] as number))];
        }))],
      },
      { text: `Choose **${lower(best)}**: ${inr(total)}.` },
      { text: `**(d) Profit**\nSales: ${num(volume)} × ${inr(price)} = ${inr(volume * price)}.\n${inr(volume * price)} − ${inr(total)} = **${inr(profit)}**.` },
      { text: `**(e) How far may the volume fall?**\nBelow ${num(cross)} units, “${lower(next)}” is cheaper.\n(${num(volume)} − ${num(cross)}) ÷ ${num(volume)} = **${fall}%**.` },
      { text: `**(f) A reason for another process**\nAny one of these:\n- The forecast is not certain, and lower fixed costs mean a lower loss if sales are poor.\n- The product may change soon, and people can switch faster than a special machine.\n- One process may give better quality or safer work.\n- The money for the machine may be needed elsewhere.` },
    ],
    guide: [
      step(1, `First volume of equal cost: ${num(x1)} units`),
      step(1, `Second volume of equal cost: ${num(x2)} units`),
      step(1, 'The three ranges, with the right process for each'),
      step(0.5, `The choice for next year: ${lower(best)}`),
      step(1, `Total cost of ${inr(total)}`),
      step(1, `Profit of ${inr(profit)}`),
      step(1, `Room to fall of ${fall}%, measured from the volume of next year`),
      step(0.5, 'One good reason for another process, such as risk or flexibility'),
    ],
    watch: [
      'Divide the difference of the fixed costs, not a whole fixed cost.',
      'Low volume belongs to the low fixed cost, and high volume to the low cost for each unit.',
      'Measure the fall from the expected volume, not from the crossing point.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const ways = (s.prompt.tables?.[0]?.rows ?? []).map((r) => ({ fixed: Number((r[1] ?? '').replace(/[^\d]/g, '')), variable: Number((r[2] ?? '').replace(/[^\d]/g, '')) }));
  const [a, b, c] = ways;
  if (!a || !b || !c) return false;
  const volume = grab(s, /Next year, ([\d,]+) /);
  const price = grab(s, /sold at ₹ ([\d,]+) each/);
  const best = cheapestAt(ways, volume);
  const [way, below] = [ways[best], ways[best - 1]];
  if (!way || !below) return false;
  const ranges = cheapestRanges(ways);
  const total = siteCost(way, volume);
  return ranges.length === 3 && agrees(s, { first: sameCost(a, b), second: sameCost(b, c), total, profit: price * volume - total, fall: roomToFall(way, below, volume) });
}

export const choiceUnit = unitsFor('T09')(2, 'Three processes: where they cross, and which one to choose', 'Volumes of equal cost, ranges, the choice for a demand, profit and how far demand may fall', { build, verify });
