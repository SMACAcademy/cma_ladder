/** F09.d4: a common-size income statement with gaps, closed with the help of trend percentages, and then put into rupees. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, given, inr, num, percentCheck, pickFirm, plainCheck, rupeeCheck, step, unitsFor } from './F10.kit';

const GAP = '?';
const LINES = ['Net sales', 'Cost of goods sold', 'Gross profit', 'Operating expenses', 'Interest', 'Profit before tax'] as const;
/** A trend percentage with at most two decimal places. */
const trendText = (x: number): string => String(Math.round(x * 100) / 100);

/** Shares of two years, from `low` to `high` and `most` apart at the most, whose trend is a whole number when sales have the trend T. */
function pairs(T: number, low: number, high: number, most: number): [number, number][] {
  const all: [number, number][] = [];
  for (let a = low; a <= high; a++) for (let b = low; b <= high; b++) if (a !== b && Math.abs(a - b) <= most && (b * T) % a === 0) all.push([a, b]);
  return all;
}

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  // Shares of net sales, in percent; T is the trend percentage of net sales.
  const T = rng.pick([110, 120, 140, 150]);
  const [c0, c1] = rng.pick(pairs(T, 52, 68, 6));
  const [e0, e1] = rng.pick(pairs(T, 11, 22, 5));
  const [i0, i1] = rng.pick(pairs(T, 2, 6, 2));
  const [p0, p1] = [100 - c0 - e0 - i0, 100 - c1 - e1 - i1];
  const trend = (a: number, b: number) => (b * T) / a;
  const [tc, te, ti] = [trend(c0, c1), trend(e0, e1), trend(i0, i1)];
  const s0 = 100_000 * rng.int(12, 40);
  const s1 = (s0 * T) / 100;
  const [b0, b1] = [(s0 * p0) / 100, (s1 * p1) / 100];
  if (p0 < 6 || p1 < 6 || p0 === p1 || b1 <= b0 || !Number.isInteger(s1 / 100)) return null;
  const [g0, g1] = [100 - c0, 100 - c1];
  const [now, then] = [[100, c1, g1, e1, i1, p1], [100, c0, g0, e0, i0, p0]] as const;
  const trends = [T, tc, trend(g0, g1), te, ti, trend(p0, p1)];
  const bold = (i: number) => i === 2 || i === 5;
  const dress = (i: number, cells: string[]) => (bold(i) ? cells.map((x) => `**${x}**`) : cells);
  const moves = ([['cost of goods sold', c1 - c0], ['operating expenses', e1 - e0], ['interest', i1 - i0]] as const).map(([name, d]) => ({ name, d }));
  const biggest = [...moves].sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  // The largest change must be the one that explains the profit, and there must be only one.
  if (Math.abs(biggest[0]!.d) === Math.abs(biggest[1]!.d) || biggest[0]!.d > 0 === p1 > p0) return null;
  const say = ({ name, d }: { name: string; d: number }) => `${name} ${name === 'operating expenses' ? 'take' : 'takes'} ₹ ${Math.abs(d)} ${d > 0 ? 'more' : 'less'}`;

  return {
    prompt: {
      text: `Some figures in the common-size income statement of ${firm} cannot be read. They are marked “${GAP}”. Net sales of 2025-26 were ${inr(s0)}.\n(a) Find the missing figures and present the complete statement.\n(b) Prepare the income statement of both years in rupees.\n(c) Profit before tax ${p1 > p0 ? 'takes a larger' : 'takes a smaller'} share of net sales than before. Explain why in three or four lines, and say what you would look into.`,
      tables: [given('Common-size income statement, with trends', ['2025-26, % of net sales', '2026-27, % of net sales', 'Trend, 2025-26 = 100'], [
        [LINES[0], 100, 100, T], [LINES[1], c0, GAP, tc], [LINES[2], GAP, GAP, GAP], [LINES[3], GAP, e1, te], [LINES[4], i0, i1, GAP], [LINES[5], GAP, GAP, GAP],
      ])],
    },
    conventions: ['A trend percentage compares the rupees of 2026-27 with those of 2025-26. Round trend percentages to two decimal places.'],
    checkpoints: [
      percentCheck('cost', 'Cost of goods sold, share of net sales, 2026-27', c1, 'Give the net sales of 2025-26 the value 100, and find the cost and the sales of 2026-27 on that scale.'),
      percentCheck('expenses', 'Operating expenses, share of net sales, 2025-26', e0, 'Work back: the share of 2026-27 times the trend of sales, divided by the trend of the expenses.'),
      plainCheck('interest', 'Trend percentage of interest', ti, 'Divide the share of 2026-27 by that of 2025-26, and multiply by the trend of sales.'),
      percentCheck('share', 'Profit before tax, share of net sales, 2026-27', p1, 'Take all three costs off 100.', (o) => 100 - (o.cost ?? NaN) - e1 - i1),
      rupeeCheck('profit', 'Profit before tax of 2026-27', b1, 'First find the net sales of 2026-27 from their trend.', (o) => (s1 * (o.share ?? NaN)) / 100),
      rupeeCheck('rise', 'Rise in profit before tax, in rupees', b1 - b0, 'Work out the profit of 2025-26 in the same way.', (o) => (o.profit ?? NaN) - b0),
    ],
    answer: [
      { text: `**(a) The missing figures**\nLet the net sales of 2025-26 be 100. Those of 2026-27 are then ${T}.\n1. Cost of goods sold in 2026-27: ${c0} × ${tc} ÷ ${T} = **${c1}%** of net sales.\n2. Operating expenses in 2025-26: ${e1} × ${T} ÷ ${te} = **${e0}%** of net sales.\n3. Trend of interest: ${i1} × ${T} ÷ ${i0} = **${ti}**.\n4. The profits are what is left of 100, and their trends are found as in step 3.`, tables: [{
        caption: 'Complete common-size income statement',
        head: ['Particulars', '2025-26 (%)', '2026-27 (%)', 'Trend'],
        rows: LINES.map((l, i) => dress(i, [l, String(then[i]), String(now[i]), trendText(trends[i]!)])),
      }] },
      { text: `**(b) In rupees**\nNet sales of 2026-27 = ${num(s0)} × ${T} ÷ 100 = ${inr(s1)}. Every other figure is its share of the net sales of its own year. Profit before tax rose by ${inr(b1 - b0)}.`, tables: [{
        caption: 'Income statement of both years',
        head: ['Particulars', '2025-26 (₹)', '2026-27 (₹)'],
        rows: LINES.map((l, i) => dress(i, [l, num((s0 * then[i]!) / 100), num((s1 * now[i]!) / 100)])),
      }] },
      { text: `**(c) Why the share of profit changed**\nProfit before tax went from ${p0}% to ${p1}% of net sales. Of each ₹ 100 of sales, ${moves.map(say).join(', ')}. The largest change is in ${biggest[0]!.name}.\nIn rupees the profit rose, ${p1 > p0 ? 'and it rose faster than sales' : 'but more slowly than sales'}.\n**Look into:** ${biggest[0]!.name === 'cost of goods sold' ? 'buying prices, selling prices and the mix of goods sold' : biggest[0]!.name === 'operating expenses' ? 'which expenses moved, and whether the change will last' : 'the loans and their rates'}. Two years are too few to speak of a lasting change.` },
    ],
    guide: [
      step(1, `Cost of goods sold of ${c1}% in 2026-27`),
      step(1, `Operating expenses of ${e0}% in 2025-26`),
      step(1, `Trend of interest of ${ti}`),
      step(1, `Gross profit of ${g0}% and ${g1}%, and profit before tax of ${p0}% and ${p1}%, with their trends`),
      step(1, `Net sales of ${inr(s1)} in 2026-27`),
      step(1, `Income statement in rupees, with profit before tax of ${inr(b0)} and ${inr(b1)}`),
      step(1, `Comment: ${biggest[0]!.name} named as the largest change, with a point to look into`),
    ],
    watch: [
      'A trend percentage is not a share of sales. It has to be divided by the trend of sales first.',
      'Trends cannot be added or subtracted. Find the trend of a profit from its own two figures.',
      'Each year has its own net sales. Do not apply the shares of 2026-27 to the sales of 2025-26.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const f = (l: string, c: number) => Number(rows.find((r) => r[0] === l)?.[c]);
  const T = f('Net sales', 3);
  // Rupees for each ₹ 100 of net sales of the first year.
  const cost = (f('Cost of goods sold', 1) * f('Cost of goods sold', 3)) / 100;
  const spent = (f('Operating expenses', 2) * T) / 100;
  const spentBefore = (spent * 100) / f('Operating expenses', 3);
  const interest = (f('Interest', 2) * T) / 100;
  const [before, after] = [100 - f('Cost of goods sold', 1) - spentBefore - f('Interest', 1), T - cost - spent - interest];
  const base = Number(/2025-26 were ₹ ([\d,]+)/.exec(s.prompt.text)?.[1]?.replace(/,/g, '')) / 100;
  const tidy = (x: number) => Math.round(x * 1e6) / 1e6;
  return agrees(s, { cost: tidy((100 * cost) / T), expenses: tidy(spentBefore), interest: tidy((100 * interest) / f('Interest', 1)), share: tidy((100 * after) / T), profit: tidy(after * base), rise: tidy((after - before) * base) });
}

export const missingUnit = unitsFor('F09')(4, 'A statement with gaps', 'A common-size income statement completed from trend percentages, put into rupees, and explained', { build, verify });
