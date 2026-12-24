/** F09.d1: a comparative income statement with changes in rupees and in percent, and what it says. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, figure, given, inColumn, inr, num, percentCheck, pickFirm, rupeeCheck, step, unitsFor } from './F10.kit';

const pct = (a: number, b: number): string => {
  const x = Math.round(((b - a) / a) * 10_000) / 100;
  return x < 0 ? `(${toDecimals(-x, 2)})` : toDecimals(x, 2);
};

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const t = 1000;
  const s0 = 100_000 * rng.int(14, 36);
  const g = rng.pick([10, 15, 20, 25]);
  const s1 = (s0 * (100 + g)) / 100;
  // The cost of goods grows faster than sales, or more slowly; the other costs take the other side.
  const costFaster = rng.bool();
  const c0 = (s0 * rng.pick([58, 60, 62])) / 100;
  const c1 = t * Math.round((c0 * (100 + g + (costFaster ? rng.int(3, 7) : -rng.int(3, 7)))) / 100 / t);
  const e0 = (s0 * rng.pick([18, 20])) / 100;
  const e1 = t * Math.round((e0 * (100 + (costFaster ? rng.int(1, g - 4) : g + rng.int(8, 18)))) / 100 / t);
  const [i0, i1] = [t * rng.int(20, 45), t * rng.int(20, 45)];
  const [b0, b1] = [s0 - c0 - e0 - i0, s1 - c1 - e1 - i1];
  const [x0, x1] = [b0 / 4, b1 / 4];
  if (i0 === i1 || !Number.isInteger(x0) || !Number.isInteger(x1) || b1 < b0 * 1.05) return null;
  const [g0, g1] = [s0 - c0, s1 - c1];
  const [n0, n1] = [b0 - x0, b1 - x1];
  const line = (label: string, a: number, b: number, bold = false): string[] => {
    const cells = [num(a), num(b), inColumn(b - a), pct(a, b)];
    return bold ? [`**${label}**`, ...cells.map((c) => `**${c}**`)] : [label, ...cells];
  };
  const share = (a: number, b: number) => `${toDecimals((100 * a) / b, 2)}%`;

  return {
    prompt: {
      text: `(a) Prepare a comparative income statement of ${firm} for the two years, with the change in rupees and in percent. Show gross profit, profit before tax and profit after tax. Tax is 25% of the profit before tax in both years.\n(b) Comment on the result in four or five lines. Compare the two large costs, cost of goods sold and operating expenses, with the growth in sales: which of them helped profit, and which held it back? Say what you would ask the managers.`,
      tables: [given('Figures of two years', ['2025-26', '2026-27'], [['Net sales', s0, s1], ['Cost of goods sold', c0, c1], ['Operating expenses', e0, e1], ['Interest', i0, i1]])],
    },
    conventions: ['Take 2025-26 as the base of every percentage. Round percentages to two decimal places.'],
    checkpoints: [
      percentCheck('sales', 'Rise in net sales', g, 'Divide the change by the figure of the earlier year.'),
      rupeeCheck('gross', 'Gross profit of 2026-27', g1, 'Net sales less the cost of goods sold.'),
      rupeeCheck('before', 'Profit before tax of 2026-27', b1, 'Take off the operating expenses and the interest.', (o) => (o.gross ?? 0) - e1 - i1),
      rupeeCheck('after', 'Profit after tax of 2026-27', n1, 'Take off tax at 25%.', (o) => (o.before ?? 0) * 0.75),
      rupeeCheck('rise', 'Rise in profit after tax, in rupees', n1 - n0, 'Work out the same profit for 2025-26.', (o) => (o.after ?? 0) - n0),
    ],
    answer: [
      { text: '**(a) Comparative statement**', tables: [{
        caption: 'Comparative Income Statement',
        head: ['Particulars', '2025-26 (₹)', '2026-27 (₹)', 'Change (₹)', 'Change (%)'],
        rows: [line('Net sales', s0, s1), line('Less: Cost of goods sold', c0, c1), line('Gross profit', g0, g1, true), line('Less: Operating expenses', e0, e1), line('Less: Interest', i0, i1), line('Profit before tax', b0, b1, true), line('Less: Tax at 25%', x0, x1), line('Profit after tax', n0, n1, true)],
      }] },
      { text: `**(b) What the statement says**\nNet sales rose by ${g}%, and profit after tax by ${pct(n0, n1)}%, or ${inr(n1 - n0)}. ${costFaster
        ? `**Held back:** the cost of goods sold rose by ${pct(c0, c1)}%, faster than sales. Gross profit fell from ${share(g0, s0)} to ${share(g1, s1)} of net sales. **Helped:** operating expenses rose by only ${pct(e0, e1)}%.\n**Questions.** Did buying prices rise, or were selling prices cut? Can the operating expenses stay this low?`
        : `**Helped:** the cost of goods sold rose by only ${pct(c0, c1)}%, more slowly than sales. Gross profit rose from ${share(g0, s0)} to ${share(g1, s1)} of net sales. **Held back:** operating expenses rose by ${pct(e0, e1)}%, faster than sales.\n**Questions.** Will the better margin last? What did the extra operating expenses pay for?`}\nInterest ${i1 > i0 ? 'rose' : 'fell'} by ${inr(Math.abs(i1 - i0))}, so look at the loans as well. Two years are too few to speak of a trend.` },
    ],
    guide: [
      step(1, `Statement with columns for both years, the change in rupees and the change in percent`),
      step(1, `Gross profit of ${inr(g0)} and ${inr(g1)}`),
      step(1, `Profit before tax of ${inr(b0)} and ${inr(b1)}`),
      step(1, `Profit after tax of ${inr(n0)} and ${inr(n1)}`),
      step(1, 'All percentages worked out on the figures of 2025-26'),
      step(1, `Comment: cost of goods sold and operating expenses compared with the ${g}% rise in sales`),
      step(1, 'Sensible questions to the managers, or a caution about two years being too few'),
    ],
    watch: [
      'Work out the percentage of each profit from its own figures. The percentages of the lines above cannot be added.',
      `Compare each cost with the ${g}% rise in sales. A cost that rises in rupees is not bad by itself.`,
      'A comment that only repeats figures earns little. Say what caused the change or what to ask.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string, c: number) => figure(s, l, c);
  const before = (c: number) => f('Net sales', c) - f('Cost of goods sold', c) - f('Operating expenses', c) - f('Interest', c);
  return agrees(s, {
    sales: Math.round((f('Net sales', 2) / f('Net sales', 1) - 1) * 1e8) / 1e6,
    gross: f('Net sales', 2) - f('Cost of goods sold', 2),
    before: before(2),
    after: before(2) - before(2) / 4,
    rise: ((before(2) - before(1)) * 3) / 4,
  });
}

export const comparativeUnit = unitsFor('F09')(1, 'Two years side by side', 'A comparative income statement, with a comment on which cost helped profit and which held it back', { build, verify });
