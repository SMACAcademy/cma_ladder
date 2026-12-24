/** C32.d1 and C32.d3: three products with fixed cost of their own and in common, and the P/V chart of several products. */
import { pathBreakEven, profitPath } from '@/engine/costing/breakEven';
import type { Rng } from '@/generators/rng';
import { grab, rupeeCheck, statement, unitCheck } from '../P08/C22.kit';
import type { DeskSheet } from '../types';
import { pickMaker, read, total } from './C32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C32');
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const NAMES = [['Chair', 'Stool', 'Table'], ['Mug', 'Plate', 'Jug'], ['Cap', 'Scarf', 'Bag'], ['Lamp', 'Fan', 'Heater']] as const;

// ---------------------------------------------------------------- d1

const MIXES = [[[5, 3, 2], [3, 3, 4]], [[4, 4, 2], [6, 3, 1]], [[2, 2, 1], [1, 3, 1]], [[3, 2, 1], [1, 2, 3]], [[5, 4, 1], [3, 4, 3]], [[1, 2, 2], [3, 1, 1]]] as const;

function buildOwn(rng: Rng): DeskSheet | null {
  const names = rng.pick(NAMES);
  const pair = rng.pick(MIXES);
  const [old, next] = (rng.bool() ? pair : [pair[1], pair[0]]) as [readonly number[], readonly number[]];
  const each = [0, 1, 2].map(() => rng.step(30, 180, 10));
  const variable = [0, 1, 2].map(() => rng.step(60, 400, 10));
  const batch = (mix: readonly number[]) => total(mix.map((m, i) => m * (each[i] as number)));
  const [b1, b2] = [batch(old), batch(next)];
  const size = total(old);
  // All fixed cost divides evenly into batches of either mix.
  const lot = (b1 * b2) / gcd(b1, b2);
  const sets = rng.step(1200, 3000, 100);
  const fixed = lot * Math.round((sets * b1 * (0.6 + 0.2 * rng.next())) / lot);
  const cover = old.map((m) => 50 * Math.round((sets * m * (0.15 + 0.12 * rng.next())) / 50));
  const own = cover.map((u, i) => u * (each[i] as number));
  const common = fixed - total(own);
  const [p1, p2] = [sets * b1 - fixed, sets * b2 - fixed];
  if (Math.abs(b1 - b2) < 30 || common < 0.25 * fixed || p1 < 0.05 * fixed || p2 <= 0 || !clean(fixed, common, ...cover, fixed / b1, fixed / b2) || new Set(each).size < 3) return null;
  const firm = pickMaker(rng);
  const [e1, e2] = [fixed / b1, fixed / b2];
  const units = sets * size;
  const better = p2 > p1;
  const lines = (mix: readonly number[], b: number) => statement(`One batch of ${size} units`, ['Units', 'Contribution per unit (₹)', 'Contribution (₹)'], [...names.map((n, i): [string, number, number, number] => [n, mix[i] as number, each[i] as number, (mix[i] as number) * (each[i] as number)]), ['**Batch**', size, null, b]]);

  return {
    prompt: {
      text: `${firm} makes three products in one factory. The budget for the year is below. The products are expected to sell in the ratio ${old.join(':')} by units, ${num(units)} units in all.\n\n(a) How many units of each product must be sold to cover the fixed cost of that product alone?\n(b) At what total sales in units does the firm break even, and what is the budgeted profit?\n(c) The sales team now expects a ratio of ${next.join(':')} on the same ${num(units)} units. Find the new break-even point and profit.\n(d) The manager says, “Each product has passed the figure in (a), so the firm must be earning a profit.” Is that right?`,
      tables: [{
        head: ['Particulars', ...names],
        rows: [
          ['Selling price per unit', ...each.map((c, i) => inr(c + (variable[i] as number)))],
          ['Variable cost per unit', ...variable.map(inr)],
          ['Fixed cost of its own', ...own.map(inr)],
        ],
      }],
    },
    conventions: [`The common fixed cost of the factory is ${inr(common)} a year.`, 'All units made are sold. Prices and costs do not change with the mix.'],
    checkpoints: [
      unitCheck('own', `${names[0]}: units that cover its own fixed cost`, cover[0] as number, 'Its own fixed cost ÷ its contribution per unit. Leave the common cost out.'),
      unitCheck('e1', 'Break-even point of the firm under the first mix, in units', e1 * size, `Contribution of a batch of ${size} units, then all fixed cost ÷ that, then units.`),
      rupeeCheck('p1', 'Budgeted profit under the first mix', p1, 'Contribution of the units past break-even, or total contribution less all fixed cost.', (o) => ((units - (o.e1 ?? 0)) * b1) / size),
      unitCheck('e2', 'Break-even point of the firm under the new mix, in units', e2 * size, 'Make a new batch. The fixed cost is the same.'),
      rupeeCheck('p2', 'Profit under the new mix', p2, 'The same number of batches at the new contribution, less the same fixed cost.', (o) => ((units - (o.e2 ?? 0)) * b2) / size),
    ],
    answer: [
      {
        text: '**(a) Units that cover the fixed cost of each product**',
        tables: [statement('Own fixed cost and contribution', [...names], [
          ['Contribution per unit (₹)', ...each],
          ['Fixed cost of its own (₹)', ...own],
          ['**Units that cover it**', ...cover],
        ])],
      },
      { text: '**(b) The firm under the first mix**', tables: [lines(old, b1)] },
      {
        text: [
          `All fixed cost: ${inr(total(own))} of the products + ${inr(common)} in common = ${inr(fixed)}.`,
          `Break-even: ${inr(fixed)} ÷ ${inr(b1)} = ${num(e1)} batches, or ${num(e1 * size)} units.`,
          `Profit: ${num(sets)} batches × ${inr(b1)} − ${inr(fixed)} = ${inr(p1)}.`,
        ].join('\n'),
      },
      { text: '**(c) The firm under the new mix**', tables: [{ ...lines(next, b2), caption: `One new batch of ${size} units` }] },
      {
        text: [
          `Break-even: ${inr(fixed)} ÷ ${inr(b2)} = ${num(e2)} batches, or ${num(e2 * size)} units.`,
          `Profit: ${num(sets)} batches × ${inr(b2)} − ${inr(fixed)} = ${inr(p2)}, which is ${inr(Math.abs(p2 - p1))} ${better ? 'more' : 'less'}. The total number of units is the same, but more of them now contribute ${better ? 'more' : 'less'} than the average.`,
        ].join('\n'),
      },
      { text: `**(d) The manager’s view**\nIt is not right. The figures in (a) cover only the fixed costs that belong to each product. If just those units were sold, the common cost of ${inr(common)} would remain as a loss. The firm earns a profit only when the products together have covered it too.` },
    ],
    guide: [
      step(1, `Contribution per unit, and own-cost units of ${cover.map(num).join(', ')}`),
      step(1, `Contribution of the first batch, ${inr(b1)}, and all fixed cost of ${inr(fixed)}`),
      step(1, `Break-even at ${num(e1 * size)} units under the first mix`),
      step(0.5, `Budgeted profit of ${inr(p1)}`),
      step(1, `New batch worth ${inr(b2)}, and break-even at ${num(e2 * size)} units`),
      step(1, `New profit of ${inr(p2)}, with the change of ${inr(Math.abs(p2 - p1))} explained by the mix`),
      step(0.5, 'View called wrong'),
      step(1, `Reason: the common cost of ${inr(common)} is still to be covered after each product has covered its own`),
    ],
    watch: [
      'Do not share the common cost among the products. Any share you choose would change the answer to (a).',
      'Weight each contribution by its units in the batch. A simple average of the three is wrong.',
      'Turn batches back into units at the end.',
    ],
  };
}

function verifyOwn(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const col = (r: number) => (rows[r] ?? []).slice(1).map(read);
  const [price, variable, own] = [col(0), col(1), col(2)];
  const ratio = (re: RegExp) => (re.exec(s.prompt.text) ?? []).slice(1).map(Number);
  const mixes = [ratio(/in the ratio (\d+):(\d+):(\d+)/), ratio(/a ratio of (\d+):(\d+):(\d+)/)];
  const units = grab(s, /by units, ([\d,]+) units in all/);
  const fixed = total(own) + Number((/is ₹ ([\d,]+) a year/.exec(s.conventions[0] ?? '')?.[1] ?? '').replace(/,/g, ''));
  const average = mixes.map((m) => m.reduce((t, x, i) => t + x * ((price[i] ?? NaN) - (variable[i] ?? NaN)), 0) / total(m));
  const [a = NaN, b = NaN] = average;
  return agrees(s, { own: (own[0] ?? NaN) / ((price[0] ?? NaN) - (variable[0] ?? NaN)), e1: fixed / a, p1: units * a - fixed, e2: fixed / b, p2: units * b - fixed });
}

// ---------------------------------------------------------------- d3

function buildPath(rng: Rng): DeskSheet | null {
  const names = rng.pick(NAMES);
  const ratios = rng.shuffle([10, 15, 20, 25, 30, 35, 40, 50, 60]).slice(0, 3);
  const sales = [0, 1, 2].map(() => rng.step(400_000, 1_600_000, 100_000));
  const contribution = sales.map((s, i) => (s * (ratios[i] as number)) / 100);
  const [allSales, all] = [total(sales), total(contribution)];
  const share = rng.int(11, 17);
  const fixed = (all * share) / 20;
  const average = (allSales * share) / 20;
  const products = sales.map((s, i) => ({ sales: s, contribution: contribution[i] as number }));
  const order = [0, 1, 2].sort((a, b) => (ratios[b] as number) - (ratios[a] as number)) as [number, number, number];
  const path = profitPath(products, fixed);
  const early = pathBreakEven(products, fixed) ?? NaN;
  const profit = all - fixed;
  const after = path[2]?.profit ?? NaN;
  if (!clean(fixed, average, early, profit, Math.abs(after)) || average - early < 20_000 || Math.max(...ratios) - Math.min(...ratios) < 15 || order.join() === '0,1,2') return null;
  const firm = pickMaker(rng);
  const at = (i: number) => path[i] ?? { sales: NaN, profit: NaN };
  const [n1, n2, n3] = order.map((i) => names[i]) as [string, string, string];
  const second = early > at(1).sales && early <= at(2).sales;
  const [from, rest, ratio, name] = early <= at(1).sales ? [0, fixed, ratios[order[0]] as number, n1] : second ? [at(1).sales, -at(1).profit, ratios[order[1]] as number, n2] : [at(2).sales, -at(2).profit, ratios[order[2]] as number, n3];

  return {
    prompt: {
      text: `${firm} sells three products. Its fixed cost, all of it common, is ${inr(fixed)} a year. The year’s sales and variable costs are below.\n\n(a) Rank the products by P/V ratio, and prepare a table of running sales and running profit or loss for a P/V chart on which the products follow one another in that order.\n(b) Draw the chart, with a line for the average of all products.\n(c) Find the break-even sales on the average line, and the sales at which the line of the ranked products meets the axis.\n(d) Why do the two points differ, and which one should the firm use as its break-even point?`,
      tables: [{ head: ['Product', 'Sales', 'Variable cost'], rows: names.map((n, i) => [n, inr(sales[i] as number), inr((sales[i] as number) - (contribution[i] as number))]) }],
    },
    conventions: ['P/V ratios and fixed cost do not change with sales.'],
    checkpoints: [
      rupeeCheck('all', 'Total contribution of the three products', all, 'Sales less variable cost of each, then add.'),
      rupeeCheck('profit', 'Profit at the right-hand end of both lines', profit, 'Total contribution less fixed cost.', (o) => (o.all ?? 0) - fixed),
      rupeeCheck('average', 'Break-even sales on the average line', average, 'Fixed cost ÷ the combined P/V ratio of all sales.', (o) => (fixed * allSales) / (o.all ?? 0)),
      rupeeCheck('early', 'Sales at which the line of the ranked products meets the axis', early, 'Cover the fixed cost with the best product first, then the next.'),
    ],
    answer: [
      {
        text: '**(a) Ranking and points for the chart**',
        tables: [
          statement('P/V ratio of each product', ['Contribution (₹)', 'P/V ratio', 'Rank'], names.map((n, i): [string, number, string, string] => [n, contribution[i] as number, `${ratios[i]}%`, String(order.indexOf(i) + 1)])),
          statement('Running sales and profit', ['Contribution (₹)', 'Running sales (₹)', 'Running profit or (loss) (₹)'], [
            ['Nil sales', null, 0, -fixed],
            ...[n1, n2, n3].map((n, i): [string, number, number, number] => [`After ${n}`, contribution[order[i] as number] as number, at(i + 1).sales, at(i + 1).profit]),
          ]),
        ],
      },
      {
        text: [
          '**(b) The chart**',
          '1. Mark sales along the axis, and profit above it and loss below it. Give the chart a title and a scale.',
          `2. Start at ${inr(fixed)} below the axis. Join the points of the table in turn: ${n1}, ${n2}, then ${n3}. Each stretch is flatter than the one before.`,
          `3. Draw a dashed straight line from the starting point to the last point, a profit of ${inr(profit)} at sales of ${inr(allSales)}. This is the average line.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) The two points**',
          `Average line: contribution of ${inr(all)} on sales of ${inr(allSales)}. Break-even sales = ${inr(fixed)} × ${inr(allSales)} ÷ ${inr(all)} = ${inr(average)}.`,
          from === 0
            ? `Ranked line: ${name} alone covers the fixed cost, at sales of ${inr(rest)} ÷ ${ratio}% = ${inr(early)}.`
            : `Ranked line: at sales of ${inr(from)} the loss still to be covered is ${inr(rest)}. ${name} covers it with further sales of ${inr(rest)} ÷ ${ratio}% = ${inr(early - from)}. The line meets the axis at ${inr(early)}.`,
        ].join('\n'),
      },
      { text: `**(d) Which one to use**\nThe ranked line assumes that the whole of ${n1} is sold before any ${n2}. Its steepest stretch comes first, so it meets the axis ${inr(average - early)} earlier. In fact the products are sold side by side through the year. The firm should use ${inr(average)}, which holds for its usual mix. The ranked line shows which product lifts profit fastest.` },
    ],
    guide: [
      step(1, `Contribution and P/V ratio of each product, ranked ${n1}, ${n2}, ${n3}`),
      step(1, `Running sales and running result, from a loss of ${inr(fixed)} to a profit of ${inr(profit)}`),
      step(1, 'Chart: axes named, and three joined stretches in the order of rank, each flatter than the last'),
      step(0.5, 'Chart: average line from the first point to the last, and both meeting points marked'),
      step(1, `Break-even sales on the average line, ${inr(average)}`),
      step(1, `Point on the ranked line, ${inr(early)}`),
      step(0.5, 'Reason for the gap: the ranked line takes the best products first'),
      step(1, 'The average line chosen, because the products are sold side by side'),
    ],
    watch: [
      'Rank by P/V ratio, not by sales or by total contribution.',
      'The line starts **below** the axis, by the whole fixed cost.',
      'Both lines must end at the same point. If they do not, a running total is wrong.',
    ],
  };
}

function verifyPath(s: DeskSheet): boolean {
  const lines = (s.prompt.tables?.[0]?.rows ?? []).map((r) => ({ sales: read(r[1]), c: read(r[1]) - read(r[2]) })).sort((a, b) => b.c * a.sales - a.c * b.sales);
  const fixed = grab(s, /common, is ₹ ([\d,]+)/);
  const [c, sales] = [total(lines.map((l) => l.c)), total(lines.map((l) => l.sales))];
  let [left, early] = [fixed, 0];
  for (const l of lines) {
    const part = Math.min(1, left / l.c);
    left -= part * l.c;
    early += part * l.sales;
  }
  return lines.length === 3 && agrees(s, { all: c, profit: c - fixed, average: fixed / (c / sales), early });
}

export const ownUnit = unitOf(1, 'Three products with fixed costs of their own', 'Units that cover each product’s own cost, break-even and profit under two mixes, and a view to judge', { build: buildOwn, verify: verifyOwn });
export const pathUnit = unitOf(3, 'The P/V chart of several products', 'Ranking, points for the chart, the average line, and the two points where the axis is met', { build: buildPath, verify: verifyPath });
