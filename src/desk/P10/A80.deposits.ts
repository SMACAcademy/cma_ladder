/** A80.d1: a security deposit from its calculation to the ledger over two years, with interest set against the bills. */
import { interestFor, securityDeposit } from '@/engine/accounting/electricityAccounts';
import { pickSupplier } from '@/generators/A/A80.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, journal, money } from './company.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A80');

function build(rng: Rng): DeskSheet | null {
  const x = { kw: 50 * rng.int(1, 6), loadFactor: 10 * rng.int(4, 8), cycle: rng.pick([30, 60]), tariff: rng.int(6, 10) };
  const days = x.cycle + 45;
  const daily = (x.kw * x.loadFactor * 24) / 100;
  const deposit = securityDeposit({ kw: x.kw, loadFactor: x.loadFactor, days, tariff: x.tariff });
  const r1 = rng.int(6, 8);
  const r2 = r1 + rng.pick([-1, 1]);
  const [month, months] = rng.pick([['1 July 2024', 9], ['1 October 2024', 6], ['1 December 2024', 4]] as const);
  const i1 = interestFor(deposit, r1, months);
  const i2 = interestFor(deposit, r2, 12);
  if (!clean(deposit, i1, i2) || i1 === i2) return null;
  const name = pickSupplier(rng);
  return {
    prompt: {
      text: `A factory received a connection from ${name} on ${month} and paid the security deposit on the same day. Its load is ${x.kw} kW, the load factor of its category is ${x.loadFactor}%, bills are sent every ${x.cycle} days, and the tariff is ₹ ${x.tariff} for each unit. The deposit covers the billing cycle and 45 more days.\n\nInterest on the deposit is ${r1}% a year for 2024-25 and ${r2}% a year for 2025-26. The interest of each year is credited to the bill of the next June.\n\nWork out the deposit. Pass the journal entries up to 31 March 2026, without closing entries, and prepare Security Deposit Account and Interest Accrued on Security Deposit Account for 2025-26.`,
    },
    conventions: ['The load is counted for 24 hours a day. Interest runs in months. The deposit stays the same in both years.'],
    checkpoints: [
      money('deposit', 'Security deposit', deposit, 'Units of a day, times days, times tariff.'),
      money('i1', 'Interest accrued on 31 March 2025', i1, 'Count the months from the day of the deposit.', (own) => interestFor(own.deposit ?? 0, r1, months)),
      money('i2', 'Interest accrued on 31 March 2026', i2, 'A whole year at the new rate.', (own) => interestFor(own.deposit ?? 0, r2, 12)),
      money('owed', 'Owed to the factory on 31 March 2026, deposit and interest', deposit + i2, 'The interest of the first year has been settled.', (own) => (own.deposit ?? 0) + (own.i2 ?? 0)),
    ],
    answer: [
      { text: `**Security deposit**\nUnits a day: ${num(x.kw)} × ${x.loadFactor}% × 24 = ${num(daily)}.\nDays: ${x.cycle} + 45 = ${days}.\nDeposit: ${num(daily)} × ${days} × ${x.tariff} = ${inr(deposit)}.\n\n**Interest**\n2024-25: ${num(deposit)} × ${r1}% × ${months} ÷ 12 = ${inr(i1)}.\n2025-26: ${num(deposit)} × ${r2}% = ${inr(i2)}.` },
      {
        text: '**Journal**',
        tables: [
          journal(`Journal of ${name}`, [
            { on: month, dr: [['Bank', deposit]], cr: [['Security Deposit', deposit]], being: 'deposit received from the factory' },
            { on: '31 March 2025', dr: [['Interest Expense', i1]], cr: [['Interest Accrued on Security Deposit', i1]], being: `interest for ${months} months at ${r1}%` },
            { on: 'June 2025', dr: [['Interest Accrued on Security Deposit', i1]], cr: [['Sale of Electricity', i1]], being: 'interest set against the bill of June' },
            { on: '31 March 2026', dr: [['Interest Expense', i2]], cr: [['Interest Accrued on Security Deposit', i2]], being: `interest for the year at ${r2}%` },
          ]),
        ],
      },
      {
        text: '**Ledger, 2025-26**',
        tables: [
          account('Security Deposit Account', ['₹'], [['To Balance c/d', deposit]], [['By Balance b/d', deposit]]),
          account('Interest Accrued on Security Deposit Account', ['₹'], [['To Sale of Electricity', i1], ['To Balance c/d', i2]], [['By Balance b/d', i1], ['By Interest Expense', i2]]),
        ],
      },
      { text: `On 31 March 2026 ${name} owes the factory ${num(deposit)} + ${num(i2)} = ${inr(deposit + i2)}. The entry of June 2025 records only the part of the sale that was settled with interest. The rest of the bill is paid in money.` },
    ],
    guide: [
      step(1, `Units of a day and ${days} days`),
      step(1, `Deposit of ${inr(deposit)} with its entry`),
      step(1, `Interest of ${inr(i1)} for ${months} months`),
      step(1, 'Interest set against the bill of June 2025'),
      step(1, `Interest of ${inr(i2)} at the new rate`),
      step(0.5, 'Security Deposit Account, carried forward unchanged'),
      step(1, 'Interest Accrued Account with both years'),
      step(0.5, `Total owed of ${inr(deposit + i2)}`),
    ],
    watch: ['The deposit is a liability. It never goes to the Statement of Profit and Loss.', 'The billing cycle is added to the 45 days.', 'Interest set against a bill does not lower the sale. It settles a part of it.'],
  };
}

export const depositsUnit = unitOf(1, 'Security deposit of a consumer', 'Calculation, journal entries and two ledger accounts', {
  build,
  verify(s) {
    const deposit = (grab(s, /load is (\d+) kW/) * grab(s, /category is (\d+)%/) * 24 * (grab(s, /every (\d+) days/) + 45) * grab(s, /tariff is ₹ (\d+)/)) / 100;
    const m = { July: 9, October: 6, December: 4 }[/on 1 (\w+) 2024/.exec(s.prompt.text)?.[1] as 'July'];
    const i2 = (deposit * grab(s, /and (\d+)% a year for 2025-26/)) / 100;
    return agrees(s, { deposit, i1: ((deposit * grab(s, /deposit is (\d+)% a year/)) / 100) * (m / 12), i2, owed: deposit + i2 });
  },
});
