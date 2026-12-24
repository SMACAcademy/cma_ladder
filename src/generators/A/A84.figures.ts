/**
 * A84 figure templates: cost of purchase and conversion, overheads at normal capacity, joint products and waste, cost formulas,
 * net realisable value, materials held for use, and the reversal of a write-down. Each `check` works from the printed question.
 */
import type { Template } from '../api';
import { RUPEES, amounts, err, figureTemplate, grab, money, percents, rupees, val } from '../C/costing.shared';
import { nos, pickCompany, rate, twoMarks, whole } from './A84.shared';

const GOODS = ['floor tiles', 'water pumps', 'steel almirahs', 'office chairs', 'electric fans', 'cotton bedsheets', 'gas stoves', 'school bags'] as const;
const BOTH = 'Ind AS 2 and AS 2 give the same answer here.';

// ---------------------------------------------------------------- c2: cost of purchase

const P = { list: 'List price', duty: 'Import duty, not refundable', gst: 'GST, with full input tax credit', carriage: 'Carriage and insurance to the warehouse', store: 'Rent of the warehouse, where the goods wait to be sold', travel: 'Pay of the sales staff' } as const;
const purchase = figureTemplate({
  id: 'A84.cost-of-purchase',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const list = 20_000 * rng.int(20, 60);
    const d = rng.pick([5, 10, 15]);
    const net = list - (list * d) / 100;
    const duty = 5000 * rng.int(8, 20);
    const gst = (net + duty) * 0.18;
    const carriage = 1000 * rng.int(12, 40);
    const store = 1000 * rng.int(11, 38);
    const staff = 1000 * rng.int(15, 45);
    if (!whole(net, gst) || new Set([duty, carriage, store, staff]).size < 4) return null;
    const answer = net + duty + carriage;
    return {
      text: `${pickCompany(rng)} imports ${rng.pick(GOODS)} and sells them to shops. The supplier allows a trade discount of ${d}% on the list price. What is the cost of this lot of goods?`,
      tables: [money([[P.list, list], [P.duty, duty], [P.gst, gst], [P.carriage, carriage], [P.store, store], [P.travel, staff]])],
      conventions: [BOTH],
      hints: ['What was spent to buy the goods and to bring them to the warehouse?', 'A tax that comes back as credit is not a cost.'],
      working: [
        { title: 'Price after discount', text: `${rupees(list)} − ${d}% = ${rupees(net)}` },
        { title: 'Cost', text: `${rupees(net)} + ${rupees(duty)} + ${rupees(carriage)} = ${rupees(answer)}` },
      ],
      explanation: 'Cost of purchase is the price after trade discount, duties that are not refunded, and what it costs to bring the goods in. Keeping finished goods in store and selling them are expenses of the period.',
      answer,
      errors: [
        err(answer + gst, 'Added GST.', 'It is recovered as input tax credit, so it is an asset and not a cost.', true),
        err(answer + store, 'Added the rent of the warehouse.', 'Storing goods that are ready for sale is an expense of the period.'),
        err(list + duty + carriage, 'Took the list price.', 'The trade discount is deducted.'),
        err(answer - duty, 'Left out the import duty.', 'It is not refunded, so it is a cost.'),
        err(answer - carriage, 'Left out carriage and insurance.', 'They bring the goods to their present place.'),
        err(answer + staff, 'Added the pay of the sales staff.', 'Selling costs are never a part of inventory.'),
      ],
    };
  },
  check: (q) => (val(q, P.list) * (100 - (percents(q)[0] as number))) / 100 + val(q, P.duty) + val(q, P.carriage),
});

const deferred = figureTemplate({
  id: 'A84.goods-bought-on-long-credit',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const cash = 40_000 * rng.int(10, 40);
    const extra = cash * rng.pick([0.05, 0.075, 0.1, 0.125]);
    const freight = 4000 * rng.int(3, 12);
    const left = rng.pick([20, 25, 30, 40]);
    const [due, months] = [cash + extra, rng.pick([10, 12, 15])];
    const answer = ((cash + freight) * left) / 100;
    if (!whole(extra, answer)) return null;
    return {
      text: `${pickCompany(rng)} follows Ind AS and trades in ${rng.pick(GOODS)}. It buys goods for ${rupees(due)}, to be paid after ${months} months. On normal credit terms the price would have been ${rupees(cash)}. Freight inwards is ${rupees(freight)}. On 31 March ${left}% of these goods are unsold. At what cost are they valued?`,
      hints: ['Why is the price higher than on normal terms?', 'Work the cost of the whole lot first.'],
      working: [
        { title: 'Interest in the price', text: `${rupees(due)} − ${rupees(cash)} = ${rupees(extra)}, an expense over the ${months} months` },
        { title: 'Cost of the lot', text: `${rupees(cash)} + ${rupees(freight)} = ${rupees(cash + freight)}` },
        { title: 'Unsold', text: `${rupees(cash + freight)} × ${left}% = ${rupees(answer)}` },
      ],
      explanation: 'With long credit a part of the price is really interest. Ind AS 2 keeps that part out of inventory and charges it to profit and loss over the period of credit.',
      answer,
      errors: [
        err(((due + freight) * left) / 100, 'Took the price for long credit as the cost.', 'The difference is a charge for waiting. It is interest.', true),
        err((cash * left) / 100, 'Left out the freight.', 'It brings the goods to their present place.'),
        err(((cash - extra + freight) * left) / 100, 'Took the interest off the normal price.', 'The normal price has no such interest in it.'),
        err(((cash + freight) * (100 - left)) / 100, 'Valued the goods that were sold.', 'Closing inventory is what is left.'),
        err((due * left) / 100, 'Took the price for long credit, and left out the freight.', 'Interest is not a cost of goods, and freight is.'),
      ],
    };
  },
  check: (q) => {
    const [, cash = NaN, freight = NaN] = amounts(q);
    return ((cash + freight) * (percents(q)[0] as number)) / 100;
  },
});

// ---------------------------------------------------------------- c3: conversion

/** Shares of a normal year: normal output, actual output, and the most that the plant could make. */
const LEVELS = [[4, 3, 6], [5, 3, 6], [5, 4, 8], [3, 4, 6], [4, 5, 6], [5, 6, 10]] as const;
const overhead = figureTemplate({
  id: 'A84.overhead-in-each-unit',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [n, a, m] = rng.pick(LEVELS);
    const u = 1000 * rng.int(2, 9);
    const fixed = u * n * a * m * rng.int(1, 3);
    const v = rng.int(6, 30);
    const [normal, made, most] = [u * n, u * a, u * m];
    const base = Math.max(normal, made);
    const [f, wrong] = [fixed / base, fixed / Math.min(normal, made)];
    if (f > 200 || wrong - f < 3) return null;
    const low = made < normal;
    const adm = rng.int(5, 25);
    return {
      text: `The plant of ${pickCompany(rng)} could make ${nos(most)} units a year if it never stopped. In normal years it makes ${nos(normal)} units on average. This year it made ${nos(made)} units. Fixed production overheads of the year are ${rupees(fixed)}, variable production overheads ${rupees(v * made)}, and the costs of the head office ${rupees(adm * made)}. How much production overhead goes into the cost of each unit?`,
      conventions: [BOTH],
      hints: ['Variable overheads are spread over what was made.', 'Which output bears the fixed overheads? Look at whether this year was below or above normal.'],
      working: [
        { title: 'Fixed', text: `${rupees(fixed)} ÷ ${nos(base)} = ${rupees(f)}` },
        { title: 'Variable', text: `${rupees(v * made)} ÷ ${nos(made)} = ${rupees(v)}` },
        { title: 'Each unit', text: `${rupees(f)} + ${rupees(v)} = ${rupees(f + v)}` },
      ],
      explanation: low
        ? 'Output is below normal. The rate per unit is not raised for that: it stays at the rate for normal capacity, and the overhead of idle capacity is an expense.'
        : 'Output is far above normal. The rate per unit is lowered, as units valued at the normal rate would carry more overhead than was spent.',
      answer: f + v,
      errors: [
        err(wrong + v, low ? 'Spread the fixed overheads over the low output.' : 'Used the rate for normal capacity in a year of high output.', low ? 'Idle capacity does not make a unit worth more.' : 'More overhead would then be in the units than was spent.', true),
        err(f + v + adm, 'Added the costs of the head office.', 'General administration does not help to make the units.'),
        err(fixed / most + v, 'Used the most that the plant could ever make.', 'Normal capacity is an average of real years, with planned stops.'),
        err(f, 'Left out the variable overheads.', 'They are a cost of conversion as well.'),
        err(v, 'Left out the fixed overheads.', 'Fixed production overheads are a part of cost.'),
        err(wrong, 'Left out the variable overheads, and spread the fixed ones over the wrong output.', 'Both kinds of overhead go in, and the higher of normal and actual output bears the fixed ones.'),
      ],
    };
  },
  check(q) {
    const normal = grab(q, /it makes ([\d,]+) units/);
    const made = grab(q, /it made ([\d,]+) units/);
    const [fixed = NaN, variable = NaN] = amounts(q);
    return fixed / Math.max(normal, made) + variable / made;
  },
});

const C = { mat: 'Direct materials', lab: 'Direct labour', vo: 'Variable production overheads', fo: 'Fixed production overheads', adm: 'Office and administration', sell: 'Selling and distribution' } as const;
const lowOutput = figureTemplate({
  id: 'A84.stock-in-a-year-of-low-output',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [n, a] = rng.pick([[5, 4], [4, 3], [5, 3], [10, 7], [8, 5]] as const);
    const u = 1000 * rng.int(1, 4);
    const [normal, made] = [u * n, u * a];
    const fixed = normal * a * rng.int(3, 8);
    const [m, l, v] = [rng.int(40, 120), rng.int(20, 60), rng.int(5, 20)];
    const left = 100 * Math.round((made * (0.08 + 0.15 * rng.next())) / 100);
    const adm = made * rng.int(8, 25);
    const sell = made * rng.int(9, 26);
    if (adm === sell || left < 100) return null;
    const unit = m + l + v + fixed / normal;
    const answer = left * unit;
    return {
      text: `${pickCompany(rng)} made ${nos(made)} units in the year, as a strike stopped the plant for some months. Its normal output is ${nos(normal)} units. There was no opening stock, and ${nos(left)} units are unsold at the end. At what cost are they valued?`,
      tables: [money([[C.mat, m * made], [C.lab, l * made], [C.vo, v * made], [C.fo, fixed], [C.adm, adm], [C.sell, sell]], ['Costs of the year', 'Amount'])],
      conventions: ['Materials, labour and variable overheads are for the units made. There is no work in progress.', BOTH],
      hints: ['Fixed production overheads have a base of their own.', 'Two lines of the table stay out of inventory.'],
      working: [
        { title: 'Materials, labour, variable overheads', text: `${rupees((m + l + v) * made)} ÷ ${nos(made)} = ${rupees(m + l + v)}` },
        { title: 'Fixed production overheads', text: `${rupees(fixed)} ÷ ${nos(normal)} = ${rupees(fixed / normal)}` },
        { title: 'Unsold units', text: `${nos(left)} × ${rupees(unit)} = ${rupees(answer)}` },
      ],
      explanation: 'The fixed overheads are spread over normal output, so the cost of the idle months is an expense of the year and is not carried forward in the stock.',
      answer,
      errors: [
        err(left * (m + l + v + fixed / made), 'Spread the fixed overheads over the units made.', 'Then the cost of the strike would be carried forward as an asset.', true),
        err(left * (m + l + v), 'Left out the fixed production overheads.', 'They are a part of the cost of conversion.'),
        err(answer + (left * adm) / made, 'Added office and administration.', 'It does not help to bring the goods to their present condition.'),
        err(answer + (left * sell) / made, 'Added selling and distribution.', 'Selling costs are an expense of the period.'),
        err(left * (m + l + fixed / normal), 'Left out the variable production overheads.', 'They are a part of the cost of conversion.'),
      ],
    };
  },
  check(q) {
    const made = grab(q, /made ([\d,]+) units in/);
    const left = grab(q, /and ([\d,]+) units are unsold/);
    return left * ((val(q, C.mat) + val(q, C.lab) + val(q, C.vo)) / made + val(q, C.fo) / grab(q, /normal output is ([\d,]+)/));
  },
});

const unallocated = figureTemplate({
  id: 'A84.overhead-of-idle-capacity',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [n, a] = rng.pick([[5, 4], [4, 3], [5, 3], [10, 7], [8, 5], [10, 6]] as const);
    const u = 1000 * rng.int(1, 5);
    const r = rng.int(6, 30);
    const [normal, made] = [u * n, u * a];
    const fixed = normal * r;
    const sold = made - 100 * rng.int(4, 15);
    const answer = fixed - made * r;
    if (sold < made / 2) return null;
    return {
      text: `Normal capacity of ${pickCompany(rng)} is ${nos(normal)} units a year. For want of orders it made only ${nos(made)} units this year, and sold ${nos(sold)} of them. Fixed production overheads are ${rupees(fixed)}. How much of them is charged to profit and loss at once, as the cost of idle capacity?`,
      conventions: [BOTH],
      hints: ['How much of the overhead do the units made take up?'],
      working: [
        { title: 'Rate at normal capacity', text: `${rupees(fixed)} ÷ ${nos(normal)} = ${rate(r)}` },
        { title: 'Taken up by the units made', text: `${nos(made)} × ${rate(r)} = ${rupees(made * r)}` },
        { title: 'Left over', text: `${rupees(fixed)} − ${rupees(made * r)} = ${rupees(answer)}` },
      ],
      explanation: 'Each unit made takes the overhead of a normal year. What is left over is the cost of capacity that stood idle, and it is an expense of the period.',
      answer,
      errors: [
        err(fixed - sold * r, 'Used the units sold.', 'The overhead of units made but not sold is in inventory.', true),
        err(made * r, 'Took the part that goes into the units made.', 'That part is a cost of inventory.'),
        err((answer * normal) / made, 'Measured the idle capacity against actual output.', 'The rate comes from normal output.'),
        err(fixed, 'Charged all of it at once.', 'The units made take up most of it.'),
        err((made - sold) * r, 'Took the overhead in the closing stock.', 'That is carried forward and not charged.'),
      ],
    };
  },
  check: (q) => {
    const normal = grab(q, /is ([\d,]+) units a year/);
    const made = grab(q, /only ([\d,]+) units/);
    return ((amounts(q)[0] as number) * (normal - made)) / normal;
  },
});

// ---------------------------------------------------------------- c4: joint products and waste

const joint = figureTemplate({
  id: 'A84.stock-of-a-joint-product',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [qa, qb] = [1000 * rng.int(4, 12), 1000 * rng.int(4, 12)];
    const [pa, pb] = [10 * rng.int(6, 20), 10 * rng.int(4, 16)];
    const [sa, sb] = [qa * pa, qb * pb];
    const ratio = rng.pick([0.6, 0.65, 0.7, 0.75]);
    const net = Math.round((sa + sb) * ratio);
    const by = 5000 * rng.int(4, 16);
    const cost = net + by;
    const left = 100 * Math.round((qa * (0.1 + 0.2 * rng.next())) / 100);
    const share = left * pa;
    const answer = share * ratio;
    if (qa === qb || pa === pb || by > net * 0.2 || !whole(net, answer) || net !== (sa + sb) * ratio) return null;
    return {
      text: `A process of ${pickCompany(rng)} cost ${rupees(cost)}. It gave ${nos(qa)} kg of product A, which sells at ${rupees(pa)} a kg at the point of separation, ${nos(qb)} kg of product B, which sells at ${rupees(pb)} a kg there, and a small by-product with a net realisable value of ${rupees(by)}. ${nos(left)} kg of A are unsold. At what cost are they valued?`,
      conventions: ['The value of the by-product is deducted from the cost of the main products. The rest is shared by sales value at separation.', BOTH],
      hints: ['What do A and B cost together, after the by-product?', 'Find the part of that cost for ₹ 1 of sales value.'],
      working: [
        { title: 'Cost of A and B', text: `${rupees(cost)} − ${rupees(by)} = ${rupees(net)}` },
        { title: 'Sales value', text: `${rupees(sa)} + ${rupees(sb)} = ${rupees(sa + sb)}` },
        { title: 'Unsold A', text: `${rupees(net)} × ${rupees(share)} ÷ ${rupees(sa + sb)} = ${rupees(answer)}` },
      ],
      explanation: 'Costs before separation cannot be traced to one product. They are shared on a rational basis, such as sales value, and a small by-product is measured at net realisable value and taken off the cost.',
      answer,
      errors: [
        err((cost * share) / (sa + sb), 'Left out the by-product.', 'Its value first comes off the joint cost.', true),
        err((net * left) / (qa + qb), 'Shared the cost by weight.', 'The question gives sales value as the basis.'),
        err(((cost + by) * share) / (sa + sb), 'Added the value of the by-product.', 'It brings money in, so it lowers the cost.'),
        err(share, 'Valued the stock at selling price.', 'Inventory is at cost, or at net realisable value if that is lower.'),
        err((net * pa * left) / ((pa + pb) * qa), 'Shared the cost by the price of a kg.', 'Sales value is price times quantity.'),
      ],
    };
  },
  check(q) {
    const [cost = NaN, pa = NaN, pb = NaN, by = NaN] = amounts(q);
    const [qa = NaN, qb = NaN, left = NaN] = [...q.prompt.text.matchAll(/([\d,]+) kg of/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
    return ((cost - by) * left * pa) / (qa * pa + qb * pb);
  },
});

const waste = figureTemplate({
  id: 'A84.stock-after-abnormal-waste',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const w = rng.pick([4, 5, 8, 10]);
    const input = 1000 * rng.int(5, 20);
    const good = (input * (100 - w)) / 100;
    const c = rng.int(40, 160);
    const cost = good * c;
    const lost = 50 * Math.round((input * (0.03 + 0.05 * rng.next())) / 50);
    const out = good - lost;
    const left = 100 * Math.round((out * (0.1 + 0.25 * rng.next())) / 100);
    if (!whole(good) || lost < 100) return null;
    const answer = left * c;
    return {
      text: `${pickCompany(rng)} put ${nos(input)} kg of material into a process. Materials, labour and production overheads came to ${rupees(cost)}. Normally ${w}% of the input is lost. This time the output was only ${nos(out)} kg, as a machine failed. ${nos(left)} kg of the output are unsold. At what cost are they valued?`,
      conventions: ['The lost material has no value.', BOTH],
      hints: ['Good output bears the normal loss, and not the rest.'],
      working: [
        { title: 'Normal output', text: `${nos(input)} kg − ${w}% = ${nos(good)} kg` },
        { title: 'Cost of a kg', text: `${rupees(cost)} ÷ ${nos(good)} = ${rupees(c)}` },
        { title: 'Unsold', text: `${nos(left)} × ${rupees(c)} = ${rupees(answer)}` },
      ],
      explanation: `Normal waste is a part of the cost of good output. The other ${nos(lost)} kg were lost through a fault, and their cost of ${rupees(lost * c)} is an expense of the period.`,
      answer,
      errors: [
        err((left * cost) / out, 'Spread the whole cost over the actual output.', 'That puts the abnormal loss into the stock.', true),
        err((left * cost) / input, 'Spread the cost over the input.', 'The normal loss raises the cost of each good kg.'),
        err((left * cost) / (input - 2 * (input - good)), 'Deducted the normal loss twice.', 'It is taken off the input once.'),
        err((left * cost) / (input - lost), 'Took off the abnormal loss in place of the normal one.', 'It is the normal loss that good output bears.'),
        err((out - left) * c, 'Valued the goods that were sold.', 'Closing inventory is what is left.'),
      ],
    };
  },
  check: (q) => {
    const input = grab(q, /put ([\d,]+) kg/);
    return (grab(q, /([\d,]+) kg of the output/) * (amounts(q)[0] as number)) / (input * (1 - (percents(q)[0] as number) / 100));
  },
});

// ---------------------------------------------------------------- c5: cost formulas

const lots = (rows: readonly (readonly [string, number, number])[]) => ({ head: ['Date', 'Transaction', 'Units', 'Cost of a unit'], rows: rows.map(([d, n, c]) => [d.split('|')[0] as string, d.split('|')[1] as string, nos(n), c ? rupees(c) : '—']) });
const lotRows = (q: { prompt: { tables?: { rows: string[][] }[] } }) =>
  (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ buy: r[1] !== 'Sale', n: Number(r[2]!.replace(/,/g, '')), c: Number((r[3] ?? '').replace(/[₹, ]/g, '')) }));

const fifo = figureTemplate({
  id: 'A84.closing-stock-first-in-first-out',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = [100 * rng.int(4, 12), 100 * rng.int(5, 12), 100 * rng.int(3, 8)];
    const p = rng.int(60, 200);
    const move = rng.pick([1, -1, 1]) * rng.int(4, 14);
    const [pa, pb, pc] = [p, p + move, p + move + rng.pick([1, -1]) * rng.int(4, 14)];
    const left = c + 100 * rng.int(1, Math.floor(b / 100) - 1);
    const sold = a + b + c - left;
    if (left <= c || sold <= a || new Set([pa, pb, pc]).size < 3 || left === a) return null;
    const answer = c * pc + (left - c) * pb;
    const late = left <= a ? left * pa : a * pa + (left - a) * pb;
    return {
      text: `${pickCompany(rng)} uses the first-in, first-out formula. What is the cost of its closing stock?`,
      tables: [lots([['1 March|Opening stock', a, pa], ['8 March|Purchase', b, pb], ['17 March|Purchase', c, pc], ['25 March|Sale', sold, 0]])],
      hints: ['How many units are left, and from which purchases do they come?'],
      working: [
        { title: 'Units left', text: `${nos(a + b + c)} − ${nos(sold)} = ${nos(left)}` },
        { title: 'Cost', text: `${nos(c)} × ${rupees(pc)} + ${nos(left - c)} × ${rupees(pb)} = ${rupees(answer)}` },
      ],
      explanation: 'The oldest units are taken to be sold first. So the units left are the latest ones, at the latest prices.',
      answer,
      errors: [
        err(late, 'Valued the units left at the oldest prices.', 'That is last in, first out, which neither AS 2 nor Ind AS 2 allows.', true),
        err(left * pc, 'Valued all units at the latest price.', 'The last purchase is smaller than the stock.'),
        err((left * (a * pa + b * pb + c * pc)) / (a + b + c), 'Used the weighted average.', 'It is another formula.'),
        err(left * pb, 'Valued all units at the price of the second lot.', 'The latest lot is still in stock as well.'),
      ],
    };
  },
  check(q) {
    const rows = lotRows(q);
    let left = rows.reduce((s, r) => s + (r.buy ? r.n : -r.n), 0);
    let cost = 0;
    for (const r of rows.filter((x) => x.buy).reverse()) {
      const take = Math.min(left, r.n);
      cost += take * r.c;
      left -= take;
    }
    return cost;
  },
});

const average = figureTemplate({
  id: 'A84.closing-stock-moving-average',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    // The two averages are chosen first, and the prices follow from them.
    const [x, y] = rng.pick([[2, 1], [1, 2], [3, 2], [2, 3], [3, 1], [1, 3], [3, 4], [4, 3]] as const);
    const k = 100 * rng.int(2, 4);
    const [a, b] = [x * k, y * k];
    const [w, z] = rng.pick([[1, 1], [2, 1], [1, 2], [3, 2], [2, 3]] as const);
    const h = 100 * rng.int(2, 4);
    const [mid, c] = [w * h, z * h];
    const s1 = a + b - mid;
    const way = () => rng.pick([-1, 1]);
    const second = rng.int(90, 200);
    const t2 = way() * rng.int(4, 12);
    const first = second - z * t2;
    const pc = second + w * t2;
    const t1 = way() * rng.int(4, 12);
    const [pa, pb] = [first + y * t1, first - x * t1];
    const s2 = 100 * rng.int(1, 6);
    const left = mid + c - s2;
    if (s1 < 200 || left < 200 || Math.min(pa, pb, pc, first) < 40 || new Set([pa, pb, pc]).size < 3 || pa === pc) return null;
    const answer = left * second;
    const total = a * pa + b * pb + c * pc;
    return {
      text: `${pickCompany(rng)} works out a new weighted average each time goods come in. What is the cost of its closing stock?`,
      tables: [lots([['1 March|Opening stock', a, pa], ['6 March|Purchase', b, pb], ['12 March|Sale', s1, 0], ['20 March|Purchase', c, pc], ['28 March|Sale', s2, 0]])],
      hints: ['A sale leaves the average as it is. A purchase changes it.'],
      working: [
        { title: 'Average on 6 March', text: `(${nos(a)} × ${rupees(pa)} + ${nos(b)} × ${rupees(pb)}) ÷ ${nos(a + b)} = ${rupees(first)}` },
        { title: 'Average on 20 March', text: `(${nos(mid)} × ${rupees(first)} + ${nos(c)} × ${rupees(pc)}) ÷ ${nos(mid + c)} = ${rupees(second)}` },
        { title: 'Closing stock', text: `${nos(left)} × ${rupees(second)} = ${rupees(answer)}` },
      ],
      explanation: 'The average may be worked once for the whole period or with every receipt. Here it is worked with every receipt, so the units sold on 12 March leave at the average of that day.',
      answer,
      errors: [
        err((left * total) / (a + b + c), 'Worked one average for the whole month.', 'The company works a new one with each receipt.', true),
        err((left * (pa + pb + pc)) / 3, 'Took the simple average of the three prices.', 'The units bought at each price are the weights.'),
        err((left * (first + pc)) / 2, 'Took the middle of the old average and the new price.', 'The units at each price are the weights.'),
        err(left * pc, 'Used the latest price.', 'Older units are in the average as well.'),
        err(left * first, 'Kept the average of 6 March.', 'The purchase of 20 March changes it.'),
      ],
    };
  },
  check(q) {
    let [units, cost] = [0, 0];
    for (const r of lotRows(q)) {
      if (r.buy) [units, cost] = [units + r.n, cost + r.n * r.c];
      else [units, cost] = [units - r.n, cost - (cost * r.n) / units];
    }
    return cost;
  },
});

// ---------------------------------------------------------------- c6: net realisable value

const nrv = figureTemplate({
  id: 'A84.net-realisable-value-of-unfinished-goods',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const price = 20_000 * rng.int(15, 50);
    const k = rng.pick([2, 3, 4, 5]);
    const more = 5000 * rng.int(6, 18);
    const freight = 1000 * rng.int(6, 24);
    const spent = 5000 * Math.round((price * (0.5 + 0.25 * rng.next())) / 5000);
    const commission = (price * k) / 100;
    const answer = price - more - commission - freight;
    if (commission === freight || answer < price / 2 || answer === spent) return null;
    return {
      text: `Goods in process at ${pickCompany(rng)} have cost ${rupees(spent)} so far. It will take ${rupees(more)} more to finish them. They will then sell for ${rupees(price)}. An agent gets a commission of ${k}% of the selling price, and the company pays ${rupees(freight)} to deliver the goods to the buyer. What is the net realisable value of the goods as they stand now?`,
      hints: ['Start from the selling price, and take off what has yet to be spent.'],
      working: [
        { title: 'Commission', text: `${rupees(price)} × ${k}% = ${rupees(commission)}` },
        { title: 'Net realisable value', text: `${rupees(price)} − ${rupees(more)} − ${rupees(commission)} − ${rupees(freight)} = ${rupees(answer)}` },
      ],
      explanation: 'Net realisable value is the expected selling price less the costs to finish the goods and the costs needed to sell them. What was spent before does not enter it.',
      answer,
      errors: [
        err(price - commission - freight, 'Left out the cost to finish the goods.', 'No buyer pays the full price for them as they are.', true),
        err(price - more - freight, 'Left out the commission.', 'It is needed to make the sale.'),
        err(price - more - commission, 'Left out the cost of delivery.', 'The company bears it to make the sale.'),
        err(price - spent, 'Took the price less the cost so far.', 'Money already spent has no place in this figure.'),
        err(spent + more, 'Took the full cost of the finished goods.', 'Net realisable value starts from the selling price.'),
      ],
    };
  },
  check: (q) => {
    const [, more = NaN, price = NaN, freight = NaN] = amounts(q);
    return price * (1 - (percents(q)[0] as number) / 100) - more - freight;
  },
});

const items = figureTemplate({
  id: 'A84.item-by-item',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rows = ['P', 'Q', 'R', 'S'].map((name) => {
      const cost = 1000 * rng.int(30, 120);
      const sell = 1000 * rng.int(2, 9);
      const price = 1000 * Math.round((cost * (0.8 + 0.55 * rng.next())) / 1000);
      return { name, cost, sell, price, net: price - sell };
    });
    const sum = (f: (r: (typeof rows)[number]) => number) => rows.reduce((s, r) => s + f(r), 0);
    const answer = sum((r) => Math.min(r.cost, r.net));
    const below = rows.filter((r) => r.net < r.cost).length;
    if (below === 0 || below === 4 || rows.some((r) => Math.abs(r.net - r.cost) < 2000)) return null;
    const [tc, tn] = [sum((r) => r.cost), sum((r) => r.net)];
    return {
      text: `${pickCompany(rng)} has four different goods in stock. At what amount is the stock shown in the balance sheet?`,
      tables: [{ head: ['Goods', 'Cost', 'Expected selling price', 'Costs to sell'], rows: rows.map((r) => [r.name, rupees(r.cost), rupees(r.price), rupees(r.sell)]) }],
      conventions: ['The goods are not of one product line.', BOTH],
      hints: ['Find net realisable value for each of the goods.', 'Compare it with cost for one of the goods at a time.'],
      working: [
        ...rows.map((r) => ({ title: r.name, text: `Net realisable value ${rupees(r.net)}, cost ${rupees(r.cost)}: take ${rupees(Math.min(r.cost, r.net))}` })),
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: 'Cost and net realisable value are compared item by item. A gain expected on one of the goods may not cover the loss on another.',
      answer,
      errors: [
        err(Math.min(tc, tn), `Compared the totals and took the total ${tc < tn ? 'cost' : 'net realisable value'}.`, 'That hides the losses on single goods.', true),
        err(sum((r) => Math.min(r.cost, r.price)), 'Compared cost with the selling price.', 'The costs to sell come off the price first.'),
        err(sum((r) => Math.min(r.cost, r.price) - r.sell), 'Took the costs to sell off every item, even those valued at cost.', 'They matter only for net realisable value.'),
        err(sum((r) => Math.min(r.cost, r.net - r.sell)), 'Took the costs to sell off twice.', 'They are deducted once from the selling price.'),
        err(Math.max(tc, tn), `Took the total ${tc < tn ? 'net realisable value' : 'cost'}.`, 'The lower figure is used for each item.'),
      ],
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => {
    const [c = NaN, p = NaN, x = NaN] = r.slice(1).map((t) => Number(t.replace(/[₹, ]/g, '')));
    return s + Math.min(c, p - x);
  }, 0),
});

const contract = figureTemplate({
  id: 'A84.stock-held-for-a-firm-contract',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const cost = 10 * rng.int(20, 60);
    const s = rng.int(4, 15);
    const low = cost - rng.int(8, 40);
    const high = cost + rng.int(20, 70);
    const contractLow = rng.bool();
    const [firm, open] = contractLow ? [low, high] : [high, low];
    const held = 100 * rng.int(10, 40);
    const k = 100 * rng.int(4, held / 100 - 3);
    const value = (n: number, p: number) => n * Math.min(cost, p - s);
    const answer = value(k, firm) + value(held - k, open);
    const mixed = (k * firm + (held - k) * open) / held;
    if (2 * k === held) return null;
    return {
      text: `${pickCompany(rng)} holds ${nos(held)} machines that cost ${rupees(cost)} each. It has a firm contract to supply ${nos(k)} of them at ${rupees(firm)} each. The market price of the machine is ${rupees(open)}. Every sale costs the company ${rupees(s)} a machine for delivery. At what amount is the stock valued?`,
      conventions: [BOTH],
      hints: ['The stock falls into two parts, each with a price of its own.', 'For each part take the lower of cost and net realisable value.'],
      working: [
        { title: 'Under the contract', text: `${rupees(firm)} − ${rupees(s)} = ${rupees(firm - s)}, cost ${rupees(cost)}: ${nos(k)} × ${rupees(Math.min(cost, firm - s))} = ${rupees(value(k, firm))}` },
        { title: 'The rest', text: `${rupees(open)} − ${rupees(s)} = ${rupees(open - s)}, cost ${rupees(cost)}: ${nos(held - k)} × ${rupees(Math.min(cost, open - s))} = ${rupees(value(held - k, open))}` },
        { title: 'Stock', text: rupees(answer) },
      ],
      explanation: 'For goods held to meet a firm contract, net realisable value starts from the contract price. For goods beyond the contract it starts from the general selling price.',
      answer,
      errors: [
        err(value(held, open), 'Used the market price for all machines.', 'Those under the contract will fetch the contract price.', true),
        err(value(held, firm), 'Used the contract price for all machines.', 'The contract covers only a part of the stock.'),
        err(held * Math.min(cost, mixed - s), 'Compared cost with an average price.', 'The two parts are tested one by one.'),
        err(k * Math.min(cost, firm) + (held - k) * Math.min(cost, open), 'Left out the cost of delivery.', 'It comes off the price before cost is compared.'),
        err(value(k, open) + value(held - k, firm), 'Exchanged the two prices.', 'The contract price goes with the contract.'),
      ],
    };
  },
  check(q) {
    const held = grab(q, /holds ([\d,]+)/);
    const k = grab(q, /supply ([\d,]+)/);
    const [c = NaN, firm = NaN, open = NaN, s = NaN] = amounts(q);
    return k * Math.min(c, firm - s) + (held - k) * Math.min(c, open - s);
  },
});

const corrected = figureTemplate({
  id: 'A84.profit-after-correcting-the-stock',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const profit = 10_000 * rng.int(60, 180);
    const cost = 1000 * rng.int(60, 160);
    const price = 1000 * Math.round((cost * (0.6 + 0.3 * rng.next())) / 1000);
    const repair = 1000 * rng.int(4, 16);
    const others = 1000 * rng.int(30, 90);
    const [c2, up] = [1000 * rng.int(60, 150), 1000 * rng.int(10, 40)];
    const down = cost - (price - repair);
    const answer = profit - down - others;
    if (down <= 0 || down === others || up === repair || up === others || down === up || answer <= 0) return null;
    return {
      text: `The draft accounts of ${pickCompany(rng)} show a profit of ${rupees(profit)}. The closing stock in them contains:\n\n(i) damaged goods at their cost of ${rupees(cost)}, which will fetch ${rupees(price)} after repairs of ${rupees(repair)};\n(ii) goods at ${rupees(others)} that belong to another company and were left for sale on its behalf;\n(iii) goods at their cost of ${rupees(c2)}, with a net realisable value of ${rupees(c2 + up)}.\n\nWhat is the profit after correcting the stock?`,
      conventions: ['The goods left by the other company were not recorded as a purchase. Leave out tax.', BOTH],
      hints: ['Ask of each lot: is it ours, and is cost the lower figure?', 'A fall in closing stock lowers the profit by the same sum.'],
      working: [
        { title: '(i)', text: `${rupees(cost)} − (${rupees(price)} − ${rupees(repair)}) = ${rupees(down)} too high` },
        { title: '(ii)', text: `${rupees(others)} too high, as the goods are not the company’s own` },
        { title: '(iii)', text: 'No change, as cost is the lower figure' },
        { title: 'Profit', text: `${rupees(profit)} − ${rupees(down)} − ${rupees(others)} = ${rupees(answer)}` },
      ],
      explanation: 'Damaged goods are valued at what they will bring after repairs. Goods held for others are not inventory of the company. A rise in value above cost is not recorded before sale.',
      answer,
      errors: [
        err(answer + repair, 'Left out the repairs.', 'They have to be paid before the goods can be sold.', true),
        err(answer + others, 'Left the goods of the other company in the stock.', 'The company does not own them.'),
        err(answer + up, 'Raised the third lot to net realisable value.', 'Inventory stays at cost if that is lower.'),
        err(answer - repair, 'Took the repairs off twice.', 'They lower net realisable value once.'),
        err(answer + down, 'Left the damaged goods at cost.', 'They will not bring back what they cost.'),
      ],
    };
  },
  check: (q) => {
    const [profit = NaN, cost = NaN, price = NaN, repair = NaN, others = NaN] = amounts(q);
    return profit - Math.max(0, cost - price + repair) - others;
  },
});

// ---------------------------------------------------------------- c7: materials held for use

const materials = figureTemplate({
  id: 'A84.materials-held-for-use',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const kg = rng.int(2, 5);
    const c = 10 * rng.int(6, 20);
    const r = c - rng.int(8, Math.round(c / 3));
    const v = 10 * rng.int(6, 20);
    const full = kg * c + v;
    const s = rng.int(5, 20);
    const loss = rng.bool();
    const gap = rng.int(12, Math.max(13, Math.round(full * 0.12)));
    const price = full + s + (loss ? -gap : gap);
    const stock = kg * 100 * rng.int(5, 20);
    const answer = stock * (loss ? r : c);
    const other = stock * (loss ? c : r);
    return {
      text: `${pickCompany(rng)} has ${nos(stock)} kg of material that cost ${rupees(c)} a kg. The same material can now be bought at ${rupees(r)} a kg. One finished machine part takes ${kg} kg of it and ${rupees(v)} of labour and production overheads. The part sells for ${rupees(price)}, and selling it costs ${rupees(s)}. At what amount is the material valued?`,
      conventions: ['The material is held for use, not for sale. If it has to be written down, its present buying price is the best measure of net realisable value.', BOTH],
      hints: ['Look first at the finished part: will it bring back its cost?'],
      working: [
        { title: 'Cost of a part', text: `${kg} × ${rupees(c)} + ${rupees(v)} = ${rupees(full)}` },
        { title: 'Net realisable value of a part', text: `${rupees(price)} − ${rupees(s)} = ${rupees(price - s)}` },
        { title: 'Material', text: `${loss ? 'The part sells below cost, so the material is written down' : 'The part sells above cost, so the material stays at cost'}: ${nos(stock)} × ${rupees(loss ? r : c)} = ${rupees(answer)}` },
      ],
      explanation: 'Material for use is not sold, so a fall in its price alone means no loss. It is written down only if the goods made from it will not bring back their cost.',
      answer,
      errors: [
        err(other, loss ? 'Left the material at cost.' : 'Wrote the material down because its price has fallen.', loss ? 'The part made from it will sell below cost.' : 'The part made from it still sells above cost.', true),
        err((answer + other) / 2, 'Took the middle of cost and buying price.', 'It is one or the other.'),
        err(answer + (stock / kg) * v, 'Added labour and overheads.', 'They have not been spent on this material yet.'),
        err(other + (stock / kg) * v, `Added labour and overheads to the ${loss ? 'old cost' : 'present buying price'}.`, 'They have not been spent on this material yet.'),
        err(answer - stock * (c - r), 'Took the fall in price off twice.', 'One fall is counted once.'),
      ],
    };
  },
  check(q) {
    const [c = NaN, r = NaN, v = NaN, price = NaN, s = NaN] = amounts(q);
    const kg = grab(q, /takes (\d+) kg/);
    return grab(q, /has ([\d,]+) kg/) * (kg * c + v <= price - s ? c : r);
  },
});

// ---------------------------------------------------------------- c8: reversal

const reversal = figureTemplate({
  id: 'A84.reversal-of-a-write-down',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const cost = 5000 * rng.int(30, 120);
    const first = 5000 * Math.round((cost * (0.6 + 0.25 * rng.next())) / 5000);
    const over = rng.bool();
    const now = over ? cost + 5000 * rng.int(2, 10) : first + 5000 * Math.round(((cost - first) * (0.25 + 0.55 * rng.next())) / 5000);
    if (now <= first || (!over && (cost - now < 5000 || 2 * now === cost + first))) return null;
    const answer = Math.min(cost, now) - first;
    return {
      text: `Goods of ${pickCompany(rng)} cost ${rupees(cost)}. On 31 March 2026 their net realisable value was ${rupees(first)}. The goods are still unsold on 31 March 2027, when prices have recovered and their net realisable value is ${rupees(now)}. The company follows Ind AS. By how much does it raise the value of these goods in 2026-27?`,
      hints: ['What stood in the books on 31 March 2026?', 'May the goods stand above cost?'],
      working: [
        { title: 'In the books on 31 March 2026', text: rupees(first) },
        { title: 'Lower of cost and net realisable value now', text: rupees(Math.min(cost, now)) },
        { title: 'Reversal', text: `${rupees(Math.min(cost, now))} − ${rupees(first)} = ${rupees(answer)}` },
      ],
      explanation: 'Ind AS 2 tests the goods afresh in every period. An earlier write-down is reversed when net realisable value recovers, but never beyond the sum written down. The reversal lowers the expense for inventories of the year.',
      answer,
      errors: over
        ? [
            err(now - first, 'Raised the goods to net realisable value.', 'They may not stand above cost.', true),
            err(now - cost, 'Took the rise above cost.', 'That part is not recorded before the sale.'),
            err(answer / 2, 'Reversed half of the write-down.', 'All of it is reversed, as net realisable value is above cost.'),
            err(now - first + (now - cost), 'Counted the rise above cost twice.', 'It is not recorded at all before the sale.'),
          ]
        : [
            err(cost - first, 'Reversed the whole write-down.', 'Net realisable value is still below cost.', true),
            err(cost - now, 'Took the part that is still below cost.', 'That part stays written down.'),
            err((cost - first) / 2, 'Reversed half of the write-down.', 'The goods go to their net realisable value of today.'),
            err(cost - first + answer, 'Added the whole write-down to the recovery.', 'The recovery is a part of the write-down.'),
          ],
    };
  },
  check: (q) => {
    const [cost = NaN, first = NaN, now = NaN] = amounts(q);
    return Math.min(cost, now) - first;
  },
});

export const figureTemplates: Template[] = [
  purchase, fifo, nrv,
  deferred, overhead, lowOutput, unallocated, waste, average, items,
  joint, contract, corrected, materials, reversal,
].map(twoMarks);
