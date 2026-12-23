/**
 * C06 figure templates, part 2: missing figures and several bases (c7), and quotations and next
 * year's estimates (c8). Each `check` works the figure again from the printed question.
 */
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { ADMIN, RUPEES, WIP, amounts, count, err, figureTemplate, money, of, percents, pickFirm, pickProduct, rupees, table, up, v } from './C06.shared';

const whole = (...xs: number[]) => xs.every((x) => Number.isInteger(x) && x > 0);

// ---------------------------------------------------------------- c7

const twoBases = figureTemplate({
  id: 'C06.one-overhead-on-two-bases',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = rng.pick([50, 60, 75, 80, 100, 120]);
    const w = rng.pick([15, 20, 25, 30]);
    const wages = rng.step(40_000, 1_20_000, 2000);
    const oh = of(k, wages);
    const works = (oh * 100) / w;
    const material = works - wages - oh;
    // The parts of 100 are printed in the working, so they must come out exactly at two decimals.
    if (!whole(oh, works, material, (w * 10_000) / k) || material < 0.3 * works) return null;
    return {
      text: `In the factory of ${pickFirm(rng)}, factory overheads are ${k}% of direct wages and also ${w}% of works cost. Direct material costs ${rupees(material)}. What is the works cost?`,
      conventions: ['There are no direct expenses and no work in progress.'],
      hints: ['Let the works cost be 100. How much of it is overheads, and how much wages?'],
      working: [
        { title: 'Works cost as 100', text: `Overheads ${w}; wages ${w} × 100 ÷ ${k} = ${Math.round((w * 10_000) / k) / 100}` },
        { title: 'Material', text: `100 - ${w} - ${Math.round((w * 10_000) / k) / 100} = ${Math.round((100 - w - (w * 100) / k) * 100) / 100} parts, which cost ${rupees(material)}` },
        { title: 'Works cost', text: `${rupees(material)} ÷ ${Math.round((100 - w - (w * 100) / k) * 100) / 100} × 100 = ${rupees(works)}` },
      ],
      explanation: `The works cost is ${rupees(works)}: material ${rupees(material)}, wages ${rupees(wages)} and overheads ${rupees(oh)}.`,
      answer: works,
      errors: [
        err((material * 100) / (100 - w), 'Took the material as all of the works cost except overheads.', 'Wages are a part of the works cost too.', true),
        err(material + wages, 'Stopped at the prime cost.', 'The works cost includes the factory overheads.'),
        err(material + oh, 'Left the wages out of the total.', 'Works cost is material, wages and overheads.'),
        err(up(up(material, k), w), 'Added both percentages to the material.', `One is a percentage of wages and the other of works cost.`),
      ],
    };
  },
  check: (q) => {
    const [k = NaN, w = NaN] = percents(q);
    // With wages as 1, overheads are k% and works cost is overheads ÷ w%.
    const works = k / w;
    return ((amounts(q)[0] ?? NaN) * works) / (works - 1 - k / 100);
  },
});

const B = { sales: 'Sales', sd: 'Selling and distribution overheads', fo: 'Opening finished goods', fc: 'Closing finished goods', w: 'Direct wages', mo: 'Opening stock of raw material', mc: 'Closing stock of raw material' } as const;

const purchases = figureTemplate({
  id: 'C06.from-sales-back-to-purchases',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, a, p] = [rng.pick([40, 50, 60, 80]), rng.pick([10, 20, 25]), rng.pick([10, 20, 25])];
    const works = rng.step(3_00_000, 6_00_000, 10_000);
    const w = rng.step(60_000, 1_20_000, 5000);
    const [fo, fc] = [rng.step(20_000, 60_000, 2000), rng.step(20_000, 60_000, 2000)];
    const [mo, mc] = [rng.step(15_000, 50_000, 1000), rng.step(15_000, 50_000, 1000)];
    const sd = rng.step(16_000, 48_000, 1000);
    const cos = up(works, a) + fo - fc + sd;
    const sales = (cos * 100) / (100 - p);
    if (!whole(sales) || sales % 1000 !== 0 || Math.abs(fo - fc) < 6000 || Math.abs(mo - mc) < 5000) return null;
    const used = works - w - of(f, w);
    const right = used + mc - mo;
    if (right < 80_000) return null;
    return {
      text: `Factory overheads of ${pickFirm(rng)} are ${f}% of direct wages. Administration overheads are ${a}% of works cost. The profit was ${p}% of sales. How much raw material was bought in the year?`,
      tables: [money([[B.sales, sales], [B.sd, sd], [B.fo, fo], [B.fc, fc], [B.w, w], [B.mo, mo], [B.mc, mc]])],
      conventions: [ADMIN, WIP, 'There was no work in progress at the start or at the end.'],
      hints: ['Walk down from sales: profit, selling costs, finished goods, administration, factory overheads, wages.'],
      working: [
        { title: 'Cost of production', text: `${rupees(sales)} - ${p}% = ${rupees(cos)}. Less ${rupees(sd)}, plus ${rupees(fc)}, less ${rupees(fo)} = ${rupees(up(works, a))}` },
        { title: 'Works cost', text: `${rupees(up(works, a))} × 100 ÷ ${100 + a} = ${rupees(works)}` },
        { title: 'Material consumed', text: `${rupees(works)} - ${rupees(w)} - ${rupees(of(f, w))} = ${rupees(used)}` },
        { title: 'Purchases', text: `${rupees(used)} + ${rupees(mc)} - ${rupees(mo)} = ${rupees(right)}` },
      ],
      explanation: `Purchases were ${rupees(right)}. Each stock changes its sign when you work backwards.`,
      answer: right,
      errors: [
        err(right - 2 * (mc - mo), 'Kept the usual signs for the stocks of raw material.', 'Working back to purchases, closing stock is added and opening stock deducted.', true),
        err(used, 'Stopped at the material consumed.', 'The change in the stock of material leads to the purchases.'),
        err(right - works + of(100 - a, up(works, a)), `Deducted ${a}% from the cost of production.`, `The rate is on works cost, so divide by ${(100 + a) / 100}.`),
        err(right + ((2 * (fo - fc)) / (100 + a)) * 100, 'Kept the usual signs for the finished goods.', 'Working back, closing goods are added and opening goods deducted.'),
        err(right + of(f, w), 'Left out the factory overheads.', 'They are in the works cost, so they must come out.'),
      ],
    };
  },
  check: (q) => {
    const [f = NaN, a = NaN, p = NaN] = percents(q);
    const goods = v(q, B.sales) - (v(q, B.sales) * p) / 100 - v(q, B.sd);
    const works = (goods - v(q, B.fo) + v(q, B.fc)) / (1 + a / 100);
    return works - v(q, B.w) * (1 + f / 100) - v(q, B.mo) + v(q, B.mc);
  },
});

// ---------------------------------------------------------------- c8

const quotation = figureTemplate({
  id: 'C06.price-to-quote',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [a, s, p] = [rng.pick([5, 10, 15, 20]), rng.pick([5, 10, 20]), rng.pick([10, 20, 25])];
    const works = rng.step(40_000, 2_40_000, 10_000);
    const prod = up(works, a);
    const cost = up(prod, s);
    const price = (cost * 100) / (100 - p);
    if (!whole(prod, cost, price)) return null;
    return {
      text: `The estimated works cost of an order is ${rupees(works)}. ${pickFirm(rng)} charges administration overheads at ${a}% of works cost and selling overheads at ${s}% of cost of production. It wants a profit of ${p}% on the selling price. What price should it quote?`,
      hints: ['Three percentages, three bases. Take them one at a time.'],
      working: [
        { title: 'Cost of production', text: `${rupees(works)} + ${rupees(prod - works)} = ${rupees(prod)}` },
        { title: 'Cost of sales', text: `${rupees(prod)} + ${rupees(cost - prod)} = ${rupees(cost)}` },
        { title: 'Price', text: `${rupees(cost)} × 100 ÷ ${100 - p} = ${rupees(price)}` },
      ],
      explanation: `The price is ${rupees(price)}. It leaves a profit of ${rupees(price - cost)}, which is ${p}% of the price.`,
      answer: price,
      errors: [
        err(up(cost, p), 'Took the profit as a percentage of cost.', 'The profit is wanted on the price, which is larger than the cost.', true),
        err((up(works, a + s) * 100) / (100 - p), 'Charged the selling overheads on works cost.', 'Their base is the cost of production.'),
        err((prod * 100) / (100 - p), 'Left out the selling overheads.', 'The price must cover the whole cost of sales.'),
        err((up(works, s) * 100) / (100 - p), 'Left out the administration overheads.', 'They are part of the cost of production.'),
        err(up(works, a + s + p), 'Added the three percentages together on works cost.', 'Each percentage has its own base.'),
        err((works * 100) / (100 - a - s - p), 'Took all three percentages on the selling price.', 'Only the profit is a percentage of the price.'),
        err((up((works * 100) / (100 - a), s) * 100) / (100 - p), 'Took the administration overheads as a percentage of the cost of production.', 'Their base is the works cost.'),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, s = NaN, p = NaN] = percents(q);
    return ((amounts(q)[0] ?? NaN) * (1 + a / 100) * (1 + s / 100)) / (1 - p / 100);
  },
});

const wagesNext = figureTemplate({
  id: 'C06.wages-of-next-year',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [o, r, e] = [rng.pick([10, 20, 25, 30, 40, 50]), rng.pick([5, 8, 10, 15]), rng.pick([10, 12, 20, 25])];
    if (o === e) return null;
    const now = rng.step(1_50_000, 6_00_000, 6000);
    const right = (up(up(now, o), r) * 100) / (100 + e);
    if (!whole(right)) return null;
    return {
      text: `Direct wages of ${pickFirm(rng)} were ${rupees(now)} this year. Next year output will be ${o}% higher and the wage rate per hour ${r}% higher. Each worker will produce ${e}% more in an hour. What will the direct wages be?`,
      conventions: ['All direct wages are paid by the hour.'],
      hints: ['If more is produced in an hour, how many hours does the same output need?'],
      working: [
        { title: 'Output', text: `${rupees(now)} × ${100 + o} ÷ 100 = ${rupees(up(now, o))}` },
        { title: 'Wage rate and efficiency', text: `${rupees(up(now, o))} × ${100 + r} ÷ 100 × 100 ÷ ${100 + e} = ${rupees(right)}` },
      ],
      explanation: `The wages will be ${rupees(right)}. When ${e}% more is made in an hour, the hours fall to 100 ÷ ${100 + e} of what they would be.`,
      answer: right,
      errors: [
        err(of(100 - e, up(up(now, o), r)), `Deducted ${e}% for the higher efficiency.`, `Hours are output ÷ output per hour, so divide by ${(100 + e) / 100}.`, true),
        err(up(up(now, o), r), 'Left out the gain in efficiency.', 'Fewer hours are needed for the same output.'),
        err(up(up(up(now, o), r), e), 'Raised the wages for the higher efficiency.', 'Higher efficiency saves hours and wages.'),
        err((up(now, r) * 100) / (100 + e), 'Left out the rise in output.', 'More output needs more hours.'),
        err((up(now, o) * 100) / (100 + e), 'Left out the rise in the wage rate.', 'Every hour costs more next year.'),
      ],
    };
  },
  check: (q) => {
    const [o = NaN, r = NaN, e = NaN] = percents(q);
    return ((amounts(q)[0] ?? NaN) * (100 + o) * (100 + r)) / (100 + e) / 100;
  },
});

const L = { m: 'Direct material', w: 'Direct wages', f: 'Factory overheads', a: 'Administration, selling and distribution overheads', s: 'Sales' } as const;

const tender = figureTemplate({
  id: 'C06.tender-from-last-years-figures',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, a, p] = [rng.pick([40, 50, 60, 75, 80]), rng.pick([10, 15, 20, 25]), rng.pick([10, 20, 25])];
    const w0 = rng.step(80_000, 1_60_000, 4000);
    const m0 = rng.step(1_50_000, 3_00_000, 2000);
    const works0 = m0 + w0 + of(f, w0);
    const cost0 = up(works0, a);
    const sales0 = (cost0 * 100) / (100 - p);
    const [m, w] = [rng.step(16_000, 40_000, 500), rng.step(8000, 24_000, 500)];
    const works = m + w + of(f, w);
    const cost = up(works, a);
    const price = (cost * 100) / (100 - p);
    if (!whole(works0, cost0, sales0, works, cost, price)) return null;
    return {
      text: `${pickFirm(rng)} prepares a tender from the figures of last year. The order needs direct material of ${rupees(m)} and direct wages of ${rupees(w)}. Factory overheads are charged as a percentage of direct wages, and the other overheads as a percentage of works cost. The tender is to earn the same percentage of profit on sales as last year. What is the tender price?`,
      tables: [money([[L.m, m0], [L.w, w0], [L.f, of(f, w0)], [L.a, cost0 - works0], [L.s, sales0]], ['Last year', 'Amount'])],
      conventions: ['There were no stocks at the start or at the end of last year.'],
      hints: ['Find three rates from last year: factory overheads on wages, other overheads on works cost, profit on sales.'],
      working: [
        { title: 'Rates of last year', text: `Factory ${f}% of wages; others ${rupees(cost0 - works0)} ÷ ${rupees(works0)} = ${a}% of works cost; profit ${rupees(sales0 - cost0)} ÷ ${rupees(sales0)} = ${p}% of sales` },
        { title: 'Works cost of the order', text: `${rupees(m)} + ${rupees(w)} + ${rupees(of(f, w))} = ${rupees(works)}` },
        { title: 'Total cost', text: `${rupees(works)} + ${rupees(cost - works)} = ${rupees(cost)}` },
        { title: 'Price', text: `${rupees(cost)} × 100 ÷ ${100 - p} = ${rupees(price)}` },
      ],
      explanation: `The tender price is ${rupees(price)}, with a profit of ${rupees(price - cost)}.`,
      answer: price,
      errors: [
        err(up(cost, p), `Added ${p}% to the cost.`, `Last year’s profit was ${p}% of sales, not of cost.`, true),
        err((works * 100) / (100 - p), 'Left out the administration, selling and distribution overheads.', 'The price has to cover them as well.'),
        err((up(up(m + w, f), a) * 100) / (100 - p), 'Applied the factory rate to the prime cost of the order.', 'The rate was found on direct wages, so it is applied to wages.'),
        err((works * 100) / (100 - p - a), 'Took the other overheads as a percentage of the price.', 'Their base is works cost.'),
        err(cost, 'Stopped at the total cost.', 'The tender has to earn a profit.'),
        err(((works + of(a, m + w)) * 100) / (100 - p), 'Charged the other overheads on prime cost.', 'Their base is works cost.'),
      ],
    };
  },
  check: (q) => {
    const [m = NaN, w = NaN] = amounts(q);
    const works = m + w * (1 + v(q, L.f) / v(q, L.w));
    const works0 = v(q, L.m) + v(q, L.w) + v(q, L.f);
    // The price bears the same ratio to works cost as last year's sales did.
    return (works * v(q, L.s)) / works0;
  },
});

const samePercent = figureTemplate({
  id: 'C06.price-for-the-same-profit-rate',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = rng.pick([10, 20, 25]);
    const good = pickProduct(rng);
    const q0 = rng.step(5000, 12_000, 1000);
    const g = rng.pick([20, 25, 50]);
    const q1 = up(q0, g);
    const var0 = rng.step(80, 240, 20);
    const fix0 = rng.step(20, 80, 2);
    const price0 = ((var0 + fix0) * 100) / (100 - p);
    const r = rng.pick([5, 10, 15]);
    const var1 = up(var0, r);
    // New fixed cost per unit: a whole number of rupees that gives a whole price and a sensible amount of advertising.
    const news = Array.from({ length: 80 }, (_, i) => i + 10).filter((f1) => f1 * q1 - fix0 * q0 >= 15_000 && f1 * q1 - fix0 * q0 <= 1_20_000 && Number.isInteger(((var1 + f1) * 100) / (100 - p)));
    if (!whole(price0, q1) || news.length === 0) return null;
    const f1 = rng.pick(news);
    const [extra, fixed1, unit] = [f1 * q1 - fix0 * q0, f1 * q1, var1 + f1];
    const price = (unit * 100) / (100 - p);
    return {
      text: `${pickFirm(rng)} makes ${good.many}. Next year it will make and sell ${g}% more. Variable cost per unit will rise by ${r}%, and extra advertising of ${rupees(extra)} is planned. The other fixed costs stay as they are. What price next year keeps the same percentage of profit on sales?`,
      tables: [table(['This year', 'Figure'], [['Units made and sold', count(q0)], ['Selling price per unit', rupees(price0)], ['Variable cost per unit', rupees(var0)], ['Fixed costs in total', rupees(fix0 * q0)]])],
      hints: ['Fixed cost per unit changes when the output changes. Find the new cost per unit first.'],
      working: [
        { title: 'Profit rate now', text: `Cost ${rupees(var0)} + ${rupees(fix0)} = ${rupees(var0 + fix0)}; profit ${rupees(price0 - var0 - fix0)} ÷ ${rupees(price0)} = ${p}% of sales` },
        { title: 'Cost per unit next year', text: `${rupees(var1)} + ${rupees(fixed1)} ÷ ${count(q1)} = ${rupees(unit)}` },
        { title: 'Price', text: `${rupees(unit)} × 100 ÷ ${100 - p} = ${rupees(price)}` },
      ],
      explanation: `The new price is ${rupees(price)}. It leaves ${p}% of itself as profit, as this year.`,
      answer: price,
      errors: [
        err(unit + price0 - var0 - fix0, 'Kept the profit per unit in rupees.', 'The percentage on sales is to stay the same, and the price changes.', true),
        err(up(unit, p), `Added ${p}% to the cost.`, 'The profit is a percentage of the price.'),
        err(((var1 + fix0 + extra / q1) * 100) / (100 - p), 'Kept the old fixed cost per unit.', 'The same fixed costs are shared by more units.'),
        err(((var1 + fix0 * (q0 / q1)) * 100) / (100 - p), 'Left out the extra advertising.', 'It is a cost of next year.'),
        err(up(price0, r), 'Raised the old price by the rise in variable cost.', 'Fixed cost per unit does not rise with it.'),
      ],
    };
  },
  check: (q) => {
    const [g = NaN, r = NaN] = percents(q);
    const [q0, price, varc, fixed] = [v(q, 'Units made and sold'), v(q, 'Selling price per unit'), v(q, 'Variable cost per unit'), v(q, 'Fixed costs in total')];
    const costShare = (q0 * varc + fixed) / (q0 * price);
    const q1 = q0 * (1 + g / 100);
    return (q1 * varc * (1 + r / 100) + fixed + (amounts(q)[0] ?? NaN)) / costShare / q1;
  },
});

const restOfYear = figureTemplate({
  id: 'C06.price-for-the-rest-of-the-year',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const good = pickProduct(rng);
    const months = rng.pick([4, 5, 6, 7, 8]);
    const left = 12 - months;
    const [q1, q2] = [rng.step(1500, 4000, 500) * months, rng.step(2000, 6000, 500) * left];
    const vc = rng.step(40, 120, 5);
    const fixed = rng.step(20_000, 60_000, 5000);
    const p1 = vc + rng.step(15, 40, 5);
    const earned = q1 * (p1 - vc) - fixed * months;
    const p2 = vc + rng.int(12, 45);
    const later = q2 * (p2 - vc) - fixed * left;
    const target = earned + later;
    if (earned < 60_000 || later < 60_000 || target % 1000 !== 0 || p1 === p2) return null;
    return {
      text: `${pickFirm(rng)} wants a profit of ${rupees(target)} for the year. In the first ${months} months it sold ${count(q1)} ${good.many} at ${rupees(p1)} each. It expects to sell ${count(q2)} in the other ${left} months. What price must it charge for these?`,
      tables: [table(['Particulars', 'Amount'], [['Variable cost', `${rupees(vc)} a unit`], ['Fixed cost', `${rupees(fixed)} a month`]])],
      conventions: ['All that is made in a month is sold in that month.'],
      hints: ['How much profit has been earned so far? What is still to be earned?'],
      working: [
        { title: 'Profit so far', text: `${count(q1)} × ${rupees(p1 - vc)} - ${months} × ${rupees(fixed)} = ${rupees(earned)}` },
        { title: 'Still to be earned', text: `${rupees(target)} - ${rupees(earned)} = ${rupees(later)}` },
        { title: 'Price', text: `(${rupees(later)} + ${left} × ${rupees(fixed)}) ÷ ${count(q2)} + ${rupees(vc)} = ${rupees(p2)}` },
      ],
      explanation: `A price of ${rupees(p2)} brings in the variable cost, the fixed cost of ${left} months and the profit still missing.`,
      answer: p2,
      errors: [
        err((target + left * fixed) / q2 + vc, 'Tried to earn the whole target in the remaining months.', `${rupees(earned)} has been earned already.`, true),
        err(later / q2 + vc, 'Left out the fixed cost of the remaining months.', 'The price has to recover it too.'),
        err(((target * left) / 12 + left * fixed) / q2 + vc, 'Shared the target by months.', 'What is still missing depends on the profit earned so far.'),
        err((later + 12 * fixed) / q2 + vc, 'Charged the fixed cost of the whole year.', `The first ${months} months have borne their own.`),
        err(target / (q1 + q2) + vc, 'Shared the target over all units and forgot the fixed cost.', 'Profit is what is left after fixed cost.'),
      ],
    };
  },
  check: (q) => {
    const [target = NaN, p1 = NaN] = amounts(q);
    const n = (re: RegExp) => Number(re.exec(q.prompt.text)?.[1]?.replace(/,/g, ''));
    const [q1, q2] = [n(/it sold ([\d,]+)/), n(/expects to sell ([\d,]+)/)];
    // Sales of the year must equal all costs and the target.
    return (target + 12 * v(q, 'Fixed cost') + v(q, 'Variable cost') * (q1 + q2) - q1 * p1) / q2;
  },
});

export const estimateTemplates: Template[] = [twoBases, purchases, quotation, wagesNext, tender, samePercent, restOfYear].map(twoMarks);
