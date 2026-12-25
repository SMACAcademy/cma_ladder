/**
 * C24 figure templates: relevant cost of material, key factor and product mix, make or buy, special
 * and export orders, closing for a time, dropping a product, choice of method, level of output and
 * replacement of a machine. Each `check` works the figure again from the printed question.
 */
import type { CommonError } from '@/content/types';
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import { bestMix, indifferencePoint, type Line } from '@/engine/costing/marginal';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, money, pickFirm, pickMonth, pickProduct, readNumber, rupees, sum, val } from './costing.shared';
import { signedErrors, twoMarks } from './C22.shared';

const either = (yes: string, no: string) => (n: number) => `${n > 0 ? yes : no} by ${rupees(Math.abs(n))}`;
const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);

// ---------------------------------------------------------------- relevant cost

const materialCost = figureTemplate({
  id: 'C24.cost-of-material-in-stock',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const regular = rng.bool();
    const stock = rng.step(200, 800, 50);
    const more = rng.step(100, 600, 50);
    const paid = rng.int(40, 120);
    const now = paid + rng.pick([-1, 1, 1]) * rng.int(6, 18);
    const scrap = Math.round(paid * (0.35 + 0.3 * rng.next()));
    const need = stock + more;
    const answer = regular ? need * now : stock * scrap + more * now;
    return {
      text: `A special order for ${f} needs ${count(need)} kg of a material. The firm has ${count(stock)} kg in stock, bought at ${rupees(paid)} a kg. The market price is now ${rupees(now)} a kg, and stock could be sold as it is at ${rupees(scrap)} a kg. ${regular ? 'The firm uses this material all the time in its other work.' : 'The firm has no other use for this material.'} What does the material cost for the purpose of deciding on the order?`,
      hints: [regular ? 'What must be bought because the order takes the stock?' : 'What would happen to the stock if the order were refused?'],
      working: regular
        ? [
            { title: 'Kilograms in stock', text: `They must be replaced: ${count(stock)} × ${rupees(now)} = ${rupees(stock * now)}` },
            { title: 'Kilograms to buy', text: `${count(more)} × ${rupees(now)} = ${rupees(more * now)}` },
            { title: 'Cost of the order', text: `${rupees(stock * now)} + ${rupees(more * now)} = ${rupees(answer)}` },
          ]
        : [
            { title: 'Kilograms in stock', text: `Their sale is given up: ${count(stock)} × ${rupees(scrap)} = ${rupees(stock * scrap)}` },
            { title: 'Kilograms to buy', text: `${count(more)} × ${rupees(now)} = ${rupees(more * now)}` },
            { title: 'Cost of the order', text: `${rupees(stock * scrap)} + ${rupees(more * now)} = ${rupees(answer)}` },
          ],
      explanation: `The price paid in the past does not count. ${regular ? 'Stock in regular use has to be replaced' : 'Stock with no other use costs the sale given up'}, so the figure is ${rupees(answer)}.`,
      answer,
      errors: [
        err(stock * paid + more * now, 'Charged the stock at the price paid for it.', 'That sum is spent, whatever is decided now.', true),
        regular
          ? err(stock * scrap + more * now, 'Charged the stock at its selling price.', 'Stock in regular use would not be sold. It must be bought again.')
          : err(need * now, 'Charged the stock at the market price.', 'Stock with no other use will not be replaced.'),
        err(more * now, 'Took the stock as free.', regular ? 'The stock used must be bought again for other work.' : 'By using the stock the firm gives up its sale.'),
        err(need * paid, 'Used the old price for the whole quantity.', 'Neither the stock nor the new purchase costs the old price now.'),
        err(need * now + stock * scrap, 'Added the sale value to the cost of replacement.', 'Only one of the two applies to the stock.'),
      ],
    };
  },
  check: (q) => {
    const [, now = NaN, scrap = NaN] = amounts(q);
    const [need, stock] = [grab(q, /needs ([\d,]+) kg/), grab(q, /has ([\d,]+) kg/)];
    return need * now - (q.prompt.text.includes('no other use') ? stock * (now - scrap) : 0);
  },
});

// ---------------------------------------------------------------- key factor

const perHour = figureTemplate({
  id: 'C24.contribution-per-machine-hour',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const hours = rng.int(2, 5);
    const answer = rng.int(18, 75);
    const labour = hours + rng.pick([-1, 1, 1, 2, 2, 3, 3]);
    const rateFixed = rng.int(4, 14);
    const each = hours * answer;
    const [material, wages] = [rng.int(60, 260), rng.int(30, 120)];
    const price = material + wages + each;
    return {
      text: `Machine time is short at ${f}. One of its products, ${p.many}, sells at ${rupees(price)} each. What does it contribute per machine hour?`,
      tables: [table(['Per unit', 'Amount'], [
        ['Direct material', rupees(material)],
        ['Direct wages', rupees(wages)],
        ['Fixed overhead', `${rupees(hours * rateFixed)}, at ${rupees(rateFixed)} a machine hour`],
        ['Labour hours', String(labour)],
      ])],
      hints: ['How many machine hours does one unit take? The overhead line tells you.'],
      working: [
        { title: 'Machine hours per unit', text: `${rupees(hours * rateFixed)} ÷ ${rupees(rateFixed)} = ${hours}` },
        { title: 'Contribution per unit', text: `${rupees(price)} − ${rupees(material)} − ${rupees(wages)} = ${rupees(each)}` },
        { title: 'Per machine hour', text: `${rupees(each)} ÷ ${hours} = ${rupees(answer)}` },
      ],
      explanation: `Each unit contributes ${rupees(each)} and takes ${hours} hours, so an hour earns ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer - rateFixed, 'Deducted the fixed overhead.', 'That gives profit per hour. Fixed overhead is the same whichever product is made.', true),
        err(each / labour, 'Divided by the labour hours.', 'Machine time is what is short, so use the machine hours.'),
        err(answer + rateFixed, 'Added the overhead rate to the contribution per hour.', 'Contribution is price less variable cost. Fixed overhead does not enter.'),
        err(each, 'Gave the contribution per unit.', 'Divide by the machine hours a unit takes.'),
      ],
    };
  },
  check: (q) => {
    const m = /₹ ([\d,]+), at ₹ ([\d,]+)/.exec(q.prompt.tables?.[0]?.rows[2]?.[1] ?? '');
    return (((amounts(q)[0] ?? NaN) - val(q, 'Direct material') - val(q, 'Direct wages')) * readNumber(m?.[2])) / readNumber(m?.[1]);
  },
});

const LETTERS = ['P', 'Q', 'R', 'S'] as const;
const best = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));

const bestProduct = computedTextTemplate({
  id: 'C24.product-to-make-first',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const f = pickFirm(rng);
    const kg = [0, 1, 2, 3].map(() => rng.int(2, 9));
    const each = kg.map((k) => k * rng.int(8, 26));
    const price = each.map((c) => c + 10 * rng.int(6, 40));
    const per = each.map((c, i) => c / (kg[i] as number));
    const ratio = each.map((c, i) => c / (price[i] as number));
    const [right, byUnit, byRatio, byPrice] = [best(per), best(each), best(ratio), best(price)];
    if (new Set(per).size < 4 || new Set(each).size < 4 || new Set(ratio).size < 4 || byUnit === right) return null;
    const why = (i: number): CommonError<string> => {
      const [name, mine] = [`Product ${LETTERS[i as 0]}`, `It earns ${rupees(per[i] as number)} a kg, less than Product ${LETTERS[right as 0]}.`];
      if (i === byUnit) return err(name, 'Took the highest contribution per unit.', mine, true);
      if (i === byRatio) return err(name, 'Took the highest P/V ratio.', `${mine} The ratio decides only when sales value is the limit.`);
      if (i === byPrice) return err(name, 'Took the highest price.', mine);
      return err(name, 'Ranked the products without working out what a kilogram earns.', mine);
    };
    return {
      text: `${f} makes four products from the same material, which is in short supply. All can be sold in any quantity. Which should be made first?`,
      tables: [table(['Per unit', ...LETTERS], [
        ['Selling price', ...price.map(rupees)],
        ['Variable cost', ...price.map((x, i) => rupees(x - (each[i] as number)))],
        ['Material (kg)', ...kg.map(String)],
      ])],
      hints: ['What does each kilogram of the material earn?'],
      working: [
        { title: 'Contribution per unit', text: each.map((c, i) => `${LETTERS[i as 0]} ${rupees(c)}`).join(', ') },
        { title: 'Contribution per kg', text: per.map((c, i) => `${LETTERS[i as 0]} ${rupees(c)}`).join(', ') },
      ],
      explanation: `Product ${LETTERS[right as 0]} earns the most from each kilogram, ${rupees(per[right] as number)}, and the material is what is short.`,
      correct: `Product ${LETTERS[right as 0]}`,
      errors: [0, 1, 2, 3].filter((i) => i !== right).map(why),
    };
  },
  check: (q) => {
    const per = [1, 2, 3, 4].map((c) => (val(q, 'Selling price', c) - val(q, 'Variable cost', c)) / val(q, 'Material (kg)', c));
    return `Product ${LETTERS[best(per) as 0]}`;
  },
});

const secondProduct = figureTemplate({
  id: 'C24.units-of-the-second-product',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [ha, hb] = [rng.int(2, 6), rng.int(2, 6)];
    const [ca, cb] = [ha * rng.int(10, 30), hb * rng.int(10, 30)];
    if (ha === hb || ca / ha === cb / hb || ca / ha > cb / hb === ca > cb) return null;
    const [da, db] = [rng.step(400, 1500, 50), rng.step(400, 1500, 50)];
    const all = da * ha + db * hb;
    const hours = rng.step(Math.ceil((all * 0.6) / 100) * 100, Math.floor((all * 0.85) / 100) * 100, 100);
    const lines: Line[] = [{ contribution: ca, factor: ha, demand: da }, { contribution: cb, factor: hb, demand: db }];
    const units = bestMix(lines, hours);
    const second = ca / ha > cb / hb ? 1 : 0;
    const name = ['A', 'B'][second] as string;
    const [h, d, first] = second === 1 ? [hb, db, ha * da] : [ha, da, hb * db];
    const answer = units[second] as number;
    if (first >= hours || answer * h !== hours - first || answer < 60) return null;
    return {
      text: `${f} has ${count(hours)} labour hours in a month and makes two products. How many units of ${name} should it make in the month to earn the most?`,
      tables: [table(['Per unit', 'A', 'B'], [['Contribution', rupees(ca), rupees(cb)], ['Labour hours', String(ha), String(hb)], ['Most that can be sold (units)', count(da), count(db)]])],
      hints: ['Which product earns more from an hour? It comes first, up to what can be sold.'],
      working: [
        { title: 'Contribution per hour', text: `A ${rupees(ca / ha)}, B ${rupees(cb / hb)}` },
        { title: 'First', text: `${second === 1 ? 'A' : 'B'}: ${count(second === 1 ? da : db)} units take ${count(first)} hours` },
        { title: 'Hours left', text: `${count(hours)} − ${count(first)} = ${count(hours - first)}, enough for ${count(hours - first)} ÷ ${h} = ${count(answer)} units of ${name}` },
      ],
      explanation: `${name} earns less from an hour, so it takes only the ${count(hours - first)} hours left: ${count(answer)} units.`,
      answer,
      errors: [
        err(Math.min(d, hours / h), 'Made this product first because it contributes more per unit.', 'Hours are short, so the product that earns more from an hour comes first.', true),
        err(hours / h, 'Gave all the hours to this product.', 'The other product earns more from an hour, and this one cannot be sold in such numbers.'),
        err(hours / 2 / h, 'Shared the hours equally.', 'Hours go first to the product that earns most from them.'),
        err((hours - first) / (second === 1 ? ha : hb), 'Divided the hours left by the hours of the other product.', `One unit of ${name} takes ${h} hours.`),
        err(hours / (ha + hb), 'Made both products in equal numbers.', 'The mix follows contribution per hour and the sales limits.'),
      ],
    };
  },
  check: (q) => {
    const col = q.prompt.text.includes('units of A') ? 1 : 2;
    const h = (c: number) => val(q, 'Labour hours', c);
    return (grab(q, /has ([\d,]+) labour/) - h(3 - col) * val(q, 'Most that can be sold (units)', 3 - col)) / h(col);
  },
});

const mixProfit = figureTemplate({
  id: 'C24.best-mix-profit',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const hours = rng.shuffle([2, 3, 4, 5, 6]).slice(0, 3);
    const each = hours.map((h) => h * rng.int(8, 26));
    const demand = [0, 1, 2].map(() => rng.step(300, 1200, 50));
    const lines: Line[] = each.map((c, i) => ({ contribution: c, factor: hours[i] as number, demand: demand[i] as number }));
    const all = sum(lines.map((l) => l.factor * l.demand));
    const total = rng.step(Math.ceil((all * 0.55) / 100) * 100, Math.floor((all * 0.8) / 100) * 100, 100);
    const units = bestMix(lines, total);
    // The hours run out exactly within one product, so whole units are the best mix.
    if (sum(units.map((u, i) => u * (hours[i] as number))) !== total || units.filter((u, i) => u > 0 && u < (demand[i] as number)).length !== 1) return null;
    const worth = (us: readonly number[]) => sum(us.map((u, i) => u * (each[i] as number)));
    const fixed = 1000 * Math.round((worth(units) * (0.3 + 0.2 * rng.next())) / 1000);
    // Ranked by contribution per unit instead.
    const wrong = bestMix(lines.map((l) => ({ ...l, contribution: l.contribution * l.factor })), total);
    const per = lines.map((l) => l.contribution / l.factor);
    const top = best(per);
    if (new Set(per).size < 3 || worth(wrong) >= worth(units) || worth(wrong) <= fixed) return null;
    const answer = worth(units) - fixed;
    const equal = Math.floor(total / sum(hours));
    return {
      text: `${f} has only ${count(total)} machine hours next month, and its fixed cost for the month is ${rupees(fixed)}. What is the highest profit it can earn?`,
      tables: [table(['Per unit', 'A', 'B', 'C'], [['Contribution', ...each.map(rupees)], ['Machine hours', ...hours.map(String)], ['Most that can be sold (units)', ...demand.map(count)]])],
      hints: ['Rank the products by contribution per machine hour.', 'Fill the demand of each in turn until the hours run out.'],
      working: [
        { title: 'Contribution per hour', text: per.map((x, i) => `${'ABC'[i]} ${rupees(x)}`).join(', ') },
        { title: 'Units', text: units.map((u, i) => `${'ABC'[i]} ${count(u)}`).join(', ') },
        { title: 'Contribution', text: `${units.map((u, i) => (u > 0 ? `${count(u)} × ${rupees(each[i] as number)}` : '')).filter(Boolean).join(' + ')} = ${rupees(worth(units))}` },
        { title: 'Profit', text: `${rupees(worth(units))} − ${rupees(fixed)} = ${rupees(answer)}` },
      ],
      explanation: `Filling demand in the order of contribution per hour earns ${rupees(worth(units))}, and fixed cost leaves ${rupees(answer)}.`,
      answer,
      errors: [
        err(worth(wrong) - fixed, 'Ranked the products by contribution per unit.', 'Machine hours are short, so rank by what an hour earns.', true),
        err(worth(demand) - fixed, 'Made everything that can be sold.', `That would take ${count(all)} hours.`),
        err((total / (hours[top] as number)) * (each[top] as number) - fixed, 'Gave all the hours to the best product.', 'It cannot be sold in such numbers.'),
        err(equal * sum(each) - fixed, 'Made the three products in equal numbers.', 'The mix follows contribution per hour and the sales limits.'),
        err(worth(units), 'Left out the fixed cost.', 'That is the contribution. The question asks for profit.'),
      ],
    };
  },
  check: (q) => {
    let left = grab(q, /only ([\d,]+) machine/);
    const c = (l: string, i: number) => val(q, l, i);
    const order = [1, 2, 3].sort((a, b) => c('Contribution', b) / c('Machine hours', b) - c('Contribution', a) / c('Machine hours', a));
    let earned = -(amounts(q)[0] ?? NaN);
    for (const i of order) {
      const used = Math.min(left, c('Most that can be sold (units)', i) * c('Machine hours', i));
      earned += (used * c('Contribution', i)) / c('Machine hours', i);
      left -= used;
    }
    return earned;
  },
});

// ---------------------------------------------------------------- make or buy

const mostToPay = figureTemplate({
  id: 'C24.most-to-pay-for-a-part',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [material, wages, overhead, fixed] = [rng.int(20, 90), rng.int(15, 60), rng.int(5, 25), 5 * rng.int(4, 12)];
    const saved = rng.pick([20, 40, 60]);
    const variable = material + wages + overhead;
    const saving = (fixed * saved) / 100;
    const answer = variable + saving;
    if (!isWhole(answer)) return null;
    return {
      text: `${f} makes a part for its own use at the cost below. If it bought the part instead, ${saved}% of the fixed overhead would be saved. The space would stand empty. What is the most it should pay for a part?`,
      tables: [money([['Direct material', material], ['Direct wages', wages], ['Variable overhead', overhead], ['Fixed overhead', fixed]], ['Cost per part', 'Amount'])],
      hints: ['Which costs would stop if the part were bought?'],
      working: [
        { title: 'Variable cost saved', text: `${rupees(material)} + ${rupees(wages)} + ${rupees(overhead)} = ${rupees(variable)}` },
        { title: 'Fixed overhead saved', text: `${saved}% of ${rupees(fixed)} = ${rupees(saving)}` },
        { title: 'Most to pay', text: `${rupees(variable)} + ${rupees(saving)} = ${rupees(answer)}` },
      ],
      explanation: `Buying saves ${rupees(answer)} a part, so any lower price makes buying cheaper.`,
      answer,
      errors: [
        err(variable + fixed, 'Took the full cost of making.', `Only ${saved}% of the fixed overhead stops. The rest is paid anyway.`, true),
        err(variable, 'Left out the fixed overhead that would be saved.', 'It stops if the part is bought, so it counts.'),
        err(variable + fixed - saving, 'Added the fixed overhead that would go on.', 'What goes on is the same either way. Add what is saved.'),
        err(material + wages + saving, 'Left out the variable overhead.', 'It stops with production too.'),
      ],
    };
  },
  check: (q) => val(q, 'Direct material') + val(q, 'Direct wages') + val(q, 'Variable overhead') + (val(q, 'Fixed overhead') * grab(q, /instead, (\d+)%/)) / 100,
});

const makeOrBuyVolume = figureTemplate({
  id: 'C24.output-where-making-pays',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [variable, gap, shared, carriage] = [rng.int(40, 160), rng.int(20, 60), rng.int(5, 14), rng.int(3, 9)];
    if (shared >= gap - 4 || shared === carriage) return null;
    const answer = rng.step(1000, 8000, 100);
    const extra = answer * gap;
    const price = variable + gap - carriage;
    return {
      text: `${f} buys a part at ${rupees(price)} each and pays ${rupees(carriage)} more on each for carriage. It could make the part at a variable cost of ${rupees(variable)}, but would have to pay ${rupees(extra)} a year more for a special machine and its operator. The cost office would also charge each part ${rupees(shared)} of the present fixed overhead. At how many parts a year do making and buying cost the firm the same?`,
      hints: ['Which costs would really be added by making? Which would really be saved?'],
      working: [
        { title: 'Saved on each part', text: `${rupees(price)} + ${rupees(carriage)} − ${rupees(variable)} = ${rupees(gap)}` },
        { title: 'Parts needed', text: `${rupees(extra)} ÷ ${rupees(gap)} = ${count(answer)}` },
      ],
      explanation: `Making saves ${rupees(gap)} a part, and ${count(answer)} parts cover the extra ${rupees(extra)}. The present overhead is paid in any case.`,
      answer,
      errors: [
        err(extra / (gap - shared), 'Charged the share of present overhead to the part.', 'The firm pays that overhead whether it makes the part or buys it.', true),
        err(extra / (gap - carriage), 'Left out the carriage on bought parts.', 'It is no longer paid when the part is made, so it is part of the saving.'),
        err(extra / (gap + shared), 'Counted the share of present overhead as a saving.', 'It is not saved by making the part.'),
        err(extra / (price + carriage), 'Divided by the full cost of a bought part.', 'Making still costs the variable cost, so only the difference is saved.'),
        err(extra / variable, 'Divided by the variable cost of making.', 'What counts is the difference between buying and making a part.'),
      ],
    };
  },
  check: (q) => {
    const [buy = NaN, carriage = NaN, make = NaN, extra = NaN] = amounts(q);
    return extra / (buy + carriage - make);
  },
});

const BUY = either('Buy: cheaper', 'Make: cheaper');
const makeOrBuy = computedTextTemplate({
  id: 'C24.make-or-buy-with-free-capacity',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const units = rng.step(2000, 9000, 500);
    const [variable, more, fixed] = [rng.int(40, 140), rng.int(8, 30), rng.int(10, 40)];
    const lost = units * more;
    const saved = 1000 * rng.int(3, Math.max(4, Math.floor(lost / 4000)));
    const earned = 1000 * rng.int(Math.ceil(lost / 2500), Math.floor(lost / 700));
    const net = earned + saved - lost;
    const options = signedErrors(rng, net, [
      err(saved - lost, 'Left out what the free space would earn.', 'It is earned only if the part is bought, so it counts for buying.', true),
      err(earned - lost, 'Left out the fixed cost that would be saved.', 'It stops if the part is bought.'),
      err(earned + saved + units * (fixed - more), 'Compared the buying price with the full cost of making.', 'The shared fixed overhead goes on after the part is bought.'),
      err(earned + saved, 'Left out the higher price paid for the parts.', `Each part costs ${rupees(more)} more to buy than its variable cost.`),
      err(earned - saved - lost, 'Counted the fixed cost saved against buying.', 'A cost that stops is a gain from buying.'),
    ], BUY, { mistake: 'Worked out the difference but chose the wrong side.', why: 'Set what buying adds to cost against what it saves and earns.' });
    if (options === null) return null;
    return {
      text: `${f} makes ${count(units)} parts a year at a variable cost of ${rupees(variable)} each, and charges each with ${rupees(fixed)} of fixed overhead. A supplier offers the part at ${rupees(variable + more)}. If it buys, the firm would save ${rupees(saved)} of its fixed overhead a year and earn a contribution of ${rupees(earned)} a year from other work in the free space. Should it make or buy, and by how much is that cheaper in a year?`,
      conventions: ['The contribution earned from other work is counted as a reduction in the cost of buying.'],
      hints: ['How much more is paid for the parts?', 'What is saved or earned only if they are bought?'],
      working: [
        { title: 'Extra paid', text: `${count(units)} × (${rupees(variable + more)} − ${rupees(variable)}) = ${rupees(lost)}` },
        { title: 'Saved and earned', text: `${rupees(saved)} + ${rupees(earned)} = ${rupees(saved + earned)}` },
        { title: 'Difference', text: `${rupees(Math.max(saved + earned, lost))} − ${rupees(Math.min(saved + earned, lost))} = ${rupees(Math.abs(net))} in favour of ${net > 0 ? 'buying' : 'making'}` },
      ],
      explanation: `${BUY(net)}. The rest of the overhead charged to the part goes on either way.`,
      correct: BUY(net),
      errors: options,
    };
  },
  check: (q) => {
    const [variable = NaN, , price = NaN, saved = NaN, earned = NaN] = amounts(q);
    return BUY(saved + earned - grab(q, /makes ([\d,]+) parts/) * (price - variable));
  },
});

// ---------------------------------------------------------------- special orders

const lowestPrice = figureTemplate({
  id: 'C24.lowest-price-for-an-order',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const [variable, commission, fixed, packing] = [rng.int(90, 320), rng.int(8, 30), rng.int(25, 80), rng.int(4, 18)];
    const units = rng.step(400, 2000, 100);
    const tool = units * rng.int(3, 15);
    const answer = variable + packing + tool / units;
    return {
      text: `${f} has spare capacity. A buyer from another state wants ${count(units)} ${p.many} once, with special packing at ${rupees(packing)} each. A tool costing ${rupees(tool)} must be bought for the order and will be of no use later. No agent is involved. What is the lowest price per unit that leaves the firm no worse off?`,
      tables: [money([['Variable production cost', variable], ['Agents’ commission', commission], ['Fixed overhead', fixed]], ['Regular cost per unit', 'Amount'])],
      hints: ['List only the costs that this order adds.'],
      working: [
        { title: 'Tool', text: `${rupees(tool)} ÷ ${count(units)} = ${rupees(tool / units)} a unit` },
        { title: 'Lowest price', text: `${rupees(variable)} + ${rupees(packing)} + ${rupees(tool / units)} = ${rupees(answer)}` },
      ],
      explanation: `The order adds ${rupees(answer)} a unit. No commission is paid, and the fixed overhead is there already.`,
      answer,
      errors: [
        err(answer + fixed, 'Added a share of the fixed overhead.', 'With spare capacity the overhead does not change.', true),
        err(answer + commission, 'Added the agents’ commission.', 'The order comes without an agent.'),
        err(answer - tool / units, 'Left out the tool.', 'It is bought for this order only, so the order must pay for it.'),
        err(answer - packing, 'Left out the special packing.', 'It is an extra cost of this order.'),
      ],
    };
  },
  check: (q) => {
    const [packing = NaN, tool = NaN] = amounts(q);
    return val(q, 'Variable production cost') + packing + tool / grab(q, /wants ([\d,]+)/);
  },
});

const exportPrice = figureTemplate({
  id: 'C24.export-price-for-a-profit',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const units = rng.step(1000, 6000, 500);
    const [variable, fixed, freight, refund, gain] = [rng.int(120, 420), rng.int(25, 90), rng.int(12, 40), rng.int(4, 11), rng.int(15, 60)];
    const answer = variable + freight - refund + gain;
    return {
      text: `${f} can make ${count(units)} ${p.many} for export with its spare capacity. The variable cost is ${rupees(variable)} each and the full cost ${rupees(variable + fixed)}. Freight and insurance would cost ${rupees(freight)} a unit, and a duty refund of ${rupees(refund)} a unit would be received. What export price per unit would raise the firm’s profit by ${rupees(units * gain)}?`,
      hints: ['What does one export unit cost the firm, after the refund?'],
      working: [
        { title: 'Extra cost per unit', text: `${rupees(variable)} + ${rupees(freight)} − ${rupees(refund)} = ${rupees(variable + freight - refund)}` },
        { title: 'Profit wanted per unit', text: `${rupees(units * gain)} ÷ ${count(units)} = ${rupees(gain)}` },
        { title: 'Price', text: `${rupees(variable + freight - refund)} + ${rupees(gain)} = ${rupees(answer)}` },
      ],
      explanation: `The price must cover the extra cost of ${rupees(variable + freight - refund)} and leave ${rupees(gain)} on each unit: ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer + fixed, 'Started from the full cost.', 'The fixed cost is met by present sales, so it does not rise with the export.', true),
        err(answer + 2 * refund, 'Added the duty refund to the cost.', 'The refund is received, so it lowers the cost of the export unit.'),
        err(answer - freight, 'Left out freight and insurance.', 'They are paid only because of the export.'),
        err(answer - gain, 'Gave the price at which profit does not change.', 'The profit wanted must be added.'),
      ],
    };
  },
  check: (q) => {
    const [variable = NaN, , freight = NaN, refund = NaN, gain = NaN] = amounts(q);
    return variable + freight - refund + gain / grab(q, /make ([\d,]+)/);
  },
});

const ORDER = either('Accept: profit rises', 'Refuse: profit would fall');
const orderFull = computedTextTemplate({
  id: 'C24.order-beyond-spare-capacity',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const capacity = rng.step(6000, 15_000, 1000);
    const spare = rng.step(500, 2000, 100);
    const lost = rng.step(300, 1500, 100);
    const order = spare + lost;
    const [variable, each, fixed] = [rng.int(80, 260), rng.int(40, 120), rng.int(12, 38)];
    const offer = variable + Math.round(each * (0.15 + 0.6 * rng.next()));
    const net = order * (offer - variable) - lost * each;
    if (Math.abs(net) < 3000 || lost * each < 8000) return null;
    const options = signedErrors(rng, net, [
      err(order * (offer - variable), 'Left out the regular sales that must be given up.', `Only ${count(spare)} units of capacity are free, so ${count(lost)} regular units are lost.`, true),
      err(order * (offer - variable) - lost * (variable + each), 'Charged the lost sales at their full price.', 'The variable cost of the lost units is saved, so only their contribution is given up.'),
      err(spare * (offer - variable), 'Counted the units that fit into the spare capacity only.', 'The buyer wants the whole order.'),
      err(order * (offer - variable - fixed), 'Gave the profit on the order after a share of fixed cost.', 'Fixed cost is the same with or without the order, and regular sales are lost if it is taken.'),
      err(order * (offer - variable - each), 'Took the whole order as lost regular sales.', 'Part of it uses capacity that would be idle.'),
    ], ORDER, { mistake: 'Worked out the difference but chose the wrong side.', why: 'Compare the contribution of the order with the contribution given up.' });
    if (options === null) return null;
    return {
      text: `${f} can make ${count(capacity)} ${p.many} a year and sells ${count(capacity - spare)} at ${rupees(variable + each)} each. The variable cost is ${rupees(variable)} and fixed cost comes to ${rupees(fixed)} a unit. A new buyer offers ${rupees(offer)} each for ${count(order)} units, to be taken as a whole or not at all. What should the firm do, and how would its profit change?`,
      conventions: ['Capacity cannot be raised, and the offer has no effect on the regular price.'],
      hints: ['How many regular units would have to be given up?'],
      working: [
        { title: 'Regular units lost', text: `${count(order)} − (${count(capacity)} − ${count(capacity - spare)}) = ${count(lost)}` },
        { title: 'Contribution of the order', text: `${count(order)} × (${rupees(offer)} − ${rupees(variable)}) = ${rupees(order * (offer - variable))}` },
        { title: 'Contribution given up', text: `${count(lost)} × (${rupees(variable + each)} − ${rupees(variable)}) = ${rupees(lost * each)}` },
      ],
      explanation: `${ORDER(net)}, the difference between the two contributions.`,
      correct: ORDER(net),
      errors: options,
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, , offer = NaN] = amounts(q);
    const [capacity, now, order] = [grab(q, /can make ([\d,]+)/), grab(q, /sells ([\d,]+)/), grab(q, /for ([\d,]+) units/)];
    // Contribution of the year with the order, less that without it.
    return ORDER((capacity - order) * (price - variable) + order * (offer - variable) - now * (price - variable));
  },
});

// ---------------------------------------------------------------- closing for a time

const shutDownPoint = figureTemplate({
  id: 'C24.shut-down-point',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const [variable, each] = [rng.int(50, 220), rng.int(20, 80)];
    const answer = rng.step(800, 4000, 100);
    const closed = 1000 * rng.int(Math.ceil((answer * each) / 3000), Math.floor((answer * each) / 1200));
    const fixed = answer * each + closed;
    return {
      text: `Sales of ${f} are poor. Its ${p.many} sell at ${rupees(variable + each)} each, and the variable cost is ${rupees(variable)}. Fixed cost is ${rupees(fixed)} a month. If the works were closed, ${rupees(closed)} a month would still have to be paid. Below how many units a month is it better to close?`,
      hints: ['How much fixed cost does closing save?'],
      working: [
        { title: 'Fixed cost saved by closing', text: `${rupees(fixed)} − ${rupees(closed)} = ${rupees(fixed - closed)}` },
        { title: 'Shut-down point', text: `${rupees(fixed - closed)} ÷ ${rupees(each)} = ${count(answer)}` },
      ],
      explanation: `Working is worth while as long as contribution covers the ${rupees(fixed - closed)} that closing would save: ${count(answer)} units.`,
      answer,
      errors: [
        err(fixed / each, 'Found the break-even point.', 'Between the two points the firm makes a loss, but a smaller one than if it closed.', true),
        err(closed / each, 'Used the cost that goes on after closing.', 'That sum is paid either way. Use the cost that closing saves.'),
        err((fixed + closed) / each, 'Added the cost of the closed works to the fixed cost.', 'It is part of the fixed cost and is not saved, so deduct it.'),
        err((fixed - closed) / (variable + each), 'Divided by the selling price.', 'Variable cost has to be met first, so use contribution.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, fixed = NaN, closed = NaN] = amounts(q);
    return (fixed - closed) / (price - variable);
  },
});

const shutDownSales = figureTemplate({
  id: 'C24.shut-down-sales-value',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const ratio = rng.pick([20, 25, 30, 35, 40, 45]);
    const answer = 10_000 * rng.int(20, 90);
    const saved = (answer * ratio) / 100;
    const closed = 1000 * Math.round((saved * (0.25 + 0.5 * rng.next())) / 1000);
    const fixed = saved + closed;
    if (!whole(saved, closed)) return null;
    return {
      text: `Variable cost is ${100 - ratio}% of sales at ${f}, and fixed cost is ${rupees(fixed)} a year. If the owner closed the business for the year, ${rupees(closed)} would still have to be paid. Below what yearly sales value would it cost less to close?`,
      hints: ['How much fixed cost does closing save? What does each rupee of sales contribute?'],
      working: [
        { title: 'P/V ratio', text: `100% − ${100 - ratio}% = ${ratio}%` },
        { title: 'Fixed cost saved by closing', text: `${rupees(fixed)} − ${rupees(closed)} = ${rupees(saved)}` },
        { title: 'Shut-down sales', text: `${rupees(saved)} ÷ ${ratio}% = ${rupees(answer)}` },
      ],
      explanation: `At sales of ${rupees(answer)} the contribution is ${rupees(saved)}, just the fixed cost that closing would save.`,
      answer,
      errors: [
        err((fixed * 100) / ratio, 'Found the break-even sales.', 'Between the two points the firm makes a loss, but a smaller one than if it closed.', true),
        err((saved * 100) / (100 - ratio), 'Divided by the variable cost ratio.', 'Fixed cost is met out of contribution, so divide by the P/V ratio.'),
        err((closed * 100) / ratio, 'Used the cost that goes on after closing.', 'That sum is paid either way. Use the cost that closing saves.'),
        err(((fixed + closed) * 100) / ratio, 'Added the cost of the closed business to the fixed cost.', 'It is part of the fixed cost and is not saved, so deduct it.'),
      ],
    };
  },
  check: (q) => {
    const [fixed = NaN, closed = NaN] = amounts(q);
    return (fixed - closed) / (1 - grab(q, /cost is (\d+)% of sales/) / 100);
  },
});

const RUN = either('Go on working: better', 'Close: better');
const runOrClose = computedTextTemplate({
  id: 'C24.work-on-or-close',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const months = rng.int(2, 4);
    const units = rng.step(800, 3000, 100);
    const [variable, each] = [rng.int(60, 200), rng.int(15, 50)];
    const earned = months * units * each;
    const saved = 1000 * Math.round((units * each * (0.7 + 0.7 * rng.next())) / 1000);
    const goesOn = 1000 * rng.int(10, 40);
    const reopen = 1000 * rng.int(8, 45);
    const net = earned - (months * saved - reopen);
    if (Math.abs(net) < 4000) return null;
    const options = signedErrors(rng, net, [
      err(earned - months * (saved + goesOn), 'Set the whole fixed cost against contribution.', `${rupees(goesOn)} a month is paid even when the works are closed.`, true),
      err(earned - months * saved, 'Left out the cost of closing and opening again.', 'It is paid only if the works are closed, so it counts against closing.'),
      err(earned - months * saved - reopen, 'Counted the cost of closing and opening against working on.', 'It is avoided by working on.'),
      err(units * each - saved + reopen, `Worked out one month only.`, `The slack season lasts ${months} months.`),
    ], RUN, { mistake: 'Worked out the difference but chose the wrong side.', why: 'Compare the contribution earned by working on with what closing would save.' });
    if (options === null) return null;
    return {
      text: `${f} expects a slack season of ${months} months, with sales of ${count(units)} units a month at a reduced price of ${rupees(variable + each)}. The variable cost is ${rupees(variable)} a unit. Fixed cost is ${rupees(saved + goesOn)} a month, of which ${rupees(goesOn)} a month would go on if the works were closed. Closing and opening again would cost ${rupees(reopen)} in all. What should it do for the season?`,
      hints: ['What would closing save over the whole season, after its own cost?'],
      working: [
        { title: 'Contribution from working on', text: `${count(units)} × ${rupees(each)} × ${months} = ${rupees(earned)}` },
        { title: 'Saved by closing', text: `(${rupees(saved + goesOn)} − ${rupees(goesOn)}) × ${months} − ${rupees(reopen)} = ${rupees(months * saved - reopen)}` },
        { title: 'Compare', text: `${rupees(Math.max(earned, months * saved - reopen))} − ${rupees(Math.min(earned, months * saved - reopen))} = ${rupees(Math.abs(net))}` },
      ],
      explanation: `${RUN(net)} over the season. ${net > 0 ? 'The contribution is more than closing would save.' : 'Closing would save more than the contribution lost.'}`,
      correct: RUN(net),
      errors: options,
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, fixed = NaN, goesOn = NaN, reopen = NaN] = amounts(q);
    const months = grab(q, /season of (\d+)/);
    const working = months * (grab(q, /sales of ([\d,]+)/) * (price - variable) - fixed);
    const closed = -months * goesOn - reopen;
    return RUN(working - closed);
  },
});

// ---------------------------------------------------------------- dropping a product

const DROP = either('Profit would rise', 'Profit would fall');
interface Shop { sales: number[]; variable: number[]; fixed: number[]; total: number }
function drawShop(rng: Rng): Shop | null {
  const sales = [rng.step(500_000, 900_000, 100_000), rng.step(400_000, 700_000, 100_000), rng.step(200_000, 400_000, 50_000)];
  const variable = [rng.pick([55, 60, 65]), rng.pick([50, 60, 65]), rng.pick([72, 76, 78, 80, 84])].map((p, i) => ((sales[i] as number) * p) / 100);
  const rate = rng.pick([24, 25, 28, 30]);
  const fixed = sales.map((s) => (s * rate) / 100);
  const loss = (fixed[2] as number) - ((sales[2] as number) - (variable[2] as number));
  return whole(...fixed, ...variable) && loss > 2000 ? { sales, variable, fixed, total: sum(fixed) } : null;
}
const shopTable = (s: Shop) =>
  table(['Particulars', 'X', 'Y', 'Z'], [
    ['Sales', ...s.sales.map(rupees)],
    ['Variable cost', ...s.variable.map(rupees)],
    ['Fixed cost', ...s.fixed.map(rupees)],
    ['Profit or (loss)', ...s.sales.map((x, i) => { const p = x - (s.variable[i] as number) - (s.fixed[i] as number); return p < 0 ? `(${rupees(-p)})` : rupees(p); })],
  ]);

const dropProduct = computedTextTemplate({
  id: 'C24.effect-of-dropping-a-product',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const [f, s] = [pickFirm(rng), drawShop(rng)];
    if (s === null || s.sales.some((x, i) => i < 2 && x <= (s.variable[i] as number) + (s.fixed[i] as number))) return null;
    const c = (s.sales[2] as number) - (s.variable[2] as number);
    const fixed = s.fixed[2] as number;
    const saved = 1000 * Math.round((fixed * (0.15 + 0.8 * rng.next())) / 1000);
    const net = saved - c;
    if (Math.abs(net) < 3000 || saved >= fixed) return null;
    const options = signedErrors(rng, net, [
      err(fixed - c, 'Took the loss shown as the sum that would be saved.', `Only ${rupees(saved)} of the fixed cost charged to Z would stop.`, true),
      err(-c, 'Left out the fixed cost that would stop.', 'It is saved only if Z is dropped.'),
      err(saved - c - (fixed - c), 'Deducted the loss shown as well.', 'The loss is made up of the same figures. Count each once.'),
      err(-(s.sales[2] as number) + saved, 'Took the whole sales of Z as lost profit.', 'The variable cost of Z stops with its sales.'),
      err(-(c + saved), 'Counted the fixed cost that stops as a loss.', 'A cost that stops is a gain.'),
    ], DROP, { mistake: 'Worked out the difference but turned its direction round.', why: 'Dropping Z loses its contribution and saves only the fixed cost that stops.' });
    if (options === null) return null;
    return {
      text: `${f} makes three products. Fixed cost is charged to them in proportion to sales. If Z were dropped, only ${rupees(saved)} of the fixed cost would stop, and X and Y would sell as before. How would dropping Z change the firm’s profit?`,
      tables: [shopTable(s)],
      hints: ['What does Z contribute?', 'What would really be saved?'],
      working: [
        { title: 'Contribution of Z', text: `${rupees(s.sales[2] as number)} − ${rupees(s.variable[2] as number)} = ${rupees(c)}` },
        { title: 'Fixed cost that stops', text: rupees(saved) },
        { title: 'Change in profit', text: `${rupees(Math.max(c, saved))} − ${rupees(Math.min(c, saved))} = ${rupees(Math.abs(net))}, a ${net > 0 ? 'rise' : 'fall'}` },
      ],
      explanation: `${DROP(net)}: the firm loses ${rupees(c)} of contribution and saves ${rupees(saved)} of fixed cost.`,
      correct: DROP(net),
      errors: options,
    };
  },
  check: (q) => DROP((amounts(q)[0] ?? NaN) - (val(q, 'Sales', 3) - val(q, 'Variable cost', 3))),
});

const dropAndReplace = computedTextTemplate({
  id: 'C24.dropping-one-product-for-another',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [f, s] = [pickFirm(rng), drawShop(rng)];
    if (s === null) return null;
    const [lost, cx] = [(s.sales[2] as number) - (s.variable[2] as number), (s.sales[0] as number) - (s.variable[0] as number)];
    const growth = rng.pick([10, 15, 20, 25, 30]);
    const extra = 1000 * rng.int(5, 30);
    const gain = (cx * growth) / 100;
    const net = gain - lost - extra;
    if (!whole(gain) || Math.abs(net) < 3000) return null;
    const px = cx - (s.fixed[0] as number);
    const options = signedErrors(rng, net, [
      err(((px * growth) / 100) + ((s.fixed[2] as number) - lost) - extra, 'Worked with the profit or loss shown for each product.', 'The shared fixed cost does not move, so work with contribution.', true),
      err(gain - lost, 'Left out the extra advertising.', 'It is spent only if the change is made.'),
      err(gain - extra, 'Left out the contribution of Z.', 'It is given up when Z is dropped.'),
      err(((s.sales[0] as number) * growth) / 100 - lost - extra, 'Took the whole extra sales of X as gain.', 'The extra units of X have variable cost too.'),
      err(gain - lost + extra, 'Added the advertising to the gain.', 'It is a cost of the change.'),
    ], DROP, { mistake: 'Worked out the difference but turned its direction round.', why: 'Set the new contribution against the contribution lost and the extra cost.' });
    if (options === null) return null;
    return {
      text: `${f} makes three products and shares its fixed cost among them in proportion to sales. It thinks of dropping Z and using the capacity for X. Sales of X would then grow by ${growth}% at the same price and variable cost per unit, with ${rupees(extra)} more spent on advertising X. How would the change affect the firm’s profit?`,
      tables: [shopTable(s)],
      conventions: ['Total fixed cost stays the same, apart from the extra advertising.'],
      hints: ['What does Z contribute now? What more would X contribute?'],
      working: [
        { title: 'Contribution lost', text: `Z: ${rupees(s.sales[2] as number)} − ${rupees(s.variable[2] as number)} = ${rupees(lost)}` },
        { title: 'Contribution gained', text: `X: ${growth}% of ${rupees(cx)} = ${rupees(gain)}` },
        { title: 'Change in profit', text: `${rupees(gain)} − ${rupees(lost)} − ${rupees(extra)} = ${net < 0 ? '−' : ''}${rupees(Math.abs(net))}` },
      ],
      explanation: `${DROP(net)}. The loss shown for Z comes from its share of fixed cost, which the firm would still pay.`,
      correct: DROP(net),
      errors: options,
    };
  },
  check: (q) => DROP(((val(q, 'Sales', 1) - val(q, 'Variable cost', 1)) * grab(q, /grow by (\d+)%/)) / 100 - val(q, 'Sales', 3) + val(q, 'Variable cost', 3) - (amounts(q)[0] ?? NaN)),
});

// ---------------------------------------------------------------- choice of method

interface Methods { a: { fixed: number; variable: number }; b: { fixed: number; variable: number }; point: number }
/** Method A has the lower fixed cost and the higher variable cost. */
function drawMethods(rng: Rng): Methods {
  const gap = rng.int(4, 20);
  const point = rng.step(2000, 9000, 500);
  const vb = rng.int(12, 60);
  const fa = rng.step(20_000, 90_000, 5000);
  return { a: { fixed: fa, variable: vb + gap }, b: { fixed: fa + gap * point, variable: vb }, point };
}
const methodTable = (m: Methods) => table(['Particulars', 'Method A', 'Method B'], [['Fixed cost a year', rupees(m.a.fixed), rupees(m.b.fixed)], ['Variable cost per unit', rupees(m.a.variable), rupees(m.b.variable)]]);

const indifference = figureTemplate({
  id: 'C24.indifference-point',
  conceptId: 'c7',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [f, m] = [pickFirm(rng), drawMethods(rng)];
    const answer = indifferencePoint(m.a, m.b);
    const gap = m.a.variable - m.b.variable;
    return {
      text: `${f} can make its product by either of two methods. At what yearly output do they cost the same?`,
      tables: [methodTable(m)],
      hints: ['How much more fixed cost does B carry? What does it save on each unit?'],
      working: [
        { title: 'Extra fixed cost of B', text: `${rupees(m.b.fixed)} − ${rupees(m.a.fixed)} = ${rupees(m.b.fixed - m.a.fixed)}` },
        { title: 'Saved by B on each unit', text: `${rupees(m.a.variable)} − ${rupees(m.b.variable)} = ${rupees(gap)}` },
        { title: 'Same total cost at', text: `${rupees(m.b.fixed - m.a.fixed)} ÷ ${rupees(gap)} = ${count(answer)} units` },
      ],
      explanation: `B saves ${rupees(gap)} a unit and needs ${count(answer)} units to win back its extra fixed cost.`,
      answer,
      errors: [
        err(m.b.fixed / gap, 'Divided the whole fixed cost of B by the saving.', 'Only the difference in fixed cost has to be won back.', true),
        err((m.a.fixed + m.b.fixed) / gap, 'Added the two fixed costs.', 'The firm uses one method, so compare the two.'),
        err((m.b.fixed - m.a.fixed) / m.a.variable, 'Divided by the variable cost of A.', 'B has a variable cost too. Use the difference.'),
        err(m.a.fixed / gap, 'Divided the fixed cost of A by the saving.', 'Use the extra fixed cost of B.'),
        err((m.b.fixed - m.a.fixed) / (m.a.variable + m.b.variable), 'Added the two variable costs.', 'Use the difference between them.'),
      ],
    };
  },
  check: (q) => (val(q, 'Fixed cost a year', 2) - val(q, 'Fixed cost a year', 1)) / (val(q, 'Variable cost per unit', 1) - val(q, 'Variable cost per unit', 2)),
});

const METHOD = either('Method B: cheaper', 'Method A: cheaper');
const methodAt = computedTextTemplate({
  id: 'C24.cheaper-method-at-an-output',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const [f, m] = [pickFirm(rng), drawMethods(rng)];
    const monthly = Math.round((m.point * (0.5 + rng.next())) / 1200) * 100;
    const units = monthly * 12;
    const [saving, extra] = [units * (m.a.variable - m.b.variable), m.b.fixed - m.a.fixed];
    const net = saving - extra;
    if (monthly < 100 || Math.abs(net) < 2000) return null;
    const options = signedErrors(rng, net, [
      err(saving, 'Compared the variable costs only.', 'B also carries more fixed cost.', true),
      err(-extra, 'Compared the fixed costs only.', 'B also saves on each unit.'),
      err(monthly * (m.a.variable - m.b.variable) - extra, 'Set the output of one month against the fixed cost of a year.', 'Both must cover the same time.'),
      err(saving + extra, 'Added the extra fixed cost of B to its saving.', 'It is a point against B.'),
    ], METHOD, { mistake: 'Worked out the difference but named the wrong method.', why: 'B is cheaper only when its saving on the units is more than its extra fixed cost.' });
    if (options === null) return null;
    return {
      text: `${f} expects to make ${count(monthly)} units a month throughout the year. Which method is cheaper, and by how much in the year?`,
      tables: [methodTable(m)],
      hints: ['Find the output of the whole year first.'],
      working: [
        { title: 'Output of the year', text: `${count(monthly)} × 12 = ${count(units)} units` },
        { title: 'Total cost of A', text: `${rupees(m.a.fixed)} + ${count(units)} × ${rupees(m.a.variable)} = ${rupees(m.a.fixed + units * m.a.variable)}` },
        { title: 'Total cost of B', text: `${rupees(m.b.fixed)} + ${count(units)} × ${rupees(m.b.variable)} = ${rupees(m.b.fixed + units * m.b.variable)}` },
      ],
      explanation: `${METHOD(net)}. The two cost the same at ${count(m.point)} units, and this output is ${net > 0 ? 'above' : 'below'} that.`,
      correct: METHOD(net),
      errors: options,
    };
  },
  check: (q) => {
    const units = 12 * grab(q, /make ([\d,]+) units/);
    const cost = (c: number) => val(q, 'Fixed cost a year', c) + units * val(q, 'Variable cost per unit', c);
    return METHOD(cost(1) - cost(2));
  },
});

// ---------------------------------------------------------------- level of output, and replacement

const bestLevel = computedTextTemplate({
  id: 'C24.best-level-of-output',
  conceptId: 'c8',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const base = rng.step(2000, 6000, 1000);
    const units = [0, 1, 2, 3].map((i) => base + i * 1000);
    const variable = 5 * rng.int(8, 24);
    let price = variable + 5 * rng.int(12, 24);
    const prices = units.map((_, i) => (i === 0 ? price : (price -= 5 * rng.int(1, 3))));
    const start = 1000 * rng.int(40, 90);
    const step = 1000 * rng.int(5, 25);
    const from = rng.int(1, 3);
    const fixed = units.map((_, i) => start + (i >= from ? step : 0));
    const profit = units.map((u, i) => u * ((prices[i] as number) - variable) - (fixed[i] as number));
    const sales = units.map((u, i) => u * (prices[i] as number));
    const right = best(profit);
    const second = Math.max(...profit.filter((_, i) => i !== right));
    if ((profit[right] as number) - second < 2000 || right === best(sales) || second <= 0) return null;
    const name = (i: number) => `${count(units[i] as number)} units`;
    return {
      text: `${f} can sell more only by lowering the price of all its units. The variable cost is ${rupees(variable)} a unit at every level. Which yearly output earns the most?`,
      tables: [table(['Units', 'Price per unit', 'Fixed cost'], units.map((u, i) => [count(u), rupees(prices[i] as number), rupees(fixed[i] as number)]))],
      hints: ['Compare the extra revenue of each step with its extra cost.'],
      working: [
        { title: 'Contribution', text: units.map((u, i) => `${count(u)}: ${rupees(u * ((prices[i] as number) - variable))}`).join('; ') },
        { title: 'Profit', text: units.map((u, i) => `${count(u)}: ${(profit[i] as number) < 0 ? '−' : ''}${rupees(Math.abs(profit[i] as number))}`).join('; ') },
      ],
      explanation: `Profit is highest at ${name(right)}, ${rupees(profit[right] as number)}. The level with the highest sales value is not the best, because the extra revenue on the way there is less than the extra cost.`,
      correct: name(right),
      errors: [0, 1, 2, 3].filter((i) => i !== right).map((i) =>
        i === best(sales)
          ? err(name(i), 'Took the level with the highest sales value.', `The extra sales cost more than they bring in. Profit there is only ${rupees(Math.max(0, profit[i] as number))}.`, true)
          : i < right
            ? err(name(i), 'Stopped too early.', `Going on to ${name(right)} adds more revenue than cost.`)
            : err(name(i), 'Went too far.', `Beyond ${name(right)} the extra units bring in less than they cost.`)),
    };
  },
  check: (q) => {
    const variable = amounts(q)[0] ?? NaN;
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map((c) => readNumber(c)) as [number, number, number]);
    const profit = rows.map(([u, p, f]) => u * p - u * variable - f);
    return `${count(rows[best(profit)]?.[0] ?? NaN)} units`;
  },
});

const REPLACE = either('Replace it: better', 'Keep it: better');
const replaceMachine = computedTextTemplate({
  id: 'C24.replacing-a-machine',
  conceptId: 'c8',
  difficulty: 'medium',
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const years = rng.int(4, 6);
    const price = 10_000 * rng.int(20, 60);
    const book = 5000 * rng.int(12, 40);
    const scrap = 5000 * rng.int(2, 9);
    const saving = 1000 * Math.round((((price - scrap) / years) * (0.75 + 0.5 * rng.next())) / 1000);
    const cost = 1000 * rng.int(150, 320);
    const net = years * saving - (price - scrap);
    // No machine runs for next to nothing.
    if (book <= scrap || Math.abs(net) < 5000 || cost - saving < 20_000) return null;
    const options = signedErrors(rng, net, [
      err(net - (book - scrap), 'Charged the loss on the old machine to the new one.', 'The book value is money already spent. It is lost whichever machine is used.', true),
      err(net - scrap, 'Left out the sum received for the old machine.', 'It is received only if the machine is replaced.'),
      err(net - 2 * scrap, 'Added the scrap value to the cost of the new machine.', 'It is received, so it lowers what the firm has to find.'),
      err(net + book - scrap, 'Deducted the book value from the price of the new machine, and not the sale price.', 'Nobody pays the firm the book value. It gets what the old machine is sold for.'),
      err(years * saving, 'Left out the cost of the new machine.', 'It is paid only if the old one is replaced.'),
    ], REPLACE, { mistake: 'Worked out the difference but chose the wrong side.', why: 'Set the saving over the years against what the new machine costs after the old one is sold.' });
    if (options === null) return null;
    return {
      text: `In ${m} ${f} is offered a machine for ${rupees(price)} that would run at a cost of ${rupees(cost - saving)} a year. Its present machine stands in the books at ${rupees(book)}, could be sold now for ${rupees(scrap)}, and costs ${rupees(cost)} a year to run. Both would last ${years} more years and do the same work. Should the machine be replaced, taking the ${years} years together?`,
      conventions: ['Neither machine will have any value at the end. Interest and tax are ignored.', 'Running costs do not include depreciation.'],
      hints: ['Which figure is the same whichever machine is used?'],
      working: [
        { title: 'Saved in running cost', text: `(${rupees(cost)} − ${rupees(cost - saving)}) × ${years} = ${rupees(years * saving)}` },
        { title: 'Net price of the new machine', text: `${rupees(price)} − ${rupees(scrap)} = ${rupees(price - scrap)}` },
        { title: 'Compare', text: `${rupees(Math.max(years * saving, price - scrap))} − ${rupees(Math.min(years * saving, price - scrap))} = ${rupees(Math.abs(net))}` },
      ],
      explanation: `${REPLACE(net)} over the ${years} years. The book value of ${rupees(book)} plays no part.`,
      correct: REPLACE(net),
      errors: options,
    };
  },
  check: (q) => {
    const [price = NaN, run = NaN, , scrap = NaN, cost = NaN] = amounts(q);
    const years = grab(q, /last (\d+) more/);
    return REPLACE(cost * years - (price + run * years - scrap));
  },
});

export const figureTemplates: Template[] = [
  perHour, mostToPay, indifference,
  materialCost, bestProduct, secondProduct, makeOrBuyVolume, lowestPrice, exportPrice, shutDownPoint, shutDownSales, dropProduct, methodAt, replaceMachine,
  mixProfit, makeOrBuy, orderFull, runOrClose, dropAndReplace, bestLevel,
].map((t) => twoMarks(t));
