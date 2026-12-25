/** T06.d2: a product tree with a part used at two levels: net requirement at each level, cost of the purchases, and the latest weeks for the orders. */
import { requirements, type Tree } from '@/engine/operations/mrp';
import type { Rng } from '@/generators/rng';
import { cap1, one, pickMakerOf } from '@/generators/T/T06.shared';
import type { DeskSheet } from '../types';
import { count, drawUntil, grab, plainCheck, printedColumn, rupeeCheck, unitCheck } from './T02.kit';
import { agrees, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const w = pickMakerOf(rng);
  const got = drawUntil(() => {
    const [a, c, b, d] = [rng.int(2, 4), rng.int(4, 9), rng.int(2, 6), rng.int(2, 7)];
    const order = 50 * rng.int(6, 20);
    const stock = { top: 10 * rng.int(2, 9), sub: 10 * rng.int(4, 20), part: 50 * rng.int(3, 14), small: 100 * rng.int(3, 15) };
    const tree: Tree = { top: [{ part: 'sub', per: a }, { part: 'small', per: c }], sub: [{ part: 'part', per: b }, { part: 'small', per: d }] };
    const r = requirements(tree, 'top', order, stock);
    const price = [rng.int(6, 40), rng.int(1, 5)] as const;
    const lead = [rng.int(1, 2), rng.int(2, 3), rng.int(2, 5), rng.int(1, 4)] as const;
    const [n0, n1, n2, n3] = [r.top?.net ?? 0, r.sub?.net ?? 0, r.part?.net ?? 0, r.small?.net ?? 0];
    return b !== d && c !== d && n1 > 100 && n2 > 200 && n3 > 400 && lead[2] !== lead[3] ? { a, b, c, d, order, stock, r, price, lead, n0, n1, n2, n3 } : null;
  });
  if (!got) return null;
  const { a, b, c, d, order, stock, r, price, lead, n0, n1, n2, n3 } = got;
  const due = rng.int(16, 30);
  const [assembly, subs] = [due - lead[0], due - lead[0] - lead[1]];
  // Small parts are needed first when the lots of the sub-assembly are started.
  const [partWeek, smallWeek] = [subs - lead[2], subs - lead[3]];
  const cost = n2 * price[0] + n3 * price[1];
  const first = Math.min(partWeek, smallWeek);
  const singular = one(w.goods);
  return {
    prompt: {
      text: `${w.firm} has to deliver ${count(order)} ${w.goods} at the start of week ${due}. Each ${singular} is assembled from ${a} ${w.sub} and ${c} ${w.small}. Each ${one(w.sub)} is made from ${b} ${w.part} and ${d} ${w.small}. The ${w.part} and the ${w.small} are bought.\n\n(a) How many ${w.goods} and how many ${w.sub} have to be made?\n(b) How many ${w.part} and how many ${w.small} have to be bought, and what do these purchases cost?\n(c) In which week must each kind of work start at the latest, and in which weeks must the two orders go out?\n(d) Today is the start of week ${first + 1}. What does this mean, and what can the planner do?`,
      tables: [
        {
          head: ['Item', 'In stock', 'Lead time (weeks)', 'Price a unit'],
          rows: [
            [cap1(w.goods), count(stock.top), String(lead[0]), '–'],
            [cap1(w.sub), count(stock.sub), String(lead[1]), '–'],
            [cap1(w.part), count(stock.part), String(lead[2]), inr(price[0])],
            [cap1(w.small), count(stock.small), String(lead[3]), inr(price[1])],
          ],
        },
      ],
    },
    conventions: ['Only what is missing is made or bought. Nothing else is on order.', `All ${w.small} are bought in one order, in time for the first use.`, 'Lead time runs from the start of the work, or from the order, until the item can be used.'],
    checkpoints: [
      unitCheck('sub', `${cap1(w.sub)} to be made`, n1, `Take the ${w.goods} in stock off the order. Then × ${a}, less the ${w.sub} in stock.`),
      unitCheck('part', `${cap1(w.part)} to be bought`, n2, `${cap1(w.sub)} to be made × ${b}, less stock.`, (o) => (o.sub ?? 0) * b - stock.part),
      unitCheck('small', `${cap1(w.small)} to be bought`, n3, 'They are needed at two levels. Add up both needs, then take off the stock once.', (o) => n0 * c + (o.sub ?? 0) * d - stock.small),
      rupeeCheck('cost', 'Cost of the purchases', cost, 'Units bought × price, for both items.', (o) => (o.part ?? 0) * price[0] + (o.small ?? 0) * price[1]),
      plainCheck('partWeek', `Latest week for the order of ${w.part}`, partWeek, 'Count back from the delivery: assembly, sub-assembly, supplier.'),
      plainCheck('smallWeek', `Latest week for the order of ${w.small}`, smallWeek, `When are the first ${w.small} used?`),
    ],
    answer: [
      { text: `**(a) To be made**\n${cap1(w.goods)}: ${count(order)} − ${count(stock.top)} = **${count(n0)}**.\n${cap1(w.sub)}: ${count(n0)} × ${a} − ${count(stock.sub)} = ${count(r.sub?.gross ?? 0)} − ${count(stock.sub)} = **${count(n1)}**.` },
      {
        text: `**(b) To be bought**\n${cap1(w.part)}: ${count(n1)} × ${b} − ${count(stock.part)} = **${count(n2)}**.\n${cap1(w.small)}: ${count(n0)} × ${c} + ${count(n1)} × ${d} = ${count(r.small?.gross ?? 0)}. Less stock of ${count(stock.small)}: **${count(n3)}**.`,
        tables: [{ caption: 'Cost of the purchases', head: ['Item', 'Units', 'Price', 'Cost'], rows: [[cap1(w.part), count(n2), inr(price[0]), inr(n2 * price[0])], [cap1(w.small), count(n3), inr(price[1]), inr(n3 * price[1])], ['**Together**', '', '', `**${inr(cost)}**`]] }],
      },
      {
        text: '**(c) Weeks**\nCount back from the delivery.',
        tables: [
          {
            caption: 'Latest start of work and latest orders',
            head: ['Step', 'Working', 'Start of week'],
            rows: [
              [`Assembly of ${w.goods}`, `${due} − ${lead[0]}`, `**${assembly}**`],
              [`Work on ${w.sub}`, `${assembly} − ${lead[1]}`, `**${subs}**`],
              [`Order of ${w.part}`, `${subs} − ${lead[2]}`, `**${partWeek}**`],
              [`Order of ${w.small}`, `${subs} − ${lead[3]}`, `**${smallWeek}**`],
            ],
          },
        ],
      },
      { text: `The ${w.small} are used for the ${w.sub} first, so their order follows the week in which that work starts.` },
      { text: `**(d) Too late?**\nThe order of the ${partWeek < smallWeek ? w.part : w.small} should have gone out in week ${first}, a week ago. With the usual lead times, delivery would be a week late. The planner can ask the supplier for faster delivery, start with the parts that are in stock, shorten the work by overtime, or deliver a part of the ${w.goods} on time and the rest a week later. Only if nothing helps does the date in the master schedule have to be changed, and the customer must be told at once.` },
    ],
    guide: [
      step(1, `${count(n0)} ${w.goods} and ${count(n1)} ${w.sub} to be made`),
      step(1, `${count(n2)} ${w.part} to be bought`),
      step(1, `${count(n3)} ${w.small}, with both levels added up before the stock is taken off`),
      step(1, `Cost of the purchases: ${inr(cost)}`),
      step(1, `Assembly from week ${assembly}, and work on the ${w.sub} from week ${subs}`),
      step(1, `Orders in week ${partWeek} for the ${w.part} and in week ${smallWeek} for the ${w.small}`),
      step(1, 'The plan is a week late, with two sensible steps against it'),
    ],
    watch: [
      `Take off the stock of ${w.small} only once, although they are used at two levels.`,
      `Do not multiply the whole order of ${count(order)} down the tree. Use what is still to be made at each level.`,
      'The lead times of different branches are not added. Only steps that follow each other are.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const m = /from (\d+) .+? and (\d+) .+? from (\d+) .+? and (\d+) /.exec(s.prompt.text);
  const [a, c, b, d] = [1, 2, 3, 4].map((i) => Number(m?.[i])) as [number, number, number, number];
  const [stock, lead, price] = [printedColumn(s, 1), printedColumn(s, 2), printedColumn(s, 3)];
  const order = grab(s, /deliver ([\d,]+)/);
  const due = grab(s, /start of week (\d+)\./);
  const at = (xs: number[], i: number) => xs[i] as number;
  // As if nothing were in stock, less all that sits inside the stock of the upper levels.
  const part = order * a * b - at(stock, 0) * a * b - at(stock, 1) * b - at(stock, 2);
  const small = order * (c + a * d) - at(stock, 0) * (c + a * d) - at(stock, 1) * d - at(stock, 3);
  const back = due - at(lead, 0) - at(lead, 1);
  return agrees(s, { sub: (order - at(stock, 0)) * a - at(stock, 1), part, small, cost: part * at(price, 2) + small * at(price, 3), partWeek: back - at(lead, 2), smallWeek: back - at(lead, 3) });
}

export const treeUnit = unitsFor('T06')(2, 'A part used at two levels', 'Net requirement at each level, the cost of the purchases, and the latest weeks for work and orders', { build, verify });
