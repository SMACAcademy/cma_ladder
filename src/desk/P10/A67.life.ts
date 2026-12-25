/** A67.d5: options at intrinsic value from a grant within the year to their expiry, with a cost that may have to be taken back. */
import { exerciseEntry } from '@/engine/accounting/employeeOptions';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { given, grab, inText, journal, money, pickCompany, statement } from './company.kit';
import { account, agrees, figure, inr, num, step, unitsFor } from './kit';

const D = ['31 March 2023', '31 March 2024', '31 March 2025'] as const;
const P = { market: 'Market price on 1 October 2022', exercise: 'Exercise price', later: 'Market price on 1 September 2025' } as const;
const SOO = 'Share Options Outstanding';
const COST = 'Employee Compensation Expense';
const PL = 'Statement of Profit and Loss';

function build(rng: Rng): DeskSheet | null {
  const granted = 1000 * rng.int(12, 40);
  const n1 = granted - 100 * rng.int(6, 20);
  const n2 = n1 - 100 * rng.int(3, 14);
  const closed = rng.bool();
  const n3 = closed ? 100 * Math.round((n2 * (0.4 + 0.15 * rng.next())) / 100) : n2 + 100 * rng.int(1, 2) - 100 * rng.int(3, 8);
  const value = 5 * rng.int(4, 16);
  const exercise = 5 * rng.int(8, 30);
  const later = exercise + value + rng.int(6, 40);
  const used = 100 * Math.round((n3 * (0.6 + 0.25 * rng.next())) / 100);
  const idle = n3 - used;

  const first = (n1 * value * 6) / 30;
  const toDate = (n2 * value * 18) / 30;
  const second = toDate - first;
  const total = n3 * value;
  const third = total - toDate;
  const back = third < 0;
  const size = Math.abs(third);
  if (closed !== back || idle < 300 || value === exercise || new Set([granted, n1, n2, n3, used, idle]).size < 6) return null;
  const e = exerciseEntry({ options: used, price: exercise, value, face: 10 });
  const expired = idle * value;
  if (new Set([first, toDate, second, size, e.premium, expired]).size < 6) return null;
  const company = pickCompany(rng);

  const charge = (on: string, x: number, being: string) => [
    { on, dr: [[COST, x]] as const, cr: [[SOO, x]] as const, being },
    { on, dr: [[PL, x]] as const, cr: [[COST, x]] as const, being: `employee cost of the year to ${on} transferred` },
  ];
  return {
    prompt: {
      text: `On 1 October 2022 ${company}, which is not bound by Ind AS, granted ${num(granted)} stock options to its staff, one equity share of ₹ 10 for each option. The options vest on 31 March 2025 for those who are still in service, and can be used up to 31 March 2026. The company measures its options at intrinsic value.\n\n${closed ? 'In January 2025 the company closed one of its plants, and many of the staff left.' : 'A few more of the staff left in the last year before vesting.'} On 1 September 2025, ${num(used)} options were used. The others were never used.\n\n(a) Work out the employee cost of each year up to 31 March 2025.\n(b) Pass the journal entries from the grant to 31 March 2026.\n(c) Prepare the Share Options Outstanding Account for the whole time, without yearly balances.`,
      tables: [
        given([[P.market, exercise + value], [P.exercise, exercise], [P.later, later]], ['For each share', '₹']),
        { head: ['Date', 'Options'], rows: [[D[0], `${num(n1)} expected to vest`], [D[1], `${num(n2)} expected to vest`], [D[2], `${num(n3)} vested`]] },
      ],
    },
    conventions: [
      'The cost is spread evenly over the months of the vesting period. At each year end the cost to date is worked on the number of options then expected to vest.',
      'The value of vested options that expire is moved to General Reserve.',
      'Leave out tax.',
    ],
    checkpoints: [
      money('first', `Cost of the year ended ${D[0]}`, first, 'Count the months from the grant to vesting, and those that fall into this year.'),
      money('toDate', `Cost to date on ${D[1]}`, toDate, 'Use the new number of options and all the months that have passed.'),
      money('second', `Cost of the year ended ${D[1]}`, second, 'Cost to date less what was charged before.', (own) => (own.toDate ?? 0) - (own.first ?? 0)),
      money('third', `Charged or taken back in the year ended ${D[2]}`, size, 'Compare the cost of the options that vested with the cost to date a year ago. Type the size of the difference.', (own) => Math.abs(total - (own.toDate ?? 0))),
      money('premium', 'Credited to Securities Premium on 1 September 2025', e.premium, 'Cash and value of the options used, less the face value of the shares.'),
      money('expired', 'Moved to General Reserve on 31 March 2026', expired, 'Options that vested and were not used.'),
    ],
    answer: [
      {
        text: [
          '**(a) Cost of each year**',
          `Intrinsic value of an option on the grant date: ${num(exercise + value)} − ${num(exercise)} = ${inr(value)}.`,
          'Vesting period: 1 October 2022 to 31 March 2025, or 30 months. Of these, 6 fall into the first year and 12 into each of the other two.',
        ].join('\n'),
        tables: [
          statement('Employee cost', [
            [D[0], `${num(n1)} × ${value} × 6/30`, first, 0, first],
            [D[1], `${num(n2)} × ${value} × 18/30`, toDate, first, second],
            [D[2], `${num(n3)} × ${value}`, total, toDate, third],
          ], ['Working', 'Cost to date ₹', 'Charged before ₹', 'Cost of the year ₹'], 'Year ended'),
        ],
      },
      ...(back ? [{ text: `The cost to date has fallen. ${inr(size)} is taken back, and lowers the employee cost of the year ended ${D[2]}.` }] : []),
      {
        text: '**(b) Journal**',
        tables: [
          journal(`Journal of ${company}`, [
            ...charge(D[0], first, '6 of 30 months of the options expected to vest'),
            ...charge(D[1], second, 'cost to date less the cost charged before'),
            ...(back
              ? [
                  { on: D[2], dr: [[SOO, size]] as const, cr: [[COST, size]] as const, being: 'cost taken back for options that did not vest' },
                  { on: D[2], dr: [[COST, size]] as const, cr: [[PL, size]] as const, being: `sum taken back in the year to ${D[2]} transferred` },
                ]
              : charge(D[2], third, 'cost of the options that vested less the cost charged before')),
            { on: '1 September 2025', dr: [['Bank', e.bank], [SOO, e.outstanding]], cr: [['Equity Share Capital', e.capital], ['Securities Premium', e.premium]], being: `${num(used)} options used at ${inr(exercise)}` },
            { on: '31 March 2026', dr: [[SOO, expired]], cr: [['General Reserve', expired]], being: `${num(idle)} vested options expired` },
          ]),
        ],
      },
      { text: `Premium: ${num(used)} × (${num(exercise)} + ${value} − 10) = ${inr(e.premium)}. The market price of ${inr(later)} on that day does not enter the books.` },
      {
        text: '**(c) Ledger**',
        tables: [
          account(
            'Share Options Outstanding Account, 1 October 2022 to 31 March 2026',
            ['₹'],
            [
              ...(back ? [[`${D[2]}: To ${COST} A/c`, size] as const] : []),
              ['1 September 2025: To Equity Share Capital A/c and Securities Premium A/c', e.outstanding],
              ['31 March 2026: To General Reserve A/c', expired],
            ],
            [
              [`${D[0]}: By ${COST} A/c`, first],
              [`${D[1]}: By ${COST} A/c`, second],
              ...(back ? [] : [[`${D[2]}: By ${COST} A/c`, third] as const]),
            ],
          ),
        ],
      },
    ],
    guide: [
      step(0.5, `Intrinsic value of ${inr(value)} on the grant date`),
      step(1, `First year: 6 of 30 months, ${inr(first)}`),
      step(1, `Second year: cost to date of ${inr(toDate)}, less the first year`),
      step(1, `Third year: ${inr(size)} ${back ? 'taken back' : 'charged'}`),
      step(1, 'Entries for the cost of three years, with transfers to profit and loss'),
      step(1, `Entry for the options used, with a premium of ${inr(e.premium)}`),
      step(0.5, `Expired options: ${inr(expired)} to General Reserve`),
      step(1, 'Share Options Outstanding Account, closed without a balance'),
    ],
    watch: [
      'The first year has only 6 months of the vesting period. Do not charge a full year.',
      'The value of an option stays as it was on the grant date. Only the number changes.',
      'Options that lapse before vesting lower the cost. Options that expire after vesting go to General Reserve.',
    ],
  };
}

export const lifeUnit = wholeQuestion(
  unitsFor('A67')(5, 'Options from grant to expiry', 'Cost of three years after a grant within the year, journal and account to the last day', {
    build,
    verify(s) {
      const [n1, n2, n3] = D.map((d) => figure(s, d)) as [number, number, number];
      const [market, exercise] = [figure(s, P.market), figure(s, P.exercise)];
      const face = inText(s)[0] ?? NaN;
      const used = grab(s, /2025, ([\d,]+) options were used/);
      const gain = market - exercise;
      // Six months are one fifth of thirty.
      const first = (n1 * gain) / 5;
      const toDate = 3 * ((n2 * gain) / 5);
      return agrees(s, { first, toDate, second: toDate - first, third: Math.abs(n3 * gain - toDate), premium: used * market - used * face, expired: (n3 - used) * gain });
    },
  }),
);
