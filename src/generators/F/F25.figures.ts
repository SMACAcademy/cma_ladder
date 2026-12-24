/**
 * F25 figure templates: what stock costs, money tied up in lots and safety stock, the economic order quantity with the cost
 * of funds in it, quantity discounts, control by value and use, faster turnover and just in time.
 * Paper 8 (C07) teaches the levels and the formula. Here each question asks what they mean in money.
 * Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickCompany, rupees, twoMarks, whole } from './F23.shared';

const L = 1_00_000;
const pos = (x: number) => (x > 0 ? x : NaN);
const Y360 = 'Take a year of 360 days.';
const cellAt = (q: McqQuestion, row: number, col: number) => Number(/\d[\d,]*(\.\d+)?/.exec(q.prompt.tables?.[0]?.rows[row]?.[col] ?? '')?.[0].replace(/,/g, ''));
const PARTS = [['pump', 'pumps'], ['valve', 'valves'], ['motor', 'motors'], ['bearing', 'bearings'], ['battery', 'batteries'], ['gear', 'gears'], ['switch', 'switches'], ['spring', 'springs']] as const;
const EVEN = 'Stock is used evenly, and a new lot arrives when only the safety stock is left.';

// ---------------------------------------------------------------- c1: what stock costs

const carryUnit = figureTemplate({
  id: 'F25.yearly-cost-of-one-unit-in-stock',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [one, many] = rng.pick(PARTS);
    const f = pickCompany(rng);
    const p = rng.step(200, 1200, 100);
    const [ins, loss, k] = [rng.pick([1, 2]), rng.pick([2, 3, 4]), rng.pick([9, 10, 12])];
    const rent = rng.step(4, 40, 2);
    const guard = rng.step(1_20_000, 2_40_000, 20_000);
    const pct = ins + loss + k;
    const answer = (p * pct) / 100 + rent;
    if (!whole(answer) || ins === loss) return null;
    return {
      text: `A ${one} costs ${f} ${rupees(p)}. For ${many} kept a year, insurance is ${ins}% of the price and spoilage ${loss}%. Space costs ₹ ${rent} a ${one} a year. The money comes from a bank at ${k}% a year. The store’s watchman is paid ${rupees(guard)} a year, however much is held. What does it cost to keep one more ${one} in stock for a year?`,
      hints: ['Which of these costs grow when one more unit is kept?'],
      working: [
        { title: 'Costs that follow the price', text: `(${ins}% + ${loss}% + ${k}%) × ${rupees(p)} = ${rupees((p * pct) / 100)}` },
        { title: 'Space', text: `₹ ${rent}` },
        { title: 'Carrying cost of a unit', text: `${rupees((p * pct) / 100)} + ₹ ${rent} = ${rupees(answer)}` },
      ],
      explanation: 'The cost of funds is often the largest part, although no store record shows it. The watchman’s pay does not change with the stock, so it is left out.',
      answer,
      errors: [
        err((p * (ins + loss)) / 100 + rent, 'Left out the cost of funds.', 'Money tied up in stock has to be borrowed, or could be used elsewhere.', true),
        err((p * pct) / 100, 'Left out the space.', 'It is paid for each unit kept.'),
        err(p + answer, 'Added the price.', 'The price is paid once, whether the unit is kept or used at once.'),
        err((p * (loss + k)) / 100 + rent, 'Left out the insurance.', 'It grows with the value held.'),
        err((p * k) / 100, 'Counted the cost of funds only.', 'Insurance, spoilage and space grow with the stock as well.'),
      ],
    };
  },
  check: (q) => {
    const [p, r] = amounts(q) as [number, number];
    return (p * percents(q).reduce((a, b) => a + b, 0)) / 100 + r;
  },
});

const shortageGain = figureTemplate({
  id: 'F25.gain-from-fewer-shortages',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [one, many] = rng.pick(PARTS);
    const f = pickCompany(rng);
    const price = rng.step(400, 1500, 100);
    const cost = (price * rng.pick([60, 70, 75, 80])) / 100;
    const [extra, lost] = [rng.step(100, 400, 50), rng.step(60, 300, 20)];
    const k = rng.pick([15, 18, 20, 25]);
    const keep = (extra * cost * k) / 100;
    const answer = lost * (price - cost) - keep;
    if (!whole(cost, keep) || answer < 2000) return null;
    return {
      text: `${f} sells a ${one} for ${rupees(price)} that it buys for ${rupees(cost)}. Each year it loses sales of ${lost} ${many} because its shelves are empty. ${extra} more ${many} of safety stock would prevent this. Keeping stock costs ${k}% of its cost a year. What would the company gain in a year?`,
      hints: ['What does a lost sale cost the company?', 'What does the extra stock cost each year?'],
      working: [
        { title: 'Contribution saved', text: `${lost} × (${rupees(price)} − ${rupees(cost)}) = ${rupees(lost * (price - cost))}` },
        { title: 'Cost of the extra stock', text: `${extra} × ${rupees(cost)} × ${k}% = ${rupees(keep)}` },
        { title: 'Gain', text: `${rupees(lost * (price - cost))} − ${rupees(keep)} = ${rupees(answer)}` },
      ],
      explanation: 'Safety stock is bought once and stays. Its yearly cost is the carrying cost, not its price.',
      answer,
      errors: [
        err(pos(lost * price - keep), 'Took the whole price of a lost sale.', `The company also saves the ${rupees(cost)} that it would have paid for the unit.`, true),
        err(lost * (price - cost), 'Left out the cost of the extra stock.', 'It has to be financed and kept all year.'),
        err(pos(lost * (price - cost) - (extra * price * k) / 100), 'Valued the extra stock at the selling price.', 'Stock ties up what was paid for it.'),
        err(pos(lost * (price - cost) - keep / 2), 'Took half of the safety stock.', 'It is meant to stay in store in full, unlike a lot that is used up.'),
        err(pos(lost * (price - cost) - 2 * keep), 'Charged the extra stock twice.', 'Its carrying cost comes once a year.'),
      ],
    };
  },
  check: (q) => {
    const [p, c] = amounts(q) as [number, number];
    return grab(q, /sales of (\d+)/) * (p - c) - (grab(q, /\. (\d+) more/) * c * percents(q)[0]!) / 100;
  },
});

// ---------------------------------------------------------------- c2: money in lots and safety stock

const tiedUp = figureTemplate({
  id: 'F25.money-in-lots-and-safety-stock',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [, many] = rng.pick(PARTS);
    const f = pickCompany(rng);
    const [lot, safe, p] = [rng.step(200, 1200, 100), rng.step(50, 400, 50), rng.step(80, 600, 20)];
    const answer = (lot / 2 + safe) * p;
    if (safe === lot / 2 || safe >= lot) return null;
    return {
      text: `${f} buys ${many} in lots of ${count(lot)} at ${rupees(p)} each, and keeps a safety stock of ${count(safe)}. How much money is tied up in ${many} on average?`,
      conventions: [EVEN],
      hints: ['What part of a lot is in store on average?', 'Does the safety stock go up and down?'],
      working: [
        { title: 'Average from the lots', text: `${count(lot)} ÷ 2 = ${count(lot / 2)}` },
        { title: 'With the safety stock', text: `${count(lot / 2)} + ${count(safe)} = ${count(lot / 2 + safe)}` },
        { title: 'Money tied up', text: `${count(lot / 2 + safe)} × ${rupees(p)} = ${rupees(answer)}` },
      ],
      explanation: `Stock moves between ${count(safe)} and ${count(lot + safe)}, so the average lies half way.`,
      answer,
      errors: [
        err((lot / 2) * p, 'Left out the safety stock.', 'It is always there and has been paid for.', true),
        err((lot + safe) * p, 'Took a full lot.', 'A lot is used up bit by bit, so half of it is there on average.'),
        err(((lot + safe) / 2) * p, 'Halved the safety stock too.', 'It is there in full all the time.'),
        err(safe * p, 'Counted only the safety stock.', `The lots add ${count(lot / 2)} units on average.`),
      ],
    };
  },
  check: (q) => {
    const s = grab(q, /safety stock of ([\d,]+)/);
    return ((s + s + grab(q, /lots of ([\d,]+)/)) / 2) * amounts(q)[0]!;
  },
});

const leadTime = figureTemplate({
  id: 'F25.cash-freed-by-a-surer-supplier',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [, many] = rng.pick(PARTS);
    const f = pickCompany(rng);
    const avg = rng.step(20, 80, 10);
    const max = avg + rng.pick([10, 20, 30]);
    const [n0, n1] = [rng.int(8, 12), rng.int(3, 6)];
    const [m0, m1] = [n0 + rng.int(3, 6), n1 + rng.int(1, 2)];
    const p = rng.step(50, 300, 25);
    const [s0, s1] = [max * m0 - avg * n0, max * m1 - avg * n1];
    const answer = (s0 - s1) * p;
    if (s1 <= 0) return null;
    return {
      text: `${f} uses ${avg} ${many} a day on average and ${max} at most. The table shows how long the present supplier and a new one take to deliver. Both charge ${rupees(p)} each. How much money would the change free from safety stock?`,
      tables: [table(['Supplier', 'Usual days', 'Most days'], [['Present', String(n0), String(m0)], ['New', String(n1), String(m1)]])],
      conventions: ['Safety stock = highest use × longest delivery time − average use × usual delivery time.'],
      hints: ['Work out the safety stock for each supplier.'],
      working: [
        { title: 'Safety stock now', text: `${max} × ${m0} − ${avg} × ${n0} = ${count(s0)}` },
        { title: 'With the new supplier', text: `${max} × ${m1} − ${avg} × ${n1} = ${count(s1)}` },
        { title: 'Money freed', text: `(${count(s0)} − ${count(s1)}) × ${rupees(p)} = ${rupees(answer)}` },
      ],
      explanation: 'A quick and steady supplier takes the place of stock. The money freed comes once, and its yearly cost is saved for good.',
      answer,
      errors: [
        err(max * (m0 - m1) * p, 'Compared the reorder levels.', 'Stock for usual use during delivery is not safety stock.', true),
        err(s1 * p, 'Gave the money in the new safety stock.', 'The question asks for the fall.'),
        err(s0 * p, 'Gave the money in the present safety stock.', 'The new supplier needs some safety stock as well.'),
        err(pos((max - avg) * (m0 - m1) * p), 'Counted the extra use only.', 'The longest delivery time also differs from the usual one.'),
        err(avg * (n0 - n1) * p, 'Used the average use and the usual days.', 'Safety stock covers the worst case.'),
      ],
    };
  },
  check: (q) => {
    const [a, m] = [grab(q, /uses (\d+)/), grab(q, /and (\d+) at most/)];
    const s = (r: number) => m * cellAt(q, r, 2) - a * cellAt(q, r, 1);
    return (s(0) - s(1)) * amounts(q)[0]!;
  },
});

const bestSafety = figureTemplate({
  id: 'F25.safety-stock-with-the-lowest-cost',
  conceptId: 'c2',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [one, many] = rng.pick(PARTS);
    const f = pickCompany(rng);
    const unit = rng.pick([50, 100]);
    const levels = [1, 2, 3, 4].map((i) => i * unit);
    const a = rng.step(120, 260, 10);
    const short = [a, a - rng.step(50, 90, 10), 0, 0];
    short[2] = Math.round((short[1]! * rng.pick([30, 40, 50])) / 1000) * 10;
    short[3] = Math.round((short[2] * rng.pick([20, 30, 50])) / 1000) * 10;
    const [loss, keep] = [rng.step(20, 80, 10), rng.step(10, 70, 5)];
    const total = levels.map((x, i) => x * keep + short[i]! * loss);
    const best = total.indexOf(Math.min(...total));
    const sorted = [...total].sort((x, y) => x - y);
    if (short[2] < 20 || sorted[1]! - sorted[0]! < 200) return null;
    const others = [0, 1, 2, 3].filter((i) => i !== best);
    const slip = levels.map((x, i) => (x * keep) / 2 + short[i]! * loss);
    const half = slip.indexOf(Math.min(...slip));
    const why = (i: number): [string, string] =>
      i === half ? ['Took half of the safety stock as held.', 'Safety stock is there in full all the time.']
        : i === 0 ? ['Looked only at the cost of keeping stock.', 'A small safety stock leads to more shortages, and they cost more.']
          : i === 3 ? ['Looked only at the shortages.', 'The last units of safety stock cost more than the shortages that they prevent.']
            : ['Chose a level near the cheapest.', 'Add both costs for each level and compare.'];
    const key = others.includes(half) ? half : others.includes(3) ? 3 : 0;
    return {
      text: `${f} compares four sizes of safety stock for its ${many}. Each unit short costs the company ₹ ${loss} in lost contribution. Keeping a ${one} for a year costs ₹ ${keep}. Which safety stock has the lowest yearly cost?`,
      tables: [table(['Safety stock (units)', 'Expected units short in a year'], levels.map((x, i) => [String(x), String(short[i])]))],
      hints: ['For each size, add the cost of keeping it and the cost of the shortages that remain.'],
      working: levels.map((x, i) => ({ title: `${x} units`, text: `${x} × ₹ ${keep} + ${short[i]} × ₹ ${loss} = ${rupees(total[i]!)}` })),
      explanation: `${levels[best]} units cost the least, at ${rupees(total[best]!)} a year. A step up pays only while it saves more in shortages than it costs to keep.`,
      answer: levels[best]!,
      errors: others.map((i) => err(levels[i]!, ...why(i), i === key ? true : undefined)),
    };
  },
  check: (q) => {
    const [loss, keep] = amounts(q) as [number, number];
    const t = [0, 1, 2, 3].map((i) => cellAt(q, i, 0) * keep + cellAt(q, i, 1) * loss);
    return cellAt(q, t.indexOf(Math.min(...t)), 0);
  },
});

// ---------------------------------------------------------------- c3: the economic lot, in money

interface Lot { many: string; one: string; need: number; order: number; price: number; k: number; store: number; keep: number; lot: number }
function lotCase(rng: Rng): Lot | null {
  const [one, many] = rng.pick(PARTS);
  const price = rng.step(100, 800, 50);
  const k = rng.pick([10, 12, 14, 15]);
  const store = rng.step(4, 40, 2);
  const keep = (price * k) / 100 + store;
  const lot = rng.step(100, 600, 50);
  const order = rng.pick([200, 250, 300, 400, 450, 500, 600, 750, 800, 900, 1000, 1200]);
  const need = (lot * lot * keep) / (2 * order);
  if (!whole(keep, need) || need % 50 !== 0 || need < 4 * lot || need > 40 * lot || need > 20_000) return null;
  return { one, many, need, order, price, k, store, keep, lot };
}
const lotText = (f: string, c: Lot) => `${f} needs ${count(c.need)} ${c.many} a year at ${rupees(c.price)} each. An order costs ${rupees(c.order)} to place and receive. Storing a ${c.one} for a year costs ₹ ${c.store}, and the money tied up in it costs ${c.k}% a year.`;
const LOT_NOTE = 'Orders bring in the economic order quantity. Stock is used evenly, and no safety stock is kept.';

const eoq = figureTemplate({
  id: 'F25.economic-lot-with-the-cost-of-funds',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const c = lotCase(rng);
    if (!c) return null;
    const funds = (c.price * c.k) / 100;
    const at = (h: number) => Math.sqrt((2 * c.need * c.order) / h);
    return {
      text: `${lotText(pickCompany(rng), c)} What is the economic order quantity?`,
      hints: ['What does it cost in all to keep one unit for a year?'],
      working: [
        { title: 'Keeping one unit', text: `${rupees(c.price)} × ${c.k}% + ₹ ${c.store} = ${rupees(c.keep)}` },
        { title: 'Economic order quantity', text: `√(2 × ${count(c.need)} × ${count(c.order)} ÷ ${count(c.keep)}) = √${count(c.lot ** 2)} = ${count(c.lot)}` },
      ],
      explanation: 'The cost of funds belongs to the carrying cost. Leave it out, and the lots come out too large.',
      answer: c.lot,
      errors: [
        err(at(c.store), 'Left out the cost of funds.', 'Money tied up in stock costs interest, or the return it could earn elsewhere.', true),
        err(at(funds), 'Left out the cost of storing.', 'Both parts grow with the stock.'),
        err(c.lot / Math.SQRT2, 'Left out the 2 in the formula.', 'Half a lot is in store on average.'),
        err(c.lot / 2, 'Gave the average stock.', 'The question asks for the size of an order.'),
        err(c.lot * Math.SQRT2, 'Put the 2 into the formula twice.', 'It stands there once, as half a lot is in store on average.'),
      ],
    };
  },
  check: (q) => {
    const [p, o, s] = amounts(q) as [number, number, number];
    return Math.sqrt((2 * grab(q, /needs ([\d,]+)/) * o) / ((p * percents(q)[0]!) / 100 + s));
  },
});

const eoqMoney = figureTemplate({
  id: 'F25.money-behind-the-economic-lot',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const c = lotCase(rng);
    if (!c) return null;
    const answer = (c.lot / 2) * c.price;
    return {
      text: `${lotText(pickCompany(rng), c)} The company orders in economic lots. How much money is tied up in these ${c.many} on average?`,
      conventions: [LOT_NOTE],
      hints: ['Find the carrying cost of a unit, and then the lot.', 'Half a lot is in store on average.'],
      working: [
        { title: 'Keeping one unit', text: `${rupees(c.price)} × ${c.k}% + ₹ ${c.store} = ${rupees(c.keep)}` },
        { title: 'Economic lot', text: `√(2 × ${count(c.need)} × ${count(c.order)} ÷ ${count(c.keep)}) = ${count(c.lot)}` },
        { title: 'Money tied up', text: `${count(c.lot)} ÷ 2 × ${rupees(c.price)} = ${rupees(answer)}` },
      ],
      explanation: `This is the sum that working capital has to provide for these ${c.many}. Their yearly use costs ${rupees(c.need * c.price)}, but only a small part of that is needed at any time.`,
      answer,
      errors: [
        err(answer * 2, 'Took a full lot.', 'A lot is used up bit by bit, so half of it is there on average.', true),
        err((Math.sqrt((2 * c.need * c.order) / ((c.price * c.k) / 100)) / 2) * c.price, 'Left out the cost of storing.', 'It is a part of the carrying cost.'),
        err((c.need / 12) * c.price, 'Took one month’s need.', 'The size of an order decides how much is in store.'),
        err(answer / Math.SQRT2, 'Left out the 2 in the formula.', 'The lot comes out too small without it.'),
        err((c.lot / 2) * c.keep, 'Multiplied by the carrying cost of a unit.', 'That gives the yearly cost of the stock, not the money in it.'),
      ],
    };
  },
  check: (q) => {
    const [p, o, s] = amounts(q) as [number, number, number];
    return (Math.sqrt((2 * grab(q, /needs ([\d,]+)/) * o) / ((p * percents(q)[0]!) / 100 + s)) * p) / 2;
  },
});

// ---------------------------------------------------------------- c4: quantity discounts

const moreMoney = figureTemplate({
  id: 'F25.extra-money-in-larger-lots',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [, many] = rng.pick(PARTS);
    const f = pickCompany(rng);
    const p = rng.step(100, 600, 50);
    const d = rng.pick([2, 4, 5, 6, 8, 10]);
    const [q0, q1] = [rng.step(200, 600, 100), rng.step(1000, 2400, 200)];
    const p1 = (p * (100 - d)) / 100;
    const answer = (q1 * p1) / 2 - (q0 * p) / 2;
    if (!whole(p1, answer)) return null;
    return {
      text: `${f} buys ${many} in lots of ${count(q0)} at ${rupees(p)} each. The supplier will take ${d}% off the price for lots of ${count(q1)}. How much more money would be tied up in stock on average if the company accepted?`,
      conventions: ['Stock is used evenly, and no safety stock is kept.'],
      hints: ['Work out the average stock in money for each size of lot.', 'Which price goes with the larger lot?'],
      working: [
        { title: 'Now', text: `${count(q0)} ÷ 2 × ${rupees(p)} = ${rupees((q0 * p) / 2)}` },
        { title: 'With the discount', text: `${count(q1)} ÷ 2 × ${rupees(p1)} = ${rupees((q1 * p1) / 2)}` },
        { title: 'More money', text: `${rupees((q1 * p1) / 2)} − ${rupees((q0 * p) / 2)} = ${rupees(answer)}` },
      ],
      explanation: 'The discount is earned on every unit bought in the year. The price for it is the yearly cost of this extra money, with more space and more risk.',
      answer,
      errors: [
        err(((q1 - q0) * p) / 2, 'Used the old price for the larger lot.', `The larger lot costs ${rupees(p1)} each.`, true),
        err(q1 * p1 - q0 * p, 'Took full lots.', 'Half a lot is in store on average.'),
        err(((q1 - q0) * p1) / 2, 'Used the new price for both lots.', `The present stock was bought at ${rupees(p)} each.`),
        err(pos((q1 * p1) / 2 - q0 * p), 'Took a full lot for the present stock.', 'Half a lot is in store on average, now as well.'),
        err(pos((q1 * p1) / 4 - (q0 * p) / 4), 'Halved the lots twice.', 'The average is half a lot, not a quarter.'),
        err((q1 * p1) / 2, 'Gave the whole stock with the discount.', 'The money already in stock has to come off.'),
      ],
    };
  },
  check: (q) => {
    const p = amounts(q)[0]!;
    return (grab(q, /for lots of ([\d,]+)/) * p * (1 - percents(q)[0]! / 100) - grab(q, /in lots of ([\d,]+)/) * p) / 2;
  },
});

interface Offer { many: string; need: number; p: number; q0: number; q1: number; order: number }
function offer(rng: Rng): Offer | null {
  const [, many] = rng.pick(PARTS);
  const need = rng.step(2400, 12_000, 1200);
  const n1 = rng.pick([2, 3, 4]);
  const n0 = n1 * rng.pick([2, 3, 4]);
  const [q0, q1] = [need / n0, need / n1];
  if (!whole(q0 / 2, q1 / 2)) return null;
  return { many, need, p: rng.step(100, 400, 20), q0, q1, order: rng.step(400, 1500, 100) };
}

const leastDiscount = figureTemplate({
  id: 'F25.least-discount-worth-taking',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const o = offer(rng);
    if (!o) return null;
    const keep = rng.step(12, 60, 2);
    const [more, less] = [((o.q1 - o.q0) / 2) * keep, (o.need / o.q0 - o.need / o.q1) * o.order];
    const answer = more - less;
    if (answer < 2000) return null;
    return {
      text: `${pickCompany(rng)} uses ${count(o.need)} ${o.many} a year and buys them in lots of ${count(o.q0)}. A supplier would like it to buy lots of ${count(o.q1)}. An order costs ${rupees(o.order)}, and keeping one unit for a year costs ₹ ${keep} at any price. How much must the company save on the price in a year, at the least, to be no worse off with the larger lots?`,
      conventions: ['Stock is used evenly, and no safety stock is kept.'],
      hints: ['By how much does the carrying cost rise?', 'By how much do the ordering costs fall?'],
      working: [
        { title: 'More carrying cost', text: `(${count(o.q1)} − ${count(o.q0)}) ÷ 2 × ₹ ${keep} = ${rupees(more)}` },
        { title: 'Less ordering cost', text: `(${o.need / o.q0} − ${o.need / o.q1}) orders × ${rupees(o.order)} = ${rupees(less)}` },
        { title: 'Saving needed', text: `${rupees(more)} − ${rupees(less)} = ${rupees(answer)}` },
      ],
      explanation: `Spread over ${count(o.need)} units, that is about ₹ ${toDecimals(answer / o.need, 2)} a unit. A smaller discount than this should be refused.`,
      answer,
      errors: [
        err(more, 'Left out the fall in ordering costs.', 'Fewer orders are placed with larger lots.', true),
        err(2 * more - less, 'Took full lots.', 'Half a lot is in store on average.'),
        err(more + less, 'Added the ordering costs saved.', 'They speak for the larger lots, so less discount is needed.'),
        err(less, 'Gave the fall in ordering costs.', 'The rise in carrying cost is larger, and the discount has to cover the difference.'),
        err(pos(more - (o.need / o.q0) * o.order), 'Took all ordering costs as saved.', `${o.need / o.q1} orders are still placed.`),
      ],
    };
  },
  check: (q) => {
    const [o, k] = amounts(q) as [number, number];
    const [n, a, b] = [grab(q, /uses ([\d,]+)/), grab(q, /them in lots of ([\d,]+)/), grab(q, /buy lots of ([\d,]+)/)];
    const cost = (x: number) => (n / x) * o + (x / 2) * k;
    return cost(b) - cost(a);
  },
});

const discountNet = figureTemplate({
  id: 'F25.net-gain-from-a-bulk-offer',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const o = offer(rng);
    if (!o) return null;
    const d = rng.pick([3, 4, 5, 6]);
    const k = rng.pick([10, 12, 15]);
    const rent = rng.step(5000, 20_000, 1000);
    const p1 = (o.p * (100 - d)) / 100;
    const off = (o.need * o.p * d) / 100;
    const less = (o.need / o.q0 - o.need / o.q1) * o.order;
    const [i0, i1] = [((o.q0 / 2) * o.p * k) / 100, ((o.q1 / 2) * p1 * k) / 100];
    const answer = off + less - (i1 - i0) - rent;
    if (!whole(off, i0, i1, answer) || answer < 3000) return null;
    return {
      text: `${pickCompany(rng)} uses ${count(o.need)} ${o.many} a year at ${rupees(o.p)} each, bought in lots of ${count(o.q0)}. For lots of ${count(o.q1)}, a supplier offers ${d}% off. An order costs ${rupees(o.order)}. Money in stock costs ${k}% a year, and the larger lots need a shed at a rent of ${rupees(rent)} a year. What is the net gain in a year from the offer?`,
      conventions: ['Stock is used evenly, no safety stock is kept, and there are no other costs of keeping stock.'],
      hints: ['Two things are saved, and two cost more.'],
      working: [
        { title: 'Discount', text: `${count(o.need)} × ${rupees(o.p)} × ${d}% = ${rupees(off)}` },
        { title: 'Fewer orders', text: `(${o.need / o.q0} − ${o.need / o.q1}) × ${rupees(o.order)} = ${rupees(less)}` },
        { title: 'More cost of funds', text: `(${count(o.q1 / 2)} × ₹ ${toDecimals(p1, 2)} − ${count(o.q0 / 2)} × ${rupees(o.p)}) × ${k}% = ${rupees(i1 - i0)}` },
        { title: 'Net gain', text: `${rupees(off)} + ${rupees(less)} − ${rupees(i1 - i0)} − ${rupees(rent)} = ${rupees(answer)}` },
      ],
      explanation: 'The offer pays, as the discount on the whole year’s need is more than the cost of the extra money and space.',
      answer,
      errors: [
        err(answer + rent, 'Left out the rent of the shed.', 'It is paid only because of the larger lots.', true),
        err(answer - less, 'Left out the orders saved.', 'Fewer orders are placed with larger lots.'),
        err(answer + (i1 - i0), 'Left out the cost of the extra money in stock.', `It costs ${k}% a year.`),
        err(pos(answer - (i1 - i0)), 'Took full lots for the cost of funds.', 'Half a lot is in store on average.'),
        err(off, 'Looked at the discount only.', 'The larger lots change the other costs as well.'),
      ],
    };
  },
  check: (q) => {
    const [p, o, r] = amounts(q) as [number, number, number];
    const [n, a, b] = [grab(q, /uses ([\d,]+)/), grab(q, /in lots of ([\d,]+)/), grab(q, /For lots of ([\d,]+)/)];
    const [d, k] = percents(q) as [number, number];
    const cost = (x: number, y: number) => n * y + (n / x) * o + (((x / 2) * y) / 100) * k;
    return cost(a, p) - cost(b, p * (1 - d / 100)) - r;
  },
});

// ---------------------------------------------------------------- c5: which items deserve care

const firstItem = computedTextTemplate({
  id: 'F25.item-that-ties-up-most',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const f = pickCompany(rng);
    const names = rng.shuffle(['Copper wire', 'Label rolls', 'Valves', 'Brackets', 'Steel strips', 'Paint', 'Gaskets']).slice(0, 5);
    const rows = names.map(() => ({ n: rng.step(200, 9000, 100), p: rng.step(4, 400, 4) }));
    const v = rows.map((r) => r.n * r.p);
    const at = (xs: number[], pick: (...n: number[]) => number) => xs.indexOf(pick(...xs));
    const best = at(v, Math.max);
    const [many, dear] = [at(rows.map((r) => r.n), Math.max), at(rows.map((r) => r.p), Math.max)];
    const sorted = [...v].sort((a, b) => b - a);
    const second = v.indexOf(sorted[1]!);
    if (new Set([best, many, dear]).size < 3 || sorted[1]! > 0.85 * sorted[0]! || new Set(v).size < 5) return null;
    const rest = [second, 0, 1, 2, 3, 4].find((i) => ![best, many, dear].includes(i))!;
    return {
      text: `The table shows five items that ${f} uses in a year. It can watch only one of them closely, and wants to begin with the one in which most money is spent. Which item is it?`,
      tables: [table(['Item', 'Units a year', 'Price of a unit'], names.map((x, i) => [x, count(rows[i]!.n), rupees(rows[i]!.p)]))],
      hints: ['Neither the price nor the number alone tells you.'],
      working: names.map((x, i) => ({ title: x, text: `${count(rows[i]!.n)} × ${rupees(rows[i]!.p)} = ${rupees(v[i]!)}` })),
      explanation: `${names[best]!}, with ${rupees(v[best]!)} a year. Analysis by yearly value, as in ABC, ranks items this way.`,
      correct: names[best]!,
      errors: [
        err(names[dear]!, 'Went by the price.', 'A dear item of which little is used may cost less in a year.', true),
        err(names[many]!, 'Went by the number of units.', 'Many cheap units may cost less in all.'),
        err(names[rest]!, 'Judged price and units at a glance.', 'Multiply units by price for each item and compare.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables![0]!.rows;
    const v = rows.map((_, i) => cellAt(q, i, 1) * cellAt(q, i, 2));
    return rows[v.indexOf(Math.max(...v))]![0]!;
  },
});

const selective = figureTemplate({
  id: 'F25.saving-from-selective-control',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const [a, c] = [rng.step(60, 150, 6) * L, rng.step(6, 18, 6) * L];
    const now = rng.pick([2, 3]);
    const [a1, c1] = [now - rng.pick([0.5, 1, 1.5]), now + rng.pick([1, 2, 3])];
    const k = rng.pick([15, 18, 20]);
    const [freed, more] = [(a * (now - a1)) / 12, (c * (c1 - now)) / 12];
    const answer = ((freed - more) * k) / 100;
    if (!whole(freed, more, answer) || answer < 5000) return null;
    const m = (x: number) => (x === 0.5 ? 'half a month' : x === 1 ? '1 month' : `${x % 1 ? `${Math.floor(x)}½` : x} months`);
    return {
      text: `${f} holds ${now} months’ need of every material. In a year it uses class A items worth ${rupees(a)} and class C items worth ${rupees(c)}. It plans to hold ${m(a1)} of class A and ${m(c1)} of class C. Keeping stock costs ${k}% of its value a year. What will it save in a year?`,
      hints: ['By how much does the stock of each class change?'],
      working: [
        { title: 'Class A falls', text: `${rupees(a)} × (${now} − ${a1}) ÷ 12 = ${rupees(freed)}` },
        { title: 'Class C rises', text: `${rupees(c)} × (${c1} − ${now}) ÷ 12 = ${rupees(more)}` },
        { title: 'Saving', text: `(${rupees(freed)} − ${rupees(more)}) × ${k}% = ${rupees(answer)}` },
      ],
      explanation: 'A little less of the few dear items frees far more money than a good deal more of the many cheap ones takes up. And class C hardly needs any attention any more.',
      answer,
      errors: [
        err((freed * k) / 100, 'Left out the larger stock of class C.', 'It ties up some more money.', true),
        err(((freed + more) * k) / 100, 'Took the change of class C as a saving.', 'Its stock rises.'),
        err(freed - more, 'Gave the money freed.', 'It is freed once. The yearly saving is its carrying cost.'),
        err(((a * a1 + c * c1) * k) / 1200, 'Gave the cost of the stock that stays.', 'The question asks for the saving.'),
        err(pos(((freed - 2 * more) * k) / 100), 'Counted the rise of class C twice.', 'Its stock rises once.'),
      ],
    };
  },
  check: (q) => {
    const [a, c] = amounts(q) as [number, number];
    const num = (t: string) => (/half/.test(t) ? 0.5 : Number(/\d/.exec(t)![0]) + (t.includes('½') ? 0.5 : 0));
    const now = grab(q, /holds (\d+) months/);
    const [, a1, c1] = /to hold (.+?) of class A and (.+?) of class C/.exec(q.prompt.text)!;
    return ((a * (now - num(a1!)) + c * (now - num(c1!))) * percents(q)[0]!) / 1200;
  },
});

const deadStock = figureTemplate({
  id: 'F25.sell-dead-stock-now-or-later',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const book = rng.step(3, 9, 0.5) * L;
    const now = Math.round((book * rng.pick([40, 50, 60])) / 1_00_000) * 1000;
    const later = now + rng.step(2, 10, 1) * 1000;
    const [k, rent] = [rng.pick([10, 12, 15]), rng.step(6000, 24_000, 2000)];
    const gain = (now * k) / 100;
    const answer = now + gain + rent - later;
    if (!whole(gain) || answer < 5000) return null;
    return {
      text: `Spare parts that cost ${f} ${rupees(book)} have not moved for three years. A dealer would pay ${rupees(now)} for them today. The storekeeper wants to wait a year, when they may fetch ${rupees(later)}. Until then they take up space rented for ${rupees(rent)} a year. Money can be used to repay a loan at ${k}% a year. How much better off will the company be in a year’s time if it sells today?`,
      conventions: ['The rent is paid at the end of the year, and can be ended today.'],
      hints: ['What will today’s price have grown to in a year?', 'What else is saved?'],
      working: [
        { title: 'Sell today', text: `${rupees(now)} + interest saved of ${rupees(gain)} + rent saved of ${rupees(rent)} = ${rupees(now + gain + rent)}` },
        { title: 'Wait', text: rupees(later) },
        { title: 'Better off by', text: `${rupees(now + gain + rent)} − ${rupees(later)} = ${rupees(answer)}` },
      ],
      explanation: `The ${rupees(book)} that was paid is gone either way, so it plays no part. Stock that does not move costs money each year.`,
      answer,
      errors: [
        err(pos(now + rent - later), 'Left out the interest on the money.', 'Cash today repays a loan for the whole year.', true),
        err(pos(now + gain - later), 'Left out the rent.', 'It ends if the parts are sold.'),
        err(gain + rent, 'Left out the higher price next year.', `Waiting brings ${rupees(later - now)} more for the parts.`),
        err(answer + 2 * (later - now), 'Added the higher price of next year.', 'It speaks for waiting.'),
        err(answer + (book * k) / 100 - gain, 'Took interest on what the parts cost.', 'Only the money that comes in can earn interest.'),
      ],
    };
  },
  check: (q) => {
    const [, n, l, r] = amounts(q) as [number, number, number, number];
    return n * (1 + percents(q)[0]! / 100) - (l - r);
  },
});

// ---------------------------------------------------------------- c6: turnover and the bank loan

const daysCost = figureTemplate({
  id: 'F25.interest-behind-days-of-stock',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const cost = rng.step(36, 180, 12) * L;
    const [d, k] = [rng.pick([30, 45, 60, 72, 75, 90]), rng.pick([9, 10, 12, 15])];
    const stock = (cost * d) / 360;
    const answer = (stock * k) / 100;
    if (!whole(stock, answer)) return null;
    return {
      text: `Cost of goods sold by ${f} is ${rupees(cost)} a year. Its stock lasts for ${d} days on average and is financed by a bank at ${k}% a year. What interest does this stock cause in a year?`,
      conventions: [Y360],
      hints: ['How much money lies in the stock?'],
      working: [
        { title: 'Average stock', text: `${rupees(cost)} × ${d} ÷ 360 = ${rupees(stock)}` },
        { title: 'Interest', text: `${rupees(stock)} × ${k}% = ${rupees(answer)}` },
      ],
      explanation: `Each day of stock ties up ${rupees(cost / 360)}. It also takes space, insurance and care, which come on top of the interest.`,
      answer,
      errors: [
        err((cost * k) / 100, 'Took interest on the yearly cost.', `Only ${d} days of it lie in stock at any time.`, true),
        err((stock * k * d) / 36_000, `Took interest for ${d} days.`, 'As goods leave, others take their place, so the money is tied up all year.'),
        err((((cost * 30) / 360) * k) / 100, 'Took one month of stock.', `The stock lasts for ${d} days.`),
        err((answer * 360) / 300, 'Took a year of 300 days.', 'The question gives a year of 360 days.'),
        err(((cost - stock) * k) / 100, 'Took interest on the goods that were sold.', 'Money is tied up in those that are still there.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0]! / 360) * grab(q, /for (\d+) days/) * (percents(q)[0]! / 100),
});

const faster = figureTemplate({
  id: 'F25.cash-freed-by-faster-turnover',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const cost = rng.step(60, 240, 12) * L;
    const t0 = rng.pick([3, 4, 5, 6]);
    const t1 = t0 + rng.pick([1, 2, 3, 4]);
    const m = rng.pick([20, 25]);
    const sales = (cost * 100) / (100 - m);
    const answer = cost / t0 - cost / t1;
    if (!whole(sales, cost / t0, cost / t1)) return null;
    return {
      text: `${f} has sales of ${rupees(sales)} a year with a gross profit of ${m}% of sales. It turns its stock over ${t0} times a year. How much cash would be freed if it turned the stock over ${t1} times?`,
      conventions: ['Stock turnover = cost of goods sold ÷ average stock.'],
      hints: ['Is stock held at cost or at the selling price?', 'What stock goes with each turnover?'],
      working: [
        { title: 'Cost of goods sold', text: `${rupees(sales)} × ${100 - m}% = ${rupees(cost)}` },
        { title: 'Stock now', text: `${rupees(cost)} ÷ ${t0} = ${rupees(cost / t0)}` },
        { title: 'Stock then', text: `${rupees(cost)} ÷ ${t1} = ${rupees(cost / t1)}` },
        { title: 'Cash freed', text: `${rupees(cost / t0)} − ${rupees(cost / t1)} = ${rupees(answer)}` },
      ],
      explanation: 'The same sales are made with less money in stock. The first steps up in turnover free the most.',
      answer,
      errors: [
        err(sales / t0 - sales / t1, 'Worked with sales.', 'Stock is held at cost, so the turnover rests on cost of goods sold.', true),
        err(cost / t1, 'Gave the stock that remains.', 'The question asks for the fall.'),
        err(cost / t0, 'Gave the stock of today.', 'Some stock is still needed.'),
        err(cost / t0 / t1, 'Divided the present stock by the new turnover.', 'The cost of goods sold is divided by it.'),
        err((cost * m) / 100 / t0, 'Took the gross profit share of the stock.', 'Profit is not the reason why less stock is needed.'),
      ],
    };
  },
  check: (q) => {
    const c = amounts(q)[0]! * (1 - percents(q)[0]! / 100);
    return c * (1 / grab(q, /over (\d+) times a year/) - 1 / grab(q, /over (\d+) times\?/));
  },
});

const plan = figureTemplate({
  id: 'F25.yearly-gain-from-shorter-holding',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const flow = [rng.step(36, 90, 9) * L];
    flow.push(flow[0]! + rng.step(18, 54, 9) * L);
    flow.push(flow[1]! + rng.step(9, 27, 9) * L);
    const now = [rng.pick([50, 60]), rng.pick([16, 20]), rng.pick([40, 45])];
    const cut = [rng.pick([10, 15, 20]), rng.pick([4, 6, 8]), rng.pick([5, 10, 15])];
    const k = rng.pick([10, 12, 15]);
    const cost = rng.step(20_000, 80_000, 5000);
    const freed = flow.map((x, i) => (x * cut[i]!) / 360);
    const all = freed.reduce((a, b) => a + b, 0);
    const answer = (all * k) / 100 - cost;
    if (!whole(...freed, (all * k) / 100) || answer < 8000) return null;
    const names = ['Raw material', 'Work in progress', 'Finished goods'];
    const months = (all * k) / 100;
    return {
      text: `${f} wants to cut the days for which it holds stock, as shown. A planning system for this costs ${rupees(cost)} a year. The money freed will repay a loan at ${k}% a year. What will the company gain in a year?`,
      tables: [table(['Stock', 'Yearly cost passing through', 'Days now', 'Days planned'], names.map((x, i) => [x, rupees(flow[i]!), String(now[i]), String(now[i]! - cut[i]!)]))],
      conventions: [Y360],
      hints: ['For each kind of stock: yearly cost ÷ 360 × days saved.', 'The money is freed once. What comes every year?'],
      working: [
        ...names.map((x, i) => ({ title: x, text: `${rupees(flow[i]!)} × ${cut[i]} ÷ 360 = ${rupees(freed[i]!)}` })),
        { title: 'Interest saved', text: `${rupees(all)} × ${k}% = ${rupees(months)}` },
        { title: 'Yearly gain', text: `${rupees(months)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `The loan falls by ${rupees(all)} at once and stays lower. Each kind of stock is measured on its own yearly cost, as each carries more cost than the one before.`,
      answer,
      errors: [
        err(months, 'Left out the cost of the system.', 'It is paid every year.', true),
        err(all - cost, 'Took the money freed for a yearly gain.', 'It is freed once. Each year brings only the interest on it.'),
        err(pos((((flow[0]! * (cut[0]! + cut[1]! + cut[2]!)) / 360) * k) / 100 - cost), 'Measured all days on the cost of raw material.', 'Each kind of stock has its own yearly cost.'),
        err((((flow[2]! * (cut[0]! + cut[1]! + cut[2]!)) / 360) * k) / 100 - cost, 'Measured all days on the cost of finished goods.', 'Each kind of stock has its own yearly cost.'),
        err(pos(((freed[0]! + freed[2]!) * k) / 100 - cost), 'Left out work in progress.', 'It ties up money too.'),
      ],
    };
  },
  check: (q) => {
    const [cost] = amounts(q) as [number];
    return ([0, 1, 2].reduce((s, i) => s + (cellAt(q, i, 1) / 360) * (cellAt(q, i, 2) - cellAt(q, i, 3)), 0) * percents(q)[0]!) / 100 - cost;
  },
});

// ---------------------------------------------------------------- c7: just in time

const jit = figureTemplate({
  id: 'F25.net-saving-from-just-in-time',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickCompany(rng);
    const [s0, s1] = [rng.step(20, 60, 5) * L, rng.step(2, 8, 1) * L];
    const k = rng.pick([18, 20, 22, 25]);
    const buys = rng.step(100, 300, 50) * L;
    const up = rng.pick([0.5, 1]);
    const trips = rng.step(40_000, 2_00_000, 20_000);
    const [save, dearer] = [((s0 - s1) * k) / 100, (buys * up) / 100];
    const answer = save - dearer - trips;
    if (answer < 40_000) return null;
    return {
      text: `${f} buys material for ${rupees(buys)} a year and holds ${rupees(s0)} of it in stock on average. With daily deliveries, stock would fall to ${rupees(s1)}. The supplier would raise its price by ${up}%, and extra transport would cost ${rupees(trips)} a year. Keeping stock costs ${k}% of its value a year. What would the company save in a year?`,
      conventions: ['The higher price has no effect on the average stock given.'],
      hints: ['What is saved on the stock, and what is paid more for the deliveries?'],
      working: [
        { title: 'Carrying cost saved', text: `(${rupees(s0)} − ${rupees(s1)}) × ${k}% = ${rupees(save)}` },
        { title: 'Higher price', text: `${rupees(buys)} × ${up}% = ${rupees(dearer)}` },
        { title: 'Net saving', text: `${rupees(save)} − ${rupees(dearer)} − ${rupees(trips)} = ${rupees(answer)}` },
      ],
      explanation: 'On top of this, less stock shows up poor quality and bad planning sooner. Against it stands the risk that one late lorry stops the works.',
      answer,
      errors: [
        err(save - trips, 'Left out the higher price.', 'It is paid on all the material of the year.', true),
        err(pos(save - (s1 * up) / 100 - trips), 'Took the higher price on the stock only.', 'It is paid on every purchase of the year.'),
        err(pos((s0 * k) / 100 - dearer - trips), 'Took the whole stock as gone.', `${rupees(s1)} will still be held.`),
        err(save, 'Gave the carrying cost saved.', 'The deliveries make the material dearer.'),
        err(pos(answer - trips), 'Took off the transport twice.', 'It is paid once a year.'),
      ],
    };
  },
  check: (q) => {
    const [b, s0, s1, t] = amounts(q) as [number, number, number, number];
    const [u, k] = percents(q) as [number, number];
    return (s0 * k - s1 * k - b * u) / 100 - t;
  },
});

export const figureTemplates: Template[] = [
  carryUnit, shortageGain, tiedUp, leadTime, bestSafety, eoq, eoqMoney, moreMoney, leastDiscount, discountNet, firstItem, selective, deadStock, daysCost, faster, plan, jit,
].map((t) => twoMarks(t));
