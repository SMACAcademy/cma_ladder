/** C07 figure templates on order size, quantity discounts and selective control. */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { eoq, planCost } from '@/engine/costing/material';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, readNumber, rupees, sum } from './costing.shared';
import { twoMarks } from './C10.shared';
import { DAYS, EVEN_USE, orderCase, pickItem } from './C07.shared';

const WHOLE = 'Order sizes are rounded to the nearest whole number.';
const plan = (demand: number, lot: number, perOrder: number, price: number, carryPct: number) => planCost({ demand, lot, perOrder, price, carryPct });

// ---------------------------------------------------------------- c4

const simpleEoq = figureTemplate({
  id: 'C07.economic-order-quantity', conceptId: 'c4', difficulty: 'easy', format: COUNT,
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), orderCase(rng)];
    if (!c) return null;
    return {
      text: `${f} uses ${count(c.demand)} ${i.many} of ${i.name} a year. Each order costs ${rupees(c.perOrder)} to place and receive, and keeping one ${i.one} in stock for a year costs ${rupees(c.carry)}. What is the economic order quantity?`,
      conventions: [EVEN_USE, WHOLE],
      hints: ['Two times the yearly demand, times the cost per order, over the carrying cost. What is left to do?'],
      working: [
        { title: 'Under the root', text: `2 × ${count(c.demand)} × ${rupees(c.perOrder)} ÷ ${rupees(c.carry)} = ${count(c.lot ** 2)}` },
        { title: 'Square root', text: `√${count(c.lot ** 2)} = ${count(c.lot)} ${i.many}` },
      ],
      explanation: `At ${count(c.lot)} ${i.many} an order, a year’s ordering cost equals a year’s carrying cost, and their total is at its lowest.`,
      answer: eoq(c.demand, c.perOrder, c.carry),
      errors: [
        err(c.lot / Math.SQRT2, 'Left out the 2 in the formula.', 'The 2 is there because the average stock is half an order.', true),
        err(c.lot * Math.SQRT2, 'Halved the carrying cost before using it.', 'The formula already allows for an average stock of half an order.'),
        err(c.lot / 2, 'Halved the result.', 'Half an order is the average stock, not the order size.'),
        err(c.lot * 2, 'Doubled the result.', 'The root gives the order size itself.'),
        err(c.orders, 'Gave the number of orders in a year.', 'Demand divided by the order size gives orders; the question asks for the size.'),
        err(Math.sqrt((2 * c.demand * c.carry) / c.perOrder), 'Exchanged the ordering cost and the carrying cost.', 'A dear order calls for bigger lots, so the ordering cost goes on top.'),
      ],
    };
  },
  check: (q) => Math.sqrt((2 * grab(q, /uses ([\d,]+)/) * (amounts(q)[0] ?? NaN)) / (amounts(q)[1] ?? NaN)),
});

const eoqFromPrice = figureTemplate({
  id: 'C07.eoq-from-price-and-rate', conceptId: 'c4', difficulty: 'medium', format: COUNT,
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), orderCase(rng, (x) => x.demand % 12 === 0)];
    if (!c) return null;
    return {
      text: `${f} uses ${count(c.demand / 12)} ${i.many} of ${i.name} a month and pays ${rupees(c.price)} a ${i.one}. An order costs ${rupees(c.perOrder)} to place. Carrying stock costs ${c.rate}% of its value a year. How many ${i.many} should be bought in each order to keep the total cost lowest?`,
      conventions: [EVEN_USE, WHOLE],
      hints: ['Demand and carrying cost must cover the same length of time.', 'What does it cost to keep one unit for a year?'],
      working: [
        { title: 'Yearly demand', text: `${count(c.demand / 12)} × 12 = ${count(c.demand)} ${i.many}` },
        { title: 'Carrying cost', text: `${c.rate}% of ${rupees(c.price)} = ${rupees(c.carry)} a ${i.one} a year` },
        { title: 'Order size', text: `√(2 × ${count(c.demand)} × ${c.perOrder} ÷ ${c.carry}) = √${count(c.lot ** 2)} = ${count(c.lot)} ${i.many}` },
      ],
      explanation: `The economic order quantity is ${count(c.lot)} ${i.many}, bought ${c.orders} times a year.`,
      answer: eoq(c.demand, c.perOrder, c.carry),
      errors: [
        err(c.lot / Math.sqrt(12), 'Used the monthly demand with a yearly carrying cost.', 'The carrying rate is for a year, so the demand must be for a year too.', true),
        err(c.lot / Math.SQRT2, 'Left out the 2 in the formula.', 'The 2 is there because the average stock is half an order.'),
        err(c.lot * Math.SQRT2, 'Halved the carrying cost before using it.', 'The formula already allows for an average stock of half an order.'),
        err(c.lot * Math.sqrt(c.carry / c.price), 'Used the price as the carrying cost.', 'Only the stated percentage of the price is spent on keeping a unit for a year.'),
        err(c.lot * 2, 'Doubled the result.', 'The root gives the order size itself.'),
      ],
    };
  },
  check: (q) => Math.sqrt((2 * 12 * grab(q, /uses ([\d,]+)/) * (amounts(q)[1] ?? NaN) * 100) / ((amounts(q)[0] ?? NaN) * (percents(q)[0] ?? NaN))),
});

const costAtEoq = figureTemplate({
  id: 'C07.ordering-and-carrying-cost', conceptId: 'c4', difficulty: 'medium', format: RUPEES,
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), orderCase(rng)];
    if (!c) return null;
    const r = plan(c.demand, c.lot, c.perOrder, c.price, c.rate);
    return {
      text: `${f} needs ${count(c.demand)} ${i.many} of ${i.name} a year, bought in economic lots of ${count(c.lot)}. An order costs ${rupees(c.perOrder)}, a ${i.one} costs ${rupees(c.price)}, and carrying cost is ${c.rate}% of the value of stock a year. What do ordering and carrying cost together in a year?`,
      conventions: [EVEN_USE, 'The price paid for the material itself is left out.'],
      hints: ['How many orders are placed?', 'How much stock is held on an average day?'],
      working: [
        { title: 'Ordering', text: `${count(c.demand)} ÷ ${count(c.lot)} = ${c.orders} orders × ${rupees(c.perOrder)} = ${rupees(r.ordering)}` },
        { title: 'Carrying', text: `${count(c.lot)} ÷ 2 × ${rupees(c.price)} × ${c.rate}% = ${rupees(r.carrying)}` },
        { title: 'Together', text: `${rupees(r.ordering)} + ${rupees(r.carrying)} = ${rupees(r.ordering + r.carrying)}` },
      ],
      explanation: `At the economic lot the two costs are equal, ${rupees(r.ordering)} each, and make ${rupees(r.ordering + r.carrying)} together.`,
      answer: r.ordering + r.carrying,
      errors: [
        err(r.ordering + 2 * r.carrying, 'Charged carrying cost on a whole lot.', 'Stock falls evenly from a full lot to nothing, so on average half a lot is held.', true),
        err(r.ordering, 'Took one of the two costs only.', 'Both are paid: at the economic lot they are equal, so the total is twice either of them.'),
        err(r.ordering - c.perOrder + r.carrying, 'Counted one order too few.', 'Every lot used in the year has to be ordered, the first one included.'),
        err(r.ordering + r.carrying / 2, 'Halved the average stock again.', 'Half a lot is already the average stock.'),
        err(2 * r.ordering + 2 * r.carrying, 'Doubled both costs.', 'Each cost is counted once for the year.'),
      ],
    };
  },
  check(q) {
    const [perOrder = NaN, price = NaN] = amounts(q);
    const lot = grab(q, /lots of ([\d,]+)/);
    return (grab(q, /needs ([\d,]+)/) / lot) * perOrder + (lot * price * (percents(q)[0] ?? NaN)) / 200;
  },
});

const savingFromEoq = figureTemplate({
  id: 'C07.saving-from-economic-lots', conceptId: 'c4', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const times = rng.pick([3, 4, 5]);
    const c = orderCase(rng, (x) => x.orders % times === 0 && x.orders / times >= 2);
    if (!c) return null;
    const now = plan(c.demand, c.lot * times, c.perOrder, c.price, c.rate);
    const best = plan(c.demand, c.lot, c.perOrder, c.price, c.rate);
    const saving = now.total - best.total;
    return {
      text: `${f} buys its yearly need of ${count(c.demand)} ${i.many} of ${i.name} in ${now.orders} equal lots. The price is ${rupees(c.price)} a ${i.one}, an order costs ${rupees(c.perOrder)}, and carrying cost is ${c.rate}% of the value of stock a year. How much would it save in a year by buying in economic lots?`,
      conventions: [EVEN_USE],
      hints: ['Find the economic order quantity, then cost both plans.', 'The price is the same in both plans, so only two costs differ.'],
      working: [
        { title: 'Economic lot', text: `√(2 × ${count(c.demand)} × ${c.perOrder} ÷ ${c.carry}) = ${count(c.lot)} ${i.many}, so ${c.orders} orders` },
        { title: 'Cost now', text: `${now.orders} × ${rupees(c.perOrder)} + ${count(c.lot * times)} ÷ 2 × ${rupees(c.carry)} = ${rupees(now.ordering + now.carrying)}` },
        { title: 'Cost with economic lots', text: `${c.orders} × ${rupees(c.perOrder)} + ${count(c.lot)} ÷ 2 × ${rupees(c.carry)} = ${rupees(best.ordering + best.carrying)}` },
        { title: 'Saving', text: `${rupees(now.ordering + now.carrying)} − ${rupees(best.ordering + best.carrying)} = ${rupees(saving)}` },
      ],
      explanation: `Smaller lots add ${rupees(best.ordering - now.ordering)} to ordering but cut ${rupees(now.carrying - best.carrying)} from carrying, a saving of ${rupees(saving)}.`,
      answer: saving,
      errors: [
        err(now.carrying - best.carrying, 'Counted only the fall in carrying cost.', 'More orders are placed, and their extra cost comes off the saving.', true),
        err(2 * now.carrying + now.ordering - 2 * best.carrying - best.ordering, 'Charged carrying cost on whole lots.', 'On average half a lot is in stock.'),
        err(best.ordering - now.ordering, 'Took the rise in ordering cost as the saving.', 'That is an added cost. The saving is what is left after it.'),
        err(now.ordering + now.carrying, 'Gave the whole ordering and carrying cost of today.', 'These costs do not vanish with economic lots; they only fall.'),
        err(best.ordering + best.carrying, 'Gave the cost of the new plan.', 'The saving is the difference between the two plans.'),
      ],
    };
  },
  check(q) {
    const [price = NaN, perOrder = NaN] = amounts(q);
    const need = grab(q, /need of ([\d,]+)/);
    const orders = grab(q, /in (\d+) equal/);
    const carry = (price * (percents(q)[0] ?? NaN)) / 100;
    return orders * perOrder + (need / orders / 2) * carry - Math.sqrt(2 * need * perOrder * carry);
  },
});

const gap = figureTemplate({
  id: 'C07.days-between-orders', conceptId: 'c4', difficulty: 'easy', format: DAYS,
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), orderCase(rng, (x) => 360 % x.orders === 0 && x.orders >= 5)];
    if (!c) return null;
    const days = 360 / c.orders;
    return {
      text: `${f} needs ${count(c.demand)} ${i.many} of ${i.name} a year. Its economic order quantity is ${count(c.lot)} ${i.many}. How many days pass between one order and the next?`,
      conventions: [EVEN_USE, 'Take a year of 360 days.'],
      hints: ['How many orders are placed in the year?'],
      working: [
        { title: 'Orders a year', text: `${count(c.demand)} ÷ ${count(c.lot)} = ${c.orders}` },
        { title: 'Days between orders', text: `360 ÷ ${c.orders} = ${days} days` },
      ],
      explanation: `One lot lasts ${days} days, so ${c.orders} orders cover the year.`,
      answer: days,
      errors: [
        err(c.orders, 'Gave the number of orders.', 'That many orders share 360 days; the question asks for the days each one lasts.', true),
        err(days / 2, 'Used the average stock of half a lot.', 'The whole lot is used up before the next one comes.'),
        err(360 / (c.orders - 1), 'Counted one order too few.', 'Each lot lasts the same number of days, and the lots together cover the year.'),
        err(360 / (c.orders + 1), 'Counted one order too many.', 'Demand divided by the lot gives the number of orders exactly.'),
        err(days * 2, 'Doubled the length of the gap.', 'One lot has to last from one order to the next only.'),
      ],
    };
  },
  check: (q) => (360 * grab(q, /quantity is ([\d,]+)/)) / grab(q, /needs ([\d,]+)/),
});

const rateBack = figureTemplate({
  id: 'C07.carrying-rate-behind-eoq', conceptId: 'c4', difficulty: 'complex', format: PERCENT,
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), orderCase(rng, (x) => x.price !== 100)];
    if (!c) return null;
    return {
      text: `${f} buys ${i.name} at ${rupees(c.price)} a ${i.one} in economic lots of ${count(c.lot)} ${i.many}. Yearly use is ${count(c.demand)} ${i.many}, and an order costs ${rupees(c.perOrder)}. What carrying cost, as a yearly percentage of the price, lies behind this lot size?`,
      conventions: [EVEN_USE],
      hints: ['At the economic lot, a year’s ordering cost equals a year’s carrying cost.'],
      working: [
        { title: 'Ordering cost a year', text: `${count(c.demand)} ÷ ${count(c.lot)} × ${rupees(c.perOrder)} = ${rupees(c.orders * c.perOrder)}` },
        { title: 'Carrying cost of one unit', text: `${rupees(c.orders * c.perOrder)} ÷ ${count(c.lot / 2)} ${i.many} held on average = ${rupees(c.carry)}` },
        { title: 'As a percentage', text: `${rupees(c.carry)} ÷ ${rupees(c.price)} = ${c.rate}%` },
      ],
      explanation: `Carrying the average stock costs as much as ordering, ${rupees(c.orders * c.perOrder)}. That is ${rupees(c.carry)} a ${i.one}, or ${c.rate}% of the price.`,
      answer: c.rate,
      errors: [
        err(c.rate / 2, 'Spread the carrying cost over a whole lot.', 'On average only half a lot is held, so each unit carries twice as much.', true),
        err(c.rate * 2, 'Halved the average stock again.', 'Half a lot is the average stock.'),
        err(c.carry, 'Gave the carrying cost in rupees as a percentage.', 'The rupees have to be compared with the price.'),
        err(c.rate / c.orders, 'Set the cost of one order against the stock carried all year.', 'The orders of the whole year are compared with the stock carried for the whole year.'),
      ],
    };
  },
  check(q) {
    const [price = NaN, perOrder = NaN] = amounts(q);
    return (100 * 2 * grab(q, /use is ([\d,]+)/) * perOrder) / (grab(q, /lots of ([\d,]+)/) ** 2 * price);
  },
});

/** What happens to the order size when its causes change; every change has a clean square root, and where two cancel, so has each alone. */
const CHANGES: { say: string; root: number }[] = [
  { say: 'yearly demand becomes four times as large', root: 2 },
  { say: 'the cost of placing an order becomes four times as large', root: 2 },
  { say: 'online ordering cuts the cost of an order to one quarter', root: 0.5 },
  { say: 'yearly demand falls to one quarter', root: 0.5 },
  { say: 'the yearly cost of carrying a unit becomes four times as large', root: 0.5 },
  { say: 'a cheaper warehouse cuts the cost of carrying a unit to one quarter', root: 2 },
  { say: 'yearly demand and the cost of carrying a unit both become four times as large', root: 1 },
  { say: 'the cost of an order doubles, and the cost of carrying a unit falls to half', root: 2 },
  { say: 'yearly demand becomes four times as large, and the cost of an order falls to one quarter', root: 1 },
  { say: 'yearly demand falls to half, and the cost of carrying a unit doubles', root: 0.5 },
  { say: 'yearly demand and the cost of an order both double', root: 2 },
  { say: 'the cost of an order and the cost of carrying a unit both fall to one quarter', root: 1 },
];
const OUTCOMES = new Map([[2, 'It becomes twice as large'], [0.5, 'It falls to one half'], [1, 'It stays as it was'], [4, 'It becomes four times as large'], [0.25, 'It falls to one quarter']]);
const outcome = (k: number) => OUTCOMES.get(k) as string;

const eoqMoves = computedTextTemplate({
  id: 'C07.what-moves-the-eoq', conceptId: 'c4', difficulty: 'medium',
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), rng.pick(CHANGES)];
    const others = [2, 0.5, 1].filter((k) => k !== c.root);
    const square = c.root === 1 ? rng.pick([4, 0.25]) : c.root ** 2;
    const why = (k: number) =>
      k === 1 ? 'The changes do not cancel out under the root.' : 'Demand and ordering cost work on top under the root, carrying cost below it.';
    return {
      text: `${f} buys ${i.name} in economic lots. Then ${c.say}. Nothing else changes. What happens to the economic order quantity?`,
      conventions: [EVEN_USE],
      hints: ['Put the change into the formula, then take the square root.'],
      working: [
        { title: 'Change under the root', text: `The figure under the root is multiplied by ${c.root ** 2}.` },
        { title: 'After the root', text: `√${c.root ** 2} = ${c.root}, so the order size is multiplied by ${c.root}.` },
      ],
      explanation: `${outcome(c.root)}, because the order size moves with the square root of demand × cost per order ÷ carrying cost.`,
      correct: outcome(c.root),
      errors: [
        c.root === 1
          ? err(outcome(square), 'Took only one of the changes, and forgot the square root.', 'The two changes cancel under the root, so the order size does not move.', true)
          : err(outcome(square), 'Forgot the square root.', 'The formula takes the root of the change, so the order size moves less than its causes.', true),
        ...others.map((k) => err(outcome(k), c.root === 1 ? 'Took only one of the two changes.' : k === 1 ? 'Thought the order size is not affected.' : 'Moved the order size the wrong way.', c.root === 1 ? 'The two changes cancel under the root.' : why(k))),
      ],
    };
  },
  check: (q) => outcome(CHANGES.find((c) => q.prompt.text.includes(`Then ${c.say}. N`))?.root ?? NaN),
});

// ---------------------------------------------------------------- c5

/** A bigger lot that comes with a discount, set against the economic lot. */
function discountCase(rng: Parameters<typeof orderCase>[0]) {
  const c = orderCase(rng, (x) => x.orders >= 8 && x.price >= 40);
  if (!c) return null;
  const times = rng.pick([2, 4, 5, 6, 8].filter((k) => c.orders % k === 0));
  const pct = rng.pick([1, 2, 2.5, 4, 5]);
  const net = (c.price * (100 - pct)) / 100;
  const lot = c.lot * times;
  return { ...c, times, pct, net, big: lot, best: plan(c.demand, c.lot, c.perOrder, c.price, c.rate), offer: plan(c.demand, lot, c.perOrder, net, c.rate) };
}
const verdict = (gain: number) => (gain > 0 ? `Accept: ${rupees(gain)} a year is saved` : `Refuse: it costs ${rupees(-gain)} a year more`);

const discount = computedTextTemplate({
  id: 'C07.accept-the-discount', conceptId: 'c5', difficulty: 'complex',
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), discountCase(rng)];
    if (!c) return null;
    const gain = Math.round((c.best.total - c.offer.total) * 100) / 100;
    if (gain % 1 !== 0 || Math.abs(gain) < 200) return null;
    // Most discounts drawn are worth taking; some of those are passed over so that both answers come up.
    if (gain > 0 && rng.next() < 0.7) return null;
    const saved = c.best.purchase - c.offer.purchase;
    const whole = c.offer.carrying * 2 - c.best.carrying * 2;
    const values = [
      err(-gain, 'Turned the comparison round.', gain > 0 ? 'The lot with the discount has the lower total cost.' : 'The discount is smaller than the extra carrying cost.', true),
      err(saved + (c.best.ordering - c.offer.ordering), 'Left out the carrying cost.', 'A bigger lot means more stock to carry all year.'),
      err(saved - (c.offer.carrying - c.best.carrying), 'Left out the change in ordering cost.', 'Fewer orders are placed when lots are bigger.'),
      err(saved + (c.best.ordering - c.offer.ordering) - whole, 'Charged carrying cost on whole lots.', 'On average half a lot is in stock.'),
    ].filter((e) => e.value % 1 === 0 && e.value !== 0 && (e.key === true || Math.abs(e.value - gain) >= 50));
    return {
      text: `${f} buys ${count(c.demand)} ${i.many} of ${i.name} a year at ${rupees(c.price)} a ${i.one}, in economic lots of ${count(c.lot)}. An order costs ${rupees(c.perOrder)}, and carrying cost is ${c.rate}% of the value of stock a year. The supplier offers ${c.pct}% off the price if each order is for ${count(c.big)} ${i.many}. What should the firm do?`,
      conventions: [EVEN_USE, 'Carrying cost is taken on the price actually paid.'],
      hints: ['Three costs differ between the plans: purchase, ordering and carrying.', 'Work out only the changes in each cost.'],
      working: [
        { title: 'Saved on the price', text: `${count(c.demand)} × ${rupees(c.price)} × ${c.pct}% = ${rupees(saved)}` },
        { title: 'Saved on ordering', text: `(${c.orders} − ${c.offer.orders}) orders × ${rupees(c.perOrder)} = ${rupees(c.best.ordering - c.offer.ordering)}` },
        { title: 'Extra carrying cost', text: `${rupees(c.offer.carrying)} − ${rupees(c.best.carrying)} = ${rupees(c.offer.carrying - c.best.carrying)}` },
        { title: 'Net', text: `${rupees(saved)} + ${rupees(c.best.ordering - c.offer.ordering)} − ${rupees(c.offer.carrying - c.best.carrying)} = ${gain > 0 ? rupees(gain) : `−${rupees(-gain)}`}` },
      ],
      explanation: gain > 0 ? `The discount and the orders saved outweigh the cost of carrying bigger lots by ${rupees(gain)}.` : `Carrying the bigger lots costs ${rupees(-gain)} more than the discount and the orders saved.`,
      correct: verdict(gain),
      errors: values.map((e) => ({ ...e, value: verdict(e.value) })),
    };
  },
  check(q) {
    const [price = NaN, perOrder = NaN] = amounts(q);
    const [rate = NaN, pct = NaN] = percents(q);
    const need = grab(q, /buys ([\d,]+)/);
    const total = (lot: number, p: number) => need * p + (need / lot) * perOrder + (lot * p * rate) / 200;
    return verdict(Math.round(total(grab(q, /lots of ([\d,]+)/), price) - total(grab(q, /is for ([\d,]+)/), price * (1 - pct / 100))));
  },
});

const carryingAtDiscount = figureTemplate({
  id: 'C07.carrying-cost-of-a-big-lot', conceptId: 'c5', difficulty: 'medium', format: RUPEES,
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), discountCase(rng)];
    if (!c || c.offer.carrying % 1 !== 0) return null;
    const full = plan(c.demand, c.big, c.perOrder, c.price, c.rate).carrying;
    return {
      text: `${f} takes ${i.name} at a list price of ${rupees(c.price)} a ${i.one}, less a discount of ${c.pct}% for buying ${count(c.big)} ${i.many} at a time. Its yearly need is ${count(c.demand)} ${i.many}. Carrying cost is ${c.rate}% of the value of stock a year. What is the yearly carrying cost?`,
      conventions: [EVEN_USE, 'Stock is valued at the price actually paid.'],
      hints: ['How much stock is held on average?', 'What did each unit really cost?'],
      working: [
        { title: 'Price paid', text: `${rupees(c.price)} less ${c.pct}% = ₹ ${toDecimals(c.net, 2)}` },
        { title: 'Average stock', text: `${count(c.big)} ÷ 2 = ${count(c.big / 2)} ${i.many}` },
        { title: 'Carrying cost', text: `${count(c.big / 2)} × ₹ ${toDecimals(c.net, 2)} × ${c.rate}% = ${rupees(c.offer.carrying)}` },
      ],
      explanation: `On average ${count(c.big / 2)} ${i.many} are held at the net price, and ${c.rate}% of their value is ${rupees(c.offer.carrying)}.`,
      answer: c.offer.carrying,
      errors: [
        err(c.offer.carrying * 2, 'Took the whole lot as the average stock.', 'Stock falls evenly from a full lot to nothing, so half a lot is held on average.', true),
        err(full, 'Valued the stock at the list price.', 'The discount lowers what is tied up in stock.'),
        err(full * 2, 'Used the list price and the whole lot.', 'Half a lot is held on average, and it cost the net price.'),
        err(c.offer.carrying / 2, 'Halved the average stock again.', 'Half a lot is already the average.'),
        err((c.demand * c.net * c.rate) / 200, 'Took half the yearly need as the average stock.', 'The average depends on the size of each lot, not on the demand for the year.'),
      ],
    };
  },
  check: (q) => (grab(q, /buying ([\d,]+)/) * (amounts(q)[0] ?? NaN) * (100 - (percents(q)[0] ?? NaN)) * (percents(q)[1] ?? NaN)) / 20_000,
});

const bestLot = computedTextTemplate({
  id: 'C07.cheapest-lot-from-price-breaks', conceptId: 'c5', difficulty: 'complex',
  build(rng) {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const demand = rng.pick([6000, 8000, 12_000]);
    const lots = rng.pick([[250, 500, 1000, 2000], [500, 1000, 2000, 4000]]);
    const list = rng.pick([40, 50, 60, 80, 100]);
    const rate = rng.pick([10, 15, 20]);
    const perOrder = rng.step(100, 400, 50);
    const cuts = [0, 1, rng.pick([1.5, 2]), rng.pick([2.5, 3])];
    const rows = lots.map((lot, k) => {
      const p = plan(demand, lot, perOrder, (list * (100 - (cuts[k] as number))) / 100, rate);
      return { lot, p, price: (list * (100 - (cuts[k] as number))) / 100, shown: p.purchase + p.ordering };
    });
    const order = [...rows].sort((a, b) => a.p.total - b.p.total);
    const [first, second] = order as [(typeof rows)[0], (typeof rows)[0]];
    const lure = first === rows[3] ? rows[0] : rows[3];
    if (second.p.total - first.p.total < 100 || rows.some((r) => r.p.carrying % 1 !== 0 || r.shown % 1 !== 0)) return null;
    return {
      text: `${f} needs ${count(demand)} ${i.many} of ${i.name} a year. The price falls as the lot grows, as the table shows. Carrying cost is ${rate}% of the value of average stock a year and is not in the table. Which lot size gives the lowest total cost?`,
      tables: [table(['Lot size', 'Price each', 'Purchase and ordering cost a year'], rows.map((r) => [`${count(r.lot)} ${i.many}`, `₹ ${toDecimals(r.price, 2)}`, rupees(r.shown)]))],
      conventions: [EVEN_USE],
      hints: ['For each lot, add the cost of carrying half of it at its own price.'],
      working: rows.map((r) => ({ title: `Lots of ${count(r.lot)}`, text: `${rupees(r.shown)} + ${count(r.lot / 2)} × ₹ ${toDecimals(r.price, 2)} × ${rate}% (${rupees(r.p.carrying)}) = ${rupees(r.p.total)}` })),
      explanation: `Lots of ${count(first.lot)} cost ${rupees(first.p.total)} a year in all, less than any other size.`,
      correct: `${count(first.lot)} ${i.many}`,
      errors: rows
        .filter((r) => r !== first)
        .map((r) =>
          err(
            `${count(r.lot)} ${i.many}`,
            r === rows[3] ? 'Took the lowest price and left out the carrying cost.' : r.lot > first.lot ? 'Went for a bigger discount without counting the stock it brings.' : 'Kept stock low and gave up a discount worth more.',
            `With carrying cost of ${rupees(r.p.carrying)} the total is ${rupees(r.p.total)}, which is ${rupees(r.p.total - first.p.total)} more.`,
            r === lure ? true : undefined,
          ),
        ),
    };
  },
  check(q) {
    const rate = percents(q)[0] ?? NaN;
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ text: r[0] ?? '', cost: readNumber(r[2]) + (readNumber(r[0]) * readNumber(r[1]) * rate) / 200 }));
    return rows.reduce((a, b) => (b.cost < a.cost ? b : a)).text;
  },
});

// ---------------------------------------------------------------- c6

const abcShare = figureTemplate({
  id: 'C07.share-of-class-a', conceptId: 'c6', difficulty: 'medium', format: PERCENT,
  build(rng) {
    const f = pickFirm(rng);
    const shares = rng.pick([[46, 28, 12, 9, 5], [42, 30, 14, 8, 6], [50, 24, 11, 9, 6], [40, 33, 13, 8, 6], [44, 26, 15, 10, 5]]);
    const total = rng.pick([200_000, 300_000, 400_000, 500_000]);
    const prices = rng.shuffle([10, 20, 25, 40, 50, 80, 100, 125, 200]).slice(0, 5);
    const rows = rng.shuffle(shares.map((s, k) => ({ value: (total * s) / 100, price: prices[k] as number }))).map((r, k) => ({ ...r, code: `M-${k + 1}`, use: r.value / r.price }));
    if (rows.some((r) => r.use % 1 !== 0)) return null;
    const top = (key: (r: (typeof rows)[0]) => number, n = 2) => [...rows].sort((a, b) => key(b) - key(a)).slice(0, n);
    const part = (rs: typeof rows) => (100 * sum(rs.map((r) => r.value))) / total;
    const best = top((r) => r.value);
    return {
      text: `${f} puts the two items with the highest yearly usage value in class A. What percentage of the total usage value do they hold?`,
      tables: [table(['Item', 'Yearly use in units', 'Price of a unit'], rows.map((r) => [r.code, count(r.use), rupees(r.price)]))],
      hints: ['ABC analysis ranks items by use × price.'],
      working: [
        { title: 'Usage values', text: rows.map((r) => `${r.code}: ${rupees(r.value)}`).join('; ') },
        { title: 'Class A', text: `${best.map((r) => r.code).join(' and ')}: ${rupees(sum(best.map((r) => r.value)))} of ${rupees(total)}` },
        { title: 'Share', text: `${rupees(sum(best.map((r) => r.value)))} ÷ ${rupees(total)} = ${part(best)}%` },
      ],
      explanation: `${best.map((r) => r.code).join(' and ')} are two of five items but hold ${part(best)}% of the value used.`,
      answer: part(best),
      errors: [
        err(part(top((r) => r.price)), 'Picked the two items with the highest price.', 'A dear item that is seldom used ties up little money. Use × price decides.', true),
        err(part(top((r) => r.use)), 'Picked the two items used in the largest numbers.', 'A cheap item may be used in large numbers and still be worth little.'),
        err(40, 'Gave the share in the number of items.', 'Two items of five are 40% of the list; the question asks about value.'),
        err(part(best.slice(0, 1)), 'Took only the first item.', 'Class A holds two items here.'),
        err(part(top((r) => r.value, 3)), 'Took three items.', 'Class A holds two items here.'),
      ],
    };
  },
  check(q) {
    const values = (q.prompt.tables?.[0]?.rows ?? []).map((r) => readNumber(r[1]) * readNumber(r[2]));
    const [a = NaN, b = NaN] = [...values].sort((x, y) => y - x);
    return (100 * (a + b)) / sum(values);
  },
});

export const orderTemplates: Template[] = [
  simpleEoq, eoqFromPrice, costAtEoq, savingFromEoq, gap, rateBack, eoqMoves, discount, carryingAtDiscount, bestLot, abcShare,
].map((t) => twoMarks(t));
