/** C28.d1 and C28.d2: production and material purchase budgets for two products, and production and labour budgets by month. */
import { productionPlan, toSupply } from '@/engine/costing/budget';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';
import { grab, rate, rupeeCheck, statement, unitCheck } from './C22.kit';

const unitOf = unitsFor('C28');
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
type Two = [number, number];

// ---------------------------------------------------------------- d1

/** Neutral names: a paint or oil firm would not make stoves. */
const MAKERS = ['Sahyadri Products', 'Tapti Industries', 'Chambal Works', 'Kutch Enterprises', 'Bhavani Works', 'Vaigai Makers'] as const;
const GOODS = [
  ['Chair', 'Swing', 'Cane', 'Polish'], ['Stove', 'Oven', 'Iron', 'Enamel'], ['Gate', 'Grille', 'Steel', 'Primer'],
  ['Tub', 'Tank', 'Plastic', 'Pigment'], ['Mat', 'Rug', 'Jute', 'Dye'], ['Trunk', 'Cot', 'Sheet metal', 'Paint'],
] as const;

function buildPurchases(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const firm = rng.pick(MAKERS);
  const products = [goods[0], goods[1]] as const;
  const materials = [goods[2], goods[3]] as const;
  const two = (f: () => number): Two => [f(), f()];
  const sales = two(() => 100 * rng.int(30, 90));
  const [fo, fc] = [two(() => 100 * rng.int(3, 12)), two(() => 100 * rng.int(3, 12))];
  /** Kilograms of each material in one unit of each product. */
  const need: [Two, Two] = [[rng.int(3, 6), rng.int(1, 2)], [rng.int(2, 8), rng.int(1, 3)]];
  const [mo, mc] = [two(() => 100 * rng.int(20, 60)), two(() => 100 * rng.int(10, 30))];
  const cost: Two = [rng.int(20, 70), rng.int(80, 160)];
  if ([0, 1].some((i) => fo[i] === fc[i] || mo[i] === mc[i]) || need[0][0] === need[1][0]) return null;
  const made = [0, 1].map((i) => toSupply(sales[i] as number, fo[i] as number, fc[i] as number)) as Two;
  const uses = [0, 1].map((m) => [0, 1].map((p) => (made[p] as number) * ((need[p] as Two)[m] as number)) as Two) as [Two, Two];
  const used = uses.map(sum) as Two;
  const buy = [0, 1].map((m) => toSupply(used[m] as number, mo[m] as number, mc[m] as number)) as Two;
  const value = buy.map((x, m) => x * (cost[m] as number)) as Two;
  const total = sum(value);
  if (!clean(...made, ...used, ...buy)) return null;
  const [p1, p2] = products;
  const [m1, m2] = materials;
  return {
    prompt: {
      text: `${firm} makes two products, ${p1} and ${p2}, from ${m1.toLowerCase()} and ${m2.toLowerCase()}. Its plans for the next quarter are given below.\n\n(a) Prepare the production budget in units.\n(b) Prepare the material purchase budget in kilograms and in rupees.`,
      tables: [
        {
          caption: 'Products',
          head: ['Particulars', p1, p2],
          rows: [
            ['Units to be sold', ...sales.map(num)],
            ['Finished stock at the start, units', ...fo.map(num)],
            ['Finished stock at the end, units', ...fc.map(num)],
            [`${m1} for one unit`, `${need[0][0]} kg`, `${need[1][0]} kg`],
            [`${m2} for one unit`, `${need[0][1]} kg`, `${need[1][1]} kg`],
          ],
        },
        {
          caption: 'Materials',
          head: ['Particulars', m1, m2],
          rows: [
            ['Stock at the start, kg', ...mo.map(num)],
            ['Stock at the end, kg', ...mc.map(num)],
            ['Price for one kg', ...cost.map(inr)],
          ],
        },
      ],
    },
    conventions: ['No material is wasted, and all units made are good.'],
    checkpoints: [
      unitCheck('made1', `${p1}: units to be made`, made[0], 'Units to be sold, adjusted for the change in finished stock.'),
      unitCheck('made2', `${p2}: units to be made`, made[1], 'Units to be sold, adjusted for the change in finished stock.'),
      { id: 'used', label: `${m1} to be used, in kg`, unit: 'plain', value: used[0], tolerance: 0, look: 'Units to be made × kilograms for one unit, for both products.', fromOwn: (own) => (own.made1 ?? 0) * need[0][0] + (own.made2 ?? 0) * need[1][0] },
      { id: 'buy', label: `${m1} to be bought, in kg`, unit: 'plain', value: buy[0], tolerance: 0, look: 'Usage, adjusted for the change in the stock of material.', fromOwn: (own) => (own.used ?? 0) + mc[0] - mo[0] },
      rupeeCheck('total', 'Cost of all purchases', total, 'Kilograms to be bought × price, for both materials.', (own) => (own.buy ?? 0) * cost[0] + ((own.made1 ?? 0) * need[0][1] + (own.made2 ?? 0) * need[1][1] + mc[1] - mo[1]) * cost[1]),
    ],
    answer: [
      {
        text: '**(a) Production budget**',
        tables: [statement('Production budget for the quarter (units)', products, [
          ['Units to be sold', ...sales],
          ['Add: Finished stock at the end', ...fc],
          ['**Units needed**', ...sales.map((x, i) => x + (fc[i] as number))],
          ['Less: Finished stock at the start', ...fo],
          ['**Units to be made**', ...made],
        ])],
      },
      {
        text: '**(b) Material purchase budget**',
        tables: [statement('Material purchase budget for the quarter', [`${m1} (kg)`, `${m2} (kg)`], [
          [`For ${p1}: ${num(made[0])} × ${need[0][0]} and × ${need[0][1]}`, uses[0][0], uses[1][0]],
          [`For ${p2}: ${num(made[1])} × ${need[1][0]} and × ${need[1][1]}`, uses[0][1], uses[1][1]],
          ['**Material to be used**', ...used],
          ['Add: Stock at the end', ...mc],
          ['Less: Stock at the start', ...mo],
          ['**Material to be bought**', ...buy],
          ['Price for one kg (₹)', ...cost],
          ['**Cost of purchases (₹)**', ...value],
        ])],
      },
      { text: `Total cost of purchases: ${inr(value[0])} + ${inr(value[1])} = ${inr(total)}.` },
    ],
    guide: [
      step(1, `Production of ${p1}: ${num(made[0])} units`),
      step(1, `Production of ${p2}: ${num(made[1])} units`),
      step(1, `${m1} to be used: ${num(used[0])} kg`),
      step(1, `${m2} to be used: ${num(used[1])} kg`),
      step(1, `Quantities to be bought: ${num(buy[0])} kg and ${num(buy[1])} kg`),
      step(1, `Cost of purchases: ${inr(value[0])} and ${inr(value[1])}, with a total of ${inr(total)}`),
      step(1, 'Two separate budgets, each with a heading, units of measure and clear lines'),
    ],
    watch: [
      'Material is needed for the units **made**, not for the units sold.',
      'There are two sets of stock: finished goods change production, and materials change purchases.',
      'Add the closing stock and take off the opening stock, both times.',
    ],
  };
}

function verifyPurchases(s: DeskSheet): boolean {
  const [a, b] = (s.prompt.tables ?? []).map((t) => t.rows.map((r) => r.slice(1).map((c) => Number(c.replace(/[^\d]/g, ''))) as Two)) as [Two[], Two[]];
  const [sales, fo, fc, k1, k2] = a as [Two, Two, Two, Two, Two];
  const [mo, mc, cost] = b as [Two, Two, Two];
  // All material wanted first (for sales and all closing stocks), then what is already there in any form.
  const buy = [k1, k2].map((k, m) => (sales[0] + fc[0]) * k[0] + (sales[1] + fc[1]) * k[1] + (mc[m] as number) - (fo[0] * k[0] + fo[1] * k[1] + (mo[m] as number))) as Two;
  return agrees(s, { made1: sales[0] - fo[0] + fc[0], made2: sales[1] - fo[1] + fc[1], used: buy[0] - mc[0] + mo[0], buy: buy[0], total: buy[0] * cost[0] + buy[1] * cost[1] });
}

export const purchasesUnit = unitOf(1, 'Production and material purchase budgets', 'Units to be made, and material to be bought in kilograms and rupees', { build: buildPurchases, verify: verifyPurchases });

// ---------------------------------------------------------------- d2

const QUARTERS = [['April', 'May', 'June', 'July'], ['July', 'August', 'September', 'October'], ['October', 'November', 'December', 'January']] as const;

function buildLabour(rng: Rng): DeskSheet | null {
  const months = rng.pick(QUARTERS);
  const three = months.slice(0, 3);
  const sales = [0, 1, 2, 3].map(() => 200 * rng.int(10, 30));
  const share = rng.pick([20, 25, 30, 40, 50]);
  const made = productionPlan(sales, share) as [number, number, number];
  const each = rng.pick([2, 3, 4]);
  const hours = made.map((x) => x * each) as [number, number, number];
  const month = rng.pick([160, 180, 200]);
  // Enough workers for the first month, but not for the busiest one.
  const workers = Math.round((hours[0] + (Math.max(...hours) - hours[0]) * (0.2 + 0.6 * rng.next())) / month);
  const normal = workers * month;
  const pay = 10 * rng.int(6, 14);
  const extra = hours.map((h) => Math.max(0, h - normal));
  const busy = extra.filter((x) => x > 0).length;
  // Overtime in one or two months after a slack first month, and never more than a third of the normal hours.
  if (!clean(...made, ...hours) || busy === 0 || hours[0] >= normal || Math.max(...extra) > normal / 3 || new Set(made).size < 3) return null;
  const overtime = sum(extra);
  const dear = pay * 1.5;
  const wages = extra.map((x) => normal * pay + x * dear) as [number, number, number];
  const total = sum(wages);
  const stocks = sales.map((x) => (x * share) / 100);
  if (!clean(...stocks, dear) || extra.some((x) => x > 0 && x < 100)) return null;
  const idle = hours.map((h) => Math.max(0, normal - h));
  return {
    prompt: {
      text: `${pickFirm(rng)} plans the sales shown below. At the end of each month it keeps finished stock equal to ${share}% of the next month’s sales, and the opening stock of ${three[0]} follows the same rule. Each unit takes ${each} standard hours. The firm has ${workers} workers, who are each paid for ${month} hours a month at ${inr(pay)} an hour, whether or not there is work. Extra hours are worked as overtime at one and a half times this rate.\n\n(a) Prepare the production budget for ${three[0]} to ${three[2]}.\n(b) Prepare the labour budget for the three months, in hours and in rupees.\n(c) Suggest one way in which the firm could save overtime.`,
      tables: [{ head: ['Month', 'Units to be sold'], rows: months.map((m, i) => [m, num(sales[i] as number)]) }],
    },
    conventions: ['The workers keep exactly to the standard time.'],
    checkpoints: [
      unitCheck('first', `Units to be made in ${three[0]}`, made[0], 'Sales of the month + closing stock − opening stock.'),
      unitCheck('third', `Units to be made in ${three[2]}`, made[2], `The closing stock depends on the sales of ${months[3]}.`),
      { id: 'normal', label: 'Normal hours paid in a month', unit: 'plain', value: normal, tolerance: 0, look: 'Workers × hours for each.' },
      { id: 'overtime', label: 'Overtime hours in the three months together', unit: 'plain', value: overtime, tolerance: 0, look: 'Month by month: hours needed above the normal hours. A slack month does not help a busy one.', fromOwn: (own) => [own.first ?? 0, made[1], own.third ?? 0].reduce((t, x) => t + Math.max(0, x * each - (own.normal ?? 0)), 0) },
      rupeeCheck('total', 'Wages for the three months together', total, 'Normal wages for every month, and overtime at the higher rate.', (own) => 3 * (own.normal ?? 0) * pay + (own.overtime ?? 0) * dear),
    ],
    answer: [
      {
        text: '**(a) Production budget**',
        tables: [statement('Production budget (units)', three, [
          ['Units to be sold', ...sales.slice(0, 3)],
          [`Add: Closing stock, ${share}% of the next month’s sales`, ...stocks.slice(1)],
          ['Less: Opening stock', ...stocks.slice(0, 3)],
          ['**Units to be made**', ...made],
        ])],
      },
      {
        text: `**(b) Labour budget**\nNormal hours: ${workers} × ${month} = ${num(normal)} a month. Overtime rate: ${inr(pay)} × 1.5 = ${rate(dear)}.`,
        tables: [
          statement('Labour budget: hours', [...three, 'Total'], [
            [`Hours needed, ${each} for each unit`, ...hours, sum(hours)],
            ['Normal hours', ...three.map(() => normal), 3 * normal],
            ['**Overtime hours**', ...extra, overtime],
            ['Idle hours', ...idle, sum(idle)],
          ]),
          statement('Labour budget: wages (₹)', [...three, 'Total'], [
            [`Normal wages at ${inr(pay)}`, ...three.map(() => normal * pay), 3 * normal * pay],
            [`Overtime at ${rate(dear)}`, ...extra.map((x) => x * dear), overtime * dear],
            ['**Wages**', ...wages, total],
          ]),
        ],
      },
      { text: `**(c) Saving overtime**\nMake more units in ${three[0]}, when workers are paid but have idle hours, and keep them in stock for the months with overtime. This pays if storing the goods costs less than the overtime saved. Other good answers: hire workers for the busy months only, or have some of the work done outside.` },
    ],
    guide: [
      step(1, 'Closing and opening stocks for all three months, each opening stock equal to the closing stock before it'),
      step(1, `Units to be made: ${num(made[0])}, ${num(made[1])} and ${num(made[2])}`),
      step(1, `Hours needed: ${num(hours[0])}, ${num(hours[1])} and ${num(hours[2])}`),
      step(1, `Normal hours of ${num(normal)}, and overtime of ${num(overtime)} hours in all`),
      step(1, `Normal wages of ${inr(normal * pay)} in every month, also where hours are idle`),
      step(1, `Overtime at ${rate(dear)} an hour, and total wages of ${inr(total)}`),
      step(1, 'One sensible way to save overtime, with a reason'),
    ],
    watch: [
      'Work out overtime for each month by itself. Do not set the idle hours of one month against the overtime of another.',
      'Workers are paid for their normal hours even when there is too little work.',
      `The sales of ${months[3]} matter: they fix the closing stock of ${three[2]}.`,
    ],
  };
}

function verifyLabour(s: DeskSheet): boolean {
  const sales = (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[1] ?? '').replace(/,/g, '')));
  const k = grab(s, /equal to (\d+)%/) / 100;
  const made = [0, 1, 2].map((i) => (sales[i] as number) * (1 - k) + (sales[i + 1] as number) * k);
  const normal = grab(s, /has (\d+) workers/) * grab(s, /paid for (\d+) hours/);
  const over = made.map((x) => Math.max(normal, x * grab(s, /takes (\d+) standard/)) - normal);
  const pay = grab(s, /at ₹ (\d+) an hour/);
  return agrees(s, { first: made[0] as number, third: made[2] as number, normal, overtime: sum(over), total: sum(over.map((x) => normal * pay + (3 * pay * x) / 2)) });
}

export const labourUnit = unitOf(2, 'Production and labour budgets by month', 'Units, hours, overtime and wages for three months', { build: buildLabour, verify: verifyLabour });
