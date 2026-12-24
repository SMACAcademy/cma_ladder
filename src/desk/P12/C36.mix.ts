/** C36.d1: find the resource that binds, build the best mix around a promise, and value overtime. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, grab, lower, mixOf, pickGoods, ranked, rupeeCheck, statement, total, unitCheck } from './C36.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const g = pickGoods(rng);
  const hours = rng.shuffle([2, 3, 4, 5, 6]).slice(0, 3);
  const kg = hours.map(() => rng.int(1, 6));
  const per = rng.shuffle([15, 18, 20, 24, 25, 30, 32, 36, 40]).slice(0, 3);
  const variable = hours.map(() => rng.step(60, 240, 10));
  const demand = hours.map(() => rng.step(500, 1500, 50));
  const each = hours.map((h, i) => h * at(per, i));
  const [first, second, third] = ranked(per);
  const needH = total(hours, demand);
  const needK = total(kg, demand);
  const promise = rng.step(100, 300, 50);
  const promised = [0, 1, 2].map((i) => (i === third ? promise : 0));
  // Enough hours for the first product and the promise, and a part of the second.
  const units2 = rng.step(100, at(demand, second) - 100, 50);
  const haveH = at(demand, first) * at(hours, first) + promise * at(hours, third) + units2 * at(hours, second);
  const haveK = needK + rng.step(200, 1500, 100);
  const free = mixOf(each, hours, demand, haveH);
  const plan = mixOf(each, hours, demand, haveH, promised);
  const best = total(free, each);
  const kept = total(plan, each);
  const gapHours = (at(demand, second) - units2) * at(hours, second);
  const premium = rng.int(5, at(per, second) - 4);
  const extra = Math.min(at(hours, second) * rng.step(50, 300, 10), gapHours);
  const gain = extra * (at(per, second) - premium);
  if (at(per, second) - at(per, third) < 2 || at(per, first) - at(per, second) < 2 || at(plan, second) !== units2 || at(plan, third) !== promise) return null;
  if (total(free, hours) !== haveH || at(free, third) !== 0 || haveK === haveH || best - kept < 200 || !clean(best, kept, gain) || extra % at(hours, second) !== 0) return null;
  const [n1, n2, n3] = [first, second, third].map((i) => g.names[i] as string) as [string, string, string];
  const Stuff = g.stuff.charAt(0).toUpperCase() + g.stuff.slice(1);
  const fixed = 10_000 * Math.max(1, Math.round((kept * (0.5 + 0.3 * rng.next())) / 10_000));

  return {
    prompt: {
      text: `${g.firm} makes three products. For next month it has ${num(haveH)} machine hours and ${num(haveK)} kg of ${g.stuff}. Fixed cost is ${inr(fixed)} a month. The firm has promised a shop ${num(promise)} ${lower(n3)}, which are part of the demand shown.\n\n(a) Show which resource limits the output of the month.\n(b) Work out the mix that earns the most while the promise is kept, and the profit it gives.\n(c) What does the promise cost the firm in profit?\n(d) The machines can be run ${num(extra)} hours longer in the month, at ${inr(premium)} an hour above the normal running cost. Should the firm do so, and by how much would profit change?`,
      tables: [
        {
          head: ['Per unit', ...g.names],
          rows: [
            ['Selling price', ...each.map((c, i) => inr(c + at(variable, i)))],
            ['Variable cost', ...variable.map(inr)],
            ['Machine hours', ...hours.map(String)],
            [`${Stuff} (kg)`, ...kg.map(String)],
            ['Demand for the month (units)', ...demand.map(num)],
          ],
        },
      ],
    },
    conventions: ['Variable cost includes the normal running cost of the machines.', 'There is no stock at the start or the end of the month.'],
    checkpoints: [
      rupeeCheck('kept', 'Contribution of the best mix with the promise kept', kept, 'Put the promised units in first. Then follow the ranking per machine hour.'),
      rupeeCheck('profit', 'Profit of that mix', kept - fixed, 'Contribution less the fixed cost of the month.', (o) => (o.kept ?? 0) - fixed),
      unitCheck('second', `Units of the second-ranked product in that mix`, units2, 'Take off the hours of the promise and of the best product. What do the other hours make?'),
      rupeeCheck('best', 'Contribution of the best mix if there were no promise', best, 'Give all the hours to the products in the order of the ranking.'),
      rupeeCheck('cost', 'Cost of the promise', best - kept, 'Compare the two mixes.', (o) => (o.best ?? 0) - (o.kept ?? 0)),
      rupeeCheck('gain', 'Rise in profit from the longer hours', gain, 'Which product would the new hours make? Take off the extra running cost.'),
    ],
    answer: [
      {
        text: '**(a) The limiting factor**',
        tables: [
          statement('Need of the whole demand', ['Machine hours', `${Stuff} (kg)`], [
            ...g.names.map((x, i): [string, number, number] => [`${x}, ${num(at(demand, i))} units`, at(demand, i) * at(hours, i), at(demand, i) * at(kg, i)]),
            ['**Needed**', needH, needK],
            ['Available', haveH, haveK],
            ['**Short by**', needH - haveH, 'Enough'],
          ]),
        ],
      },
      { text: `Machine hours are the limiting factor. There is enough ${g.stuff} for the whole demand, so the kilograms per unit play no part in the ranking.` },
      {
        text: '**(b) The best mix with the promise kept**',
        tables: [
          statement('Ranking', [...g.names], [
            ['Contribution per unit (₹)', ...each],
            ['Contribution per machine hour (₹)', ...per],
            ['Rank', ...[0, 1, 2].map((i) => String([first, second, third].indexOf(i) + 1))],
          ]),
          statement('Mix for the month', ['Units', 'Machine hours', 'Contribution (₹)'], [
            [`${n3}, as promised`, promise, promise * at(hours, third), promise * at(each, third)],
            [`${n1}, full demand`, at(plan, first), at(plan, first) * at(hours, first), at(plan, first) * at(each, first)],
            [`${n2}, with the hours left`, units2, units2 * at(hours, second), units2 * at(each, second)],
            ['**Contribution**', null, haveH, kept],
            ['Less: Fixed cost', null, null, fixed],
            ['**Profit or (loss)**', null, null, kept - fixed],
          ]),
        ],
      },
      {
        text: `**(c) Cost of the promise**\nWithout it, the ${num(promise * at(hours, third))} hours would make ${num(at(free, second) - units2)} more ${lower(n2)}. Contribution would be ${inr(best)}.\nCost of the promise: ${inr(best)} − ${inr(kept)} = **${inr(best - kept)}**.\nProof: ${num(promise * at(hours, third))} hours × (${inr(at(per, second))} − ${inr(at(per, third))}) = ${inr(best - kept)}.`,
      },
      {
        text: `**(d) Longer hours**\nAll the ${lower(n1)} that can be sold are made already. The new hours would make ${lower(n2)}, of which ${num(at(demand, second) - units2)} are still wanted. ${num(extra)} hours make ${num(extra / at(hours, second))} units.\nGain: ${num(extra)} × (${inr(at(per, second))} − ${inr(premium)}) = **${inr(gain)}**. The firm should run the machines longer. It would pay up to ${inr(at(per, second))} an hour above the normal cost.`,
      },
    ],
    guide: [
      step(1, `Needs of the whole demand set against both resources: machine hours short by ${num(needH - haveH)}, and ${g.stuff} enough`),
      step(1, `Contribution per machine hour, and the ranking ${n1}, ${n2}, ${n3}`),
      step(1, `${num(promise)} ${lower(n3)} put in first, then ${num(at(plan, first))} ${lower(n1)}`),
      step(1, `${num(units2)} ${lower(n2)} from the hours left, a contribution of ${inr(kept)}, and the ${kept >= fixed ? 'profit' : 'loss'} after fixed cost`),
      step(1, `Cost of the promise, ${inr(best - kept)}`),
      step(1, `New hours go to ${lower(n2)}, with the reason`),
      step(1, `Gain of ${inr(gain)}, after the extra running cost`),
    ],
    watch: [
      `Do not rank by contribution per kilogram. ${Stuff} is not short.`,
      `The new hours are worth what they earn on ${lower(n2)}, and not on ${lower(n1)}.`,
      'Take the promised units out of the demand before you use the ranking, so that they are not made twice.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const material = s.prompt.tables?.[0]?.rows.find((r) => r[0]?.endsWith(' (kg)'))?.[0] ?? '';
  const row = (l: string) => [1, 2, 3].map((c) => figure(s, l, c));
  const [price, cost, hours, kg, demand] = ['Selling price', 'Variable cost', 'Machine hours', material, 'Demand for the month (units)'].map(row) as [number[], number[], number[], number[], number[]];
  const [H, K] = [grab(s, /has ([\d,]+) machine/), grab(s, /and ([\d,]+) kg of /)];
  const fixed = grab(s, /Fixed cost is ₹ ([\d,]+)/);
  const [more, premium] = [grab(s, /run ([\d,]+) hours longer/), grab(s, /at ₹ ([\d,]+) an hour above/)];
  const heads = s.prompt.tables?.[0]?.head ?? [];
  const promised = [1, 2, 3].map((c) => (s.prompt.text.includes(`${num(grab(s, /promised a shop ([\d,]+)/))} ${lower(heads[c] as string)},`) ? grab(s, /promised a shop ([\d,]+)/) : 0));
  const each = price.map((p, i) => p - at(cost, i));
  /** The most from the hours, trying every order of the three products after the promised units. */
  const run = (available: number, first: readonly number[]) => {
    let best = { worth: -Infinity, units: [0, 0, 0] };
    for (const o of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
      const units = [...first];
      let left = available - total(first, hours);
      for (const i of o) {
        const u = Math.min(at(demand, i) - at(units, i), left / at(hours, i));
        units[i] = at(units, i) + u;
        left -= u * at(hours, i);
      }
      const worth = total(units, each);
      if (worth > best.worth) best = { worth, units };
    }
    return best;
  };
  const [kept, free, longer] = [run(H, promised), run(H, [0, 0, 0]), run(H + more, promised)];
  const rank = ranked(each.map((c, i) => c / at(hours, i)));
  return total(kg, demand) <= K && total(hours, demand) > H && agrees(s, { kept: kept.worth, profit: kept.worth - fixed, second: at(kept.units, rank[1]), best: free.worth, cost: free.worth - kept.worth, gain: longer.worth - kept.worth - more * premium });
}

export const mixUnit = unitsFor('C36')(1, 'Which resource is short, and the best mix around a promise', 'The limiting factor, the best mix and profit, the cost of a promise, and longer machine hours', { build, verify });
