/** K14.d1 and K14.d3: rules for a price tested against a partly idle plant, and a quotation that must keep residual income. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pickTwo, rupeeCheck, statement } from './K14.kit';
import { agrees, clean, figure, inr, num, pickFirm, printed, step, unitsFor } from './kit';

const unitOf = unitsFor('K14');

// ---------------------------------------------------------------- d1: four rules and a partly idle plant

function buildRules(rng: Rng): DeskSheet | null {
  const [firm, d] = [pickFirm(rng), pickTwo(rng)];
  const months = 6;
  const cap = rng.step(3000, 6000, 500);
  const now = cap * rng.pick([0.7, 0.75, 0.8]);
  const spare = cap - now;
  const wanted = spare + rng.pick([200, 300, 400, 500]);
  const lostUnits = wanted - spare;
  const m = rng.step(120, 260, 10);
  const [labour, lv] = [rng.step(60, 140, 20), rng.pick([40, 50, 60])];
  const [overhead, ov] = [rng.step(80, 200, 20), rng.pick([20, 25, 30, 40])];
  const mc = m + (labour * lv) / 100 + (overhead * ov) / 100;
  const full = m + labour + overhead;
  const finish = rng.step(60, 160, 10);
  const each = rng.step(150, 320, 10);
  const price = mc + finish + each;
  const markup = rng.pick([20, 25]);
  const plus = mc * (1 + markup / 100);
  const units = wanted * months;
  const lost = lostUnits * months * each;
  const least = mc + lost / units;
  const outside = full + rng.step(10, 60, 5);
  const freight = rng.step(8, 24, 2);
  const effect = (p: number) => units * (p - mc) - lost;
  const gain = effect(outside + freight);
  if (!clean(now, mc, plus, least, gain, units * (plus - mc)) || effect(plus) === 0 || effect(outside) <= 0 || Math.abs(effect(full)) < 5000 || effect(plus) > 0 === effect(full) > 0) return null;
  const rules: [string, number][] = [['Marginal cost', mc], [`Marginal cost plus ${markup}%`, plus], ['Full cost', full], ['Outside price', outside]];

  return {
    prompt: {
      text: `The ${d.maker} of ${firm} can prepare ${num(cap)} ${d.parts} a month. It uses ${num(now)} of them itself: it finishes them, at a further marginal cost of ${inr(finish)} each, and sells them at ${inr(price)}. The ${d.user} needs ${num(wanted)} prepared ${d.parts} a month for the next ${months} months, all or none. An outside firm offers like ones at ${inr(outside)}, plus freight of ${inr(freight)}, but only for the whole quantity.\n\n(a) Find the marginal cost of a prepared ${d.part}, and the contribution that the ${d.maker} gives up over the ${months} months.\n(b) Show what the order does to the profit of the ${d.maker} over the ${months} months at each of these transfer prices: marginal cost, marginal cost plus ${markup}% of it, full cost, and the outside price of ${inr(outside)}.\n(c) Find the least transfer price, and the gain to the company from the order. The manager of the ${d.maker} says: “Marginal cost is the right rule inside a company.” Advise the company.`,
      tables: [
        {
          caption: `Cost of one prepared ${d.part} at present output`,
          head: ['Element', 'Amount', 'Variable part'],
          rows: [['Direct material', inr(m), '100%'], ['Labour', inr(labour), `${lv}%`], ['Overhead', inr(overhead), `${ov}%`]],
        },
      ],
    },
    conventions: [`Fixed cost does not change in total. The ${d.maker} cannot use bought ${d.parts} in its own finished goods, and its finishing capacity has no other use.`, 'If the order is taken, finished sales give way for the units that idle capacity cannot cover.'],
    checkpoints: [
      rupeeCheck('mc', `Marginal cost of a prepared ${d.part}`, mc, 'Take only the variable part of labour and overhead.'),
      rupeeCheck('lost', `Contribution given up over the ${months} months`, lost, 'How many units a month does idle capacity not cover? Each costs the contribution of a finished unit.', (o) => lostUnits * months * (price - finish - (o.mc ?? 0))),
      rupeeCheck('out', `Rise in the profit of the ${d.maker} at the outside price`, effect(outside), 'Take the gain above marginal cost on all the units, less the contribution given up.', (o) => units * (outside - (o.mc ?? 0)) - (o.lost ?? 0)),
      rupeeCheck('least', 'Least transfer price', least, 'Spread the contribution given up over the units of the order.', (o) => (o.mc ?? 0) + (o.lost ?? 0) / units),
      rupeeCheck('gain', `Gain to the company over the ${months} months`, gain, 'Compare the full outside cost, freight included, with the least price.', (o) => units * (outside + freight - (o.least ?? 0)), 6),
    ],
    answer: [
      {
        text: `**(a) Marginal cost and contribution given up**\nMarginal cost: ${inr(m)} + ${lv}% of ${inr(labour)} + ${ov}% of ${inr(overhead)} = **${inr(mc)}**. Full cost: ${inr(full)}.\nIdle capacity: ${num(cap)} − ${num(now)} = ${num(spare)} a month. The order needs ${num(lostUnits)} more, so ${num(lostUnits)} finished units a month are not sold.\nContribution of a finished unit: ${inr(price)} − ${inr(mc)} − ${inr(finish)} = ${inr(each)}.\nGiven up: ${num(lostUnits)} × ${months} × ${inr(each)} = **${inr(lost)}**.`,
      },
      {
        text: `**(b) Effect of the order on the ${d.maker}**\nUnits: ${num(wanted)} × ${months} = ${num(units)}.`,
        tables: [
          statement(`Change in the profit of the ${d.maker} over ${months} months`, ['Price (₹)', 'Above marginal cost (₹)', 'On all units (₹)', 'Given up (₹)', 'Rise or (fall) (₹)'], rules.map(([name, p]) => [name, p, p - mc, units * (p - mc), lost, effect(p)])),
        ],
      },
      {
        text: `**(c) Least price and advice**\nLeast price: ${inr(mc)} + ${inr(lost)} ÷ ${num(units)} = **${inr(least)}**.\nThe ${d.user} can pay up to ${inr(outside)} + ${inr(freight)} = ${inr(outside + freight)}.\nGain to the company: ${num(units)} × (${inr(outside + freight)} − ${inr(least)}) = **${inr(gain)}**. The order should be made inside.\nMarginal cost is the right rule only when idle capacity covers the whole order. Here ${num(lostUnits)} units a month push out finished sales, so at ${inr(mc)} the ${d.maker} would lose ${inr(lost)} and would have good reason to refuse.\nAny price between ${inr(least)} and ${inr(outside + freight)} leaves both divisions better off. ${full >= least ? `Full cost of ${inr(full)} is in that range, but only by chance: it` : `Full cost of ${inr(full)} is below that range. It`} has nothing to do with the sales given up. Agree on a price in the range for these ${months} months, and look at it again when the order book changes.${each > outside + freight - mc ? ` Ask the outside firm as well whether it would supply only the ${num(lostUnits)} units a month that idle capacity cannot cover. A finished sale is worth more than what is saved on such a unit.` : ''}`,
      },
    ],
    guide: [
      step(1, `Marginal cost of ${inr(mc)}, from the variable parts only`),
      step(1, `${num(lostUnits)} finished units a month lost, and contribution of ${inr(lost)} given up`),
      step(1, 'Effect at marginal cost and at marginal cost plus the mark-up, with the lost contribution deducted'),
      step(1, `Effect at full cost and at the outside price, ${inr(effect(outside))} for the last`),
      step(1, `Least price of ${inr(least)}`),
      step(1, `Most price of ${inr(outside + freight)}, and the gain of ${inr(gain)} to the company`),
      step(1, 'Advice: marginal cost fits idle capacity only, so choose a price in the range and review it when the order book changes'),
    ],
    watch: [
      'Deduct the contribution given up at every one of the four prices.',
      'A lost unit is a **finished** one. Take its own finishing cost off its price.',
      'The buyer saves the freight too, so it can pay more than the outside price.',
    ],
  };
}

function verifyRules(s: DeskSheet): boolean {
  const part = (l: string) => (figure(s, l) * figure(s, l, 2)) / 100;
  const mc = part('Direct material') + part('Labour') + part('Overhead');
  const [cap, now, wanted, months] = [grab(s, /can prepare ([\d,]+)/), grab(s, /uses ([\d,]+) of them/), grab(s, /needs ([\d,]+) prepared/), grab(s, /next (\d+) months/)];
  const [finish, price] = [grab(s, /further marginal cost of ₹ ([\d,]+)/), grab(s, /sells them at ₹ ([\d,]+)/)];
  const [out, freight] = [grab(s, /like ones at ₹ ([\d,]+)/), grab(s, /freight of ₹ ([\d,]+)/)];
  // The profit of the maker with and without the order, month by month.
  const before = now * (price - finish - mc);
  const at = (t: number) => months * ((cap - wanted) * (price - finish - mc) + wanted * (t - mc) - before);
  const lost = -at(mc);
  const least = mc + lost / (wanted * months);
  return agrees(s, { mc, lost, out: at(out), least, gain: at(out) + wanted * months * freight });
}

export const rulesUnit = unitOf(1, 'Four pricing rules and a partly idle plant', 'Marginal cost, contribution given up, the effect of four prices, the least price and advice', { build: buildRules, verify: verifyRules });

// ---------------------------------------------------------------- d3: a quotation that keeps residual income

function buildQuote(rng: Rng): DeskSheet | null {
  const [firm, d] = [pickFirm(rng), pickTwo(rng)];
  const units = rng.step(2000, 5000, 500);
  const spare = units * rng.pick([0.6, 0.7, 0.8]);
  const lostUnits = units - spare;
  const [v, extra, c] = [rng.step(200, 480, 10), rng.step(6, 20, 2), rng.step(60, 140, 10)];
  const fixedEach = rng.step(40, 100, 10);
  const mark = 10;
  const quote = (v + extra + fixedEach) * (1 + mark / 100);
  const life = rng.pick([4, 5]);
  const k = rng.pick([10, 12, 15]);
  const tool = 20_000 * rng.int(8, 25);
  const [dep, charge] = [tool / life, (tool * k) / 100];
  const lost = lostUnits * c;
  const least = v + extra + (lost + dep + charge) / units;
  const outside = Math.round((least + rng.int(6, 30)) / 2) * 2;
  const gain = units * (outside - least);
  if (!clean(spare, dep, charge, least, gain, lost) || outside >= quote || !Number.isInteger(quote) || gain < 10_000) return null;

  return {
    prompt: {
      text: `Divisions of ${firm} are judged on residual income. The ${d.user} asks the ${d.maker} for ${num(units)} ${d.parts} a year of a special type. The ${d.maker} has idle capacity for ${num(spare)} of them, and would give up outside sales for the rest. It needs a new tool that costs ${inr(tool)}, lasts ${life} years and has no other use and no value at the end. Its manager quotes ${inr(quote)}: full cost plus ${mark}%. An outside firm offers the same ${d.part}, delivered, at ${inr(outside)}, for the whole quantity only, and the ${d.user} is about to accept.\n\n(a) Find what the order would cost the ${d.maker} in the first year in lost contribution, and in depreciation and capital charge on the tool.\n(b) Find the least transfer price that keeps its residual income as it is.\n(c) What does the company gain in the first year if the ${d.maker} supplies and not the outside firm? Point out what is wrong with the quotation, and advise both managers.`,
      tables: [
        {
          caption: `Figures of the ${d.maker}, per unit`,
          head: ['Item', 'Amount'],
          rows: [
            ['Marginal cost of an ordinary unit', inr(v)],
            ['Extra marginal cost of the special type', inr(extra)],
            ['Share of present fixed cost', inr(fixedEach)],
            ['Contribution on an outside sale', inr(c)],
          ],
        },
      ],
    },
    conventions: [`Depreciation is by the straight-line method. The capital charge is ${k}% a year, in the first year on the full cost of the tool.`, 'Present fixed cost does not change. Measure the gain to the company after the capital charge.'],
    checkpoints: [
      rupeeCheck('lost', 'Contribution lost on outside sales in a year', lost, 'Only the units that idle capacity cannot cover push out a sale.'),
      rupeeCheck('tool', 'Depreciation and capital charge on the tool in the first year', dep + charge, 'Two costs come with the tool: its wear and the money tied up in it.'),
      rupeeCheck('least', 'Least transfer price', least, 'Add marginal cost, the extra cost, and the two yearly sums spread over the order.', (o) => v + extra + ((o.lost ?? 0) + (o.tool ?? 0)) / units),
      rupeeCheck('gain', 'Gain to the company in the first year', gain, 'The outside price is what the company saves on each unit.', (o) => units * (outside - (o.least ?? 0)), 5),
    ],
    answer: [
      {
        text: `**(a) Yearly cost of the order beyond marginal cost**\nOutside sales lost: ${num(units)} − ${num(spare)} = ${num(lostUnits)} units × ${inr(c)} = **${inr(lost)}**.\nDepreciation: ${inr(tool)} ÷ ${life} = ${inr(dep)}. Capital charge: ${k}% of ${inr(tool)} = ${inr(charge)}. Together **${inr(dep + charge)}**.`,
      },
      {
        text: '**(b) Least transfer price**',
        tables: [
          statement('Least price of a special unit', ['₹ a year', '₹ per unit'], [
            ['Marginal cost, special type', units * (v + extra), v + extra],
            ['Contribution lost outside', lost, lost / units === Math.round(lost / units) ? lost / units : toDecimals(lost / units, 2)],
            ['Depreciation and capital charge', dep + charge, (dep + charge) / units === Math.round((dep + charge) / units) ? (dep + charge) / units : toDecimals((dep + charge) / units, 2)],
            ['**Least price**', units * least, least],
          ]),
        ],
      },
      {
        text: `**(c) Gain to the company, and advice**\nBuying outside costs ${inr(outside)} a unit. Supplying from inside costs the company ${inr(least)}, all sacrifices counted. Gain: ${num(units)} × ${inr(outside - least)} = **${inr(gain)}** in the first year. In later years the capital charge falls as the tool is written down, so the gain is larger.\n**What is wrong with ${inr(quote)}.** It holds ${inr(fixedEach)} of present fixed cost, which is spent in any case. It adds ${mark}% on cost, though the measure is residual income. And it leaves out what really counts: the lost sales and the new tool.\n**Advice.** The order should stay inside. Any price between ${inr(least)} and ${inr(outside)} suits both managers. The ${d.maker} should quote afresh in that range and state its lost sales with proof. The ${d.user} should promise to take the parts for the ${life} years of the tool, or bear its unrecovered cost, for the tool has no other use.`,
      },
    ],
    guide: [
      step(1, `Lost contribution of ${inr(lost)}, on ${num(lostUnits)} units only`),
      step(1, `Depreciation of ${inr(dep)} and capital charge of ${inr(charge)}`),
      step(1, `Least price of ${inr(least)}, with the extra marginal cost in it`),
      step(1, `Gain to the company of ${inr(gain)}, against the outside price`),
      step(1, 'Fault: present fixed cost and a percentage on cost are in the quotation'),
      step(1, 'Fault: the lost sales and the cost of the tool are not in it'),
      step(1, `Advice: supply inside at a price up to ${inr(outside)}, with a promise that covers the life of the tool`),
    ],
    watch: [
      'Residual income bears a charge for capital. Depreciation alone is not the whole cost of the tool.',
      'Do not charge a lost sale on the units that idle capacity covers.',
      'The quotation is too high for the wrong reasons. Say which costs do not belong, and which are missing.',
    ],
  };
}

function verifyQuote(s: DeskSheet): boolean {
  const [units, spare, life] = [grab(s, /for ([\d,]+) \D+ a year of a special/), grab(s, /idle capacity for ([\d,]+)/), grab(s, /lasts (\d+) years/)];
  const [tool, outside] = [grab(s, /tool that costs ₹ ([\d,]+)/), grab(s, /delivered, at ₹ ([\d,]+)/)];
  const k = Number(/charge is (\d+)%/.exec(s.conventions[0] ?? '')?.[1]);
  const lost = (units - spare) * figure(s, 'Contribution on an outside sale');
  const yearly = tool * (1 / life + k / 100);
  const all = units * ((printed(s, 'Marginal cost of an ordinary unit')[0] ?? NaN) + figure(s, 'Extra marginal cost of the special type')) + lost + yearly;
  return agrees(s, { lost, tool: yearly, least: all / units, gain: units * outside - all });
}

export const quoteUnit = unitOf(3, 'A quotation that keeps residual income', 'Lost contribution, yearly cost of a tool, the least price, and what is wrong with a cost-plus quotation', { build: buildQuote, verify: verifyQuote });
