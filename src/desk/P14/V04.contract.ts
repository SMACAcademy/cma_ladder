/** V04.d3: a contract at a fixed price against one whose price follows a cost index, on the plan and if costs run faster. */
import type { Rng } from '@/generators/rng';
import { risen, risingFlows, worthToday } from '@/engine/investment/inflation';
import { factorsAt } from '@/generators/V/V04.shared';
import type { DeskSheet } from '../types';
import { at, dot, factorText, grab, sum } from '../P11/finance.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Bhojan Caterers', what: 'meals to a hospital', goods: 'meals', one: 'meal', main: 'food and gas', plant: 'a kitchen' },
  { firm: 'Dhobi Linen Service', what: 'washed linen to a hotel chain', goods: 'bags of linen', one: 'bag of linen', main: 'power and wages', plant: 'washing machines' },
  { firm: 'Khadya Oils', what: 'cooking oil to a snack maker', goods: 'tins', one: 'tin', main: 'oil seeds', plant: 'a press' },
  { firm: 'Setu Concrete', what: 'concrete blocks to a road builder', goods: 'pallets', one: 'pallet', main: 'cement', plant: 'a block plant' },
  { firm: 'Patra Cartons', what: 'cartons to a tea packer', goods: 'bundles', one: 'bundle', main: 'paper', plant: 'a folding line' },
  { firm: 'Shuddh Water', what: 'drinking water to an industrial park', goods: 'tanker loads', one: 'tanker load', main: 'power and filters', plant: 'a filter station' },
] as const;
const I = [0, 1, 2] as const;
const signed = (x: number) => `${x < 0 ? '−' : ''}${inr(Math.abs(x))}`;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const units = rng.step(8_000, 30_000, 1_000);
  const cost = rng.step(120, 400, 10);
  const [g, fast, rate] = [rng.int(4, 6), rng.int(10, 13), rng.pick([12, 14, 15, 16])];
  const outlay = Math.round((units * cost * rng.pick([0.4, 0.55, 0.7])) / 1_00_000) * 1_00_000;
  const f = factorsAt(rate, 3);
  const all = sum(f);
  const costs = (r: number) => risingFlows(units * cost, r, 3).map(near);
  const pvOf = (r: number) => near(dot(costs(r), f));
  const [plan, bad] = [pvOf(g), pvOf(fast)];
  const exact = (outlay + plan) / (units * all);
  const low = Math.ceil(exact - 1e-9);
  if (low - exact < 0.03 || low - exact > 0.97) return null;
  const holdFixed = rng.pick([true, false, false]);
  const fixedPrice = Math.round(low * (holdFixed ? rng.pick([1.16, 1.2, 1.24]) : rng.pick([1.03, 1.05, 1.07])));
  const fixed = (pv: number) => near(fixedPrice * units * all) - outlay - pv;
  const growth = (r: number) => I.map((i) => risen(1, r, i + 1));
  const movingPrice = cost + rng.step(10, 160, 5);
  const income = (r: number) => near(dot(growth(r).map((x) => near(movingPrice * units * x)), f));
  const moving = (r: number, pv: number) => income(r) - outlay - pv;
  const [a, b, a2, b2] = [fixed(plan), moving(g, plan), fixed(bad), moving(fast, bad)];
  // On the plan the fixed price looks better; the question is what is left of it when costs run faster.
  if (b < 50_000 || b > 0.85 * a || b < 0.35 * a) return null;
  if (holdFixed ? a2 < 1.25 * b2 : a2 > -50_000) return null;
  if (!clean(plan, low, a, b, Math.abs(a2), b2)) return null;
  const table = (r: number) => I.map((i) => [String(i + 1), num(at(costs(r), i)), num(near(movingPrice * units * at(growth(r), i))), factorText(at(f, i))]);
  return {
    prompt: {
      text: `${c.firm} can win a contract for ${c.what}: ${num(units)} ${c.goods} a year for three years. It would have to buy ${c.plant} for ${inr(outlay)} now, with no value at the end. At today’s prices, a ${c.one} costs ${inr(cost)} in cash, mainly for ${c.main}. This cost is expected to rise by ${g}% a year. The cost of capital is ${rate}% in money terms.\n\nThe customer offers a choice:\n- **Fixed:** ${inr(fixedPrice)} for a ${c.one}, the same in all three years.\n- **Clause:** ${inr(movingPrice)} for a ${c.one} at today’s prices. The price then follows a published cost index, from year 1 on. The index is expected to rise at the same rate as the firm’s cost.\n\n(a) Find the lowest fixed price, in whole rupees, at which the contract does not lower the value of the firm.\n(b) Find the net present value of both offers on this plan.\n(c) Find both again if cost and index rise by ${fast}% a year.\n(d) Which offer do you recommend? Give your reasons, and one point to settle in the contract.`,
      tables: [{ caption: 'Present value of ₹ 1', head: ['End of year', `At ${rate}%`], rows: I.map((i) => [String(i + 1), factorText(at(f, i))]) }],
    },
    conventions: ['The outlay is paid now. All other flows come at the end of their year, and the first rise falls in year 1. Ignore tax.', 'Work out the amounts of a year to the nearest rupee, and use the factors given.'],
    checkpoints: [
      amount('costs', 'Present value of the cash costs on the plan', plan, 'Raise the cost of all units year by year, then discount.', undefined, 0.0005),
      { ...amount('low', 'Lowest fixed price in whole rupees', low, 'Outlay plus present value of the costs, divided by units × sum of the factors. Round up.', (own) => Math.ceil((outlay + (own.costs ?? 0)) / (units * all) - 1e-9)), tolerance: 0 },
      amount('fixed', 'Net present value of the fixed price on the plan', a, 'Units × price × sum of the factors, less outlay and costs.', (own) => near(fixedPrice * units * all) - outlay - (own.costs ?? 0), 0.002),
      amount('moving', 'Net present value of the clause on the plan', b, 'The price rises with the index in each year, just as the cost does.', (own) => income(g) - outlay - (own.costs ?? 0), 0.002),
      amount('fixed2', `Net present value of the fixed price if costs rise by ${fast}% (its size, without the sign)`, Math.abs(a2), 'Only the costs change. The receipts stay as they were.', undefined, 0.002),
      amount('moving2', `Net present value of the clause if costs rise by ${fast}%`, b2, 'Costs and receipts both rise at the new rate.', undefined, 0.002),
    ],
    answer: [
      { text: `**(a) Lowest fixed price**\nCost of all units at today’s prices: ${num(units)} × ${num(cost)} = ${inr(units * cost)}.`, tables: [{ caption: `Rises of ${g}% a year (₹)`, head: ['Year', 'Cash costs', 'Receipts under the clause', 'Factor'], rows: table(g) }] },
      { text: `Present value of the costs: **${inr(plan)}**.\nSum of the factors: ${factorText(all)}. A price of ₹ 1 brings ${num(units)} × ${factorText(all)} in money of today.\nLowest price: (${num(outlay)} + ${num(plan)}) ÷ (${num(units)} × ${factorText(all)}), rounded up: **${inr(low)}**.` },
      { text: `**(b) On the plan**\nFixed: ${num(fixedPrice)} × ${num(units)} × ${factorText(all)} − ${num(outlay)} − ${num(plan)} = **${inr(a)}**.\nClause: receipts are worth ${inr(income(g))} today. ${num(income(g))} − ${num(outlay)} − ${num(plan)} = **${inr(b)}**.` },
      { text: `**(c) If costs and index rise by ${fast}%**`, tables: [{ caption: `Rises of ${fast}% a year (₹)`, head: ['Year', 'Cash costs', 'Receipts under the clause', 'Factor'], rows: table(fast) }] },
      { text: `Present value of the costs: ${inr(bad)}, of the receipts under the clause: ${inr(income(fast))}.\nFixed: ${num(near(fixedPrice * units * all))} − ${num(outlay)} − ${num(bad)} = **${signed(a2)}**.\nClause: ${num(income(fast))} − ${num(outlay)} − ${num(bad)} = **${inr(b2)}**.` },
      {
        text: [
          '**(d) Recommendation**',
          holdFixed
            ? `**Take the fixed price.** It is better by ${inr(a - b)} on the plan, and still by ${inr(a2 - b2)} if costs rise by ${fast}% a year. The price lies far enough above the lowest one of ${inr(low)} to pay for the risk.`
            : `**Take the clause.** On the plan it gives up ${inr(a - b)}. But at a rise of ${fast}% the fixed price turns into a loss of value of ${inr(-a2)}, while the clause still adds ${inr(b2)}. The fixed price is only a little above the lowest one of ${inr(low)}. A small firm should not carry a risk that it cannot steer.`,
          holdFixed
            ? `The firm carries the whole risk of its costs, though. It can cut it by agreeing now with its own suppliers on prices for ${c.main}.`
            : `If the directors are sure that costs will not rise much faster than ${g}%, they may see it otherwise. They should then know what this view may cost.`,
          'To settle in the contract: which index counts and when the price is changed, or what happens if the customer takes fewer units than planned.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Costs raised year by year and discounted: ${inr(plan)}`),
      step(1, `Lowest fixed price of ${inr(low)}, with the outlay in it`),
      step(1, `Fixed price on the plan: ${inr(a)}`),
      step(1, `Clause on the plan, with a price that rises: ${inr(b)}`),
      step(1, `Both offers at ${fast}%: ${signed(a2)} and ${inr(b2)}`),
      step(1, holdFixed ? 'Fixed price recommended, as it is ahead in both cases' : 'Clause recommended, as it still holds when costs run faster'),
      step(1, 'Who carries the risk, and a point to settle in the contract'),
    ],
    watch: [
      'The first cost is paid a year from now and has risen once by then.',
      'Under a fixed price only the costs move. Under the clause both sides do.',
      'Do not choose by the plan alone. The question asks what is left when costs run faster.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]));
  const [units, outlay, cost, g, fast] = [grab(s, /: ([\d,]+) [a-z ]+ a year for three/), grab(s, /for ₹ ([\d,]+) now/), grab(s, /costs ₹ ([\d,]+) in cash/), grab(s, /expected to rise by (\d+)% a year/), grab(s, /index rise by (\d+)% a year/)];
  const [p, q] = [grab(s, /Fixed:\*\* ₹ ([\d,]+)/), grab(s, /Clause:\*\* ₹ ([\d,]+)/)];
  const stream = (today: number, r: number) => near(worthToday(I.map((i) => near(today * (1 + r / 100) ** (i + 1))), f));
  const flat = near(p * units * sum(f));
  const costs = stream(units * cost, g);
  const low = [...Array(p + 1).keys()].find((x) => x * units * sum(f) >= outlay + costs) ?? NaN;
  const bad = flat - outlay - stream(units * cost, fast);
  const moving2 = stream(units * q, fast) - outlay - stream(units * cost, fast);
  return (s.answer[5]?.text ?? '').includes(bad > moving2 ? '**Take the fixed price.**' : '**Take the clause.**') && agrees(s, { costs, low, fixed: flat - outlay - costs, moving: stream(units * q, g) - outlay - costs, fixed2: Math.abs(bad), moving2 });
}

export const contractUnit = unitsFor('V04')(3, 'Fixed price, or a price that follows an index?', 'Lowest fixed price, two offers on the plan and with faster costs, and a recommendation', { build: patient(build, 600), verify });
