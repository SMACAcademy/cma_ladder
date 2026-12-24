/** T06.d1: the planning tables over nine weeks, for a sub-assembly lot for lot and for its part in fixed packs. */
import { planItem, type PlanRows } from '@/engine/operations/mrp';
import type { Table } from '@/content/types';
import type { Rng } from '@/generators/rng';
import { cap1, one, pickMakerOf } from '@/generators/T/T06.shared';
import type { DeskSheet } from '../types';
import { add, count, drawUntil, grab, plainCheck, printedColumn, unitCheck } from './T02.kit';
import { agrees, step, unitsFor } from './kit';

const WEEKS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/** The planning table: a row for each week, so that it fits a phone. The first row holds the stock at hand. Nil is printed as a dash. */
export function planningTable(caption: string, gross: readonly number[], p: PlanRows, onHand: number, scheduled?: readonly number[]): Table {
  const cols: [string, readonly number[]][] = [
    ['Gross need', gross],
    ...(scheduled ? ([['On order', scheduled]] as [string, readonly number[]][]) : []),
    ['Net need', p.net],
    ['Planned receipt', p.receipts],
    ['Stock at end', p.stock],
    ['Planned order', p.releases],
  ];
  const cell = (h: string, x: number) => (x === 0 ? '–' : h === 'Planned order' ? `**${count(x)}**` : count(x));
  return {
    caption,
    head: ['Week', ...cols.map(([h]) => h)],
    rows: [['Start', ...cols.map(([h]) => (h === 'Stock at end' ? count(onHand) : '–'))], ...gross.map((_, i) => [String(i + 1), ...cols.map(([h, xs]) => cell(h, xs[i] as number))])],
  };
}

function build(rng: Rng): DeskSheet | null {
  const w = pickMakerOf(rng);
  const got = drawUntil(() => {
    // Assembly of the product starts in weeks 4, 6 and 8.
    const [a, b] = [rng.int(1, 3), rng.int(2, 6)];
    const due = [10 * rng.int(4, 15), 10 * rng.int(4, 15), 10 * rng.int(4, 15)];
    const grossSub = WEEKS.map((k) => (k === 4 || k === 6 || k === 8 ? (due[k / 2 - 2] as number) * a : 0));
    const [stockSub, leadSub] = [10 * rng.int(2, 12), 2];
    const sub = planItem({ gross: grossSub, onHand: stockSub, lead: leadSub });
    const grossPart = sub.releases.map((x) => x * b);
    const [stockPart, pack] = [10 * rng.int(4, 20), 100 * rng.int(2, 5)];
    const scheduled = WEEKS.map((k) => (k === 2 ? 50 * rng.int(1, 4) : 0));
    const part = planItem({ gross: grossPart, scheduled, onHand: stockPart, lead: 1, lot: pack });
    const orders = part.releases.filter((x) => x > 0).length;
    // A slip of a tenth in the need shall change the number of packs, so that later figures can follow it.
    const packsFor = (x: number) => Math.ceil((x - stockPart - add(scheduled)) / pack);
    if (packsFor(add(grossPart) * 1.1) === packsFor(add(grossPart)) || add(part.releases) === add(grossPart)) return null;
    return new Set(due).size === 3 && sub.net[3] !== undefined && sub.net[3] > 0 && sub.net[3] < (grossSub[3] as number) && part.late === 0 && orders >= 2 && (part.stock.at(-1) as number) > 0
      ? { a, b, due, grossSub, stockSub, leadSub, sub, grossPart, stockPart, pack, scheduled, part } : null;
  });
  if (!got) return null;
  const { a, b, due, grossSub, stockSub, leadSub, sub, grossPart, stockPart, pack, scheduled, part } = got;
  const coming = add(scheduled);
  const packs = add(part.releases) / pack;
  const firstOrder = part.releases.findIndex((x) => x > 0);
  const naive = add(due) * a * b - stockPart - coming - stockSub;
  return {
    prompt: {
      text: `${w.firm} assembles ${w.goods}. The table shows the master production schedule: the lots that are to be finished, and when. Assembly takes one week. Each ${one(w.goods)} needs ${a} ${a === 1 ? one(w.sub) : w.sub}, and each ${one(w.sub)} needs ${b} ${w.part}.\n${cap1(w.sub)}: ${count(stockSub)} in stock; making a lot takes ${leadSub} weeks; made lot for lot.\n${cap1(w.part)}: ${count(stockPart)} in stock; ${count(coming)} on order, coming in week 2; the supplier takes one week and delivers only packs of ${count(pack)}.\n\n(a) Draw up the planning table of the ${w.sub} for weeks 1 to 9.\n(b) Draw up the planning table of the ${w.part} for the same weeks.\n(c) How many packs are ordered, and in which week does the first order go out?\n(d) A trainee multiplies the finished ${w.goods} by ${a * b} and takes off all stocks and the units on order, piece by piece. Which number of ${w.part} results, and what is wrong with it?`,
      tables: [{ head: ['Finished at the start of week', `${cap1(w.goods)}`], rows: due.map((d, i) => [String(5 + 2 * i), count(d)]) }],
    },
    conventions: ['Units are needed, come in and are ordered at the start of a week. Finished goods are not in stock.', 'Packs are ordered only when the stock would not cover the need.'],
    checkpoints: [
      unitCheck('subs', `${cap1(w.sub)}: planned orders of all weeks`, add(sub.releases), 'Assembly starts one week before the finished lot. Take the stock off the first need.'),
      unitCheck('need', `${cap1(w.part)}: gross requirement of all weeks`, add(grossPart), `Planned orders of ${w.sub} × ${b}, each in the week in which the lot is started.`, (o) => (o.subs ?? 0) * b),
      unitCheck('ordered', `${cap1(w.part)}: planned orders of all weeks`, add(part.releases), 'Take off stock and units on order, then round up to full packs in each week.', (o) => Math.ceil(Math.max(0, (o.need ?? 0) - stockPart - coming) / pack) * pack),
      plainCheck('first', `${cap1(w.part)}: week of the first order`, firstOrder + 1, 'First week with a net requirement, less the time of the supplier.'),
      unitCheck('left', `${cap1(w.part)}: stock at the end of week 9`, part.stock.at(-1) as number, 'Stock + on order + packs − all needs.', (o) => stockPart + coming + (o.ordered ?? 0) - (o.need ?? 0)),
    ],
    answer: [
      { text: `**(a) ${cap1(w.sub)}**\nThe lots of ${w.goods} are finished in weeks 5, 7 and 9, so assembly starts in weeks 4, 6 and 8. Needs: ${due.map((d) => `${count(d)} × ${a} = ${count(d * a)}`).join('; ')}.\nEach row is a week here. You may as well let the weeks run across the top, with a line for each kind of figure.`, tables: [planningTable(`${cap1(w.sub)}: lead time ${leadSub} weeks, lot for lot`, grossSub, sub, stockSub)] },
      { text: `Planned orders together: ${sub.releases.filter((x) => x > 0).map(count).join(' + ')} = **${count(add(sub.releases))}**.` },
      { text: `**(b) ${cap1(w.part)}**\nThe planned orders of the ${w.sub}, × ${b}, are the gross requirement in the same weeks.`, tables: [planningTable(`${cap1(w.part)}: lead time one week, packs of ${count(pack)}`, grossPart, part, stockPart, scheduled)] },
      { text: `Gross requirement together: ${count(add(sub.releases))} × ${b} = **${count(add(grossPart))}**. At the end of week 9, **${count(part.stock.at(-1) as number)}** are left.` },
      { text: `**(c) Orders**\n${count(add(part.releases))} units, or **${packs} packs of ${count(pack)}**, are ordered. The first order goes out at the start of **week ${firstOrder + 1}**.` },
      { text: `**(d) The trainee**\n${count(add(due))} × ${a * b} − ${count(stockSub)} − ${count(stockPart)} − ${count(coming)} = ${count(naive)}. Each ${one(w.sub)} in stock already holds ${b} ${w.part}, but the trainee counts it as one piece. The right net requirement is ${count(add(grossPart))} − ${count(stockPart)} − ${count(coming)} = ${count(add(grossPart) - stockPart - coming)}, or ${count(stockSub * (b - 1))} fewer. The figure also says nothing about weeks and packs.` },
    ],
    guide: [
      step(1, `Needs of ${w.sub} in weeks 4, 6 and 8, one week before the finished lots`),
      step(1, `Stock of ${count(stockSub)} taken off, and orders set back by two weeks: ${count(add(sub.releases))} in all`),
      step(1, `Gross requirement of ${w.part} in the weeks of these orders: ${count(add(grossPart))} in all`),
      step(1, `Stock and the ${count(coming)} on order used first`),
      step(1, `Full packs, ordered one week ahead: ${count(add(part.releases))} units`),
      step(1, `${packs} packs, with the first order in week ${firstOrder + 1}`),
      step(1, `The trainee’s figure of ${count(naive)}, and the reason why it is too high`),
    ],
    watch: [
      `The ${w.part} are needed when a lot of ${w.sub} is started, and not when it is finished.`,
      'What is left of a pack covers a part of the next need.',
      'The planned order stands in the week in which it goes out. The planned receipt stands in the week in which it comes in.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [week, due] = [printedColumn(s, 0), printedColumn(s, 1)];
  const p = s.prompt.text;
  const m = /needs (\d+) .+?, and each .+? needs (\d+) /.exec(p);
  const [a, b] = [Number(m?.[1]), Number(m?.[2])];
  const [stockSub, stockPart, coming, pack] = [grab(s, /: ([\d,]+) in stock; making/), grab(s, /: ([\d,]+) in stock; [\d,]+ on order/), grab(s, /stock; ([\d,]+) on order/), grab(s, /packs of ([\d,]+)\./)];
  // By running totals: a lot is started as soon as the need up to a week goes beyond what is there.
  let [need, started] = [0, 0];
  const parts: { week: number; n: number }[] = [];
  due.forEach((d, i) => {
    need += d * a;
    const lot = Math.max(0, need - stockSub - started);
    started += lot;
    if (lot > 0) parts.push({ week: (week[i] as number) - 1 - 2, n: lot * b });
  });
  let [used, packs, first] = [0, 0, 0];
  for (const x of parts) {
    used += x.n;
    const have = stockPart + (x.week >= 2 ? coming : 0);
    const now = Math.max(packs, Math.ceil((used - have) / pack));
    if (now > packs && first === 0) first = x.week - 1;
    packs = now;
  }
  return due.length === 3 && agrees(s, { subs: started, need: used, ordered: packs * pack, first, left: stockPart + coming + packs * pack - used });
}

export const weeksUnit = unitsFor('T06')(1, 'Planning tables over nine weeks', 'From the master schedule to the orders for a sub-assembly and its part, week by week', { build, verify });
