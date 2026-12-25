/** V17 templates on forecasts: diffusion index (c3), national income from its parts (c2), sales that follow the economy (c3), profit in a downturn (c5), and what drives the return on equity (c6). */
import { diffusionIndex, drivers, equityReturn, nationalIncome, profitSwing, sustainableGrowth, type Parts } from '@/engine/investment/fundamental';
import type { Template } from '../api';
import { CRORE, PERCENT, PERCENT_0, PERCENT_1, amounts, at, column, crore, crores, dec, err, figureTemplate, grab, keyed, percents, pickListed, price, rupees, sum, tidy, twoMarks, val } from './V17.shared';

const p2 = (x: number): string => `${dec(x, 2)}%`;
const p1 = (x: number): string => `${dec(x, 1)}%`;

// ---------------------------------------------------------------- c3

const SIGNS = [
  'New orders of factories', 'Building permits', 'Hours worked in factories', 'Bookings of cars', 'Orders for machines', 'New companies registered',
  'Price index of shares', 'Mood of consumers', 'Goods sent by rail', 'Cement sent out', 'Job advertisements', 'Export orders', 'Bookings of tractors', 'New loans to builders',
] as const;
const diffusion = figureTemplate({
  id: 'V17.diffusion-index-of-the-month',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT_0,
  build(rng) {
    const up = rng.int(3, 7);
    const flat = rng.pick([1, 2]);
    const down = 10 - up - flat;
    if (down < 1) return null;
    const moves = rng.shuffle([...Array(up).fill(1), ...Array(flat).fill(0), ...Array(down).fill(-1)] as number[]);
    const names = rng.shuffle(SIGNS).slice(0, 10);
    const before = names.map(() => rng.int(85, 140));
    const after = before.map((x, i) => x + at(moves, i) * rng.int(1, 9));
    return {
      text: 'A research house follows ten indicators of the economy. For each of them, a higher figure speaks for a stronger economy. What is the diffusion index of this month?',
      tables: [{ head: ['Indicator', 'Last month', 'This month'], rows: names.map((x, i) => [x, String(before[i]), String(after[i])]) }],
      conventions: ['An indicator that did not move counts as half.'],
      hints: ['How many went up, and how many did not move? The size of each move plays no part.'],
      working: [
        { title: 'Count', text: `${up} rose, ${down} fell, ${flat} did not move` },
        { title: 'Index', text: `(${up} + ${flat} × ½) ÷ 10 = ${dec(diffusionIndex(before, after), 0)}%` },
      ],
      explanation: `The diffusion index shows how widely a rise is spread, and not how strong it is. Above 50% more indicators rise than fall.`,
      answer: diffusionIndex(before, after),
      errors: keyed(rng, [
        err((up + flat) * 10, 'Counted an indicator without a move as a full rise.', 'It counts as half, by the rule in the question.'),
        err(up * 10, 'Left out the indicators without a move.', 'Each of them counts as half, by the rule in the question.'),
        err((down + flat / 2) * 10, 'Counted the falls.', 'The index is the share of those that rose.'),
        err((up - down) * 10, 'Took the falls off the rises.', 'The index is a share of all indicators, and not a balance.'),
      ], 2),
    };
  },
  check: (q) => diffusionIndex(column(q, 1), column(q, 2)),
});

const follow = figureTemplate({
  id: 'V17.sales-that-follow-the-economy',
  conceptId: 'c3',
  difficulty: 'medium',
  format: CRORE,
  build(rng) {
    const c = pickListed(rng);
    const b = rng.pick([20, 25, 30, 40, 50, 60]);
    const now = rng.step(200, 400, 20);
    const g = rng.pick([5, 6, 7, 8]);
    const next = tidy(now * (1 + g / 100));
    const a = rng.step(Math.ceil((b * now * 0.3) / 500) * 500, Math.floor((b * now * 0.6) / 500) * 500, 500);
    const [s0, s1] = [rng.pick([12, 14, 15, 16, 18]), rng.pick([2, 3, -2])];
    const share = s0 + s1;
    const industry = tidy(b * next - a);
    const before = b * now - a;
    const answer = tidy((industry * share) / 100);
    if (!Number.isInteger(answer)) return null;
    return {
      text: `Over many years, the sales of ${c.industry} (S, in ₹ crore) have followed the gross domestic product of the country (Y, in ₹ lakh crore):\n\nS = ${b} × Y − ${a.toLocaleString('en-IN')}\n\nThis year Y is ${now}. It is expected to grow by ${g}% next year. ${c.firm} has ${s0}% of the industry’s sales this year and expects ${share}% next year. What sales does this forecast give for ${c.firm} next year?`,
      hints: ['First Y of next year, then the industry, then the company.'],
      working: [
        { title: 'Economy', text: `${now} × ${dec(1 + g / 100, 2)} = ${next}` },
        { title: 'Industry', text: `${b} × ${next} − ${a.toLocaleString('en-IN')} = ${crore(industry)}` },
        { title: 'Company', text: `${crore(industry)} × ${share}% = ${crore(answer)}` },
      ],
      explanation: `The industry grows by ${p1((industry / before - 1) * 100)}, faster than the economy with its ${g}%, since the line starts below nil. Industries of this kind also shrink faster when the economy does.`,
      answer,
      errors: keyed(rng, [
        err((before * (1 + g / 100) * share) / 100, 'Let the industry grow as fast as the economy.', `The line gives another growth: put the new Y into it.`),
        err((industry * s0) / 100, 'Used the share of this year.', `The company expects ${share}% next year.`),
        err((before * share) / 100, 'Used the Y of this year.', `Y grows by ${g}% first.`),
        err((b * next * share) / 100, 'Left out the fixed part of the line.', `${a.toLocaleString('en-IN')} has to come off.`),
      ], 2),
    };
  },
  check(q) {
    const [, b = '', a = ''] = /S = (\d+) × Y − ([\d,]+)/.exec(q.prompt.text) ?? [];
    const next = (grab(q, /This year Y is (\d+)/) * (100 + grab(q, /grow by (\d+)%/))) / 100;
    return ((Number(b) * next - Number(a.replace(/,/g, ''))) * grab(q, /expects (\d+)% next year/)) / 100;
  },
});

// ---------------------------------------------------------------- c2

const LABELS = ['Private consumption', 'Investment', 'Spending of the government', 'Exports', 'Imports'] as const;
const growth = figureTemplate({
  id: 'V17.growth-from-its-parts',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const now = [rng.step(150, 200, 5), rng.step(70, 110, 5), rng.step(25, 45, 5), rng.step(50, 80, 5), rng.step(55, 90, 5)];
    const g = [rng.pick([5, 6, 7]), rng.pick([4, 8, 9, 10]), rng.pick([4, 6, 10]), rng.pick([2, 3, 5, 8]), rng.pick([5, 8, 10, 12])];
    const parts = (xs: readonly number[]): Parts => ({ consumption: at(xs, 0), investment: at(xs, 1), government: at(xs, 2), exports: at(xs, 3), imports: at(xs, 4) });
    const next = now.map((x, i) => tidy(x * (1 + at(g, i) / 100)));
    const [y0, y1] = [nationalIncome(parts(now)), nationalIncome(parts(next))];
    const answer = (y1 / y0 - 1) * 100;
    const home = (xs: readonly number[]) => sum(xs.slice(0, 4));
    return {
      text: 'An analyst builds a forecast of the gross domestic product from its parts. Which growth of the gross domestic product does it give for next year?',
      tables: [{ head: ['Part', 'This year (₹ lakh crore)', 'Expected growth'], rows: LABELS.map((l, i) => [l, String(now[i]), `${g[i]}%`]) }],
      conventions: ['All figures are at constant prices.'],
      hints: ['Work out each part for next year, then add up. Which part comes off?'],
      working: [
        { title: 'This year', text: `${now.slice(0, 4).join(' + ')} − ${now[4]} = ${y0}` },
        { title: 'Next year', text: `${next.slice(0, 4).map((x) => dec(x, 2)).join(' + ')} − ${dec(at(next, 4), 2)} = ${dec(y1, 2)}` },
        { title: 'Growth', text: `${dec(y1, 2)} ÷ ${y0} − 1 = ${p2(answer)}` },
      ],
      explanation: `Imports come off, as they are made abroad. So their growth of ${g[4]}% slows down the home economy. A forecast from parts also shows what it rests on: here private consumption is by far the largest part.`,
      answer,
      errors: keyed(rng, [
        err((sum(next) / sum(now) - 1) * 100, 'Added the imports.', 'They are not produced at home, so they come off.'),
        err((home(next) / home(now) - 1) * 100, 'Left the imports out.', 'A part of the spending goes to goods from abroad. It has to come off.'),
        err(sum(g.slice(0, 4)) / 4, 'Took the plain average of the growth rates.', 'The parts differ in size, so each growth needs its own weight.'),
        err(sum(g) / 5, 'Took the plain average of all five growth rates.', 'The parts differ in size, and imports work the other way.'),
      ], 2),
    };
  },
  check(q) {
    const [now, g] = [column(q, 1), column(q, 2)];
    const sign = [1, 1, 1, 1, -1];
    const total = (f: (i: number) => number) => sum(sign.map((s, i) => s * f(i)));
    return (total((i) => (at(now, i) * at(g, i)) / 100) / total((i) => at(now, i))) * 100;
  },
});

// ---------------------------------------------------------------- c5

const downturn = figureTemplate({
  id: 'V17.profit-in-a-downturn',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const c = pickListed(rng);
    const sales = rng.step(400, 1200, 100);
    const vc = rng.pick([40, 50, 55, 60, 65]);
    const contribution = tidy((sales * (100 - vc)) / 100);
    const profit = Math.round((contribution * rng.pick([30, 35, 40, 45, 50])) / 100);
    const fixed = contribution - profit;
    const less = rng.pick([1, 2, 3]);
    const e = rng.pick([1.5, 2, 2.5, 3]);
    const fall = tidy(less * e);
    const answer = profitSwing(contribution, fixed, fall);
    if (!Number.isInteger(contribution) || answer > 45) return null;
    return {
      text: `${c.firm} ${c.does}. The forecast for next year showed sales of ${crore(sales)}, variable cost of ${vc}% of sales and fixed cost of ${crore(fixed)}. Now the forecast for the economy is cut by ${less} percentage point${less === 1 ? '' : 's'} of growth. In this trade, each point less of growth in the economy means ${e}% less in sales volume. By what percentage does the forecast of profit before interest and tax fall?`,
      conventions: ['Selling prices, variable cost for each unit and total fixed cost stay as they are.'],
      hints: ['How much do sales fall? Which cost falls with them?'],
      working: [
        { title: 'Fall in sales', text: `${less} × ${e}% = ${fall}%` },
        { title: 'Contribution and profit', text: `${crore(contribution)} − ${crore(fixed)} = ${crore(profit)}` },
        { title: 'Fall in profit', text: `${fall}% of ${crore(contribution)} = ${crore((contribution * fall) / 100)}, or ${p1(answer)} of ${crore(profit)}` },
      ],
      explanation: `Two levers work one after the other. Demand in this trade moves ${e} times as much as the economy, and fixed cost makes profit move ${dec(contribution / profit, 2)} times as much as sales.`,
      answer,
      errors: keyed(rng, [
        err(fall, 'Took the fall in sales for the fall in profit.', 'Fixed cost does not fall, so profit falls faster than sales.'),
        err((less * contribution) / profit, 'Let sales fall as much as the economy.', `Sales in this trade move ${e} times as much.`),
        err((fall * sales) / profit, 'Let profit lose the whole of the lost sales.', 'Variable cost falls along with sales.'),
        err((fall * fixed) / profit, 'Set the fixed cost against profit.', 'It is contribution that falls with sales.'),
      ], 2),
    };
  },
  check(q) {
    const [sales = NaN, fixed = NaN] = crores(q);
    const drop = grab(q, /is cut by (\d) percentage/) * grab(q, /economy means ([\d.]+)% less/);
    const c = sales * (1 - at(percents(q), 0) / 100);
    const after = c * (1 - drop / 100) - fixed;
    return (1 - after / (c - fixed)) * 100;
  },
});

// ---------------------------------------------------------------- c6

const borrowed = figureTemplate({
  id: 'V17.return-without-more-borrowing',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const c = pickListed(rng);
    const make = (assets: number, turn: number, margin: number, part: number) => ({ sales: tidy(assets * turn), profit: tidy((assets * turn * margin) / 100), assets, equity: tidy(assets * part) });
    const a0 = rng.step(400, 800, 100);
    const [m0, t0, l0] = [rng.pick([6, 8, 9, 10]), rng.pick([1, 1.2, 1.25]), rng.pick([0.6, 0.625, 0.7])];
    const old = make(a0, t0, m0, l0);
    const now = make(a0 + rng.step(100, 300, 100), t0 + rng.pick([-0.1, 0.05, 0.15]), m0 + rng.pick([-0.5, 0.5, 1]), rng.pick([0.4, 0.45, 0.5]));
    const all = [...Object.values(old), ...Object.values(now)];
    if (all.some((x) => Math.abs(x * 10 - Math.round(x * 10)) > 1e-6)) return null;
    const [d0, d1] = [drivers(old), drivers(now)];
    const answer = equityReturn({ ...d1, multiplier: d0.multiplier });
    const [r0, r1] = [equityReturn(d0), equityReturn(d1)];
    if (r1 - r0 < 1.5 || Math.abs(answer - r0) < 0.4) return null;
    return {
      text: `The return on equity of ${c.firm} rose from ${p1(r0)} to ${p1(r1)}. The board praises its work. What would the return on equity be this year if the company still had last year’s assets for each rupee of equity?`,
      tables: [{ head: ['₹ crore', 'Last year', 'This year'], rows: ([['Sales', 'sales'], ['Profit after tax', 'profit'], ['Total assets', 'assets'], ['Equity', 'equity']] as const).map(([l, k]) => [l, tidy(old[k]).toLocaleString('en-IN'), tidy(now[k]).toLocaleString('en-IN')]) }],
      conventions: ['Use the balances at the end of each year. Margin and turnover of assets of this year stay as they are.'],
      hints: ['Split the return into margin, turnover of assets, and assets for each rupee of equity.'],
      working: [
        { title: 'This year', text: `Margin ${p2(d1.margin * 100)} × turnover ${dec(d1.turnover, 2)} = ${p2(d1.margin * d1.turnover * 100)} on assets` },
        { title: 'Last year', text: `Assets ÷ equity = ${dec(d0.multiplier, 3)}, against ${dec(d1.multiplier, 3)} now` },
        { title: 'Together', text: `${p2(d1.margin * d1.turnover * 100)} × ${dec(d0.multiplier, 3)} = ${p1(answer)}` },
      ],
      explanation: `${answer > r0 ? `Better work alone would have lifted the return from ${p1(r0)} to ${p1(answer)}. The rest, up to ${p1(r1)}, comes from more borrowing.` : `Without more borrowing, the return would have fallen from ${p1(r0)} to ${p1(answer)}. The whole rise comes from debt.`} Such a rise brings more risk with it.`,
      answer,
      errors: keyed(rng, [
        err(equityReturn({ ...d0, multiplier: d1.multiplier }), 'Exchanged the two years.', 'Margin and turnover are those of this year, and only the borrowing is that of last year.'),
        err(d1.margin * d1.turnover * 100, 'Gave the return on assets.', 'Last year’s borrowing still lifts it for the holders of equity.'),
        err(r1 - r0 + d1.margin * d1.turnover * 100, 'Added the rise to the return on assets.', 'The three drivers are multiplied, and cannot be added.'),
        err(equityReturn({ ...d0, margin: d1.margin }), 'Changed only the margin.', 'The turnover of assets is that of this year as well.'),
      ], 3),
    };
  },
  check: (q) => (val(q, 'Profit after tax', 2) / val(q, 'Total assets', 2)) * (val(q, 'Total assets') / val(q, 'Equity')) * 100,
});

const sustainable = figureTemplate({
  id: 'V17.growth-that-kept-profit-allows',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT_1,
  build(rng) {
    const c = pickListed(rng);
    const eps = rng.step(12, 60, 2);
    const paid = rng.pick([25, 30, 40, 60, 70, 75]);
    const dps = tidy((eps * paid) / 100);
    const book = Math.round(eps / rng.pick([0.12, 0.15, 0.18, 0.2, 0.24]));
    const p = Math.round((book * rng.pick([150, 180, 220, 250])) / 100);
    const answer = sustainableGrowth(eps, dps, book);
    if (Math.abs(dps * 10 - Math.round(dps * 10)) > 1e-9 || answer < 3) return null;
    return {
      text: `${c.firm} earned ${rupees(eps)} a share this year and paid a dividend of ${price(dps)}. At the start of the year, the book value of a share was ${rupees(book)}. The share trades at ${rupees(p)}. How fast can equity, and in time earnings, grow each year from kept profit alone?`,
      conventions: ['No new shares are issued. The return on equity, the payout and the borrowing for each rupee of equity stay as they are.'],
      hints: ['How much of the profit stays in the company? What is that beside the money already at work?'],
      working: [
        { title: 'Kept for each share', text: `${rupees(eps)} − ${price(dps)} = ${price(eps - dps)}` },
        { title: 'Growth', text: `${price(eps - dps)} ÷ ${rupees(book)} = ${p1(answer)}` },
        { title: 'The same by ratios', text: `${100 - paid}% kept × return on equity of ${p1((eps / book) * 100)}` },
      ],
      explanation: `This is the sustainable growth rate. A forecast that lies above ${p1(answer)} for many years has to say where the money will come from: new shares, more debt or a better return.`,
      answer,
      errors: keyed(rng, [
        err((eps / book) * 100, 'Gave the return on equity.', 'It would be the growth only if nothing were paid out.'),
        err((dps / book) * 100, 'Used the part that is paid out.', 'Only kept profit adds to equity.'),
        err(((eps - dps) / p) * 100, 'Set kept profit against the market price.', 'The company works with the book value of equity, and not with the price on the exchange.'),
        err(100 - paid, 'Gave the share of profit that is kept.', 'It still has to be multiplied by the return on equity.'),
      ], 2),
    };
  },
  check(q) {
    const [eps = NaN, dps = NaN, book = NaN] = amounts(q);
    return (1 - dps / eps) * (eps / book) * 100;
  },
});

export const forecastTemplates: Template[] = [diffusion, follow, growth, downturn, borrowed, sustainable].map((t) => twoMarks(t as Template));
