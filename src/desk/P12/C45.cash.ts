/** C45.d6: a cash budget by months, drawn from the sales, production and cost budgets, with the loan that the lowest month needs. */
import { cashBalances, productionPlan } from '@/engine/costing/budget';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, statement, unitCheck } from './C40.kit';
import { agrees, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const GOODS = ['lamps', 'heaters', 'mixers', 'clocks', 'suitcases', 'stools'] as const;
const YEARS = [['April', 'May', 'June', 'July'], ['July', 'August', 'September', 'October'], ['October', 'November', 'December', 'January']] as const;
type Three = [number, number, number];
const three = (f: (i: number) => number): Three => [f(0), f(1), f(2)];

function build(rng: Rng): DeskSheet | null {
  const goods = rng.pick(GOODS);
  const months = rng.pick(YEARS);
  const sales = [0, 1, 2, 3, 4].map(() => rng.step(1000, 4000, 100));
  const [before = 0, ...ahead] = sales;
  const stock = rng.pick([20, 25, 50]);
  const now = rng.pick([20, 30, 40, 50]);
  const [material, wage] = [rng.step(40, 100, 10), rng.step(30, 70, 10)];
  const price = Math.round(((material + wage) * rng.pick([1.4, 1.5, 1.6])) / 10) * 10;
  const [old = 0, ...rest] = productionPlan([before, ...ahead], stock);
  const made = rest as Three;
  const [dep, tax] = [rng.step(5000, 15_000, 1000), rng.step(10_000, 40_000, 5000)];
  const fixed = dep + rng.step(20_000, 50_000, 1000);
  const machine = rng.step(60_000, 240_000, 10_000);
  const bought = rng.pick([0, 1]);
  const least = rng.step(20_000, 50_000, 5000);
  const open = least + rng.step(5000, 60_000, 5000);
  const [debtors, creditors] = [(before * price * (100 - now)) / 100, old * material];
  const receipts = (second: number): Three => [debtors + (ahead[0]! * price * now) / 100, second, (ahead[1]! * price * (100 - now) + ahead[2]! * price * now) / 100];
  const received = receipts((ahead[0]! * price * (100 - now) + ahead[1]! * price * now) / 100);
  // The plan for any number of units made in the second month, and any receipts of that month.
  const run = (units: number, second: number) => {
    const suppliers: Three = [creditors, made[0] * material, units * material];
    const wages: Three = [made[0] * wage, units * wage, made[2] * wage];
    const payments = three((i) => suppliers[i]! + wages[i]! + fixed - dep + (i === bought ? machine : 0) + (i === 2 ? tax : 0));
    const got = receipts(second);
    return { suppliers, wages, payments, close: cashBalances(open, got.map((r, i) => ({ receipts: r, payments: payments[i]! }))) as Three };
  };
  const { suppliers, wages, payments, close } = run(made[1], received[1]);
  const low = Math.min(...close);
  const at = close.indexOf(low);
  const need = least - low;
  const unsteady = Math.min(...[1, 2, 3].map((i) => Math.abs(ahead[i]! - ahead[i - 1]!))) >= 200;
  if (![old, ...made, debtors, ...received].every(Number.isInteger) || !unsteady || new Set(made).size < 3) return null;
  if (at === 2 || need < 10_000 || need > 250_000 || close[2] < least + 5000 || close[2] > 400_000) return null;
  const [a, b, c, d] = months;
  const opens = [open, close[0], close[1]];
  const list = (xs: readonly number[]) => `${inr(xs[0]!)}, ${inr(xs[1]!)} and ${inr(xs[2]!)}`;

  return {
    prompt: {
      text: `The sales budget of ${pickFirm(rng)}, which makes ${goods}, is given below. The price is ${inr(price)} a unit.\n\nCustomers pay ${now}% of the sales of a month in that month and the rest in the next. At the end of each month the firm holds finished goods for ${stock}% of the next month’s sales. The stock on 1 ${a} follows the same rule. Material costs ${inr(material)} a unit. It is bought in the month in which the goods are made and paid for in the next. Wages of ${inr(wage)} a unit are paid in the month in which the goods are made. Fixed overheads are ${inr(fixed)} a month, which include depreciation of ${inr(dep)}. The rest of them is paid at once.\n\nA machine for ${inr(machine)} is to be paid for in ${months[bought]}, and tax of ${inr(tax)} in ${c}. On 1 ${a} the firm has cash of ${inr(open)}, debtors of ${inr(debtors)} and creditors for material of ${inr(creditors)}. Both will be settled in ${a}. The firm wants to hold at least ${inr(least)} at the end of every month.\n\n(a) Prepare the production budget in units for ${a}, ${b} and ${c}.\n(b) Prepare the cash budget for the three months, before any loan.\n(c) How much must the firm be able to borrow, and in which month? Can it pay everything back by the end of ${c}? Name one way to need less.`,
      tables: [{ caption: 'Sales budget', head: ['Month', 'Units to be sold'], rows: months.map((m, i) => [m, num(ahead[i]!)]) }],
    },
    conventions: ['Interest on a loan is ignored.', 'There are no bad debts, and no material is left in the store at the end of a month.'],
    checkpoints: [
      unitCheck('made', `Units to be made in ${b}`, made[1], `Sales of ${b} + closing stock for ${c} − the stock left at the end of ${a}.`),
      rupeeCheck('received', `Receipts from customers in ${b}`, received[1], `A part of the sales of ${b}, and the rest of the sales of ${a}.`),
      rupeeCheck('paid', `Payment to suppliers in ${c}`, suppliers[2], `${c} pays for the material of the units made in ${b}.`, (own) => (own.made ?? 0) * material),
      rupeeCheck('need', 'Largest amount to be borrowed', need, 'Least balance wanted − lowest closing balance of any month.', at === 0 ? undefined : (own) => Math.max(0, least - Math.min(...run(own.made ?? 0, own.received ?? 0).close))),
      rupeeCheck('last', `Cash at the end of ${c}, before any loan`, close[2], 'Opening cash + all receipts − all payments of the three months.', (own) => run(own.made ?? 0, own.received ?? 0).close[2]),
    ],
    answer: [
      {
        text: `**(a) Production budget**\nClosing stock is ${stock}% of the next month’s sales. The stock at the end of ${c} is worked on the sales of ${d}.`,
        tables: [
          statement('Units', [a, b, c], [
            ['To be sold', ...ahead.slice(0, 3)],
            ['Add: closing stock', ...three((i) => (ahead[i + 1]! * stock) / 100)],
            ['Less: opening stock', ...three((i) => (ahead[i]! * stock) / 100)],
            ['**To be made**', ...made],
          ]),
        ],
      },
      {
        text: '**(b) Cash budget**',
        tables: [
          statement('Cash budget before any loan (₹)', [a, b, c], [
            ['Opening balance', ...opens],
            [`Add: from customers, ${now}% of the sales of the month`, ...three((i) => (ahead[i]! * price * now) / 100)],
            ['Add: from customers, rest of the month before', debtors, ...[0, 1].map((i) => (ahead[i]! * price * (100 - now)) / 100)],
            ['**Total receipts**', ...received],
            ['Less: suppliers, for units made in the month before', ...suppliers],
            ['Less: wages, for units made in the month', ...wages],
            ['Less: fixed overheads without depreciation', ...three(() => fixed - dep)],
            ['Less: machine', ...three((i) => (i === bought ? machine : 0))],
            ['Less: tax', ...three((i) => (i === 2 ? tax : 0))],
            ['**Total payments**', ...payments],
            ['**Closing balance**', ...close],
          ]),
        ],
      },
      {
        text: `Brackets show an amount below nil.\n\n**(c) Loan**\nThe lowest balance comes at the end of ${months[at]}: ${low < 0 ? `${inr(-low)} below nil` : low === 0 ? 'nil' : inr(low)}. To hold ${inr(least)} then, the firm must be able to borrow ${inr(need)}.\nAt the end of ${c} it would have ${inr(close[2])} without a loan. That is more than ${inr(least)}, so the loan can be paid back by then.\nThe firm would need less if it paid for the machine in instalments or later, held less finished stock, or got more of its money in the month of sale.`,
      },
    ],
    guide: [
      step(1, `Units to be made: ${num(made[0])}, ${num(made[1])} and ${num(made[2])}`),
      step(1, `Receipts from customers of ${list(received)}, with the debtors of the start in ${a}`),
      step(1, `Suppliers paid one month late: ${list(suppliers)}`),
      step(1, `Wages for the units made in the month: ${list(wages)}`),
      step(0.5, `Fixed overheads of ${inr(fixed - dep)} a month, without depreciation`),
      step(0.5, `Machine in ${months[bought]} and tax in ${c}`),
      step(1, 'Closing balances carried forward from month to month'),
      step(0.5, `Largest loan of ${inr(need)}, at the end of ${months[at]}`),
      step(0.5, `Loan paid back by the end of ${c}, and one way to need less`),
    ],
    watch: [
      'Wages and material follow the units made, and not the units sold.',
      'Depreciation is never paid. Take it off the fixed overheads.',
      'The loan is fixed by the lowest month. A good balance at the end of the quarter does not help before it is there.',
      'The amount to borrow must also leave the least balance that the firm wants to hold.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const months = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] ?? '');
  const sold = months.map((m) => figure(s, m));
  const [price, now, stock] = [g(/price is ₹ ([\d,]+)/), g(/pay (\d+)% of the sales/) / 100, g(/goods for (\d+)% of the next/) / 100];
  const [material, wage] = [g(/Material costs ₹ ([\d,]+)/), g(/Wages of ₹ ([\d,]+)/)];
  const overheads = g(/overheads are ₹ ([\d,]+)/) - g(/depreciation of ₹ ([\d,]+)/);
  const [machine, tax, least] = [g(/machine for ₹ ([\d,]+)/), g(/tax of ₹ ([\d,]+)/), g(/at least ₹ ([\d,]+)/)];
  const month = months.indexOf(/to be paid for in ([A-Z][a-z]+)/.exec(s.prompt.text)?.[1] ?? '');
  const made = [0, 1, 2].map((i) => Math.round(sold[i]! * (1 - stock) + sold[i + 1]! * stock));
  let cash = g(/has cash of ₹ ([\d,]+)/);
  let [owed, owing] = [g(/debtors of ₹ ([\d,]+)/), g(/for material of ₹ ([\d,]+)/)];
  const ends: number[] = [];
  const received: number[] = [];
  const paid: number[] = [];
  for (let i = 0; i < 3; i++) {
    const turnover = sold[i]! * price;
    received.push(Math.round(owed + turnover * now));
    paid.push(owing);
    cash += received[i]! - owing - made[i]! * wage - overheads - (i === month ? machine : 0) - (i === 2 ? tax : 0);
    owed = turnover * (1 - now);
    owing = made[i]! * material;
    ends.push(cash);
  }
  return month >= 0 && agrees(s, { made: made[1]!, received: received[1]!, paid: paid[2]!, need: least - Math.min(...ends), last: ends[2]! });
}

export const cashUnit = unitsFor('C45')(6, 'A cash budget from the other budgets', 'Production by months, a cash budget with delays, and the loan that the lowest month needs', { build, verify });
