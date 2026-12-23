/**
 * C01 figure templates: what cost data can show a manager. Cost per unit and product-wise profit
 * (c2), control against a standard and the saving from a better method (c5), and small decisions on
 * price, buying a part and a special order (c7). `verify` works each figure again from the printed
 * question.
 */
import type { Template } from '../api';
import {
  RUPEES,
  amounts,
  computedTextTemplate,
  count,
  err,
  figureTemplate,
  grab,
  money,
  percents,
  pickFirm,
  pickMonth,
  pickProduct,
  rupees,
  sum,
  val,
} from './costing.shared';
import { table } from '@/content/rich';

export const unitCostTemplate = figureTemplate({
  id: 'C01.cost-per-unit',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, m, p] = [pickFirm(rng), pickMonth(rng), pickProduct(rng)];
    const units = rng.step(400, 2400, 100);
    const [a, b, c] = [rng.int(40, 120), rng.int(20, 70), rng.int(10, 45)];
    const [mat, lab, oh] = [a * units, b * units, c * units];
    return {
      text: `${f} made ${count(units)} ${p.many} in ${m}. The costs of the month are shown below. What did one ${p.one} cost to make?`,
      tables: [money([['Material used', mat], ['Wages', lab], ['Factory expenses', oh]])],
      hints: ['Add all the costs before dividing by the output.'],
      working: [
        { title: 'Total cost', text: `${rupees(mat)} + ${rupees(lab)} + ${rupees(oh)} = ${rupees(mat + lab + oh)}` },
        { title: 'Cost per unit', text: `${rupees(mat + lab + oh)} ÷ ${count(units)} = ${rupees(a + b + c)}` },
      ],
      explanation: `Finding this figure is the first task of cost accounting: total cost divided by output, ${rupees(a + b + c)}.`,
      answer: a + b + c,
      errors: [
        err(a + b, 'Left out the factory expenses.', 'Factory expenses are part of the cost of making the goods.', true),
        err(a + c, 'Left out the wages.', 'Wages are part of the cost of making the goods.'),
        err(a, 'Took the material alone.', 'Material is only one of the costs.'),
        err(b + c, 'Left out the material.', 'Material is part of the cost of making the goods.'),
      ],
    };
  },
  check: (q) => (val(q, 'Material used') + val(q, 'Wages') + val(q, 'Factory expenses')) / grab(q, /made ([\d,]+)/),
});

export const productProfitTemplate = figureTemplate({
  id: 'C01.profit-without-the-loss-maker',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const sales = [0, 1, 2].map(() => rng.step(200000, 600000, 10000));
    const loss = rng.step(12000, 45000, 1000);
    const at = rng.int(0, 2);
    const costs = sales.map((s, i) => (i === at ? s + loss : s - rng.step(40000, 90000, 1000)));
    const names = ['Product A', 'Product B', 'Product C'];
    const profits = sales.map((s, i) => s - (costs[i] as number));
    const total = sum(profits);
    const answer = total + loss;
    if (total <= 0) return null;
    const gains = profits.filter((x) => x > 0);
    return {
      text: `${f} makes three products. Its accounts show an overall profit, but product-wise costs reveal that one product makes a loss. What would the total profit have been without that product?`,
      tables: [table(['Product', 'Sales', 'Total cost'], names.map((n, i) => [n, rupees(sales[i] as number), rupees(costs[i] as number)]))],
      conventions: ['All the costs shown for a product stop if that product is dropped, and the other two are not affected.'],
      hints: ['Find the profit or loss of each product first.'],
      working: [
        { title: 'Product by product', text: names.map((n, i) => `${n}: ${(profits[i] as number) < 0 ? 'loss' : 'profit'} of ${rupees(Math.abs(profits[i] as number))}`).join('; ') },
        { title: 'Without the loss', text: `${gains.map(rupees).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: `The overall profit of ${rupees(total)} hides a loss of ${rupees(loss)} on ${names[at] as string}. Without it the profit would be ${rupees(answer)}. Only product-wise costs can show this.`,
      answer,
      errors: [
        err(total, 'Gave the present total profit.', 'That total is after the loss; without the product the loss would not be there.', true),
        err(total - loss, 'Deducted the loss a second time.', 'The loss is already in the total; removing it raises the profit.'),
        err(Math.max(...gains), 'Took only the most profitable product.', 'Both remaining products go on earning their profit.'),
        err(Math.min(...gains), 'Took only one of the remaining products.', 'Both remaining products go on earning their profit.'),
      ],
    };
  },
  check: (q) => sum(['Product A', 'Product B', 'Product C'].map((n) => val(q, n, 1) - val(q, n, 2)).filter((x) => x > 0)),
});

export const annualSavingTemplate = figureTemplate({
  id: 'C01.saving-from-a-better-method',
  conceptId: 'c5',
  difficulty: 'medium',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const old = rng.int(80, 240);
    const cut = rng.int(3, 12);
    const units = rng.step(6000, 24000, 1000);
    const gross = cut * units;
    const extra = rng.step(8000, 40000, 1000);
    if (extra > gross * 0.7) return null;
    return {
      text: `By changing its method of work, ${f} brings the cost of a ${p.one} down from ${rupees(old)} to ${rupees(old - cut)} for good, with no loss of quality. It makes ${count(units)} ${p.many} a year. The new method needs an extra inspection that costs ${rupees(extra)} a year. What is the net saving a year?`,
      conventions: ['The inspection cost is not included in the new unit cost.'],
      hints: ['Find the saving on one unit, then on the year’s output, then take off the extra cost.'],
      working: [
        { title: 'Saving on output', text: `${rupees(cut)} × ${count(units)} = ${rupees(gross)}` },
        { title: 'Net saving', text: `${rupees(gross)} - ${rupees(extra)} = ${rupees(gross - extra)}` },
      ],
      explanation: `A lasting fall in unit cost without harm to quality is cost reduction. After the extra inspection it is worth ${rupees(gross - extra)} a year.`,
      answer: gross - extra,
      errors: [
        err(gross, 'Left out the extra inspection cost.', 'The new method brings its own cost, which must be set against the saving.', true),
        err(gross + extra, 'Added the inspection cost to the saving.', 'It is a cost, so it lowers the saving.'),
        err(extra, 'Gave the extra cost instead of the saving.', 'The extra cost is only one part of the comparison.'),
      ],
    };
  },
  check(q) {
    const [a = NaN, b = NaN, c = NaN] = amounts(q);
    return (a - b) * grab(q, /makes ([\d,]+)/) - c;
  },
});

export const excessCostTemplate = figureTemplate({
  id: 'C01.excess-over-standard',
  conceptId: 'c5',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [f, p, m] = [pickFirm(rng), pickProduct(rng), pickMonth(rng)];
    const std = rng.int(40, 160);
    const planned = rng.step(1000, 4000, 100);
    const made = planned + rng.pick([-3, -2, 2, 3, 4]) * 100;
    const excess = rng.step(3000, 15000, 500);
    const actual = std * made + excess;
    return {
      text: `${f} sets a standard cost of ${rupees(std)} for each ${p.one}. It planned to make ${count(planned)} ${p.many} in ${m} but made ${count(made)}, at an actual total cost of ${rupees(actual)}. By how much was the actual cost above what the output should have cost?`,
      conventions: ['The whole of the standard cost varies with output.'],
      hints: ['What should the units really made have cost?'],
      working: [
        { title: 'Standard cost of actual output', text: `${count(made)} × ${rupees(std)} = ${rupees(std * made)}` },
        { title: 'Excess', text: `${rupees(actual)} - ${rupees(std * made)} = ${rupees(excess)}` },
      ],
      explanation: `Control compares like with like: the actual cost of ${count(made)} units with the standard cost of the same ${count(made)} units. The excess is ${rupees(excess)}.`,
      answer: excess,
      errors: [
        err(Math.abs(actual - std * planned), 'Compared the actual cost with the standard cost of the planned output.', 'The comparison must be for the units really made.', true),
        err(std * Math.abs(made - planned), 'Took the change in output at standard cost.', 'That is the effect of making a different number of units, not of overspending.'),
        err(excess + std * Math.abs(made - planned), 'Added the change in output to the overspending.', 'Making more or fewer units than planned is not overspending; only the cost of the units made is judged.'),
        err(Math.abs(std * Math.abs(made - planned) - excess), 'Set the overspending off against the change in output.', 'The change in output is a separate matter; compare both costs for the same units.'),
      ],
    };
  },
  check(q) {
    const [std = NaN, actual = NaN] = amounts(q);
    return actual - std * grab(q, /but made ([\d,]+)/);
  },
});

export const priceFromCostTemplate = figureTemplate({
  id: 'C01.price-from-cost',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const units = rng.step(200, 1500, 50);
    const unit = rng.step(100, 480, 20);
    const pct = rng.pick([10, 15, 20, 25, 30]);
    const price = unit * (1 + pct / 100);
    const cost = unit * units;
    return {
      text: `The cost accounts of ${f} show that ${count(units)} ${p.many} cost ${rupees(cost)} in all. The firm wants a profit of ${pct}% on cost. What price should it ask for one ${p.one}?`,
      hints: ['Find the cost of one unit first.', 'Then add the profit, worked on that cost.'],
      working: [
        { title: 'Cost per unit', text: `${rupees(cost)} ÷ ${count(units)} = ${rupees(unit)}` },
        { title: 'Profit', text: `${pct}% of ${rupees(unit)} = ${rupees(price - unit)}` },
        { title: 'Price', text: `${rupees(unit)} + ${rupees(price - unit)} = ${rupees(price)}` },
      ],
      explanation: `Cost data give the floor for the price. With ${pct}% profit on a cost of ${rupees(unit)}, the price is ${rupees(price)}.`,
      answer: price,
      errors: [
        err(unit, 'Quoted the cost and forgot the profit.', 'The price must cover the cost and the profit wanted.', true),
        err((unit * 100) / (100 - pct), 'Worked the profit as a share of the price.', 'The question gives the profit as a percentage of cost.'),
        err(unit * (1 - pct / 100), 'Deducted the profit from the cost.', 'Profit is added to cost to reach the price.'),
        err(price - unit, 'Gave the profit alone.', 'The price is the cost plus the profit.'),
      ],
    };
  },
  check(q) {
    const [cost = NaN] = amounts(q);
    const [pct = NaN] = percents(q);
    return (cost / grab(q, /show that ([\d,]+)/)) * (1 + pct / 100);
  },
});

const PARTS = ['a spring', 'a handle', 'a gear', 'a plastic cap', 'a metal bracket', 'a rubber ring', 'a hinge', 'a switch'] as const;

const verdict = (saves: number) => (saves > 0 ? `Buy: it saves ${rupees(saves)} a month` : `Make: it saves ${rupees(-saves)} a month`);

export const makeOrBuyTemplate = computedTextTemplate({
  id: 'C01.make-or-buy',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const part = rng.pick(PARTS);
    const units = rng.step(1000, 5000, 500);
    const [mat, lab] = [rng.int(12, 40), rng.int(8, 25)];
    const rent = rng.int(5, 14);
    const saved = mat + lab;
    const gap = rng.pick([-1, 1]) * rng.int(1, rent - 1);
    // The price lies between the cost saved and the full cost in half the seeds, where the rent decides the answer.
    const price = saved + gap;
    const saves = (saved - price) * units;
    const full = saved + rent;
    return {
      text: `${f} makes ${count(units)} pieces a month of ${part} used in its product. The cost of each piece is shown below. A supplier offers the same part at ${rupees(price)} a piece. Which choice is better, and by how much?`,
      tables: [money([['Material', mat], ['Wages', lab], ['Share of factory rent', rent]], ['Cost of one piece', 'Amount'])],
      conventions: ['Material and wages would stop if the part were bought. The factory rent would stay the same.'],
      hints: ['Which of the three costs would really be saved by buying?', 'Compare the cost saved with the supplier’s price.'],
      working: [
        { title: 'Cost saved by buying', text: `${rupees(mat)} + ${rupees(lab)} = ${rupees(saved)} a piece; the rent goes on` },
        { title: 'Compare', text: `${rupees(saved)} against a price of ${rupees(price)}: a difference of ${rupees(Math.abs(gap))} a piece` },
        { title: 'For the month', text: `${rupees(Math.abs(gap))} × ${count(units)} = ${rupees(Math.abs(saves))}` },
      ],
      explanation: `Only costs that change matter. The rent is paid either way, so ${gap > 0 ? 'making' : 'buying'} is cheaper by ${rupees(Math.abs(saves))} a month.`,
      correct: verdict(saves),
      errors: [
        err(verdict((full - price) * units), 'Counted the factory rent as saved.', 'The rent is paid whether the part is made or bought.', true),
        err(verdict(-saves), 'Reversed the comparison.', `The cost saved is ${rupees(saved)} and the price is ${rupees(price)}; the lower of the two is the better choice.`),
        err(verdict((mat - price) * units), 'Counted only the material as saved.', 'The wages for the part would stop as well.'),
      ],
    };
  },
  check(q) {
    const [price = NaN] = amounts(q);
    return verdict((val(q, 'Material') + val(q, 'Wages') - price) * grab(q, /makes ([\d,]+)/));
  },
});

export const specialOrderTemplate = figureTemplate({
  id: 'C01.special-order',
  conceptId: 'c7',
  difficulty: 'complex',
  version: 2,
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const extra = rng.int(60, 180);
    const fixed = rng.int(15, 40);
    const full = extra + fixed;
    const price = full - rng.int(3, fixed - 5);
    const normal = full + rng.int(15, 45);
    const units = rng.step(200, 1200, 100);
    const packing = rng.step(1000, 6000, 500);
    const gain = (price - extra) * units - packing;
    if (gain < 2000) return null;
    return {
      text: `${f} has idle capacity. It normally sells its ${p.many} at ${rupees(normal)} each. An exporter offers ${rupees(price)} each for ${count(units)} ${p.many}, to be specially packed at a total extra cost of ${rupees(packing)}. The cost of one ${p.one} is shown below. By how much would the order raise the profit?`,
      tables: [money([['Material, wages and other variable cost', extra], ['Share of fixed costs', fixed]], ['Cost of one unit', 'Amount'])],
      conventions: ['The fixed costs of the business do not change, and normal sales are not affected.'],
      hints: ['Set the extra revenue of the order against its extra costs only.'],
      working: [
        { title: 'Gain on each unit', text: `${rupees(price)} - ${rupees(extra)} = ${rupees(price - extra)}` },
        { title: 'On the order', text: `${rupees(price - extra)} × ${count(units)} = ${rupees((price - extra) * units)}` },
        { title: 'After packing', text: `${rupees((price - extra) * units)} - ${rupees(packing)} = ${rupees(gain)}` },
      ],
      explanation: `The price is below the full cost of ${rupees(full)}, yet the order adds ${rupees(gain)} to profit, because the fixed costs are there with or without it.`,
      answer: gain,
      errors: [
        err((price - extra) * units, 'Left out the special packing.', 'The packing is an extra cost caused by the order.', true),
        err((normal - extra) * units - packing, 'Used the normal selling price.', 'The exporter pays the offered price.'),
        err((normal - price) * units, 'Took the lower price as money lost on normal sales.', 'Normal sales go on at the normal price; the order comes on top of them.'),
        err((price - extra) * units + packing, 'Added the packing cost to the gain.', 'It is a cost of the order.'),
      ],
    };
  },
  check(q) {
    const [, price = NaN, packing = NaN] = amounts(q);
    return (price - val(q, 'Material, wages and other variable cost')) * grab(q, /each for ([\d,]+)/) - packing;
  },
});

export const figureTemplates: Template[] = [
  unitCostTemplate,
  productProfitTemplate,
  annualSavingTemplate,
  excessCostTemplate,
  priceFromCostTemplate,
  makeOrBuyTemplate,
  specialOrderTemplate,
] as Template[];

