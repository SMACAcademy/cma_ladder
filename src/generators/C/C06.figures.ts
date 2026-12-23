/**
 * C06 figure templates, part 1: costs for decisions (c3), behaviour (c5) and the full cost sheet (c6).
 * The options are the exact results of named slips, and each `check` works the figure again from the
 * printed question by another route.
 */
import { materialConsumed } from '@/engine/costing/costSheet';
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { ADMIN, PERCENT, RUPEES, WIP, amounts, count, err, figureTemplate, money, of, percents, pickFirm, pickMonth, pickProduct, rupees, table, up, v } from './C06.shared';

// ---------------------------------------------------------------- c3: costs for decisions

const replace = figureTemplate({
  id: 'C06.replace-or-keep',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const years = rng.int(3, 5);
    const sale = rng.step(20_000, 60_000, 5000);
    const book = sale + rng.step(20_000, 70_000, 5000);
    const price = rng.step(1_80_000, 3_60_000, 10_000);
    const saving = rng.step(80_000, 1_60_000, 5000);
    const gain = saving * years - price + sale;
    if (gain - (book - sale) < 15_000) return null;
    return {
      text: `${pickFirm(rng)} may replace a machine that still works. The table gives the figures. Over the next ${years} years, by how much would the firm be better off if it replaced the machine?`,
      tables: [
        money([
          ['Book value of the old machine', book],
          ['Sale value of the old machine today', sale],
          ['Price of the new machine', price],
          ['Saving in running costs each year', saving],
        ]),
      ],
      conventions: [`Neither machine will be worth anything after ${years} years.`, 'Ignore interest and tax.'],
      hints: ['Which figure is the same whether the machine is replaced or kept?'],
      working: [
        { title: 'Savings', text: `${rupees(saving)} × ${years} = ${rupees(saving * years)}` },
        { title: 'Extra money needed', text: `${rupees(price)} - ${rupees(sale)} = ${rupees(price - sale)}` },
        { title: 'Gain', text: `${rupees(saving * years)} - ${rupees(price - sale)} = ${rupees(gain)}` },
      ],
      explanation: `The firm would be ${rupees(gain)} better off. The book value of ${rupees(book)} is a sunk cost: it is written off in both cases, now or later.`,
      answer: gain,
      errors: [
        err(gain - (book - sale), 'Charged the loss on the sale of the old machine.', 'The book value is a sunk cost. It is written off whether the machine is sold now or kept.', true),
        err(gain - sale, 'Left out the sale value of the old machine.', 'That money comes in only if the machine is replaced.'),
        err(gain - 2 * sale, 'Deducted the sale value.', 'It is money received, so it lowers the cost of replacing.'),
        err(gain - saving, 'Counted the saving for one year too few.', `The saving comes in each of the ${years} years.`),
        err(gain + book - sale, 'Took the book value as the money the old machine brings in.', 'The buyer pays the sale value of today.'),
      ],
    };
  },
  check: (q) => {
    const years = Number(/next (\d) years/.exec(q.prompt.text)?.[1]);
    return v(q, 'Sale value of the old machine today') + years * v(q, 'Saving in running costs each year') - v(q, 'Price of the new machine');
  },
});

const relevant = figureTemplate({
  id: 'C06.relevant-cost-of-an-order',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const kg = rng.step(100, 400, 20);
    const old = rng.step(40, 120, 5);
    const now = old + rng.pick([10, 15, 20, 25]);
    const paidQ = rng.step(12_000, 30_000, 1000);
    const saleQ = rng.step(3000, 9000, 500);
    const staff = rng.step(8000, 20_000, 500);
    const casual = rng.step(5000, 15_000, 500);
    const rent = rng.step(3000, 9000, 500);
    const right = kg * now + saleQ + casual;
    return {
      text: `${pickFirm(rng)} is asked for a price for a one-time order. It needs ${count(kg)} kg of material P, one lot of material Q, and the work shown below. What is the relevant cost of the order?`,
      tables: [
        table(
          ['Particulars', 'Amount'],
          [
            ['Material P: price paid for the stock held', `${rupees(old)} a kg`],
            ['Material P: price of buying today', `${rupees(now)} a kg`],
            ['Material Q: amount paid last year', rupees(paidQ)],
            ['Material Q: value if sold today', rupees(saleQ)],
            ['Wages of permanent staff for the hours needed', rupees(staff)],
            ['Wages of casual workers to be engaged', rupees(casual)],
            ['Share of factory rent', rupees(rent)],
          ],
        ),
      ],
      conventions: ['Material P is used in regular production all the time. Material Q has no other use.', 'The permanent staff have idle time and are paid in any case.'],
      hints: ['For each line ask: what will the firm pay, or lose, only because of this order?'],
      working: [
        { title: 'Material P', text: `Stock used has to be bought again: ${count(kg)} × ${rupees(now)} = ${rupees(kg * now)}` },
        { title: 'Material Q', text: `The sale given up: ${rupees(saleQ)}` },
        { title: 'Relevant cost', text: `${rupees(kg * now)} + ${rupees(saleQ)} + ${rupees(casual)} = ${rupees(right)}` },
      ],
      explanation: `The relevant cost is ${rupees(right)}. Past prices, the wages of permanent staff and the rent do not change because of the order.`,
      answer: right,
      errors: [
        err(right - kg * (now - old), 'Priced material P at what was paid for it.', 'What is used must be bought again at the price of today.', true),
        err(right - saleQ + paidQ, 'Took the amount paid for material Q.', 'That is a sunk cost. The order costs the firm only the sale it gives up.'),
        err(right + staff, 'Included the wages of the permanent staff.', 'They are paid whether or not the order is taken.'),
        err(right + rent, 'Included a share of the rent.', 'The rent does not change because of the order.'),
        err(right - saleQ, 'Took material Q as free.', 'Using it means giving up its sale value.'),
      ],
    };
  },
  check: (q) => Number(/needs ([\d,]+) kg/.exec(q.prompt.text)?.[1]?.replace(/,/g, '')) * v(q, 'Material P: price of buying today') + v(q, 'Material Q: value if sold today') + v(q, 'Wages of casual workers to be engaged'),
});

// ---------------------------------------------------------------- c5: behaviour

const stepCost = figureTemplate({
  id: 'C06.cost-with-steps-at-a-capacity',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickProduct(rng);
    const full = rng.step(4000, 10_000, 1000);
    const per = rng.step(20, 60, 5);
    const fixed = rng.step(40_000, 1_20_000, 5000);
    const base = rng.step(20_000, 40_000, 1000);
    const more = rng.step(3000, 8000, 500);
    const every = rng.pick([10, 20]);
    const at = every === 10 ? rng.pick([65, 75, 85, 95]) : rng.pick([60, 75, 80, 85]);
    const steps = Math.ceil((at - 50) / every);
    const units = of(at, full);
    const right = units * per + fixed + base + steps * more;
    return {
      text: `A factory of ${pickFirm(rng)} can make ${count(full)} ${p.many} a month. Semi-variable overheads are ${rupees(base)} a month up to 50% of capacity. They rise by ${rupees(more)} for every further ${every}% of capacity or part of it. What is the total cost of a month at ${at}% of capacity?`,
      tables: [table(['Particulars', 'Amount'], [['Variable cost', `${rupees(per)} a ${p.one}`], ['Fixed cost', `${rupees(fixed)} a month`]])],
      hints: [`How many steps of ${every}% start between 50% and ${at}%? A part of a step counts as a whole one.`],
      working: [
        { title: 'Variable cost', text: `${count(units)} × ${rupees(per)} = ${rupees(units * per)}` },
        { title: 'Semi-variable cost', text: `${at}% - 50% = ${at - 50}%, which is ${steps} step${steps === 1 ? '' : 's'}: ${rupees(base)} + ${steps} × ${rupees(more)} = ${rupees(base + steps * more)}` },
        { title: 'Total', text: `${rupees(units * per)} + ${rupees(fixed)} + ${rupees(base + steps * more)} = ${rupees(right)}` },
      ],
      explanation: `The month costs ${rupees(right)}. The overheads move in steps, so a part of a step costs as much as a full one.`,
      answer: right,
      errors: [
        err(right - steps * more, 'Left the semi-variable overheads at their level for 50% of capacity.', 'Above 50% the steps have to be added.', true),
        err(right - steps * more + Math.ceil(at / every) * more, 'Counted the steps from nil capacity.', 'The first 50% is covered by the basic amount.'),
        err(right - units * per + full * per, 'Took the variable cost at full capacity.', `Only ${count(units)} ${p.many} are made.`),
        err(right - fixed + of(at, fixed), 'Reduced the fixed cost to the capacity used.', 'Fixed cost is the same at any output in this range.'),
        err(right - base, 'Added the steps but left out the basic amount.', 'The basic amount is paid at any output.'),
      ],
    };
  },
  check: (q) => {
    const [base = NaN, more = NaN] = amounts(q);
    const [, every = NaN, at = NaN] = percents(q);
    let semi = base;
    for (let level = 50; level < at; level += every) semi += more;
    const full = Number(/can make ([\d,]+)/.exec(q.prompt.text)?.[1]?.replace(/,/g, ''));
    return ((full * at) / 100) * v(q, 'Variable cost') + v(q, 'Fixed cost') + semi;
  },
});

const highLow = figureTemplate({
  id: 'C06.high-low-after-a-price-rise',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rise = rng.pick([5, 10, 20, 25]);
    const x1 = rng.step(4000, 8000, 500);
    const x2 = x1 + rng.step(1000, 4000, 500);
    const rate = rng.int(24, 60);
    const fixed = rng.step(60_000, 2_00_000, 5000);
    const c1 = fixed + rate * x1;
    const c2 = up(fixed + rate * x2, rise);
    if (!Number.isInteger(c2)) return null;
    const plain = (c2 - c1) / (x2 - x1);
    return {
      text: `The overheads of ${pickFirm(rng)} are semi-variable. In 2025-26 all prices were ${rise}% higher than in 2024-25. What was the variable overhead for each unit at the prices of 2024-25?`,
      tables: [table(['Year', 'Output (units)', 'Overheads'], [['2024-25', count(x1), rupees(c1)], ['2025-26', count(x2), rupees(c2)]])],
      conventions: ['Apart from prices, nothing in the pattern of cost changed.'],
      hints: ['Bring both years to the same prices before you compare them.'],
      working: [
        { title: 'Second year at old prices', text: `${rupees(c2)} × 100 ÷ ${100 + rise} = ${rupees(fixed + rate * x2)}` },
        { title: 'Variable part', text: `(${rupees(fixed + rate * x2)} - ${rupees(c1)}) ÷ (${count(x2)} - ${count(x1)}) = ${rupees(rate)}` },
      ],
      explanation: `At the old prices the variable overhead is ${rupees(rate)} a unit. The rest of the increase comes from prices, not from output.`,
      answer: rate,
      errors: [
        err(plain, 'Compared the two years without taking out the price rise.', 'A part of the increase in cost is due to prices and not to output.', true),
        err(up(rate, rise), 'Gave the rate at the new prices.', 'The question asks for the prices of 2024-25.'),
        err((of(100 - rise, c2) - c1) / (x2 - x1), `Deducted ${rise}% from the second year’s cost.`, `The cost was raised by ${rise}% of the old cost, so divide by ${(100 + rise) / 100}.`),
        err((fixed + rate * x2) / x2, 'Divided the whole cost by the output.', 'That is the cost per unit with the fixed part included.'),
        err(c1 / x1, 'Divided the cost of the first year by its output.', 'That is the cost per unit with the fixed part included.'),
      ],
    };
  },
  check: (q) => {
    const [rise = NaN] = percents(q);
    const [x1, x2] = [v(q, '2024-25'), v(q, '2025-26')];
    return ((v(q, '2025-26', 2) / (100 + rise)) * 100 - v(q, '2024-25', 2)) / (x2 - x1);
  },
});

const leastSquares = figureTemplate({
  id: 'C06.fixed-cost-by-least-squares',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const gap = rng.pick([100, 200]);
    const mid = rng.step(1000, 2400, 200);
    const rate = rng.int(8, 24);
    const fixed = rng.step(8000, 24_000, 500);
    const bend = rng.pick([-1, 1]) * rng.step(200, 600, 100);
    const months = ['April', 'May', 'June', 'July', 'August'];
    const rows = rng.shuffle([-2, -1, 0, 1, 2]).map((d, i) => {
      const x = mid + d * gap;
      return { month: months[i] as string, x, y: fixed + rate * x + bend * (d * d - 2) };
    });
    const mean = fixed + rate * mid;
    const list = rows.map((r) => r.y);
    return {
      text: `The repair cost of a factory for five months is shown below. By the method of least squares, how much of the cost is fixed each month?`,
      tables: [table(['Month', 'Machine hours', 'Repair cost'], rows.map((r) => [r.month, count(r.x), rupees(r.y)]))],
      hints: [`Average the hours and the cost first. Then work with the differences from the averages, in hundreds of hours.`, 'Variable rate = sum of the products of the differences ÷ sum of the squares of the differences in hours.'],
      working: [
        { title: 'Averages', text: `Hours: ${count(mid)}. Cost: (${list.map((y) => count(y)).join(' + ')}) ÷ 5 = ${rupees(mean)}` },
        { title: 'Variable rate', text: `Products of the differences ${count(rate * 10 * gap * gap)} ÷ squares of the differences in hours ${count(10 * gap * gap)} = ${rupees(rate)} an hour` },
        { title: 'Fixed part', text: `${rupees(mean)} - ${count(mid)} × ${rupees(rate)} = ${rupees(fixed)}` },
      ],
      explanation: `The line of best fit passes through the averages. At ${rupees(rate)} an hour, ${rupees(fixed)} of the cost is fixed.`,
      answer: fixed,
      errors: [
        err(fixed + 2 * bend, 'Used only the months with the highest and the lowest hours.', 'That is the high-low method. Least squares uses every month.', true),
        err(fixed - 2 * bend, 'Drew the line through the middle month alone.', 'The line passes through the averages, not through the cost of one month.'),
        err(mean, 'Gave the average cost of a month.', 'It still includes the variable part.'),
        err(rate * mid, 'Gave the variable part of an average month.', 'Deduct it from the average cost to find the fixed part.'),
      ],
    };
  },
  check: (q) => {
    const pts = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [Number(r[1]?.replace(/,/g, '')), Number(r[2]?.replace(/[₹ ,]/g, ''))] as const);
    const s = (f: (p: readonly [number, number]) => number) => pts.reduce((a, p) => a + f(p), 0);
    const [n, sx, sy, sxy, sxx] = [pts.length, s((p) => p[0]), s((p) => p[1]), s((p) => p[0] * p[1]), s((p) => p[0] ** 2)];
    return (sy * sxx - sx * sxy) / (n * sxx - sx * sx);
  },
});

// ---------------------------------------------------------------- c6: the full cost sheet

const S = { prime: 'Prime cost', fo: 'Factory overheads', o: 'Opening work in progress', c: 'Closing work in progress', scrap: 'Sale of factory scrap', office: 'Administration overheads' } as const;

const scrapSold = figureTemplate({
  id: 'C06.works-cost-after-scrap',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [prime, fo] = [rng.step(2_00_000, 5_00_000, 5000), rng.step(60_000, 1_40_000, 2000)];
    const [o, c, scrap] = [rng.step(12_000, 40_000, 1000), rng.step(12_000, 40_000, 1000), rng.step(3000, 11_000, 500)];
    if (Math.abs(o - c) < 3000) return null;
    const right = prime + fo + o - c - scrap;
    return {
      text: `From these figures of ${pickFirm(rng)} for ${pickMonth(rng)}, what is the works cost?`,
      tables: [money([[S.prime, prime], [S.fo, fo], [S.o, o], [S.c, c], [S.scrap, scrap]])],
      conventions: ['The scrap arises in normal working. Its sale value has not been deducted anywhere.', 'Work in progress is valued at works cost.'],
      hints: ['The money from scrap reduces the cost of the work that produced it.'],
      working: [
        { title: 'Factory costs of the month', text: `${rupees(prime)} + ${rupees(fo)} - ${rupees(scrap)} = ${rupees(prime + fo - scrap)}` },
        { title: 'Works cost', text: `${rupees(prime + fo - scrap)} + ${rupees(o)} - ${rupees(c)} = ${rupees(right)}` },
      ],
      explanation: `The works cost is ${rupees(right)}. The sale value of normal scrap is deducted from the factory’s costs; it is not an income of its own.`,
      answer: right,
      errors: [
        err(right + scrap, 'Left out the sale of scrap.', 'It is a recovery of factory cost, so it is deducted.', true),
        err(right + 2 * scrap, 'Added the sale of scrap.', 'It brings money in, so it lowers the cost.'),
        err(right - 2 * (o - c), 'Exchanged the opening and the closing work in progress.', 'Opening work is added and closing work deducted.'),
        err(right - o + c, 'Left out the work in progress.', 'The works cost is that of the work completed in the month.'),
      ],
    };
  },
  check: (q) => v(q, S.prime) + v(q, S.fo) - v(q, S.scrap) - (v(q, S.c) - v(q, S.o)),
});

const G = {
  mo: 'Opening stock of raw material',
  buy: 'Purchases of raw material',
  freight: 'Freight inward',
  mc: 'Closing stock of raw material',
  w: 'Direct wages',
  wo: 'Opening work in progress',
  wc: 'Closing work in progress',
  a: 'Administration overheads',
  fo: 'Opening finished goods',
  fc: 'Closing finished goods',
} as const;

const goodsSold = figureTemplate({
  id: 'C06.goods-sold-with-three-stocks',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const s = (a: number, b: number) => rng.step(a, b, 1000);
    const x = { mo: s(15_000, 50_000), buy: s(1_80_000, 3_60_000), freight: s(4000, 12_000), mc: s(15_000, 50_000), w: s(80_000, 1_60_000), wo: s(10_000, 40_000), wc: s(10_000, 40_000), a: s(20_000, 50_000), fo: s(20_000, 70_000), fc: s(20_000, 70_000) };
    const pct = rng.pick([40, 50, 60, 75, 80]);
    const oh = of(pct, x.w);
    if ([x.mo - x.mc, x.wo - x.wc, x.fo - x.fc].some((d) => Math.abs(d) < 4000)) return null;
    const used = materialConsumed({ purchases: x.buy, opening: x.mo, closing: x.mc, carriageInward: x.freight });
    const works = used + x.w + oh + x.wo - x.wc;
    const right = works + x.a + x.fo - x.fc;
    return {
      text: `Factory overheads of ${pickFirm(rng)} are ${pct}% of direct wages. From the figures of the year, what is the cost of goods sold?`,
      tables: [money(Object.entries(G).map(([k, l]) => [l, x[k as keyof typeof x]]))],
      conventions: [ADMIN, WIP],
      hints: ['Three stocks, three places: material consumed, works cost, cost of goods sold.'],
      working: [
        { title: 'Material consumed', text: `${rupees(x.mo)} + ${rupees(x.buy)} + ${rupees(x.freight)} - ${rupees(x.mc)} = ${rupees(used)}` },
        { title: 'Works cost', text: `${rupees(used)} + ${rupees(x.w)} + ${rupees(oh)} + ${rupees(x.wo)} - ${rupees(x.wc)} = ${rupees(works)}` },
        { title: 'Cost of goods sold', text: `${rupees(works)} + ${rupees(x.a)} + ${rupees(x.fo)} - ${rupees(x.fc)} = ${rupees(right)}` },
      ],
      explanation: `The cost of goods sold is ${rupees(right)}.`,
      answer: right,
      errors: [
        err(right - 2 * (x.fo - x.fc), 'Exchanged the opening and the closing finished goods.', 'Opening stock is added and closing stock deducted.', true),
        err(right - x.fo + x.fc, 'Stopped at the cost of production.', 'Finished goods must be adjusted to reach the goods sold.'),
        err(right - x.wo + x.wc, 'Left out the work in progress.', 'It is adjusted in finding the works cost.'),
        err(right - x.freight, 'Left out the freight inward.', 'It is a cost of bringing the material in.'),
        err(right - 2 * (x.mo - x.mc), 'Exchanged the two stocks of raw material.', 'Opening stock is added and closing stock deducted.'),
        err(right - x.a, 'Left out the administration overheads.', 'They relate to production, so they belong to the cost of the goods.'),
      ],
    };
  },
  check: (q) => {
    const all = (Object.keys(G) as (keyof typeof G)[]).reduce((sum, k) => sum + (['mc', 'wc', 'fc'].includes(k) ? -1 : 1) * v(q, G[k]), 0);
    return all + ((percents(q)[0] ?? NaN) / 100) * v(q, G.w);
  },
});

const E = { paid: 'Indirect wages of the factory, paid', due: 'Indirect wages of the factory, outstanding', power: 'Power and lighting', rent: 'Rent and rates', dep: 'Depreciation of plant', travel: 'Travelling costs of the sales staff' } as const;

const shared = figureTemplate({
  id: 'C06.factory-overheads-after-sharing',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = rng.pick([[8, 1, 1], [7, 2, 1], [6, 2, 2], [7, 1, 2]] as const);
    const third = rng.pick([['two-thirds', 2, 3], ['three-quarters', 3, 4], ['four-fifths', 4, 5]] as const);
    const x = { paid: rng.step(30_000, 70_000, 500), due: rng.step(3000, 9000, 500), power: rng.step(20_000, 60_000, 1000), rent: rng.step(24_000, 72_000, 12_000), dep: rng.step(20_000, 50_000, 500), travel: rng.step(8000, 20_000, 500) };
    const power = (x.power * a) / 10;
    const rent = (x.rent * third[1]) / third[2];
    const right = x.paid + x.due + power + rent + x.dep;
    return {
      text: `The books of ${pickFirm(rng)} show the expenses below for the year. Power and lighting are shared by the factory, the office and the sales department in the ratio ${a}:${b}:${c}. The factory bears ${third[0]} of rent and rates. What are the total factory overheads?`,
      tables: [money((Object.keys(E) as (keyof typeof E)[]).map((k) => [E[k], x[k]]))],
      hints: ['Take only the share of the factory. Wages count when they are earned, not when they are paid.'],
      working: [
        { title: 'Indirect wages', text: `${rupees(x.paid)} + ${rupees(x.due)} = ${rupees(x.paid + x.due)}` },
        { title: 'Shares of the factory', text: `Power: ${rupees(x.power)} × ${a} ÷ 10 = ${rupees(power)}. Rent: ${third[1]} ÷ ${third[2]} of ${rupees(x.rent)} = ${rupees(rent)}` },
        { title: 'Total', text: `${rupees(x.paid + x.due)} + ${rupees(power)} + ${rupees(rent)} + ${rupees(x.dep)} = ${rupees(right)}` },
      ],
      explanation: `The factory overheads are ${rupees(right)}. The rest of the power and rent goes to the office and to selling, and so do the travelling costs.`,
      answer: right,
      errors: [
        err(right - x.due, 'Left out the outstanding wages.', 'They are a cost of the year, though not yet paid.', true),
        err(right + x.power - power, 'Charged all the power and lighting to the factory.', `The factory bears ${a} parts out of 10.`),
        err(right + x.rent - rent, 'Charged all the rent and rates to the factory.', `The factory bears ${third[0]} of them.`),
        err(right + x.travel, 'Included the travelling costs of the sales staff.', 'They are selling overheads.'),
        err(right - 2 * x.due, 'Deducted the outstanding wages.', 'They are owed for work already done, so they are added.'),
      ],
    };
  },
  check: (q) => {
    const [, a = NaN, b = NaN, c = NaN] = (/ratio (\d):(\d):(\d)/.exec(q.prompt.text) ?? []).map(Number);
    const part = { 'two-thirds': 2 / 3, 'three-quarters': 0.75, 'four-fifths': 0.8 }[/bears ([a-z-]+) of/.exec(q.prompt.text)?.[1] ?? ''] ?? NaN;
    return v(q, E.dep) + v(q, E.rent) * part + (v(q, E.power) / (a + b + c)) * a + v(q, E.due) + v(q, E.paid);
  },
});

const M = { list: 'Material A: list price', taxA: 'Material A: GST charged, credit available', b: 'Material B: invoice price before GST', taxB: 'Material B: GST charged, credit not available', freight: 'Freight inward on both', dem: 'Demurrage for late clearance' } as const;

const taxOnMaterial = figureTemplate({
  id: 'C06.material-cost-and-gst',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pct = rng.pick([5, 10, 15, 20]);
    const list = rng.step(1_00_000, 2_40_000, 4000);
    const net = of(100 - pct, list);
    const b = rng.step(40_000, 1_00_000, 2000);
    const rate = rng.pick([5, 18]);
    const [taxA, taxB] = [of(rate, net), of(rate, b)];
    const [freight, dem] = [rng.step(3000, 9000, 500), rng.step(2000, 7000, 500)];
    const right = net + b + taxB + freight;
    return {
      text: `${pickFirm(rng)} bought two materials in ${pickMonth(rng)}. The supplier of material A allows a trade discount of ${pct}% on the list price. At what cost are the receipts of the month valued?`,
      tables: [money([[M.list, list], [M.taxA, taxA], [M.b, b], [M.taxB, taxB], [M.freight, freight], [M.dem, dem]])],
      conventions: ['The GST on material A was worked out on the price after discount.'],
      hints: ['A tax that comes back as a credit is not a cost. What about one that does not?'],
      working: [
        { title: 'Material A', text: `${rupees(list)} - ${pct}% = ${rupees(net)}, without GST` },
        { title: 'Material B', text: `${rupees(b)} + ${rupees(taxB)} = ${rupees(b + taxB)}, with GST` },
        { title: 'Total', text: `${rupees(net)} + ${rupees(b + taxB)} + ${rupees(freight)} = ${rupees(right)}` },
      ],
      explanation: `The receipts cost ${rupees(right)}. GST is a cost only where no credit is allowed, and demurrage is kept out of material cost.`,
      answer: right,
      errors: [
        err(right + taxA, 'Included the GST on material A.', 'The credit gives this tax back, so it is not a cost.', true),
        err(right - taxB, 'Left out the GST on material B.', 'No credit is available, so the firm bears this tax.'),
        err(right + dem, 'Included the demurrage.', 'It is a charge for delay, not a normal cost of buying.'),
        err(right + list - net, 'Took material A at the list price.', 'The trade discount is never paid.'),
        err(right - freight, 'Left out the freight.', 'Bringing the material in is part of its cost.'),
      ],
    };
  },
  check: (q) => v(q, M.list) * (1 - (percents(q)[0] ?? NaN) / 100) + v(q, M.b) + v(q, M.taxB) + v(q, M.freight),
});

// ---------------------------------------------------------------- c7: a rate found from past figures

const officeRate = figureTemplate({
  id: 'C06.office-rate-on-works-cost',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const pct = rng.pick([6, 8, 10, 12, 15]);
    const works = rng.step(3_00_000, 6_00_000, 10_000);
    const fo = rng.step(60_000, 1_20_000, 1000);
    const [o, c] = [rng.step(12_000, 60_000, 1000), rng.step(12_000, 60_000, 1000)];
    if (Math.abs(o - c) < 12_000) return null;
    const prime = works - fo - o + c;
    const office = of(pct, works);
    return {
      text: `${pickFirm(rng)} charges administration overheads to its quotations as a percentage of works cost. What rate do the figures of last year give?`,
      tables: [money([[S.prime, prime], [S.fo, fo], [S.o, o], [S.c, c], [S.office, office]])],
      conventions: [ADMIN, 'Work in progress is valued at works cost.', 'Rates are rounded to two decimal places.'],
      hints: ['Find the works cost first. It takes in the work in progress.'],
      working: [
        { title: 'Works cost', text: `${rupees(prime)} + ${rupees(fo)} + ${rupees(o)} - ${rupees(c)} = ${rupees(works)}` },
        { title: 'Rate', text: `${rupees(office)} ÷ ${rupees(works)} × 100 = ${pct}%` },
      ],
      explanation: `The administration overheads are ${pct}% of the works cost of ${rupees(works)}.`,
      answer: pct,
      errors: [
        err((office * 100) / prime, 'Took the overheads as a percentage of prime cost.', 'The base is works cost, which has factory overheads in it.', true),
        err((office * 100) / (prime + fo), 'Left out the work in progress.', 'The works cost is found after adjusting it.'),
        err((office * 100) / (works + office), 'Took the overheads as a percentage of the cost of production.', 'The cost of production already includes them.'),
        err((office * 100) / (works - 2 * (o - c)), 'Exchanged the opening and the closing work in progress.', 'Opening work is added and closing work deducted.'),
      ],
    };
  },
  check: (q) => (100 * v(q, S.office)) / (v(q, S.prime) + v(q, S.fo) + v(q, S.o) - v(q, S.c)),
});

export const figureTemplates: Template[] = [replace, relevant, stepCost, highLow, leastSquares, scrapSold, goodsSold, shared, taxOnMaterial, officeRate].map(twoMarks);
