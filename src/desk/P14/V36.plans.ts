/** V36.d2: one run of prices, three formula plans and a saver who does nothing. */
import { buyAndHold, constantRatio, constantRupee, partFor, variableRatio, type Stage } from '@/engine/investment/formulaPlans';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, grab, inr, near, num, patient, step, unitsFor } from './V25.kit';

const NAMES = ['Ragini', 'Faisal', 'Lobsang', 'Preeti', 'Joseph', 'Sudha'] as const;
const d2 = (x: number) => toDecimals(x, 2);
const at = <X>(xs: readonly X[], i: number): X => xs[i] as X;
const PLANS = ['constant rupee value', 'constant ratio', 'variable ratio', 'no trades'] as const;

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(NAMES);
  const base = rng.pick([40, 50, 80, 100, 120, 200]);
  const [kind, run] = rng.pick([
    ['swing', [1, 1.25, 1, 0.8, 1]], ['swing', [1, 0.8, 1, 1.25, 1]], ['swing', [1, 0.75, 1, 1.2, 0.96]],
    ['rise', [1, 1.2, 1.35, 1.5, 1.8]], ['rise', [1, 1.1, 1.25, 1.5, 1.65]],
    ['fall', [1, 0.9, 0.8, 0.7, 0.6]], ['fall', [1, 0.95, 0.8, 0.75, 0.6]],
  ] as const);
  const ps = run.map((x) => near(base * x * 100) / 100);
  const total = rng.int(2, 12) * 100_000;
  const zones = [{ upTo: base * 0.85, part: 70 }, { upTo: base * 1.15, part: 50 }, { upTo: Infinity, part: 30 }];
  const plans: Stage[][] = [constantRupee(ps, total, total / 2), constantRatio(ps, total, 50), variableRatio(ps, total, zones)];
  const ends = [...plans.map((p) => at(p, 4).total), buyAndHold(ps, total, total / 2)];
  const order = [...ends].sort((a, b) => b - a);
  // No tie at the rounding edge, and no two plans too close to be ranked.
  if (ends.some((x) => Math.abs((x % 1) - 0.5) < 0.02) || order.slice(1).some((x, i) => at(order, i) - x < 0.004 * total) || plans.some((p) => p.some((s) => s.safe < 0.02 * total))) return null;
  const best = ends.indexOf(at(order, 0));
  const rows = (p: Stage[]) => p.map((s, i) => [String(i + 1), d2(s.price), i === 0 ? '—' : num(near(s.before)), i === 0 ? '—' : i === 4 ? 'none' : `${s.trade < 0 ? '−' : '+'}${num(near(Math.abs(s.trade)))}`, num(near(i === 4 ? s.before : s.shares)), num(near(i === 4 ? s.total - s.before : s.safe)), num(near(s.total))]);
  const HEAD = ['Date', 'Price (₹)', 'Fund before', 'Trade', 'Fund after', 'Bank', 'Total'];
  const say = kind === 'swing' ? 'Prices swung around their start.' : kind === 'rise' ? 'Prices rose without a break.' : 'Prices fell without a break.';
  return {
    prompt: {
      text: `${who} has ${inr(total)} and wants to put half of it into units of a broad index fund and half into a bank account. A unit costs ₹ ${d2(at(ps, 0))} on date 1. An adviser shows what three plans would have done over the prices in the table, with trades on dates 2, 3 and 4 and a count on date 5:\n- **Constant rupee value:** after each trade the units are worth ${inr(total / 2)} again.\n- **Constant ratio:** after each trade the units are half of the whole again.\n- **Variable ratio:** 70% in units up to a price of ₹ ${d2(base * 0.85)}, 30% above ₹ ${d2(base * 1.15)}, and 50% in between.\n\n(a) Follow the three plans to date 5 and find what each is worth.\n(b) Compare them with somebody who put in half on date 1 and never traded. Rank the four.\n(c) What in this run of prices has decided the ranking? In what kind of market would the ranking be turned round?\n(d) ${who} says: “I sell when I am afraid and buy when the papers cheer.” Which plan would you suggest, if any? Give reasons and conditions.`,
      tables: [{ head: ['Date', 'Price of a unit (₹)'], rows: ps.map((p, i) => [String(i + 1), d2(p)]) }],
    },
    conventions: ['The bank account pays no interest. Leave fees and tax out. Parts of a unit can be dealt.', 'Round to the nearest rupee, but work on with unrounded figures.'],
    checkpoints: [
      amount('rupee', 'Constant rupee value: worth on date 5', near(at(ends, 0)), 'Each move of the price works on the same worth of units.'),
      amount('ratio', 'Constant ratio: worth on date 5', near(at(ends, 1)), 'Half of the whole follows each move of the price.'),
      amount('variable', 'Variable ratio: worth on date 5', near(at(ends, 2)), 'Look up the zone on each date before you trade.'),
      amount('hold', 'No trades: worth on date 5', near(at(ends, 3)), 'Only the units move, from the first price to the last.'),
      amount('beside', 'Distance between constant rupee value and no trades', Math.abs(near(at(ends, 0)) - near(at(ends, 3))), 'Take one from the other, without the sign.', (o) => Math.abs((o.rupee ?? 0) - (o.hold ?? 0))),
      amount('gap', 'Distance between the best and the last of the four', near(at(ends, best)) - near(at(order, 3)), 'Best less last.', (o) => { const v = [o.rupee ?? 0, o.ratio ?? 0, o.variable ?? 0, o.hold ?? 0]; return Math.max(...v) - Math.min(...v); }),
    ],
    answer: [
      { text: '**(a) Constant rupee value (₹)**', tables: [{ head: HEAD, rows: rows(at(plans, 0)) }] },
      { text: '**Constant ratio of 50% (₹)**', tables: [{ head: HEAD, rows: rows(at(plans, 1)) }] },
      { text: `**Variable ratio (₹)**, with ${[1, 2, 3].map((i) => `${partFor(at(ps, i), zones)}% on date ${i + 1}`).join(', ')}`, tables: [{ head: HEAD, rows: rows(at(plans, 2)) }] },
      { text: `**(b) Four results**\nNo trades: ${inr(total / 2)} × ${d2(at(ps, 4))} ÷ ${d2(at(ps, 0))} + ${inr(total / 2)} = **${inr(near(at(ends, 3)))}**.\n${order.map((x, i) => `- ${i + 1}. ${at(PLANS, ends.indexOf(x))}: ${inr(near(x))}`).join('\n')}\nConstant rupee value ${at(ends, 0) > at(ends, 3) ? 'ahead of' : 'behind'} no trades: **${inr(Math.abs(near(at(ends, 0)) - near(at(ends, 3))))}**. From the first to the last: **${inr(near(at(ends, best)) - near(at(order, 3)))}**.` },
      {
        text: `**(c) What decided?**\n${say} ${kind === 'swing' ? 'Each plan sold high and bought back lower, or bought low and sold higher. The more strongly a plan traded, the more it gained. In a market that goes in one direction for years, the saver who does not trade comes first in a rise. In a long fall all plans that buy more on the way down do worse.' : kind === 'rise' ? 'Every plan sold units that then went on rising. The more it sold, the further it fell behind. In a market that swings around one level the ranking would be turned round.' : 'Every plan bought units that then went on falling. The more it bought, the more it lost. If prices had come back to their start, the plans would have been ahead.'}`,
      },
      {
        text: [
          '**(d) Advice**',
          `**A constant ratio is the best fit.** ${who} acts on feelings, so a rule that is fixed on a calm day helps. The constant ratio also keeps the risk at the level that was chosen, and the units can grow with the wealth.`,
          '- **Constant rupee value** lets the units shrink beside a growing wealth. In a long fall it empties the bank account.',
          '- **Variable ratio** needs a good guess of the middle price. If that is wrong, it leaves the saver outside for years.',
          '**Conditions:** trade only after a move of, say, five points in the weights, use new money first, count fees and tax, and use the plan for a broad fund only.',
          'The ranking in (b) is no argument: it belongs to this one run of prices.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Constant rupee value: ${inr(near(at(ends, 0)))}`),
      step(1, `Constant ratio: ${inr(near(at(ends, 1)))}`),
      step(1, `Variable ratio, with the right zone on each date: ${inr(near(at(ends, 2)))}`),
      step(1, `No trades: ${inr(near(at(ends, 3)))}, and the ranking`),
      step(1, `Reason for the ranking: ${kind === 'swing' ? 'turns of the price' : 'one direction without turns'}, and the opposite market`),
      step(1, 'A plan suggested that fits a saver who acts on feelings, with a reason against the others'),
      step(1, 'Conditions such as a band, costs and a broad fund, or the warning that one run proves nothing'),
    ],
    watch: ['On each date find the worth before the trade first, then the trade.', 'The zone follows from the price of the day and not from the last move.', 'Do not choose a plan because it won in one run of prices.'],
  };
}

function verify(s: DeskSheet): boolean {
  const total = grab(s, /has ₹ ([\d,]+) and/);
  const p = (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]));
  const [low, high] = [grab(s, /up to a price of ₹ ([\d.]+\d)/), grab(s, /30% above ₹ ([\d.]+\d)/)];
  const g = p.slice(1).map((x, i) => x / (p[i] as number) - 1);
  const rupee = g.reduce((t, x) => t + (total / 2) * x, total);
  const grow = (part: (price: number) => number) => g.reduce((t, x, i) => t * (1 + part(p[i] as number) * x), total);
  const ratio = grow(() => 0.5);
  const variable = grow((x) => (x <= low ? 0.7 : x > high ? 0.3 : 0.5));
  const hold = (total / 2) * (1 + (p[4] as number) / (p[0] as number));
  const v = [rupee, ratio, variable, hold].map(near);
  return agrees(s, { rupee: v[0] as number, ratio: v[1] as number, variable: v[2] as number, hold: v[3] as number, beside: Math.abs((v[0] as number) - (v[3] as number)), gap: Math.max(...v) - Math.min(...v) });
}

export const plansUnit = unitsFor('V36')(2, 'Three formulas and one run of prices', 'Constant rupee value, constant ratio and variable ratio followed over five dates, compared with holding, and a plan for a saver who acts on feelings', { build: patient(build, 600), verify });
