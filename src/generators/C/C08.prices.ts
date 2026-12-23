/** C08 figure templates on what bought material costs and how issues are priced. */
import { layersValue, storesLedger, type Movement } from '@/engine/costing/storesLedger';
import type { Template } from '../api';
import { MONTHS, RUPEES, amounts, count, err, figureTemplate, grab, percents, pickFirm, readNumber, rupees, type FigureParts } from './costing.shared';
import { table } from '@/content/rich';
import { twoMarks } from './C10.shared';
import { num, pickItem } from './C07.shared';
import { MOVING, RATE, RETURN_RULE, dayOf, moveTable, nextLot, readMoves, type Lot, type Move } from './C08.shared';

const paise = RATE.text;

// ---------------------------------------------------------------- c1: cost of what is bought

const landed = figureTemplate({
  id: 'C08.landed-cost-per-unit', conceptId: 'c1', difficulty: 'medium', format: RATE,
  build(rng) {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const qty = rng.step(400, 2000, 200);
    const list = rng.step(80, 400, 20);
    const off = rng.pick([5, 10, 15, 20]);
    const net = (list * (100 - off)) / 100;
    const [freight, cover] = [qty * rng.int(2, 6), qty * rng.pick([0.5, 1, 1.5])];
    const gst = Math.round(qty * net * 0.12);
    const cash = 2;
    const answer = net + (freight + cover) / qty;
    return {
      text: `${f} bought ${count(qty)} ${i.many} of ${i.name}. It is registered under GST and can take credit for the tax on this purchase. What is the material cost of one ${i.one} taken into stock?`,
      tables: [
        table(['Particulars', 'Details'], [
          ['List price', `${rupees(list)} a ${i.one}`],
          ['Trade discount', `${off}%`],
          ['Cash discount for payment within 10 days', `${cash}%`],
          ['Freight inward', rupees(freight)],
          ['Insurance in transit', rupees(cover)],
          ['GST on the invoice', rupees(gst)],
        ]),
      ],
      conventions: ['The cash discount is treated as a finance item, not as a cut in the cost of material.'],
      hints: ['Does the firm bear the GST in the end?', 'What it takes to bring the goods in belongs to their cost.'],
      working: [
        { title: 'Price after trade discount', text: `${rupees(list)} less ${off}% = ${paise(net)}` },
        { title: 'Freight and insurance', text: `(${rupees(freight)} + ${rupees(cover)}) ÷ ${count(qty)} = ${paise((freight + cover) / qty)}` },
        { title: 'Material cost', text: `${paise(net)} + ${paise((freight + cover) / qty)} = ${paise(answer)}` },
      ],
      explanation: `The net price, freight and insurance make ${paise(answer)}. The GST comes back as a credit, so it is not a cost.`,
      answer,
      errors: [
        err(answer + gst / qty, 'Added the GST.', 'Tax that the firm gets back as a credit is not part of the cost of material.', true),
        err(net, 'Left out freight and insurance.', 'Costs of bringing the goods in are part of material cost.'),
        err(list + (freight + cover) / qty, 'Did not take off the trade discount.', 'Material cost starts from the price after trade discount.'),
        err(answer - (net * cash) / 100, 'Took off the cash discount as well.', 'It is given for paying early and is kept out of material cost here.'),
        err(net + freight / qty, 'Left out the insurance.', 'Insurance in transit is a cost of bringing the goods in.'),
      ],
    };
  },
  check: (q) => (num(q, 'List price') * (100 - num(q, 'Trade discount'))) / 100 + (num(q, 'Freight inward') + num(q, 'Insurance in transit')) / grab(q, /bought ([\d,]+)/),
});

/** A purchase that loses some weight on the way: cost of a kilogram that is a whole number of rupees. */
function transit(rng: Parameters<typeof pickFirm>[0]) {
  const qty = rng.step(2000, 9000, 1000);
  const pct = rng.pick([2, 3, 4, 5]);
  const normal = (qty * pct) / 100;
  const rate = rng.int(40, 160);
  const recovered = normal * rng.pick([5, 8, 10]);
  return { qty, pct, normal, rate, recovered, cost: rate * (qty - normal) + recovered };
}
const BULK = ['raw sugar', 'soda ash', 'wet clay', 'raw cotton', 'crude salt', 'timber chips', 'iron powder', 'fresh latex'] as const;

const transitRate = figureTemplate({
  id: 'C08.rate-after-normal-loss-in-transit', conceptId: 'c1', difficulty: 'medium', format: RATE,
  build(rng) {
    const [f, m, c] = [pickFirm(rng), rng.pick(BULK), transit(rng)];
    return {
      text: `${f} bought ${count(c.qty)} kg of ${m}. Price and freight came to ${rupees(c.cost)}. A loss of ${c.pct}% on the way is normal, and just that much was lost. The carrier paid ${rupees(c.recovered)} towards it. At what cost per kg does the material enter the stores ledger?`,
      hints: ['How many kg reach the store, and what did they cost in the end?'],
      working: [
        { title: 'Quantity received', text: `${count(c.qty)} − ${count(c.normal)} = ${count(c.qty - c.normal)} kg` },
        { title: 'Net cost', text: `${rupees(c.cost)} − ${rupees(c.recovered)} = ${rupees(c.cost - c.recovered)}` },
        { title: 'Cost per kg', text: `${rupees(c.cost - c.recovered)} ÷ ${count(c.qty - c.normal)} = ${paise(c.rate)}` },
      ],
      explanation: `A normal loss on the way is borne by what arrives, after taking off what is recovered: ${paise(c.rate)} a kg.`,
      answer: c.rate,
      errors: [
        err((c.cost - c.recovered) / c.qty, 'Divided by the quantity bought.', 'The lost material is not there to be issued, so the rest has to carry its cost.', true),
        err(c.cost / (c.qty - c.normal), 'Left out the money recovered.', 'What the carrier pays lowers the cost of the material.'),
        err(c.cost / c.qty, 'Took no notice of the loss or of the recovery.', 'Both the quantity and the cost change.'),
        err((c.cost + c.recovered) / (c.qty - c.normal), 'Added the money recovered.', 'Money coming in lowers the cost.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN)) / (grab(q, /bought ([\d,]+)/) * (1 - (percents(q)[0] ?? NaN) / 100)),
});

const transitAbnormal = figureTemplate({
  id: 'C08.abnormal-loss-in-transit', conceptId: 'c1', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const [f, m, c] = [pickFirm(rng), rng.pick(BULK), transit(rng)];
    const extra = Math.round((c.normal * (0.4 + 0.8 * rng.next())) / 10) * 10;
    const cost = c.rate * (c.qty - c.normal);
    const claim = 100 * Math.round((extra * c.rate * (0.2 + 0.3 * rng.next())) / 100);
    const answer = extra * c.rate - claim;
    if (extra <= 0 || claim <= 0) return null;
    return {
      text: `${f} bought ${count(c.qty)} kg of ${m} for ${rupees(cost)}, freight included. A loss of ${c.pct}% on the way is normal. Only ${count(c.qty - c.normal - extra)} kg arrived, because the lorry broke down in the rain. The insurer paid ${rupees(claim)} for the part of the loss beyond the normal. What amount is charged to the Costing Profit and Loss Account?`,
      hints: ['Find the cost per kg that should have arrived.', 'How many kg were lost beyond the normal?'],
      working: [
        { title: 'Cost per kg', text: `${rupees(cost)} ÷ (${count(c.qty)} − ${count(c.normal)}) = ${rupees(c.rate)}` },
        { title: 'Abnormal loss', text: `${count(c.qty - c.normal)} − ${count(c.qty - c.normal - extra)} = ${count(extra)} kg × ${rupees(c.rate)} = ${rupees(extra * c.rate)}` },
        { title: 'After the claim', text: `${rupees(extra * c.rate)} − ${rupees(claim)} = ${rupees(answer)}` },
      ],
      explanation: `The normal loss is borne by the goods. The ${count(extra)} kg lost through the breakdown are kept out of material cost, and ${rupees(answer)} is written off.`,
      answer,
      errors: [
        err(extra * c.rate, 'Left out the insurance money.', 'What the insurer paid lowers the loss.', true),
        err((c.normal + extra) * c.rate - claim, 'Charged the normal loss as well.', 'A normal loss stays in the cost of the material that arrived.'),
        err((extra * cost) / c.qty - claim, 'Found the rate on the quantity bought.', 'Normal loss carries no cost, so the rate rests on the quantity expected to arrive.'),
        err(claim, 'Gave the amount paid by the insurer.', 'That part is recovered. The firm bears the rest.'),
        err(c.normal * c.rate, 'Valued the normal loss.', 'The normal loss is never written off apart.'),
      ],
    };
  },
  check(q) {
    const [cost = NaN, claim = NaN] = amounts(q);
    const expected = grab(q, /bought ([\d,]+)/) * (1 - (percents(q)[0] ?? NaN) / 100);
    return cost - (cost * grab(q, /Only ([\d,]+)/)) / expected - claim;
  },
});

const imported = figureTemplate({
  id: 'C08.imported-material', conceptId: 'c1', difficulty: 'easy', format: RUPEES,
  build(rng) {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const dollars = rng.step(2000, 9000, 500);
    const bought = rng.int(80, 94);
    const paid = bought + rng.pick([-3, -2, 2, 3, 4]);
    const freight = rng.step(8000, 40_000, 2000);
    const late = rng.step(3000, 9000, 1000);
    const answer = dollars * bought + freight;
    return {
      text: `${f} imported ${i.name} for $ ${count(dollars)}. The rate was ${rupees(bought)} to the dollar on the day of purchase and ${rupees(paid)} on the day of payment. Freight to the factory was ${rupees(freight)}, and the port charged ${rupees(late)} for clearing the goods late. What is the material cost?`,
      conventions: ['Customs duty is left out of the question.'],
      hints: ['Does the cost of the goods change after they are bought?'],
      working: [
        { title: 'Price in rupees', text: `$ ${count(dollars)} × ${rupees(bought)} = ${rupees(dollars * bought)}` },
        { title: 'Material cost', text: `${rupees(dollars * bought)} + ${rupees(freight)} = ${rupees(answer)}` },
      ],
      explanation: `The price is converted at the rate on the day of purchase, and freight is added. A later change in the rate is a finance matter, and a charge for delay is not a cost of material.`,
      answer,
      errors: [
        err(dollars * paid + freight, 'Used the rate on the day of payment.', 'A change in the rate after the purchase does not alter the cost of the material.', true),
        err(answer + late, 'Added the charge for clearing late.', 'Demurrage and like charges come from delay. They are not a cost of material.'),
        err(dollars * bought, 'Left out the freight.', 'Bringing the goods to the factory is part of their cost.'),
        err(dollars * paid + freight + late, 'Used the later rate and added the late charge.', 'Neither belongs in the cost of material.'),
        err(dollars * bought - freight, 'Took the freight off.', 'Freight is a cost, so it is added.'),
      ],
    };
  },
  check: (q) => grab(q, /for \$ ([\d,]+)/) * (amounts(q)[0] ?? NaN) + (amounts(q)[2] ?? NaN),
});

// ---------------------------------------------------------------- c2 to c4: issues

type Rng0 = Parameters<typeof pickFirm>[0];
const twoLots = (rng: Rng0): { open: Lot; lot: Lot; average: number } | null => {
  const open = { qty: rng.step(100, 500, 20), rate: rng.int(30, 120) };
  const next = nextLot(rng, open);
  return next && next.lot.qty >= 60 && next.lot.rate !== open.rate ? { open, lot: next.lot, average: next.average } : null;
};
const IN = (l: Lot): Movement => ({ kind: 'in', ...l });
const OUT = (qty: number): Movement => ({ kind: 'out', qty });
const issueValue = (method: 'fifo' | 'average' | 'lifo', lots: readonly Lot[], qty: number) => storesLedger(method, [...lots.map(IN), OUT(qty)]).at(-1)?.amount ?? NaN;
const parts = (ls: readonly Lot[]) => ls.map((l) => `${count(l.qty)} × ${rupees(l.rate)}`).join(' + ');
/** A share of a quantity, in tens. */
const share = (rng: Rng0, qty: number, from: number, to: number) => Math.max(10, Math.round((qty * (from + (to - from) * rng.next())) / 10) * 10);

const fifoIssue = figureTemplate({
  id: 'C08.fifo-issue-value', conceptId: 'c2', difficulty: 'easy', format: RUPEES,
  build(rng) {
    const [f, i, m, c] = [pickFirm(rng), pickItem(rng), rng.pick(MONTHS), twoLots(rng)];
    if (!c) return null;
    const more = share(rng, c.lot.qty, 0.3, 0.8);
    if (more >= c.lot.qty) return null;
    const qty = c.open.qty + more;
    const line = storesLedger('fifo', [IN(c.open), IN(c.lot), OUT(qty)])[2];
    const answer = line?.amount ?? NaN;
    return {
      text: `${f} prices issues of ${i.name} by first in, first out. What is the value of the issue on ${dayOf(12, m)}?`,
      tables: [moveTable([{ day: dayOf(1, m), what: 'Opening stock', ...c.open }, { day: dayOf(6, m), what: 'Received', ...c.lot }, { day: dayOf(12, m), what: 'Issued', qty }], i)],
      hints: ['Use up the oldest stock before touching the next lot.'],
      working: [
        { title: 'From the opening stock', text: `${count(c.open.qty)} × ${rupees(c.open.rate)} = ${rupees(c.open.qty * c.open.rate)}` },
        { title: 'From the receipt', text: `${count(more)} × ${rupees(c.lot.rate)} = ${rupees(more * c.lot.rate)}` },
        { title: 'Value of the issue', text: rupees(answer) },
      ],
      explanation: `The issue takes all ${count(c.open.qty)} of the opening stock and ${count(more)} of the new lot: ${rupees(answer)}.`,
      answer,
      errors: [
        err(issueValue('lifo', [c.open, c.lot], qty), 'Took the newest lot first.', 'First in, first out begins with the oldest stock.', true),
        err(qty * c.open.rate, 'Priced the whole issue at the price of the opening stock.', 'The opening stock runs out, and the rest comes from the new lot.'),
        err(qty * c.lot.rate, 'Priced the whole issue at the latest price.', 'The older goods go out first, at their own price.'),
        err(qty * c.average, 'Used the weighted average price.', 'FIFO keeps the lots apart.'),
        err((qty * (c.open.rate + c.lot.rate)) / 2, 'Used the simple average of the two prices.', 'FIFO keeps the lots apart, each at its own price.'),
      ],
    };
  },
  check(q) {
    const [a, b, c] = readMoves(q) as [Move, Move, Move];
    return a.qty * a.rate + (c.qty - a.qty) * b.rate;
  },
});

const fifoClosing = figureTemplate({
  id: 'C08.fifo-closing-stock', conceptId: 'c2', difficulty: 'medium', format: RUPEES,
  build(rng) {
    const [f, i, m, c] = [pickFirm(rng), pickItem(rng), rng.pick(MONTHS), twoLots(rng)];
    if (!c || c.lot.qty < 120) return null;
    const third = { qty: rng.step(100, 300, 20), rate: c.lot.rate + rng.pick([-4, -3, 3, 4, 5, 6]) };
    const first = share(rng, c.open.qty, 0.4, 0.8);
    const fromLot = share(rng, c.lot.qty, 0.3, 0.7);
    const second = c.open.qty - first + fromLot;
    const left = c.lot.qty - fromLot;
    if (first >= c.open.qty || left <= 0) return null;
    const moves = [IN(c.open), IN(c.lot), OUT(first), IN(third), OUT(second)];
    const close = (k: 'fifo' | 'average' | 'lifo') => storesLedger(k, moves).at(-1)?.balanceValue ?? NaN;
    const answer = close('fifo');
    const qty = left + third.qty;
    return {
      text: `From these movements of ${i.name} at ${f}, find the value of the closing stock by first in, first out.`,
      tables: [
        moveTable([
          { day: dayOf(1, m), what: 'Opening stock', ...c.open }, { day: dayOf(5, m), what: 'Received', ...c.lot }, { day: dayOf(9, m), what: 'Issued', qty: first },
          { day: dayOf(16, m), what: 'Received', ...third }, { day: dayOf(24, m), what: 'Issued', qty: second },
        ], i),
      ],
      hints: ['How many are left at the end?', 'Under FIFO, what is left comes from the latest receipts.'],
      working: [
        { title: 'Quantity left', text: `${count(c.open.qty)} + ${count(c.lot.qty)} + ${count(third.qty)} − ${count(first)} − ${count(second)} = ${count(qty)} ${i.many}` },
        { title: 'Where it comes from', text: `All ${count(third.qty)} of the last receipt, and ${count(left)} of the one before it` },
        { title: 'Value', text: `${parts([{ qty: left, rate: c.lot.rate }, third])} = ${rupees(answer)}` },
      ],
      explanation: `The oldest goods have gone, so the ${count(qty)} ${i.many} left are the newest ones, worth ${rupees(answer)}.`,
      answer,
      errors: [
        err(qty * third.rate, 'Valued all of it at the latest price.', 'The last receipt covers only part of what is left. The rest is from the lot before.', true),
        err(close('average'), 'Valued it at the weighted average price.', 'FIFO keeps the price of each lot.'),
        err(close('lifo'), 'Left the oldest goods in stock.', 'That is last in, first out. Under FIFO the oldest goods have been issued.'),
        err(qty * c.lot.rate, 'Valued all of it at the price of the second lot.', 'The last receipt is in stock too, at its own price.'),
        err(qty * c.open.rate, 'Valued all of it at the opening price.', 'The opening stock was the first to go.'),
      ],
    };
  },
  check(q) {
    const r = readMoves(q);
    let out = r.filter((x) => x.what === 'Issued').reduce((s, x) => s + x.qty, 0);
    let value = 0;
    for (const x of r.filter((y) => y.what !== 'Issued')) {
      const gone = Math.min(out, x.qty);
      out -= gone;
      value += (x.qty - gone) * x.rate;
    }
    return value;
  },
});

const fifoReturn = figureTemplate({
  id: 'C08.fifo-issue-after-a-return', conceptId: 'c5', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const [f, i, m, c] = [pickFirm(rng), pickItem(rng), rng.pick(MONTHS), twoLots(rng)];
    if (!c || c.lot.qty < 80) return null;
    const third = { qty: rng.step(100, 300, 20), rate: Math.max(c.lot.rate, c.open.rate) + rng.int(3, 8) };
    const back = { qty: 10 * rng.int(1, 4), rate: c.open.rate };
    const rest = c.lot.qty;
    const more = share(rng, third.qty, 0.2, 0.7);
    if (back.qty >= more || more >= third.qty || back.qty >= c.open.qty) return null;
    const qty = rest + more;
    const moves = [IN(c.open), IN(c.lot), OUT(c.open.qty), IN(third), IN(back), OUT(qty)];
    const last = (k: 'fifo' | 'average' | 'lifo') => storesLedger(k, moves).at(-1)?.amount ?? NaN;
    const answer = last('fifo');
    return {
      text: `${f} prices issues of ${i.name} by first in, first out. The goods returned on ${dayOf(20, m)} came from the issue of ${dayOf(10, m)}. What is the value of the issue on ${dayOf(26, m)}?`,
      tables: [
        moveTable([
          { day: dayOf(1, m), what: 'Opening stock', ...c.open }, { day: dayOf(4, m), what: 'Received', ...c.lot }, { day: dayOf(10, m), what: 'Issued', qty: c.open.qty },
          { day: dayOf(15, m), what: 'Received', ...third }, { day: dayOf(20, m), what: 'Returned to store by a job', qty: back.qty }, { day: dayOf(26, m), what: 'Issued', qty },
        ], i),
      ],
      conventions: [RETURN_RULE],
      hints: ['List what is in stock just before the last issue, in the order in which it goes out.'],
      working: [
        { title: 'In stock before the issue', text: `${parts([c.lot, third, back])}, in this order` },
        { title: 'The issue takes', text: `${parts([{ qty: rest, rate: c.lot.rate }, { qty: more, rate: third.rate }])} = ${rupees(answer)}` },
      ],
      explanation: `The returned goods stand behind the lot of ${dayOf(15, m)}, so this issue does not reach them. It is worth ${rupees(answer)}.`,
      answer,
      errors: [
        err(back.qty * back.rate + rest * c.lot.rate + (more - back.qty) * third.rate, 'Issued the returned goods first.', 'As the question says, returned goods take their place after the stock then in hand.', true),
        err(qty * c.lot.rate, 'Priced the whole issue at the price of the older lot.', 'That lot runs out, and the rest comes from the next one.'),
        err(qty * third.rate, 'Priced the whole issue at the latest price.', 'The older lot goes out first.'),
        err(last('average'), 'Used the weighted average price.', 'FIFO keeps the price of each lot.'),
        err(qty * c.open.rate, 'Priced the issue at the opening price.', 'The opening stock had all been issued by then.'),
      ],
    };
  },
  check(q) {
    const r = readMoves(q);
    // The first issue took just the opening stock, so the last one starts with the second line.
    const [open, lot, first, third, , last] = r as [Move, Move, Move, Move, Move, Move];
    return first.qty === open.qty ? lot.qty * lot.rate + (last.qty - lot.qty) * third.rate : NaN;
  },
});

const averageRate = figureTemplate({
  id: 'C08.weighted-average-rate', conceptId: 'c3', difficulty: 'easy', format: RATE,
  build(rng) {
    const [f, i, m, c] = [pickFirm(rng), pickItem(rng), rng.pick(MONTHS), twoLots(rng)];
    if (!c || c.open.qty === c.lot.qty) return null;
    const total = c.open.qty + c.lot.qty;
    const value = layersValue([c.open, c.lot]);
    return {
      text: `On ${dayOf(1, m)} ${f} had ${count(c.open.qty)} ${i.many} of ${i.name} at ${rupees(c.open.rate)} a ${i.one}. On ${dayOf(8, m)} it received ${count(c.lot.qty)} ${i.many} at ${rupees(c.lot.rate)} a ${i.one}. By the weighted average method, at what price are goods issued on ${dayOf(9, m)}?`,
      hints: ['Divide the value in stock by the quantity in stock.'],
      working: [
        { title: 'Value in stock', text: `${parts([c.open, c.lot])} = ${rupees(value)}` },
        { title: 'Average price', text: `${rupees(value)} ÷ ${count(total)} = ${paise(c.average)}` },
      ],
      explanation: `The larger lot pulls the average towards its own price: ${paise(c.average)}.`,
      answer: c.average,
      errors: [
        err((c.open.rate + c.lot.rate) / 2, 'Took the simple average of the two prices.', 'The quantities differ, so each price counts by its quantity.', true),
        err(c.lot.rate, 'Used the latest price.', 'The goods in hand before the receipt count too.'),
        err(c.open.rate, 'Used the old price.', 'A receipt at another price changes the average.'),
        err((c.open.qty * c.lot.rate + c.lot.qty * c.open.rate) / total, 'Paired each price with the wrong quantity.', 'Each price is multiplied by the quantity bought at it.'),
      ],
    };
  },
  check(q) {
    const [a = NaN, b = NaN] = amounts(q);
    const [x, y] = [grab(q, /had ([\d,]+)/), grab(q, /received ([\d,]+)/)];
    return (x * a + y * b) / (x + y);
  },
});

/** Opening stock, a receipt, an issue, a second receipt: both averages whole. */
function averageRun(rng: Rng0) {
  const c = twoLots(rng);
  if (!c) return null;
  const held = c.open.qty + c.lot.qty;
  const first = share(rng, held, 0.3, 0.7);
  const left = { qty: held - first, rate: c.average };
  const next = nextLot(rng, left);
  if (!next || next.lot.qty > 800) return null;
  const now = left.qty + next.lot.qty;
  const second = share(rng, now, 0.4, 0.8);
  return second >= now ? null : { ...c, first, left, third: next.lot, average2: next.average, second, now };
}

const averageIssue = figureTemplate({
  id: 'C08.weighted-average-second-issue', conceptId: 'c3', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const [f, i, m, c] = [pickFirm(rng), pickItem(rng), rng.pick(MONTHS), averageRun(rng)];
    if (!c) return null;
    const whole = layersValue([c.open, c.lot, c.third]) / (c.open.qty + c.lot.qty + c.third.qty);
    const answer = c.second * c.average2;
    return {
      text: `${f} prices issues of ${i.name} by the weighted average method. What is the value of the issue on ${dayOf(25, m)}?`,
      tables: [
        moveTable([
          { day: dayOf(1, m), what: 'Opening stock', ...c.open }, { day: dayOf(6, m), what: 'Received', ...c.lot }, { day: dayOf(11, m), what: 'Issued', qty: c.first },
          { day: dayOf(18, m), what: 'Received', ...c.third }, { day: dayOf(25, m), what: 'Issued', qty: c.second },
        ], i),
      ],
      conventions: [MOVING],
      hints: ['Find the average after the first receipt and value what is left after the issue.', 'Then bring in the second receipt.'],
      working: [
        { title: 'First average', text: `(${parts([c.open, c.lot])}) ÷ ${count(c.open.qty + c.lot.qty)} = ${rupees(c.average)}` },
        { title: 'Left after the first issue', text: `${count(c.left.qty)} × ${rupees(c.average)} = ${rupees(c.left.qty * c.average)}` },
        { title: 'Second average', text: `(${rupees(c.left.qty * c.average)} + ${parts([c.third])}) ÷ ${count(c.now)} = ${rupees(c.average2)}` },
        { title: 'Issue', text: `${count(c.second)} × ${rupees(c.average2)} = ${rupees(answer)}` },
      ],
      explanation: `The second receipt changes the average from ${rupees(c.average)} to ${rupees(c.average2)}, and the issue is worth ${rupees(answer)}.`,
      answer,
      errors: [
        err(c.second * whole, 'Averaged all the lots at once, as if nothing had been issued.', 'Goods already issued have left the stock and no longer count.', true),
        err(c.second * c.average, 'Kept the first average.', 'Each receipt gives a new average.'),
        err(c.second * c.third.rate, 'Used the price of the latest receipt.', 'The stock left from before is mixed with it.'),
        err((c.second * (c.average + c.third.rate)) / 2, 'Took the simple average of the old average and the new price.', 'Each price counts by its quantity.'),
        err((c.second * (c.open.rate + c.lot.rate + c.third.rate)) / 3, 'Took the simple average of the three prices.', 'Quantities have to be brought in, and the first issue as well.'),
      ],
    };
  },
  check(q) {
    const [a, b, x, c, y] = readMoves(q) as [Move, Move, Move, Move, Move];
    const left = (a.qty * a.rate + b.qty * b.rate) * (1 - x.qty / (a.qty + b.qty));
    return ((left + c.qty * c.rate) * y.qty) / (a.qty + b.qty - x.qty + c.qty);
  },
});

const compare = figureTemplate({
  id: 'C08.fifo-against-average', conceptId: 'c3', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const [f, i, m, c] = [pickFirm(rng), pickItem(rng), rng.pick(MONTHS), twoLots(rng)];
    if (!c || c.lot.qty < 100) return null;
    const left = share(rng, c.lot.qty, 0.3, 0.9);
    if (left >= c.lot.qty) return null;
    const qty = c.open.qty + c.lot.qty - left;
    const [fifo, average] = [left * c.lot.rate, left * c.average];
    const gap = Math.abs(fifo - average);
    return {
      text: `${f} is choosing between first in, first out and the weighted average method for ${i.name}. By how much would the value of closing stock differ between the two?`,
      tables: [moveTable([{ day: dayOf(1, m), what: 'Opening stock', ...c.open }, { day: dayOf(7, m), what: 'Received', ...c.lot }, { day: dayOf(20, m), what: 'Issued', qty }], i)],
      hints: ['How many are left, and at what price under each method?'],
      working: [
        { title: 'Left in stock', text: `${count(c.open.qty)} + ${count(c.lot.qty)} − ${count(qty)} = ${count(left)} ${i.many}` },
        { title: 'FIFO', text: `${count(left)} × ${rupees(c.lot.rate)} = ${rupees(fifo)}` },
        { title: 'Weighted average', text: `(${parts([c.open, c.lot])}) ÷ ${count(c.open.qty + c.lot.qty)} = ${rupees(c.average)}; ${count(left)} × ${rupees(c.average)} = ${rupees(average)}` },
        { title: 'Difference', text: rupees(gap) },
      ],
      explanation: `FIFO values the ${count(left)} ${i.many} at the latest price and the other method at the average. The difference is ${rupees(gap)}, and issues differ by the same amount the other way.`,
      answer: gap,
      errors: [
        err(left * Math.abs(c.lot.rate - c.open.rate), 'Compared the new price with the opening price.', 'The second method uses the average, which lies between the two prices.', true),
        err(left * Math.abs(c.average - c.open.rate), 'Valued the FIFO stock at the opening price.', 'Under FIFO the oldest goods have been issued. The latest price remains.'),
        err((left * Math.abs(c.lot.rate - c.open.rate)) / 2, 'Used the simple average of the two prices.', 'The weighted average brings in the quantities.'),
        err(qty * Math.abs(c.lot.rate - c.average), 'Applied the difference in price to the quantity issued.', 'The question asks about the stock that is left.'),
      ],
    };
  },
  check(q) {
    const [a, b, x] = readMoves(q) as [Move, Move, Move];
    const value = a.qty * a.rate + b.qty * b.rate;
    const issued = a.qty * a.rate + (x.qty - a.qty) * b.rate;
    return Math.abs(value - issued - value * (1 - x.qty / (a.qty + b.qty)));
  },
});

const lifoIssue = figureTemplate({
  id: 'C08.lifo-issue-in-cost-records', conceptId: 'c4', difficulty: 'medium', format: RUPEES,
  build(rng) {
    const [f, i, m, c] = [pickFirm(rng), pickItem(rng), rng.pick(MONTHS), twoLots(rng)];
    if (!c) return null;
    const more = share(rng, c.open.qty, 0.2, 0.7);
    if (more >= c.open.qty) return null;
    const qty = c.lot.qty + more;
    const answer = issueValue('lifo', [c.open, c.lot], qty);
    return {
      text: `In its cost records ${f} prices issues of ${i.name} by last in, first out. What is the value of the issue on ${dayOf(14, m)}?`,
      tables: [moveTable([{ day: dayOf(1, m), what: 'Opening stock', ...c.open }, { day: dayOf(9, m), what: 'Received', ...c.lot }, { day: dayOf(14, m), what: 'Issued', qty }], i)],
      conventions: ['This method is for the cost records only. Stock in the financial statements may not be valued by it.'],
      hints: ['Which goods came in last?'],
      working: [
        { title: 'From the latest receipt', text: `${count(c.lot.qty)} × ${rupees(c.lot.rate)} = ${rupees(c.lot.qty * c.lot.rate)}` },
        { title: 'From the opening stock', text: `${count(more)} × ${rupees(c.open.rate)} = ${rupees(more * c.open.rate)}` },
        { title: 'Value of the issue', text: rupees(answer) },
      ],
      explanation: `The issue takes the whole of the latest receipt and ${count(more)} of the older stock: ${rupees(answer)}.`,
      answer,
      errors: [
        err(issueValue('fifo', [c.open, c.lot], qty), 'Took the oldest goods first.', 'Last in, first out begins with the latest receipt.', true),
        err(qty * c.lot.rate, 'Priced the whole issue at the latest price.', 'The latest receipt runs out, and the rest comes from older stock.'),
        err(qty * c.average, 'Used the weighted average price.', 'This method keeps the lots apart.'),
        err(qty * c.open.rate, 'Priced the whole issue at the opening price.', 'The latest receipt goes out first.'),
      ],
    };
  },
  check(q) {
    const [a, b, x] = readMoves(q) as [Move, Move, Move];
    return b.qty * b.rate + (x.qty - b.qty) * a.rate;
  },
});

const simpleAverage = figureTemplate({
  id: 'C08.simple-average-price', conceptId: 'c4', difficulty: 'easy', format: RATE,
  build(rng): FigureParts | null {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const base = rng.int(40, 120);
    const prices = [base, base + rng.int(3, 9), base + rng.int(10, 21)];
    const qtys = rng.shuffle([rng.step(100, 200, 20), rng.step(300, 500, 20), rng.step(600, 900, 20)]);
    const lots = rng.shuffle(prices).map((rate, k) => ({ rate, qty: qtys[k] as number }));
    const total = prices.reduce((a, b) => a + b, 0);
    if (total % 3 !== 0) return null;
    const answer = total / 3;
    const qty = lots.reduce((s, l) => s + l.qty, 0);
    return {
      text: `${f} has three lots of ${i.name} in store: ${lots.map((l) => `${count(l.qty)} ${i.many} at ${rupees(l.rate)}`).join(', ')}. By the simple average method, what is the issue price of one ${i.one}?`,
      hints: ['Do the quantities matter in this method?'],
      working: [{ title: 'Simple average', text: `(${lots.map((l) => rupees(l.rate)).join(' + ')}) ÷ 3 = ${paise(answer)}` }],
      explanation: `The simple average adds the prices and divides by the number of prices: ${paise(answer)}. It takes no notice of quantities, which is its weakness.`,
      answer,
      errors: [
        err(layersValue(lots) / qty, 'Weighted each price by its quantity.', 'That is the weighted average. The simple average looks at the prices alone.', true),
        err(((lots[1]?.rate ?? 0) + (lots[2]?.rate ?? 0)) / 2, 'Averaged the last two prices only.', 'All three lots are in store, so all three prices count.'),
        err(lots[0]?.rate ?? NaN, 'Used the price of the first lot.', 'That is what first in, first out would begin with.'),
        err(lots[2]?.rate ?? NaN, 'Used the price of the latest lot.', 'The method takes the average of all prices in store.'),
      ],
    };
  },
  check: (q) => amounts(q).reduce((a, b) => a + b, 0) / 3,
});

/** A moving average of monthly averages: the three months before the month of issue. */
const moving = figureTemplate({
  id: 'C08.moving-average-price', conceptId: 'c4', difficulty: 'medium', format: RATE,
  build(rng): FigureParts | null {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const months = rng.pick([['January', 'February', 'March', 'April', 'May'], ['April', 'May', 'June', 'July', 'August'], ['July', 'August', 'September', 'October', 'November']] as const);
    const start = rng.int(40, 120);
    const rates = [start];
    for (let k = 1; k < 4; k++) rates.push((rates[k - 1] as number) + rng.pick([-6, -4, 3, 5, 7, 9, 11]));
    const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const last = rates.slice(1);
    const answer = mean(last);
    if (answer % 1 !== 0 || new Set(rates).size < 4) return null;
    return {
      text: `${f} prices issues of ${i.name} by a moving simple average of three months. The table shows the simple average of the prices paid in each month. At what price per ${i.one} are the issues of ${months[4]} charged?`,
      tables: [table(['Month', `Average price a ${i.one}`], rates.map((x, k) => [months[k] as string, rupees(x)]))],
      conventions: ['The issues of a month take the average of the three months just before it.'],
      hints: ['Which three months come just before the month of issue?'],
      working: [{ title: 'Average of three months', text: `(${last.map((x) => rupees(x)).join(' + ')}) ÷ 3 = ${paise(answer)}` }],
      explanation: `The averages of ${months[1]}, ${months[2]} and ${months[3]} count. ${months[0]} has dropped out, so the price is ${paise(answer)}.`,
      answer,
      errors: [
        err(mean(rates), 'Took the average of all four months.', 'The average covers three months. Each new month pushes out the oldest one.', true),
        err(mean(rates.slice(0, 3)), 'Took the first three months.', `That was the price for the issues of ${months[3]}. The average moves on by one month.`),
        err(rates[3] as number, 'Used the average of the latest month alone.', 'Three months are taken together, so that one odd month counts for less.'),
        err(mean(rates.slice(2)), 'Averaged the last two months only.', 'The question sets a period of three months.'),
      ],
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).slice(1).reduce((s, r) => s + readNumber(r[1]), 0) / 3,
});

const DRYING = ['wet clay', 'fresh latex', 'timber chips', 'tobacco leaf', 'fresh chillies'] as const;

const inflated = figureTemplate({
  id: 'C08.inflated-price', conceptId: 'c4', difficulty: 'medium', format: RATE,
  build(rng) {
    const [f, m] = [pickFirm(rng), rng.pick(DRYING)];
    const pct = rng.pick([10, 12, 15, 16, 20]);
    const rate = rng.step(50, 200, 25);
    const price = (rate * (100 - pct)) / 100;
    const qty = rng.step(1000, 5000, 500);
    return {
      text: `${f} bought ${count(qty)} kg of ${m} at ${paise(price)} a kg. In store ${pct}% of it dries away before it is issued, and this is normal. At what price per kg should it be issued, so that the whole cost is recovered from the jobs?`,
      hints: ['How many kg will be there to issue?'],
      working: [
        { title: 'Quantity that can be issued', text: `${count(qty)} less ${pct}% = ${count((qty * (100 - pct)) / 100)} kg` },
        { title: 'Issue price', text: `${rupees(qty * price)} ÷ ${count((qty * (100 - pct)) / 100)} = ${paise(rate)}` },
      ],
      explanation: `The price is raised to ${paise(rate)}, so that the ${count((qty * (100 - pct)) / 100)} kg left carry the cost of all ${count(qty)} kg.`,
      answer: rate,
      errors: [
        err((price * (100 + pct)) / 100, `Added ${pct}% to the price.`, `The loss is ${pct}% of what was bought. What is left has to carry it, so the price is divided by ${(100 - pct) / 100}.`, true),
        err(price, 'Issued at the price paid.', 'Then the cost of the dried-out part would never be charged to any job.'),
        err((price * (100 - pct)) / 100, 'Lowered the price by the loss.', 'Fewer kg are left, so each has to carry more.'),
        err((price * 100) / (100 - 2 * pct), 'Allowed for the loss twice.', 'The loss happens once, before the issue.'),
        err((price * (100 + 2 * pct)) / 100, 'Added twice the percentage to the price.', 'The loss is allowed for once.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) / (1 - (percents(q)[0] ?? NaN) / 100),
});

export const priceTemplates: Template[] = [
  landed, transitRate, transitAbnormal, imported, fifoIssue, fifoClosing, fifoReturn, averageRate, averageIssue, compare, lifoIssue, simpleAverage, moving, inflated,
].map((t) => twoMarks(t));
