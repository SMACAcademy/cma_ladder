/**
 * A54 figure templates: sharing expenses, departmental profits, transfers and the profit hidden in them, one gross profit rate for all
 * departments, commission and partners in charge. Each `check` works the figure again from the printed question.
 */
import type { McqQuestion, Table } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PERCENT, RUPEES, amounts, err, figureTemplate, money, percents, rupees, val } from '../C/costing.shared';
import { pickChain, pickOffice, pickPair, pickThree, shareOut, total, twoMarks, whole } from './A54.shared';

const n = (x: number): string => x.toLocaleString('en-IN');
/** The numbers of one row of a table with a column for each department. */
const row = (q: McqQuestion, label: string): number[] => (q.prompt.tables?.[0]?.rows.find((r) => r[0] === label) ?? []).slice(1).map((x) => Number(x.replace(/[₹ ,]/g, '')));
/** Where the department asked for stands among the columns. */
const column = (q: McqQuestion, re: RegExp): number => (q.prompt.tables?.[0]?.head ?? []).slice(1).indexOf(re.exec(q.prompt.text)?.[1] ?? '');
const columns = (heads: readonly string[], rows: readonly (readonly [string, readonly number[]])[], first = 'Particulars'): Table => ({ head: [first, ...heads], rows: rows.map(([l, xs]) => [l, ...xs.map(n)]) });
const wholes = <E extends { value: number }>(errors: E[]): E[] => errors.filter((e) => whole(e.value));

// ---------------------------------------------------------------- c2: sharing expenses

const staffCosts = figureTemplate({
  id: 'A54.share-of-a-staff-cost',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const names = pickThree(rng);
    const [workers, area, sales] = [0, 1, 2].map(() => rng.shuffle([rng.int(2, 4), rng.int(4, 6), rng.int(6, 9)])) as [number[], number[], number[]];
    const cost = total(workers) * rng.step(1200, 4000, 100);
    const at = rng.int(0, 2);
    const by = shareOut(cost, workers);
    const answer = by[at] as number;
    const others = [shareOut(cost, area)[at], shareOut(cost, sales)[at]] as [number, number];
    return {
      text: `${pickOffice(rng)} runs a canteen for its staff at a cost of ${rupees(cost)} a year. How much of it is charged to the ${names[at]} department, on the basis that suits it best?`,
      tables: [columns(names, [['Floor area (sq m)', area.map((x) => x * 100)], ['Number of workers', workers.map((x) => x * 2)], ['Sales (₹)', sales.map((x) => x * 1_00_000)]])],
      hints: ['Whom does the canteen serve?'],
      working: [
        { title: 'Basis', text: `Workers: ${workers.map((x) => x * 2).join(', ')}, in all ${total(workers) * 2}` },
        { title: 'Share', text: `${rupees(cost)} × ${(workers[at] as number) * 2} ÷ ${total(workers) * 2} = ${rupees(answer)}` },
      ],
      explanation: 'A canteen costs more if more people eat there, so the number of workers is the best basis.',
      answer,
      errors: wholes([
        err(Math.round(others[0]), 'Shared the cost by floor area, to the nearest rupee.', 'Floor area fits rent and other costs of the building.', true),
        err(Math.round(others[1]), 'Shared the cost by sales, to the nearest rupee.', 'Sales fit costs of selling.'),
        err(Math.round(cost / 3), 'Split the cost equally, to the nearest rupee.', 'The departments do not have the same number of workers.'),
        err(by[(at + 1) % 3] as number, `Found the share of the ${names[(at + 1) % 3]} department.`, 'Read the name of the department again.'),
        err(by[(at + 2) % 3] as number, `Found the share of the ${names[(at + 2) % 3]} department.`, 'Read the name of the department again.'),
      ]),
    };
  },
  check(q) {
    const w = row(q, 'Number of workers');
    return ((amounts(q)[0] as number) * (w[column(q, /charged to the (\w+) department/)] as number)) / total(w);
  },
});

const rent = figureTemplate({
  id: 'A54.rent-with-a-better-floor',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const names = pickThree(rng);
    const area = [rng.int(2, 6), rng.int(2, 6), rng.int(3, 8)] as [number, number, number];
    const weight = rng.pick([2, 3]);
    const at = rng.pick([0, 2]);
    const parts = [area[0] * weight, area[1] * weight, area[2]];
    const all = total(area);
    const cost = total(parts) * all * rng.step(100, 600, 100);
    const by = shareOut(cost, parts);
    const answer = by[at] as number;
    if (area[0] === area[1] || cost < 60_000 || cost > 9_00_000) return null;
    return {
      text: `${pickOffice(rng)} pays rent of ${rupees(cost)} a year for a building with two floors. ${names[0]} and ${names[1]} are on the ground floor, and ${names[2]} is on the upper floor. A square metre of the ground floor is taken to be worth ${weight === 2 ? 'twice' : 'three times'} as much as one of the upper floor. How much rent is charged to the ${names[at]} department?`,
      tables: [columns(names, [['Floor area (sq m)', area.map((x) => x * 100)]])],
      hints: ['Turn the ground floor into square metres of the upper floor.'],
      working: [
        { title: 'Weighted area', text: `${n(area[0] * 100 * weight)} + ${n(area[1] * 100 * weight)} + ${n(area[2] * 100)} = ${n(total(parts) * 100)}` },
        { title: 'Share', text: `${rupees(cost)} × ${n((parts[at] as number) * 100)} ÷ ${n(total(parts) * 100)} = ${rupees(answer)}` },
      ],
      explanation: 'Floor area is the usual basis for rent. If one floor is worth more, its area is given a greater weight.',
      answer,
      errors: wholes([
        err((cost * (area[at] as number)) / all, 'Used the plain floor area.', 'A square metre of the ground floor is worth more here.', true),
        err(shareOut(cost, [area[0], area[1], area[2] * weight])[at] as number, 'Gave the greater weight to the upper floor.', 'The ground floor is the better one.'),
        err(cost / 3, 'Split the rent equally.', 'The departments use different areas.'),
        err(by[1] as number, `Found the rent of the ${names[1]} department.`, 'Read the name of the department again.'),
        err(by[at === 0 ? 2 : 0] as number, `Found the rent of the ${names[at === 0 ? 2 : 0]} department.`, 'Read the name of the department again.'),
      ]),
    };
  },
  check(q) {
    const w = q.prompt.text.includes('twice') ? 2 : 3;
    const a = row(q, 'Floor area (sq m)').map((x, i) => (i < 2 ? x * w : x));
    return ((amounts(q)[0] as number) * (a[column(q, /charged to the (\w+) department/)] as number)) / total(a);
  },
});

const power = figureTemplate({
  id: 'A54.power-by-horsepower-hours',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const names = pickChain(rng);
    const hp = rng.shuffle([rng.int(2, 4), rng.int(4, 6), rng.int(6, 9)]);
    const hours = rng.shuffle([rng.int(2, 4), rng.int(4, 6), rng.int(6, 9)]);
    const parts = hp.map((x, i) => x * (hours[i] as number));
    const at = rng.int(0, 2);
    const cost = total(parts) * rng.step(200, 1200, 100);
    const by = shareOut(cost, parts);
    const answer = by[at] as number;
    const round = (x: number) => Math.round(x / 10) * 10;
    if (cost < 24_000) return null;
    return {
      text: `The power bill of ${pickOffice(rng)} for the year is ${rupees(cost)}. It is shared among three departments by the horsepower of their machines and the hours worked. How much is charged to the ${names[at]} department?`,
      tables: [columns(names, [['Horsepower of machines', hp.map((x) => x * 10)], ['Hours worked in the year', hours.map((x) => x * 300)]])],
      hints: ['A strong machine that stands still uses no power.'],
      working: [
        { title: 'Horsepower × hours', text: parts.map((x) => n(x * 3000)).join(', ') },
        { title: 'Share', text: `${rupees(cost)} × ${n((parts[at] as number) * 3000)} ÷ ${n(total(parts) * 3000)} = ${rupees(answer)}` },
      ],
      explanation: 'The use of power depends on both how strong a machine is and how long it runs, so the two are multiplied.',
      answer,
      errors: [
        err(round(shareOut(cost, hp)[at] as number), 'Shared by horsepower alone, to the nearest ₹ 10.', 'The hours differ from department to department.', true),
        err(round(shareOut(cost, hours)[at] as number), 'Shared by hours alone, to the nearest ₹ 10.', 'The machines are not equally strong.'),
        err(round(shareOut(cost, hp.map((x, i) => x * 10 + (hours[i] as number) * 300))[at] as number), 'Added horsepower and hours, to the nearest ₹ 10.', 'The two have to be multiplied.'),
        err(round(cost / 3), 'Split the bill equally, to the nearest ₹ 10.', 'The departments do not use the same power.'),
      ],
    };
  },
  check(q) {
    const [hp, hours] = [row(q, 'Horsepower of machines'), row(q, 'Hours worked in the year')];
    const parts = hp.map((x, i) => x * (hours[i] as number));
    return ((amounts(q)[0] as number) * (parts[column(q, /charged to the (\w+) department/)] as number)) / total(parts);
  },
});

// ---------------------------------------------------------------- c3: profits of departments

const S = { open: 'Opening stock', bought: 'Purchases', wages: 'Wages', from: 'Goods received from another department', to: 'Goods sent to another department', sales: 'Sales', close: 'Closing stock' } as const;
const grossProfit = figureTemplate({
  id: 'A54.gross-profit-of-a-department-with-transfers',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [open, bought, wages, from, to, close] = [rng.step(20_000, 60_000, 1000), rng.step(1_20_000, 2_60_000, 1000), rng.step(12_000, 40_000, 1000), rng.step(10_000, 40_000, 1000), rng.step(10_000, 44_000, 1000), rng.step(20_000, 60_000, 1000)];
    const answer = rng.step(40_000, 1_10_000, 1000);
    const sales = open + bought + wages + from + answer - to - close;
    if (new Set([from, to, wages, open, close]).size < 5 || sales < 1_00_000) return null;
    return {
      text: `${pickOffice(rng)} has two departments that supply each other. What is the gross profit of the first department for the year?`,
      tables: [money([[S.open, open], [S.bought, bought], [S.wages, wages], [S.from, from], [S.to, to], [S.sales, sales], [S.close, close]], ['First department', 'Amount'])],
      conventions: ['The wages are direct costs of the department.'],
      hints: ['Goods sent are like sales, and goods received are like purchases.'],
      working: [
        { title: 'Credit side', text: `${rupees(sales)} + ${rupees(to)} + ${rupees(close)} = ${rupees(sales + to + close)}` },
        { title: 'Debit side', text: `${rupees(open)} + ${rupees(bought)} + ${rupees(wages)} + ${rupees(from)} = ${rupees(open + bought + wages + from)}` },
        { title: 'Gross profit', text: rupees(answer) },
      ],
      explanation: 'Each transfer is entered in both departments: on the credit side of the sender and on the debit side of the receiver.',
      answer,
      errors: [
        err(answer - to, 'Left out the goods sent to the other department.', 'The department has given them up and is credited for them.', true),
        err(answer + from, 'Left out the goods received from the other department.', 'They are a cost, like purchases.'),
        err(answer + 2 * from - 2 * to, 'Entered the two transfers on the wrong sides.', 'Goods received are debited, and goods sent are credited.'),
        err(answer + wages, 'Left out the wages.', 'They are a direct cost and belong in the Trading Account.'),
        err(answer + from - to, 'Left out both transfers.', 'Without them the result of the department is not right.'),
      ],
    };
  },
  check: (q) => val(q, S.sales) + val(q, S.to) + val(q, S.close) - val(q, S.open) - val(q, S.bought) - val(q, S.wages) - val(q, S.from),
});

const netProfit = figureTemplate({
  id: 'A54.net-profit-of-a-department',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const names = pickThree(rng);
    const mix = () => rng.shuffle([rng.int(1, 3), rng.int(3, 5), rng.int(4, 6)]);
    const [buy, sell, area] = [mix(), mix(), mix()];
    const [rentAll, selling, discount] = [total(area) * rng.step(2000, 5000, 200), total(sell) * rng.step(1500, 4000, 100), total(buy) * rng.step(300, 900, 100)];
    const gross = names.map(() => rng.step(50_000, 1_20_000, 1000));
    const at = rng.int(0, 2);
    const g = gross[at] as number;
    const [r, s, d] = [shareOut(rentAll, area)[at], shareOut(selling, sell)[at], shareOut(discount, buy)[at]] as [number, number, number];
    const answer = g - r - s + d;
    const bySales = (x: number) => (x * (sell[at] as number)) / total(sell);
    if (answer < 10_000) return null;
    return {
      text: `Rent of ${rupees(rentAll)}, selling expenses of ${rupees(selling)} and discount received of ${rupees(discount)} are common to the three departments of ${pickOffice(rng)}. Each is shared on the basis that suits it best. What is the net profit of the ${names[at]} department?`,
      tables: [columns(names, [['Gross profit (₹)', gross], ['Purchases (₹)', buy.map((x) => x * 80_000)], ['Sales (₹)', sell.map((x) => x * 1_20_000)], ['Floor area (sq m)', area.map((x) => x * 60)]])],
      hints: ['Three items, three bases. One of them is income.'],
      working: [
        { title: 'Rent, by floor area', text: `${rupees(rentAll)} × ${area[at]} ÷ ${total(area)} = ${rupees(r)}` },
        { title: 'Selling expenses, by sales', text: `${rupees(selling)} × ${sell[at]} ÷ ${total(sell)} = ${rupees(s)}` },
        { title: 'Discount received, by purchases', text: `${rupees(discount)} × ${buy[at]} ÷ ${total(buy)} = ${rupees(d)}` },
        { title: 'Net profit', text: `${rupees(g)} − ${rupees(r)} − ${rupees(s)} + ${rupees(d)} = ${rupees(answer)}` },
      ],
      explanation: 'Rent goes with space, selling expenses with sales, and discount received with purchases.',
      answer,
      errors: wholes([
        err(answer - 2 * d, 'Charged the discount received.', 'It is a gain that comes with buying.', true),
        err(g - bySales(rentAll) - s + d, 'Shared the rent by sales.', 'Floor area shows the use of the building.'),
        err(g - r - s, 'Left out the discount received.', 'It raises the profit of the departments that buy.'),
        err(Math.round(g - (rentAll + selling - discount) / 3), 'Split everything equally, to the nearest rupee.', 'The table gives a sensible basis for each item.'),
        err(g - r - s + bySales(discount), 'Shared the discount received by sales.', 'It is earned by buying, and not by selling.'),
      ]),
    };
  },
  check(q) {
    const [a, b, c] = amounts(q) as [number, number, number];
    const i = column(q, /of the (\w+) department/);
    const part = (x: number, label: string) => (x * (row(q, label)[i] as number)) / total(row(q, label));
    return (row(q, 'Gross profit (₹)')[i] as number) - part(a, 'Floor area (sq m)') - part(b, 'Sales (₹)') + part(c, 'Purchases (₹)');
  },
});

const G = { first: 'Net profit of the first department', second: 'Net profit of the second department', third: 'Net loss of the third department', interest: 'Interest on a loan of the business', pay: 'Remuneration of the managing director', dividend: 'Dividend received', open: 'Unrealised profit in opening stock', close: 'Unrealised profit in closing stock' } as const;
const business = figureTemplate({
  id: 'A54.net-profit-of-the-whole-business',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [first, second, third] = [rng.step(80_000, 1_60_000, 500), rng.step(50_000, 1_20_000, 500), rng.step(5000, 24_000, 500)];
    const [interest, pay, dividend] = [rng.step(8000, 24_000, 500), rng.step(24_000, 60_000, 1000), rng.step(3000, 14_000, 500)];
    const [open, close] = [rng.step(2000, 12_000, 500), rng.step(2000, 14_000, 500)];
    const answer = first + second - third - interest - pay + dividend + open - close;
    if (Math.abs(open - close) < 1500 || answer < 40_000) return null;
    return {
      text: `${pickOffice(rng)} has three departments, which pass goods to one another above cost. No department has been charged or credited with the general items below. What is the net profit of the whole business for the year?`,
      tables: [money([[G.first, first], [G.second, second], [G.third, third], [G.interest, interest], [G.pay, pay], [G.dividend, dividend], [G.open, open], [G.close, close]])],
      conventions: ['The reserve on the opening stock was charged last year.'],
      hints: ['Write the General Profit and Loss Account. The two reserves stand on opposite sides.'],
      working: [
        { title: 'Departments', text: `${rupees(first)} + ${rupees(second)} − ${rupees(third)} = ${rupees(first + second - third)}` },
        { title: 'General items', text: `+ ${rupees(dividend)} − ${rupees(interest)} − ${rupees(pay)}` },
        { title: 'Unrealised profit', text: `+ ${rupees(open)} − ${rupees(close)}` },
        { title: 'Net profit', text: rupees(answer) },
      ],
      explanation: 'The profit held back last year is released, as those goods have been sold. The profit in this year’s closing stock is held back.',
      answer,
      errors: [
        err(answer - 2 * open + 2 * close, 'Turned the two reserves round.', 'The opening reserve is credited, and the closing one is charged.', true),
        err(answer + close, 'Left out the reserve on the closing stock.', 'This profit has been counted by a department and has not been earned by the business.'),
        err(answer - open, 'Left out the reserve on the opening stock.', 'It was charged last year and is released now.'),
        err(answer + 2 * third, 'Added the loss of the third department.', 'A loss lowers the total.'),
        err(answer - 2 * dividend, 'Charged the dividend received.', 'It is income of the business as a whole.'),
      ],
    };
  },
  check: (q) => val(q, G.first) + val(q, G.second) + val(q, G.dividend) + val(q, G.open) - val(q, G.third) - val(q, G.interest) - val(q, G.pay) - val(q, G.close),
});

// ---------------------------------------------------------------- c4 and c5: transfers and unrealised profit

const costOfTransfers = figureTemplate({
  id: 'A54.cost-of-goods-transferred',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [from, to] = pickPair(rng);
    const p = rng.pick([20, 25, 40, 50, 60]);
    const unit = 100 + p;
    const [sent, back] = [unit * rng.step(400, 1200, 20), unit * rng.step(20, 100, 10)];
    const answer = ((sent - back) * 100) / unit;
    return {
      text: `In a year the ${from} department passed goods to the ${to} department for ${rupees(sent)}. ${to} sent back goods for ${rupees(back)}. All transfers are priced at cost plus ${p}%. What did the goods that ${to} kept cost the ${from} department?`,
      hints: ['Take off the returns. Then write cost as 100 parts.'],
      working: [
        { title: 'Net transfers', text: `${rupees(sent)} − ${rupees(back)} = ${rupees(sent - back)}` },
        { title: 'Cost', text: `${rupees(sent - back)} × 100 ÷ ${unit} = ${rupees(answer)}` },
      ],
      explanation: `The profit is ${p}% of cost, and so ${p} parts in ${unit} of the transfer price.`,
      answer,
      errors: wholes([
        err(((sent - back) * (100 - p)) / 100, `Took ${p}% off the transfer price.`, 'The percentage is on cost, which is smaller than the price.', true),
        err((sent * 100) / unit, 'Left out the goods sent back.', 'They are with the first department again.'),
        err((sent * 100) / unit - back, 'Took the returns off at the transfer price.', 'Both sums have to be at one price before they are set against each other.'),
        err(((sent - back) * p) / unit, 'Gave the profit in the transfers.', 'The question asks for the cost.'),
        err(((sent + back) * 100) / unit, 'Added the goods sent back.', 'They undo a part of the transfers.'),
      ]),
    };
  },
  check(q) {
    const [sent, back] = amounts(q) as [number, number];
    return (sent - back) / (1 + (percents(q)[0] as number) / 100);
  },
});

const margin = figureTemplate({
  id: 'A54.margin-of-the-supplying-department',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [from, to] = pickPair(rng);
    const m = rng.pick([20, 25, 30, 40, 50]);
    // Shares of sales and transfers that leave the usual slips in whole numbers.
    const [a, b] = rng.pick([[4, 1], [3, 1], [3, 2], [2, 1], [5, 1]] as const);
    const unit = rng.step(20_000, 60_000, 2000);
    const [sales, sent] = [a * unit * 2, b * unit * 2];
    const gross = ((sales + sent) * m) / 100;
    const tidy = (x: number) => Math.round(x * 100) / 100;
    if (gross >= sales) return null;
    return {
      text: `The ${from} department sold goods for ${rupees(sales)} to customers and passed goods for ${rupees(sent)} to the ${to} department at its normal selling price. Its gross profit was ${rupees(gross)}. Which rate is used to find the unrealised profit in ${from} goods that ${to} still holds?`,
      conventions: ['The rate is to be applied to the transfer price. Other rates are shown to two decimals.'],
      hints: ['On which sums was the gross profit earned?'],
      working: [
        { title: 'Sales and transfers', text: `${rupees(sales)} + ${rupees(sent)} = ${rupees(sales + sent)}` },
        { title: 'Margin', text: `${rupees(gross)} ÷ ${rupees(sales + sent)} = ${m}%` },
      ],
      explanation: 'The gross profit was earned on all goods that left the department, whether a customer or another department took them.',
      answer: m,
      errors: [
        err(tidy((gross * 100) / sales), 'Divided by the sales to customers alone.', 'A part of the gross profit comes from the transfers.', true),
        err(tidy((gross * 100) / (sales + sent - gross)), 'Found the rate on cost.', 'The stock stands at the transfer price, so the rate must be on that price.'),
        err(tidy((gross * 100) / (sales + 2 * sent)), 'Counted the transfers twice.', 'They are added to the sales once.'),
        err(tidy((gross * 100 * sent) / (sales + sent) ** 2), 'Took only the part of the gross profit that belongs to the transfers.', 'That part would have to be divided by the transfers alone.'),
        err(tidy((gross * 100) / (sales + gross)), 'Added the gross profit to the sales in place of the transfers.', 'What is needed is the price of all goods that left.'),
      ],
    };
  },
  check(q) {
    const [sales, sent, gross] = amounts(q) as [number, number, number];
    return (gross * 100) / (sent + sales);
  },
});

const reserve = figureTemplate({
  id: 'A54.reserve-on-closing-stock',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [from, to] = pickPair(rng);
    const [m, other] = [rng.pick([20, 25, 30, 40]), rng.pick([15, 18, 35, 45])];
    const [sales, sent] = [rng.step(2_00_000, 5_00_000, 10_000), rng.step(60_000, 1_80_000, 10_000)];
    const gross = ((sales + sent) * m) / 100;
    const part = rng.pick([60, 70, 75, 80]);
    const stock = rng.step(20_000, 80_000, 2000);
    const goods = (stock * part) / 100;
    const answer = (goods * m) / 100;
    if (!whole(answer)) return null;
    return {
      text: `The ${from} department sells to customers and supplies the ${to} department at the same prices. In the year its sales were ${rupees(sales)}, its transfers to ${to} ${rupees(sent)} and its gross profit ${rupees(gross)}. ${to} earned a gross profit of ${other}% on its own sales. The closing stock of ${to} is ${rupees(stock)}, of which ${part}% is material from ${from} and the rest is wages. What reserve for unrealised profit is needed?`,
      hints: ['First the margin of the department that set the price. Then the part of the stock that carries it.'],
      working: [
        { title: `Margin of ${from}`, text: `${rupees(gross)} ÷ (${rupees(sales)} + ${rupees(sent)}) = ${m}%` },
        { title: 'Material in the stock', text: `${rupees(stock)} × ${part}% = ${rupees(goods)}` },
        { title: 'Reserve', text: `${rupees(goods)} × ${m}% = ${rupees(answer)}` },
      ],
      explanation: `${from} put the profit into the price, so its margin counts. The wages were paid to outsiders and have no internal profit in them.`,
      answer,
      errors: wholes([
        err((stock * m) / 100, 'Took the margin on the whole stock.', 'The wages in it carry no internal profit.', true),
        err((goods * other) / 100, `Used the margin of ${to}.`, `The goods were priced by ${from}.`),
        err(Math.round((goods * gross) / sales), `Divided the gross profit by the sales of ${from} to customers alone, and rounded to the nearest rupee.`, 'It was earned on the transfers as well.'),
        err(Math.round((goods * m) / (100 + m)), 'Took the margin as a rate on cost, and rounded to the nearest rupee.', 'It was found on the selling price, and the stock stands at that price.'),
      ]),
    };
  },
  check(q) {
    const [sales, sent, gross, stock] = amounts(q) as [number, number, number, number];
    return ((stock * (percents(q)[1] as number)) / 100) * (gross / (sales + sent));
  },
});

const change = figureTemplate({
  id: 'A54.effect-of-two-reserves-on-profit',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [from, to] = pickPair(rng);
    const [last, now] = [rng.pick([15, 20, 25, 30]), rng.pick([20, 25, 30, 40])];
    const [open, close] = [rng.step(12_000, 50_000, 1000), rng.step(24_000, 80_000, 1000)];
    const [r0, r1] = [(open * last) / 100, (close * now) / 100];
    const answer = r1 - r0;
    if (last === now || answer < 1500) return null;
    return {
      text: `The ${from} department supplies the ${to} department at selling price. ${from} goods in the stock of ${to} were ${rupees(open)} on 1 April 2026 and ${rupees(close)} on 31 March 2027. The gross profit of ${from} was ${last}% of its selling price in the year before, and ${now}% in this year. By how much do the entries for unrealised profit lower the profit of the whole business for the year ended 31 March 2027?`,
      conventions: ['The opening stock was priced in the year before, and the closing stock in this year.'],
      hints: ['Each stock has the margin of the year in which it was priced.'],
      working: [
        { title: 'On the closing stock, charged', text: `${rupees(close)} × ${now}% = ${rupees(r1)}` },
        { title: 'On the opening stock, credited', text: `${rupees(open)} × ${last}% = ${rupees(r0)}` },
        { title: 'Net effect', text: `${rupees(r1)} − ${rupees(r0)} = ${rupees(answer)}` },
      ],
      explanation: 'The reserve made last year is no longer needed, because those goods have been sold. Only the increase is a burden on this year.',
      answer,
      errors: wholes([
        err(((close - open) * now) / 100, 'Used this year’s margin for both stocks.', 'The opening stock was priced at last year’s margin.', true),
        err(r1, 'Left out the release of last year’s reserve.', 'The profit in the opening stock has been earned this year.'),
        err(r0 + r1, 'Charged both reserves.', 'The one on the opening stock is credited.'),
        err(((close - open) * last) / 100, 'Used last year’s margin for both stocks.', 'The closing stock was priced at this year’s margin.'),
        err(Math.abs((close * last) / 100 - (open * now) / 100), 'Exchanged the two margins.', 'Each stock goes with the year in which it was priced.'),
      ]),
    };
  },
  check(q) {
    const [open, close] = amounts(q) as [number, number];
    const [last, now] = percents(q) as [number, number];
    return (close * now - open * last) / 100;
  },
});

const chain = figureTemplate({
  id: 'A54.unrealised-profit-in-a-chain',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b, c] = pickChain(rng);
    const [p, r] = [rng.pick([20, 25, 50]), rng.pick([10, 20, 25, 60])];
    const [middle, end] = [(100 + p) * rng.step(80, 260, 20), (100 + p) * (100 + r) * rng.int(2, 8) * (rng.bool() ? 1 : 0.5)];
    const beforeB = (end * 100) / (100 + r);
    const [own, inner, first] = [end - beforeB, (beforeB * p) / (100 + p), (middle * p) / (100 + p)];
    const answer = own + inner + first;
    if (p === r || !whole(own, inner, first, end)) return null;
    return {
      text: `${a} passes goods to ${b} at cost plus ${p}%. ${b} passes some of them on, just as they are, to ${c} at its own cost plus ${r}%. On 31 March 2027 the stock of ${b} includes goods from ${a} at ${rupees(middle)}, and the stock of ${c} includes such goods from ${b} at ${rupees(end)}. What is the total unrealised profit?`,
      conventions: [`The cost of a department is what it paid to the department before it.`],
      hints: [`Goods held by ${c} carry the profit of two departments.`],
      working: [
        { title: `Profit of ${b} in the stock of ${c}`, text: `${rupees(end)} × ${r} ÷ ${100 + r} = ${rupees(own)}` },
        { title: `Profit of ${a} in the same goods`, text: `(${rupees(end)} − ${rupees(own)}) × ${p} ÷ ${100 + p} = ${rupees(inner)}` },
        { title: `Profit of ${a} in the stock of ${b}`, text: `${rupees(middle)} × ${p} ÷ ${100 + p} = ${rupees(first)}` },
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: 'Peel the price back step by step. What the first department paid outsiders is the only cost to the business.',
      answer,
      errors: wholes([
        err(own + first, `Left out the profit of ${a} in the stock of ${c}.`, `${b} had bought these goods above cost.`, true),
        err(own + inner, `Left out the stock of ${b}.`, `${a} has counted a profit on these goods too.`),
        err(Math.round((end * p) / (100 + p)) + own + first, `Took the profit of ${a} on the price paid by ${c}, to the nearest rupee.`, `It has to be found on what ${b} had paid.`),
        err((end * r) / 100 + (beforeB * p) / 100 + (middle * p) / 100, 'Took the percentages on the transfer prices.', 'They are percentages of cost.'),
        err(own, `Counted only the last step, from ${b} to ${c}.`, 'There are three parts of unrealised profit here.'),
      ]),
    };
  },
  check(q) {
    const [p, r] = percents(q) as [number, number];
    const [middle, end] = amounts(q) as [number, number];
    // What the goods cost the business, taken from what they stand at.
    return middle + end - middle / (1 + p / 100) - end / (1 + r / 100) / (1 + p / 100);
  },
});

// ---------------------------------------------------------------- c6: one rate for all departments

const U = { open: 'Opening stock (units)', bought: 'Purchases (units)', sold: 'Sales (units)', price: 'Selling price of a unit (₹)' } as const;
interface Lot { names: [string, string, string]; g: number; price: number[]; bought: number[]; open: number[]; sold: number[]; close: number[]; cost: number }
function pickLot(rng: Rng): Lot | null {
  const names = pickThree(rng);
  const g = rng.pick([20, 25, 40]);
  const price = rng.shuffle([rng.step(40, 80, 20), rng.step(100, 140, 20), rng.step(160, 240, 20)]);
  const bought = names.map(() => rng.step(400, 1200, 100));
  const open = names.map(() => rng.step(40, 160, 10));
  const close = names.map(() => rng.step(40, 180, 10));
  const sold = names.map((_, i) => (bought[i] as number) + (open[i] as number) - (close[i] as number));
  const cost = (total(bought.map((x, i) => x * (price[i] as number))) * (100 - g)) / 100;
  if (open.some((x, i) => x === close[i]) || total(bought) === 0 || !price.every((x) => whole((x * (100 - g)) / 100))) return null;
  return { names, g, price, bought, open, sold, close, cost };
}
const lotTable = (l: Lot): Table => columns(l.names, [[U.open, l.open], [U.bought, l.bought], [U.sold, l.sold], [U.price, l.price]]);
const lotOf = (q: McqQuestion) => {
  const [open, bought, sold, price] = [U.open, U.bought, U.sold, U.price].map((x) => row(q, x)) as [number[], number[], number[], number[]];
  return { open, bought, sold, price, costShare: (amounts(q)[0] as number) / total(bought.map((x, i) => x * (price[i] as number))) };
};

const unitCost = figureTemplate({
  id: 'A54.cost-of-a-unit-at-one-gross-profit-rate',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const l = pickLot(rng);
    if (l === null) return null;
    const at = rng.int(0, 2);
    const s = l.price[at] as number;
    const value = total(l.bought.map((x, i) => x * (l.price[i] as number)));
    const answer = (s * (100 - l.g)) / 100;
    const soldValue = total(l.sold.map((x, i) => x * (l.price[i] as number)));
    return {
      text: `${pickOffice(rng)} bought goods for its three departments for ${rupees(l.cost)} in all. The rate of gross profit on sales is the same in each department. What does one unit of the ${l.names[at]} department cost?`,
      tables: [lotTable(l)],
      hints: ['What would the goods bought have brought if all of them had been sold?'],
      working: [
        { title: 'Goods bought, at selling price', text: rupees(value) },
        { title: 'Rate of gross profit', text: `(${rupees(value)} − ${rupees(l.cost)}) ÷ ${rupees(value)} = ${l.g}%` },
        { title: 'Cost of a unit', text: `${rupees(s)} × ${100 - l.g}% = ${rupees(answer)}` },
      ],
      explanation: 'Cost and sales value must be for the same goods. The cost of purchases is known, so the units bought are valued at selling price.',
      answer,
      errors: [
        err(Math.round(l.cost / total(l.bought)), 'Took the average cost of all units, to the nearest rupee.', 'Dear and cheap goods do not cost the same.', true),
        err(Math.round((s * 100) / (100 + l.g)), `Took ${l.g}% as a rate on cost, to the nearest rupee.`, 'The rate was found on the selling price.'),
        err(Math.round((s * l.cost) / soldValue), 'Compared the cost of purchases with the sales of the year, to the nearest rupee.', 'The units sold are not the units bought.'),
        err((s * l.g) / 100, 'Gave the gross profit on a unit.', 'The question asks for the cost.'),
      ],
    };
  },
  check(q) {
    const l = lotOf(q);
    return (l.price[column(q, /unit of the (\w+) department/)] as number) * l.costShare;
  },
});

const unitStock = figureTemplate({
  id: 'A54.closing-stock-at-one-gross-profit-rate',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const l = pickLot(rng);
    if (l === null) return null;
    const at = rng.int(0, 2);
    const [s, left, first] = [l.price[at], l.close[at], l.open[at]] as [number, number, number];
    const value = total(l.bought.map((x, i) => x * (l.price[i] as number)));
    const each = (s * (100 - l.g)) / 100;
    const answer = left * each;
    const average = Math.round(l.cost / total(l.bought));
    return {
      text: `${pickOffice(rng)} bought goods for its three departments for ${rupees(l.cost)} in all. The rate of gross profit on sales is the same in each department. What is the closing stock of the ${l.names[at]} department worth at cost?`,
      tables: [lotTable(l)],
      conventions: ['Prices and costs of a unit were the same in the year before.'],
      hints: ['Find the units left, the common rate, and the cost of a unit.'],
      working: [
        { title: 'Units left', text: `${n(first)} + ${n(l.bought[at] as number)} − ${n(l.sold[at] as number)} = ${n(left)}` },
        { title: 'Rate of gross profit', text: `(${rupees(value)} − ${rupees(l.cost)}) ÷ ${rupees(value)} = ${l.g}%` },
        { title: 'Cost of a unit', text: `${rupees(s)} × ${100 - l.g}% = ${rupees(each)}` },
        { title: 'Closing stock', text: `${n(left)} × ${rupees(each)} = ${rupees(answer)}` },
      ],
      explanation: 'The total cost is known only for the purchases, so the common rate is found by valuing the units bought at selling price.',
      answer,
      errors: [
        err(left * s, 'Valued the units at selling price.', 'Stock stands at cost.', true),
        err(left * average, 'Used the average cost of all units, to the nearest rupee.', 'Dear and cheap goods do not cost the same.'),
        err(first * each, 'Valued the opening stock.', 'The question asks for the units left at the end.'),
        err(Math.round((left * s * 100) / (100 + l.g)), `Took ${l.g}% as a rate on cost, to the nearest rupee.`, 'The rate was found on the selling price.'),
        err(((l.bought[at] as number) - (l.sold[at] as number)) * each, 'Left out the opening stock.', 'The units on hand at the start could be sold as well.'),
      ],
    };
  },
  check(q) {
    const l = lotOf(q);
    const i = column(q, /stock of the (\w+) department/);
    return ((l.open[i] as number) + (l.bought[i] as number) - (l.sold[i] as number)) * (l.price[i] as number) * l.costShare;
  },
});

// ---------------------------------------------------------------- c7: commission and partners

const commission = figureTemplate({
  id: 'A54.commission-on-profit-after-commission',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [from, to] = pickPair(rng);
    const r = rng.pick([5, 10, 20, 25]);
    const p = rng.pick([20, 25, 50]);
    const held = (100 + p) * rng.step(100, 400, 20);
    const inside = (held * p) / (100 + p);
    const answer = r * rng.step(400, 1600, 20);
    const right = (answer * (100 + r)) / r;
    const profit = right + inside;
    if (!whole(profit) || profit < 30_000) return null;
    return {
      text: `The ${from} department made a profit of ${rupees(profit)} before the commission of its manager. It supplies the ${to} department at cost plus ${p}%, and ${to} still holds such goods at ${rupees(held)}. The manager of ${from} gets ${r}% of the correct profit that is left **after** charging the commission. What is the commission?`,
      hints: ['Take out the unrealised profit. Then think of the profit after commission as 100 parts.'],
      working: [
        { title: 'Unrealised profit', text: `${rupees(held)} × ${p} ÷ ${100 + p} = ${rupees(inside)}` },
        { title: 'Correct profit before commission', text: `${rupees(profit)} − ${rupees(inside)} = ${rupees(right)}` },
        { title: 'Commission', text: `${rupees(right)} × ${r} ÷ ${100 + r} = ${rupees(answer)}` },
      ],
      explanation: `Profit after commission is 100 parts and the commission is ${r} parts, so the profit before it is ${100 + r} parts.`,
      answer,
      errors: [
        err((right * r) / 100, `Took ${r}% of the profit before commission.`, 'The rate is on what is left after the commission.', true),
        err(Math.round((profit * r) / (100 + r)), 'Left the unrealised profit in, and rounded to the nearest rupee.', 'The manager is not paid for a profit that has not been earned.'),
        err(Math.round((profit * r) / 100), `Took ${r}% of the profit as it was shown, to the nearest rupee.`, 'The unrealised profit comes out first, and the rate is on the profit after commission.'),
        err(Math.round(((profit - (held * p) / 100) * r) / (100 + r)), `Took the unrealised profit as ${p}% of the transfer price, and rounded to the nearest rupee.`, 'It is a percentage of cost.'),
        err(Math.round((right * r) / (100 - r)), `Divided by ${100 - r} parts, and rounded to the nearest rupee.`, `The profit before commission is ${100 + r} parts.`),
      ],
    };
  },
  check(q) {
    const [profit, held] = amounts(q) as [number, number];
    const [p, r] = percents(q) as [number, number];
    const right = profit - (held - held / (1 + p / 100));
    return right - right / (1 + r / 100);
  },
});

const restated = figureTemplate({
  id: 'A54.correct-profit-after-commission',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [from, to] = pickPair(rng);
    const p = rng.pick([20, 25, 50]);
    const held = (100 + p) * rng.step(100, 400, 20);
    const inside = (held * p) / (100 + p);
    const before = rng.step(30_000, 90_000, 1000);
    const shown = (before * 90) / 100;
    const answer = ((before - inside) * 90) / 100;
    if (!whole(shown, answer, inside) || inside > before / 2) return null;
    return {
      text: `The books show a profit of ${rupees(shown)} for the ${from} department, **after** a commission to its manager of 10% on the profit before commission. It was then found that the closing stock of the ${to} department includes goods from ${from} at ${rupees(held)}, the transfer price, which is cost plus ${p}%. No reserve had been made. What is the correct profit of ${from} after the manager’s commission?`,
      hints: ['Bring the profit back to what it was before commission. Correct it, and work the commission out again.'],
      working: [
        { title: 'Profit before commission', text: `${rupees(shown)} × 100 ÷ 90 = ${rupees(before)}` },
        { title: 'Unrealised profit', text: `${rupees(held)} × ${p} ÷ ${100 + p} = ${rupees(inside)}` },
        { title: 'Correct profit before commission', text: `${rupees(before)} − ${rupees(inside)} = ${rupees(before - inside)}` },
        { title: 'After 10% commission', text: `${rupees(before - inside)} × 90% = ${rupees(answer)}` },
      ],
      explanation: 'With a lower profit the commission is lower too, so the profit after commission falls by only 90% of the unrealised profit.',
      answer,
      errors: wholes([
        err(shown - inside, 'Deducted the whole unrealised profit from the profit shown.', 'The commission has to be worked out again on the lower profit.', true),
        err(((shown - inside) * 90) / 100, 'Charged a second commission on the profit shown.', 'The profit shown already bears a commission. It has to be added back first.'),
        err(before - inside, 'Stopped at the profit before commission.', 'The new commission has still to be charged.'),
        err(((before - (held * p) / 100) * 90) / 100, `Took the unrealised profit as ${p}% of the transfer price.`, 'It is a percentage of cost.'),
        err(((shown * 1.1 - inside) * 90) / 100, 'Added 10% to the profit shown to bring back the commission.', 'The profit shown is 90 parts out of 100.'),
      ]),
    };
  },
  check(q) {
    const [shown, held] = amounts(q) as [number, number];
    const p = Number(/cost plus (\d+)%/.exec(q.prompt.text)?.[1]);
    return shown - 0.9 * (held - (held * 100) / (100 + p));
  },
});

const partner = figureTemplate({
  id: 'A54.share-of-a-partner-in-charge',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const names = pickThree(rng);
    const own = rng.pick([60, 70, 75, 80]);
    const profits = names.map(() => rng.step(20_000, 80_000, 1000)) as [number, number, number];
    const ratio = rng.pick([[2, 1, 1], [3, 2, 1], [2, 2, 1], [5, 3, 2]] as const);
    const held = rng.step(2000, 9000, 500);
    const at = rng.int(0, 2);
    const [mine, k] = [profits[at], ratio[at]] as [number, number];
    const rest = (total(profits) * (100 - own)) / 100;
    const all = total(ratio);
    const part = (x: number) => (x * k) / all;
    const answer = (mine * own) / 100 + part(rest - held);
    const who = ['Partner P', 'Partner Q', 'Partner R'][at] as string;
    if (!whole(answer, rest, part(rest - held)) || rest - held < 5000) return null;
    return {
      text: `Partners P, Q and R each run a department: P ${names[0]}, Q ${names[1]} and R ${names[2]}. Each partner first gets ${own}% of the profit of the department that this partner runs. The rest, less a reserve of ${rupees(held)} for unrealised profit, is shared by P, Q and R as ${ratio.join(':')}. What is the total share of ${who}?`,
      tables: [columns(names, [['Profit of the department (₹)', profits]])],
      conventions: ['The first shares are worked out on the departmental profits as shown.'],
      hints: ['Two steps: the partner’s own department, then what is left of all three.'],
      working: [
        { title: 'Own department', text: `${rupees(mine)} × ${own}% = ${rupees((mine * own) / 100)}` },
        { title: 'Left to be shared', text: `${rupees(total(profits))} × ${100 - own}% − ${rupees(held)} = ${rupees(rest - held)}` },
        { title: `Share of ${who}`, text: `${rupees(rest - held)} × ${k} ÷ ${all} = ${rupees(part(rest - held))}` },
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: 'The reserve lowers what is left for all partners, because the profit of the business is lower by it.',
      answer,
      errors: wholes([
        err((mine * own) / 100 + part(rest), 'Left out the reserve.', 'A profit that is not yet earned cannot be shared.', true),
        err((mine * own) / 100 + part((mine * (100 - own)) / 100), 'Shared out only the rest of the partner’s own department.', 'The rest of all three departments is shared.'),
        err((mine * own) / 100, 'Stopped after the first share.', 'The partner has a part in what is left as well.'),
        err((mine * own) / 100 + Math.round((rest - held) / 3), 'Shared the rest equally, to the nearest rupee.', 'The agreed ratio is given.'),
        err(part(total(profits) - held), 'Shared the whole profit in the ratio.', 'Each partner first gets a part of the profit of one department.'),
      ]),
    };
  },
  check(q) {
    const profits = row(q, 'Profit of the department (₹)');
    const own = (percents(q)[0] as number) / 100;
    const ratio = (/shared by P, Q and R as ([\d:]+)/.exec(q.prompt.text)?.[1] ?? '').split(':').map(Number);
    const i = ['P', 'Q', 'R'].indexOf(/share of Partner (\w)/.exec(q.prompt.text)?.[1] ?? '');
    return (profits[i] as number) * own + ((total(profits) * (1 - own) - (amounts(q)[0] as number)) * (ratio[i] as number)) / total(ratio);
  },
});

export const figureTemplates: Template[] = [
  staffCosts, rent, power, grossProfit, netProfit, business, costOfTransfers, margin, reserve, change, chain, unitCost, unitStock, commission, restated, partner,
].map(twoMarks);
