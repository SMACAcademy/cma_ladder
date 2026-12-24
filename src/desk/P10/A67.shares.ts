/** A67.d2: vested options are used, the rest expire. A67.d4: a stock purchase scheme, with the note on Reserves and Surplus. */
import { exerciseEntry, purchaseScheme } from '@/engine/accounting/employeeOptions';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { count, given, grab, inText, journal, money, note, pickCompany, working } from './company.kit';
import { account, agrees, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A67');

// ---------------------------------------------------------------- A67.d2

function buildExercise(rng: Rng): DeskSheet | null {
  const people = 10 * rng.int(12, 40);
  const each = 20 * rng.int(3, 10);
  const lost = rng.int(6, 20);
  const vested = (people - lost) * each;
  const firstPeople = Math.round((people - lost) * (0.4 + 0.25 * rng.next()));
  const secondPeople = Math.round((people - lost) * (0.15 + 0.15 * rng.next()));
  const idle = people - lost - firstPeople - secondPeople;
  const value = rng.int(12, 50);
  const price = 5 * rng.int(8, 30);
  if (idle < 4 || new Set([firstPeople, secondPeople, idle, lost]).size < 4 || value === price) return null;
  const used = (firstPeople + secondPeople) * each;
  const [a, b] = [firstPeople, secondPeople].map((x) => exerciseEntry({ options: x * each, price, value, face: 10 })) as [ReturnType<typeof exerciseEntry>, ReturnType<typeof exerciseEntry>];
  const opening = vested * value;
  const reserve = idle * each * value;
  const company = pickCompany(rng);
  const later = price + value + rng.int(5, 40);
  const post = (on: string, e: typeof a, x: number) => ({
    on,
    dr: [['Bank', e.bank], ['Share Options Outstanding', e.outstanding]] as const,
    cr: [['Equity Share Capital', e.capital], ['Securities Premium', e.premium]] as const,
    being: `${num(x * each)} options used at ${inr(price)}`,
  });
  return {
    prompt: {
      text: `${company} had granted ${each} stock options to each of ${people} employees, with a fair value of ${inr(value)} an option on the grant date. The exercise price is ${inr(price)} for an equity share of ₹ 10. ${lost} employees left before the vesting date. The options of all the others vested on 31 March 2025, and their full cost had been charged by then.\n\nThe options could be used up to 31 March 2026. On 1 August 2025, ${firstPeople} employees used all their options, when the share price was ${inr(later)}. On 1 February 2026 another ${secondPeople} did so. The rest let their options expire.\n\nPass the journal entries for the year ended 31 March 2026, and prepare the Share Options Outstanding Account for that year.`,
    },
    conventions: ['The value of vested options that expire is moved to General Reserve.', 'Leave out tax.'],
    checkpoints: [
      money('opening', 'Share Options Outstanding on 1 April 2025', opening, 'Only options that vested are in the account.'),
      count('used', 'Number of options used in the year', used, 'Two groups of employees used theirs.'),
      money('bank', 'Cash received in the year', used * price, 'Each option used brings in the exercise price.', (own) => (own.used ?? 0) * price),
      money('premium', 'Credited to Securities Premium in the year', a.premium + b.premium, 'Cash and value of the options, less the face value.', (own) => (own.bank ?? 0) + (own.used ?? 0) * (value - 10)),
      money('reserve', 'Moved to General Reserve', reserve, 'What is left in the account when the last day has passed.', (own) => (own.opening ?? 0) - (own.used ?? 0) * value),
    ],
    answer: [
      {
        text: '**Working**',
        tables: [
          working('Options and their value', ['Group', 'Employees', 'Options', `Value at ${inr(value)}`], [
            ['Used on 1 August 2025', firstPeople, firstPeople * each, a.outstanding],
            ['Used on 1 February 2026', secondPeople, secondPeople * each, b.outstanding],
            ['Expired on 31 March 2026', idle, idle * each, reserve],
            ['**Vested**', people - lost, vested, opening],
          ]),
        ],
      },
      {
        text: [
          `Options used: ${num(firstPeople * each)} + ${num(secondPeople * each)} = ${num(used)}. Cash: ${num(used)} × ${price} = ${inr(used * price)}.`,
          `Premium on each share: ${price} + ${value} − 10 = ${inr(price + value - 10)}. In all: ${num(used)} × ${price + value - 10} = ${inr(a.premium + b.premium)}.`,
          `The share price of ${inr(later)} on the day of exercise does not enter the books.`,
        ].join('\n'),
      },
      {
        text: '**Journal**',
        tables: [
          journal(`Journal of ${company}`, [
            post('1 August 2025', a, firstPeople),
            post('1 February 2026', b, secondPeople),
            { on: '31 March 2026', dr: [['Share Options Outstanding', reserve]], cr: [['General Reserve', reserve]], being: `${num(idle * each)} vested options expired` },
          ]),
        ],
      },
      {
        text: '**Ledger**',
        tables: [
          account(
            'Share Options Outstanding Account for the year ended 31 March 2026',
            ['₹'],
            [
              ['1 August 2025: To Equity Share Capital A/c and Securities Premium A/c', a.outstanding],
              ['1 February 2026: To Equity Share Capital A/c and Securities Premium A/c', b.outstanding],
              ['31 March 2026: To General Reserve A/c', reserve],
            ],
            [['1 April 2025: By Balance b/d', opening]],
          ),
        ],
      },
    ],
    guide: [
      step(1, `Opening balance: ${num(vested)} vested options, ${inr(opening)}`),
      step(1, `Cash of ${inr(a.bank)} on 1 August and ${inr(b.bank)} on 1 February`),
      step(1, 'Share Options Outstanding debited with the value of the options used'),
      step(1, `Equity Share Capital at face value: ${inr(a.capital)} and ${inr(b.capital)}`),
      step(1, `Securities Premium: ${inr(a.premium)} and ${inr(b.premium)}`),
      step(1, `Expired options: ${inr(reserve)} to General Reserve`),
      step(1, 'Account closed without a balance'),
    ],
    watch: [
      'Employees who left before vesting have no part in this year. Their options were never earned.',
      'The premium includes the value of the options, not only the cash above the face value.',
      'Expired options do not go back to profit.',
    ],
  };
}

export const exerciseUnit = unitOf(2, 'Options used and options expired', 'Journal and Share Options Outstanding Account for the year of exercise', {
  build: buildExercise,
  verify(s) {
    const each = grab(s, /granted (\d+) stock options/);
    const [value = NaN, price = NaN, face = NaN] = inText(s);
    const vested = (grab(s, /each of (\d+) employees/) - grab(s, /(\d+) employees left/)) * each;
    const used = (grab(s, /2025, (\d+) employees used/) + grab(s, /another (\d+) did/)) * each;
    return agrees(s, { opening: vested * value, used, bank: used * price, premium: used * price + used * value - used * face, reserve: (vested - used) * value });
  },
});

// ---------------------------------------------------------------- A67.d4

const R = { sp: 'Securities Premium', gr: 'General Reserve', pl: 'Surplus in the Statement of Profit and Loss' } as const;

function buildPurchase(rng: Rng): DeskSheet | null {
  const people = 20 * rng.int(10, 40);
  const joined = people - 5 * rng.int(4, 18);
  const each = 10 * rng.int(5, 20);
  const price = 5 * rng.int(10, 30);
  const cut = 5 * rng.int(3, 8);
  const market = price + cut + 5 * rng.int(1, 4);
  const shares = joined * each;
  const e = purchaseScheme({ shares, fair: price + cut, price, face: 10 });
  const base = 10_000 * Math.max(5, Math.round((e.premium * (0.4 + 0.5 * rng.next())) / 10_000));
  const gr = 10_000 * rng.int(30, 95);
  const pl = 10_000 * rng.int(20, 70);
  const profit = 10_000 * Math.round((e.expense * (2 + 2 * rng.next())) / 10_000);
  const reserves = base + e.premium + gr + pl + profit - e.expense;
  if (joined < people / 2 || new Set([base, gr, pl, profit]).size < 4 || e.expense < 20_000) return null;
  const company = pickCompany(rng);
  const after = pl + profit - e.expense;
  return {
    prompt: {
      text: `${company} set up a stock purchase scheme for its ${people} employees. On 1 October 2025 each of them was offered ${each} equity shares of ₹ 10 at ${inr(price)} a share, payable at once. ${joined} employees accepted for all the shares offered to them and got their shares on that day. The market price was ${inr(market)}. The shares may not be sold for three years, and for this reason a valuer put their fair value at ${inr(price + cut)}. An employee who leaves may keep the shares.\n\nThe profit of the year ended 31 March 2026, before any cost of the scheme, was ${inr(profit)}. The reserves on 1 April 2025 are given below. No dividend was paid.\n\n(a) Pass the journal entries for the scheme.\n(b) Prepare the note on Reserves and Surplus on 31 March 2026.\n(c) State two differences between this scheme and a stock option scheme.`,
      tables: [given([[R.sp, base], [R.gr, gr], [R.pl, pl]], ['Reserve on 1 April 2025', '₹'])],
    },
    conventions: ['Leave out tax.'],
    checkpoints: [
      money('bank', 'Cash received from the employees', e.bank, 'Only those who accepted pay.'),
      money('expense', 'Employee cost', e.expense, 'Fair value, not market price, less the price paid.'),
      money('premium', 'Credited to Securities Premium', e.premium, 'The two debits together, less the face value.', (own) => (own.bank ?? 0) + (own.expense ?? 0) - e.capital),
      money('surplus', 'Surplus on 31 March 2026', after, 'The cost of the scheme lowers the profit of the year.', (own) => pl + profit - (own.expense ?? 0)),
      money('reserves', 'Reserves and Surplus on 31 March 2026', reserves, 'Add the new premium to the old one.', (own) => base + (own.premium ?? 0) + gr + (own.surplus ?? 0)),
    ],
    answer: [
      {
        text: [
          '**(a) Journal**',
          `Shares: ${joined} × ${each} = ${num(shares)}. Cash: ${num(shares)} × ${price} = ${inr(e.bank)}. Employee cost: ${num(shares)} × (${price + cut} − ${price}) = ${inr(e.expense)}.`,
        ].join('\n'),
        tables: [
          journal(`Journal of ${company}`, [
            { on: '1 October 2025', dr: [['Bank', e.bank], ['Employee Compensation Expense', e.expense]], cr: [['Equity Share Capital', e.capital], ['Securities Premium', e.premium]], being: `${num(shares)} shares issued to employees at ${inr(price)}, fair value ${inr(price + cut)}` },
            { on: '31 March 2026', dr: [['Statement of Profit and Loss', e.expense]], cr: [['Employee Compensation Expense', e.expense]], being: 'expense transferred' },
          ]),
        ],
      },
      {
        text: '**(b) Note to accounts**',
        tables: [
          note(1, 'Reserves and Surplus', [
            [`${R.sp}: ${num(base)} + ${num(e.premium)}`, base + e.premium],
            [R.gr, gr],
            [`Surplus: ${num(pl)} + ${num(profit)} − ${num(e.expense)}`, after],
            ['**Total**', reserves],
          ]),
        ],
      },
      {
        text: [
          '**(c) Two differences**',
          '- **Time of the shares.** Here the employees buy shares at once. Under an option scheme they get a right, and may buy shares after the options have vested.',
          '- **Time of the cost.** Here no further service is asked for, so the whole cost belongs to the year of the issue. The cost of options is spread over the vesting period.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Cash of ${inr(e.bank)} for ${num(shares)} shares`),
      step(1, `Employee cost of ${inr(e.expense)}, at fair value and not at market price`),
      step(1, `Face value of ${inr(e.capital)} to Equity Share Capital, and ${inr(e.premium)} to Securities Premium`),
      step(0.5, 'Whole cost charged to the profit of the year'),
      step(0.5, `Securities Premium of ${inr(base + e.premium)} in the note`),
      step(1, `Surplus of ${inr(after)}`),
      step(1, `Total of the note: ${inr(reserves)}`),
      step(1, 'Two real differences, each with both sides'),
    ],
    watch: [
      'The three years without a sale are not a vesting period. Do not spread the cost.',
      'The market price is for shares that can be sold freely. These cannot.',
      'The premium counts from the fair value, not from the price paid.',
    ],
  };
}

export const purchaseUnit = unitOf(4, 'A stock purchase scheme', 'Journal, the note on Reserves and Surplus, and a comparison with options', {
  build: buildPurchase,
  verify(s) {
    const n = grab(s, /once\. (\d+) employees accepted/) * grab(s, /offered (\d+) equity/);
    const [face = NaN, price = NaN, , fair = NaN, profit = NaN] = inText(s);
    const expense = n * fair - n * price;
    const surplus = figure(s, R.pl) + profit - expense;
    const premium = n * (fair - face);
    return agrees(s, { bank: n * price, expense, premium, surplus, reserves: figure(s, R.sp) + figure(s, R.gr) + surplus + premium });
  },
});
