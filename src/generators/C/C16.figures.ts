/**
 * C16 figure templates: moving between costing and financial profit, in both directions and with
 * losses. The options are the exact results of named slips, and each `check` works the figure again
 * from the printed question.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, money, pickFirm, rupees, val } from './costing.shared';

const REST = 'Everything else is the same in both sets of books.';
const v = (q: McqQuestion, label: string) => val(q, label);

/** Lines of a reconciliation: `up` items make the financial profit higher than the costing profit. */
const UP = [
  'Interest received, in the financial books only',
  'Dividend received, in the financial books only',
  'Office overheads over-absorbed',
  'Notional rent charged in the cost books',
  'Excess of depreciation in the cost books',
] as const;
const DOWN = [
  'Interest on a loan, in the financial books only',
  'Loss on the sale of a machine, in the financial books only',
  'Production overheads under-absorbed',
  'Selling overheads under-absorbed',
  'Income tax, in the financial books only',
] as const;
const total = (q: McqQuestion, labels: readonly string[]) => labels.reduce((s, l) => s + (q.prompt.tables?.[0]?.rows.some((r) => r[0] === l) ? v(q, l) : 0), 0);
const net = (q: McqQuestion) => total(q, UP) - total(q, DOWN);

function draw(rng: Rng, ups: number, downs: number) {
  const up = rng.shuffle(UP).slice(0, ups).map((l) => [l, 250 * rng.int(6, 40)] as [string, number]);
  const down = rng.shuffle(DOWN).slice(0, downs).map((l) => [l, 250 * rng.int(6, 60)] as [string, number]);
  const add = (xs: [string, number][]) => xs.reduce((s, x) => s + x[1], 0);
  return { up, down, rows: rng.shuffle([...up, ...down]), plus: add(up), minus: add(down) };
}
const listed = (xs: [string, number][]) => xs.map((x) => rupees(x[1])).join(' + ');

// ---------------------------------------------------------------- c6: both directions

const toFinancial = figureTemplate({
  id: 'C16.financial-profit-from-costing-profit',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const { up, down, rows, plus, minus } = draw(rng, rng.pick([1, 2]), 1);
    const start = rng.step(60_000, 1_80_000, 500);
    const right = start + plus - minus;
    if (Math.abs(plus - minus) < 1000) return null;
    const one = down[0] as [string, number];
    const other = up[0] as [string, number];
    return {
      text: `The cost books of ${pickFirm(rng)} show a profit of ${rupees(start)} for the year. What profit do the financial books show?`,
      tables: [money(rows)],
      conventions: [REST],
      hints: ['For each item ask: which profit is lower because of it?'],
      working: [
        { title: 'Add', text: `${rupees(start)} + ${listed(up)} = ${rupees(start + plus)}` },
        { title: 'Deduct', text: `${rupees(start + plus)} − ${rupees(minus)} = ${rupees(right)}` },
      ],
      explanation: `The financial profit is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(start - plus + minus, 'Turned every sign the wrong way round.', 'That is the way from the financial to the costing profit.', true),
        err(right + 2 * minus, `Added this item: ${one[0]}.`, 'It makes the financial profit the lower one, so it is deducted.'),
        err(right - 2 * other[1], `Deducted this item: ${other[0]}.`, 'It makes the financial profit the higher one, so it is added.'),
        err(right + minus, `Left out this item: ${one[0]}.`, 'It has affected only one of the two profits.'),
        err(right - other[1], `Left out this item: ${other[0]}.`, 'It has affected only one of the two profits.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) + net(q),
});

const toCosting = figureTemplate({
  id: 'C16.costing-profit-from-financial-profit',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { up, down, rows, plus, minus } = draw(rng, 2, 2);
    const start = rng.step(60_000, 1_80_000, 500);
    const right = start - plus + minus;
    if (Math.abs(plus - minus) < 1000) return null;
    const [a, b] = [up[0] as [string, number], down[0] as [string, number]];
    return {
      text: `The financial books of ${pickFirm(rng)} show a profit of ${rupees(start)} for the year. What profit do the cost books show?`,
      tables: [money(rows)],
      conventions: [REST],
      hints: ['You start from the financial profit. What only that profit has borne is added back.'],
      working: [
        { title: 'Add', text: `${rupees(start)} + ${listed(down)} = ${rupees(start + minus)}` },
        { title: 'Deduct', text: `${rupees(start + minus)} − ${listed(up).replace(/ \+ /g, ' − ')} = ${rupees(right)}` },
      ],
      explanation: `The costing profit is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(start + plus - minus, 'Worked as if the start were the costing profit.', 'Starting from the financial profit, every sign is reversed.', true),
        err(right + 2 * a[1], `Added this item: ${a[0]}.`, 'It makes the costing profit the lower one, so it is deducted here.'),
        err(right - 2 * b[1], `Deducted this item: ${b[0]}.`, 'It makes the costing profit the higher one, so it is added here.'),
        err(right + a[1], `Left out this item: ${a[0]}.`, 'It has affected only one of the two profits.'),
        err(right - b[1], `Left out this item: ${b[0]}.`, 'It has affected only one of the two profits.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) - net(q),
});

const missingItem = figureTemplate({
  id: 'C16.the-item-that-explains-the-rest',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { rows, plus, minus } = draw(rng, 2, 2);
    const start = rng.step(70_000, 1_80_000, 500);
    const higher = rng.bool();
    const gap = 250 * rng.int(8, 48);
    const end = start + plus - minus + (higher ? gap : -gap);
    if (Math.abs(end - start) < 1000 || Math.abs(end - start) === gap) return null;
    const what = higher ? 'higher in the financial books than in the cost books' : 'lower in the financial books than in the cost books';
    return {
      text: `The cost books of ${pickFirm(rng)} show a profit of ${rupees(start)}, and the financial books ${rupees(end)}. The table explains a part of the difference. The rest comes from closing stock, which is ${what}. What is the difference between the two values of closing stock?`,
      tables: [money(rows)],
      conventions: [REST],
      hints: ['Take the costing profit through the four items first. How far is it then from the financial profit?'],
      working: [
        { title: 'After the four items', text: `${rupees(start)} + ${rupees(plus)} − ${rupees(minus)} = ${rupees(start + plus - minus)}` },
        { title: 'Still to be explained', text: `${rupees(Math.max(end, start + plus - minus))} − ${rupees(Math.min(end, start + plus - minus))} = ${rupees(gap)}` },
      ],
      explanation: `The four items bring the costing profit to ${rupees(start + plus - minus)}. Closing stock explains the other ${rupees(gap)}.`,
      answer: gap,
      errors: [
        err(Math.abs(end - start), 'Gave the whole difference between the two profits.', 'The four items explain a part of it.', true),
        err(Math.abs(end - start + plus - minus), 'Took the four items with their signs reversed.', 'Starting from the costing profit, charges found only in the financial books are deducted.'),
        err(Math.abs(end - start - plus - minus), 'Added all four items.', 'Two of them lower the financial profit.'),
        err(Math.abs(end - start - plus), 'Left out the items to be deducted.', 'They lower the financial profit, and they count too.'),
        err(Math.abs(end - start + minus), 'Left out the items to be added.', 'They raise the financial profit, and they count too.'),
      ],
    };
  },
  check: (q) => {
    const [start = NaN, end = NaN] = amounts(q);
    return Math.abs(end - start - net(q));
  },
});

// ---------------------------------------------------------------- c2 and c3: one set of books only

const F = {
  tax: 'Income tax',
  interest: 'Interest on debentures',
  loss: 'Loss on the sale of furniture',
  dividend: 'Dividend received',
  office: 'Office salaries',
  fee: 'Transfer fees received',
} as const;

const pureFinancial = figureTemplate({
  id: 'C16.effect-of-financial-items',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = { tax: rng.step(20_000, 50_000, 500), interest: rng.step(8000, 24_000, 500), loss: rng.step(2000, 9000, 500), dividend: rng.step(4000, 16_000, 500), office: rng.step(14_000, 40_000, 500), fee: rng.step(1000, 5000, 250) };
    const expenses = p.tax + p.interest + p.loss;
    const right = expenses - p.dividend - p.fee;
    return {
      text: `These items are in the profit and loss account of ${pickFirm(rng)}. By how much do the purely financial items make the financial profit lower than the costing profit?`,
      tables: [money(Object.entries(F).map(([k, l]) => [l, p[k as keyof typeof p]]))],
      conventions: ['Office salaries are in both sets of books at the same amount.'],
      hints: ['One of the items is in both sets of books. Two are incomes.'],
      working: [
        { title: 'Expenses in the financial books only', text: `${rupees(p.tax)} + ${rupees(p.interest)} + ${rupees(p.loss)} = ${rupees(expenses)}` },
        { title: 'Incomes in the financial books only', text: `${rupees(p.dividend)} + ${rupees(p.fee)} = ${rupees(p.dividend + p.fee)}` },
        { title: 'Net effect', text: `${rupees(expenses)} − ${rupees(p.dividend + p.fee)} = ${rupees(right)}` },
      ],
      explanation: `The purely financial items lower the financial profit by ${rupees(right)}.`,
      answer: right,
      errors: [
        err(right + p.office, 'Included the office salaries.', 'Both profits have borne them.', true),
        err(expenses, 'Left out the incomes.', 'Dividend and transfer fees raise the financial profit.'),
        err(expenses + p.dividend + p.fee, 'Added the incomes to the expenses.', 'Incomes work the other way.'),
        err(right - p.tax, 'Left out income tax.', 'It is charged in the financial books and not in the cost books.'),
        err(right - p.loss, 'Left out the loss on furniture.', 'It is a loss on an asset, which the cost books do not show.'),
      ],
    };
  },
  check: (q) => v(q, F.tax) + v(q, F.interest) + v(q, F.loss) - v(q, F.dividend) - v(q, F.fee),
});

const N = { rent: 'Notional rent of the own building, cost books only', costDep: 'Depreciation in the cost books', finDep: 'Depreciation in the financial books', bank: 'Interest on a bank loan, financial books only' } as const;

const notional = figureTemplate({
  id: 'C16.notional-rent-and-depreciation',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const start = rng.step(60_000, 1_60_000, 500);
    const rent = rng.step(6000, 24_000, 500);
    const finDep = rng.step(12_000, 40_000, 500);
    const gap = 250 * rng.pick([-22, -16, -10, -6, 6, 10, 18, 24]);
    const costDep = finDep + gap;
    const bank = rng.step(3000, 14_000, 500);
    if (costDep < 5000) return null;
    const right = start + rent + gap - bank;
    return {
      text: `The costing profit of ${pickFirm(rng)} is ${rupees(start)}. Use the table to find the financial profit.`,
      tables: [money([[N.rent, rent], [N.costDep, costDep], [N.finDep, finDep], [N.bank, bank]])],
      conventions: [REST],
      hints: ['Only the difference between the two amounts of depreciation matters.'],
      working: [
        { title: 'Add back the notional rent', text: `${rupees(start)} + ${rupees(rent)} = ${rupees(start + rent)}` },
        { title: 'Depreciation', text: `${rupees(Math.max(costDep, finDep))} − ${rupees(Math.min(costDep, finDep))} = ${rupees(Math.abs(gap))}, ${gap > 0 ? 'added, as the cost books charged more' : 'deducted, as the financial books charged more'}` },
        { title: 'Interest', text: `${rupees(start + rent + gap)} − ${rupees(bank)} = ${rupees(right)}` },
      ],
      explanation: `The financial profit is ${rupees(right)}. It has never borne the notional rent, but it has borne the interest.`,
      answer: right,
      errors: [
        err(right - 2 * rent, 'Deducted the notional rent.', 'The costing profit has borne it already; the financial profit never did.', true),
        err(right - 2 * gap, `${gap > 0 ? 'Deducted' : 'Added'} the difference in depreciation.`, gap > 0 ? 'The cost books charged more, so the financial profit is higher.' : 'The financial books charged more, so the financial profit is lower.'),
        err(right - gap - finDep, 'Deducted the whole depreciation of the financial books.', 'Both sets of books have charged depreciation; only the difference counts.'),
        err(right + 2 * bank, 'Added the interest.', 'Only the financial profit bears it, so it is deducted.'),
        err(right + bank, 'Left out the interest.', 'Only the financial profit bears it.'),
        err(right - rent, 'Left out the notional rent.', 'It lowered the costing profit only.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) + v(q, N.rent) + v(q, N.costDep) - v(q, N.finDep) - v(q, N.bank),
});

// ---------------------------------------------------------------- c4: overheads

const overheads = figureTemplate({
  id: 'C16.profit-after-overhead-differences',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const start = rng.step(50_000, 1_50_000, 500);
    const [p1, o1, s1] = [rng.step(40_000, 90_000, 500), rng.step(20_000, 50_000, 500), rng.step(15_000, 40_000, 500)];
    const [dp, dor, ds] = [250 * rng.int(4, 26), 250 * rng.int(4, 22), 250 * rng.int(4, 18)];
    // Production is under-absorbed; office is over-absorbed; selling goes either way.
    const sign = rng.bool() ? 1 : -1;
    const [pa, oa, sa] = [p1 - dp, o1 + dor, s1 + sign * ds];
    const gap = -dp + dor + sign * ds;
    if (Math.abs(gap) < 1000) return null;
    const right = start + gap;
    return {
      text: `The cost books of ${pickFirm(rng)} show a profit of ${rupees(start)}. The two sets of books differ only in overheads. What is the financial profit?`,
      tables: [
        table(['Overheads', 'Incurred', 'Absorbed'], [
          ['Production', rupees(p1), rupees(pa)],
          ['Office', rupees(o1), rupees(oa)],
          ['Selling', rupees(s1), rupees(sa)],
        ]),
      ],
      conventions: ['The differences have not been adjusted in the cost books.'],
      hints: ['The financial books show the overheads incurred.'],
      working: [
        { title: 'Absorbed', text: `${rupees(pa)} + ${rupees(oa)} + ${rupees(sa)} = ${rupees(pa + oa + sa)}` },
        { title: 'Incurred', text: `${rupees(p1)} + ${rupees(o1)} + ${rupees(s1)} = ${rupees(p1 + o1 + s1)}` },
        { title: 'Financial profit', text: `${rupees(start)} ${gap > 0 ? '+' : '−'} ${rupees(Math.abs(gap))} = ${rupees(right)}` },
      ],
      explanation: `On the whole overheads are ${gap > 0 ? 'over' : 'under'}-absorbed by ${rupees(Math.abs(gap))}, so the financial profit is ${gap > 0 ? 'higher' : 'lower'}: ${rupees(right)}.`,
      answer: right,
      errors: [
        err(start - gap, `${gap > 0 ? 'Deducted the over-absorption' : 'Added the under-absorption'}.`, gap > 0 ? 'The cost books charged more than was spent, so the financial profit is higher.' : 'The cost books charged less than was spent, so the financial profit is lower.', true),
        err(start + dp + dor + ds, 'Added all three differences.', 'An under-absorption lowers the financial profit, and an over-absorption raises it.'),
        err(start - dp - dor - ds, 'Deducted all three differences.', 'An under-absorption lowers the financial profit, and an over-absorption raises it.'),
        err(start - dp, 'Adjusted the production overheads only.', 'Office and selling overheads differ as well.'),
        err(start + dor + sign * ds, 'Left out the production overheads.', 'They were absorbed for less than was incurred.'),
      ],
    };
  },
  check: (q) => {
    const rows = ['Production', 'Office', 'Selling'];
    return (amounts(q)[0] ?? NaN) + rows.reduce((s, r) => s + val(q, r, 2) - val(q, r, 1), 0);
  },
});

const normalOutput = figureTemplate({
  id: 'C16.costing-profit-at-normal-output',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const normal = rng.step(10_000, 30_000, 2000);
    const share = rng.pick([110, 115, 120, 125, 80, 85, 90, 75]);
    const made = (normal * share) / 100;
    const each = rng.int(3, 9);
    const fixed = normal * each;
    const variable = made * rng.int(2, 6);
    const prime = made * rng.int(18, 40);
    const office = made * rng.int(2, 5);
    const profit = Math.round((made * rng.int(5, 12)) / 1000) * 1000;
    const sales = prime + fixed + variable + office + profit;
    const absorbed = made * each;
    const right = profit + fixed - absorbed;
    if (!Number.isInteger(made) || right < 10_000) return null;
    const over = absorbed > fixed;
    return {
      text: `The financial books of ${pickFirm(rng)} show a profit of ${rupees(profit)} on ${count(made)} units made and sold. Of the factory overheads of ${rupees(fixed + variable)}, ${rupees(fixed)} are fixed. The cost books absorb fixed factory overheads on a normal output of ${count(normal)} units. What is the costing profit?`,
      tables: [money([['Sales', sales], ['Material and wages', prime], ['Factory overheads', fixed + variable], ['Office expenses', office]])],
      conventions: ['All other costs are the same in both sets of books. Overhead differences are not adjusted in the cost books.'],
      hints: ['Find the fixed overhead for one unit at normal output, then charge it to the units made.'],
      working: [
        { title: 'Fixed overhead for a unit', text: `${rupees(fixed)} ÷ ${count(normal)} = ${rupees(each)}` },
        { title: 'Absorbed', text: `${count(made)} × ${rupees(each)} = ${rupees(absorbed)}` },
        { title: 'Costing profit', text: `${rupees(profit)} ${over ? '−' : '+'} ${rupees(Math.abs(absorbed - fixed))} = ${rupees(right)}` },
      ],
      explanation: `Fixed overheads are ${over ? 'over' : 'under'}-absorbed by ${rupees(Math.abs(absorbed - fixed))}, so the costing profit is ${over ? 'lower' : 'higher'}: ${rupees(right)}.`,
      answer: right,
      errors: [
        err(profit - fixed + absorbed, `${over ? 'Added the over-absorption' : 'Deducted the under-absorption'}.`, `The cost books charged ${over ? 'more' : 'less'} than was spent, so their profit is ${over ? 'lower' : 'higher'}.`, true),
        err(profit + (fixed + variable) * (1 - made / normal), 'Treated all the factory overheads as fixed.', 'Variable overheads change with output and are the same in both sets of books.'),
        err(profit + fixed - (fixed * normal) / made, 'Divided the wrong way round.', 'The rate is the fixed overhead over the normal output, and it is charged to the units made.'),
        err(profit, 'Took the two profits as equal.', 'The output differs from normal, so fixed overheads are not absorbed exactly.'),
        err(profit + (fixed + office) * (1 - made / normal), 'Absorbed the office expenses on normal output too.', 'They are the same in both sets of books.'),
      ],
    };
  },
  check: (q) => {
    const [profit = NaN, , fixed = NaN] = amounts(q);
    return profit + fixed * (1 - grab(q, /on ([\d,]+) units made/) / grab(q, /output of ([\d,]+) units/));
  },
});

// ---------------------------------------------------------------- c5: stock

const stocks = figureTemplate({
  id: 'C16.profit-with-two-stock-values',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const start = rng.step(50_000, 1_50_000, 500);
    const open = rng.step(20_000, 60_000, 500);
    const close = rng.step(20_000, 60_000, 500);
    const [a, b] = [250 * rng.pick([-18, -12, -8, -5, 5, 8, 12, 18]), 250 * rng.pick([-20, -14, -9, -6, 6, 9, 14, 20])];
    // a and b: how much higher the financial books value the opening and the closing stock.
    const right = start - a + b;
    if (Math.abs(b - a) < 1000 || Math.abs(a + b) < 500) return null;
    return {
      text: `The cost books of ${pickFirm(rng)} show a profit of ${rupees(start)}. Only the values of stock differ. What is the financial profit?`,
      tables: [table(['Stock', 'Cost books', 'Financial books'], [['Opening', rupees(open), rupees(open + a)], ['Closing', rupees(close), rupees(close + b)]])],
      hints: ['A higher opening stock lowers profit. A higher closing stock raises it.'],
      working: [
        { title: 'Opening stock', text: `${rupees(Math.abs(a))} ${a > 0 ? 'higher' : 'lower'} in the financial books: ${a > 0 ? 'deduct' : 'add'}` },
        { title: 'Closing stock', text: `${rupees(Math.abs(b))} ${b > 0 ? 'higher' : 'lower'} in the financial books: ${b > 0 ? 'add' : 'deduct'}` },
        { title: 'Financial profit', text: `${rupees(start)} ${a > 0 ? '−' : '+'} ${rupees(Math.abs(a))} ${b > 0 ? '+' : '−'} ${rupees(Math.abs(b))} = ${rupees(right)}` },
      ],
      explanation: `The financial profit is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(start + a - b, 'Turned both adjustments the wrong way round.', 'A stock valued higher at the end raises the profit; at the beginning it lowers it.', true),
        err(start + a + b, 'Treated the opening stock like the closing stock.', 'Opening stock is a cost of the year, so a higher value lowers the profit.'),
        err(start - a - b, 'Treated the closing stock like the opening stock.', 'Closing stock is carried out of the year, so a higher value raises the profit.'),
        err(start + b, 'Adjusted the closing stock only.', 'The opening values differ as well.'),
        err(start - a, 'Adjusted the opening stock only.', 'The closing values differ as well.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) - (val(q, 'Opening', 2) - val(q, 'Opening')) + (val(q, 'Closing', 2) - val(q, 'Closing')),
});

// ---------------------------------------------------------------- c7: losses and corrections

const say = (x: number) => `${x > 0 ? 'Profit' : 'Loss'} of ${rupees(Math.abs(x))}`;

const fromLoss = computedTextTemplate({
  id: 'C16.financial-result-from-a-costing-loss',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const { rows, plus, minus } = draw(rng, 2, 2);
    const loss = rng.step(4000, 24_000, 500);
    const right = -loss + plus - minus;
    const values = [right, loss + plus - minus, -loss - plus + minus, -right];
    if (values.some((x) => Math.abs(x) < 1000) || new Set(values).size < 4) return null;
    return {
      text: `The cost books of ${pickFirm(rng)} show a **loss** of ${rupees(loss)} for the year. What do the financial books show?`,
      tables: [money(rows)],
      conventions: [REST],
      hints: ['Write the loss as a figure below zero, then add and deduct as usual.'],
      working: [
        { title: 'Add', text: `−${rupees(loss)} + ${rupees(plus)} = ${plus >= loss ? rupees(plus - loss) : `−${rupees(loss - plus)}`}` },
        { title: 'Deduct', text: `${plus >= loss ? rupees(plus - loss) : `−${rupees(loss - plus)}`} − ${rupees(minus)} = ${right > 0 ? rupees(right) : `−${rupees(-right)}`}` },
      ],
      explanation: `${say(right)}. The items are added and deducted just as with a profit; only the start is below zero.`,
      correct: say(right),
      errors: [
        err(say(loss + plus - minus), 'Started as if the cost books showed a profit.', 'A loss stands below zero, so it is the opposite of a profit at the start.', true),
        err(say(-loss - plus + minus), 'Reversed the items because the start is a loss.', 'The direction of an item depends on which books hold it, not on the start being a loss.'),
        err(say(-right), 'Mixed up profit and loss at the end.', right > 0 ? 'The figure is above zero, so it is a profit.' : 'The figure is below zero, so it is a loss.'),
      ],
    };
  },
  check: (q) => say(-(amounts(q)[0] ?? NaN) + net(q)),
});

const correction = figureTemplate({
  id: 'C16.correcting-a-wrong-statement',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const u = 250 * rng.int(6, 36);
    const o = 250 * rng.int(6, 36);
    const missed = 250 * rng.int(5, 30);
    const found = rng.step(60_000, 1_60_000, 500);
    const right = found - 2 * u + 2 * o + missed;
    if (Math.abs(right - found) < 1000 || Math.abs(o - u) < 750) return null;
    return {
      text: `Starting from the costing profit, a trainee of ${pickFirm(rng)} arrived at a financial profit of ${rupees(found)}. Three things were wrong. Under-absorbed production overheads of ${rupees(u)} were added. Over-absorbed office overheads of ${rupees(o)} were deducted. Interest received of ${rupees(missed)}, found only in the financial books, was left out. What is the right financial profit?`,
      conventions: ['The rest of the statement is right.'],
      hints: ['An amount on the wrong side has to be moved by twice its size.'],
      working: [
        { title: 'Under-absorbed overheads', text: `Added in place of deducted: −2 × ${rupees(u)} = −${rupees(2 * u)}` },
        { title: 'Over-absorbed overheads', text: `Deducted in place of added: 2 × ${rupees(o)} = ${rupees(2 * o)}` },
        { title: 'Right profit', text: `${rupees(found)} − ${rupees(2 * u)} + ${rupees(2 * o)} + ${rupees(missed)} = ${rupees(right)}` },
      ],
      explanation: `The right financial profit is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(found - u + o + missed, 'Corrected each wrong side by its amount once.', 'Once takes the mistake away; a second time puts the item on its right side.', true),
        err(found + 2 * u - 2 * o + missed, 'Corrected the two overheads the wrong way round.', 'The under-absorption has to come off, and the over-absorption has to be added.'),
        err(right - 2 * missed, 'Deducted the interest received.', 'It raises the financial profit only.'),
        err(right - missed, 'Did not add the interest received.', 'It is in the financial profit and was left out of the statement.'),
        err(right + missed, 'Added the interest received twice.', 'An item that was left out is entered once.'),
      ],
    };
  },
  check: (q) => {
    const [found = NaN, u = NaN, o = NaN, missed = NaN] = amounts(q);
    return found + missed + 2 * (o - u);
  },
});

export const figureTemplates: Template[] = [
  toFinancial, toCosting, missingItem, pureFinancial, notional, overheads, normalOutput, stocks, fromLoss, correction,
].map((t) => twoMarks(t));
