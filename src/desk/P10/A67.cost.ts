/** A67.d1: the cost of options over three years with lapses. A67.d3: options that vest in lots, at fair and at intrinsic value. */
import { gradedCharges, spreadOptionCost } from '@/engine/accounting/employeeOptions';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, inText, journal, money, pickCompany, statement } from './company.kit';
import { account, agrees, clean, figure, inr, num, printed, step, unitsFor } from './kit';

const unitOf = unitsFor('A67');
const FAIR = 'The company measures its options at fair value on the grant date.';

// ---------------------------------------------------------------- A67.d1

const Y = ['31 March 2024', '31 March 2025', '31 March 2026'] as const;

function buildSpread(rng: Rng): DeskSheet | null {
  const people = 20 * rng.int(8, 30);
  const each = 10 * rng.int(4, 15);
  const value = 3 * rng.int(6, 25);
  const left = [rng.int(4, 14), rng.int(3, 13), rng.int(2, 13)] as const;
  const more = [rng.int(8, 26), rng.int(3, 15)] as const;
  const stay = [people - left[0] - more[0], people - left[0] - left[1] - more[1], people - left[0] - left[1] - left[2]] as const;
  const cost = spreadOptionCost(value, 3, stay.map((x) => x * each));
  const [a, b, c] = cost as [(typeof cost)[0], (typeof cost)[0], (typeof cost)[0]];
  if (new Set(stay).size < 3 || new Set([...left, ...more]).size < 4 || !clean(a.charge, b.charge, c.charge) || b.charge < 1000 || c.charge < 1000) return null;
  const company = pickCompany(rng);
  const row = (label: string, x: (typeof cost)[0], n: number, part: string, before: number) =>
    [label, String(n), `${num(n)} × ${each} × ${value}${part}`, x.cumulative, before, x.charge] as const;
  return {
    prompt: {
      text: `On 1 April 2023 ${company} granted ${each} stock options to each of its ${people} employees. The options vest on 31 March 2026 for employees who are then in service. The fair value of an option on the grant date was ${inr(value)}. The table shows what the company knew at each year end.\n\n(a) Work out the employee cost of each of the three years.\n(b) Pass the journal entries for the year ended 31 March 2026.\n(c) Show the Share Options Outstanding Account for that year, and say where its balance appears in the Balance Sheet.`,
      tables: [
        {
          head: ['Year ended', 'Employees who left in the year', 'More expected to leave before vesting'],
          rows: [[Y[0], String(left[0]), String(more[0])], [Y[1], String(left[1]), String(more[1])], [Y[2], String(left[2]), 'None']],
        },
      ],
    },
    conventions: [FAIR, 'The cost is spread evenly over the vesting period. At each year end the cost to date is worked on the number of options then expected to vest.'],
    checkpoints: [
      money('first', 'Cost of the year ended 31 March 2024', a.charge, 'Employees who left and those who are expected to leave get no options. One of three years has passed.'),
      money('second', 'Cost of the year ended 31 March 2025', b.charge, 'Cost to date for two years on the new number, less the cost of the first year.', (own) => b.cumulative - (own.first ?? 0)),
      money('total', 'Cost of all options that vested', c.cumulative, 'Take the employees who were still there on the vesting date.'),
      money('third', 'Cost of the year ended 31 March 2026', c.charge, 'Total cost less what the first two years were charged.', (own) => (own.total ?? 0) - (own.first ?? 0) - (own.second ?? 0)),
    ],
    answer: [
      {
        text: [
          '**(a) Cost of each year**',
          `Expected to stay, 31 March 2024: ${people} − ${left[0]} − ${more[0]} = ${stay[0]}.`,
          `Expected to stay, 31 March 2025: ${people} − ${left[0]} − ${left[1]} − ${more[1]} = ${stay[1]}.`,
          `Stayed to the end, 31 March 2026: ${people} − ${left[0]} − ${left[1]} − ${left[2]} = ${stay[2]}.`,
        ].join('\n'),
        tables: [
          statement('Employee cost', [row(Y[0], a, stay[0], ' × 1/3', 0), row(Y[1], b, stay[1], ' × 2/3', a.cumulative), row(Y[2], c, stay[2], '', b.cumulative)], ['Employees', 'Working', 'Cost to date ₹', 'Charged before ₹', 'Cost of the year ₹'], 'Year ended'),
        ],
      },
      {
        text: '**(b) Journal**',
        tables: [
          journal(`Journal of ${company}`, [
            { on: Y[2], dr: [['Employee Compensation Expense', c.charge]], cr: [['Share Options Outstanding', c.charge]], being: 'cost of options for the last year of the vesting period' },
            { on: Y[2], dr: [['Statement of Profit and Loss', c.charge]], cr: [['Employee Compensation Expense', c.charge]], being: 'expense transferred' },
          ]),
        ],
      },
      {
        text: '**(c) Share Options Outstanding**',
        tables: [
          account(
            'Share Options Outstanding Account for the year ended 31 March 2026',
            ['₹'],
            [['31 March 2026: To Balance c/d', c.cumulative]],
            [['1 April 2025: By Balance b/d', b.cumulative], ['31 March 2026: By Employee Compensation Expense A/c', c.charge]],
          ),
        ],
      },
      { text: `The balance of ${inr(c.cumulative)} is a part of equity. It appears under Reserves and Surplus, as the company will settle the options with shares and not with cash.` },
    ],
    guide: [
      step(1, 'Number of employees at each year end, with leavers and expected leavers taken off'),
      step(1, `First year: ${inr(a.charge)}`),
      step(1, `Second year: cost to date of ${inr(b.cumulative)}, less the first year`),
      step(1, `Total cost of the options that vested: ${inr(c.cumulative)}`),
      step(1, `Third year: ${inr(c.charge)}`),
      step(1, 'Entries for the cost and for its transfer to profit and loss'),
      step(0.5, `Account with an opening balance of ${inr(b.cumulative)}`),
      step(0.5, 'Balance shown within equity'),
    ],
    watch: [
      'Expected leavers replace each other from year to year. Do not add the estimate of one year to that of the next.',
      'A new estimate changes the cost to date. The whole difference goes into the current year.',
      'In the last year use the number of employees who stayed, not an estimate.',
    ],
  };
}

export const spreadUnit = unitOf(1, 'Cost of options over three years', 'Cost of each year with lapses, entries and the account for the last year', {
  build: buildSpread,
  verify(s) {
    const people = grab(s, /each of its (\d+) employees/);
    const unit = grab(s, /granted (\d+) stock options/) * (inText(s)[0] ?? NaN);
    const gone = Y.map((y) => figure(s, y));
    const more = [printed(s, Y[0], 2)[0]!, printed(s, Y[1], 2)[0]!];
    const [g0, g1, g2] = gone as [number, number, number];
    const first = ((people - g0 - more[0]!) * unit) / 3;
    const toDate = ((people - g0 - g1 - more[1]!) * unit) / 1.5;
    const total = (people - g0 - g1 - g2) * unit;
    return agrees(s, { first: Math.round(first), second: Math.round(toDate - first), total, third: Math.round(total - toDate) });
  },
});

// ---------------------------------------------------------------- A67.d3

const LOT = ['Lot 1: vests on 31 March 2025', 'Lot 2: vests on 31 March 2026', 'Lot 3: vests on 31 March 2027'] as const;
const P = { market: 'Market price of a share on 1 April 2024', exercise: 'Exercise price' } as const;

function buildLots(rng: Rng): DeskSheet | null {
  const options = [600 * rng.int(3, 12), 600 * rng.int(3, 12), 600 * rng.int(3, 12)] as const;
  const exercise = 5 * rng.int(10, 30);
  const gap = 5 * rng.int(4, 12);
  const v0 = gap + rng.int(2, 8);
  const v1 = v0 + rng.int(2, 7);
  const v2 = v1 + rng.int(2, 7);
  const values = [v0, v1, v2] as const;
  const lots = options.map((o, i) => ({ options: o, years: i + 1, value: values[i] as number }));
  const [y1, y2, y3] = gradedCharges(lots) as [number, number, number];
  const all = y1 + y2 + y3;
  const n = options[0] + options[1] + options[2];
  const plain = n * gap;
  const part = (i: number) => (options[i]! * values[i]!) / (i + 1);
  if (new Set(options).size < 3 || new Set([y1, y2, y3, y1 + y2, all, all - plain]).size < 6) return null;
  const company = pickCompany(rng);
  return {
    prompt: {
      text: `On 1 April 2024 ${company}, which is not bound by Ind AS, granted options to its senior staff. They vest in three lots, and nobody is expected to leave. Its policy is to measure options at fair value.\n\n(a) Work out the employee cost of each of the three years.\n(b) Pass the entry for the year ended 31 March 2026 and give the balance of Share Options Outstanding on that date. No options have been used so far.\n(c) The finance director asks about intrinsic value. By how much would the total cost be lower, and what would the company have to tell its readers?`,
      tables: [
        { head: ['Lot', 'Options', 'Fair value of each on 1 April 2024, ₹'], rows: LOT.map((l, i) => [l, num(options[i]!), num(values[i]!)]) },
        given([[P.market, exercise + gap], [P.exercise, exercise]], ['For each share', '₹']),
      ],
    },
    conventions: ['Each lot with a vesting date of its own is treated as a separate grant and spread evenly over its own vesting period.'],
    checkpoints: [
      money('first', 'Cost of the year ended 31 March 2025', y1, 'All of lot 1, a half of lot 2 and a third of lot 3.'),
      money('second', 'Cost of the year ended 31 March 2026', y2, 'Lot 1 was earned in full in the first year.'),
      money('balance', 'Share Options Outstanding on 31 March 2026', y1 + y2, 'Add up the cost charged so far.', (own) => (own.first ?? 0) + (own.second ?? 0)),
      money('third', 'Cost of the year ended 31 March 2027', y3, 'Only one lot is still being earned.'),
      money('lower', 'Total cost lower at intrinsic value by', all - plain, 'The intrinsic value is the same for all lots: market price less exercise price on the grant date.', (own) => (own.balance ?? 0) + (own.third ?? 0) - plain),
    ],
    answer: [
      {
        text: '**(a) Cost of each year**',
        tables: [
          statement('Spreading the three lots', [
            [`Lot 1: ${num(options[0])} × ${values[0]}, over 1 year`, part(0), null, null],
            [`Lot 2: ${num(options[1])} × ${values[1]}, over 2 years`, part(1), part(1), null],
            [`Lot 3: ${num(options[2])} × ${values[2]}, over 3 years`, part(2), part(2), part(2)],
            ['**Cost of the year**', y1, y2, y3],
          ], ['2024-25 ₹', '2025-26 ₹', '2026-27 ₹'], 'Lot'),
        ],
      },
      {
        text: '**(b) Entry and balance**',
        tables: [
          journal(`Journal of ${company}`, [
            { on: '31 March 2026', dr: [['Employee Compensation Expense', y2]], cr: [['Share Options Outstanding', y2]], being: 'cost of lots 2 and 3 for the year' },
          ]),
        ],
      },
      { text: `Balance of Share Options Outstanding on 31 March 2026: ${num(y1)} + ${num(y2)} = ${inr(y1 + y2)}.` },
      {
        text: [
          '**(c) Intrinsic value**',
          `Intrinsic value of an option: ${num(exercise + gap)} − ${num(exercise)} = ${inr(gap)}. Total for ${num(n)} options: ${inr(plain)}.`,
          `Total at fair value: ${num(y1)} + ${num(y2)} + ${num(y3)} = ${inr(all)}. The cost would be lower by ${inr(all - plain)}.`,
          'A company outside Ind AS may choose intrinsic value as its policy. It then has to disclose what profit and earnings per share would have been at fair value. Fair value is higher, as it counts the chance that the share price rises further before the option is used.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Three lots treated as three grants, with periods of one, two and three years'),
      step(1, `First year: ${inr(y1)}`),
      step(1, `Second year: ${inr(y2)}`),
      step(0.5, `Third year: ${inr(y3)}`),
      step(1, 'Entry for the second year'),
      step(0.5, `Balance on 31 March 2026: ${inr(y1 + y2)}`),
      step(1, `Total cost at intrinsic value: ${inr(plain)}, lower by ${inr(all - plain)}`),
      step(1, 'Choice of policy, and disclosure of the effect of fair value'),
    ],
    watch: [
      'Do not spread the total evenly. The first year bears the most.',
      'The intrinsic value uses the market price on the grant date, not a later one.',
      'A company under Ind AS has no choice between the two values.',
    ],
  };
}

export const lotsUnit = unitOf(3, 'Options that vest in lots', 'Cost of each year for three lots, entry, balance, and the effect of intrinsic value', {
  build: buildLots,
  verify(s) {
    const o = LOT.map((l) => figure(s, l));
    const w = LOT.map((l, i) => (o[i] as number) * figure(s, l, 2)) as [number, number, number];
    const plain = o.reduce((x, y) => x + y, 0) * (figure(s, P.market) - figure(s, P.exercise));
    const total = w[0] + w[1] + w[2];
    const third = w[2] / 3;
    const second = w[1] / 2 + third;
    return agrees(s, { first: total - second - third, second, third, balance: total - third, lower: total - plain });
  },
});
