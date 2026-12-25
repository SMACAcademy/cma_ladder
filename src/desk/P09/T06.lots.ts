/** T06.d3: three ways of forming lots over six weeks, with set-ups, stock and their costs, and the check of the press. */
import { lotCost } from '@/engine/operations/mrp';
import type { Rng } from '@/generators/rng';
import { pickMakerOf } from '@/generators/T/T06.shared';
import type { DeskSheet } from '../types';
import { add, count, drawUntil, grab, plainCheck, printedColumn, rupeeCheck } from './T02.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const NAMES = ['Lot for lot', 'A lot for each two weeks', 'One lot for all six weeks'] as const;

function build(rng: Rng): DeskSheet | null {
  const w = pickMakerOf(rng);
  const want = rng.int(0, 2);
  const got = drawUntil(() => {
    const need = Array.from({ length: 6 }, () => 10 * rng.int(4, 20));
    const [setUp, hold] = [50 * rng.int(6, 60), rng.int(1, 6)];
    const two = need.map((_, i) => (i % 2 === 0 ? (need[i] as number) + (need[i + 1] as number) : 0));
    const all = [add(need), 0, 0, 0, 0, 0];
    const plans = [need, two, all].map((r) => ({ receipts: r, ...lotCost(need, r, setUp, hold) }));
    const totals = plans.map((p) => p.total);
    const best = totals.indexOf(Math.min(...totals));
    const spread = [...totals].sort((x, y) => x - y) as [number, number, number];
    const [minutes, prep] = [3 * rng.int(2, 6), rng.int(2, 6)];
    const biggest = Math.max(...(plans[best]?.receipts ?? []));
    const hours = (biggest * minutes) / 60;
    const room = 4 * rng.int(5, 40);
    const missing = hours + prep - room;
    return best === want && spread[1] - spread[0] >= 200 && clean(hours) && missing >= 3 && missing <= room * 0.5 && new Set(need).size === 6 ? { need, setUp, hold, plans, best, minutes, prep, biggest, hours, room, missing } : null;
  });
  if (!got) return null;
  const { need, setUp, hold, plans, best, minutes, prep, biggest, hours, room, missing } = got;
  const [each, pair, single] = plans as [(typeof plans)[0], (typeof plans)[0], (typeof plans)[0]];
  const stocks = (r: readonly number[]) => { let t = 0; return need.map((g, i) => (t += (r[i] as number) - g)); };
  const chosen = plans[best] as (typeof plans)[0];
  const line = (p: (typeof plans)[0]) => `${p.setUps} × ${inr(setUp)} + ${count(p.held)} × ${inr(hold)} = ${inr(p.setUps * setUp)} + ${inr(p.held * hold)} = **${inr(p.total)}**`;
  return {
    prompt: {
      text: `The planning table of ${w.firm} shows the net requirement of ${w.part} for six weeks. The firm makes them on its own press. A lot costs ${inr(setUp)} to set up, and holding a unit costs ${inr(hold)} a week.\n\n(a) Work out the number of set-ups and the stock at the end of each week for three ways of forming lots: lot for lot; a lot for each two weeks (weeks 1 and 2, 3 and 4, 5 and 6); and one lot for all six weeks.\n(b) What does each way cost? Which one is the cheapest?\n(c) The press takes ${minutes} minutes for a unit, and ${prep} hours for each set-up. It is free for ${room} hours a week. How many hours are missing in the week with the largest lot of the cheapest way?\n(d) What can the planner do about this, and which kind of planning makes such a check a fixed step?`,
      tables: [{ head: ['Week', `Net requirement (${w.part})`], rows: need.map((x, i) => [String(i + 1), count(x)]) }],
    },
    conventions: ['A lot can be used at the start of the week in which it comes in. Each lot is made in one week.', 'Holding cost is reckoned on the stock at the end of each week.'],
    checkpoints: [
      rupeeCheck('each', 'Cost of lot for lot', each.total, 'Six set-ups, and no stock.'),
      plainCheck('heldPair', 'A lot for each two weeks: stocks at the end of the weeks added up', pair.held, 'At the end of the first week of each pair, the need of the second one is in stock.'),
      rupeeCheck('pair', 'Cost of a lot for each two weeks', pair.total, 'Three set-ups, plus the stocks added up × cost of a week.', (o) => 3 * setUp + (o.heldPair ?? 0) * hold),
      plainCheck('heldOne', 'One lot: stocks at the end of the weeks added up', single.held, 'After each week, all later needs are still in stock.'),
      rupeeCheck('one', 'Cost of one lot for all', single.total, 'One set-up, plus the stocks added up × cost of a week.', (o) => setUp + (o.heldOne ?? 0) * hold),
      plainCheck('missing', 'Hours missing on the press', missing, 'Largest lot × minutes ÷ 60, plus the set-up, less the hours that are free.'),
    ],
    answer: [
      {
        text: '**(a) Lots and stocks**',
        tables: [
          {
            caption: 'Stock at the end of each week',
            head: ['Week', 'Need', 'Two weeks: lot', 'Stock', 'One lot: lot', 'Stock'],
            rows: [...need.map((x, i) => [String(i + 1), count(x), count(pair.receipts[i] as number), count(stocks(pair.receipts)[i] as number), count(single.receipts[i] as number), count(stocks(single.receipts)[i] as number)]), ['**Together**', `**${count(add(need))}**`, '', `**${count(pair.held)}**`, '', `**${count(single.held)}**`]],
          },
        ],
      },
      { text: `Lot for lot has 6 set-ups and no stock at the end of any week. The second way has 3 set-ups, and the third has 1.` },
      { text: `**(b) Costs**\n${NAMES[0]}: 6 × ${inr(setUp)} = **${inr(each.total)}**.\n${NAMES[1]}: ${line(pair)}.\n${NAMES[2]}: 1 × ${inr(setUp)} + ${count(single.held)} × ${inr(hold)} = ${inr(setUp)} + ${inr(single.held * hold)} = **${inr(single.total)}**.\nThe cheapest way is **${(NAMES[best] as string).charAt(0).toLowerCase()}${(NAMES[best] as string).slice(1)}**.` },
      { text: `**(c) The press**\nLargest lot: ${count(biggest)} units. ${count(biggest)} × ${minutes} ÷ 60 = ${count(hours)} hours, plus ${prep} hours of set-up = ${count(hours + prep)} hours. Free: ${room} hours. **Missing: ${count(missing)} hours.**` },
      { text: `**(d) What to do**\nThe planner can start the lot a week earlier, work overtime, split the lot, or give a part of it to another firm. Each of these costs something, so the choice in (b) should be checked again with these costs. Simple material planning does not see the overload, as it looks at parts and dates only. **Closed-loop MRP**, and MRP II with it, sets the planned orders against the hours of each machine and changes the plan where they do not fit.` },
    ],
    guide: [
      step(1, `Six, three and one set-ups`),
      step(1, `Stocks of the two-week lots: ${count(pair.held)} added up`),
      step(1, `Stocks of the single lot: ${count(single.held)} added up`),
      step(1, `Costs of ${inr(each.total)}, ${inr(pair.total)} and ${inr(single.total)}`),
      step(1, `Cheapest way named, at ${inr(chosen.total)}`),
      step(1, `${count(missing)} hours missing on the press, with the set-up counted`),
      step(1, 'Two sensible steps, and closed-loop MRP or MRP II named'),
    ],
    watch: [
      'Units that are used in the week of their receipt cause no holding cost here.',
      'A unit for week 6 waits for five weeks if all is made at once.',
      `Set-up time of the press and set-up cost are different things. Part (c) is about hours.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const need = printedColumn(s, 1);
  const [setUp, hold] = [grab(s, /costs ₹ ([\d,]+) to set up/), grab(s, /unit costs ₹ (\d+) a week/)];
  const x = (i: number) => need[i] as number;
  const heldPair = x(1) + x(3) + x(5);
  const heldOne = need.reduce((t, g, i) => t + g * i, 0);
  const costs = [6 * setUp, 3 * setUp + heldPair * hold, setUp + heldOne * hold] as const;
  const lots = [Math.max(...need), Math.max(x(0) + x(1), x(2) + x(3), x(4) + x(5)), add(need)];
  const biggest = lots[costs.indexOf(Math.min(...costs) as never)] as number;
  const missing = (biggest * grab(s, /takes (\d+) minutes/)) / 60 + grab(s, /and (\d+) hours for each set-up/) - grab(s, /free for (\d+) hours/);
  return need.length === 6 && agrees(s, { each: costs[0], heldPair, pair: costs[1], heldOne, one: costs[2], missing });
}

export const lotsUnit = unitsFor('T06')(3, 'Three ways of forming lots', 'Set-ups and stock over six weeks, the cheapest way, and whether the press has room for it', { build, verify });
