/**
 * C20 figure templates: joint cost by physical measure, sales value at split-off, net realisable value
 * and constant gross margin; by-products by net realisable value and by reverse cost; and the choice to
 * process further. The options are the exact results of named slips, and each `check` works the figure
 * again from the printed question.
 */
import { table } from '@/content/rich';
import { apportion, constantMargin, furtherGain, netRealisable, reverseCost } from '@/engine/costing/joint';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, percents, rupees, sum, val } from './costing.shared';
import { twoMarks } from './C10.shared';
import { NRV_IS, pickPlant, pickProcess, units } from './C20.shared';

const whole = (...xs: number[]) => xs.every((x) => Number.isInteger(x) && x > 0);

// ---------------------------------------------------------------- c2: physical measure

const byWeight = figureTemplate({
  id: 'C20.joint-cost-by-quantity', version: 2,
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickPlant(rng), pickProcess(rng)];
    const q = [500 * rng.int(4, 20), 500 * rng.int(4, 20), 500 * rng.int(4, 20)] as const;
    const each = rng.int(12, 60);
    const joint = each * sum(q);
    if (new Set(q).size < 3) return null;
    return {
      text: `${f} spends ${rupees(joint)} on ${p.work}. The process gives ${count(q[0])} ${units(p.unit, 2)} of ${p.joint[0]}, ${count(q[1])} ${units(p.unit, 2)} of ${p.joint[1]} and ${count(q[2])} ${units(p.unit, 2)} of ${p.joint[2]}. If the joint cost is shared on the quantity produced, how much of it does ${p.joint[0]} bear?`,
      hints: ['Every unit of output bears the same cost under this method.'],
      working: [
        { title: 'Total output', text: `${count(q[0])} + ${count(q[1])} + ${count(q[2])} = ${count(sum(q))} ${units(p.unit, 2)}` },
        { title: 'Share', text: `${rupees(joint)} × ${count(q[0])} ÷ ${count(sum(q))} = ${rupees(each * q[0])}` },
      ],
      explanation: `The cost is ${rupees(each)} for each ${p.unit}, whatever the product, so ${p.joint[0]} bears ${rupees(each * q[0])}.`,
      answer: each * q[0],
      errors: [
        err(joint / 3, 'Shared the cost equally among the products.', 'The quantities differ, so the shares differ.', true),
        err((joint * q[0]) / (q[0] + q[1]), 'Left the third product out of the total.', 'All three products share the joint cost.'),
        err(each * q[1], `Gave the share of ${p.joint[1]}.`, `The question asks about ${p.joint[0]}.`),
        err(each * q[2], `Gave the share of ${p.joint[2]}.`, `The question asks about ${p.joint[0]}.`),
        err(joint - each * q[0], 'Gave what the other two products bear.', `Take the part of the cost that goes with ${p.joint[0]}.`),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN, c = NaN] = [...q.prompt.text.matchAll(/([\d,]+) (?:kg|litres) of/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    return ((amounts(q)[0] ?? NaN) * a) / (a + b + c);
  },
});

const byPoints = figureTemplate({
  id: 'C20.joint-cost-by-points', version: 2,
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickPlant(rng), pickProcess(rng)];
    const q = [10 * rng.int(200, 800), 10 * rng.int(200, 800), 10 * rng.int(200, 800)] as const;
    const pts = rng.shuffle([2, 3, 4, 5, 6]).slice(0, 3) as [number, number, number];
    const weights = q.map((x, i) => x * (pts[i] as number));
    const rate = rng.int(4, 15);
    const joint = rate * sum(weights);
    const share = apportion(joint, weights);
    const answer = share[1] as number;
    return {
      text: `The joint cost of ${p.work} at ${f} was ${rupees(joint)}. The cost accountant gives each ${p.unit} of a product some points, for the care and time it needs, and shares the joint cost on total points. How much of it does ${p.joint[1]} bear?`,
      tables: [table(['Product', `Output, ${units(p.unit, 2)}`, `Points for each ${p.unit}`], p.joint.map((name, i) => [name, count(q[i] as number), String(pts[i])]))],
      hints: ['Points alone do not tell how much was made.', 'Multiply output by points for each product first.'],
      working: [
        { title: 'Total points', text: `${p.joint.map((_, i) => `${count(q[i] as number)} × ${pts[i]}`).join(' + ')} = ${count(sum(weights))}` },
        { title: 'Share', text: `${rupees(joint)} × ${count(weights[1] as number)} ÷ ${count(sum(weights))} = ${rupees(answer)}` },
      ],
      explanation: `${p.joint[1]} has ${count(weights[1] as number)} of the ${count(sum(weights))} points and bears ${rupees(answer)}.`,
      answer,
      errors: [
        err((joint * q[1]) / sum(q), 'Shared the cost on output alone.', 'The points for each unit must be used as well.', true),
        err((joint * pts[1]) / sum(pts), 'Shared the cost on points for one unit alone.', 'The products were not made in equal quantities.'),
        err(share[0] as number, `Gave the share of ${p.joint[0]}.`, `The question asks about ${p.joint[1]}.`),
        err(share[2] as number, `Gave the share of ${p.joint[2]}.`, `The question asks about ${p.joint[1]}.`),
        err(joint / 3, 'Shared the cost equally.', 'The products differ in output and in points.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const w = rows.map((r) => Number((r[1] ?? '').replace(/,/g, '')) * Number(r[2]));
    return ((amounts(q)[0] ?? NaN) * (w[1] ?? NaN)) / sum(w);
  },
});

/** Two joint products sold at split-off, with the variable and the fixed part of the joint cost given apart. */
const byContribution = figureTemplate({
  id: 'C20.fixed-joint-cost-by-contribution', version: 2,
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickPlant(rng), pickProcess(rng)];
    const q = [100 * rng.int(12, 60), 100 * rng.int(12, 60)] as const;
    const each = rng.int(12, 30);
    const price = [each + rng.int(8, 45), each + rng.int(8, 45)] as const;
    const variable = each * sum(q);
    const sales = [q[0] * price[0], q[1] * price[1]] as const;
    const earns = [sales[0] - each * q[0], sales[1] - each * q[1]] as const;
    const pct = 5 * rng.int(6, 16);
    const fixed = (sum(earns) * pct) / 100;
    const answer = each * q[0] + (earns[0] * pct) / 100;
    if (q[0] === q[1] || Math.abs(price[0] - price[1]) < 6 || !whole(fixed, answer)) return null;
    const u = units(p.unit, 2);
    return {
      text: `${f} gets two joint products from ${p.work} and sells both at split-off. The variable joint cost of the month was ${rupees(variable)} and the fixed joint cost ${rupees(fixed)}. How much joint cost, variable and fixed together, does ${p.joint[0]} bear?`,
      tables: [table(['Particulars', p.joint[0], p.joint[1]], [[`Output, ${u}`, count(q[0]), count(q[1])], [`Price at split-off, a ${p.unit}`, rupees(price[0]), rupees(price[1])]])],
      conventions: ['Variable joint cost is shared on quantity. Fixed joint cost is shared on contribution, which is sales value less the share of variable joint cost.'],
      hints: ['Share the variable joint cost first.', 'What does each product then contribute towards the fixed cost?'],
      working: [
        { title: 'Variable joint cost', text: `${rupees(variable)} ÷ ${count(sum(q))} = ${rupees(each)} for each ${p.unit}: ${rupees(each * q[0])} and ${rupees(each * q[1])}` },
        { title: 'Contribution', text: `${rupees(sales[0])} − ${rupees(each * q[0])} = ${rupees(earns[0])}; ${rupees(sales[1])} − ${rupees(each * q[1])} = ${rupees(earns[1])}` },
        { title: 'Fixed joint cost', text: `${rupees(fixed)} × ${rupees(earns[0])} ÷ ${rupees(sum(earns))} = ${rupees(answer - each * q[0])}` },
        { title: 'Together', text: `${rupees(each * q[0])} + ${rupees(answer - each * q[0])} = ${rupees(answer)}` },
      ],
      explanation: `${p.joint[0]} bears ${rupees(each * q[0])} by quantity and ${rupees(answer - each * q[0])} by contribution, ${rupees(answer)} in all.`,
      answer,
      errors: [
        err(((variable + fixed) * q[0]) / sum(q), 'Shared the fixed cost on quantity as well.', 'The fixed part follows contribution, not weight or volume.', true),
        err(((variable + fixed) * sales[0]) / sum(sales), 'Shared the whole joint cost on sales value.', 'Neither part of the joint cost is shared on sales value here.'),
        err(each * q[0] + (fixed * sales[0]) / sum(sales), 'Shared the fixed cost on sales value.', 'Contribution is sales value less the share of variable cost.'),
        err(each * q[0], 'Gave the variable part alone.', 'The product bears a share of the fixed joint cost too.'),
        err(variable + fixed - answer, `Gave the share of ${p.joint[1]}.`, `The question asks about ${p.joint[0]}.`),
        err(each * q[0] + fixed / 2, 'Shared the fixed cost equally.', 'The products do not contribute equal amounts.'),
      ],
    };
  },
  check: (q) => {
    const [variable = NaN, fixed = NaN] = amounts(q);
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const read = (r: number, c: number) => Number((rows[r]?.[c] ?? '').replace(/[₹,\s]/g, ''));
    const rate = variable / (read(0, 1) + read(0, 2));
    const [a, b] = [read(0, 1) * (read(1, 1) - rate), read(0, 2) * (read(1, 2) - rate)];
    return rate * read(0, 1) + (fixed * a) / (a + b);
  },
});

// ---------------------------------------------------------------- c3: sales value at split-off

/** Two products whose joint cost is an exact percentage of their sales value at split-off. */
function twoSales(rng: Rng) {
  const q = [10 * rng.int(200, 1000), 10 * rng.int(200, 1000)] as const;
  const price = [2 * rng.int(15, 60), 2 * rng.int(8, 40)] as const;
  const value = [q[0] * price[0], q[1] * price[1]] as const;
  const pct = rng.pick([50, 60, 65, 70, 75, 80, 85]);
  const joint = ((value[0] + value[1]) * pct) / 100;
  if (q[0] === q[1] || price[0] === price[1]) return null;
  return { q, price, value, pct, joint };
}

const bySales = figureTemplate({
  id: 'C20.joint-cost-by-sales-value', version: 2,
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p, c] = [pickPlant(rng), pickProcess(rng), twoSales(rng)];
    if (c === null) return null;
    const answer = (c.value[0] * c.pct) / 100;
    const total = c.value[0] + c.value[1];
    if (!whole(answer)) return null;
    return {
      text: `${f} gets two joint products from ${p.work}, at a joint cost of ${rupees(c.joint)}: ${count(c.q[0])} ${units(p.unit, 2)} of ${p.joint[0]}, which sell for ${rupees(c.price[0])} a ${p.unit}, and ${count(c.q[1])} ${units(p.unit, 2)} of ${p.joint[1]}, which sell for ${rupees(c.price[1])} a ${p.unit}. Both are sold at split-off. How much joint cost does ${p.joint[0]} bear if it is shared on sales value?`,
      hints: ['Turn quantities into sales value first.'],
      working: [
        { title: 'Sales value', text: `${p.joint[0]} ${rupees(c.value[0])}; ${p.joint[1]} ${rupees(c.value[1])}; together ${rupees(total)}` },
        { title: 'Share', text: `${rupees(c.joint)} × ${rupees(c.value[0])} ÷ ${rupees(total)} = ${rupees(answer)}` },
      ],
      explanation: `${p.joint[0]} brings in ${rupees(c.value[0])} of the ${rupees(total)}, so it bears ${rupees(answer)}.`,
      answer,
      errors: [
        err((c.joint * c.q[0]) / (c.q[0] + c.q[1]), 'Shared the cost on quantity.', 'The method asked for uses sales value, which is quantity × price.', true),
        err((c.joint * c.price[0]) / (c.price[0] + c.price[1]), 'Shared the cost on selling prices alone.', 'The quantities differ, so price alone is not sales value.'),
        err(c.joint - answer, `Gave the share of ${p.joint[1]}.`, `The question asks about ${p.joint[0]}.`),
        err(c.joint / 2, 'Shared the cost equally.', 'The products do not bring in equal sales.'),
        err(c.value[0] - answer, `Gave the profit on ${p.joint[0]}.`, 'The question asks for the joint cost it bears.'),
      ],
    };
  },
  check: (q) => {
    const [joint = NaN, p1 = NaN, p2 = NaN] = amounts(q);
    const [q1 = NaN, q2 = NaN] = [...q.prompt.text.matchAll(/([\d,]+) (?:kg|litres) of/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    return (joint * q1 * p1) / (q1 * p1 + q2 * p2);
  },
});

const closingStock = figureTemplate({
  id: 'C20.closing-stock-of-a-joint-product', version: 2,
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p, c] = [pickPlant(rng), pickProcess(rng), twoSales(rng)];
    if (c === null) return null;
    const left = 50 * rng.int(4, 20);
    const each = (c.price[1] * c.pct) / 100;
    const answer = left * each;
    if (left >= c.q[1] / 2 || !whole(answer)) return null;
    return {
      text: `${f} had no opening stock. In the year it made two joint products by ${p.work}, at a joint cost of ${rupees(c.joint)}. The joint cost is shared on the sales value of output at split-off, and there is no later cost. At what value does the closing stock of ${p.joint[1]} stand in the cost books?`,
      tables: [table(['Particulars', p.joint[0], p.joint[1]], [
        [`Output, ${units(p.unit, 2)}`, count(c.q[0]), count(c.q[1])],
        [`Closing stock, ${units(p.unit, 2)}`, count(50 * Math.round(left / 100)), count(left)],
        [`Selling price a ${p.unit}`, rupees(c.price[0]), rupees(c.price[1])],
      ])],
      conventions: ['Stock is valued at cost.'],
      hints: ['Share the joint cost on the whole output, not on what was sold.', `Then find the cost of one ${p.unit}.`],
      working: [
        { title: 'Sales value of output', text: `${rupees(c.value[0])} + ${rupees(c.value[1])} = ${rupees(c.value[0] + c.value[1])}` },
        { title: `Joint cost of ${p.joint[1]}`, text: `${rupees(c.joint)} × ${rupees(c.value[1])} ÷ ${rupees(c.value[0] + c.value[1])} = ${rupees(each * c.q[1])}` },
        { title: 'Closing stock', text: `${rupees(each * c.q[1])} × ${count(left)} ÷ ${count(c.q[1])} = ${rupees(answer)}` },
      ],
      explanation: `${p.joint[1]} bears ${rupees(each * c.q[1])} for ${count(c.q[1])} ${units(p.unit, 2)}, and the ${count(left)} left carry ${rupees(answer)} of it.`,
      answer,
      errors: [
        err(left * c.price[1], 'Valued the stock at selling price.', 'Stock is carried at cost, which leaves out the profit.', true),
        err((c.joint / (c.q[0] + c.q[1])) * left, 'Used the average cost of all output.', 'That is the physical quantity method; here the cost is shared on sales value.'),
        err(((c.price[0] * c.pct) / 100) * left, `Used the cost of ${p.joint[0]}.`, 'Each product has its own cost for a unit under this method.'),
        err((c.joint / 2 / c.q[1]) * left, 'Shared the joint cost equally between the products.', 'It is shared on sales value.'),
        err((each * c.q[1] * left) / (c.q[1] - left), 'Divided by the units sold.', 'The cost was spent on the whole output.'),
        err(left * (c.price[1] - each), 'Gave the profit that the stock will bring.', 'Stock is carried at its cost.'),
      ],
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((x) => Number(x.replace(/[₹ ,]/g, ''))));
    const [out, stock, price] = rows as [number[], number[], number[]];
    const v = out.map((x, i) => x * (price[i] as number));
    return ((amounts(q)[0] ?? NaN) * (v[1] as number) * (stock[1] as number)) / (sum(v) * (out[1] as number));
  },
});

// ---------------------------------------------------------------- c4: net realisable value

const nrvOne = figureTemplate({
  id: 'C20.net-realisable-value', version: 2,
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickPlant(rng), pickProcess(rng)];
    const q = 100 * rng.int(10, 60);
    const price = rng.int(40, 180);
    const sales = q * price;
    const process = 500 * rng.int(6, 60);
    const pct = rng.pick([5, 10]);
    const selling = (sales * pct) / 100;
    const answer = sales - process - selling;
    if (!whole(selling) || answer < sales * 0.3) return null;
    return {
      text: `At split-off, ${f} gets ${count(q)} ${units(p.unit, 2)} of ${p.joint[0]} from ${p.work}. It is purified at a cost of ${rupees(process)} and then sold for ${rupees(price)} a ${p.unit}. Selling costs are ${pct}% of sales. What is its net realisable value at split-off?`,
      hints: ['Start from what the finished product brings in.', 'Take off everything spent after split-off.'],
      working: [
        { title: 'Final sales value', text: `${count(q)} × ${rupees(price)} = ${rupees(sales)}` },
        { title: 'After split-off', text: `Purifying ${rupees(process)} + selling ${rupees(selling)} = ${rupees(process + selling)}` },
        { title: 'Net realisable value', text: `${rupees(sales)} − ${rupees(process + selling)} = ${rupees(answer)}` },
      ],
      explanation: `Sales of ${rupees(sales)} less all costs after split-off leave ${rupees(answer)}, the value that the product had at split-off.`,
      answer,
      errors: [
        err(sales - process, 'Left out the selling costs.', 'They too arise after split-off and only for this product.', true),
        err(sales - selling, 'Left out the cost of purifying.', 'It is spent after split-off, so it comes off.'),
        err(sales - process + selling, 'Added the selling costs.', 'Costs lower the value that can be realised.'),
        err(sales - selling - 2 * process, 'Took the cost of purifying off twice.', 'It is spent once.'),
        err(sales - 2 * selling - process, 'Took the selling costs off twice.', 'They are spent once.'),
      ],
    };
  },
  check: (q) => {
    const sales = grab(q, /gets ([\d,]+)/) * (amounts(q)[1] ?? NaN);
    return sales * (1 - (percents(q)[0] ?? NaN) / 100) - (amounts(q)[0] ?? NaN);
  },
});

/** Three products with final sales and later cost; joint cost is an exact percentage of net realisable value. */
function threeNrv(rng: Rng, to = 100) {
  const products = [0, 1, 2].map(() => {
    const sales = to * rng.int(60_000 / to, 300_000 / to);
    return { sales, after: to * Math.round((sales * (0.1 + 0.4 * rng.next())) / to) };
  });
  if (rng.next() < 0.4) (products[2] as { after: number }).after = 0;
  const nrv = products.map(netRealisable);
  const pct = rng.pick([50, 60, 70, 75, 80, 90]);
  return { products, nrv, pct, joint: (sum(nrv) * pct) / 100 };
}

const nrvTable = (names: readonly string[], c: ReturnType<typeof threeNrv>) =>
  table(['Particulars', ...names], [
    ['Final sales value', ...c.products.map((x) => rupees(x.sales))],
    ['Cost after split-off', ...c.products.map((x) => (x.after === 0 ? 'Nil' : rupees(x.after)))],
  ]);
const readProducts = (q: Parameters<typeof val>[0]) => [1, 2, 3].map((c) => {
  const later = q.prompt.tables?.[0]?.rows[1]?.[c];
  return { sales: val(q, 'Final sales value', c), after: later === 'Nil' ? 0 : val(q, 'Cost after split-off', c) };
});

const nrvShare = figureTemplate({
  id: 'C20.joint-cost-by-net-realisable-value', version: 2,
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p, c] = [pickPlant(rng), pickProcess(rng), threeNrv(rng)];
    const answer = ((c.nrv[0] as number) * c.pct) / 100;
    const [a, sales] = [c.products[0] as { sales: number; after: number }, sum(c.products.map((x) => x.sales))];
    if (!whole(answer, c.joint) || a.after === 0) return null;
    return {
      text: `Three joint products of ${f} come out of ${p.work} at a joint cost of ${rupees(c.joint)}. Each may need more work before it is sold. The joint cost is shared on net realisable value. How much of it does ${p.joint[0]} bear?`,
      tables: [nrvTable(p.joint, c)],
      conventions: [NRV_IS],
      hints: ['Find the net realisable value of all three products.'],
      working: [
        { title: 'Net realisable values', text: `${c.nrv.map((x) => rupees(x)).join(' + ')} = ${rupees(sum(c.nrv))}` },
        { title: 'Share', text: `${rupees(c.joint)} × ${rupees(c.nrv[0] as number)} ÷ ${rupees(sum(c.nrv))} = ${rupees(answer)}` },
      ],
      explanation: `${p.joint[0]} has ${rupees(c.nrv[0] as number)} of the total net realisable value of ${rupees(sum(c.nrv))}, so it bears ${rupees(answer)}.`,
      answer,
      errors: [
        err((c.joint * a.sales) / sales, 'Shared the cost on final sales value.', 'The later costs must come off first; they did not arise in the joint process.', true),
        err(answer + a.after, 'Added its later cost to the joint cost.', 'That gives the total cost of the product, not its share of the joint cost.'),
        err(((c.nrv[1] as number) * c.pct) / 100, `Gave the share of ${p.joint[1]}.`, `The question asks about ${p.joint[0]}.`),
        err((c.nrv[0] as number) - answer, `Gave the profit on ${p.joint[0]}.`, 'The question asks for its share of the joint cost.'),
        err(c.joint / 3, 'Shared the cost equally.', 'The products do not have equal net realisable values.'),
      ],
    };
  },
  check: (q) => apportion(amounts(q)[0] ?? NaN, readProducts(q).map(netRealisable))[0] ?? NaN,
});

const unitCost = figureTemplate({
  id: 'C20.unit-cost-with-later-processing', version: 2,
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p, c] = [pickPlant(rng), pickProcess(rng), threeNrv(rng, 1000)];
    const b = c.products[1] as { sales: number; after: number };
    const share = ((c.nrv[1] as number) * c.pct) / 100;
    // An output that makes the cost of a unit a whole number of rupees.
    const outputs = Array.from({ length: 111 }, (_, i) => 50 * (i + 10)).filter((x) => (share + b.after) % x === 0 && (share + b.after) / x >= 20);
    if (!whole(share, c.joint) || b.after === 0 || outputs.length === 0) return null;
    const q = rng.pick(outputs);
    const answer = (share + b.after) / q;
    return {
      text: `${f} makes three joint products by ${p.work}. The joint cost of ${rupees(c.joint)} is shared on net realisable value. The output of ${p.joint[1]} was ${count(q)} ${units(p.unit, 2)}. What is the total cost of one ${p.unit} of finished ${p.joint[1]}?`,
      tables: [nrvTable(p.joint, c)],
      conventions: [NRV_IS],
      hints: ['Find its share of the joint cost first.', 'What else was spent on it?'],
      working: [
        { title: 'Net realisable values', text: `${c.nrv.map((x) => rupees(x)).join(' + ')} = ${rupees(sum(c.nrv))}` },
        { title: `Joint cost of ${p.joint[1]}`, text: `${rupees(c.joint)} × ${rupees(c.nrv[1] as number)} ÷ ${rupees(sum(c.nrv))} = ${rupees(share)}` },
        { title: 'Total cost', text: `${rupees(share)} + ${rupees(b.after)} = ${rupees(share + b.after)}` },
        { title: `For one ${p.unit}`, text: `${rupees(share + b.after)} ÷ ${count(q)} = ${rupees(answer)}` },
      ],
      explanation: `${p.joint[1]} bears ${rupees(share)} of joint cost and its own ${rupees(b.after)}, which makes ${rupees(answer)} a ${p.unit}.`,
      answer,
      errors: [
        err(share / q, 'Left out the cost after split-off.', 'The finished product bears its own later cost as well.', true),
        err(b.sales / q, 'Gave the selling price.', 'Sales value includes profit.'),
        err(((c.joint * b.sales) / sum(c.products.map((x) => x.sales)) + b.after) / q, 'Shared the joint cost on final sales value.', 'The method asked for uses net realisable value.'),
        err((share + 2 * b.after) / q, 'Added the later cost twice.', 'It is spent once.'),
        err((c.joint / 3 + b.after) / q, 'Shared the joint cost equally.', 'It is shared on net realisable value.'),
        err((share - b.after) / q, 'Took the later cost off its share of the joint cost.', 'The later cost is added; it is one more cost of the product.'),
        err(b.after / q, 'Gave only the later cost.', 'The product bears a share of the joint cost too.'),
      ],
    };
  },
  check: (q) => {
    const products = readProducts(q);
    const share = apportion(amounts(q)[0] ?? NaN, products.map(netRealisable))[1] ?? NaN;
    return (share + (products[1]?.after ?? NaN)) / grab(q, /was ([\d,]+) (?:kg|litres)/);
  },
});

// ---------------------------------------------------------------- c5: constant gross margin

/** Two products whose combined margin is a whole percentage. */
function evenMargin(rng: Rng) {
  const products = [0, 1].map(() => {
    const sales = 500 * rng.int(120, 600);
    return { sales, after: 100 * Math.round((sales * (0.08 + 0.3 * rng.next())) / 100) };
  }) as [{ sales: number; after: number }, { sales: number; after: number }];
  const rate = rng.int(50, 150) / 5;
  const total = products[0].sales + products[1].sales;
  const joint = (total * (100 - rate)) / 100 - products[0].after - products[1].after;
  return { products, rate, total, joint };
}

const marginRate = figureTemplate({
  id: 'C20.constant-gross-margin-rate', version: 2,
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [f, p, c] = [pickPlant(rng), pickProcess(rng), evenMargin(rng)];
    const [a, b] = c.products;
    const later = a.after + b.after;
    if (!whole(c.joint)) return null;
    const pct = (x: number) => (100 * x) / c.total;
    return {
      text: `${f} makes ${p.joint[0]} and ${p.joint[1]} by ${p.work}, at a joint cost of ${rupees(c.joint)}. It shares the joint cost so that both products show the same gross margin on sales. What is that margin?`,
      tables: [table(['Particulars', p.joint[0], p.joint[1]], [['Final sales value', rupees(a.sales), rupees(b.sales)], ['Cost after split-off', rupees(a.after), rupees(b.after)]])],
      hints: ['If both margins are equal, they equal the margin of the two products together.'],
      working: [
        { title: 'Total sales', text: `${rupees(a.sales)} + ${rupees(b.sales)} = ${rupees(c.total)}` },
        { title: 'Total cost', text: `${rupees(c.joint)} + ${rupees(a.after)} + ${rupees(b.after)} = ${rupees(c.joint + later)}` },
        { title: 'Margin', text: `(${rupees(c.total)} − ${rupees(c.joint + later)}) ÷ ${rupees(c.total)} = ${c.rate}%` },
      ],
      explanation: `Together the products earn ${rupees(c.total - c.joint - later)} on sales of ${rupees(c.total)}, or ${c.rate}%, and each is made to show that rate.`,
      answer: c.rate,
      errors: [
        err(pct(c.total - c.joint), 'Left out the costs after split-off.', 'Gross margin here is after joint cost and later cost.', true),
        err((100 * (c.total - c.joint - later)) / (c.joint + later), 'Took the margin on cost.', 'The margin is measured on sales.'),
        err(pct(c.total - c.joint - a.after), `Left out the later cost of ${p.joint[1]}.`, 'The later cost of both products comes off.'),
        err(pct(c.total - c.joint - b.after), `Left out the later cost of ${p.joint[0]}.`, 'The later cost of both products comes off.'),
        err(pct(c.total - c.joint - 2 * later), 'Took the later costs off twice.', 'They are spent once.'),
        err(pct(c.total - c.joint - later - a.after), `Took the later cost of ${p.joint[0]} off twice.`, 'It is spent once.'),
        err(pct(c.total - c.joint - later - b.after), `Took the later cost of ${p.joint[1]} off twice.`, 'It is spent once.'),
      ],
    };
  },
  check: (q) => {
    const both = (label: string) => val(q, label, 1) + val(q, label, 2);
    return 100 * (1 - ((amounts(q)[0] ?? NaN) + both('Cost after split-off')) / both('Final sales value'));
  },
});

const marginShare = figureTemplate({
  id: 'C20.joint-cost-by-constant-margin', version: 2,
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p, c] = [pickPlant(rng), pickProcess(rng), evenMargin(rng)];
    const [a, b] = c.products;
    const share = constantMargin(c.joint, c.products).shares.map((x) => Math.round(x * 100) / 100) as [number, number];
    if (!whole(c.joint, ...share)) return null;
    const nrv = c.products.map(netRealisable) as [number, number];
    return {
      text: `${f} makes ${p.joint[0]} and ${p.joint[1]} by ${p.work}, at a joint cost of ${rupees(c.joint)}. The joint cost is shared so that both products show the same gross margin on sales. How much joint cost does ${p.joint[0]} bear?`,
      tables: [table(['Particulars', p.joint[0], p.joint[1]], [['Final sales value', rupees(a.sales), rupees(b.sales)], ['Cost after split-off', rupees(a.after), rupees(b.after)]])],
      conventions: ['Gross margin is sales less joint cost and cost after split-off.'],
      hints: ['Find the margin of the two products together.', 'Work back from sales: take off the margin, and then the later cost.'],
      working: [
        { title: 'Margin of the two together', text: `(${rupees(c.total)} − ${rupees(c.joint + a.after + b.after)}) ÷ ${rupees(c.total)} = ${c.rate}%` },
        { title: `Total cost of ${p.joint[0]}`, text: `${rupees(a.sales)} less ${c.rate}% = ${rupees((a.sales * (100 - c.rate)) / 100)}` },
        { title: 'Joint cost', text: `${rupees((a.sales * (100 - c.rate)) / 100)} − ${rupees(a.after)} = ${rupees(share[0])}` },
      ],
      explanation: `To show a margin of ${c.rate}%, ${p.joint[0]} must cost ${rupees((a.sales * (100 - c.rate)) / 100)} in all, of which ${rupees(a.after)} is its own later cost.`,
      answer: share[0],
      errors: [
        err((c.joint * nrv[0]) / (nrv[0] + nrv[1]), 'Shared the cost on net realisable value.', 'That method does not give equal margins on sales.', true),
        err((a.sales * (100 - c.rate)) / 100, 'Did not take off the later cost.', 'The total cost of the product holds its later cost as well as its joint cost.'),
        err((c.joint * a.sales) / c.total, 'Shared the cost on final sales value.', 'The later costs of the products differ, so this does not give equal margins.'),
        err(share[1], `Gave the share of ${p.joint[1]}.`, `The question asks about ${p.joint[0]}.`),
        err(c.joint / 2, 'Shared the cost equally.', 'Equal margins on sales are not equal amounts of cost.'),
      ],
    };
  },
  check: (q) => constantMargin(amounts(q)[0] ?? NaN, [1, 2].map((c) => ({ sales: val(q, 'Final sales value', c), after: val(q, 'Cost after split-off', c) }))).shares[0] ?? NaN,
});

// ---------------------------------------------------------------- c6: by-products

const netJoint = figureTemplate({
  id: 'C20.joint-cost-after-by-product', version: 2,
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickPlant(rng), pickProcess(rng)];
    const joint = 1000 * rng.int(80, 400);
    const q = 100 * rng.int(6, 30);
    const [price, pack] = [rng.int(8, 25), rng.int(1, 4)];
    const net = q * (price - pack);
    if (net > joint * 0.2 || net < joint * 0.03) return null;
    return {
      text: `${f} spends ${rupees(joint)} on ${p.work}, mainly to get ${p.joint[0]}. The process also leaves ${count(q)} ${units(p.unit, 2)} of ${p.by}, a by-product, which is sold for ${rupees(price)} a ${p.unit} after packing at ${rupees(pack)} a ${p.unit}. The net realisable value of the by-product is taken off the joint cost. What does ${p.joint[0]} have to bear?`,
      hints: ['What does the firm keep from the by-product after packing?'],
      working: [
        { title: 'By-product', text: `${count(q)} × (${rupees(price)} − ${rupees(pack)}) = ${rupees(net)}` },
        { title: 'Main product', text: `${rupees(joint)} − ${rupees(net)} = ${rupees(joint - net)}` },
      ],
      explanation: `The by-product brings in ${rupees(net)} after packing, and that lowers the cost of ${p.joint[0]} to ${rupees(joint - net)}.`,
      answer: joint - net,
      errors: [
        err(joint - q * price, 'Took off the sales value before packing.', 'Only what is left after the later cost is a gain.', true),
        err(joint, 'Left the by-product out.', 'Its net realisable value is to be taken off the joint cost.'),
        err(joint + net, 'Added the value of the by-product.', 'Money from the by-product lowers the cost of the main product.'),
        err(joint - q * (price + pack), 'Added the packing cost to the price.', 'Packing lowers what the by-product brings in.'),
        err(joint - net + 2 * q * pack, 'Turned the packing cost round.', 'The by-product brings in its price less its packing.'),
      ],
    };
  },
  check: (q) => {
    const [joint = NaN, price = NaN, pack = NaN] = amounts(q);
    return joint - grab(q, /leaves ([\d,]+)/) * (price - pack);
  },
});

const afterByProduct = figureTemplate({
  id: 'C20.joint-cost-share-after-by-product', version: 2,
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p, c] = [pickPlant(rng), pickProcess(rng), twoSales(rng)];
    if (c === null) return null;
    const by = 50 * rng.int(60, 400);
    const spent = c.joint + by;
    const total = c.value[0] + c.value[1];
    const answer = (c.joint * c.value[1]) / total;
    if (!whole(answer) || by > c.joint * 0.15 || by < c.joint * 0.03) return null;
    return {
      text: `The process of ${p.work} cost ${f} ${rupees(spent)}. It gave two joint products and a by-product, ${p.by}, with a net realisable value of ${rupees(by)}. That value is taken off the joint cost, and the rest is shared on sales value at split-off: ${rupees(c.value[0])} for ${p.joint[0]} and ${rupees(c.value[1])} for ${p.joint[1]}. How much does ${p.joint[1]} bear?`,
      hints: ['Settle the by-product first. Who shares what is left?'],
      working: [
        { title: 'Cost to be shared', text: `${rupees(spent)} − ${rupees(by)} = ${rupees(c.joint)}` },
        { title: 'Share', text: `${rupees(c.joint)} × ${rupees(c.value[1])} ÷ ${rupees(total)} = ${rupees(answer)}` },
      ],
      explanation: `The by-product takes ${rupees(by)} of the cost with it. ${p.joint[1]} bears its part of the other ${rupees(c.joint)}.`,
      answer,
      errors: [
        err((spent * c.value[1]) / total, 'Did not take off the by-product.', 'Its net realisable value lowers the cost to be shared.', true),
        err((spent * c.value[1]) / (total + by), 'Shared the cost with the by-product as if it were a joint product.', 'A by-product gets no share; its value is taken off first.'),
        err((c.joint * c.value[0]) / total, `Gave the share of ${p.joint[0]}.`, `The question asks about ${p.joint[1]}.`),
        err(((spent + by) * c.value[1]) / total, 'Added the by-product to the cost.', 'It lowers the cost.'),
        err((spent * c.value[1]) / total - by, `Took the whole by-product off the share of ${p.joint[1]}.`, 'It comes off the joint cost, so both products gain by it.'),
      ],
    };
  },
  check: (q) => {
    const [spent = NaN, by = NaN, a = NaN, b = NaN] = amounts(q);
    return ((spent - by) * b) / (a + b);
  },
});

// ---------------------------------------------------------------- c7: reverse cost

const reverse = figureTemplate({
  id: 'C20.by-product-by-reverse-cost', version: 2,
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickPlant(rng), pickProcess(rng)];
    const sales = 1000 * rng.int(20, 90);
    const [profit, selling] = [rng.pick([10, 15, 20, 25]), rng.pick([5, 8, 10])];
    if (profit === selling) return null;
    const after = 500 * Math.round((sales * (0.2 + 0.25 * rng.next())) / 500);
    const [pa, sa] = [(sales * profit) / 100, (sales * selling) / 100];
    const answer = reverseCost(sales, pa, sa, after);
    return {
      text: `${p.by}, a by-product of ${f}, is sold for ${rupees(sales)} after further work that costs ${rupees(after)}. Selling expenses are ${selling}% of its sales, and it is expected to earn a net profit of ${profit}% of its sales. By the reverse cost method, how much joint cost does it bear?`,
      hints: ['Start from sales and work back to split-off.'],
      working: [
        { title: 'Profit and selling', text: `${profit}% and ${selling}% of ${rupees(sales)}: ${rupees(pa)} and ${rupees(sa)}` },
        { title: 'Joint cost', text: `${rupees(sales)} − ${rupees(pa)} − ${rupees(sa)} − ${rupees(after)} = ${rupees(answer)}` },
      ],
      explanation: `After its usual profit, selling expenses and further cost, ${rupees(answer)} of the sales is left to bear joint cost.`,
      answer,
      errors: [
        err(sales - sa - after, 'Did not take off the profit.', 'The reverse cost method leaves the by-product its usual profit.', true),
        err(sales - pa - after, 'Left out the selling expenses.', 'They are a cost of the by-product after split-off.'),
        err(sales - pa - sa, 'Left out the cost of further work.', 'It arises after split-off, so it is no part of the joint cost.'),
        err(answer - sa, 'Took the selling expenses off twice.', 'They are taken off once.'),
        err(answer - pa, 'Took the profit off twice.', 'It is taken off once.'),
      ],
    };
  },
  check: (q) => {
    const [sales = NaN, after = NaN] = amounts(q);
    return sales * (1 - sum(percents(q)) / 100) - after;
  },
});

const reverseMain = figureTemplate({
  id: 'C20.main-product-after-reverse-cost', version: 2,
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickPlant(rng), pickProcess(rng)];
    const joint = 1000 * rng.int(120, 400);
    const by = [0, 1].map(() => {
      const sales = 1000 * rng.int(15, 60);
      const profit = rng.pick([10, 15, 20, 25]);
      return { sales, profit, after: 500 * Math.round((sales * (0.2 + 0.25 * rng.next())) / 500) };
    }) as [{ sales: number; profit: number; after: number }, { sales: number; profit: number; after: number }];
    const [x, y] = by;
    if (x.profit === y.profit) return null;
    const share = by.map((b) => b.sales * (1 - b.profit / 100) - b.after).map((v) => Math.round(v * 100) / 100) as [number, number];
    const answer = joint - share[0] - share[1];
    if (!whole(...share, answer)) return null;
    return {
      text: `${f} makes ${p.joint[0]} by ${p.work}, at a joint cost of ${rupees(joint)}. Two by-products come out of the same process. Their share of the joint cost is found by the reverse cost method. How much of the joint cost is left for ${p.joint[0]}?`,
      tables: [table(['Particulars', p.by, p.joint[2]], [
        ['Final sales value', rupees(x.sales), rupees(y.sales)],
        ['Cost after split-off', rupees(x.after), rupees(y.after)],
        ['Usual net profit, on sales', `${x.profit}%`, `${y.profit}%`],
      ])],
      conventions: ['The by-products have no selling expenses.'],
      hints: ['Work back from the sales of each by-product to split-off.', 'What they do not bear falls on the main product.'],
      working: [
        { title: p.by, text: `${rupees(x.sales)} − ${rupees((x.sales * x.profit) / 100)} − ${rupees(x.after)} = ${rupees(share[0])}` },
        { title: p.joint[2], text: `${rupees(y.sales)} − ${rupees((y.sales * y.profit) / 100)} − ${rupees(y.after)} = ${rupees(share[1])}` },
        { title: p.joint[0], text: `${rupees(joint)} − ${rupees(share[0])} − ${rupees(share[1])} = ${rupees(answer)}` },
      ],
      explanation: `The by-products bear ${rupees(share[0])} and ${rupees(share[1])}, so ${rupees(answer)} is left for ${p.joint[0]}.`,
      answer,
      errors: [
        err(joint - (x.sales - x.after) - (y.sales - y.after), 'Did not leave the by-products their usual profit.', 'That is the net realisable value; the reverse cost method takes the profit off as well.', true),
        err(joint - x.sales * (1 - x.profit / 100) - y.sales * (1 - y.profit / 100), 'Left out the cost after split-off.', 'It is spent on the by-products alone and is no part of the joint cost.'),
        err(joint - share[0], `Left ${p.joint[2]} out.`, 'Both by-products bear a share.'),
        err(share[0] + share[1], 'Gave what the by-products bear.', 'The question asks what is left for the main product.'),
        err(joint - share[1], `Left ${p.by} out.`, 'Both by-products bear a share.'),
      ],
    };
  },
  check: (q) => {
    const one = (c: number) => {
      const s = val(q, 'Final sales value', c);
      return s - (s * Number((q.prompt.tables?.[0]?.rows[2]?.[c] ?? '').replace('%', ''))) / 100 - val(q, 'Cost after split-off', c);
    };
    return (amounts(q)[0] ?? NaN) - one(1) - one(2);
  },
});

// ---------------------------------------------------------------- c8: sell now or process further

const furtherOne = figureTemplate({
  id: 'C20.gain-from-further-processing', version: 2,
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickPlant(rng), pickProcess(rng)];
    const q = 100 * rng.int(10, 60);
    const low = rng.int(20, 80);
    const high = low + rng.int(8, 40);
    const extra = rng.int(3, high - low - 2);
    const share = q * rng.int(Math.floor(low / 3), Math.floor((low * 3) / 4));
    const answer = furtherGain(q * low, { sales: q * high, after: q * extra });
    return {
      text: `${f} can sell its ${count(q)} ${units(p.unit, 2)} of ${p.joint[0]} at split-off for ${rupees(low)} a ${p.unit}. Or it can refine the lot at an extra cost of ${rupees(extra)} a ${p.unit} and sell it for ${rupees(high)} a ${p.unit}. The product bears ${rupees(share)} of the joint cost. By how much does refining raise the profit of the firm?`,
      hints: ['Does the joint cost change if the product is refined?'],
      working: [
        { title: 'Extra sales', text: `${count(q)} × (${rupees(high)} − ${rupees(low)}) = ${rupees(q * (high - low))}` },
        { title: 'Extra cost', text: `${count(q)} × ${rupees(extra)} = ${rupees(q * extra)}` },
        { title: 'Gain', text: `${rupees(q * (high - low))} − ${rupees(q * extra)} = ${rupees(answer)}` },
      ],
      explanation: `The joint cost has been spent either way. Refining adds ${rupees(q * (high - low))} of sales for ${rupees(q * extra)} of cost, a gain of ${rupees(answer)}.`,
      answer,
      errors: [
        err(q * (high - extra) - share, 'Gave the whole profit on the refined product.', 'The question asks what refining adds, and part of the profit would be earned anyway.', true),
        err(q * (high - low), 'Left out the cost of refining.', 'The extra sales come at an extra cost.'),
        err(Math.abs(answer - share), 'Took the joint cost off the gain.', 'Joint cost is the same whether the product is refined or not.'),
        err(q * (high - extra), 'Did not take off what the product earns at split-off.', 'Those sales are given up if it is refined.'),
        err(q * extra, 'Gave the cost of refining.', 'The gain is the extra sales less this cost.'),
        err(q * (high - low - 2 * extra), 'Took the cost of refining off twice.', 'It is spent once.'),
      ],
    };
  },
  check: (q) => {
    const [low = NaN, extra = NaN, high = NaN] = amounts(q);
    return grab(q, /its ([\d,]+)/) * (high - low - extra);
  },
});

const leastPrice = figureTemplate({
  id: 'C20.least-price-after-processing', version: 2,
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickPlant(rng), pickProcess(rng)];
    const q = 100 * rng.int(8, 40);
    const [low, var_, share] = [rng.int(25, 90), rng.int(6, 30), rng.int(10, 40)];
    const more = rng.int(3, 15);
    if (share >= low || share === var_ || share === more) return null;
    const fixed = q * more;
    const answer = low + var_ + more;
    return {
      text: `${f} sells ${p.joint[1]} at split-off for ${rupees(low)} a ${p.unit}, where it bears joint cost of ${rupees(share)} a ${p.unit}. It could turn a lot of ${count(q)} ${units(p.unit, 2)} into a finer grade at ${rupees(var_)} a ${p.unit} and ${rupees(fixed)} for hiring a machine. What is the least price a ${p.unit} at which the firm would lose nothing by doing so?`,
      conventions: ['No quantity is lost in the further processing.'],
      hints: ['What does the firm give up by not selling at split-off?', 'Spread the hire over the lot.'],
      working: [
        { title: 'Extra cost', text: `${rupees(var_)} + ${rupees(fixed)} ÷ ${count(q)} = ${rupees(var_ + more)} a ${p.unit}` },
        { title: 'Least price', text: `Price given up ${rupees(low)} + extra cost ${rupees(var_ + more)} = ${rupees(answer)}` },
      ],
      explanation: `The finer grade must bring back the ${rupees(low)} given up at split-off and the extra cost of ${rupees(var_ + more)}: ${rupees(answer)} a ${p.unit}.`,
      answer,
      errors: [
        err(share + var_ + more, 'Added the extra cost to the joint cost.', 'The firm gives up the split-off price, not the joint cost.', true),
        err(low + var_, 'Left out the hire of the machine.', 'It is paid only if the product is processed further.'),
        err(low + share + var_ + more, 'Added the joint cost as well.', 'Joint cost is spent in both cases.'),
        err(low + more, 'Left out the processing cost of each unit.', 'It is an extra cost of the finer grade.'),
        err(var_ + more, 'Gave only the extra cost.', 'The split-off price that is given up must be won back too.'),
        err(low + var_ + 2 * more, 'Counted the hire twice.', 'The machine is hired once for the lot.'),
      ],
    };
  },
  check: (q) => {
    const [low = NaN, , each = NaN, hire = NaN] = amounts(q);
    return low + each + hire / grab(q, /lot of ([\d,]+)/);
  },
});

const bestPlan = figureTemplate({
  id: 'C20.profit-from-the-best-plan', version: 2,
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickPlant(rng), pickProcess(rng)];
    const signs = rng.shuffle([1, 1, -1]);
    const rows = signs.map((s) => {
      const now = 1000 * rng.int(50, 200);
      const cost = 1000 * rng.int(10, 40);
      const gain = 1000 * rng.int(3, 15) * s;
      return { now, cost, gain, later: now + cost + gain };
    });
    if (rows.some((x) => x.later <= x.now) || new Set(rows.map((x) => Math.abs(x.gain))).size < 3) return null;
    const joint = 1000 * Math.round((sum(rows.map((x) => x.now)) * (0.55 + 0.3 * rng.next())) / 1000);
    const nowAll = sum(rows.map((x) => x.now)) - joint;
    const answer = nowAll + sum(rows.filter((x) => x.gain > 0).map((x) => x.gain));
    const good = p.joint.filter((_, i) => (rows[i] as { gain: number }).gain > 0);
    const bad = p.joint[rows.findIndex((x) => x.gain < 0)] as string;
    return {
      text: `${f} gets three joint products from ${p.work}, at a joint cost of ${rupees(joint)}. Each can be sold at split-off or after further processing. What is the highest profit the firm can earn from the three together?`,
      tables: [table(['Particulars', ...p.joint], [
        ['Sales value at split-off', ...rows.map((x) => rupees(x.now))],
        ['Sales value after processing', ...rows.map((x) => rupees(x.later))],
        ['Cost of further processing', ...rows.map((x) => rupees(x.cost))],
      ])],
      conventions: ['Each product can be decided on by itself, and its processing cost arises only if it is processed.'],
      hints: ['Compare extra sales with extra cost, product by product.', 'Take off the joint cost once, at the end.'],
      working: [
        { title: 'Gain from processing', text: rows.map((x, i) => `${p.joint[i]}: ${rupees(x.later - x.now)} − ${rupees(x.cost)} = ${x.gain > 0 ? rupees(x.gain) : `a loss of ${rupees(-x.gain)}`}`).join('; ') },
        { title: 'Plan', text: `Process ${good.join(' and ')}; sell ${bad} at split-off` },
        { title: 'Profit', text: `Sales at split-off ${rupees(sum(rows.map((x) => x.now)))} − joint cost ${rupees(joint)} + gains ${rupees(answer - nowAll)} = ${rupees(answer)}` },
      ],
      explanation: `Processing pays for ${good.join(' and ')} but not for ${bad}. The best plan earns ${rupees(answer)}.`,
      answer,
      errors: [
        err(nowAll + sum(rows.map((x) => x.gain)), 'Processed all three products.', `${bad} costs more to process than it adds in sales.`, true),
        err(nowAll, 'Sold all three at split-off.', `Processing ${good.join(' and ')} adds more in sales than it costs.`),
        err(answer - nowAll, 'Gave only the gain from processing.', 'The question asks for the whole profit of the three products.'),
        err(answer + joint, 'Left out the joint cost.', 'It does not affect the choice, but it does lower the profit.'),
        err(nowAll + Math.max(...rows.map((x) => x.gain)), 'Processed only the product with the largest gain.', 'Every product with a gain should be processed.'),
        err(answer + Math.abs(Math.min(...rows.map((x) => x.gain))), `Counted the loss on processing ${bad} as a gain.`, 'It should be sold at split-off, so nothing is gained or lost there.'),
      ],
    };
  },
  check: (q) => sum([1, 2, 3].map((c) => Math.max(val(q, 'Sales value at split-off', c), val(q, 'Sales value after processing', c) - val(q, 'Cost of further processing', c)))) - (amounts(q)[0] ?? NaN),
});

const jointFromProfit = figureTemplate({
  id: 'C20.joint-cost-from-overall-profit', version: 2,
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickPlant(rng), pickProcess(rng)];
    const rate = rng.pick([20, 25] as const);
    const part = rate === 20 ? 6 : 5;
    const sales = [1000 * rng.int(90, 260), 1000 * rng.int(60, 200)];
    sales.push(1000 * (part * Math.round((sum(sales) / 1000 + rng.int(40, 120)) / part)) - sum(sales));
    const later = [500 * rng.int(16, 60), 500 * rng.int(10, 40)] as const;
    const total = sum(sales);
    const cost = (total * 100) / (100 + rate);
    const answer = cost - sum(later);
    if (!whole(answer, ...sales) || new Set(sales).size < 3 || later[0] === later[1]) return null;
    return {
      text: `${f} gets three joint products from ${p.work}. Each year it sells the whole output and earns a profit of ${rate}% on its total cost. The figures of the year are below. ${p.joint[2]} is sold at split-off. What was the joint cost?`,
      tables: [table(['Particulars', ...p.joint], [['Final sales value', ...sales.map(rupees)], ['Cost after split-off', rupees(later[0]), rupees(later[1]), 'Nil']])],
      hints: ['If total cost is 100, what are total sales?', 'Total cost holds more than the joint cost.'],
      working: [
        { title: 'Total sales', text: `${sales.map(rupees).join(' + ')} = ${rupees(total)}` },
        { title: 'Total cost', text: `${rupees(total)} × 100 ÷ ${100 + rate} = ${rupees(cost)}` },
        { title: 'Joint cost', text: `${rupees(cost)} − ${rupees(later[0])} − ${rupees(later[1])} = ${rupees(answer)}` },
      ],
      explanation: `The profit is ${rate}% of cost, so total cost is ${rupees(cost)}. Take off the costs after split-off, and ${rupees(answer)} is left as joint cost.`,
      answer,
      errors: [
        err((total * (100 - rate)) / 100 - sum(later), `Took the profit as ${rate}% of sales.`, 'The profit is given on cost, so sales are more than 100.', true),
        err(cost, 'Stopped at the total cost.', 'Costs after split-off are part of it and do not belong to the joint process.'),
        err(total - sum(later), 'Left the profit in.', 'This is the net realisable value of the three products. Take the profit off as well.'),
        err(cost + sum(later), 'Added the costs after split-off.', 'They are already inside the total cost, so they come off.'),
        err(cost - later[0], `Left out the later cost of ${p.joint[1]}.`, 'The later costs of both products come off.'),
        err(answer - (total - cost), 'Took the profit off twice.', 'Total cost is already free of profit.'),
        err(cost - 2 * sum(later), 'Took the later costs off twice.', 'They are spent once.'),
      ],
    };
  },
  check: (q) => {
    const rate = percents(q)[0] ?? NaN;
    const [sales, later] = [1, 2, 3].reduce(([s, l], c) => [(s as number) + val(q, 'Final sales value', c), (l as number) + (c < 3 ? val(q, 'Cost after split-off', c) : 0)], [0, 0]) as [number, number];
    return sales / (1 + rate / 100) - later;
  },
});

export const figureTemplates: Template[] = [
  byWeight, byPoints, byContribution, bySales, closingStock, nrvOne, nrvShare, unitCost, marginRate, marginShare,
  netJoint, afterByProduct, reverse, reverseMain, jointFromProfit, furtherOne, leastPrice, bestPlan,
].map((t) => twoMarks(t));
