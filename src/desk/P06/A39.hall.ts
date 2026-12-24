/** A39.d3: a club with a restaurant, and a Building Fund that is used in the year. */
import { pickClub } from '@/generators/A/A39.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { check, listOf, noteFigures, notePercents, read } from './A38.kit';
import { account, agrees, clean, inr, num, step, unitsFor, type Entry } from './kit';

const L = {
  deposit: 'Fixed deposit of the Building Fund', kitchen: 'Kitchen equipment', food: 'Stock of food', building: 'Building Fund', suppliers: 'Due to suppliers of food',
  subs: 'Subscriptions', sales: 'Restaurant sales', gifts: 'Donations for the new hall', matured: 'Fixed deposit repaid, with interest', hire: 'Hire of the ground',
  hall: 'Cost of the new hall', food1: 'Paid to suppliers of food', cooks: 'Wages in the restaurant', staff: 'Salaries of the office', day: 'Costs of the annual day', upkeep: 'Upkeep of the ground',
} as const;
type Key = keyof typeof L;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 500) => rng.step(a, b, by);
  const pct = rng.pick([10, 15, 20]);
  const v: Record<Key, number> = {
    deposit: k(1_20_000, 2_40_000, 10_000), kitchen: k(30_000, 80_000, 2000), food: k(8000, 20_000), building: 0, suppliers: k(8000, 24_000),
    subs: k(1_60_000, 2_60_000, 1000), sales: 0, gifts: k(20_000, 70_000, 1000), matured: 0, hire: k(16_000, 40_000),
    hall: 0, food1: k(1_30_000, 2_20_000, 1000), cooks: k(30_000, 50_000, 1000), staff: k(70_000, 1_10_000, 1000), day: k(9000, 20_000), upkeep: k(14_000, 34_000),
  };
  v.building = v.deposit;
  const interest = k(8000, 18_000);
  v.matured = v.deposit + interest;
  const [food, owed, meals, due] = [k(8000, 20_000), k(8000, 24_000), k(3000, 9000), k(4000, 14_000)];
  const bought = v.food1 - v.suppliers + owed;
  const used = v.food + bought - meals - food;
  v.sales = Math.round((used * rng.pick([145, 150, 160])) / 100_000) * 1000;
  const worn = (v.kitchen * pct) / 100;
  const gain = v.sales - used - v.cooks - worn;
  const fundFull = v.building + interest + v.gifts;
  v.hall = fundFull - k(10_000, 40_000, 1000);
  const income = v.subs + due;
  const day = v.day + meals;
  const surplus = income + gain + v.hire - v.staff - day - v.upkeep;
  if (!clean(worn) || gain < 6000 || surplus < 10_000 || Math.abs(owed - v.suppliers) < 1500) return null;
  const club = pickClub(rng);
  const rows = (keys: Key[]): [string, number][] => keys.map((x) => [L[x], v[x]]);

  const kitchen: [Entry[], Entry[]] = [
    [['To Opening stock', v.food], [`To Purchases, ${num(bought)} − ${num(meals)}`, bought - meals], ['To Wages', v.cooks], ['To Depreciation of kitchen equipment', worn], ['To Profit to Income and Expenditure', gain]],
    [['By Sales', v.sales], ['By Closing stock', food]],
  ];
  const year: [Entry[], Entry[]] = [
    [['To Salaries of the office', v.staff], [`To Annual day, ${num(v.day)} + ${num(meals)}`, day], ['To Upkeep of the ground', v.upkeep], ['To Surplus to the capital fund', surplus]],
    [[`By Subscriptions, ${num(v.subs)} + ${num(due)}`, income], ['By Profit of the restaurant', gain], ['By Hire of the ground', v.hire]],
  ];

  return {
    prompt: {
      text: `${club} runs a restaurant for its members, and finished a new hall in March 2026. Prepare the Restaurant Trading Account, the Income and Expenditure Account and the Building Fund Account for the year ended 31 March 2026.`,
      tables: [
        listOf('Balances on 1 April 2025', rows(['deposit', 'kitchen', 'food', 'building', 'suppliers'])),
        listOf('Received in the year', rows(['subs', 'sales', 'gifts', 'matured', 'hire'])),
        listOf('Paid in the year', rows(['hall', 'food1', 'cooks', 'staff', 'day', 'upkeep'])),
      ],
    },
    conventions: [
      `On 31 March 2026 the stock of food cost ${inr(food)}, and ${inr(owed)} is due to suppliers of food.`,
      `Meals that cost ${inr(meals)} were served free to guests on the annual day.`,
      `Subscriptions of ${inr(due)} are due for the year. None were due, and none paid ahead, at the start.`,
      `Kitchen equipment is depreciated by ${pct}%, and the restaurant bears this charge. The hall is not depreciated this year.`,
      'Interest on the fixed deposit belongs to the Building Fund. The hall was paid for out of that fund, and the amount used is transferred to the capital fund.',
    ],
    checkpoints: [
      check('bought', 'Purchases of food', bought, 'Payments to suppliers are not the purchases. Look at what was due at both ends.'),
      check('gain', 'Profit of the restaurant', gain, 'Sales less the food sold, wages and depreciation. The free meals leave the restaurant at cost.', (o) => v.sales - (v.food + (o.bought ?? 0) - meals - food) - v.cooks - worn),
      check('surplus', 'Surplus of the year', surplus, 'Subscriptions, the restaurant and the hire, less the office, the annual day with its meals, and the upkeep.', (o) => income + (o.gain ?? 0) + v.hire - v.staff - day - v.upkeep),
      check('left', 'Building Fund on 31 March 2026', fundFull - v.hall, 'Opening fund, interest and donations, less the cost of the hall.'),
    ],
    answer: [
      { text: `**Accounts of ${club} for the year ended 31 March 2026**`, tables: [account('Restaurant Trading Account', ['₹'], ...kitchen), account('Income and Expenditure Account', ['₹'], ...year)] },
      {
        text: '**Building Fund**',
        tables: [
          account('Building Fund Account', ['₹'],
            [['To Capital fund, cost of the hall', v.hall], ['To Balance c/d', fundFull - v.hall]],
            [['By Balance b/d', v.building], ['By Bank, interest', interest], ['By Bank, donations', v.gifts]]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Purchases of food: ${inr(v.food1)} − ${inr(v.suppliers)} + ${inr(owed)} = ${inr(bought)}. The free meals, ${inr(meals)}, are charged to the annual day.`,
          `2. Interest on the fixed deposit: ${inr(v.matured)} − ${inr(v.deposit)} = ${inr(interest)}.`,
          `3. The new hall stays in the balance sheet as an asset of ${inr(v.hall)}. The same amount moves from the Building Fund to the capital fund.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Purchases of food of ${inr(bought)}, with the suppliers at both ends`),
      step(0.5, 'Free meals taken out of the restaurant at cost'),
      step(1, `Restaurant profit of ${inr(gain)}, after wages and depreciation`),
      step(0.5, 'The free meals charged to the annual day'),
      step(0.5, 'Subscriptions due added to those received'),
      step(1, `Surplus of ${inr(surplus)}`),
      step(1, `Interest of ${inr(interest)} credited to the Building Fund, and not to income`),
      step(0.5, 'Donations for the hall credited to the same fund'),
      step(1, `${inr(v.hall)} transferred to the capital fund`),
    ],
    watch: [
      'The fixed deposit came back with interest. Only the interest is new money, and it belongs to the fund.',
      'The hall stays among the assets at its full cost. What moves is the fund behind it.',
      'Food and wages of the restaurant stay in its Trading Account. Only the profit goes on to the Income and Expenditure Account.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (x: Key) => read(s, L[x]);
  const [food = NaN, owed = NaN, meals = NaN, due = NaN] = noteFigures(s);
  const worn = (v('kitchen') * (notePercents(s)[0] ?? NaN)) / 100;
  const gain = v('sales') + food + meals + v('suppliers') - v('food') - v('food1') - owed - v('cooks') - worn;
  const surplus = v('subs') + due + gain + v('hire') - v('staff') - v('day') - meals - v('upkeep');
  const left = v('building') + v('matured') - v('deposit') + v('gifts') - v('hall');
  const bought = v('food1') - v('suppliers') + owed;
  return agrees(s, { bought, gain, surplus, left });
}

export const hallUnit = unitsFor('A39')(3, 'A club with a restaurant and a Building Fund put to use', 'A Trading Account, an Income and Expenditure Account and a fund account', { build, verify });
