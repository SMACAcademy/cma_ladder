/** A39.d3: a club with a restaurant, an overdraft and a Building Fund that is used in the year. */
import { pickClub } from '@/generators/A/A39.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { check, listOf, noteFigures, notePercents, read, twoSided } from './A38.kit';
import { account, agrees, clean, inr, num, step, unitsFor, type Entry } from './kit';

const L = {
  ground: 'Club ground', deposit: 'Fixed deposit of the Building Fund', kitchen: 'Kitchen equipment', food: 'Stock of food', building: 'Building Fund', suppliers: 'Due to suppliers of food', overdraft: 'Bank overdraft',
  subs: 'Subscriptions', sales: 'Restaurant sales', gifts: 'Donations for the new hall', matured: 'Fixed deposit repaid, with interest', hire: 'Hire of the ground',
  hall: 'Cost of the new hall', food1: 'Paid to suppliers of food', cooks: 'Wages in the restaurant', staff: 'Salaries of the office', day: 'Costs of the annual day', upkeep: 'Upkeep of the ground',
} as const;
type Key = keyof typeof L;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 500) => rng.step(a, b, by);
  const pct = rng.pick([10, 15, 20]);
  const v: Record<Key, number> = {
    ground: k(3_00_000, 6_00_000, 10_000), deposit: k(1_20_000, 2_40_000, 10_000), kitchen: k(30_000, 80_000, 2000), food: k(8000, 20_000), building: 0, suppliers: k(8000, 24_000), overdraft: k(12_000, 40_000),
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
  const fund0 = v.ground + v.deposit + v.kitchen + v.food - v.building - v.suppliers - v.overdraft;
  const fund1 = fund0 + surplus + v.hall;
  const bank = v.subs + v.sales + v.gifts + v.matured + v.hire - v.overdraft - v.hall - v.food1 - v.cooks - v.staff - v.day - v.upkeep;
  const total = v.ground + v.hall + v.kitchen - worn + food + due + bank;
  if (!clean(worn) || gain < 6000 || surplus < 10_000 || bank < 10_000 || Math.abs(owed - v.suppliers) < 1500) return null;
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
      text: `${club} runs a restaurant for its members, and finished a new hall in March 2026. Prepare the Restaurant Trading Account and the Income and Expenditure Account for the year ended 31 March 2026, and the balance sheet on that date.`,
      tables: [
        listOf('Balances on 1 April 2025', rows(['ground', 'deposit', 'kitchen', 'food', 'building', 'suppliers', 'overdraft'])),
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
      check('gain', 'Profit of the restaurant', gain, 'Purchases are not the payments to suppliers, and the free meals leave the restaurant at cost.'),
      check('surplus', 'Surplus of the year', surplus, 'Subscriptions, the restaurant and the hire, less the office, the annual day with its meals, and the upkeep.', (o) => income + (o.gain ?? 0) + v.hire - v.staff - day - v.upkeep),
      check('left', 'Building Fund on 31 March 2026', fundFull - v.hall, 'Opening fund, interest and donations, less the cost of the hall.'),
      check('fund1', 'Capital fund on 31 March 2026', fund1, 'Opening assets less the Building Fund and the debts, then the surplus and the transfer.', (o) => fund0 + (o.surplus ?? 0) + v.hall),
      check('total', 'Total of the balance sheet', total, 'Capital fund, what is left of the Building Fund and the suppliers. The assets must agree.', (o) => (o.fund1 ?? 0) + (o.left ?? 0) + owed),
    ],
    answer: [
      { text: `**Accounts of ${club} for the year ended 31 March 2026**`, tables: [account('Restaurant Trading Account', ['₹'], ...kitchen), account('Income and Expenditure Account', ['₹'], ...year)] },
      {
        text: '**Balance sheet**',
        tables: [
          twoSided(
            'Balance sheet on 31 March 2026',
            [['Capital fund, 1 April 2025', fund0], ['Add: Surplus', surplus], ['Add: Transfer from the Building Fund', v.hall], ['Building Fund', fundFull - v.hall], ['Due to suppliers of food', owed]],
            [['Club ground', v.ground], ['New hall', v.hall], [`Kitchen equipment, ${num(v.kitchen)} − ${num(worn)}`, v.kitchen - worn], ['Stock of food', food], ['Subscriptions due', due], ['Bank', bank]],
          ),
        ],
      },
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
          `3. Capital fund on 1 April 2025: ${inr(v.ground + v.deposit + v.kitchen + v.food)} − ${inr(v.building)} − ${inr(v.suppliers)} − ${inr(v.overdraft)} = ${inr(fund0)}.`,
          `4. Bank: receipts of ${inr(v.subs + v.sales + v.gifts + v.matured + v.hire)}, less the overdraft of ${inr(v.overdraft)} and payments of ${inr(v.hall + v.food1 + v.cooks + v.staff + v.day + v.upkeep)}, leave ${inr(bank)}.`,
          `5. Capital fund on 31 March 2026: ${num(fund0)} + ${num(surplus)} + ${num(v.hall)} = ${inr(fund1)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Purchases of food of ${inr(bought)}, with the suppliers at both ends`),
      step(0.5, 'Free meals taken out of the restaurant and charged to the annual day'),
      step(1, `Restaurant profit of ${inr(gain)}, after wages and depreciation`),
      step(1, `Surplus of ${inr(surplus)}`),
      step(1, `Interest of ${inr(interest)} and the donations credited to the Building Fund`),
      step(1, `${inr(v.hall)} transferred to the capital fund, with the hall kept as an asset`),
      step(0.5, `Opening capital fund of ${inr(fund0)}, after the overdraft`),
      step(1, `Both sides of the balance sheet agreeing at ${inr(total)}`),
    ],
    watch: [
      'The fixed deposit came back with interest. Only the interest is new money, and it belongs to the fund.',
      'The hall stays among the assets at its full cost. What moves is the fund behind it.',
      'The overdraft is the opening bank balance, on the other side.',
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
  const fund1 = v('ground') + v('deposit') + v('kitchen') + v('food') - v('building') - v('suppliers') - v('overdraft') + surplus + v('hall');
  const bank = (['subs', 'sales', 'gifts', 'matured', 'hire'] as Key[]).reduce((a, x) => a + v(x), 0) - (['overdraft', 'hall', 'food1', 'cooks', 'staff', 'day', 'upkeep'] as Key[]).reduce((a, x) => a + v(x), 0);
  const total = v('ground') + v('hall') + v('kitchen') - worn + food + due + bank;
  return total === fund1 + left + owed && agrees(s, { gain, surplus, left, fund1, total });
}

export const hallUnit = unitsFor('A39')(3, 'A club with a restaurant and a Building Fund put to use', 'A Trading Account, an Income and Expenditure Account and a balance sheet', { build, verify });
