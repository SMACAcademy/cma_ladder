/**
 * K25 figure templates: entries at each trigger point, balances that are left in the books, conversion cost under- or over-allocated,
 * material worked back from the output, and what the books miss when stock is not small.
 */
import type { CommonError, McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { backflush, workedBack, type TriggerPoints } from '@/engine/strategic/backflush';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { signedErrors } from '../C/C22.shared';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, val } from '../C/costing.shared';
import { dec, keyed, pickFirm, retry, twoMarks, whole, wholeSlips } from './K22.shared';

const GOODS = ['fans', 'mixers', 'lamps', 'heaters', 'kettles', 'scales', 'clocks', 'toasters'] as const;
const NO_STOCK = 'There was no stock of any kind at the start of the month.';
const AT_STANDARD = 'Material was bought at its standard price.';
const TO_COGS = 'Conversion cost that is under- or over-allocated goes to cost of goods sold at the end of the month.';
const UNIT = ['Material', 'Labour', 'Overhead'] as const;

/** Standard cost of a unit, made and sold units of a month. */
function month(rng: Rng) {
  const [m, l, o] = [rng.step(120, 700, 10), rng.step(40, 240, 10), rng.step(40, 260, 10)];
  const made = rng.step(1200, 6000, 100);
  const sold = made - rng.step(100, 900, 50);
  return { m, l, o, c: l + o, full: m + l + o, made, sold, goods: rng.pick(GOODS) };
}
const standards = (x: { m: number; l: number; o: number }) => table(['Standard cost of a unit', 'Amount'], [['Material', rupees(x.m)], ['Labour', rupees(x.l)], ['Overhead', rupees(x.o)]]);
const unitCost = (q: McqQuestion) => { const [m = NaN, l = NaN, o = NaN] = UNIT.map((u) => val(q, u)); return { m, c: l + o }; };
const made = (q: McqQuestion) => grab(q, /finished ([\d,]+) /);
const sold = (q: McqQuestion) => grab(q, /and sold ([\d,]+)/);

// ---------------------------------------------------------------- balances (c5)

const materialLeft = figureTemplate({
  id: 'K25.balance-of-raw-and-in-process',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build: retry((rng) => {
    const x = month(rng);
    const left = rng.step(100, 800, 50) * x.m;
    const bought = x.made * x.m + left;
    return {
      text: `${pickFirm(rng)} books its costs at two trigger points: the purchase of material and the completion of good units. In its first month it bought material for ${rupees(bought)}, finished ${count(x.made)} ${x.goods} and sold ${count(x.sold)}. What **balance** is left on the raw and in process account at the end of the month?`,
      tables: [standards(x)],
      conventions: [AT_STANDARD, NO_STOCK],
      hints: ['Which entry takes material out of this account? How many units does it count?'],
      working: [
        { title: 'Taken out at completion', text: `${count(x.made)} × ${rupees(x.m)} = ${rupees(x.made * x.m)}` },
        { title: 'Balance', text: `${rupees(bought)} − ${rupees(x.made * x.m)} = ${rupees(left)}` },
      ],
      explanation: `${rupees(left)}. It is the material in the store and in units that are not finished. The account does not tell how much lies where.`,
      answer: left,
      errors: keyed(rng, wholeSlips([
        err(bought - x.sold * x.m, 'Took out the material of the units sold.', 'Completion is the trigger point, so the units finished count.'),
        err(bought - x.made * x.full, 'Took out the full cost of the finished units.', 'This account holds material only.'),
        err((x.made - x.sold) * x.m, 'Gave the material in the unsold finished units.', 'It has moved on to finished goods.'),
        err((x.made - x.sold) * x.full, 'Gave the balance of finished goods.', 'The question asks for the other stock account.'),
        err(bought - (2 * x.made - x.sold) * x.m, 'Took out the unsold units twice.', 'They left once, on the day they were finished.'),
      ]), 3),
    };
  }),
  check: (q) => (amounts(q)[0] ?? NaN) - made(q) * unitCost(q).m,
});

const finishedLeft = figureTemplate({
  id: 'K25.balance-of-finished-goods',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build: retry((rng) => {
    const x = month(rng);
    const open = rng.step(100, 700, 50);
    const sale = x.made + open - rng.step(150, 900, 50);
    const answer = (open + x.made - sale) * x.full;
    if (sale === x.made) return null;
    return {
      text: `${pickFirm(rng)} uses backflush accounting with one trigger point for all costs, the completion of good units. The month began with ${count(open)} finished ${x.goods} in stock. The firm finished ${count(x.made)} and sold ${count(sale)}. What is the **balance of finished goods** at the end of the month?`,
      tables: [standards(x)],
      conventions: ['The standard cost did not change.'],
      hints: ['How many units are left?', 'What does a finished unit carry in this choice: material alone, or its full standard cost?'],
      working: [
        { title: 'Units left', text: `${count(open)} + ${count(x.made)} − ${count(sale)} = ${count(open + x.made - sale)}` },
        { title: 'Standard cost of a unit', text: `${rupees(x.m)} + ${rupees(x.l)} + ${rupees(x.o)} = ${rupees(x.full)}` },
        { title: 'Balance', text: `${count(open + x.made - sale)} × ${rupees(x.full)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. At completion a unit gets its material and its conversion cost in one entry, so stock stands at full standard cost.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err((open + x.made - sale) * x.m, 'Valued the units at material only.', 'That would be so if conversion cost were allocated at the sale.'),
        err((x.made - sale) * x.full, 'Left out the units from the month before.', 'They were in stock as well.'),
        err((open + x.made - sale) * (x.m + x.l), 'Left out the overhead.', 'Conversion cost is labour and overhead.'),
        err(open * x.full, 'Took the units at the start.', 'The number in stock has changed.'),
        err((2 * open + x.made - sale) * x.full, 'Counted the opening units twice.', 'Add them once.'),
      ]), 2),
    };
  }),
  check: (q) => { const { m, c } = unitCost(q); return (grab(q, /began with ([\d,]+) /) + made(q) - sold(q)) * (m + c); },
});

const debts = figureTemplate({
  id: 'K25.debts-the-books-do-not-show',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build: retry((rng) => {
    const x = month(rng);
    const extra = rng.step(300, 1500, 50) * x.m;
    const bought = x.made * x.m + extra;
    const paid = Math.round((bought * rng.pick([0.4, 0.5, 0.6, 0.7, 0.75])) / 1000) * 1000;
    if (paid >= x.made * x.m) return null;
    return {
      text: `The cost books of ${pickFirm(rng)} have a single trigger point. When good units are finished, suppliers are credited with the standard material of these units. In its first month the firm received material for ${rupees(bought)} on credit, finished ${count(x.made)} ${x.goods} and paid suppliers ${rupees(paid)}. Payments are booked on the day they are made. How much of its **debt to suppliers** do these books leave out at the end of the month?`,
      tables: [table(['Standard cost of a unit', 'Amount'], [['Material', rupees(x.m)], ['Conversion cost', rupees(x.c)]])],
      conventions: [AT_STANDARD, NO_STOCK],
      hints: ['What does the firm really owe?', 'What do the books say that it owes?'],
      working: [
        { title: 'Really owed', text: `${rupees(bought)} − ${rupees(paid)} = ${rupees(bought - paid)}` },
        { title: 'In the books', text: `${count(x.made)} × ${rupees(x.m)} − ${rupees(paid)} = ${rupees(x.made * x.m - paid)}` },
        { title: 'Left out', text: `${rupees(bought - paid)} − ${rupees(x.made * x.m - paid)} = ${rupees(extra)}` },
      ],
      explanation: `${rupees(extra)}. This is the material that has arrived and is not yet in a finished unit. Neither the stock nor the debt is in the books. With small stocks the gap is small. Here the firm needs a list of deliveries beside its books.`,
      answer: extra,
      errors: keyed(rng, wholeSlips([
        err(bought - paid, 'Gave the whole debt.', 'A part of it was booked when the units were finished.'),
        err(x.made * x.m - paid, 'Gave the debt that the books do show.', 'The question asks for the part that is missing.'),
        err(bought - x.made * x.full, 'Credited suppliers with the full cost of a unit.', 'They are owed for material only.'),
        err(paid, 'Took the payments for the missing part.', 'The payments are in the books.'),
        err(bought - x.made * x.c, 'Took the conversion cost of the finished units for their material.', 'Suppliers are credited with the material.'),
      ]), 2),
    };
  }),
  check: (q) => { const [bought = NaN, paid = NaN] = amounts(q); return bought - paid - (made(q) * val(q, 'Material') - paid); },
});

/** How a question states the trigger points: 'The books have …'. */
const SAID: Record<TriggerPoints, string> = {
  'purchase and completion': 'two trigger points, the purchase of material and the completion of good units',
  'purchase and sale': 'two trigger points, the purchase of material and the sale of good units',
  completion: 'one trigger point for all costs, the completion of good units',
  sale: 'one trigger point for all costs, the sale of good units',
};
const pointsIn = (q: McqQuestion): TriggerPoints => {
  const hit = (Object.keys(SAID) as TriggerPoints[]).find((k) => q.prompt.text.includes(SAID[k]));
  if (!hit) throw new Error('no trigger points in the question');
  return hit;
};
const later = (p: TriggerPoints) => p === 'sale' || p === 'purchase and sale';

const stockAccount = figureTemplate({
  id: 'K25.one-stock-account-at-material-cost',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const x = month(rng);
    const [openRaw, openUnits, lying] = [rng.step(50, 400, 50), rng.step(50, 500, 50), rng.step(50, 500, 50)];
    const sale = openUnits + x.made - rng.step(100, 800, 50);
    const bought = (x.made + lying - openRaw) * x.m;
    const answer = (openRaw + openUnits) * x.m + bought - sale * x.m;
    const left = openUnits + x.made - sale;
    if (sale <= 0 || left === openUnits || answer <= 0) return null;
    return {
      text: `${pickFirm(rng)} has ${SAID['purchase and sale']}. Its single stock account carries the material of everything that is not yet sold. At the start of the month it stood at ${rupees((openRaw + openUnits) * x.m)}, of which ${rupees(openUnits * x.m)} was for finished ${x.goods}. The firm bought material for ${rupees(bought)}, finished ${count(x.made)} ${x.goods} and sold ${count(sale)}. What is the **balance of this account** at the end?`,
      tables: [standards(x)],
      conventions: [AT_STANDARD],
      hints: ['Which event takes material out of the account?'],
      working: [
        { title: 'In', text: `${rupees((openRaw + openUnits) * x.m)} + ${rupees(bought)} = ${rupees((openRaw + openUnits) * x.m + bought)}` },
        { title: 'Out at the sale', text: `${count(sale)} × ${rupees(x.m)} = ${rupees(sale * x.m)}` },
        { title: 'Balance', text: rupees(answer) },
      ],
      explanation: `${rupees(answer)}. No entry is made when units are finished. The ${count(left)} unsold ${x.goods} are still in the account, at ${rupees(x.m)} each and not at ${rupees(x.full)}.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err((openRaw + openUnits) * x.m + bought - x.made * x.m, 'Took material out when units were finished.', 'Completion is no trigger point here.'),
        err(answer + left * x.c, 'Added conversion cost to the unsold units.', 'It is allocated only when units are sold.'),
        err(openRaw * x.m + bought - sale * x.m, 'Left out the finished units at the start.', 'Their material was in the account too.'),
        err(answer - left * x.m, 'Left out the finished units at the end.', 'Their material leaves the account with the sale.'),
        err((openRaw + openUnits) * x.m + bought - sale * x.full, 'Took out the full cost of the units sold.', 'The account holds material only.'),
      ]), 2),
    };
  }),
  check: (q) => { const [open = NaN, , bought = NaN] = amounts(q); return open + bought - sold(q) * unitCost(q).m; },
});

// ---------------------------------------------------------------- conversion cost (c4)

const allocatedWay = (n: number): string => `${rupees(Math.abs(n))} ${n > 0 ? 'over' : 'under'}-allocated`;
const WRONG_WAY = { mistake: 'Read the direction the wrong way round.', why: 'More spent than charged to goods is under-allocated. Less spent is over-allocated.' };

const leftOver = computedTextTemplate({
  id: 'K25.conversion-cost-left-over',
  conceptId: 'c4',
  difficulty: 'medium',
  build: retry((rng) => {
    const x = month(rng);
    const points = rng.pick(['purchase and completion', 'purchase and sale', 'completion', 'sale'] as const);
    const n = later(points) ? x.sold : x.made;
    const other = later(points) ? x.made : x.sold;
    const wages = Math.round((x.made * x.l) / 1000 + rng.int(-12, 12)) * 1000;
    const over = x.made * x.c - wages + (rng.bool() ? 1 : -1) * rng.step(4000, 60_000, 1000);
    const out = n * x.c - wages - over;
    if (over < 0.6 * x.made * x.o || over > 1.6 * x.made * x.o || out === n * x.l - wages) return null;
    const slips: CommonError<number>[] = [
      err(other * x.c - wages - over, `Charged the units ${later(points) ? 'finished' : 'sold'}.`, `The trigger point is the ${later(points) ? 'sale' : 'completion'} of units.`, true),
      err(n * x.l - wages, 'Looked at labour only.', 'Conversion cost is labour and overhead.'),
      err(n * x.o - over, 'Looked at overhead only.', 'Conversion cost is labour and overhead.'),
      err(out + (other - n) * x.l, `Charged the labour of the units ${later(points) ? 'finished' : 'sold'}, and the overhead of the others.`, 'Labour and overhead follow the same trigger point.'),
    ];
    const errors = signedErrors(rng, out, slips, allocatedWay, WRONG_WAY);
    if (errors === null) return null;
    return {
      text: `${pickFirm(rng)} uses backflush accounting with ${SAID[points]}. In July it finished ${count(x.made)} ${x.goods} and sold ${count(x.sold)}. Actual wages came to ${rupees(wages)} and actual overhead to ${rupees(over)}. How much conversion cost is **under- or over-allocated** in July?`,
      tables: [standards(x)],
      conventions: [NO_STOCK],
      hints: ['At which event is conversion cost charged to goods?', 'Compare what was charged at standard with what was spent.'],
      working: [
        { title: 'Charged to goods', text: `${count(n)} × (${rupees(x.l)} + ${rupees(x.o)}) = ${rupees(n * x.c)}` },
        { title: 'Spent', text: `${rupees(wages)} + ${rupees(over)} = ${rupees(wages + over)}` },
        { title: 'Left over', text: allocatedWay(out) },
      ],
      explanation: `${allocatedWay(out)}. The ${count(n)} units ${later(points) ? 'sold' : 'finished'} took over ${rupees(n * x.c)}, and ${rupees(wages + over)} was spent.${later(points) ? ' In this choice the conversion cost of unsold units stays on the account too, and so ends in the cost of the month.' : ''}`,
      correct: allocatedWay(out),
      errors,
    };
  }),
  check: (q) => {
    const { c } = unitCost(q);
    const [wages = NaN, over = NaN] = amounts(q);
    return allocatedWay((later(pointsIn(q)) ? sold(q) : made(q)) * c - wages - over);
  },
});

const cogs = figureTemplate({
  id: 'K25.cost-of-goods-sold-of-the-month',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const x = month(rng);
    const points = rng.pick(['purchase and completion', 'purchase and sale', 'completion', 'sale'] as const);
    const n = later(points) ? x.sold : x.made;
    const spent = x.made * x.c + (rng.bool() ? 1 : -1) * rng.step(6000, 60_000, 1000);
    const bought = (x.made + rng.step(0, 400, 50)) * x.m;
    const b = backflush(points, { bought, made: x.made, sold: x.sold, material: x.m, conversion: x.c, spent });
    return {
      text: `In its first month ${pickFirm(rng)} bought material for ${rupees(bought)} and spent ${rupees(spent)} on labour and overhead. It finished ${count(x.made)} ${x.goods} and sold ${count(x.sold)}. Its backflush accounting has ${SAID[points]}. What is the **cost of goods sold** of the month, after all entries?`,
      tables: [standards(x)],
      conventions: [AT_STANDARD, NO_STOCK, TO_COGS],
      hints: ['Begin with the units sold at full standard cost.', 'How much conversion cost has been charged to goods, and how much was spent?'],
      working: [
        { title: 'Units sold at standard', text: `${count(x.sold)} × ${rupees(x.full)} = ${rupees(x.sold * x.full)}` },
        { title: 'Conversion cost charged', text: `${count(n)} × ${rupees(x.c)} = ${rupees(b.allocated)}` },
        { title: b.under > 0 ? 'Under-allocated' : 'Over-allocated', text: `${rupees(Math.abs(b.under))}, ${b.under > 0 ? 'added' : 'taken off'}` },
        { title: 'Cost of goods sold', text: rupees(b.cogs) },
      ],
      explanation: `${rupees(b.cogs)}. ${later(points) ? `Conversion cost is charged at the sale, so all that was spent in the month ends in this figure: ${count(x.sold)} × ${rupees(x.m)} of material and ${rupees(spent)}.` : `The ${count(x.made - x.sold)} unsold units keep ${rupees(x.c)} of conversion cost each in stock.`}`,
      answer: b.cogs,
      errors: keyed(rng, wholeSlips([
        err(x.sold * x.full, 'Stopped before the last entry.', 'The conversion cost that is left over goes here as well.'),
        err(x.sold * x.full - b.under, `${b.under > 0 ? 'Took off' : 'Added'} what is left over.`, b.under > 0 ? 'More was spent than charged, so the cost rises.' : 'Less was spent than charged, so the cost falls.'),
        err(x.sold * x.full + spent - (later(points) ? x.made : x.sold) * x.c, `Charged conversion cost to the units ${later(points) ? 'finished' : 'sold'}.`, `The trigger point is the ${later(points) ? 'sale' : 'completion'}.`),
        err(x.made * x.full + b.under, 'Took the units finished.', 'Only units sold belong in this figure.'),
        err(x.sold * x.m + bought - x.made * x.m + spent, 'Added the material that is not yet used.', 'It has not been sold.'),
      ]), 3),
    };
  }),
  check: (q) => {
    const { m, c } = unitCost(q);
    const spent = amounts(q)[1] ?? NaN;
    return later(pointsIn(q)) ? sold(q) * m + spent : sold(q) * m + spent - (made(q) - sold(q)) * c;
  },
});

const workBack = figureTemplate({
  id: 'K25.actual-conversion-cost-worked-back',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build: retry((rng) => {
    const x = month(rng);
    const share = rng.pick([40, 50, 60, 75]);
    x.m = (x.full * share) / 100;
    x.c = x.full - x.m;
    if (!whole(x.m)) return null;
    const under = (rng.bool() ? 1 : -1) * rng.step(8000, 60_000, 2000);
    const finished = (x.made - x.sold) * x.full;
    const real = x.made * x.c + under;
    const sales = x.sold * x.full + under;
    return {
      text: `A flood has spoilt a part of the records of ${pickFirm(rng)}. It books its costs at the purchase of material and the completion of good units. This is still known of June: ${count(x.made)} ${x.goods} were finished, and finished goods stood at ${rupees(finished)} at the end. Cost of goods sold, after all entries, was ${rupees(sales)}. A unit has a standard cost of ${rupees(x.full)}, of which ${share}% is material. How much **conversion cost was really spent** in June?`,
      conventions: [NO_STOCK, TO_COGS],
      hints: ['How many units were sold? The balance of finished goods tells it.', 'What is in cost of goods sold beside the units sold at standard?'],
      working: [
        { title: 'Units sold', text: `${count(x.made)} − ${rupees(finished)} ÷ ${rupees(x.full)} = ${count(x.sold)}` },
        { title: under > 0 ? 'Under-allocated' : 'Over-allocated', text: `${rupees(sales)} against ${count(x.sold)} × ${rupees(x.full)} = ${rupees(x.sold * x.full)}: ${rupees(Math.abs(under))}` },
        { title: 'Charged to goods', text: `${count(x.made)} × ${rupees(x.c)} = ${rupees(x.made * x.c)}` },
        { title: 'Spent', text: `${rupees(x.made * x.c)} ${under > 0 ? '+' : '−'} ${rupees(Math.abs(under))} = ${rupees(real)}` },
      ],
      explanation: `${rupees(real)}. The books keep conversion cost at standard. What was really spent shows only through the sum that is left over at the end of the month.`,
      answer: real,
      errors: keyed(rng, wholeSlips([
        err(x.made * x.c - under, `${under > 0 ? 'Took off' : 'Added'} what was left over.`, under > 0 ? 'Cost of goods sold lies above standard, so more was spent than charged.' : 'Cost of goods sold lies below standard, so less was spent than charged.'),
        err(x.sold * x.c + under, 'Charged conversion cost to the units sold.', 'Completion is the trigger point.'),
        err(x.made * x.c, 'Gave the cost charged at standard.', 'Actual cost differs from it by what is left over.'),
        err(x.made * x.full + under, 'Included the material.', 'Conversion cost is labour and overhead only.'),
        err(x.made * x.m + under, 'Took the share of the material.', `The ${share}% are material. The rest is conversion cost.`),
      ]), 3),
    };
  }),
  check: (q) => {
    const [finished = NaN, sales = NaN, full = NaN] = amounts(q);
    const n = grab(q, /June: ([\d,]+) /);
    return sales - (n - finished / full) * full + (n * full * (100 - (percents(q)[0] ?? NaN))) / 100;
  },
});

// ---------------------------------------------------------------- entries (c3)

const entryOf = (debit: string, a: number, credits: readonly (readonly [string, number])[]) => `Debit ${debit} ${rupees(a)}; credit ${credits.map(([n, v]) => `${n} ${rupees(v)}`).join(' and ')}`;
const NOTHING = 'No entry is made at this point';
type Moment = 'completion' | 'sale';

function entries(points: TriggerPoints, moment: Moment, x: { m: number; c: number; made: number; sold: number }) {
  const CC = 'conversion cost';
  const supply = points === 'completion' || points === 'sale' ? 'suppliers' : points === 'purchase and sale' ? 'material stock' : 'raw and in process';
  const wrongSupply = supply === 'suppliers' ? 'raw and in process' : 'suppliers';
  const why = supply === 'suppliers' ? 'These books have no account for raw material. Suppliers are credited at this point.' : 'Suppliers were credited on the day of the purchase.';
  const at = later(points) ? 'sale' : 'completion';
  const n = at === 'sale' ? x.sold : x.made;
  const other = at === 'sale' ? x.made : x.sold;
  const debit = at === 'sale' ? 'cost of goods sold' : 'finished goods';
  const wrongDebit = at === 'sale' ? 'finished goods' : 'cost of goods sold';
  const line = (d: string, k: number, s: string) => entryOf(d, k * (x.m + x.c), [[s, k * x.m], [CC, k * x.c]]);
  const flow = line(debit, n, supply);
  const slips = [
    err(line(debit, n, wrongSupply), `Credited ${wrongSupply} with the material.`, why),
    err(line(debit, other, supply), `Used the units ${at === 'sale' ? 'finished' : 'sold'}.`, `The entry is made at the ${at}.`),
    err(line(wrongDebit, n, supply), `Debited ${wrongDebit}.`, at === 'sale' ? 'These books have no account for finished goods.' : 'The goods are finished, but not all of them are sold.'),
  ];
  if (moment === at) return { correct: flow, slips: [...slips, err(NOTHING, 'Took this event for one that is not booked.', `The ${at} is a trigger point here.`)], at };
  // Completion in books whose last point is the sale.
  return {
    correct: NOTHING,
    slips: [
      err(line('finished goods', x.made, supply), 'Booked the finished units.', 'These books wait for the sale. They have no account for finished goods.'),
      err(line('work in progress', x.made, supply), 'Booked the units as work in progress.', 'Backflush accounting has no such account.'),
      err(line('cost of goods sold', x.made, supply), 'Took finished units for units sold.', 'Only a sale brings cost into this account.'),
      err(entryOf('finished goods', x.made * x.m, [[supply, x.made * x.m]]), 'Moved the material alone.', 'Nothing at all is booked before the sale.'),
    ],
    at,
  };
}

const entry = computedTextTemplate({
  id: 'K25.entry-for-the-event',
  conceptId: 'c3',
  difficulty: 'medium',
  build: retry((rng) => {
    const x = month(rng);
    const points = rng.pick(['purchase and completion', 'purchase and sale', 'completion', 'sale'] as const);
    const moment: Moment = later(points) && rng.bool(0.7) ? 'sale' : 'completion';
    const e = entries(points, moment, x);
    const k = rng.int(0, 1);
    return {
      text: `${pickFirm(rng)} uses backflush accounting with ${SAID[points]}. In a month it finished ${count(x.made)} ${x.goods} and sold ${count(x.sold)}. The standard cost of a unit is ${rupees(x.m)} for material and ${rupees(x.c)} for conversion. Which entry is made for the **${moment === 'sale' ? 'sale' : 'completion'} of the units** of this month?`,
      conventions: [NO_STOCK, 'All units are entered in one sum for the month.'],
      hints: ['Is this event a trigger point of the firm?', 'Which accounts do these books have?'],
      working: [{ title: 'Trigger point', text: `Conversion cost joins the goods at the ${e.at}.` }, { title: 'Entry', text: e.correct }],
      explanation: e.correct === NOTHING
        ? 'The sale is the point at which cost is charged to goods. Until then finished units leave no trace in these books, which is one reason why few of them should be waiting.'
        : `The entry works back from ${count(moment === 'sale' ? x.sold : x.made)} units. ${points === 'completion' || points === 'sale' ? 'Purchases were not booked, so suppliers are credited now.' : 'The material was booked when it arrived, so it now leaves that account.'}`,
      correct: e.correct,
      errors: e.slips.map((s, i) => ({ value: s.value, mistake: s.mistake, why: s.why, ...(i === k ? { key: true as const } : {}) })),
    };
  }),
  check: (q) => {
    const [m = NaN, c = NaN] = amounts(q);
    return entries(pointsIn(q), /\*\*sale of the units\*\*/.test(q.prompt.text) ? 'sale' : 'completion', { m, c, made: made(q), sold: sold(q) }).correct;
  },
});

// ---------------------------------------------------------------- material worked back (c6)

const yielded = figureTemplate({
  id: 'K25.material-behind-good-units',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const [kg, price] = [rng.pick([0.4, 0.5, 0.8, 1.2, 1.5, 2, 2.5]), rng.step(60, 400, 20)];
    const lost = rng.pick([4, 5, 8, 10, 12, 20]);
    const started = rng.step(2000, 12_000, 500);
    const good = (started * (100 - lost)) / 100;
    const answer = (started - good) * kg * price;
    if (!whole(good, good * kg, started * kg, answer)) return null;
    return {
      text: `Each casting that ${pickFirm(rng)} starts takes ${kg} kg of metal at ${rupees(price)} a kg. ${lost}% of all castings that are started fail the final test and are thrown away. The system takes metal out of the books only for good castings, ${kg} kg each. Last month ${count(good)} good castings were finished. By how much does this leave the **stock of metal in the books too high**?`,
      conventions: ['Nothing is paid for the thrown-away castings. No casting was half done at the start or at the end.'],
      hints: ['How many castings must be started for this number of good ones?', 'The percentage is on castings started, not on good ones.'],
      working: [
        { title: 'Started', text: `${count(good)} ÷ ${dec((100 - lost) / 100)} = ${count(started)}` },
        { title: 'Thrown away', text: `${count(started)} − ${count(good)} = ${count(started - good)}` },
        { title: 'Metal not taken out', text: `${count(started - good)} × ${kg} kg × ${rupees(price)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. The output is the only thing that the system sees. So the bill of materials must hold the metal of a good casting with its normal loss: ${kg} ÷ ${dec((100 - lost) / 100)} kg. Else the books show metal that lies on the scrap heap.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err((good * lost * kg * price) / 100, `Took ${lost}% of the good castings.`, 'The loss is a percentage of the castings started, which are more.'),
        err(good * kg * price, 'Gave the metal that was taken out.', 'The question asks for the metal that should have been taken out as well.'),
        err((started - good) * price, 'Took one kg for each casting.', `Each takes ${kg} kg.`),
        err(started * kg * price, 'Gave the metal of all castings.', 'That of the good ones has already left the books.'),
        err(((started * lost) / (100 - lost)) * kg * price, 'Divided once too often.', 'The castings lost are the started ones less the good ones.'),
      ]), 2),
    };
  }),
  check: (q) => { const good = grab(q, /month ([\d,]+) good castings/); const w = (percents(q)[0] ?? NaN) / 100; return ((good * w) / (1 - w)) * grab(q, /takes ([\d.]+) kg/) * (amounts(q)[0] ?? NaN); },
});

const shortage = figureTemplate({
  id: 'K25.shortage-that-a-count-shows',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const [each, price] = [rng.pick([2, 3, 4, 5, 6]), rng.step(20, 180, 5)];
    const x = month(rng);
    const [opening, scrap, gap] = [rng.step(500, 3000, 100), rng.step(50, 600, 10), rng.step(40, 500, 10)];
    const lying = rng.step(400, 2500, 50);
    const bought = x.made * each + scrap + gap + lying - opening;
    const w = workedBack({ opening, bought, counted: lying, made: x.made, each, reportedScrap: scrap });
    if (bought <= 0 || w.gap !== gap) return null;
    return {
      text: `${pickFirm(rng)} takes parts out of its books only when ${x.goods} are finished, ${each} parts for each one. Broken parts are reported and taken out as well. June began with ${count(opening)} parts. The firm bought ${count(bought)}, finished ${count(x.made)} ${x.goods} and reported ${count(scrap)} broken parts. A count at the end of June finds ${count(lying)} parts. A part costs ${rupees(price)}. What is the value of the parts that are **missing without a report**?`,
      conventions: [`No ${x.goods} were half done at the start or at the end. The start of June was counted too.`],
      hints: ['What should be left by the books?', 'Compare it with the count.'],
      working: [
        { title: 'Taken out of the books', text: `${count(x.made)} × ${each} + ${count(scrap)} = ${count(w.called)}` },
        { title: 'Left by the books', text: `${count(opening)} + ${count(bought)} − ${count(w.called)} = ${count(w.book)}` },
        { title: 'Missing', text: `${count(w.book)} − ${count(lying)} = ${count(gap)}` },
        { title: 'Value', text: `${count(gap)} × ${rupees(price)} = ${rupees(gap * price)}` },
      ],
      explanation: `${rupees(gap * price)}. Backflush accounting works out what should have been used. It cannot see what really was. Only a count brings the ${count(gap)} parts to light, and the sooner it is done, the easier it is to find the reason.`,
      answer: gap * price,
      errors: keyed(rng, wholeSlips([
        err((gap + scrap) * price, 'Counted the broken parts as missing.', 'They were reported and are out of the books.'),
        err(scrap * price, 'Gave the value of the broken parts.', 'These are known. The question asks for the others.'),
        err(Math.abs(gap - scrap) * price, 'Took off the broken parts twice.', 'They leave the books once.'),
        err(w.book * price, 'Gave what should be left by the books.', 'Most of these parts are there.'),
        err(lying * price, 'Gave the value of the parts counted.', 'These are the parts that are there.'),
      ]), 3),
    };
  }),
  check: (q) => (grab(q, /began with ([\d,]+) parts/) + grab(q, /bought ([\d,]+),/) - made(q) * grab(q, /finished, (\d+) parts/) - grab(q, /reported ([\d,]+) broken/) - grab(q, /finds ([\d,]+) parts/)) * (amounts(q)[0] ?? NaN),
});

const tooWay = (n: number) => `${rupees(Math.abs(n))} too ${n > 0 ? 'high' : 'low'}`;
const oldBill = computedTextTemplate({
  id: 'K25.old-bill-after-a-design-change',
  conceptId: 'c6',
  difficulty: 'medium',
  build: retry((rng) => {
    const x = month(rng);
    const [a, less, pa] = [rng.pick([4, 6, 8, 10, 12]), rng.pick([1, 2, 3, 4]), rng.step(4, 30, 2)];
    const [b, pb] = [rng.pick([1, 2]), rng.step(6, 48, 2)];
    const since = rng.step(200, 1000, 50);
    const n = x.made;
    const now = a - less;
    if (now < 2 || since >= n) return null;
    // Screws: the books took out more than was used, so their stock is too low. Clamps: nothing was taken out.
    const each = b * pb - less * pa;
    const out = (n - since) * each;
    if (Math.abs(each) < 4) return null;
    const errors = signedErrors(rng, out, [
      err(n * each, 'Counted all units of the month.', `The first ${count(since)} were made by the old design.`, true),
      err(-(n - since) * less * pa, 'Looked at the screws only.', 'The clamps are missing from the bill, so the books took none out.'),
      err((n - since) * b * pb, 'Looked at the clamps only.', 'The books also took out screws that nobody used.'),
      err(since * each, 'Counted the units of the old design.', 'For these the bill was right.'),
      err((n - since) * (b * pb + less * pa), 'Added the two errors.', 'They work in opposite directions.'),
    ], tooWay, { mistake: 'Read the direction the wrong way round.', why: 'What was used but not taken out leaves the stock in the books too high.' });
    if (errors === null) return null;
    return {
      text: `By its bill of materials a unit of ${pickFirm(rng)} holds ${a} screws. After the first ${count(since)} units of May the design changed: a unit now needs ${now} screws and ${b === 1 ? 'a new clamp' : `${b} new clamps`}. Nobody changed the bill. The books take out material by this bill when units are finished. ${count(n)} units were finished in May. A screw costs ${rupees(pa)} and a clamp ${rupees(pb)}. All purchases were booked. By how much is the **stock of screws and clamps together** wrong in the books at the end of May?`,
      conventions: ['Nothing was half done at the start or at the end. No screw or clamp was lost.'],
      hints: ['What did the books take out for each new unit, and what was really used?', 'One error makes the stock too low, the other too high.'],
      working: [
        { title: 'New units', text: `${count(n)} − ${count(since)} = ${count(n - since)}` },
        { title: 'Screws', text: `${less} too many taken out for each: ${rupees(less * pa)} too low` },
        { title: 'Clamps', text: `${b} not taken out for each: ${rupees(b * pb)} too high` },
        { title: 'Together', text: `${count(n - since)} × ${rupees(Math.abs(each))} = ${tooWay(out)}` },
      ],
      explanation: `${tooWay(out)}. The two errors hide a part of each other, so a look at the total would show too little. A design change has to reach the bill of materials on the same day.`,
      correct: tooWay(out),
      errors,
    };
  }),
  check: (q) => {
    const [pa = NaN, pb = NaN] = amounts(q);
    const clamps = /a new clamp/.test(q.prompt.text) ? 1 : grab(q, /and (\d+) new clamps/);
    return tooWay((grab(q, /([\d,]+) units were finished/) - grab(q, /first ([\d,]+) units/)) * (clamps * pb - (grab(q, /holds (\d+) screws/) - grab(q, /now needs (\d+) screws/)) * pa));
  },
});

// ---------------------------------------------------------------- when stock is not small (c7)

const gapWay = (n: number) => `${rupees(Math.abs(n))} ${n > 0 ? 'higher' : 'lower'}`;
const profitGap = computedTextTemplate({
  id: 'K25.profit-against-full-costing',
  conceptId: 'c7',
  difficulty: 'complex',
  build: retry((rng) => {
    const x = month(rng);
    const [f0, w0] = [rng.step(100, 1200, 50), rng.step(100, 900, 50)];
    const [f1, w1] = [rng.step(100, 1200, 50), rng.step(100, 900, 50)];
    const done = rng.pick([40, 50, 60, 80]);
    const points = rng.pick(['purchase and completion', 'purchase and sale'] as const);
    const [df, dw] = [f1 - f0, w1 - w0];
    const wip = (dw * done * x.c) / 100;
    const out = -(points === 'purchase and sale' ? df * x.c + wip : wip);
    if (!whole(wip) || df === 0 || dw === 0 || Math.abs(out) < 2000) return null;
    const errors = signedErrors(rng, out, [
      points === 'purchase and sale'
        ? err(-df * x.c, 'Left out the units in process.', 'They too would carry conversion cost in full costing.', true)
        : err(-(df * x.c + wip), 'Counted the finished units as well.', 'With completion as a trigger point they carry their conversion cost in both ways.', true),
      err(-(points === 'purchase and sale' ? (df + dw) * x.c : dw * x.c), 'Took the units in process as fully done.', `They are ${done}% done.`),
      err(-(points === 'purchase and sale' ? df * x.full + dw * x.m + wip : dw * x.m + wip), 'Counted the material too.', 'The material of unsold units stands in the stock in both ways.'),
      err(-(points === 'purchase and sale' ? df * x.c - wip : (f1 * x.c + (w1 * done * x.c) / 100)), 'Did not follow the change in stock.', 'What was missing at the start came back during the month.'),
      err(-((points === 'purchase and sale' ? f1 * x.c : 0) + (w1 * done * x.c) / 100), 'Looked at the end of the month only.', 'What was missing at the start came back during the month.'),
    ], gapWay, { mistake: 'Read the direction the wrong way round.', why: 'If less conversion cost is kept in stock, more of it is charged now, and the profit is lower.' });
    if (errors === null) return null;
    return {
      text: `${pickFirm(rng)} uses backflush accounting with ${SAID[points]}. Conversion cost is ${rupees(x.c)} a unit at standard, and material ${rupees(x.m)}. The table shows its ${x.goods} in units. Those in process are on average ${done}% done, with all material in them. How does the **profit of the month** in the backflush books compare with full costing at standard cost?`,
      tables: [table(['Units', 'Start of the month', 'End of the month'], [['In process', count(w0), count(w1)], ['Finished', count(f0), count(f1)]])],
      conventions: ['In both ways, conversion cost that is under- or over-allocated goes to cost of goods sold in the same month.', 'Sales and actual costs are the same.'],
      hints: ['Which units carry conversion cost in full costing, and which in these books?', 'Only the change during the month touches the profit.'],
      working: [
        { title: 'Left out of these books', text: points === 'purchase and sale' ? 'Conversion cost of finished units and of units in process' : 'Conversion cost of units in process' },
        ...(points === 'purchase and sale' ? [{ title: 'Finished units', text: `${df > 0 ? '+' : '−'}${count(Math.abs(df))} × ${rupees(x.c)} = ${df > 0 ? '' : '−'}${rupees(Math.abs(df * x.c))}` }] : []),
        { title: 'Units in process', text: `${dw > 0 ? '+' : '−'}${count(Math.abs(dw))} × ${done}% × ${rupees(x.c)} = ${dw > 0 ? '' : '−'}${rupees(Math.abs(wip))}` },
        { title: 'Profit', text: `Cost kept in stock by full costing ${out < 0 ? 'rose' : 'fell'} by ${rupees(Math.abs(out))}, so the backflush profit is ${gapWay(out)}` },
      ],
      explanation: `${gapWay(out)}. ${points === 'purchase and sale' ? 'With the sale as the last point, no unsold unit carries conversion cost.' : 'With completion as a point, finished units carry their full cost in both ways. Only the units in process differ.'} As long as such stocks stay the same or are close to nil, the two profits agree.`,
      correct: gapWay(out),
      errors,
    };
  }),
  check: (q) => {
    const c = amounts(q)[0] ?? NaN;
    const w = ((val(q, 'In process', 2) - val(q, 'In process', 1)) * (percents(q)[0] ?? NaN) * c) / 100;
    const f = pointsIn(q) === 'purchase and sale' ? (val(q, 'Finished', 2) - val(q, 'Finished', 1)) * c : 0;
    return gapWay(-(w + f));
  },
});

const longest = figureTemplate({
  id: 'K25.longest-time-in-the-works',
  conceptId: 'c1',
  difficulty: 'complex',
  format: COUNT,
  build: retry((rng) => {
    const x = month(rng);
    const daily = rng.step(20, 300, 10);
    const days = rng.int(3, 24);
    const done = rng.pick([40, 50, 60, 75]);
    const limit = (daily * days * done * x.c) / 100;
    const now = days + rng.pick([-2, 3, 4, 6]);
    if (!whole(limit) || limit % 100 !== 0 || now < 2) return null;
    return {
      text: `${pickFirm(rng)} finishes ${count(daily)} ${x.goods} each working day and wants backflush accounting with completion as a trigger point. A unit costs ${rupees(x.m)} for material and ${rupees(x.c)} for conversion. Units in process are on average ${done}% through their conversion. The owner accepts the new books only if the conversion cost of units in process, which they leave out, is never above ${rupees(limit)}. A unit now stays in the works for ${now} working days. **How many days may it stay** at most?`,
      conventions: ['Output is even. Units in process = daily output × days that a unit stays in the works.'],
      hints: ['How much conversion cost does one day of output in process hold?'],
      working: [
        { title: 'Conversion cost in a unit in process', text: `${done}% of ${rupees(x.c)} = ${rupees((x.c * done) / 100)}` },
        { title: 'For a day of output', text: `${count(daily)} × ${rupees((x.c * done) / 100)} = ${rupees((daily * x.c * done) / 100)}` },
        { title: 'Days', text: `${rupees(limit)} ÷ ${rupees((daily * x.c * done) / 100)} = ${days}` },
      ],
      explanation: `${days} days. ${now <= days ? `With ${now} days today the firm may change its books.` : `With ${now} days today the books would leave out too much. First the time in the works must fall by ${now - days} ${now - days === 1 ? 'day' : 'days'}, then the books can become simple.`}`,
      answer: days,
      errors: keyed(rng, [
        err(Math.floor(limit / (daily * x.c)), 'Took units in process as fully done.', `On average they hold ${done}% of the conversion cost.`),
        err(Math.floor(limit / (daily * (x.m + (x.c * done) / 100))), 'Counted the material as left out.', 'The limit speaks of conversion cost only.'),
        err(Math.floor(limit / (daily * x.full)), 'Used the full cost of a unit.', 'The limit is on conversion cost only.'),
        err(now, 'Gave the time that a unit stays today.', 'Compare it with the limit.'),
        err(Math.floor((limit * done) / 100 / (daily * x.c)), 'Took the share off the limit and not off the unit.', 'The unit in process holds less than its full conversion cost. The limit stays as it is.'),
        err(Math.floor((limit / (daily * x.c)) * (100 / (100 - done))), 'Took the share that is still to be done.', `${done}% is already in the unit.`),
      ], 4),
    };
  }),
  check: (q) => { const [, c = NaN, limit = NaN] = amounts(q); return limit / ((grab(q, /finishes ([\d,]+) /) * c * (percents(q)[0] ?? NaN)) / 100); },
});

const yearEnd = figureTemplate({
  id: 'K25.conversion-cost-to-add-at-the-year-end',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build: retry((rng) => {
    const x = month(rng);
    const rate = x.c + rng.pick([-20, -15, -10, 10, 15, 20, 25]);
    const [f, w] = [rng.step(400, 3000, 100), rng.step(200, 2000, 100)];
    const done = rng.pick([40, 50, 60, 75]);
    const n = rng.step(12_000, 40_000, 1000);
    const eq = n + f + (w * done) / 100;
    const spent = eq * rate;
    const answer = (f + (w * done) / 100) * rate;
    if (!whole(eq) || x.c < 120) return null;
    return {
      text: `${pickFirm(rng)} uses backflush accounting with ${SAID['purchase and sale']}. In its first year it sold ${count(n)} ${x.goods}. At the year’s end ${count(f)} finished units and ${count(w)} units in process are left. Those in process are ${done}% through their conversion. Labour and overhead of the year came to ${rupees(spent)}, at normal output. The books charge conversion cost at a standard of ${rupees(x.c)} a unit. How much **conversion cost must be added to the stock** for the published accounts?`,
      conventions: ['The published accounts value stock at its actual cost. Conversion cost is spread evenly over the work done in the year.'],
      hints: ['How many full units of conversion work were done in the year?', 'What did one of them really cost?'],
      working: [
        { title: 'Work done', text: `${count(n)} + ${count(f)} + ${count(w)} × ${done}% = ${count(eq)} full units` },
        { title: 'Actual cost of a unit', text: `${rupees(spent)} ÷ ${count(eq)} = ${rupees(rate)}` },
        { title: 'In stock', text: `(${count(f)} + ${count((w * done) / 100)}) × ${rupees(rate)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. During the year the books carry unsold units at material cost. Accounting standards ask for the conversion cost as well. One entry at the year’s end repairs this: stock is debited, and cost of goods sold credited.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err((f + (w * done) / 100) * x.c, 'Used the standard rate.', 'The actual cost of a unit was different.'),
        err(f * rate, 'Left out the units in process.', 'Work has been done on them too.'),
        err((f + w) * rate, 'Took units in process as fully done.', `They are ${done}% done.`),
        err((spent / (n + f)) * f, 'Spread the cost over finished units only.', 'A part of it went into units in process.'),
        err((f + (w * done) / 100) * (x.m + rate), 'Added the material as well.', 'It is in the stock account already.'),
        err(spent - n * x.c, 'Took the conversion cost left over in the books.', 'It also holds the difference between actual and standard cost of the units sold.'),
      ]), 3),
    };
  }),
  check: (q) => {
    const stock = grab(q, /end ([\d,]+) finished units/) + (grab(q, /and ([\d,]+) units in process/) * (percents(q)[0] ?? NaN)) / 100;
    return ((amounts(q)[0] ?? NaN) * stock) / (stock + grab(q, /it sold ([\d,]+) /));
  },
});

const spread = figureTemplate({
  id: 'K25.left-over-cost-shared-out',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build: retry((rng) => {
    const x = month(rng);
    const p = rng.pick([2, 4, 5, 8, 10, 12]) * (rng.bool() ? 1 : -1);
    const spent = (x.made * x.c * (100 + p)) / 100;
    const units = x.made - x.sold;
    const answer = units * x.m + (units * x.c * (100 + p)) / 100;
    const under = spent - x.made * x.c;
    if (!whole(spent, answer)) return null;
    return {
      text: `${pickFirm(rng)} charges conversion cost to goods when they are finished. In its first month it finished ${count(x.made)} ${x.goods} and sold ${count(x.sold)}. Labour and overhead really cost ${rupees(spent)}. The firm does not charge the difference to the goods sold alone. It shares it between finished goods and cost of goods sold, in proportion to the conversion cost charged to each. At what figure do **finished goods** then stand?`,
      tables: [standards(x)],
      conventions: [AT_STANDARD, NO_STOCK],
      hints: ['How much was charged, and how much was spent?', 'Which part of the finished units is still in stock?'],
      working: [
        { title: 'Left over', text: `${rupees(spent)} − ${count(x.made)} × ${rupees(x.c)} = ${under > 0 ? '' : '−'}${rupees(Math.abs(under))}: ${under > 0 ? 'under' : 'over'}-allocated` },
        { title: 'Share of the stock', text: `${rupees(Math.abs(under))} × ${count(units)} ÷ ${count(x.made)} = ${rupees(Math.abs((under * units) / x.made))}` },
        { title: 'Finished goods', text: `${count(units)} × ${rupees(x.full)} ${under > 0 ? '+' : '−'} ${rupees(Math.abs((under * units) / x.made))} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. After sharing, the stock stands at standard material and actual conversion cost. Where stock is small, the whole difference may go to cost of goods sold, as the share of the stock would hardly show.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err(units * x.full, 'Left the stock at standard cost.', 'A share of the difference belongs to it.'),
        err(units * x.full - (under * units) / x.made, `${under > 0 ? 'Took off' : 'Added'} the share.`, under > 0 ? 'More was spent than charged, so the stock rises.' : 'Less was spent than charged, so the stock falls.'),
        err(units * x.full + under, 'Put the whole difference on the stock.', 'Most of it belongs to the units sold.'),
        err(units * x.full + under / 2, 'Shared the difference in halves.', 'The shares follow the conversion cost charged to each.'),
        err(units * x.m * (1 + p / 100) + (units * x.c * (100 + p)) / 100, 'Changed the material by the same percentage.', 'Only conversion cost differed from standard.'),
      ]), 2),
    };
  }),
  check: (q) => { const units = made(q) - sold(q); return units * val(q, 'Material') + ((amounts(q)[0] ?? NaN) * units) / made(q); },
});

export const figureTemplates: Template[] = [
  materialLeft, finishedLeft, debts, stockAccount, leftOver, cogs, entry, yielded, shortage, oldBill, workBack, profitGap, longest, yearEnd, spread,
].map(twoMarks);
