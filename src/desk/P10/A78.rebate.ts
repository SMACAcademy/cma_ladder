/** A78.d1: rebate on three open bills, the entries at the year end, and the two ledger accounts. */
import { daysBetween, discountEarned, dueDate, rebateOnBill } from '@/engine/accounting/bankAccounts';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, journal, money } from './company.kit';
import { pickBank } from './A78.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A78');
const END = new Date(Date.UTC(2026, 2, 31));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October'];
const say = (d: Date) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;

function build(rng: Rng): DeskSheet | null {
  const bills = [0, 1, 2].map((m) => {
    const drawn = new Date(Date.UTC(2026, m, rng.int(2, 26)));
    const months = rng.pick([3, 4, 5, 6]);
    const due = dueDate(drawn, months);
    const [amount, rate, left] = [73_000 * rng.int(1, 8), rng.pick([8, 9, 10, 11, 12]), daysBetween(END, due)];
    return { amount, rate, months, drawn, due, left, rebate: rebateOnBill(amount, rate, left) };
  });
  const closing = bills.reduce((s, b) => s + b.rebate, 0);
  const opening = 100 * rng.int(40, 250);
  const received = 1000 * rng.int(90, 400);
  const income = discountEarned(opening, received, closing);
  if (!clean(...bills.map((b) => b.rebate)) || Math.abs(opening - closing) < 1000 || new Set(bills.map((b) => b.rebate)).size < 3) return null;
  const bank = pickBank(rng);
  return {
    prompt: {
      text: `The books of ${bank} show Rebate on Bills Discounted of ${inr(opening)} on 1 April 2025. During the year ended 31 March 2026 the bank received discount of ${inr(received)}, all of which was credited to Discount on Bills Account. Three discounted bills are open on 31 March 2026.\n\nWork out the rebate on the open bills. Pass the entries for both rebates and for the transfer to the Profit and Loss Account. Prepare Discount on Bills Account and Rebate on Bills Discounted Account.`,
      tables: [{ head: ['Bill', 'Amount, ₹', 'Drawn in 2026 on', 'Term, months', 'Discount rate a year'], rows: bills.map((b, i) => [String(i + 1), num(b.amount), say(b.drawn), String(b.months), `${b.rate}%`]) }],
    },
    conventions: ['Each bill has three days of grace. The rate is a rate per year of 365 days.', 'The opening rebate is brought into Discount on Bills Account by an entry of its own.'],
    checkpoints: [
      ...bills.map((b, i) => money(`b${i + 1}`, `Rebate on bill ${i + 1}`, b.rebate, 'Due date with grace, then the days after 31 March.')),
      money('closing', 'Rebate carried forward on 31 March 2026', closing, 'Add the three.', (own) => (own.b1 ?? 0) + (own.b2 ?? 0) + (own.b3 ?? 0)),
      money('income', 'Discount transferred to the Profit and Loss Account', income, 'The old rebate comes in, the new one goes out.', (own) => received + opening - (own.closing ?? 0)),
    ],
    answer: [
      {
        text: '**Rebate on the open bills**',
        tables: [{ head: ['Bill', 'Due on', 'Days after 31 March', 'Working', 'Rebate, ₹'], rows: [...bills.map((b, i) => [String(i + 1), say(b.due), String(b.left), `${num(b.amount)} × ${b.rate}% × ${b.left} ÷ 365`, num(b.rebate)]), ['**Total**', '', '', '', `**${num(closing)}**`]] }],
      },
      {
        text: '**Journal**',
        tables: [
          journal(`Journal of ${bank}`, [
            { on: '1 April 2025', dr: [['Rebate on Bills Discounted', opening]], cr: [['Discount on Bills', opening]], being: 'discount of last year that belongs to this year brought in' },
            { on: '31 March 2026', dr: [['Discount on Bills', closing]], cr: [['Rebate on Bills Discounted', closing]], being: 'discount for days after the year end carried forward' },
            { on: '31 March 2026', dr: [['Discount on Bills', income]], cr: [['Profit and Loss', income]], being: 'discount earned transferred' },
          ]),
        ],
      },
      {
        text: '**Ledger**',
        tables: [
          account('Discount on Bills Account', ['₹'], [['To Rebate on Bills Discounted', closing], ['To Profit and Loss', income]], [['By Rebate on Bills Discounted', opening], ['By Bills Purchased and Discounted, Customers', received]]),
          account('Rebate on Bills Discounted Account', ['₹'], [['To Discount on Bills', opening], ['To Balance c/d', closing]], [['By Balance b/d', opening], ['By Discount on Bills', closing]]),
        ],
      },
      { text: `The rebate of ${inr(closing)} stands in Schedule 5 under Others. Discount of ${inr(income)} is a part of Interest Earned in Schedule 13.` },
    ],
    guide: [
      step(1, 'Three due dates with grace'),
      step(1, 'Days after 31 March for each bill'),
      step(1, `Rebate of ${inr(closing)} in all`),
      step(0.5, `Opening rebate of ${inr(opening)} brought in`),
      step(1, 'Closing rebate debited to Discount on Bills'),
      step(1, `Transfer of ${inr(income)} to the Profit and Loss Account`),
      step(1, 'Discount on Bills Account that balances'),
      step(0.5, 'Rebate on Bills Discounted Account with its closing balance'),
    ],
    watch: ['The day of 31 March itself belongs to the old year.', 'A bill drawn for months falls due on the same date of a later month, plus three days.', 'Rebate is a liability, not a provision for loss.'],
  };
}

export const rebateUnit = unitOf(1, 'Rebate on bills discounted', 'Rebate on open bills, journal entries and two ledger accounts', {
  build,
  verify(s) {
    const parts = (s.prompt.tables?.[0]?.rows ?? []).map((r) => {
      const [d, m] = (r[2] ?? '').split(' ');
      const left = (Date.UTC(2026, MONTHS.indexOf(m ?? '') + Number(r[3]), Number(d) + 3) - Date.UTC(2026, 2, 31)) / 86_400_000;
      return (Number((r[1] ?? '').replace(/,/g, '')) * parseInt(r[4] ?? '', 10) * left) / 36_500;
    });
    const closing = parts.reduce((a, b) => a + b, 0);
    return agrees(s, { b1: parts[0]!, b2: parts[1]!, b3: parts[2]!, closing, income: grab(s, /received discount of ₹ ([\d,]+)/) + grab(s, /Rebate on Bills Discounted of ₹ ([\d,]+)/) - closing });
  },
});
