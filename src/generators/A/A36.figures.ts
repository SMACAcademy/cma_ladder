/**
 * A36 figure templates: loading in goods sent, stock and losses (c2), normal and abnormal losses (c3), goods in transit
 * and net realisable value (c4), commission (c5), advances and the final draft (c6), and working back (c7).
 * Each `check` works the answer again from the printed question.
 */
import type { McqQuestion } from '@/content/types';
import { consignmentResult, unitCostInGodown } from '@/engine/accounting/consignment';
import type { Template } from '../api';
import { COUNT, RUPEES, count, err, figureTemplate, grab, rupees, val } from '../C/costing.shared';
import { LOADS, LOOSE, PIECES, invoiceOf, listOf, loadOf, pickPair, plus, printedShare, twoMarks, whole, wrongLoadOf } from './A36.shared';

/** The percentage printed in a cell or in the text. */
const pctOf = (q: McqQuestion, re: RegExp) => Number(re.exec([q.prompt.text, ...q.conventions].join('\n'))?.[1]);

// ---------------------------------------------------------------- c2: loading

const L1 = { sent: 'Goods sent, at invoice price', lost: 'Goods destroyed on the way, at invoice price', freight: 'Freight paid by the consignor' } as const;

const loadingLost = figureTemplate({
  id: 'A36.loading-in-goods-destroyed',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const l = rng.pick(LOADS);
    const sent = rng.step(1_20_000, 3_60_000, 6000);
    const lost = rng.step(12_000, 48_000, 6000);
    const freight = rng.step(3000, 9000, 600);
    const right = loadOf(lost, l);
    if (!whole(right)) return null;
    return {
      text: `${F} sent goods to ${A} at an invoice price that includes a loading of ${l.text}. Some were destroyed by fire on the way. The abnormal loss was first entered at invoice price. What amount of loading must now be taken out of it?`,
      tables: [listOf(L1, { sent, lost, freight })],
      hints: ['The loading is a part of the invoice price of the goods destroyed.', l.basis === 'cost' ? 'Loading on cost is a smaller share of the invoice price.' : 'The rate is already on the invoice price.'],
      working: [
        { title: 'Share of the invoice price', text: l.basis === 'cost' ? `${l.pct} ÷ ${100 + l.pct}` : `${l.pct} ÷ 100` },
        { title: 'Loading', text: `${rupees(lost)} × ${l.pct} ÷ ${l.basis === 'cost' ? 100 + l.pct : 100} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)} is debited to the Consignment Account and credited to the Abnormal Loss Account. Freight has no loading in it.`,
      answer: right,
      errors: [
        err(wrongLoadOf(lost, l), 'Worked the loading on the wrong base.', l.basis === 'cost' ? 'The rate is on cost, so it must be divided by 100 plus the rate.' : 'The rate is on the invoice price, so it applies to the figure as it stands.', true),
        err(loadOf(lost + freight, l), 'Worked the loading on the freight too.', 'Freight is entered at what was paid. Only the goods carry a loading.'),
        err(loadOf(sent, l), 'Took the loading of all the goods sent.', 'That entry has its own account. This one is for the goods destroyed.'),
        err(loadOf(lost - right, l), 'Worked the rate on the cost as if it were the invoice price.', 'The figure given is the invoice price, so the share is taken from that.'),
        err(lost - right, 'Gave the cost of the goods in place of the loading.', 'The cost stays in the Abnormal Loss Account; the loading is what goes out.'),
        err(loadOf(sent - lost, l), 'Took the loading of the goods that arrived.', 'The question is about the goods that were destroyed.'),
      ],
    };
  },
  check: (q) => val(q, L1.lost) * printedShare(q),
});

const L2 = { open: 'Unsold stock at the start of the year', sent: 'Goods sent during the year', close: 'Unsold stock at the end of the year' } as const;

const netLoading = figureTemplate({
  id: 'A36.net-effect-of-the-loading-entries',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const l = rng.pick(LOADS);
    const p = { open: rng.step(24_000, 60_000, 6000), sent: rng.step(1_80_000, 3_60_000, 6000), close: rng.step(24_000, 72_000, 6000) };
    const [a, b, c] = [loadOf(p.open, l), loadOf(p.sent, l), loadOf(p.close, l)];
    if (!whole(a, b, c) || Math.abs(p.open - p.close) < 6000) return null;
    const right = a + b - c;
    return {
      text: `${F} records everything sent to ${A} at invoice price, with a loading of ${l.text}. Loading is then taken out by separate entries. Over the year, by how much do the credits for loading in the Consignment Account exceed the debits?`,
      tables: [listOf(L2, p, 'All at invoice price')],
      hints: ['Which of the three stands on the credit side of the Consignment Account?', 'The loading entry stands on the side opposite to the goods.'],
      working: [
        { title: 'Loading in each', text: `Opening stock ${rupees(a)}, goods sent ${rupees(b)}, closing stock ${rupees(c)}` },
        { title: 'Credits less debits', text: `${plus(a, b)} − ${rupees(c)} = ${rupees(right)}` },
      ],
      explanation: `Opening stock and goods sent are debits, so their loading is credited. Closing stock is a credit, so its loading is debited. The net credit is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(a + b + c, 'Credited the loading in the closing stock too.', 'Closing stock stands on the credit side, so its loading is a debit.', true),
        err(b - c, 'Left out the loading in the opening stock.', 'The opening stock was brought in at invoice price, so its loading comes out of the stock reserve.'),
        err(b + c - a, 'Exchanged the opening and the closing stock.', 'Loading in opening stock is a credit and in closing stock a debit.'),
        err(a + b, 'Left out the loading in the closing stock.', 'Profit on goods not yet sold would remain in the account.'),
        err(wrongLoadOf(p.open + p.sent - p.close, l), 'Worked the loading on the wrong base.', 'Check whether the rate is on cost or on the invoice price.'),
      ],
    };
  },
  check: (q) => (val(q, L2.open) + val(q, L2.sent) - val(q, L2.close)) * printedShare(q),
});

// ---------------------------------------------------------------- c3: losses

const U = { sent: 'Sent by the consignor', wreck: 'Lost in a road accident', dry: 'Lost naturally in the godown', back: 'Returned to the consignor', sold: 'Sold' } as const;

const unsoldQuantity = figureTemplate({
  id: 'A36.quantity-left-in-the-godown',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const { F, A } = pickPair(rng);
    const g = rng.pick(LOOSE);
    const p = { sent: rng.step(2000, 5000, 100), wreck: rng.step(100, 400, 20), dry: rng.step(30, 150, 10), back: rng.step(100, 300, 20), sold: 0 };
    p.sold = Math.round((p.sent * rng.pick([0.55, 0.6, 0.65, 0.7])) / 50) * 50;
    const right = p.sent - p.wreck - p.dry - p.back - p.sold;
    if (right < 200 || new Set([p.wreck, p.dry, p.back]).size < 3) return null;
    return {
      text: `${F} sent ${g.name} to ${A} on consignment. Quantities are in ${g.unit}. How many ${g.unit} have to be valued as unsold stock?`,
      tables: [{ head: ['Quantity', g.unit], rows: (Object.keys(U) as (keyof typeof U)[]).map((k) => [U[k], count(p[k])]) }],
      hints: ['Whatever is no longer with the consignee cannot be stock with the consignee.'],
      working: [
        { title: 'Gone for one reason or another', text: `${count(p.wreck)} + ${count(p.dry)} + ${count(p.back)} + ${count(p.sold)} = ${count(p.sent - right)}` },
        { title: 'Left', text: `${count(p.sent)} − ${count(p.sent - right)} = ${count(right)}` },
      ],
      explanation: `${count(right)} ${g.unit} are left. A natural loss gets no value of its own, but the quantity is gone all the same.`,
      answer: right,
      errors: [
        err(right + p.dry, 'Left out the natural loss.', 'It has no value of its own, but it is not in the godown any more.', true),
        err(right + p.back, 'Counted the goods returned as stock with the consignee.', 'They are back with the consignor, and are no longer on consignment.'),
        err(right + p.wreck, 'Left out the goods lost in the accident.', 'They never reached the godown.'),
        err(right + p.wreck + p.dry, 'Deducted neither of the losses.', 'Only what is there can be stock.'),
        err(right - p.dry, 'Deducted the natural loss twice.', 'It goes out once.'),
      ],
    };
  },
  check: (q) => val(q, U.sent) - val(q, U.wreck) - val(q, U.dry) - val(q, U.back) - val(q, U.sold),
});

interface LooseLot {
  units: number;
  unitCost: number;
  consignorExpenses: number;
  consigneeInward: number;
}

const stockAfterLosses = figureTemplate({
  id: 'A36.stock-after-both-kinds-of-loss',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const g = rng.pick(LOOSE);
    const units = rng.pick([1000, 1200, 1500, 2000]);
    const unitCost = rng.step(g.low, g.high, 5);
    const wreck = rng.pick([50, 100, 150]);
    const dry = rng.pick([20, 25, 40, 50]);
    const each = rng.pick([4, 5, 6, 8]);
    const good = units - wreck - dry;
    const rate = unitCost + each + rng.int(6, 12);
    const lot: LooseLot = { units, unitCost, consignorExpenses: units * each, consigneeInward: good * rate - (units - wreck) * (unitCost + each) };
    const unsold = rng.step(200, 500, 50);
    if (lot.consigneeInward < 1500 || lot.consigneeInward > 12_000 || Math.abs(unitCostInGodown({ ...lot, lostInTransit: wreck, normalLoss: dry }) - rate) > 1e-9) return null;
    const right = unsold * rate;
    const total = units * (unitCost + each);
    return {
      text: `${F} sent ${count(units)} ${g.unit} of ${g.name}, costing ${rupees(unitCost)} a ${g.one}, to ${A} and paid freight of ${rupees(lot.consignorExpenses)}. On the way ${wreck} ${g.unit} were destroyed in an accident. ${A} paid ${rupees(lot.consigneeInward)} to bring the rest to the godown, where ${dry} ${g.unit} were lost ${g.how}. At the end ${unsold} ${g.unit} are unsold. What is their value?`,
      conventions: [`The loss ${g.how} is normal. The stock is valued at cost.`],
      hints: ['Take the accident out first, with its cost.', 'Then divide what is left by the good quantity.'],
      working: [
        { title: 'Cost of all, with freight', text: `${count(units)} × ${rupees(unitCost)} + ${rupees(lot.consignorExpenses)} = ${rupees(total)}, or ${rupees(unitCost + each)} a ${g.one}` },
        { title: 'Cost of what arrived', text: `${count(units - wreck)} × ${rupees(unitCost + each)} = ${rupees((units - wreck) * (unitCost + each))}` },
        { title: 'With the consignee’s expenses', text: `${rupees((units - wreck) * (unitCost + each))} + ${rupees(lot.consigneeInward)} = ${rupees(good * rate)}, for ${count(good)} good ${g.unit}` },
        { title: 'Stock', text: `${rupees(good * rate)} ÷ ${count(good)} = ${rupees(rate)}; ${unsold} × ${rupees(rate)} = ${rupees(right)}` },
      ],
      explanation: `The stock is worth ${rupees(right)}. The good ${g.unit} bear the normal loss, but the accident takes its own cost with it.`,
      answer: right,
      errors: [
        err((unsold * (total + lot.consigneeInward)) / good, 'Let the good quantity bear the accident as well.', 'An abnormal loss goes out with its own cost before the rest is spread.', true),
        err((unsold + dry) * rate, `Gave the ${g.unit} lost ${g.how} a value too.`, 'A normal loss has no value of its own. The good quantity bears it.'),
        err(unsold * (unitCost + each) + lot.consigneeInward, 'Put all the expenses of the consignee on the unsold goods.', 'They were paid for everything that arrived, sold or not.'),
        err((unsold * good * rate) / (units - wreck), 'Ignored the normal loss in the quantity.', 'The whole cost is borne by the good quantity only.'),
        err(unsold * (unitCost + each), 'Left out what the consignee paid to bring in the goods, and the normal loss.', 'Expenses up to the godown belong to the cost of the stock.'),
        err(unsold * unitCost, 'Took the bare cost.', 'Freight, unloading and the normal loss all raise the cost of a good unit.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const m = /sent ([\d,]+) .*?costing ₹ ([\d,]+) .*?freight of ₹ ([\d,]+)\. On the way (\d+) .*?paid ₹ ([\d,]+) .*?where (\d+) .*?At the end (\d+) /.exec(t);
    const [units = NaN, cost = NaN, freight = NaN, wreck = NaN, inward = NaN, dry = NaN, left = NaN] = (m ?? []).slice(1).map((x) => Number(x.replace(/,/g, '')));
    const spent = units * cost + freight;
    return (((spent * (units - wreck)) / units + inward) / (units - wreck - dry)) * left;
  },
});

const theft = figureTemplate({
  id: 'A36.theft-from-the-godown',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const g = rng.pick(LOOSE);
    const units = rng.pick([1000, 1500, 2000, 2500]);
    const dry = units * rng.pick([0.02, 0.04]);
    const good = units - dry;
    const unitCost = rng.step(g.low, g.high, 5);
    const rate = unitCost + rng.int(12, 20);
    const spent = good * rate - units * unitCost;
    const freight = Math.round((spent * 0.6) / 100) * 100;
    const inward = spent - freight;
    const rent = rng.step(1200, 3600, 200);
    const stolen = rng.step(60, 200, 20);
    if (spent < 5000 || inward < 1500) return null;
    const right = stolen * rate;
    return {
      text: `${F} sent ${count(units)} ${g.unit} of ${g.name}, costing ${rupees(unitCost)} a ${g.one}, to ${A}. Later ${stolen} ${g.unit} were stolen from the godown of ${A}, and ${dry} ${g.unit} had been lost there ${g.how}. What is the value of the abnormal loss?`,
      tables: [{ head: ['Expenses', 'Amount'], rows: [[`Freight paid by ${F}`, rupees(freight)], [`Unloading and carriage to the godown, paid by ${A}`, rupees(inward)], [`Godown rent paid by ${A}`, rupees(rent)]] }],
      conventions: [`The loss ${g.how} is normal. It is taken into account first, so the stolen goods bear their share of it.`],
      hints: ['By the time of the theft the goods were in the godown. Which expenses had been met on them?', 'Divide by the quantity left after the normal loss.'],
      working: [
        { title: 'Cost up to the godown', text: `${count(units)} × ${rupees(unitCost)} + ${plus(freight, inward)} = ${rupees(good * rate)}` },
        { title: `Cost of a good ${g.one}`, text: `${rupees(good * rate)} ÷ ${count(good)} = ${rupees(rate)}` },
        { title: 'Goods stolen', text: `${stolen} × ${rupees(rate)} = ${rupees(right)}` },
      ],
      explanation: `The loss is ${rupees(right)}. Rent is paid for keeping the goods, not for bringing them in, so it is left out.`,
      answer: right,
      errors: [
        err((stolen * good * rate) / units, 'Divided by the quantity sent.', 'The normal loss comes first, so the cost falls on the good quantity.', true),
        err((stolen * (units * unitCost + freight)) / good, 'Left out what the consignee paid to bring in the goods.', 'The goods had reached the godown, so this had been spent on them.'),
        err((stolen + dry) * rate, 'Added the normal loss to the abnormal one.', 'The normal loss is borne by the good quantity and has no value of its own.'),
        err((stolen * (good * rate + rent)) / good, 'Added the godown rent.', 'Rent recurs from month to month and is not a cost of bringing the goods in.'),
        err(stolen * unitCost, 'Took the bare cost.', 'Freight, unloading and the normal loss all raise the cost of a good unit.'),
        err((stolen * (units * unitCost + freight)) / units, 'Valued the goods as if they were lost on the way.', 'They had arrived, and a natural loss had taken place.'),
      ],
    };
  },
  check(q) {
    const units = grab(q, /sent ([\d,]+) /);
    const spent = units * grab(q, /costing ₹ ([\d,]+)/) + (q.prompt.tables?.[0]?.rows ?? []).filter((r) => !r[0]?.includes('rent')).reduce((s, r) => s + Number((r[1] ?? '').replace(/[₹ ,]/g, '')), 0);
    return (spent / (units - grab(q, /and (\d+) [a-z]+ had been lost/))) * grab(q, /Later (\d+) /);
  },
});

const D = { cost: 'Cost of each piece', sent: 'Pieces sent', freight: 'Freight paid by the consignor', hurt: 'Pieces damaged on the way', claim: 'Received from the insurer', scrap: 'Damaged pieces sold for' } as const;

const damaged = figureTemplate({
  id: 'A36.net-loss-on-damaged-goods',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const g = rng.pick(PIECES);
    const cost = rng.step(g.low, g.high, g.by);
    const sent = rng.pick([100, 150, 200, 250]);
    const each = rng.pick([12, 15, 20, 24]);
    const hurt = rng.int(8, 20);
    const pct = rng.pick([4, 5, 6, 8]);
    const value = hurt * (cost + each);
    const claim = Math.round((value * rng.pick([0.4, 0.5, 0.6])) / 100) * 100;
    const scrap = Math.round((value * rng.pick([0.15, 0.2, 0.25])) / 100) * 100;
    const fee = (scrap * pct) / 100;
    const right = value + fee - claim - scrap;
    if (!whole(fee) || fee < 40 || right < 1500) return null;
    return {
      text: `${F} sent ${g.many} to ${A}. Some were damaged in transit, and ${A} sold them as they were. What net loss on the damaged pieces goes to the Profit and Loss Account of ${F}?`,
      tables: [{ head: ['Particulars', 'Details'], rows: [[D.cost, rupees(cost)], [D.sent, String(sent)], [D.freight, rupees(sent * each)], [D.hurt, String(hurt)], [D.claim, rupees(claim)], [D.scrap, rupees(scrap)]] }],
      conventions: [`${A} earns ${pct}% commission on all sales, damaged pieces included.`],
      hints: ['Start with cost and freight of the damaged pieces.', 'Selling them also cost something.'],
      working: [
        { title: 'Value of the damaged pieces', text: `${hurt} × (${rupees(cost)} + ${rupees(sent * each)} ÷ ${sent}) = ${rupees(value)}` },
        { title: 'Commission on their sale', text: `${rupees(scrap)} × ${pct}% = ${rupees(fee)}` },
        { title: 'Net loss', text: `${plus(value, fee)} − ${rupees(claim)} − ${rupees(scrap)} = ${rupees(right)}` },
      ],
      explanation: `The net loss is ${rupees(right)}. The commission on the damaged pieces is a part of it, because it was earned by selling them.`,
      answer: right,
      errors: [
        err(right - fee, 'Left out the commission on the damaged pieces.', 'The consignee earns it on these sales too, so it adds to the loss.', true),
        err(right - hurt * each, 'Left out the freight.', 'Freight had been paid on every piece sent, damaged or not.'),
        err(right + scrap, 'Left out what the damaged pieces fetched.', 'It makes the loss smaller.'),
        err(right + claim, 'Left out the money from the insurer.', 'It makes the loss smaller.'),
        err(right - 2 * fee, 'Took the commission off the loss.', 'It is a cost, not a receipt of the consignor.'),
      ],
    };
  },
  check: (q) => {
    const hurt = val(q, D.hurt);
    return hurt * val(q, D.cost) + (val(q, D.freight) * hurt) / val(q, D.sent) - val(q, D.claim) - val(q, D.scrap) * (1 - pctOf(q, /earns (\d+)%/) / 100);
  },
});

// ---------------------------------------------------------------- c4: transit and net realisable value

const inTransit = figureTemplate({
  id: 'A36.goods-still-on-the-way',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const g = rng.pick(PIECES);
    const cost = rng.step(g.low, g.high, g.by);
    const sent = rng.pick([120, 150, 200, 240, 300]);
    const way = rng.pick([20, 30, 40, 50]);
    const each = rng.pick([20, 25, 30, 40]);
    const unload = rng.pick([10, 12, 15, 18]);
    const right = way * (cost + each);
    return {
      text: `${F} sent ${sent} ${g.many}, costing ${rupees(cost)} each, to ${A} in March 2026 and paid freight of ${rupees(sent * each)}. On 31 March 2026, ${way} of them were still on the way. ${A} had paid ${rupees((sent - way) * unload)} to unload those that had arrived. At what amount do the goods in transit stand in the Balance Sheet of ${F}?`,
      conventions: ['The goods are valued at cost.'],
      hints: ['Which expenses had been met on goods that had not arrived?'],
      working: [
        { title: 'Freight for one piece', text: `${rupees(sent * each)} ÷ ${sent} = ${rupees(each)}` },
        { title: 'Goods in transit', text: `${way} × (${rupees(cost)} + ${rupees(each)}) = ${rupees(right)}` },
      ],
      explanation: `The goods in transit are worth ${rupees(right)}: cost and freight. They still belong to ${F}.`,
      answer: right,
      errors: [
        err(way * (cost + each + unload), 'Added a share of the unloading.', 'Unloading was paid only for the pieces that had arrived.', true),
        err(way * cost, 'Left out the freight.', 'Freight had been paid on every piece sent, so it belongs to those on the way too.'),
        err(way * cost + sent * each, 'Put all the freight on the goods in transit.', 'The freight was paid for the whole lot.'),
        err(way * (cost - each), 'Deducted the freight.', 'Freight adds to the cost of the goods.'),
      ],
    };
  },
  check(q) {
    const [cost = NaN, freight = NaN] = [grab(q, /costing ₹ ([\d,]+)/), grab(q, /freight of ₹ ([\d,]+)/)];
    return grab(q, /2026, (\d+) of them/) * (cost + freight / grab(q, /sent (\d+) /));
  },
});

const nrv = figureTemplate({
  id: 'A36.stock-when-prices-fall',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const g = rng.pick(PIECES);
    const cost = rng.step(g.low, g.high, 50);
    const sent = rng.pick([100, 200, 250]);
    const [each, inward] = [rng.pick([15, 20, 25, 30]), rng.pick([10, 12, 15])];
    const left = rng.pick([20, 25, 30, 40]);
    const pct = rng.pick([5, 8, 10]);
    const price = rng.step(Math.round((cost * 0.96) / 50) * 50, Math.round((cost * 1.3) / 50) * 50, 50);
    const deliver = rng.pick([10, 15, 20]);
    const full = cost + each + inward;
    const net = price - (price * pct) / 100 - deliver;
    if (!whole(net) || Math.abs(net - full) < 0.02 * full) return null;
    const low = net < full;
    const right = left * Math.min(net, full);
    return {
      text: `${F} sent ${sent} ${g.many} costing ${rupees(cost)} each to ${A}. ${F} paid freight of ${rupees(sent * each)}, and ${A} paid ${rupees(sent * inward)} to bring them to the godown. At the end of the year ${left} are unsold. Each can now be sold for ${rupees(price)}; ${A} would earn ${pct}% commission on that and spend ${rupees(deliver)} on delivery. At what value is the unsold stock carried?`,
      conventions: ['Stock is valued at the lower of cost and net realisable value. No goods were lost.'],
      hints: ['Find both values for one piece.', 'Net realisable value is what is left after the costs of selling.'],
      working: [
        { title: 'Cost of a piece in the godown', text: `${plus(cost, each, inward)} = ${rupees(full)}` },
        { title: 'Net realisable value of a piece', text: `${rupees(price)} − ${rupees((price * pct) / 100)} − ${rupees(deliver)} = ${rupees(net)}` },
        { title: 'Stock at the lower', text: `${left} × ${rupees(Math.min(net, full))} = ${rupees(right)}` },
      ],
      explanation: low ? `A piece would bring in only ${rupees(net)}, less than its cost of ${rupees(full)}. The stock is carried at ${rupees(right)}.` : `A piece would still bring in ${rupees(net)}, more than its cost of ${rupees(full)}. The stock stays at cost, ${rupees(right)}.`,
      answer: right,
      errors: [
        low
          ? err(left * full, 'Left the stock at cost.', 'The stock would bring in less than that, so the lower value is taken.', true)
          : err(left * net, 'Took the net realisable value.', 'It is above cost here. Taking it would show a profit before the goods are sold.', true),
        err(left * price, 'Took the selling price itself.', 'Commission and delivery must still be paid out of it.'),
        err(left * cost, 'Took the bare cost.', 'Expenses up to the godown are a part of cost, and the net realisable value has to be compared with it.'),
        err(left * (net - each - inward), 'Took freight and unloading off the net realisable value.', 'They have been spent already. Only the costs still to come are deducted.'),
        err(left * (cost + each), 'Left out what the consignee paid to bring in the goods.', 'Those expenses are a part of cost.'),
      ],
    };
  },
  check(q) {
    const sent = grab(q, /sent (\d+) /);
    const cost = grab(q, /costing ₹ ([\d,]+)/) + (grab(q, /freight of ₹ ([\d,]+)/) + grab(q, /paid ₹ ([\d,]+) to bring/)) / sent;
    const net = grab(q, /sold for ₹ ([\d,]+)/) * (1 - grab(q, /earn (\d+)%/) / 100) - grab(q, /spend ₹ ([\d,]+)/);
    return grab(q, /year (\d+) are unsold/) * Math.min(cost, net);
  },
});

// ---------------------------------------------------------------- c5: commission

const S1 = { sent: 'Goods sent, at invoice price', left: 'Goods unsold, at invoice price', sales: 'Sales' } as const;

const surplus = figureTemplate({
  id: 'A36.commission-with-a-share-of-the-surplus',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const [a, b] = [rng.pick([4, 5, 6, 8]), rng.pick([15, 20, 30, 40])];
    const p = { sent: rng.step(1_20_000, 3_00_000, 5000), left: rng.step(15_000, 45_000, 5000), sales: 0 };
    const sold = p.sent - p.left;
    p.sales = Math.round((sold * (1.08 + 0.14 * rng.next())) / 500) * 500;
    const over = p.sales - sold;
    const right = (sold * a + over * b) / 100;
    if (!whole(right) || over < 6000) return null;
    return {
      text: `${A} sells goods for ${F} at invoice price or above. The commission is ${a}% of the invoice price of the goods sold, and ${b}% of whatever is obtained above it. What is the commission of ${A}?`,
      tables: [listOf(S1, p)],
      hints: ['First find the invoice price of the goods sold.'],
      working: [
        { title: 'Invoice price of goods sold', text: `${rupees(p.sent)} − ${rupees(p.left)} = ${rupees(sold)}` },
        { title: 'Obtained above it', text: `${rupees(p.sales)} − ${rupees(sold)} = ${rupees(over)}` },
        { title: 'Commission', text: `${rupees(sold)} × ${a}% + ${rupees(over)} × ${b}% = ${rupees(right)}` },
      ],
      explanation: `The commission is ${rupees(right)}. The first rate is on the invoice price, not on the sales.`,
      answer: right,
      errors: [
        err((p.sales * a + over * b) / 100, 'Took the first rate on the sales.', 'These terms put it on the invoice price of the goods sold.', true),
        err((p.sent * a + over * b) / 100, 'Took the first rate on all the goods sent.', 'Nothing is earned on goods that are still unsold.'),
        err((over * b) / 100, 'Left out the first part.', 'It is earned on every sale at invoice price or above.'),
        err((sold * a) / 100, 'Left out the share of the surplus.', 'The goods were sold above the invoice price.'),
        err((sold * a + over * (a + b)) / 100, 'Took both rates on the surplus.', 'The first rate covers the invoice price only.'),
      ],
    };
  },
  check(q) {
    const sold = val(q, S1.sent) - val(q, S1.left);
    return (sold * grab(q, /is (\d+)% of the invoice/) + (val(q, S1.sales) - sold) * grab(q, /and (\d+)% of whatever/)) / 100;
  },
});

// ---------------------------------------------------------------- c6: advances and the final draft

const S2 = { sent: 'Goods sent, at invoice price', left: 'Goods unsold at the year end, at invoice price', sales: 'Sales of the year' } as const;

const deposit = figureTemplate({
  id: 'A36.security-deposit-carried-forward',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const pct = rng.pick([20, 25, 40, 60, 70, 75, 80]);
    const sent = rng.step(1_00_000, 2_50_000, 5000);
    const p = { sent, left: Math.round((sent * rng.pick([0.2, 0.3, 0.4, 0.6, 0.65, 0.7])) / 5000) * 5000, sales: 0 };
    p.sales = Math.round(((p.sent - p.left) * (1.05 + 0.1 * rng.next())) / 500) * 500;
    const right = (p.left * pct) / 100;
    if (!whole(right)) return null;
    return {
      text: `${A} paid ${F} a security deposit of ${pct}% of the invoice price of the goods sent. As the goods are sold, the same share of the deposit is set off against what ${A} owes. How much of the deposit is carried forward at the year end?`,
      tables: [listOf(S2, p)],
      hints: ['The deposit is security for goods. Which goods are still there?'],
      working: [{ title: 'Deposit for the unsold goods', text: `${rupees(p.left)} × ${pct}% = ${rupees(right)}` }],
      explanation: `${rupees(right)} stays to the credit of ${A}, as security for goods that are still unsold. The rest has been set off.`,
      answer: right,
      errors: [
        err(((p.sent - p.left) * pct) / 100, 'Carried forward the part for the goods sold.', 'That part is set off against the money owed for them.', true),
        err((p.sent * pct) / 100, 'Carried forward the whole deposit.', 'The part for goods already sold has done its work.'),
        err((p.left * (100 - pct)) / 100, 'Took the part of the price that the deposit did not cover.', `The deposit was ${pct}% of the invoice price.`),
        err(((p.sent * pct) / 100) * (p.sales / p.sent), 'Took the share on the sales.', 'The deposit was worked on the invoice price of the goods, not on what they were sold for.'),
        err(p.left, 'Took the invoice price of the unsold goods.', 'Only a share of it was deposited.'),
      ],
    };
  },
  check: (q) => (val(q, S2.left) * grab(q, /deposit of (\d+)%/)) / 100,
});

const R = { cash: 'Cash sales', credit: 'Credit sales', bad: 'Customers who cannot pay', due: 'Customers who will pay next month', spent: 'Expenses paid for the consignor', bill: 'Bill accepted by the consignee as an advance' } as const;

const draft = figureTemplate({
  id: 'A36.final-draft-without-del-credere',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const pct = rng.pick([5, 6, 8, 10]);
    const p = { cash: rng.step(60_000, 1_20_000, 1000), credit: rng.step(80_000, 1_60_000, 1000), bad: rng.step(2000, 6000, 500), due: rng.step(8000, 24_000, 1000), spent: rng.step(3000, 9000, 500), bill: rng.step(30_000, 60_000, 5000) };
    const fee = ((p.cash + p.credit) * pct) / 100;
    const got = p.cash + p.credit - p.bad - p.due;
    const right = got - p.spent - fee - p.bill;
    if (right < 40_000) return null;
    return {
      text: `${A} sold goods for ${F} and earns ${pct}% commission on total sales, with no del credere commission. ${A} sends what has been collected and is due to ${F}. How much is the bank draft?`,
      tables: [listOf(R, p)],
      conventions: ['The bill has been met or will be met by the consignee on its due date.'],
      hints: ['Who runs the risk of the customers when no del credere commission is paid?', 'Start with the money that has really come in.'],
      working: [
        { title: 'Collected', text: `${plus(p.cash, p.credit)} − ${rupees(p.bad)} − ${rupees(p.due)} = ${rupees(got)}` },
        { title: 'Commission', text: `${rupees(p.cash + p.credit)} × ${pct}% = ${rupees(fee)}` },
        { title: 'Draft', text: `${rupees(got)} − ${rupees(p.spent)} − ${rupees(fee)} − ${rupees(p.bill)} = ${rupees(right)}` },
      ],
      explanation: `The draft is for ${rupees(right)}. Without a del credere commission the customers owe ${F}, so ${A} sends only what they have paid.`,
      answer: right,
      errors: [
        err(right + p.bad + p.due, 'Made the consignee answer for the credit customers.', 'That would need a del credere commission. Here the customers are debtors of the consignor.', true),
        err(right + p.due, 'Included money that customers will pay next month.', 'It has not been collected, and the consignee has not promised it.'),
        err(right + p.bill, 'Left out the bill.', 'It was an advance, so it is set off.'),
        err(right + ((p.bad + p.due) * pct) / 100, 'Took the commission on the money collected.', 'It is on total sales.'),
        err(right - p.bad, 'Deducted the bad debts twice.', 'They are left out of the money collected, and that is enough.'),
      ],
    };
  },
  check: (q) => (val(q, R.cash) + val(q, R.credit)) * (1 - grab(q, /earns (\d+)%/) / 100) - val(q, R.bad) - val(q, R.due) - val(q, R.spent) - val(q, R.bill),
});

// ---------------------------------------------------------------- c7: the whole account, and working back

const P = { sent: 'Pieces sent', invoice: 'Invoice price of each piece', freight: 'Freight paid by the consignor', lost: 'Pieces destroyed on the way, not insured', inward: 'Paid by the consignee to bring in the rest', sold: 'Pieces sold', price: 'Selling price of each piece' } as const;

const profit = figureTemplate({
  id: 'A36.profit-with-goods-at-invoice-price',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const g = rng.pick(PIECES);
    const l = rng.pick(LOADS);
    const cost = rng.step(g.low, g.high, g.by);
    const invoice = invoiceOf(cost, l);
    const sent = rng.pick([100, 120, 150, 200]);
    const lost = rng.pick([5, 8, 10]);
    const [each, inward] = [rng.pick([10, 15, 20]), rng.pick([5, 8, 10])];
    const left = rng.pick([12, 15, 20, 25]);
    const sold = sent - lost - left;
    const price = Math.round((invoice * (1 + 0.12 * rng.next())) / 10) * 10;
    const pct = rng.pick([5, 6, 8]);
    const fee = (sold * price * pct) / 100;
    if (!whole(invoice, fee)) return null;
    const res = consignmentResult({ units: sent, unitCost: cost, consignorExpenses: sent * each, consigneeInward: (sent - lost) * inward, lostInTransit: lost, unitsSold: sold, sales: sold * price, commission: fee });
    const right = res.profit;
    const inStock = left * (invoice - cost);
    if (right < 0.04 * sold * price) return null;
    return {
      text: `${F} sent ${g.many} to ${A} at an invoice price that includes a loading of ${l.text}. What profit does the Consignment Account show?`,
      tables: [{ head: ['Particulars', 'Details'], rows: [[P.sent, String(sent)], [P.invoice, rupees(invoice)], [P.freight, rupees(sent * each)], [P.lost, String(lost)], [P.inward, rupees((sent - lost) * inward)], [P.sold, String(sold)], [P.price, rupees(price)]] }],
      conventions: [`${A} earns ${pct}% of the sales, del credere commission included. The abnormal loss is charged to the Profit and Loss Account. The rest is unsold.`],
      hints: ['Bring everything back to cost first.', 'Only the pieces sold can bring a profit, so their cost is enough.'],
      working: [
        { title: 'Cost of a piece in the godown', text: `${rupees(cost)} + freight ${rupees(each)} + ${rupees(inward)} to bring it in = ${rupees(cost + each + inward)}` },
        { title: 'Sales less commission', text: `${sold} × ${rupees(price)} = ${rupees(sold * price)}; less ${rupees(fee)} = ${rupees(sold * price - fee)}` },
        { title: 'Profit', text: `${rupees(sold * price - fee)} − ${sold} × ${rupees(cost + each + inward)} = ${rupees(right)}` },
      ],
      explanation: `The profit is ${rupees(right)}. The full account gives the same: the loss and the unsold stock are both credited at cost with their expenses.`,
      answer: right,
      errors: [
        err(right + inStock, 'Left the loading in the unsold stock.', 'The stock was credited at invoice price, so a profit not yet earned stays in the account.', true),
        err(right - res.transitLoss, 'Charged the abnormal loss to the consignment.', 'It is taken out by a credit and goes to the Profit and Loss Account.'),
        err(right + fee, 'Left out the commission.', 'It is a cost of the consignment.'),
        err(right - left * (each + inward), 'Valued the unsold stock without its expenses.', 'Freight and the expenses up to the godown belong to it.'),
        err(right + (left + lost) * (invoice - cost), 'Left the loading in the stock and in the goods destroyed.', 'Both were credited at invoice price, and both must come down to cost.'),
      ],
    };
  },
  check(q) {
    const [sent, lost, sold, invoice] = [val(q, P.sent), val(q, P.lost), val(q, P.sold), val(q, P.invoice)];
    const cost = invoice * (1 - printedShare(q)) + val(q, P.freight) / sent + val(q, P.inward) / (sent - lost);
    return sold * (val(q, P.price) * (1 - pctOf(q, /earns (\d+)%/) / 100) - cost);
  },
});

const B = { draft: 'Bank draft in final settlement', bill: 'Bill accepted earlier as an advance', spent: 'Expenses deducted', bad: 'Bad debts deducted', freight: 'Freight that the consignor had paid', left: 'Goods still unsold, at invoice price' } as const;

const salesBack = figureTemplate({
  id: 'A36.sales-from-the-final-draft',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const pct = rng.pick([4, 5, 6, 8, 10]);
    const sales = rng.step(1_80_000, 4_80_000, 5000);
    const fee = (sales * pct) / 100;
    const p = { draft: 0, bill: rng.step(20_000, 60_000, 5000), spent: rng.step(3000, 12_000, 500), bad: rng.step(1000, 5000, 250), freight: rng.step(4000, 9000, 500), left: rng.step(20_000, 60_000, 5000) };
    p.draft = sales - fee - p.bill - p.spent - p.bad;
    const before = sales - fee;
    if (!whole(fee) || p.draft < 60_000) return null;
    return {
      text: `The account sales from ${A} has been damaged and the sales cannot be read. ${F} knows that ${A} earns ${pct}% commission on gross sales, without del credere commission. What were the gross sales?`,
      tables: [listOf(B, p)],
      conventions: ['All customers other than the bad debts have paid.'],
      hints: ['Add back whatever the consignee took off before sending the draft.', `What is left is ${100 - pct}% of the sales.`],
      working: [
        { title: 'Sales less commission', text: `${plus(p.draft, p.bill, p.spent, p.bad)} = ${rupees(before)}` },
        { title: 'Gross sales', text: `${rupees(before)} × 100 ÷ ${100 - pct} = ${rupees(sales)}` },
      ],
      explanation: `The gross sales were ${rupees(sales)}. The commission is ${pct}% of the sales, not of what is left after it.`,
      answer: sales,
      errors: [
        err((before * (100 + pct)) / 100, 'Added the commission on the amount left after it.', `What is left is ${100 - pct}% of the sales, so it has to be divided and not raised by ${pct}%.`, true),
        err(before, 'Forgot the commission.', 'It was deducted before the draft was sent.'),
        err(((before - p.bill) * 100) / (100 - pct), 'Left out the bill.', 'It was a payment on account of these sales.'),
        err(((before - p.bad) * 100) / (100 - pct), 'Left out the bad debts.', 'The goods were sold, though the money did not come.'),
        err(((before + p.freight) * 100) / (100 - pct), 'Added the freight of the consignor.', 'The consignor paid it directly, so the consignee had no reason to deduct it.'),
        err(((before + p.left) * 100) / (100 - pct), 'Added the unsold goods.', 'They are not sold, so they are neither in the sales nor in the draft.'),
      ],
    };
  },
  check: (q) => (val(q, B.draft) + val(q, B.bill) + val(q, B.spent) + val(q, B.bad)) / (1 - grab(q, /earns (\d+)%/) / 100),
});

const costBack = figureTemplate({
  id: 'A36.cost-of-goods-sent-from-the-sales',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { F, A } = pickPair(rng);
    const l = rng.pick(LOADS);
    const above = rng.pick([5, 10, 15, 20]);
    const [c1, c2] = [rng.step(80_000, 2_00_000, 4000), rng.step(40_000, 1_20_000, 4000)];
    const [i1, i2] = [invoiceOf(c1, l), invoiceOf(c2, l)];
    const high = (i2 * (100 + above)) / 100;
    const left = rng.step(20_000, 60_000, 4000);
    if (!whole(i1, i2, high)) return null;
    const right = c1 + c2 + left;
    return {
      text: `${F} sends goods to ${A} at an invoice price that includes a loading of ${l.text}. ${A} sold a part at invoice price for ${rupees(i1)} and another part at ${above}% above invoice price for ${rupees(high)}. The unsold goods cost ${F} ${rupees(left)}. What was the cost of all the goods sent?`,
      conventions: ['Expenses are left out. No goods were lost.'],
      hints: ['Bring all the sales down to invoice price first, and then to cost.'],
      working: [
        { title: 'Second part at invoice price', text: `${rupees(high)} × 100 ÷ ${100 + above} = ${rupees(i2)}` },
        { title: 'Goods sold at cost', text: `${rupees(i1 + i2)} less loading of ${rupees(i1 + i2 - c1 - c2)} = ${rupees(c1 + c2)}` },
        { title: 'Goods sent', text: `${plus(c1 + c2, left)} = ${rupees(right)}` },
      ],
      explanation: `Goods costing ${rupees(right)} were sent. The unsold goods are given at cost already.`,
      answer: right,
      errors: [
        err(i1 + high - loadOf(i1 + high, l) + left, 'Left the extra price in the second part.', 'It was sold above the invoice price, so it must first come down to it.', true),
        err(i1 + i2 - wrongLoadOf(i1 + i2, l) + left, 'Took the loading on the wrong base.', 'Check whether the rate is on cost or on the invoice price.'),
        err(c1 + c2 + left - loadOf(left, l), 'Took loading out of the unsold goods.', 'Their cost is given, so there is no loading in it.'),
        err(c1 + c2, 'Left out the unsold goods.', 'They were sent too.'),
        err(i1 + i2 + left, 'Added goods at invoice price to goods at cost.', 'All must be on one base before they are added.'),
      ],
    };
  },
  check(q) {
    const sold = grab(q, /invoice price for ₹ ([\d,]+) and/) + grab(q, /above invoice price for ₹ ([\d,]+)/) / (1 + grab(q, /at (\d+)% above/) / 100);
    return sold * (1 - printedShare(q)) + grab(q, /cost [A-Z][\w ]+? ₹ ([\d,]+)/);
  },
});

export const figureTemplates: Template[] = [
  loadingLost, unsoldQuantity, inTransit, deposit, netLoading, stockAfterLosses, theft, damaged, surplus, nrv, draft, profit, salesBack, costBack,
].map(twoMarks);
