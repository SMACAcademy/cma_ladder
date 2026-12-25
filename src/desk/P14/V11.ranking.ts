/** V11.d1: a whole question. Switching values of a plan, a ranking, the factor that can end it, and the price of a contract against it. */
import type { Rng } from '@/generators/rng';
import { annuityFactor } from '@/engine/finance/investment';
import { planNpv, valueBehind, type Factor, type Plan } from '@/engine/investment/sensitivity';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { FACTOR, amount, at, dec, factorLine, grab, money, near, p2, patient, pickWare } from './V11.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';
import { unitCheck } from '../P08/C22.kit';

const FACTORS = ['price', 'units', 'variable', 'outlay'] as const;
type Named = (typeof FACTORS)[number];
const NAME: Record<Named, string> = { price: 'Selling price', units: 'Units sold', variable: 'Variable cost per unit', outlay: 'Outlay' };
const MOVE: Record<Named, 'fall' | 'rise'> = { price: 'fall', units: 'fall', variable: 'rise', outlay: 'rise' };
const COVER: Record<'price' | 'units' | 'variable', { offer: (one: string, c: string) => string; does: string }> = {
  price: { offer: (one, c) => `A dealer offers to buy the planned number each year at a fixed price that lies ${c} per ${one} below the plan.`, does: 'fixes the price, and the number of units as well' },
  units: { offer: (one, c) => `A dealer promises to take the planned number each year, if each ${one} is sold ${c} below the planned price.`, does: 'fixes the number of units, and the price as well' },
  variable: { offer: (one, c) => `A supplier of parts promises that the variable cost will not change in any year, if the firm pays ${c} more per ${one} than planned.`, does: 'fixes the variable cost' },
};

const perYear = (units: number, each: number) => units * each;
const planOf = (x: { outlay: number; units: number; price: number; cost: number; fixed: number; A: number }): Plan => ({ outlay: x.outlay, sales: perYear(x.units, x.price), variable: perYear(x.units, x.cost), fixed: x.fixed, annuity: x.A });

function build(rng: Rng): DeskSheet | null {
  const w = pickWare(rng);
  const price = rng.step(w.price[0], w.price[1], 500);
  const each = rng.step(Math.ceil((0.3 * price) / 500) * 500, 0.6 * price, 500);
  const cost = price - each;
  const units = rng.step(400, 6000, 200);
  const [years, ratePct] = [rng.int(4, 8), rng.pick([10, 12, 14, 15])];
  const A = annuityFactor(ratePct, years, 3);
  const fixed = rng.step(5, 60, 1) * 1_00_000;
  const outlay = rng.step(40, 900, 10) * 1_00_000;
  const p = planOf({ outlay, units, price, cost, fixed, A });
  const cash = p.sales - p.variable - fixed;
  const pv = near(cash * A);
  const npv = pv - outlay;
  if (cash <= 0 || npv < 0.05 * outlay || npv > 0.4 * outlay) return null;
  const back = near(outlay / A);
  const need = back + fixed;
  const low = near(cost + need / units);
  const few = Math.ceil(need / each);
  const high = near(price - need / units);
  const margins: Record<Named, number> = { price: (100 * (price - low)) / price, units: (100 * (units - few)) / units, variable: (100 * (high - cost)) / cost, outlay: (100 * npv) / outlay };
  const danger = rng.pick(['price', 'units', 'variable'] as const);
  const likely = Object.fromEntries(FACTORS.map((f) => [f, f === danger ? Math.ceil(margins[f] * rng.pick([1.3, 1.5, 1.8])) : Math.max(1, Math.floor(margins[f] * rng.pick([0.4, 0.6, 0.7])))])) as Record<Named, number>;
  if (likely[danger] - margins[danger] < 0.8 || FACTORS.some((f) => f !== danger && likely[f] > margins[f] - 0.3) || margins.price < 1.6) return null;
  const c = rng.step(50, 2000, 50);
  const cover = near(units * c * A);
  const signs = cover < npv;
  if (signs !== rng.pick([true, true, false]) || cover < 0.25 * npv || cover > 1.9 * npv || Math.abs(cover - npv) < 0.08 * npv) return null;
  const bad = near(planNpv(p, { [danger]: (MOVE[danger] === 'fall' ? -1 : 1) * likely[danger] }));
  if (bad > -50_000 || !clean(npv, pv, low, high, cover, back)) return null;
  // A contract is worth signing only if none of the factors that stay open can end what is left of the plan.
  const open = FACTORS.filter((f) => f !== danger && (danger === 'variable' || f === 'variable' || f === 'outlay'));
  const signed: Plan = danger === 'variable' ? { ...p, variable: perYear(units, cost + c) } : { ...p, sales: perYear(units, price - c) };
  if (signs && open.some((f) => planNpv(signed, { [f]: (MOVE[f] === 'fall' ? -1 : 1) * likely[f] }) < 0)) return null;
  const sorted = [...FACTORS].sort((a, b) => margins[a] - margins[b]);
  if (sorted.some((f, i) => i > 0 && margins[f] - margins[at(sorted, i - 1)] < 0.15)) return null;
  const most = Math.floor(npv / (units * A));
  const crit: Record<Named, string> = { price: inr(low), units: `${num(few)} a year`, variable: inr(high), outlay: inr(outlay + npv) };
  return {
    prompt: {
      text: `${w.firm} plans a line for ${w.many}. The outlay is ${inr(outlay)}, and the line will run for ${years} years. It will sell ${num(units)} units a year at ${inr(price)} each. The variable cost is ${inr(cost)} a unit, and fixed costs paid in cash are ${inr(fixed)} a year.\n\nThe managers think that each factor could at worst move as the table shows.\n\n(a) Work out the NPV of the plan.\n(b) Find the lowest selling price, the smallest number of units a year and the highest variable cost per unit at which the project still pays. Change one factor at a time.\n(c) Express these limits as percentages of the plan, add the outlay, and rank the four factors.\n(d) Which factor alone could bring the NPV below nil? What would the NPV be then?\n(e) ${COVER[danger].offer(w.one, inr(c))} What does this contract cost in money of today? Advise the firm.`,
      tables: [{ caption: 'Worst change that is thought possible', head: ['Factor', 'Change'], rows: FACTORS.map((f) => [NAME[f], `${MOVE[f]} of ${likely[f]}%`]) }],
    },
    conventions: [factorLine(years, ratePct, A), 'Tax is left out. Round to whole rupees, and round the number of units up.'],
    checkpoints: [
      amount('npv', 'NPV of the plan', npv, 'Yearly cash flow × annuity factor, less the outlay.', undefined, 0.0002),
      amount('need', 'Contribution needed in a year', need, 'The outlay as an equal yearly sum, and the fixed costs.', undefined, 0.0002),
      amount('low', 'Lowest selling price', low, 'Variable cost plus the needed contribution of each unit.', (own) => near(cost + (own.need ?? 0) / units)),
      unitCheck('few', 'Smallest number of units a year', few, 'Needed contribution ÷ contribution of each unit, rounded up.', (own) => Math.ceil((own.need ?? 0) / each)),
      amount('high', 'Highest variable cost per unit', high, 'Selling price less the needed contribution of each unit.', (own) => near(price - (own.need ?? 0) / units)),
      amount('cover', 'Cost of the contract in money of today', cover, 'What it takes from each unit, for all units, over the whole life.', undefined, 0.0002),
    ],
    answer: [
      { text: `**(a) NPV**\nYearly cash: ${num(units)} × (${inr(price)} − ${inr(cost)}) − ${inr(fixed)} = ${inr(cash)}.\n${inr(cash)} × ${dec(A, 3)} − ${inr(outlay)} = ${inr(pv)} − ${inr(outlay)} = **${inr(npv)}**.` },
      { text: `**(b) Limits**\nThe outlay as an equal yearly sum: ${inr(outlay)} ÷ ${dec(A, 3)} = ${inr(back)}. With fixed costs, the yearly contribution must be ${inr(back)} + ${inr(fixed)} = **${inr(need)}**.\nFor each of ${num(units)} units this is ${inr(near(need / units))}.\nLowest price: ${inr(cost)} + ${inr(near(need / units))} = **${inr(low)}**.\nSmallest number of units: ${inr(need)} ÷ ${inr(each)} = **${num(few)}**, rounded up.\nHighest variable cost: ${inr(price)} − ${inr(near(need / units))} = **${inr(high)}**.` },
      { text: '**(c) Ranking**', tables: [{ head: ['Rank', 'Factor', 'Limit', 'Margin'], rows: sorted.map((f, i) => [String(i + 1), NAME[f], crit[f], `${MOVE[f]} of ${p2(margins[f])}`]) }] },
      { text: `The outlay may rise by the whole NPV: ${inr(npv)} ÷ ${inr(outlay)} = ${p2(margins.outlay)}. The NPV reacts most to: ${NAME[at(sorted, 0)].toLowerCase()}.` },
      { text: `**(d) The factor that can end the project**\n**${NAME[danger]}.** A ${MOVE[danger]} of ${likely[danger]}% is possible, and the margin is only ${p2(margins[danger])}. For the other three, the worst change lies inside the margin.${danger === 'price' ? '' : ' The price has the smallest margin, but it is not expected to move that far.'}\nThe present value that moves is ${inr(near(valueBehind(p, danger)))}. ${likely[danger]}% of this is ${inr(near((valueBehind(p, danger) * likely[danger]) / 100))}. NPV: **${money(bad)}**.` },
      { text: `**(e) The contract**\n${num(units)} × ${inr(c)} × ${dec(A, 3)} = **${inr(cover)}**.\n${signs ? `**Sign it.** The plan keeps an NPV of ${inr(npv)} − ${inr(cover)} = ${inr(npv - cover)}, and the contract ${COVER[danger].does}. Without it, the firm hopes for ${inr(npv)} but may end at ${money(bad)}. The NPV that is left is smaller, so the margins of the other factors shrink too. But the worst change of ${open.map((f) => NAME[f].toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' or $1')}, taken alone, still leaves an NPV above nil.` : `**Do not sign at this price.** It takes more than the NPV of ${inr(npv)}, so the project would lose ${inr(cover - npv)} even if all else goes to plan. The firm could offer up to ${inr(most)} per unit. If no such contract can be had, the board must weigh the plan with its open risk.`}\nBefore it decides, the firm should ask whether the other side can keep its promise for ${years} years.` },
    ],
    guide: [
      step(1, `NPV of ${inr(npv)}`),
      step(1, `Needed contribution of ${inr(need)} a year`),
      step(0.5, `Lowest price ${inr(low)}`),
      step(0.5, `Smallest number of units ${num(few)}`),
      step(0.5, `Highest variable cost ${inr(high)}`),
      step(1, 'Limits as percentages of the plan, with the outlay, in the right order'),
      step(1, `${NAME[danger]} named by comparing margin and possible change, with the NPV that follows`),
      step(0.5, `Contract costs ${inr(cover)} in money of today`),
      step(1, signs ? 'Advice to sign, with what is left, what is avoided, and a look at the factors that stay open' : 'Advice not to sign at this price, with a price that could be accepted'),
    ],
    watch: [
      'Spread the outlay with the annuity factor, not with the number of years.',
      'With fewer units, the variable cost of the units not sold is saved. Divide by contribution.',
      'The smallest margin is not always the largest danger. Look at what may really happen.',
      'The contract costs money on every unit in every year, so its cost has to be discounted too.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (r: RegExp) => grab(s, r);
  const [outlay, years, units, price, cost, fixed] = [g(/outlay is ₹ ([\d,]+)/), g(/run for (\d+) years/), g(/sell ([\d,]+) units/), g(/a year at ₹ ([\d,]+) each/), g(/cost is ₹ ([\d,]+) a unit/), g(/in cash are ₹ ([\d,]+) a/)];
  const A = Number(FACTOR.exec(s.conventions[0] ?? '')?.[1]);
  const p = planOf({ outlay, units, price, cost, fixed, A });
  const c = Number((/\(e\).*?₹ ([\d,]+)/.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, ''));
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const hit = FACTORS.filter((f, i) => planNpv(p, { [f]: (MOVE[f] === 'fall' ? -1 : 1) * Number(/(\d+)%/.exec(rows[i]?.[1] ?? '')?.[1]) }) < 0);
  const value = Object.fromEntries(s.checkpoints.map((x) => [x.id, x.value]));
  const npv = planNpv(p);
  // At each limit the NPV must be nil, but for the rounding.
  const change = (f: Factor, to: number, from: number) => planNpv(p, { [f]: 100 * (to / from - 1) });
  const few = value.few ?? NaN;
  const fits = Math.abs(change('price', value.low ?? NaN, price)) <= units * A * 0.51 && Math.abs(change('variable', value.high ?? NaN, cost)) <= units * A * 0.51 && change('units', few, units) >= -2 * A && change('units', few - 1, units) < 2 * A;
  const cover = near(units * c * A);
  return fits && years > 0 && hit.length === 1 && (s.answer[4]?.text ?? '').includes(`**${NAME[at(hit, 0)]}.**`) && (s.answer[5]?.text ?? '').includes(cover < npv ? '**Sign it.**' : '**Do not sign at this price.**') &&
    agrees(s, { npv: near((p.sales - p.variable - fixed) * A) - outlay, need: near(outlay / A) + fixed, low: value.low ?? NaN, few, high: value.high ?? NaN, cover });
}

export const rankingUnit = wholeQuestion(unitsFor('V11')(1, 'How firmly does the plan stand?', 'NPV, limits for price, units and cost, a ranking, the factor that can end the project, and a contract against it', { build: patient(build, 4000), verify }));
