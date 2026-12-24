/** C08 figure templates on stock differences, slow stock, and the losses that arise while material is used. */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, readNumber, rupees } from './costing.shared';
import { twoMarks } from './C10.shared';
import { pickItem } from './C07.shared';
import { RATE } from './C08.shared';

const paise = RATE.text;

// ---------------------------------------------------------------- c5

const trueBalance = figureTemplate({
  id: 'C08.stock-record-put-right', conceptId: 'c5', difficulty: 'easy', format: COUNT,
  build(rng) {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const shown = rng.step(400, 1500, 10);
    const issue = rng.step(30, 120, 10);
    const receipt = rng.step(40, 200, 20);
    const back = rng.step(10, 60, 5);
    if (new Set([issue, receipt, back]).size < 3) return null;
    const answer = shown - issue - receipt + back;
    return {
      text: `The bin card of ${i.name} at ${f} shows ${count(shown)} ${i.many}. A check finds that an issue of ${count(issue)} ${i.many} was never entered, a receipt of ${count(receipt)} ${i.many} was entered twice, and ${count(back)} ${i.many} returned by a job were left out. If nothing was lost, how many ${i.many} should a count find?`,
      hints: ['For each slip, ask whether the card shows too much or too little.'],
      working: [
        { title: 'Issue left out', text: `The card shows too much: − ${count(issue)}` },
        { title: 'Receipt entered twice', text: `The card shows too much: − ${count(receipt)}` },
        { title: 'Return left out', text: `The card shows too little: + ${count(back)}` },
        { title: 'Right balance', text: `${count(shown)} − ${count(issue)} − ${count(receipt)} + ${count(back)} = ${count(answer)} ${i.many}` },
      ],
      explanation: `The two slips that made the card too high are taken off, and the return is added: ${count(answer)} ${i.many}.`,
      answer,
      errors: [
        err(shown - issue + receipt + back, 'Added the receipt once more.', 'It is on the card twice already, so one entry comes off.', true),
        err(shown - issue - receipt - back, 'Took off the goods returned.', 'They came back into the store, so they are added.'),
        err(shown + issue - receipt + back, 'Added the issue.', 'The goods left the store, so the balance is lower.'),
        err(shown - issue - 2 * receipt + back, 'Took off both entries of the receipt.', 'The goods did come in once, so one entry stays.'),
        err(shown - issue + back, 'Passed over the receipt entered twice.', 'One of its two entries has to come off.'),
      ],
    };
  },
  check: (q) => grab(q, /shows ([\d,]+)/) - grab(q, /issue of ([\d,]+)/) - grab(q, /receipt of ([\d,]+)/) + grab(q, /and ([\d,]+) \w+ returned/),
});

const shortage = figureTemplate({
  id: 'C08.abnormal-part-of-a-shortage', conceptId: 'c5', difficulty: 'medium', format: RUPEES,
  build(rng) {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const issued = rng.step(4000, 12_000, 500);
    const pct = rng.pick([1, 2]);
    const normal = (issued * pct) / 100;
    const extra = Math.round((normal * (0.5 + 1.1 * rng.next())) / 5) * 5;
    const book = rng.step(900, 2500, 50);
    const rate = rng.step(20, 90, 5);
    const answer = extra * rate;
    if (extra === normal || extra <= 0) return null;
    return {
      text: `At the end of the year the stores ledger of ${f} shows ${count(book)} ${i.many} of ${i.name} at ${rupees(rate)}. A count finds ${count(book - normal - extra)}. The firm issued ${count(issued)} ${i.many} in the year, and a loss of ${pct}% of the quantity issued is normal in handling. What value is charged to the Costing Profit and Loss Account?`,
      hints: ['How much was missing in all?', 'How much of it was to be expected?'],
      working: [
        { title: 'Shortage', text: `${count(book)} − ${count(book - normal - extra)} = ${count(normal + extra)} ${i.many}` },
        { title: 'Normal loss', text: `${pct}% of ${count(issued)} = ${count(normal)} ${i.many}` },
        { title: 'Abnormal loss', text: `${count(normal + extra)} − ${count(normal)} = ${count(extra)} ${i.many} × ${rupees(rate)} = ${rupees(answer)}` },
      ],
      explanation: `Of the ${count(normal + extra)} ${i.many} missing, ${count(normal)} are normal and stay in the cost of production. The other ${count(extra)}, worth ${rupees(answer)}, are a loss.`,
      answer,
      errors: [
        err((normal + extra) * rate, 'Charged the whole shortage.', 'The part that is normal in handling is a cost of production.', true),
        err(normal * rate, 'Took the normal part.', 'That part stays in cost. The rest is written off.'),
        err(Math.max(0, normal + extra - (book * pct) / 100) * rate, 'Took the normal loss on the stock left.', 'The question gives the normal loss on the quantity issued.'),
        err((normal * 2 + extra) * rate, 'Added the normal loss to the shortage.', 'The shortage found already contains the normal loss.'),
        err((extra * rate) / 2, 'Halved the abnormal part.', 'All of the abnormal shortage is written off.'),
      ],
    };
  },
  check: (q) => (grab(q, /shows ([\d,]+)/) - grab(q, /count finds ([\d,]+)/) - (grab(q, /issued ([\d,]+)/) * (percents(q)[0] ?? NaN)) / 100) * (amounts(q)[0] ?? NaN),
});

// ---------------------------------------------------------------- c6

const slowest = computedTextTemplate({
  id: 'C08.slowest-moving-item', conceptId: 'c6', difficulty: 'medium',
  build(rng) {
    const f = pickFirm(rng);
    const names = rng.shuffle(['Brackets', 'Couplings', 'Gaskets', 'Hinges', 'Pulleys', 'Rivets', 'Springs', 'Washers']).slice(0, 4);
    // The slowest item has a large stock, and the item with the least use a small one, so use alone misleads.
    const plans = rng.shuffle([
      { ratio: rng.pick([0.7, 0.8]), average: rng.step(90_000, 120_000, 10_000), swing: rng.pick([-0.2, -0.1]) },
      { ratio: rng.pick([2, 2.5]), average: 20_000, swing: rng.pick([-0.2, -0.1, 0.1, 0.2]) },
      { ratio: rng.pick([1.5, 4]), average: rng.step(60_000, 140_000, 10_000), swing: rng.pick([-0.2, -0.1, 0.1, 0.2]) },
      { ratio: rng.pick([5, 8]), average: rng.step(40_000, 140_000, 10_000), swing: rng.pick([-0.2, -0.1, 0.1, 0.2]) },
    ]);
    const rows = plans.map((p, k) => {
      const swing = Math.round(p.average * p.swing);
      const used = Math.round(p.ratio * p.average);
      return { name: names[k] as string, ratio: p.ratio, open: p.average + swing, close: p.average - swing, buy: used - 2 * swing, average: p.average, used };
    });
    const by = (key: (r: (typeof rows)[number]) => number) => rows.reduce((a, b) => (key(b) < key(a) ? b : a));
    const slow = by((r) => r.ratio);
    const lures = [by((r) => r.used), by((r) => -r.close), by((r) => r.buy)].filter((r) => r !== slow);
    const key = lures[0] ?? rows.find((r) => r !== slow);
    if (rows.some((r) => r.buy <= 0) || key === undefined) return null;
    // Least used and slowest must differ, or the ratio need not be worked out.
    if (by((r) => r.used) === slow || by((r) => r.buy) === slow) return null;
    return {
      text: `The store of ${f} wants to find the item that moves slowest. Judge by the stock turnover ratio. Which item is it?`,
      tables: [table(['Item', 'Opening stock', 'Purchases', 'Closing stock'], rows.map((r) => [r.name, rupees(r.open), rupees(r.buy), rupees(r.close)]))],
      conventions: ['Stock turnover ratio is material used ÷ average of opening and closing stock.'],
      hints: ['Material used is opening stock + purchases − closing stock.'],
      working: rows.map((r) => ({ title: r.name, text: `(${rupees(r.open)} + ${rupees(r.buy)} − ${rupees(r.close)}) ÷ ${rupees(r.average)} = ${rupees(r.used)} ÷ ${rupees(r.average)} = ${toDecimals(r.ratio, 1)} times` })),
      explanation: `${slow.name} turn over only ${toDecimals(slow.ratio, 1)} times a year. The ratio sets use against the stock held, so an item with small use need not be the slowest.`,
      correct: slow.name,
      errors: rows
        .filter((r) => r !== slow)
        .map((r) =>
          err(
            r.name,
            r === by((x) => x.used) ? 'Chose the item with the least material used.' : r === by((x) => -x.close) ? 'Chose the item with the largest closing stock.' : 'Chose an item that moves faster.',
            `${r.name} turn over ${toDecimals(r.ratio, 1)} times, and ${slow.name.toLowerCase()} only ${toDecimals(slow.ratio, 1)} times.`,
            r === key ? true : undefined,
          ),
        ),
    };
  },
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => {
      const [o, p, c] = [readNumber(r[1]), readNumber(r[2]), readNumber(r[3])];
      return { name: r[0] ?? '', pace: (o + p - c) / (o + c) };
    });
    return rows.reduce((a, b) => (b.pace < a.pace ? b : a)).name;
  },
});

const obsolete = figureTemplate({
  id: 'C08.loss-on-obsolete-stock', conceptId: 'c6', difficulty: 'medium', format: RUPEES,
  build(rng) {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const qty = rng.step(200, 900, 50);
    const rate = rng.step(60, 200, 10);
    const sale = (rate * rng.pick([20, 25, 30, 40])) / 100;
    const cost = Math.round((qty * sale * (0.1 + 0.25 * rng.next())) / 100) * 100;
    const answer = qty * (rate - sale) + cost;
    if (sale % 1 !== 0 || cost === 0) return null;
    return {
      text: `A change of design leaves ${f} with ${count(qty)} ${i.many} of ${i.name} that it can no longer use. The stores ledger shows this stock at ${rupees(rate)} a ${i.one}. A dealer takes all of it at ${rupees(sale)} a ${i.one}, and the firm pays ${rupees(cost)} for carriage to the dealer. What loss is written off?`,
      hints: ['What does the firm really get, after its own costs?'],
      working: [
        { title: 'Value in the ledger', text: `${count(qty)} × ${rupees(rate)} = ${rupees(qty * rate)}` },
        { title: 'Net money received', text: `${count(qty)} × ${rupees(sale)} − ${rupees(cost)} = ${rupees(qty * sale - cost)}` },
        { title: 'Loss', text: `${rupees(qty * rate)} − ${rupees(qty * sale - cost)} = ${rupees(answer)}` },
      ],
      explanation: `The goods brought in ${rupees(qty * sale - cost)} after carriage, against ${rupees(qty * rate)} in the ledger. The loss of ${rupees(answer)} goes to the Costing Profit and Loss Account.`,
      answer,
      errors: [
        err(qty * (rate - sale), 'Left out the cost of carriage.', 'It lowers what the firm really gets, so the loss is larger.', true),
        err(qty * (rate - sale) - cost, 'Took the carrying cost off the loss.', 'It is one more cost, so it adds to the loss.'),
        err(qty * rate, 'Wrote off the whole value.', 'What the dealer pays lowers the loss.'),
        err(qty * rate + cost, 'Left out the sale money.', 'What the dealer pays lowers the loss.'),
        err(qty * sale - cost, 'Gave the money received.', 'The loss is what the ledger showed less this money.'),
      ],
    };
  },
  check: (q) => grab(q, /with ([\d,]+)/) * ((amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN)) + (amounts(q)[2] ?? NaN),
});

// ---------------------------------------------------------------- c7

const MAKES = ['steel trays', 'tin lids', 'metal clips', 'wall hooks', 'brass knobs', 'door plates', 'tool handles', 'machine covers'] as const;

const scrapCredit = figureTemplate({
  id: 'C08.material-cost-after-scrap', conceptId: 'c7', difficulty: 'easy', format: RUPEES,
  build(rng) {
    const [f, m] = [pickFirm(rng), rng.pick(MAKES)];
    const qty = rng.step(400, 1500, 100);
    const rate = rng.step(60, 180, 10);
    const pct = rng.pick([5, 6, 8, 10, 12]);
    const scrap = (qty * pct) / 100;
    const price = rng.step(10, 40, 5);
    const answer = qty * rate - scrap * price;
    return {
      text: `${f} issued ${count(qty)} kg of metal at ${rupees(rate)} a kg for a lot of ${m}. Cutting leaves scrap of ${pct}% of the metal, as expected. The scrap was sold at ${rupees(price)} a kg. What is the material cost of the good output?`,
      hints: ['The good output bears the cost of all the metal. What makes it smaller?'],
      working: [
        { title: 'Metal issued', text: `${count(qty)} × ${rupees(rate)} = ${rupees(qty * rate)}` },
        { title: 'Scrap sold', text: `${pct}% of ${count(qty)} = ${count(scrap)} kg × ${rupees(price)} = ${rupees(scrap * price)}` },
        { title: 'Material cost', text: `${rupees(qty * rate)} − ${rupees(scrap * price)} = ${rupees(answer)}` },
      ],
      explanation: `Normal scrap belongs to the cost of the good output, less what it is sold for: ${rupees(answer)}.`,
      answer,
      errors: [
        err((qty - scrap) * rate, 'Took the scrap off at the price paid for the metal.', 'The scrap brings in only its own sale price.', true),
        err(qty * rate, 'Left out the money from the scrap.', 'What normal scrap brings in lowers the cost of the good output.'),
        err(qty * rate + scrap * price, 'Added the money from the scrap.', 'It is money received, so it lowers the cost.'),
        err((qty - scrap) * rate - scrap * price, 'Took the scrap off twice.', 'The metal stays in the cost in full. Only the sale money comes off.'),
        err(qty * rate + scrap * rate, 'Added the cost of the scrap once more.', 'The metal issued already contains it.'),
      ],
    };
  },
  check(q) {
    const [rate = NaN, price = NaN] = amounts(q);
    const qty = grab(q, /issued ([\d,]+)/);
    return qty * (rate - ((percents(q)[0] ?? NaN) / 100) * price);
  },
});

const jobScrap = figureTemplate({
  id: 'C08.job-cost-with-abnormal-scrap', conceptId: 'c7', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const [f, m] = [pickFirm(rng), rng.pick(MAKES)];
    const qty = rng.step(500, 2000, 100);
    const pct = rng.pick([4, 5, 6, 8, 10]);
    const normal = (qty * pct) / 100;
    const extra = Math.round((normal * (0.4 + 0.9 * rng.next())) / 5) * 5;
    const rate = rng.step(80, 200, 10);
    const price = rng.step(10, 40, 5);
    const answer = qty * rate - normal * price - extra * rate;
    if (extra <= 0 || extra === normal) return null;
    return {
      text: `A job for ${m} at ${f} drew ${count(qty)} kg of metal at ${rupees(rate)} a kg. Scrap of ${pct}% is normal on this work. A wrongly set machine raised the scrap to ${count(normal + extra)} kg. All of it was sold at ${rupees(price)} a kg. What material cost should the job bear?`,
      conventions: ['Abnormal scrap is valued at the price paid for the metal.'],
      hints: ['Split the scrap into its normal and its abnormal part.', 'The job bears the normal part only.'],
      working: [
        { title: 'Metal issued', text: `${count(qty)} × ${rupees(rate)} = ${rupees(qty * rate)}` },
        { title: 'Normal scrap sold', text: `${pct}% of ${count(qty)} = ${count(normal)} kg × ${rupees(price)} = ${rupees(normal * price)}` },
        { title: 'Abnormal scrap', text: `${count(normal + extra)} − ${count(normal)} = ${count(extra)} kg × ${rupees(rate)} = ${rupees(extra * rate)}` },
        { title: 'Borne by the job', text: `${rupees(qty * rate)} − ${rupees(normal * price)} − ${rupees(extra * rate)} = ${rupees(answer)}` },
      ],
      explanation: `The job bears ${rupees(answer)}. The ${count(extra)} kg of abnormal scrap leave its cost at ${rupees(rate)} a kg, and their loss, less the sale money, goes to the Costing Profit and Loss Account.`,
      answer,
      errors: [
        err(qty * rate - (normal + extra) * price, 'Treated all the scrap as normal.', 'The scrap beyond the normal is kept out of the cost of the job at its full cost.', true),
        err(qty * rate - extra * rate, 'Left out the money from the normal scrap.', 'It lowers the cost of the job.'),
        err(qty * rate - (normal + extra) * rate, 'Took off all the scrap at cost.', 'Normal scrap stays in the cost of the job, less its sale money.'),
        err(qty * rate - normal * price - extra * (rate - price), 'Left the sale money of the abnormal scrap with the job.', 'That money lowers the loss written off, not the cost of the job.'),
        err(qty * rate - normal * price, 'Took notice of the normal scrap only.', 'The cost of the abnormal scrap has to leave the job.'),
      ],
    };
  },
  check(q) {
    const [rate = NaN, price = NaN] = amounts(q);
    const qty = grab(q, /drew ([\d,]+)/);
    const normal = (qty * (percents(q)[0] ?? NaN)) / 100;
    return (qty - (grab(q, /scrap to ([\d,]+)/) - normal)) * rate - normal * price;
  },
});

const defectives = figureTemplate({
  id: 'C08.cost-per-unit-with-defectives', conceptId: 'c7', difficulty: 'complex', format: RATE,
  build(rng) {
    const [f, m] = [pickFirm(rng), rng.pick(MAKES)];
    const units = rng.step(200, 1000, 50);
    const base = rng.step(120, 400, 5);
    const pct = rng.pick([4, 5, 6, 8, 10]);
    const normal = (units * pct) / 100;
    const extra = Math.round(normal * (0.4 + 0.9 * rng.next()));
    const repair = rng.step(20, 90, 5);
    if (normal % 1 !== 0 || extra === 0) return null;
    const answer = base + (normal * repair) / units;
    return {
      text: `${f} made a batch of ${count(units)} ${m} at a cost of ${rupees(units * base)}. Of these, ${count(normal + extra)} turned out defective and were put right at ${rupees(repair)} each. In this work ${pct}% of the units are normally defective. The rest came from a careless setting. What is the cost of one good unit?`,
      hints: ['Which part of the repair cost belongs to the batch?', 'After repair, how many good units are there?'],
      working: [
        { title: 'Normal defectives', text: `${pct}% of ${count(units)} = ${count(normal)} units × ${rupees(repair)} = ${rupees(normal * repair)}` },
        { title: 'Cost of the batch', text: `${rupees(units * base)} + ${rupees(normal * repair)} = ${rupees(units * base + normal * repair)}` },
        { title: 'Cost of one unit', text: `÷ ${count(units)} = ${paise(answer)}` },
      ],
      explanation: `All ${count(units)} units are good after repair. The repair of the ${count(normal)} normal defectives is part of their cost, and the other repairs, ${rupees(extra * repair)}, are written off: ${paise(answer)} a unit.`,
      answer,
      errors: [
        err(base + ((normal + extra) * repair) / units, 'Added all the repair cost.', 'The repairs beyond the normal come from carelessness and are written off.', true),
        err(base, 'Left out the repair cost.', 'Putting right the normal defectives is part of the cost of the batch.'),
        err((units * base + normal * repair) / (units - normal), 'Divided by the units that needed no repair.', 'The defective units were put right, so they are good output too.'),
        err((units * base) / (units - normal - extra), 'Treated the defective units as lost.', 'Defectives can be repaired. They are not spoiled.'),
        err(base + repair, 'Added the repair cost of one unit to every unit.', 'Only the defective units needed repair.'),
        err(base - (normal * repair) / units, 'Took the repair cost off.', 'It is one more cost.'),
      ],
    };
  },
  check(q) {
    const [cost = NaN, repair = NaN] = amounts(q);
    const units = grab(q, /batch of ([\d,]+)/);
    return cost / units + (repair * (percents(q)[0] ?? NaN)) / 100;
  },
});

export const lossTemplates: Template[] = [trueBalance, shortage, slowest, obsolete, scrapCredit, jobScrap, defectives].map((t) => twoMarks(t));
