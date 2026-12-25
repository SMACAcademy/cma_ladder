/** K23.d3: four months with two busy ones: the same output each month, only what is ordered, or the cheapest mixture of stock and overtime. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { add, agrees, allText, at, grab, inr, num, patient, pickFirm, rupeeCheck, statement, step, unitCheck, unitsFor } from './K21.kit';

const GOODS = [['umbrellas', 'June'], ['school bags', 'March'], ['room heaters', 'October'], ['water coolers', 'February'], ['lanterns', 'September'], ['rain coats', 'May']] as const;
const YEAR = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;

function build(rng: Rng): DeskSheet | null {
  const [g, first] = rng.pick(GOODS);
  const from = YEAR.indexOf(first);
  const months = [0, 1, 2, 3].map((i) => YEAR[(from + i) % 12] as string);
  const cap = rng.step(3000, 6000, 500);
  const busy = rng.pick([[2, 3], [1, 3]] as const);
  const need = [0, 1, 2, 3].map((i) => (busy.includes(i as never) ? cap + rng.step(400, 1500, 100) : cap - rng.step(400, 2000, 100)));
  const level = add(need) / 4;
  const h = rng.step(6, 20, 1);
  // Overtime costs either less or more than two months in stock.
  const dear = rng.next() < 0.5;
  const o = dear ? 2 * h + rng.int(1, h - 1) : h + rng.int(2, h - 2);
  const most = rng.step(1500, 2000, 100);
  const over = need.map((d) => Math.max(0, d - cap));
  const room = need.map((d) => Math.max(0, cap - d));
  // One month ahead is always cheaper than overtime. Two months ahead are cheaper only if overtime is dear.
  const early = over.map((x, i) => Math.min(x, i > 0 ? (room[i - 1] as number) : 0));
  const two = over.map((x, i) => (dear && i > 1 ? Math.min(x - (early[i] as number), (room[i - 2] as number) - (early[i - 1] as number)) : 0));
  const late = over.map((x, i) => x - (early[i] as number) - (two[i] as number));
  const ends: number[] = [];
  need.reduce((s, d) => { ends.push(s + level - d); return s + level - d; }, 0);
  if (!Number.isInteger(level) || level > cap || level < cap * 0.8 || ends.slice(0, 3).some((x) => x <= 0) || add(early) < 300 || add(late) < (dear ? 0 : 200) || (dear && add(two) < 200)) return null;
  const [levelCost, orderCost, least] = [add(ends) * h, add(over) * o, add(early) * h + add(two) * 2 * h + add(late) * o];
  if (Math.abs(levelCost - orderCost) < 1500 || over.some((x) => x > most)) return null;
  const better = Math.min(levelCost, orderCost);
  const make = need.map((d, i) => Math.min(d, cap) + (early[i + 1] ?? 0) + (two[i + 2] ?? 0) + (late[i] as number));
  const stock = need.map((_, i) => early[i + 1] ?? 0);
  const name = (i: number) => months[i] as string;
  const saveOver = o - h;
  const ways = ([[add(early), h], [add(two), 2 * h], [add(late), o]] as const).filter(([n]) => n > 0);

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${g}. The orders for the next four months are in the table, and all of them must be met in their month. In normal hours the works can make ${num(cap)} a month. The pay for normal hours is the same whatever is made. Overtime can add up to ${num(most)} a month and costs ${inr(o)} more for each piece. A piece that is in stock at the end of a month costs ${inr(h)} for that month.\n\nTwo heads disagree:\n- The works head wants **the same number every month**, without any overtime.\n- The new head of planning has read about just in time and wants to make **only what is ordered in the month**.\n\n(a) What does each of the two plans cost for storing and overtime?\n(b) Find the plan with the least cost, and show the output of each month.\n(c) Reply to both heads. What would you do if the orders of the busy months were not certain?`,
      tables: [{ head: ['Month', ...months], rows: [['Pieces ordered', ...need.map(num)]] }],
    },
    conventions: [`There is no stock at the start of ${name(0)}, and none is wanted at the end of ${name(3)}. Material and all other costs are the same in each plan.`],
    checkpoints: [
      unitCheck('level', 'Same number every month: pieces to make in a month', level, 'All orders of the four months, spread evenly.'),
      rupeeCheck('levelCost', 'Same number every month: cost of storing', levelCost, 'Find the stock at the end of each month, and add the four figures.'),
      unitCheck('over', 'Only what is ordered: pieces made in overtime', add(over), 'What goes beyond normal hours in the busy months?'),
      rupeeCheck('orderCost', 'Only what is ordered: cost of overtime', orderCost, 'These pieces at the additional cost of overtime.', (own) => (own.over ?? 0) * o),
      rupeeCheck('least', 'Least cost for storing and overtime', least, 'Compare one month in stock, two months in stock, and overtime.'),
      rupeeCheck('gain', 'Saved against the better of the two plans', better - least, 'Set the least cost against the lower of the two others.', (own) => Math.min(own.levelCost ?? 0, own.orderCost ?? 0) - (own.least ?? 0)),
    ],
    answer: [
      {
        text: `**(a) The two plans**\n**The same number every month:** ${num(add(need))} ÷ 4 = ${num(level)} a month.`,
        tables: [
          statement('Stock with the same number every month (pieces)', months, [
            ['Made', level, level, level, level],
            ['Ordered', ...need],
            ['**Stock at the end**', ...ends],
          ]),
        ],
      },
      { text: `Cost of storing: ${num(add(ends))} × ${inr(h)} = **${inr(levelCost)}**.\n**Only what is ordered:** overtime for ${over.map((x, i) => (x > 0 ? `${num(x)} in ${name(i)}` : '')).filter(Boolean).join(' and ')}. Together ${num(add(over))} × ${inr(o)} = **${inr(orderCost)}**. There is no stock.` },
      {
        text: `**(b) The plan with the least cost**\nA piece made one month early costs ${inr(h)}, which is less than overtime at ${inr(o)}. Made two months early it costs ${inr(2 * h)}, which is ${dear ? 'still less. Three months would cost more than overtime. So the month before a busy one is filled up first, then the month before that, and only what is still missing is made in overtime' : 'more. So the month before a busy one is filled up in normal hours, and the rest is made in overtime'}.`,
        tables: [
          statement('Output of each month (pieces)', months, [
            ['Made in normal hours for the month', ...need.map((d) => Math.min(d, cap))],
            ['Made in normal hours for the next month', ...stock],
            ...(dear ? [['Made in normal hours for two months later', ...need.map((_, i) => two[i + 2] ?? 0)] as [string, ...number[]]] : []),
            ['Made in overtime', ...late],
            ['**Output**', ...make],
          ]),
        ],
      },
      { text: `Cost: ${ways.map(([n, c]) => `${num(n)} × ${inr(c)}`).join(' + ')} = ${ways.map(([n, c]) => inr(n * c)).join(' + ')} = **${inr(least)}**. This is ${inr(better - least)} less than the better of the two plans.` },
      {
        text: [
          '**(c) Reply to the two heads**',
          `1. **To the works head:** an even output is calm, but it builds up stock early. The stock at the ends of the months adds up to ${num(add(ends))} pieces, at ${inr(h)} each. The staff can use quiet weeks for training and for the care of the machines.`,
          `2. **To the head of planning:** just in time means no stock without a reason. Here there is a reason: ${num(add(early))} pieces made one month early save ${inr(o)} − ${inr(h)} = ${inr(saveOver)} each${dear ? `, and ${num(add(two))} made two months early save ${inr(o - 2 * h)} each` : ''}. Over the years the firm should make overtime cheaper or its capacity more flexible, and then less stock is needed.`,
          `3. **If the orders were not certain,** I would move more pieces from stock to overtime. A piece made early and never sold costs its material, but a piece not yet made costs nothing. If the pieces are of one plain kind and can be sold later, making ahead is safe enough. The answer also depends on how much overtime the staff are ready to work, so this should be agreed with them early.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Same number every month: ${num(level)}, with the stock at the end of each month`),
      step(1, `Cost of storing: ${inr(levelCost)}`),
      step(1, `Only what is ordered: ${num(add(over))} pieces in overtime, ${inr(orderCost)}`),
      step(1, `Order of the ways: one month early ${inr(h)}, ${dear ? `two months early ${inr(2 * h)}, overtime ${inr(o)}` : `overtime ${inr(o)}, two months early ${inr(2 * h)}`}`),
      step(1, `Best plan: ${num(add(early))} pieces one month early${dear ? `, ${num(add(two))} two months early` : ''} and ${add(late) > 0 ? num(add(late)) : 'none'} in overtime`),
      step(1, `Least cost: ${inr(least)}, saving ${inr(better - least)}`),
      step(1, 'Reply to both heads, and more overtime in place of stock if orders are not certain'),
    ],
    watch: [
      'Stock is counted at the end of every month, not only once.',
      'Compare the ways piece by piece. The best plan is a mixture.',
      'Check that no month goes beyond normal hours and overtime.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const need = [1, 2, 3, 4].map((c) => at(s, 0, 0, c));
  const [cap, most, o, h] = [grab(s, /can make ([\d,]+) a month/), grab(s, /up to ([\d,]+) a month/), grab(s, /costs ₹ ([\d,]+) more for each/), grab(s, /month costs ₹ ([\d,]+) for that/)];
  // The least cost by going through every output of every month, in steps of 100 pieces.
  const U = 100;
  let best = new Map<number, number>([[0, 0]]);
  for (const d of need) {
    const next = new Map<number, number>();
    for (const [have, cost] of best) {
      for (let x = 0; x <= cap + most; x += U) {
        const end = have + x - d;
        if (end < 0 || end > 8000) continue;
        const c = cost + Math.max(0, x - cap) * o + end * h;
        if (c < (next.get(end) ?? Infinity)) next.set(end, c);
      }
    }
    best = next;
  }
  const least = best.get(0) ?? NaN;
  const level = add(need) / 4;
  const levelCost = [1, 2, 3].reduce((t, k) => t + (k * level - add(need.slice(0, k))) * h, 0);
  const over = add(need.map((d) => Math.max(0, d - cap)));
  // The table of the plan has to meet each month and to cost what is said.
  const rows = s.answer[2]?.tables?.[0]?.rows ?? [];
  const read = (name: string) => [1, 2, 3, 4].map((c) => Number((rows.find((r) => r[0]?.includes(name))?.[c] ?? '').replace(/[*,]/g, '').replace('Nil', '0')));
  const [made, extra] = [read('**Output**'), read('in overtime')];
  let have = 0;
  let cost = 0;
  for (let i = 0; i < 4; i++) {
    have += (made[i] as number) - (need[i] as number);
    if (have < 0 || (extra[i] as number) > most || (made[i] as number) - (extra[i] as number) > cap) return false;
    cost += have * h + (extra[i] as number) * o;
  }
  if (have !== 0 || cost !== least || !allText(s).includes('**(c)')) return false;
  return agrees(s, { level, levelCost, over, orderCost: over * o, least, gain: Math.min(levelCost, over * o) - least });
}

export const seasonUnit = unitsFor('K23')(3, 'A busy season: stock or overtime?', 'The same output each month, only what is ordered, or the cheapest mixture, month by month, with a reply to two heads', { build: patient(build, 6000), verify });
