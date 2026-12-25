/** K30.d2: three products, with mix, market size and market share at contribution, and the mix at profit beside it. */
import { salesVariances } from '@/engine/costing/overheadSales';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, add, agrees, apart, at, eitherWay, grab, inr, num, pickFirm, pickMonth, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K30');

const RANGES = [
  { range: 'school bags', names: ['Junior', 'Classic', 'Trekker'] }, { range: 'table fans', names: ['Breeze', 'Monsoon', 'Tempest'] },
  { range: 'water bottles', names: ['Light', 'Steel', 'Thermo'] }, { range: 'wall clocks', names: ['Plain', 'Wood', 'Chime'] },
] as const;

function build(rng: Rng): DeskSheet | null {
  const r = rng.pick(RANGES);
  const ratio = rng.shuffle(rng.pick([[5, 3, 2], [4, 4, 2], [6, 3, 1], [4, 3, 3]] as const));
  const share = rng.pick([10, 20, 25]);
  const planned = rng.step(6000, 15_000, 1000);
  const expected = (planned * 100) / share;
  const market = expected + eitherWay(rng, [4000, 6000, 8000, 10_000]);
  const fair = (market * share) / 100;
  const total = fair + eitherWay(rng, [300, 400, 500, 600, 800]);
  const move = [eitherWay(rng, [100, 150, 200, 250, 300]), eitherWay(rng, [80, 120, 180, 220])];
  const moves = [...move, -add(move)];
  const lines = r.names.map((name, i) => {
    const [variable, fixed, profit] = [rng.step(200, 500, 20) + 60 * i, rng.step(20, 180, 10), rng.step(20, 140, 10)];
    return { name, budgeted: (planned * ratio[i]!) / 10, sold: (total * ratio[i]!) / 10 + moves[i]!, variable, fixed, profit, contribution: fixed + profit, price: variable + fixed + profit };
  });
  if (total === planned || lines.some((l) => l.sold < 0.4 * l.budgeted)) return null;
  const of = (full: boolean) => salesVariances(lines.map((l) => ({ budgeted: l.budgeted, sold: l.sold, price: l.price, actualPrice: l.price, cost: l.variable + (full ? l.fixed : 0) }))).margin;
  const [c, p] = [of(false), of(true)].map((x) => ({ mix: Math.round(x.mix), quantity: Math.round(x.quantity), volume: Math.round(x.volume) })) as [{ mix: number; quantity: number; volume: number }, { mix: number; quantity: number; volume: number }];
  const average = add(lines.map((l) => l.budgeted * l.contribution)) / planned;
  const [size, part] = [(fair - planned) * average, (total - fair) * average];
  if (!Number.isInteger(average) || !apart(c.mix, p.mix, size, part, c.quantity, c.volume) || Math.abs(c.mix) < 1000 || Math.abs(p.mix) < 500) return null;
  const best = [...lines].sort((x, y) => y.contribution - x.contribution);
  if (best[0]!.contribution === best[1]!.contribution) return null;
  const byProfit = [...lines].sort((x, y) => y.profit - x.profit);
  if (byProfit[0]!.profit === byProfit[1]!.profit) return null;
  const opposite = Math.sign(c.mix) !== Math.sign(p.mix);

  return {
    prompt: {
      text: `${pickFirm(rng)} sells ${r.range} in three models. Customers choose between them. The plan for ${pickMonth(rng)} was ${num(planned)} pieces in all, a share of ${share}% of the whole market. According to the trade body, the market came to ${num(market)} pieces. All prices and costs were as planned, and the works have free capacity.\n\nThe firm has always worked its sales variances at the profit a unit. The new controller wants to work them at contribution.\n\n(a) Work out the sales mix variance and the sales quantity variance at contribution. Split quantity into market size and market share.\n(b) What would the mix variance be at profit? Which of the two figures should the firm use, and why?\n(c) How did the sales office do, and which model should it push?`,
      tables: [
        {
          head: ['Model', 'Pieces planned', 'Pieces sold', 'Price (₹)', 'Variable cost (₹)', 'Fixed overheads (₹)'],
          rows: lines.map((l) => [l.name, num(l.budgeted), num(l.sold), num(l.price), num(l.variable), num(l.fixed)]),
        },
      ],
    },
    conventions: ['Work market size and market share at the average budgeted contribution.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('mix', towards('Sales mix variance at contribution', c.mix), Math.abs(c.mix), 'Pieces sold less the same total in the planned mix, × contribution of each model.'),
      rupeeCheck('size', towards('Market size variance', size), Math.abs(size), 'Actual less expected market × planned share × average contribution.'),
      rupeeCheck('share', towards('Market share variance', part), Math.abs(part), 'Pieces sold less the planned share of the actual market, × average contribution.'),
      rupeeCheck('quantity', towards('Sales quantity variance at contribution', c.quantity), Math.abs(c.quantity), 'Market size and market share together.', (own) => Math.abs(Math.sign(size) * (own.size ?? 0) + Math.sign(part) * (own.share ?? 0))),
      rupeeCheck('volume', towards('Sales volume variance at contribution', c.volume), Math.abs(c.volume), 'Mix and quantity together.', (own) => Math.abs(Math.sign(c.mix) * (own.mix ?? 0) + Math.sign(c.quantity) * (own.quantity ?? 0))),
      rupeeCheck('atProfit', towards('Sales mix variance at profit', p.mix), Math.abs(p.mix), 'The same pieces × profit of each model.'),
    ],
    answer: [
      {
        text: `**(a) At contribution**\nSold in all: ${num(total)} pieces. In the planned mix of ${ratio.join(' : ')} they would be ${lines.map((l, i) => `${l.name} ${num((total * ratio[i]!) / 10)}`).join(', ')}.`,
        tables: [
          statement('Mix variance (₹)', ['Pieces more or fewer', 'Contribution', 'At contribution', 'Profit', 'At profit'], [
            ...lines.map((l, i) => [l.name, `${moves[i]! > 0 ? '+' : '−'} ${num(Math.abs(moves[i]!))}`, num(l.contribution), tag(moves[i]! * l.contribution), num(l.profit), tag(moves[i]! * l.profit)] as [string, ...string[]]),
            ['**Mix variance**', '', '', tag(c.mix), '', tag(p.mix)],
          ]),
        ],
      },
      {
        text: `**Quantity, size and share**\nAverage contribution: ${inr(add(lines.map((l) => l.budgeted * l.contribution)))} ÷ ${num(planned)} = ${inr(average)}. Expected market: ${num(planned)} ÷ ${share}% = ${num(expected)}.\nMarket size: (${num(market)} − ${num(expected)}) × ${share}% × ${inr(average)} = ${way(size)}.\nMarket share: (${num(total)} − ${num(fair)}) × ${inr(average)} = ${way(part)}.\nQuantity: ${way(c.quantity)}. With the mix, the volume variance is ${way(c.volume)}.`,
      },
      {
        text: [
          '**(b) Contribution or profit?**',
          `At profit the mix variance is ${way(p.mix)}. ${opposite ? 'It has the opposite direction.' : 'It has the same direction, but another size.'}`,
          `**Use contribution.** The works have free capacity. If a customer takes one model in place of another, the fixed overheads of the month stay the same. So the firm really gained or lost what the contribution shows. The profit a unit holds a share of overheads that no sale can change.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) The sales office**',
          `- **Share.** ${part > 0 ? `It did better than its rivals: ${way(part)}. This is its own work.` : `It sold less than ${share}% of the real market: ${way(part)}. This it has to explain.`}`,
          `- **Market.** ${way(size)} comes from the ${size > 0 ? 'growth' : 'weakness'} of the whole market. The office deserves neither praise nor blame for it.`,
          `- **Mix.** ${way(c.mix)}. ${c.mix > 0 ? 'Customers moved, on the whole, to models that bring more.' : 'Customers moved, on the whole, to models that bring less.'}`,
          `- **Push ${best[0]!.name}.** It brings ${inr(best[0]!.contribution)} a piece, more than the other two. ${byProfit[0]!.name === best[0]!.name ? 'It is also the first by profit a unit.' : `By profit a unit the office would have pushed ${byProfit[0]!.name}, which brings only ${inr(byProfit[0]!.contribution)}.`} If hours become scarce one day, rank the models by contribution per hour.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `The ${num(total)} pieces sold, in the planned mix`),
      step(1, `Mix variance at contribution: ${way(c.mix)}`),
      step(0.5, `Average contribution of ${inr(average)}`),
      step(1, `Market size: ${way(size)}`),
      step(1, `Market share: ${way(part)}`),
      step(0.5, `Quantity ${way(c.quantity)} and volume ${way(c.volume)}`),
      step(0.5, `Mix variance at profit: ${way(p.mix)}`),
      step(1, 'Contribution chosen, as fixed overheads stay the same with free capacity'),
      step(0.5, 'The sales office judged on share and mix, and not on the size of the market'),
      step(0.5, `${best[0]!.name} to be pushed, by its contribution`),
    ],
    watch: [
      'First split the total that was sold in the planned mix. Mix compares with these pieces, and quantity starts from them.',
      'Use the planned share for market size. The share that was reached belongs to the other variance.',
      'Give the reason for contribution in the words of the case: free capacity.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = [0, 1, 2].map((i) => ({ plan: at(s, 0, i, 1), sold: at(s, 0, i, 2), c: at(s, 0, i, 3) - at(s, 0, i, 4), p: at(s, 0, i, 3) - at(s, 0, i, 4) - at(s, 0, i, 5) }));
  const [plan, sold] = [add(rows.map((r) => r.plan)), add(rows.map((r) => r.sold))];
  const fair = (grab(s, /market came to ([\d,]+) pieces/) * grab(s, /share of (\d+)%/)) / 100;
  // By averages: the average margin that was sold against the planned one.
  const mean = (k: 'c' | 'p', by: 'plan' | 'sold') => add(rows.map((r) => r[by] * r[k])) / (by === 'plan' ? plan : sold);
  const abs = (x: number) => Math.round(Math.abs(x));
  return agrees(s, {
    mix: abs(sold * (mean('c', 'sold') - mean('c', 'plan'))), atProfit: abs(sold * (mean('p', 'sold') - mean('p', 'plan'))),
    size: abs((fair - plan) * mean('c', 'plan')), share: abs((sold - fair) * mean('c', 'plan')), quantity: abs((sold - plan) * mean('c', 'plan')), volume: abs(add(rows.map((r) => (r.sold - r.plan) * r.c))),
  });
}
export const marketUnit = unitOf(2, 'Three models in a changed market', 'Mix, market size and market share at contribution, the mix at profit, and which model to push', { build, verify });
