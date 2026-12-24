/**
 * C38 figure templates: how a transfer price moves profit between divisions, prices built on cost, on
 * the market and on agreement, dual prices and two-part charges, and choices that a price leads to.
 * Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, pickFirm, rupees, val } from './costing.shared';
import { pickPair, setting, signedErrors, twoMarks, whole } from './C38.shared';

const best = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));
const either = (yes: string, no: string) => (n: number) => `${n > 0 ? yes : no} by ${rupees(Math.abs(n))}`;

// ---------------------------------------------------------------- c1: profit moves, the total does not

const priceChange = figureTemplate({
  id: 'C38.profit-after-a-new-transfer-price',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const units = rng.step(800, 4000, 200);
    const old = rng.int(120, 480);
    const by = rng.int(8, 30) * (rng.bool() ? 1 : -1);
    const move = units * by;
    const [made, used] = [1000 * rng.int(150, 420), 1000 * rng.int(150, 420)];
    const asks = rng.pick(['maker', 'user', 'user', 'company'] as const);
    if (Math.abs(move) < 12_000 || Math.abs(made - used) < 15_000 || Math.min(made, used) < 2 * Math.abs(move)) return null;
    const answer = asks === 'maker' ? made + move : asks === 'user' ? used - move : made + used;
    const who = asks === 'maker' ? `the ${p.maker}` : asks === 'user' ? `the ${p.user}` : 'the company as a whole';
    const way = by > 0 ? 'raised' : 'cut';
    const wrongWay = asks === 'maker' ? made - move : asks === 'user' ? used + move : made + used + move;
    return {
      text: `${setting(f, p)} It took ${count(units)} ${p.parts} last year at a transfer price of ${rupees(old)}. The price will be ${way} to ${rupees(old + by)}. If all else stays the same, what profit will ${who} show this year?`,
      tables: [table(['Profit last year', 'Amount'], [[p.maker, rupees(made)], [p.user, rupees(used)]])],
      hints: ['The price is income to one division and cost to the other.'],
      working: [
        { title: 'Profit moved', text: `${count(units)} × ${rupees(Math.abs(by))} = ${rupees(Math.abs(move))}, ${by > 0 ? `from the ${p.user} to the ${p.maker}` : `from the ${p.maker} to the ${p.user}`}` },
        { title: 'Profit this year', text: asks === 'company' ? `${rupees(made)} + ${rupees(used)} = ${rupees(answer)}, as before` : `${rupees(asks === 'maker' ? made : used)} ${(asks === 'maker') === by > 0 ? '+' : '−'} ${rupees(Math.abs(move))} = ${rupees(answer)}` },
      ],
      explanation: asks === 'company' ? 'A transfer price only moves profit from one division to the other. The total stays the same.' : `A ${by > 0 ? 'higher' : 'lower'} price ${by > 0 ? 'helps the division that sells and costs' : 'costs the division that sells and helps'} the division that buys. The total stays the same.`,
      answer,
      errors: [
        err(wrongWay, asks === 'company' ? 'Added the change in price to the total profit.' : 'Moved the profit in the wrong direction.', asks === 'company' ? 'What one division gains the other loses.' : 'The price is income to the division that sells and cost to the one that buys.', true),
        asks === 'company' ? err(made + used - move, 'Deducted the change in price from the total profit.', 'What one division loses the other gains.') : err(asks === 'maker' ? made : used, 'Left the profit as it was.', 'Only the total of the company is unchanged.'),
        asks === 'maker' ? err(used - move, 'Gave the profit of the other division.', `The question asks for ${who}.`) : err(made + move, asks === 'user' ? 'Gave the profit of the other division.' : 'Gave the profit of one division.', `The question asks for ${who}.`),
        asks === 'company' ? err(used - move, 'Gave the profit of one division.', `The question asks for ${who}.`) : err(made + used, 'Gave the profit of the company.', `The question asks for ${who} only.`),
      ],
    };
  },
  check: (q) => {
    const [old = NaN, now = NaN] = amounts(q);
    const move = grab(q, /took ([\d,]+) /) * (now - old);
    const [a, b] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => val(q, r[0] as string)) as [number, number];
    if (q.prompt.text.includes('company as a whole')) return a + b;
    return q.prompt.text.includes(`will the ${q.prompt.tables?.[0]?.rows[0]?.[0]} show`) ? a + move : b - move;
  },
});

// ---------------------------------------------------------------- c2: prices built on cost

const costPlus = figureTemplate({
  id: 'C38.full-cost-plus-a-mark-up',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const mark = rng.pick([10, 15, 20, 25, 30]);
    const [material, wages] = [rng.step(60, 240, 5), rng.step(30, 120, 5)];
    const fixed = 20 * rng.int(2, 6);
    const overhead = 20 * Math.ceil((material + wages + 5) / 20) - material - wages;
    const variable = material + wages + overhead;
    const units = rng.step(2000, 9000, 500);
    const full = variable + fixed;
    const answer = full * (1 + mark / 100);
    if (!whole(answer)) return null;
    return {
      text: `${setting(f, p)} Transfers are priced at full cost plus ${mark}% of cost. What is the transfer price?`,
      tables: [table([`Cost of the ${p.maker}`, 'Amount'], [
        ['Direct material, per unit', rupees(material)],
        ['Direct wages, per unit', rupees(wages)],
        ['Variable overhead, per unit', rupees(overhead)],
        ['Fixed overhead for the year', rupees(fixed * units)],
      ])],
      conventions: [`Fixed overhead is spread over the normal output of ${count(units)} units a year.`],
      hints: ['Find the fixed overhead of one unit first.'],
      working: [
        { title: 'Variable cost', text: `${rupees(material)} + ${rupees(wages)} + ${rupees(overhead)} = ${rupees(variable)}` },
        { title: 'Fixed overhead per unit', text: `${rupees(fixed * units)} ÷ ${count(units)} = ${rupees(fixed)}` },
        { title: 'Transfer price', text: `(${rupees(variable)} + ${rupees(fixed)}) × ${100 + mark}% = ${rupees(answer)}` },
      ],
      explanation: `Full cost is ${rupees(full)}, and ${mark}% of it is ${rupees(answer - full)}. The price is ${rupees(answer)}.`,
      answer,
      errors: [
        err(variable * (1 + mark / 100) + fixed, 'Added the mark-up to the variable cost only.', 'The mark-up is a percentage of full cost.', true),
        err(variable * (1 + mark / 100), 'Left out the fixed overhead.', 'Full cost includes a share of it.'),
        err(full, 'Left out the mark-up.', `The price is ${mark}% above full cost.`),
        err(full / (1 - mark / 100), 'Took the mark-up as a percentage of the price.', 'It is stated as a percentage of cost.'),
      ],
    };
  },
  check: (q) => {
    const units = Number((/output of ([\d,]+)/.exec(q.conventions[0] ?? '')?.[1] ?? '').replace(/,/g, ''));
    const cost = val(q, 'Direct material, per unit') + val(q, 'Direct wages, per unit') + val(q, 'Variable overhead, per unit') + val(q, 'Fixed overhead for the year') / units;
    return cost + (cost * grab(q, /plus (\d+)%/)) / 100;
  },
});

const returnOnCapital = figureTemplate({
  id: 'C38.price-for-a-return-on-capital',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const units = rng.step(5000, 20_000, 1000);
    const [variable, fixed, share] = [rng.int(60, 220), rng.int(12, 45), rng.int(8, 40)];
    const pct = rng.pick([12, 15, 16, 18, 20]);
    const capital = (units * share * 100) / pct;
    const working = 10_000 * Math.round((capital * (0.25 + 0.2 * rng.next())) / 10_000);
    const assets = capital - working;
    if (!whole(capital, assets) || assets % 10_000 !== 0) return null;
    const answer = variable + fixed + share;
    return {
      text: `${setting(f, p)} The transfer price is to cover the cost of the ${p.maker} and give it a return of ${pct}% a year on its capital. What should the price be?`,
      tables: [table([p.maker, 'Amount'], [
        ['Fixed assets', rupees(assets)],
        ['Stocks and debtors', rupees(working)],
        ['Fixed cost for the year', rupees(units * fixed)],
        ['Variable cost per unit', rupees(variable)],
      ])],
      conventions: [`Capital is fixed assets plus stocks and debtors. The budget is for ${count(units)} units a year.`],
      hints: ['How many rupees of return does the division need in a year? Spread them over the units.'],
      working: [
        { title: 'Return needed', text: `${pct}% of (${rupees(assets)} + ${rupees(working)}) = ${rupees(units * share)}` },
        { title: 'Return and fixed cost per unit', text: `${rupees(units * share)} ÷ ${count(units)} = ${rupees(share)}, and ${rupees(units * fixed)} ÷ ${count(units)} = ${rupees(fixed)}` },
        { title: 'Transfer price', text: `${rupees(variable)} + ${rupees(fixed)} + ${rupees(share)} = ${rupees(answer)}` },
      ],
      explanation: `Each unit must bring in its cost of ${rupees(variable + fixed)} and ${rupees(share)} of return.`,
      answer,
      errors: [
        err((variable + fixed) * (1 + pct / 100), 'Added the percentage to cost.', 'The return is a percentage of capital, not of cost.', true),
        err(variable + fixed + (assets * pct) / 100 / units, 'Worked out the return on fixed assets only.', 'Capital includes stocks and debtors.'),
        err(variable + fixed, 'Left out the return on capital.', 'That price only covers cost.'),
        err(variable + share, 'Left out the fixed cost.', 'The price has to cover all the cost of the division.'),
      ],
    };
  },
  check: (q) => {
    const units = Number((/for ([\d,]+) units/.exec(q.conventions[0] ?? '')?.[1] ?? '').replace(/,/g, ''));
    return val(q, 'Variable cost per unit') + (val(q, 'Fixed cost for the year') + ((val(q, 'Fixed assets') + val(q, 'Stocks and debtors')) * grab(q, /return of (\d+)%/)) / 100) / units;
  },
});

const targetPrice = figureTemplate({
  id: 'C38.price-that-meets-a-profit-target',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const spare = rng.step(1000, 4000, 500);
    const outside = spare * rng.pick([2, 3, 4]);
    const [variable, each, extra] = [rng.int(90, 320), rng.int(25, 70), rng.int(4, 15)];
    const need = rng.int(8, Math.floor(each * 0.8));
    const pct = rng.pick([12, 15]);
    const total = outside * each + spare * need;
    const capital = 100_000 * Math.max(2, Math.round((total * (0.25 + 0.15 * rng.next()) * 100) / pct / 100_000));
    const surplus = 5000 * rng.int(2, 8);
    const fixed = total - (capital * pct) / 100 - surplus;
    const answer = variable + extra + need;
    if (!whole(fixed) || fixed < 0.3 * total) return null;
    const target = (capital * pct) / 100 + surplus;
    return {
      text: `The ${p.maker} of ${f} can make ${count(outside + spare)} ${p.parts} a year and sells ${count(outside)} of them outside at ${rupees(variable + each)}. The ${p.user} now asks for the other ${count(spare)}, with a small change that adds ${rupees(extra)} to the variable cost of each. The ${p.maker} must earn a yearly profit equal to ${pct}% of its capital plus ${rupees(surplus)}. Which transfer price would just meet that target?`,
      tables: [table([p.maker, 'Amount'], [['Variable cost per unit sold outside', rupees(variable)], ['Fixed cost for the year', rupees(fixed)], ['Capital', rupees(capital)]])],
      hints: ['How much contribution does the division need in all?', 'How much of it do the outside sales bring?'],
      working: [
        { title: 'Contribution needed', text: `${rupees(fixed)} + ${pct}% of ${rupees(capital)} + ${rupees(surplus)} = ${rupees(fixed + target)}` },
        { title: 'From outside sales', text: `${count(outside)} × ${rupees(each)} = ${rupees(outside * each)}` },
        { title: 'From each transfer', text: `(${rupees(fixed + target)} − ${rupees(outside * each)}) ÷ ${count(spare)} = ${rupees(need)}` },
        { title: 'Transfer price', text: `${rupees(variable)} + ${rupees(extra)} + ${rupees(need)} = ${rupees(answer)}` },
      ],
      explanation: `Outside sales already bring ${rupees(outside * each)} of the contribution needed. The transfers have to bring only the rest, ${rupees(need)} each.`,
      answer,
      errors: [
        err(variable + extra + total / (outside + spare), 'Spread the contribution needed evenly over all units.', 'The outside price is fixed, so the transfers must make up what outside sales do not bring.', true),
        err(answer - extra, 'Left out the cost of the change.', `Each transferred unit costs ${rupees(extra)} more.`),
        err(variable + extra + each, 'Took the same contribution as on outside sales.', 'That would earn more than the target.'),
        err(answer - surplus / spare, 'Left out the sum asked for above the return on capital.', 'The target has two parts.'),
        err(variable + extra + fixed / (outside + spare), 'Took full cost as the price.', 'That leaves out the profit wanted.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, extra = NaN, surplus = NaN] = amounts(q);
    const outside = grab(q, /sells ([\d,]+) of/);
    const v = val(q, 'Variable cost per unit sold outside');
    const need = val(q, 'Fixed cost for the year') + (val(q, 'Capital') * grab(q, /to (\d+)% of/)) / 100 + surplus - outside * (price - v);
    return v + extra + need / (grab(q, /can make ([\d,]+)/) - outside);
  },
});

const wasteful = figureTemplate({
  id: 'C38.inefficiency-passed-on',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const planned = rng.step(4000, 12_000, 1000);
    const actual = planned * rng.pick([0.75, 0.8, 0.9]);
    const [kg, more] = [rng.int(3, 8), rng.pick([1, 1, 2])];
    const [price, wages] = [rng.int(12, 40), rng.int(30, 90)];
    const fixed = planned * rng.int(20, 60);
    const waste = actual * more * price;
    const idle = fixed - (fixed * actual) / planned;
    const answer = waste + idle;
    if (!whole(actual, idle) || Math.abs(waste - idle) < 0.1 * answer) return null;
    return {
      text: `${setting(f, p)} All the output of the ${p.maker} goes to the ${p.user}. This year the ${p.maker} wasted material and worked below its planned output. Fixed cost was as budgeted. How much less profit does the ${p.user} show if transfers are priced at actual full cost and not at standard full cost?`,
      tables: [table([p.maker, 'Standard', 'Actual'], [
        ['Material per unit', `${kg} kg at ${rupees(price)}`, `${kg + more} kg at ${rupees(price)}`],
        ['Wages per unit', rupees(wages), rupees(wages)],
        ['Fixed cost for the year', rupees(fixed), rupees(fixed)],
        ['Output (units)', count(planned), count(actual)],
      ])],
      conventions: ['Full cost per unit takes the fixed cost of the year over the output of the same column.'],
      hints: ['Two things push actual cost per unit above standard.'],
      working: [
        { title: 'Material wasted', text: `${count(actual)} × ${more} kg × ${rupees(price)} = ${rupees(waste)}` },
        { title: 'Fixed cost', text: `Actual price passes on all ${rupees(fixed)}. Standard price passes on ${rupees(fixed / planned)} × ${count(actual)} = ${rupees(fixed - idle)}. Difference ${rupees(idle)}` },
        { title: 'Extra charge', text: `${rupees(waste)} + ${rupees(idle)} = ${rupees(answer)}` },
      ],
      explanation: `At actual cost the ${p.user} pays for the waste and for the idle capacity of the ${p.maker}. At standard cost both stay with the division that caused them.`,
      answer,
      errors: [
        err(waste, 'Counted the wasted material only.', 'The fixed cost is spread over fewer units, so each unit carries more of it.', true),
        err(idle, 'Counted the fixed cost only.', 'The extra material is part of actual cost too.'),
        err(planned * more * price + idle, 'Used the planned output for the material.', 'Only the units really made were transferred.'),
        err(planned * more * price, 'Took the planned output, and left out the fixed cost.', 'Use the units transferred, and count the fixed cost as well.'),
        err(waste + fixed, 'Added the whole fixed cost.', 'The standard price already passes on a large part of it.'),
      ],
    };
  },
  check: (q) => {
    const nums = (col: number) => [...(q.prompt.tables?.[0]?.rows[0]?.[col] ?? '').matchAll(/\d+/g)].map((m) => Number(m[0]));
    const cost = (c: number) => (nums(c)[0] as number) * (nums(c)[1] as number) + val(q, 'Wages per unit', c) + val(q, 'Fixed cost for the year', c) / val(q, 'Output (units)', c);
    return val(q, 'Output (units)', 2) * (cost(2) - cost(1));
  },
});

// ---------------------------------------------------------------- c3: prices from the market

const adjusted = figureTemplate({
  id: 'C38.adjusted-market-price',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const market = rng.step(300, 900, 5);
    const [commission, packing, inside] = [rng.int(12, 40), rng.int(6, 22), rng.int(3, 9)];
    const carriage = inside + rng.int(6, 24);
    const answer = market - commission - packing - (carriage - inside);
    return {
      text: `${setting(f, p)} Outside, a ${p.part} sells at ${rupees(market)}, and the ${p.maker} pays the costs below on each. On a transfer it pays no commission, uses no packing, and spends only ${rupees(inside)} on carriage. The transfer price is the market price less what the ${p.maker} saves on a transfer. What is it?`,
      tables: [table(['Cost of an outside sale, per unit', 'Amount'], [['Commission', rupees(commission)], ['Packing', rupees(packing)], ['Carriage', rupees(carriage)]])],
      hints: ['Carriage is saved only in part.'],
      working: [
        { title: 'Saved on a transfer', text: `${rupees(commission)} + ${rupees(packing)} + (${rupees(carriage)} − ${rupees(inside)}) = ${rupees(market - answer)}` },
        { title: 'Transfer price', text: `${rupees(market)} − ${rupees(market - answer)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} the ${p.maker} earns as much on a transfer as on an outside sale.`,
      answer,
      errors: [
        err(answer - inside, 'Took the whole outside carriage as saved.', `${rupees(inside)} is still spent on a transfer.`, true),
        err(market - commission - packing, 'Left out the saving in carriage.', 'A transfer costs less to carry than an outside sale.'),
        err(market - commission - (carriage - inside), 'Left out the packing.', 'It is not needed on a transfer.'),
        err(market - commission - packing - carriage - inside, 'Deducted both sums for carriage.', 'Deduct the difference between them.'),
        err(market - packing - (carriage - inside), 'Left out the commission.', 'No agent is paid on a transfer.'),
      ],
    };
  },
  check: (q) => {
    const [market = NaN, inside = NaN] = amounts(q);
    return market + inside - val(q, 'Commission') - val(q, 'Packing') - val(q, 'Carriage');
  },
});

const atMarket = figureTemplate({
  id: 'C38.division-profit-at-market-price',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const units = rng.step(2000, 8000, 1000);
    const pct = rng.pick([20, 25, 30, 40, 60, 70, 75]);
    const inside = (units * pct) / 100;
    const [price, cost] = [rng.step(150, 500, 10), rng.pick([60, 65, 70, 75, 80])];
    const own = (units * price * cost) / 100;
    const added = inside * rng.step(60, 240, 10);
    const sales = inside * price + added + inside * rng.step(30, 120, 10);
    if (!whole(inside, own, added)) return null;
    const maker = rng.bool();
    const [made, used] = [units * price - own, sales - added - inside * price];
    const answer = maker ? made : used;
    return {
      text: `${setting(f, p)} Last year the ${p.maker} made ${count(units)} ${p.parts}. It sent ${pct}% of them to the ${p.user} and sold the rest outside at ${rupees(price)} each. Transfers are recorded at the market price. What profit did the ${maker ? p.maker : p.user} make?`,
      tables: [table(['Year’s figures', 'Amount'], [
        [`Total cost of the ${p.maker}`, rupees(own)],
        [`Own cost of the ${p.user}, without the ${p.parts}`, rupees(added)],
        [`Outside sales of the ${p.user}`, rupees(sales)],
      ])],
      hints: [maker ? 'It earns the same price on every unit, wherever the unit goes.' : 'It pays the market price for what it takes in.'],
      working: [
        { title: 'Units transferred', text: `${pct}% of ${count(units)} = ${count(inside)}, worth ${rupees(inside * price)}` },
        { title: 'Profit', text: maker ? `${count(units)} × ${rupees(price)} − ${rupees(own)} = ${rupees(answer)}` : `${rupees(sales)} − ${rupees(added)} − ${rupees(inside * price)} = ${rupees(answer)}` },
      ],
      explanation: maker ? 'Transfers count as sales at the market price, so all the output brings in the same price.' : 'The market price of the units taken in is a cost of the division that uses them.',
      answer,
      errors: maker
        ? [
            err((units - inside) * price * (1 - cost / 100), 'Counted the profit on outside sales only.', 'The units transferred earn a profit at the same rate.', true),
            // Shown only where the slip leaves a profit: a loss must not be printed as one.
            err((units - inside) * price - own, 'Left out the income from transfers.', 'Transfers are income of the division that makes the goods.'),
            err(used, 'Gave the profit of the other division.', `The question asks for the ${p.maker}.`),
            err(made + used, 'Gave the profit of the company.', 'The question asks for one division.'),
            err(inside * price * (1 - cost / 100), 'Counted the profit on transfers only.', 'The units sold outside earn a profit as well.'),
          ]
        : [
            err(sales - added - (own * pct) / 100, `Charged the units at the cost of the ${p.maker}.`, 'Transfers are recorded at the market price.', true),
            err(made, 'Gave the profit of the other division.', `The question asks for the ${p.user}.`),
            err(made + used, 'Gave the profit of the company.', 'The question asks for one division.'),
            err(sales - added, `Left out the cost of the ${p.parts}.`, 'The units taken in must be paid for in the books.'),
            err(sales - added - units * price, 'Charged all the units made.', `Only ${pct}% of them came to this division.`),
          ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const [own, added, sales] = rows.map((r) => val(q, r[0] as string)) as [number, number, number];
    const [units, price] = [grab(q, /made ([\d,]+) /), amounts(q)[0] ?? NaN];
    const maker = (rows[0]?.[0] ?? '').replace('Total cost of the ', '');
    return q.prompt.text.includes(`What profit did the ${maker} make`) ? units * price - own : sales - added - (units * grab(q, /sent (\d+)%/) * price) / 100;
  },
});

// ---------------------------------------------------------------- c4: a price agreed

const whoGains = figureTemplate({
  id: 'C38.gain-from-an-agreed-price',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const units = rng.step(1000, 6000, 500);
    const variable = rng.int(120, 380);
    const [a, b] = [rng.int(10, 50), rng.int(10, 50)];
    const fixed = rng.int(5, Math.max(6, a + 8));
    if (Math.abs(a - b) < 4 || Math.abs(a - fixed) < 3) return null;
    const asks = rng.pick(['maker', 'user', 'company'] as const);
    const answer = units * (asks === 'maker' ? a : asks === 'user' ? b : a + b);
    const who = asks === 'maker' ? `the ${p.maker}` : asks === 'user' ? `the ${p.user}` : 'the company';
    return {
      text: `The ${p.user} of ${f} buys ${count(units)} ${p.parts} a year outside at ${rupees(variable + a + b)} each. The ${p.maker} of the same company has idle capacity and could make them at a variable cost of ${rupees(variable)}, or ${rupees(variable + fixed)} with a share of its present fixed cost. The two managers agree on a transfer price of ${rupees(variable + a)}. By how much will the yearly profit of ${who} rise?`,
      hints: ['What did a unit cost before, and what does it cost now?'],
      working: [
        { title: 'Gain on a unit', text: asks === 'maker' ? `${rupees(variable + a)} − ${rupees(variable)} = ${rupees(a)}` : asks === 'user' ? `${rupees(variable + a + b)} − ${rupees(variable + a)} = ${rupees(b)}` : `${rupees(variable + a + b)} − ${rupees(variable)} = ${rupees(a + b)}` },
        { title: 'Gain in a year', text: `${count(units)} × ${rupees(answer / units)} = ${rupees(answer)}` },
      ],
      explanation: `The company saves ${rupees(a + b)} on each unit. The agreed price gives ${rupees(a)} of it to the ${p.maker} and ${rupees(b)} to the ${p.user}.`,
      answer,
      errors: [
        asks === 'company' ? err(units * b, `Counted the saving of the ${p.user} only.`, `The ${p.maker} gains as well.`, true) : err(units * (a + b), 'Gave the gain of the whole company.', 'The two divisions share it.', true),
        err(units * (asks === 'maker' ? b : a), asks === 'company' ? `Counted the gain of the ${p.maker} only.` : 'Gave the gain of the other division.', `The question asks for ${who}.`),
        asks === 'user' ? err(units * (a + b - fixed), 'Compared the outside price with full cost.', 'This division pays the transfer price, not the cost.') : err(units * ((asks === 'maker' ? a : a + b) - fixed), 'Charged the units with a share of fixed cost.', 'The fixed cost is there already and does not change.'),
        ...(asks === 'company' ? [] : [err((units * (a + b)) / 2, 'Split the gain equally.', 'The agreed price decides how the gain is shared.')]),
        err(units * (a + b + fixed), 'Added the share of fixed cost to the gain.', 'The fixed cost does not change.'),
      ],
    };
  },
  check: (q) => {
    const [outside = NaN, variable = NaN, , agreed = NaN] = amounts(q);
    const units = grab(q, /buys ([\d,]+) /);
    const user = /^The (.+? Division)/.exec(q.prompt.text)?.[1] ?? '';
    if (q.prompt.text.includes('profit of the company rise')) return units * (outside - variable);
    return units * (q.prompt.text.includes(`profit of the ${user} rise`) ? outside - agreed : agreed - variable);
  },
});

const splitGain = figureTemplate({
  id: 'C38.price-that-shares-the-gain',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const [x, y] = rng.pick([[2, 1], [1, 2], [3, 2], [2, 3], [3, 1], [1, 3]] as const);
    const part = rng.int(8, 26);
    const gap = part * (x + y);
    const variable = rng.int(150, 420);
    const inspect = rng.int(3, 10);
    const outside = variable + gap - inspect;
    const answer = variable + part * x;
    return {
      text: `The ${p.user} of ${f} pays ${rupees(outside)} for each ${p.part} bought outside, and ${rupees(inspect)} more to test it. The ${p.maker} has idle capacity, makes the same ${p.part} at a variable cost of ${rupees(variable)}, and tests it within that cost. The managers agree to share the company’s saving on each unit in the ratio ${x}:${y}, the ${p.maker} first. What transfer price does this give?`,
      hints: ['What does the company save when a unit is made inside?', 'Start from the cost of the division that makes it.'],
      working: [
        { title: 'Saving on a unit', text: `${rupees(outside)} + ${rupees(inspect)} − ${rupees(variable)} = ${rupees(gap)}` },
        { title: `Share of the ${p.maker}`, text: `${rupees(gap)} × ${x}/${x + y} = ${rupees(part * x)}` },
        { title: 'Transfer price', text: `${rupees(variable)} + ${rupees(part * x)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} the ${p.maker} gains ${rupees(part * x)} on a unit and the ${p.user} saves ${rupees(part * y)}.`,
      answer,
      errors: [
        err(variable + part * y, 'Gave the shares to the wrong divisions.', `The first figure of the ratio belongs to the ${p.maker}.`, true),
        err(variable + ((gap - inspect) * x) / (x + y), 'Left out the cost of testing.', 'It is saved when the unit is made inside.'),
        err(variable + gap / 2, 'Split the saving equally.', `The agreed ratio is ${x}:${y}.`),
        err(variable + gap, 'Gave the whole saving to one division.', `At this price the ${p.user} gains nothing.`),
        err(outside - part * x, `Took the share of the ${p.maker} off the outside price.`, 'Its share is added to its own cost.'),
      ],
    };
  },
  check: (q) => {
    const [outside = NaN, test = NaN, variable = NaN] = amounts(q);
    const m = /ratio (\d):(\d)/.exec(q.prompt.text);
    const [x, y] = [Number(m?.[1]), Number(m?.[2])];
    return (variable * y + (outside + test) * x) / (x + y);
  },
});

// ---------------------------------------------------------------- c5: a price and a fee, or two prices

const twoPart = figureTemplate({
  id: 'C38.two-part-charge-for-a-year',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const planned = rng.step(3000, 10_000, 1000);
    const taken = planned * rng.pick([0.7, 0.8, 0.9, 1.1, 1.2]);
    const variable = rng.int(60, 180);
    const share = rng.pick([20, 25, 30, 40]);
    const fixed = 10_000 * rng.int(40, 120);
    const [pct, capital] = [rng.pick([10, 12, 15]), 100_000 * rng.int(4, 15)];
    const [cost, gain] = [(fixed * share) / 100, (capital * pct) / 100];
    const fee = cost + gain;
    const answer = taken * variable + fee;
    if (!whole(taken, cost, gain) || fee > 0.8 * taken * variable || fee < 0.15 * taken * variable) return null;
    return {
      text: `${setting(f, p)} It is charged the variable cost of ${rupees(variable)} for each ${p.part} and a fixed yearly fee. The fee is ${share}% of the fixed cost of the ${p.maker}, for the capacity kept ready, plus ${pct}% on ${rupees(capital)} of capital used for this work. Fixed cost was ${rupees(fixed)}, as planned. The ${p.user} planned to take ${count(planned)} units but took ${count(taken)}. What was its total charge for the year?`,
      hints: ['Which part of the charge moves with the units taken?'],
      working: [
        { title: 'Units', text: `${count(taken)} × ${rupees(variable)} = ${rupees(taken * variable)}` },
        { title: 'Fee', text: `${rupees(cost)} + ${rupees(gain)} = ${rupees(fee)}` },
        { title: 'Total charge', text: `${rupees(taken * variable)} + ${rupees(fee)} = ${rupees(answer)}` },
      ],
      explanation: `The fee is for capacity kept ready, so it is ${rupees(fee)} however many units are taken. Only the first part moves.`,
      answer,
      errors: [
        err(taken * variable + (fee * taken) / planned, 'Changed the fee with the units taken.', 'The fee is fixed for the year.', true),
        err(taken * variable + cost, 'Left out the return on capital.', 'It is part of the fee.'),
        err(planned * variable + fee, 'Charged the units planned.', 'Variable cost is charged on the units taken.'),
        err(taken * variable, 'Left out the fee.', 'A two-part charge has a price for each unit and a fee.'),
        err(taken * variable + fixed + gain, 'Charged the whole fixed cost.', `Only ${share}% of it belongs to the capacity kept for this division.`),
      ],
    };
  },
  check: (q) => {
    const [variable = NaN, capital = NaN, fixed = NaN] = amounts(q);
    return grab(q, /but took ([\d,]+)/) * variable + (fixed * grab(q, /fee is (\d+)%/) + capital * grab(q, /plus (\d+)% on/)) / 100;
  },
});

const dual = figureTemplate({
  id: 'C38.company-profit-under-dual-prices',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const units = rng.step(1000, 5000, 500);
    const [variable, gap] = [rng.int(80, 240), rng.int(30, 90)];
    const twice = units * gap;
    const [made, used] = [1000 * rng.int(120, 480), 1000 * rng.int(120, 480)];
    const answer = made + used - twice;
    if (twice < 0.12 * (made + used) || answer < 0.35 * (made + used)) return null;
    return {
      text: `${setting(f, p)} In the year ${count(units)} were transferred. The ${p.maker} is credited with the market price of ${rupees(variable + gap)} for each, while the ${p.user} is charged the variable cost of ${rupees(variable)}. Nothing else passes between them. What profit did the company make?`,
      tables: [table(['Profit reported', 'Amount'], [[p.maker, rupees(made)], [p.user, rupees(used)]])],
      hints: ['Is the same margin counted in both reports?'],
      working: [
        { title: 'Reported in all', text: `${rupees(made)} + ${rupees(used)} = ${rupees(made + used)}` },
        { title: 'Credited but not charged', text: `${count(units)} × (${rupees(variable + gap)} − ${rupees(variable)}) = ${rupees(twice)}` },
        { title: 'Profit of the company', text: `${rupees(made + used)} − ${rupees(twice)} = ${rupees(answer)}` },
      ],
      explanation: `With two prices, ${rupees(twice)} is credited to one division and charged to nobody. It must be taken out at the head office.`,
      answer,
      errors: [
        err(made + used, 'Added the two reports.', 'The margin on transfers is in both of them.', true),
        err(made + used + twice, 'Added the gap between the two prices.', 'It is counted once too often, so take it out.'),
        err(made + used - units * (variable + gap), 'Took out the whole market value of the transfers.', 'Part of it was charged to the other division, and that part cancels.'),
        err(made + used - units * variable, 'Took out the variable cost of the transfers.', 'That sum is charged and credited, so it cancels already.'),
        err(made, `Gave the profit reported by the ${p.maker}.`, 'The question asks for the whole company.'),
        err(used, `Gave the profit reported by the ${p.user}.`, 'The question asks for the whole company.'),
      ],
    };
  },
  check: (q) => {
    const [market = NaN, variable = NaN] = amounts(q);
    return (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + val(q, r[0] as string), 0) - grab(q, /year ([\d,]+) were/) * (market - variable);
  },
});

// ---------------------------------------------------------------- c6: does the price lead to the right choice?

const COMPANY = either('The company’s profit rises', 'The company’s profit falls');
const goesOutside = computedTextTemplate({
  id: 'C38.when-the-buyer-goes-outside',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const units = rng.step(1000, 6000, 500);
    const [variable, fixed, margin] = [rng.int(120, 380), rng.int(15, 60), rng.int(10, 40)];
    const price = variable + fixed + margin;
    const outside = price - rng.int(5, fixed + margin - 6);
    const lost = units * (outside - variable);
    const rent = 1000 * Math.round((lost * (0.2 + 1.7 * rng.next())) / 1000);
    const net = rent - lost;
    if (Math.abs(net) < 4000 || rent < 3000) return null;
    const options = signedErrors(rng, net, [
      err(units * (price - outside), `Took the saving of the ${p.user} as the gain of the company.`, 'The transfer price is paid inside the company. What leaves the company is the outside price.', true),
      err(-lost, 'Left out the rent of the free space.', 'It is earned only if the units are bought outside.'),
      err(rent - units * (outside - variable - fixed), 'Took the fixed cost of the units as saved.', 'The fixed cost goes on when the units are bought outside.'),
      err(rent - units * (price - variable), `Took the contribution lost by the ${p.maker} as the loss of the company.`, `The ${p.user} saves a part of it.`),
    ], COMPANY, { mistake: 'Worked out the difference but turned its direction round.', why: 'Set the outside price against the variable cost saved and the rent earned.' });
    if (options === null) return null;
    return {
      text: `${setting(f, p)} It needs ${count(units)} a year. The transfer price is ${rupees(price)}, made up of variable cost ${rupees(variable)}, fixed cost ${rupees(fixed)} and profit ${rupees(margin)}. An outside maker now asks only ${rupees(outside)}, and the manager of the ${p.user} decides to buy there. The space this frees in the ${p.maker} can be let for ${rupees(rent)} a year. Its fixed cost would go on. What is the effect on the company for a year?`,
      hints: ['Forget the transfer price. What does the company pay out, and what does it save or earn?'],
      working: [
        { title: 'Extra cost of buying', text: `${count(units)} × (${rupees(outside)} − ${rupees(variable)}) = ${rupees(lost)}` },
        { title: 'Rent earned', text: rupees(rent) },
        { title: 'Change', text: `${rupees(Math.max(rent, lost))} − ${rupees(Math.min(rent, lost))} = ${rupees(Math.abs(net))}, a ${net > 0 ? 'gain' : 'loss'}` },
      ],
      explanation: `${COMPANY(net)}. ${net > 0 ? 'Here the manager’s choice suits the company too, because the space earns more than buying adds to cost.' : 'The manager’s own profit improves, but the company pays more than it saves. The transfer price has led to a poor choice.'}`,
      correct: COMPANY(net),
      errors: options,
    };
  },
  check: (q) => {
    const [, variable = NaN, , , outside = NaN, rent = NaN] = amounts(q);
    return COMPANY(rent + grab(q, /needs ([\d,]+) a year/) * (variable - outside));
  },
});

type Take = 'accepts' | 'refuses';
type Effect = 'better' | 'worse';
const verdict = (take: Take, effect: Effect, n: number) => `The manager ${take} the order, and the company is ${effect} off by ${rupees(n)} a unit`;
const orderChoice = computedTextTemplate({
  id: 'C38.order-judged-at-the-transfer-price',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const [variable, own, gap] = [rng.int(120, 380), rng.int(60, 220), rng.int(40, 110)];
    const price = variable + gap;
    const branch = rng.pick(['spare', 'full', 'spare-low'] as const);
    const offer = own + (branch === 'spare-low' ? price + rng.int(8, 60) : variable + rng.int(6, gap - 6));
    const [mine, wide] = [Math.abs(offer - own - price), offer - own - variable];
    if (Math.abs(mine - wide) < 5) return null;
    const refuses = offer < own + price;
    const correct = refuses ? (branch === 'full' ? verdict('refuses', 'better', mine) : verdict('refuses', 'worse', wide)) : verdict('accepts', 'better', wide);
    const right = 'Judge the order twice: at the transfer price for the manager, and at what the company really gives up for the company.';
    const errors = refuses
      ? branch === 'full'
        ? [
            err(verdict('refuses', 'worse', wide), 'Left out the outside sales that the order would push out.', `The ${p.maker} is working at full capacity, so each unit it transfers is one unit less sold outside.`, true),
            err(verdict('accepts', 'better', wide), 'Took variable cost as the cost of the part.', right),
            err(verdict('accepts', 'worse', mine), 'Expected the manager to take an order that loses money for the division.', right),
          ]
        : [
            err(verdict('refuses', 'better', mine), 'Judged the company by the figures of the division.', `The ${p.maker} has idle capacity, so the company gives up only the variable cost of the part.`, true),
            err(verdict('accepts', 'better', wide), 'Took the manager to decide by the company’s figures.', `At the transfer price the order loses ${rupees(mine)} a unit for the division.`),
            err(verdict('accepts', 'worse', mine), 'Expected the manager to take an order that loses money for the division.', right),
          ]
      : [
          err(verdict('accepts', 'better', mine), 'Gave the gain of the division as that of the company.', `The ${p.maker} gains as well, since it has idle capacity.`, true),
          err(verdict('refuses', 'worse', wide), 'Took the order as a loss to the division.', `Even at the transfer price it leaves the division ${rupees(mine)} a unit.`),
          err(verdict('refuses', 'worse', mine), 'Took the order as a loss to the division, and measured the company by the division.', right),
        ];
    return {
      text: `${setting(f, p)} The transfer price of ${rupees(price)} is also the price at which ${p.parts} sell outside. The variable cost of a ${p.part} is ${rupees(variable)}. The ${p.user} adds variable cost of ${rupees(own)}. A customer offers ${rupees(offer)} for each ${p.product} of a special order. ${branch === 'full' ? `The ${p.maker} can sell all it makes.` : `The ${p.maker} has idle capacity that outside buyers do not need.`} The manager of the ${p.user} looks only at the profit of that division. What happens?`,
      conventions: ['The effect on the company compares the manager’s choice with the opposite one. Fixed cost does not change.'],
      hints: ['What does the order leave after the transfer price?', 'What does the company really give up to supply the part?'],
      working: [
        { title: 'For the manager', text: `${rupees(offer)} − ${rupees(own)} − ${rupees(price)}: ${refuses ? 'a loss' : 'a gain'} of ${rupees(mine)} a unit` },
        branch === 'full'
          ? { title: 'For the company', text: `Each transferred part gives up an outside sale at ${rupees(price)}, so the order would lose ${rupees(mine)} a unit` }
          : { title: 'For the company', text: `${rupees(offer)} − ${rupees(own)} − ${rupees(variable)} = ${rupees(wide)} a unit to be gained from the order` },
      ],
      explanation: refuses ? (branch === 'full' ? 'With no idle capacity, the market price is the true cost of the part to the company. The manager’s refusal is right for both.' : 'With idle capacity, the market price overstates what the part costs the company. A price near variable cost would have led to the right choice.') : 'The order pays even at the transfer price, so the choice is right for the division and for the company.',
      correct,
      errors,
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, own = NaN, offer = NaN] = amounts(q);
    const cost = q.prompt.text.includes('can sell all it makes') ? price : variable;
    const accepts = offer - own - price > 0;
    const change = (accepts ? 1 : -1) * (offer - own - cost);
    return verdict(accepts ? 'accepts' : 'refuses', change > 0 ? 'better' : 'worse', Math.abs(change));
  },
});

interface Levels { prices: number[]; units: number[]; own: number; variable: number; charge: number; mine: number[]; wide: number[] }
function drawLevels(rng: Parameters<typeof pickFirm>[0], n: number): Levels | null {
  const variable = rng.step(80, 240, 10);
  const own = rng.step(40, 160, 10);
  const charge = variable + rng.step(60, 200, 10);
  const drop = rng.pick([20, 30, 40, 50]);
  const [first, more] = [rng.step(500, 1500, 100), rng.step(200, 600, 100)];
  const top = own + charge + drop * rng.int(2, 6) + 10 * rng.int(0, 3);
  const prices = Array.from({ length: n }, (_, i) => top - i * drop);
  const units = prices.map((_, i) => first + i * more);
  const at = (c: number) => prices.map((p, i) => (p - own - c) * (units[i] as number));
  const [mine, wide] = [at(charge), at(variable)];
  if (new Set(mine).size < n || new Set(wide).size < n || best(mine) >= best(wide)) return null;
  return { prices, units, own, variable, charge, mine, wide };
}
const levelTable = (l: Levels) => table(['Selling price', 'Units a year'], l.prices.map((p, i) => [rupees(p), count(l.units[i] as number)]));
const readLevels = (q: Parameters<typeof amounts>[0]) => {
  const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map((c) => Number(c.replace(/[₹,\s]/g, ''))) as [number, number]);
  const [charge = NaN, variable = NaN, own = NaN] = amounts(q);
  const at = (c: number) => rows.map(([p, u]) => p * u - (own + c) * u);
  return { rows, mine: at(charge), wide: at(variable) };
};
const levelText = (f: string, p: ReturnType<typeof pickPair>, l: Levels) =>
  `${setting(f, p)} There is no outside market for the ${p.part}. The transfer price is ${rupees(l.charge)}, though the variable cost of a ${p.part} is only ${rupees(l.variable)}. The ${p.user} adds variable cost of ${rupees(l.own)}. Its sales depend on the price it sets, as shown.`;
const LEVEL_NOTE = 'Fixed cost is the same at every level, and both divisions can make all the units shown.';

const priceChosen = computedTextTemplate({
  id: 'C38.price-the-buying-manager-sets',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const [f, p, l] = [pickFirm(rng), pickPair(rng), drawLevels(rng, 4)];
    if (l === null) return null;
    const [right, wide] = [best(l.mine), best(l.wide)];
    const sales = best(l.prices.map((x, i) => x * (l.units[i] as number)));
    return {
      text: `${levelText(f, p, l)} Which selling price will its manager set to earn the most for the division?`,
      tables: [levelTable(l)],
      conventions: [LEVEL_NOTE],
      hints: ['To this manager the part costs the transfer price.'],
      working: [
        { title: 'Contribution per unit', text: `Selling price − ${rupees(l.own)} − ${rupees(l.charge)}` },
        { title: 'Contribution of the division', text: l.prices.map((x, i) => `${rupees(x)}: ${(l.mine[i] as number) < 0 ? 'a loss' : rupees(l.mine[i] as number)}`).join('; ') },
      ],
      explanation: `At ${rupees(l.prices[right] as number)} the division earns the most. The company as a whole would earn the most at ${rupees(l.prices[wide] as number)}, where the part counts at its variable cost.`,
      correct: rupees(l.prices[right] as number),
      errors: l.prices.flatMap((x, i) => {
        if (i === right) return [];
        if (i === wide) return [err(rupees(x), 'Took the price that is best for the company.', 'The manager pays the transfer price for each part, not its variable cost.', true)];
        if (i === sales) return [err(rupees(x), 'Took the price with the highest sales value.', 'Sales value takes no account of cost.')];
        return [err(rupees(x), 'Did not compare the total contribution at each price.', `Here the division would earn ${(l.mine[i] as number) < 0 ? 'nothing towards fixed cost' : `only ${rupees(l.mine[i] as number)}`}.`)];
      }),
    };
  },
  check: (q) => {
    const { rows, mine } = readLevels(q);
    return rupees(rows[best(mine)]?.[0] ?? NaN);
  },
});

const lostToCompany = figureTemplate({
  id: 'C38.profit-lost-through-the-price',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p, l] = [pickFirm(rng), pickPair(rng), drawLevels(rng, 5)];
    if (l === null) return null;
    const [a, b] = [best(l.mine), best(l.wide)];
    const at = (xs: readonly number[], i: number) => xs[i] as number;
    const answer = at(l.wide, b) - at(l.wide, a);
    const last = l.prices.length - 1;
    const most = best(l.prices.map((x, i) => x * at(l.units, i)));
    return {
      text: `${levelText(f, p, l)} Its manager sets the price that earns the most for the division. How much more would the company earn in a year if the best price for the company were set?`,
      tables: [levelTable(l)],
      conventions: [LEVEL_NOTE],
      hints: ['First find the price the manager will set.', 'Then work out the contribution of the company at every price.'],
      working: [
        { title: 'The manager’s choice', text: `At a cost of ${rupees(l.own + l.charge)} a unit the division earns the most at ${rupees(at(l.prices, a))}: ${rupees(at(l.mine, a))}` },
        { title: 'Company at that price', text: `(${rupees(at(l.prices, a))} − ${rupees(l.own + l.variable)}) × ${count(at(l.units, a))} = ${rupees(at(l.wide, a))}` },
        { title: 'Best for the company', text: `(${rupees(at(l.prices, b))} − ${rupees(l.own + l.variable)}) × ${count(at(l.units, b))} = ${rupees(at(l.wide, b))}` },
        { title: 'Difference', text: `${rupees(at(l.wide, b))} − ${rupees(at(l.wide, a))} = ${rupees(answer)}` },
      ],
      explanation: `The transfer price makes the part look dearer than it is, so the manager sells too few. The company loses ${rupees(answer)} a year.`,
      answer,
      errors: [
        err((l.charge - l.variable) * (at(l.units, b) - at(l.units, a)), `Took the gain of the ${p.maker} as the gain of the company.`, `The ${p.user} would earn less at that price, so set this against it.`, true),
        err(at(l.mine, a) - at(l.mine, b), `Gave what the ${p.user} would lose.`, 'That is the side of one division only.'),
        err(at(l.wide, b) - at(l.mine, a), 'Compared the company at one price with the division at the other.', 'Take the company at both prices.'),
        err(at(l.wide, last) - at(l.wide, a), 'Took the price at which most units are sold.', 'More units do not always mean more contribution.'),
        err(at(l.wide, most) - at(l.wide, a), 'Took the price with the highest sales value.', 'Compare contribution, not sales.'),
        err(at(l.prices, b) * at(l.units, b) - at(l.prices, a) * at(l.units, a), 'Compared sales value.', 'The extra units cost money to make.'),
      ],
    };
  },
  check: (q) => {
    const { mine, wide } = readLevels(q);
    return Math.max(...wide) - (wide[best(mine)] ?? NaN);
  },
});

export const figureTemplates: Template[] = [
  ...[priceChange, costPlus, returnOnCapital, targetPrice, wasteful, adjusted, atMarket, whoGains, splitGain, twoPart, dual, goesOutside, orderChoice, priceChosen, lostToCompany].map((t) => twoMarks(t)),
];
