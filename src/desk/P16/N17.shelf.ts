/** N17.d2: two smoothing constants over six weeks, their errors in units and in rupees, a fixed number on top, and the order for the next week. */
import { smooth } from '@/engine/operations/forecast';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, column, drawUntil, grab, plainCheck, rupeeCheck, sg, total } from './N17.kit';

const SHOPS = [
  { firm: 'Hansika Flowers', goods: 'bunches of roses', short: 'bunches', one: 'bunch', left: 'A bunch that is not sold by Saturday is thrown away.' },
  { firm: 'Kuhu Bakes', goods: 'plum cakes', short: 'cakes', one: 'cake', left: 'A cake that is not sold by Saturday is given away.' },
  { firm: 'Basanti Sweets', goods: 'boxes of sweets', short: 'boxes', one: 'box', left: 'A box that is not sold by Saturday is thrown away.' },
  { firm: 'Rupali Fish Counter', goods: 'trays of smoked fish', short: 'trays', one: 'tray', left: 'A tray that is not sold by Saturday is thrown away.' },
] as const;
const plus = (n: number) => Math.max(0, n);

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(SHOPS);
  const start = rng.step(150, 400, 10);
  const kind = rng.pick(['jump', 'drop', 'chance', 'chance'] as const);
  const sales: number[] = [];
  let [q, s] = [start, start];
  for (let w = 0; w < 6; w++) {
    const level = start * (kind === 'jump' && w > 0 ? 1.25 : kind === 'drop' && w > 0 ? 0.78 : 1);
    const wanted = Math.round(level * (1 + rng.int(-14, 14) / 100));
    // Both forecasts stay whole: the error of A is even, that of B a multiple of five.
    const y = Array.from({ length: 10 }, (_, i) => wanted - 5 + i).find((v) => (v - q) % 2 === 0 && (v - s) % 5 === 0);
    if (y === undefined || y === q || y === s) return null;
    sales.push(y);
    q += (y - q) / 2;
    s += (y - s) / 5;
  }
  const [A, B] = [smooth(start, sales, 0.5).map(Math.round), smooth(start, sales, 0.2).map(Math.round)];
  const err = (f: readonly number[]) => sales.map((y, i) => y - at(f, i));
  const [ea, eb] = [err(A), err(B)];
  const [cost, margin] = [rng.step(40, 200, 10), rng.step(30, 240, 10)];
  if (Math.abs(cost - margin) < 30) return null;
  const bill = (e: readonly number[], more = 0) => total(e.map((x) => plus(x - more) * margin + plus(more - x) * cost));
  const [ca, cb] = [bill(ea), bill(eb)];
  const [ma, mb] = [total(ea.map(Math.abs)), total(eb.map(Math.abs))];
  if (Math.abs(ca - cb) < 0.08 * Math.max(ca, cb) || Math.abs(ma - mb) < 3) return null;
  const quick = ca < cb;
  const [name, other, best, e, f] = quick ? ['A', 'B', ca, ea, A] as const : ['B', 'A', cb, eb, B] as const;
  const extra = rng.step(5, 20, 5);
  const withMore = bill(e, extra);
  // The answer rests on a clear difference, and the constant that lost must not win with the extra units.
  if (Math.abs(withMore - best) < 0.05 * best || bill(quick ? eb : ea, extra) <= Math.min(withMore, best)) return null;
  const add = withMore < best;
  if (add && margin < cost && total(e) < 6 * extra) return null;
  const next = at(f, 6);
  const order = next + (add ? extra : 0);
  const same = (ma < mb) === quick;
  const missing = (x: readonly number[]) => total(x.map(plus));
  const over = (x: readonly number[]) => total(x.map((v) => plus(-v)));
  const row = (x: readonly number[], g: readonly number[]) => sales.map((y, i) => [String(i + 1), num(y), num(at(g, i)), sg(at(x, i))]);
  return {
    prompt: {
      text: `${k.firm} orders ${k.goods} once a week. Until now, somebody guessed the number. From now on, the shop will use exponential smoothing and order exactly what it forecasts. The table shows how many ${k.short} customers asked for in six weeks.\n\n- One ${k.one} costs ${inr(cost)} and sells for ${inr(cost + margin)}. ${k.left}\n- If a ${k.one} is missing, the buyer leaves without anything, but comes back in other weeks.\n- The forecast for week 1 was ${num(start)} ${k.short}.\n\nTwo smoothing constants are on trial: **A** with 0.5 and **B** with 0.2.\n\n(a) Find the forecasts of both for weeks 2 to 7.\n(b) Which constant has the smaller mean absolute error over weeks 1 to 6?\n(c) What would the errors of each have cost the shop?\n(d) An assistant says: “Take the cheaper constant, but always order ${extra} ${k.short} more than it says.” Would this have been better in the six weeks?\n(e) Advise the shop on the constant, on the idea of the assistant and on the order for week 7. Name a limit of this test.`,
      tables: [{ head: ['Week', `Asked for (${k.short})`], rows: sales.map((y, i) => [String(i + 1), num(y)]) }],
    },
    conventions: ['Error = number asked for − forecast. All forecasts are whole numbers.', `A missing ${k.one} costs the lost margin, and one that is left over its purchase price.`],
    checkpoints: [
      plainCheck('a7', 'Forecast A for week 7', at(A, 6), 'Each forecast is the average of the last figure and the last forecast.'),
      plainCheck('b7', 'Forecast B for week 7', at(B, 6), 'Move a fifth of the way from the last forecast to the last figure.'),
      rupeeCheck('ca', 'Cost of the errors of A', ca, 'Add the missing units and the units left over apart from each other.'),
      rupeeCheck('cb', 'Cost of the errors of B', cb, 'Same prices as for A.'),
      rupeeCheck('more', `Cost with ${extra} more a week`, withMore, `The extra units turn some missing ${k.short} into sales and all others into waste.`, (own) => (own[quick ? 'ca' : 'cb'] ?? 0) + withMore - best),
      plainCheck('order', 'Order for week 7', order, 'The forecast of the better constant, with or without the extra units.', (own) => (own[quick ? 'a7' : 'b7'] ?? 0) + (add ? extra : 0)),
    ],
    answer: [
      {
        text: `**(a) Forecasts**\nWeek 2: A = ${num(start)} + 0.5 × (${num(at(sales, 0))} − ${num(start)}) = ${num(at(A, 1))}. B = ${num(start)} + 0.2 × (${num(at(sales, 0))} − ${num(start)}) = ${num(at(B, 1))}. The others follow in the same way.`,
        tables: [{ head: ['Week', 'Asked for', 'A', 'Error of A', 'B', 'Error of B'], rows: [...sales.map((_, i) => [...at(row(ea, A), i), num(at(B, i)), sg(at(eb, i))]), ['7', '', `**${num(at(A, 6))}**`, '', `**${num(at(B, 6))}**`, '']] }],
      },
      { text: `**(b) Mean absolute error**\nA: ${ma} ÷ 6 = ${toDecimals(ma / 6, 1)} ${k.short}. B: ${mb} ÷ 6 = ${toDecimals(mb / 6, 1)} ${k.short}. By this measure, **${ma < mb ? 'A' : 'B'}** is better.` },
      {
        text: '**(c) What the errors cost**',
        tables: [{ head: ['', 'A', 'B'], rows: [[`Missing ${k.short}`, num(missing(ea)), num(missing(eb))], [`${k.short.charAt(0).toUpperCase()}${k.short.slice(1)} left over`, num(over(ea)), num(over(eb))], [`Missing, at ${inr(margin)} each (₹)`, num(missing(ea) * margin), num(missing(eb) * margin)], [`Left over, at ${inr(cost)} each (₹)`, num(over(ea) * cost), num(over(eb) * cost)], ['**Total (₹)**', `**${num(ca)}**`, `**${num(cb)}**`]] }],
      },
      { text: `**${name}** is cheaper by ${inr(Math.abs(ca - cb))}. ${same ? 'Both measures point to the same constant.' : `The mean absolute error had pointed to ${other}. It counts all units alike, but here a missing ${k.one} costs ${inr(margin)} and one left over ${inr(cost)}.`}` },
      {
        text: `**(d) ${extra} more each week**\nWith ${name} + ${extra}, the errors are ${e.map((x) => sg(x - extra)).join(', ')}. Missing: ${num(missing(e.map((x) => x - extra)))}. Left over: ${num(over(e.map((x) => x - extra)))}. Cost: ${num(missing(e.map((x) => x - extra)))} × ${inr(margin)} + ${num(over(e.map((x) => x - extra)))} × ${inr(cost)} = **${inr(withMore)}** against ${inr(best)}. This would have been ${add ? 'better' : 'worse'} by ${inr(Math.abs(withMore - best))}.`,
      },
      {
        text: `**(e) Advice**\nUse constant **${name}** ${add ? `and follow the assistant` : `and order without the extra ${k.short}`}. ${add
          ? (margin > cost ? `A missing ${k.one} costs more than one left over, and in these weeks, it would have paid to order more than the forecast.` : `The forecasts of ${name} were too low on the whole in these weeks, so the extra ${k.short} were sold often enough, although each one left over costs more than a lost margin.`)
          : (margin > cost ? `A missing ${k.one} does cost more than one left over, but ${extra} more were too many in these weeks.` : `One ${k.one} left over costs more than a missing one, so more waste is the wrong way.`)} The order for week 7 is ${add ? `${num(next)} + ${extra} = ` : ''}**${num(order)}** ${k.short}. Other constants and other numbers on top can be tested in the same way.\n${quick ? `A follows changes quickly. ${kind === 'chance' ? 'In these six weeks, this helped.' : 'The number asked for moved to a new level in these weeks, and A was there sooner.'}` : 'B stays calm. In these six weeks, it paid not to run after each single week.'} Six weeks are a short test, and the constant was chosen on the same weeks on which it was judged. The shop should go on noting both forecasts for some weeks. It should also write down how many ${k.short} were **asked for** and not only how many were sold. Otherwise, the missing ones are never seen.`,
      },
    ],
    guide: [
      step(1, `Forecasts of A, up to ${num(at(A, 6))}`),
      step(1, `Forecasts of B, up to ${num(at(B, 6))}`),
      step(1, `Mean absolute errors of ${toDecimals(ma / 6, 1)} and ${toDecimals(mb / 6, 1)}`),
      step(1, `Costs of ${inr(ca)} and ${inr(cb)}, missing and left over apart`),
      step(0.5, 'What the two measures count differently'),
      step(1, `Test of ${extra} more a week: ${inr(withMore)}`),
      step(1, `Constant ${name} and an order of ${num(order)}, with the reason`),
      step(0.5, 'A limit of the test'),
    ],
    watch: [
      'The forecast for a week must not use the figure of this week.',
      `A plus means that ${k.short} were missing. It costs the margin, not the selling price.`,
      `With ${extra} more, each week changes, also the weeks in which too much was ordered before.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const y = column(s, 1);
  const start = grab(s, /week 1 was ([\d,]+)/);
  const [cost, sells, extra] = [grab(s, /costs ₹ ([\d,]+) and sells/), grab(s, /sells for ₹ ([\d,]+)/), grab(s, /always order (\d+)/)];
  const run = (alpha: number) => y.reduce((f, v) => [...f, alpha * v + (1 - alpha) * at(f, f.length - 1)], [start]);
  // What the shop earns less than with a perfect order.
  const loss = (f: readonly number[], more: number) => total(y.map((v, i) => v * (sells - cost) - (Math.min(v, at(f, i) + more) * sells - (at(f, i) + more) * cost)));
  const [a, b] = [run(0.5), run(0.2)];
  const best = loss(a, 0) < loss(b, 0) ? a : b;
  const [plain, more] = [loss(best, 0), loss(best, extra)].map(Math.round) as [number, number];
  return agrees(s, { a7: at(a, 6), b7: Math.round(at(b, 6) * 1e6) / 1e6, ca: Math.round(loss(a, 0)), cb: Math.round(loss(b, 0)), more, order: Math.round(at(best, 6)) + (more < plain ? extra : 0) });
}
export const shelfUnit = unitsFor('N17')(2, 'A quick or a calm constant?', 'Two smoothing constants over six weeks, their errors in units and in rupees, some units on top, and the next order', { build: drawUntil(build, 20000), verify });
