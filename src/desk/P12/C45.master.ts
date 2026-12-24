/** C45.d3 and C45.d4: the chain of functional budgets for two products, and a master budget with its balance sheet. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { add, cap, grab, rupeeCheck, statement, unitCheck } from './C40.kit';
import { agrees, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('C45');

// ---------------------------------------------------------------- d3

const PAIRS = [['desks', 'shelves'], ['gates', 'grilles'], ['drums', 'tanks'], ['crates', 'cases'], ['tables', 'racks'], ['stools', 'benches']] as const;

const hoursOf = (h: number) => `${h} ${h === 1 ? 'hour' : 'hours'}`;

function buildChain(rng: Rng): DeskSheet | null {
  const names = rng.pick(PAIRS);
  const make = () => {
    const sales = rng.step(2000, 7000, 200);
    const open = rng.step(200, 900, 100);
    const close = rng.step(200, 900, 100);
    return { sales, open, close, units: sales + close - open, kg: rng.int(2, 5), hours: rng.int(1, 4) };
  };
  const [x, y] = [make(), make()];
  if (x.open === x.close || y.open === y.close || x.kg === y.kg) return null;
  const good = x.units * x.kg + y.units * y.kg;
  // A loss that leaves whole kilograms; 20% always does, as the units are in hundreds.
  const loss = rng.pick([4, 5, 10, 20].filter((l) => (good * 100) % (100 - l) === 0));
  const use = (good * 100) / (100 - loss);
  const [openKg, closeKg] = [rng.step(1000, 6000, 200), rng.step(1000, 6000, 200)];
  const buy = use + closeKg - openKg;
  const price = rng.step(12, 60, 4);
  const need = x.units * x.hours + y.units * y.hours;
  const workers = Math.floor((need * rng.pick([0.85, 0.9, 0.95])) / 480);
  const normal = workers * 480;
  const extra = need - normal;
  const wage = rng.step(40, 90, 10);
  const wages = normal * wage + extra * wage * 1.5;
  if (openKg === closeKg || extra < 200 || workers < 5) return null;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${names[0]} and ${names[1]} from the same material. The plans for the next quarter are given below. ${loss}% of the material put into production is lost in cutting. The store holds ${num(openKg)} kg of material now and is to hold ${num(closeKg)} kg at the end of the quarter. A kilogram costs ${inr(price)}.\n\nThe firm has ${workers} workers, and each can give 480 hours in the quarter at ${inr(wage)} an hour. Hours beyond that are paid at one and a half times this wage.\n\nPrepare (a) the production budget in units, (b) the material usage and purchase budget, and (c) the labour budget. (d) Name two ways in which the firm could avoid the overtime.`,
      tables: [
        {
          head: ['Particulars', ...names.map(cap)],
          rows: [
            ['Units to be sold', num(x.sales), num(y.sales)],
            ['Finished units in stock now', num(x.open), num(y.open)],
            ['Finished units wanted at the end', num(x.close), num(y.close)],
            ['Material in one finished unit', `${x.kg} kg`, `${y.kg} kg`],
            ['Labour for one unit', hoursOf(x.hours), hoursOf(y.hours)],
          ],
        },
      ],
    },
    conventions: ['The loss is a percentage of the material put in. No finished units are rejected, and there is no work in progress.'],
    checkpoints: [
      unitCheck('first', `Units to be made: ${names[0]}`, x.units, 'Units to be sold + closing stock − opening stock.'),
      unitCheck('second', `Units to be made: ${names[1]}`, y.units, 'Units to be sold + closing stock − opening stock.'),
      { id: 'use', label: 'Material to be put into production', unit: 'plain', value: use, tolerance: 1, look: `Kilograms in the finished units of both products, divided by ${100 - loss}%.`, fromOwn: (own) => (((own.first ?? 0) * x.kg + (own.second ?? 0) * y.kg) * 100) / (100 - loss) },
      rupeeCheck('buy', 'Material to be bought', buy * price, 'Usage + closing stock − opening stock of material, at its price.', (own) => ((own.use ?? 0) + closeKg - openKg) * price),
      { id: 'hours', label: 'Labour hours needed', unit: 'plain', value: need, tolerance: 0, look: 'Units to be made × hours a unit, for both products.', fromOwn: (own) => (own.first ?? 0) * x.hours + (own.second ?? 0) * y.hours },
      rupeeCheck('wages', 'Wages for the quarter', wages, 'Normal hours at the wage, and the further hours at one and a half times the wage.', (own) => normal * wage + ((own.hours ?? 0) - normal) * wage * 1.5),
    ],
    answer: [
      {
        text: '**(a) Production budget**',
        tables: [
          statement('Units', names.map(cap), [
            ['To be sold', x.sales, y.sales],
            ['Add: closing stock', x.close, y.close],
            ['Less: opening stock', x.open, y.open],
            ['**To be made**', x.units, y.units],
          ]),
        ],
      },
      {
        text: `**(b) Material**\nIn the finished units: ${num(x.units)} × ${x.kg} + ${num(y.units)} × ${y.kg} = ${num(good)} kg.\nTo be put in: ${num(good)} ÷ ${100 - loss}% = ${num(use)} kg.\nTo be bought: ${num(use)} + ${num(closeKg)} − ${num(openKg)} = ${num(buy)} kg, at ${inr(price)} = ${inr(buy * price)}.`,
      },
      {
        text: `**(c) Labour**\nHours needed: ${num(x.units)} × ${x.hours} + ${num(y.units)} × ${y.hours} = ${num(need)}.\nNormal hours: ${workers} × 480 = ${num(normal)}, so ${num(extra)} hours are overtime.\nWages: ${num(normal)} × ${inr(wage)} + ${num(extra)} × ${inr(wage * 1.5)} = ${inr(wages)}.`,
      },
      { text: `**(d) Avoiding the overtime**\n1. Hold less finished stock at the end of the quarter, or make a part of it in a quiet month.\n2. Employ more people for the quarter: the ${num(extra)} hours are the work of ${Math.ceil(extra / 480) === 1 ? 'one more person' : `about ${Math.ceil(extra / 480)} more people`} (480 hours each). Buying some units from outside is another way.` },
    ],
    guide: [
      step(1, `Units to be made: ${num(x.units)} ${names[0]} and ${num(y.units)} ${names[1]}`),
      step(0.5, `Material in the finished units: ${num(good)} kg`),
      step(1, `Loss allowed for: ${num(use)} kg to be put in`),
      step(1, `Purchases of ${num(buy)} kg, or ${inr(buy * price)}`),
      step(1, `Labour hours needed: ${num(need)}`),
      step(1, `Overtime of ${num(extra)} hours beyond the ${num(normal)} normal hours`),
      step(0.5, `Wages of ${inr(wages)}`),
      step(1, 'Part (d): two sound ways, such as less closing stock, more workers, or units bought from outside'),
    ],
    watch: [
      'Material and labour follow the units to be made. Do not use the units to be sold.',
      `Divide by ${100 - loss}%. Adding ${loss}% to the finished weight gives too little.`,
      'Only the hours beyond the normal time are paid at the higher wage.',
    ],
  };
}

function verifyChain(s: DeskSheet): boolean {
  const col = (c: number) => {
    const f = (l: string) => figure(s, l, c);
    const cellNumber = (l: string) => Number(/\d+/.exec(s.prompt.tables?.[0]?.rows.find((r) => r[0] === l)?.[c] ?? '')?.[0]);
    return { units: f('Units to be sold') - f('Finished units in stock now') + f('Finished units wanted at the end'), kg: cellNumber('Material in one finished unit'), hours: cellNumber('Labour for one unit') };
  };
  const [x, y] = [col(1), col(2)];
  const use = Math.round((x.units * x.kg + y.units * y.kg) / (1 - grab(s, /(\d+)% of the material/) / 100));
  const hours = x.units * x.hours + y.units * y.hours;
  const wage = grab(s, /quarter at ₹ ([\d,]+) an hour/);
  const normal = grab(s, /has (\d+) workers/) * 480;
  return agrees(s, {
    first: x.units, second: y.units, use, hours,
    buy: (use - grab(s, /holds ([\d,]+) kg/) + grab(s, /to hold ([\d,]+) kg/)) * grab(s, /kilogram costs ₹ ([\d,]+)/),
    wages: hours * wage + ((hours - normal) * wage) / 2,
  });
}

// ---------------------------------------------------------------- d4

const GOODS = ['lamps', 'heaters', 'mixers', 'clocks', 'suitcases', 'bookcases'] as const;

function buildMaster(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const sold = rng.step(3000, 8000, 500);
  const [open, close] = [rng.step(200, 1000, 100), rng.step(300, 1500, 100)];
  const made = sold + close - open;
  const [material, labour, variable] = [rng.step(60, 140, 10), rng.step(40, 100, 10), rng.step(10, 30, 5)];
  const each = rng.step(20, 60, 5);
  const fixed = made * each;
  const cost = material + labour + variable + each;
  const price = Math.round((cost * rng.pick([1.3, 1.35, 1.4])) / 10) * 10;
  const selling = Math.round((sold * (price - cost) * rng.pick([0.4, 0.5, 0.6])) / 5000) * 5000;
  const profit = sold * (price - cost) - selling;
  const dep = Math.round((fixed * rng.pick([0.2, 0.25, 0.3])) / 5000) * 5000;
  const buys = made * material;
  const [debtors, debtorsEnd] = [rng.step(100, 400, 10) * 1000, Math.round((sold * price * rng.pick([0.15, 0.2, 0.25])) / 10_000) * 10_000];
  const [creditors, creditorsEnd] = [rng.step(50, 200, 10) * 1000, Math.round((buys * rng.pick([0.2, 0.25, 0.3])) / 10_000) * 10_000];
  const [assets, machine] = [rng.step(600, 1500, 50) * 1000, rng.step(100, 300, 20) * 1000];
  const dividend = Math.round((profit * rng.pick([0.2, 0.3])) / 5000) * 5000;
  const cash = rng.step(100, 300, 10) * 1000;
  const capital = Math.floor((assets + open * cost + debtors + cash - creditors) / 200_000) * 200_000;
  const reserves = assets + open * cost + debtors + cash - creditors - capital;
  const received = debtors + sold * price - debtorsEnd;
  const paid = creditors + buys - creditorsEnd;
  const works = made * (labour + variable) + fixed - dep;
  const cashEnd = cash + received - paid - works - selling - machine - dividend;
  const total = assets + machine - dep + close * cost + debtorsEnd + cashEnd;
  if (open === close || dep < 5000 || dividend < 5000 || profit < 50_000 || reserves < 20_000 || cashEnd < 20_000 || cashEnd === cash) return null;

  return {
    prompt: {
      text: `The functional budgets of ${pickFirm(rng)}, which makes ${goods}, are ready for the next half-year. Sales: ${num(sold)} units at ${inr(price)}. Closing stock: ${num(close)} finished units. Costs of a unit: material ${inr(material)}, labour ${inr(labour)}, variable overheads ${inr(variable)}. Fixed works overheads: ${inr(fixed)}, which include depreciation of ${inr(dep)}. Selling and office costs: ${inr(selling)}. A machine for ${inr(machine)} will be bought and paid for at the end of the half-year, and a dividend of ${inr(dividend)} will be paid. At the end debtors will be ${inr(debtorsEnd)} and creditors for material ${inr(creditorsEnd)}.\n\nThe balance sheet at the start is given below. The opening stock is ${num(open)} finished units.\n\nPrepare the **master budget**: (a) the budgeted works cost of a unit and the budgeted income statement, (b) the budgeted cash account, and (c) the budgeted balance sheet at the end.`,
      tables: [
        {
          caption: 'Balance sheet at the start',
          head: ['Item', 'Amount'],
          rows: [
            ['Fixed assets, net', inr(assets)], ['Finished goods', inr(open * cost)], ['Debtors', inr(debtors)], ['Cash', inr(cash)],
            ['Share capital', inr(capital)], ['Reserves', inr(reserves)], ['Creditors for material', inr(creditors)],
          ],
        },
      ],
    },
    conventions: [
      'Finished goods are valued at budgeted works cost, with fixed works overheads spread over the units made. The opening stock stands at the same cost a unit.',
      'Material is bought as it is used, so no material is in stock. Wages, overheads, selling and office costs are paid in the half-year itself.',
      'The new machine is not depreciated in this half-year. Tax is ignored.',
    ],
    checkpoints: [
      unitCheck('made', 'Units to be made', made, 'Sales + closing stock − opening stock.'),
      rupeeCheck('cost', 'Works cost of a unit', cost, 'Material, labour and variable overheads, with the fixed works overheads ÷ units made.', (own) => material + labour + variable + fixed / (own.made || 1), 0.01),
      rupeeCheck('profit', 'Budgeted profit', profit, 'Units sold × (price − works cost) − selling and office costs.', (own) => sold * (price - (own.cost ?? 0)) - selling),
      rupeeCheck('cash', 'Closing cash', cashEnd, 'Opening cash + receipts from debtors − all payments. Depreciation is not a payment.', (own) => cashEnd + (made - (own.made ?? made)) * (material + labour + variable)),
      rupeeCheck('total', 'Total of the budgeted balance sheet', total, 'Fixed assets, finished goods, debtors and cash at the end.', (own) => assets + machine - dep + close * (own.cost ?? 0) + debtorsEnd + (own.cash ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Works cost and income statement**\nUnits to be made: ${num(sold)} + ${num(close)} − ${num(open)} = ${num(made)}. Fixed works overheads: ${inr(fixed)} ÷ ${num(made)} = ${inr(each)} a unit. Works cost: ${inr(material)} + ${inr(labour)} + ${inr(variable)} + ${inr(each)} = ${inr(cost)}.`,
        tables: [
          statement('Budgeted income statement', ['Working', '₹'], [
            ['Sales', `${num(sold)} × ${inr(price)}`, sold * price],
            ['Less: works cost of sales', `${num(sold)} × ${inr(cost)}`, sold * cost],
            ['Less: selling and office costs', null, selling],
            ['**Budgeted profit**', null, profit],
          ]),
        ],
      },
      {
        text: '**(b) Budgeted cash account**',
        tables: [
          statement('Cash', ['Working', '₹'], [
            ['Opening cash', null, cash],
            ['Add: from customers', `${num(debtors)} + ${num(sold * price)} − ${num(debtorsEnd)}`, received],
            ['Less: to suppliers', `${num(creditors)} + ${num(buys)} − ${num(creditorsEnd)}`, paid],
            ['Less: wages and variable overheads', `${num(made)} × ${inr(labour + variable)}`, made * (labour + variable)],
            ['Less: fixed works overheads', `${num(fixed)} − ${num(dep)}`, fixed - dep],
            ['Less: selling and office costs', null, selling],
            ['Less: machine and dividend', `${num(machine)} + ${num(dividend)}`, machine + dividend],
            ['**Closing cash**', null, cashEnd],
          ]),
        ],
      },
      {
        text: '**(c) Budgeted balance sheet**',
        tables: [
          statement('At the end of the half-year', ['Working', '₹'], [
            ['Fixed assets, net', `${num(assets)} + ${num(machine)} − ${num(dep)}`, assets + machine - dep],
            ['Finished goods', `${num(close)} × ${inr(cost)}`, close * cost],
            ['Debtors', null, debtorsEnd],
            ['Cash', null, cashEnd],
            ['**Total assets**', null, total],
            ['Share capital', null, capital],
            ['Reserves', `${num(reserves)} + ${num(profit)} − ${num(dividend)}`, reserves + profit - dividend],
            ['Creditors for material', null, creditorsEnd],
            ['**Total capital and liabilities**', null, capital + reserves + profit - dividend + creditorsEnd],
          ]),
        ],
      },
    ],
    guide: [
      step(0.5, `Units to be made: ${num(made)}`),
      step(0.5, `Works cost of ${inr(cost)} a unit`),
      step(1, `Income statement with a profit of ${inr(profit)}`),
      step(1, `Receipts from customers: ${inr(received)}`),
      step(1, `Payments to suppliers: ${inr(paid)}`),
      step(1, `Other payments without depreciation, and closing cash of ${inr(cashEnd)}`),
      step(1, `Assets with finished goods at ${inr(close * cost)} and fixed assets at ${inr(assets + machine - dep)}`),
      step(1, `Reserves of ${inr(reserves + profit - dividend)}, and both totals at ${inr(total)}`),
    ],
    watch: [
      'Fixed overheads are spread over the units made, and not over the units sold.',
      'Depreciation stands in the works cost and in the balance sheet, but never in the cash account.',
      'Selling and office costs do not belong in the value of stock.',
      'If the two sides differ, halve the difference and look for this figure on the wrong side.',
    ],
  };
}

function verifyMaster(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const f = (l: string) => figure(s, l);
  const [sold, price, close, open] = [g(/Sales: ([\d,]+) units/), g(/units at ₹ ([\d,]+)\./), g(/Closing stock: ([\d,]+) finished/), g(/opening stock is ([\d,]+) finished/)];
  const [m, l, v, fixed, dep] = [g(/material ₹ ([\d,]+), labour/), g(/labour ₹ ([\d,]+),/), g(/variable overheads ₹ ([\d,]+)/), g(/works overheads: ₹ ([\d,]+)/), g(/depreciation of ₹ ([\d,]+)/)];
  const [selling, machine, dividend] = [g(/office costs: ₹ ([\d,]+)/), g(/machine for ₹ ([\d,]+)/), g(/dividend of ₹ ([\d,]+)/)];
  const [debtors, creditors] = [g(/debtors will be ₹ ([\d,]+)/), g(/creditors for material ₹ ([\d,]+)/)];
  const made = sold - open + close;
  const cost = m + l + v + fixed / made;
  const profit = sold * price - sold * cost - selling;
  const reserves = f('Reserves') + profit - dividend;
  // Cash as the balancing figure, and not from receipts and payments.
  const total = f('Share capital') + reserves + creditors;
  const cash = total - (f('Fixed assets, net') + machine - dep) - close * cost - debtors;
  const start = f('Fixed assets, net') + f('Finished goods') + f('Debtors') + f('Cash') - add([f('Share capital'), f('Reserves'), f('Creditors for material')]);
  return start === 0 && f('Finished goods') === open * cost && agrees(s, { made, cost, profit, cash, total });
}

export const chainUnit = unitOf(3, 'Two products down the chain', 'Production, material and labour budgets with losses, stocks and overtime', { build: buildChain, verify: verifyChain });
export const masterUnit = unitOf(4, 'A master budget', 'Budgeted income statement, cash account and balance sheet from the functional budgets', { build: buildMaster, verify: verifyMaster });
