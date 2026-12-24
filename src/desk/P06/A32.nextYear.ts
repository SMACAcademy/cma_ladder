/** A32.d2: errors of a closed year: Profit and Loss Adjustment Account, Suspense Account, and the capital brought forward. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, journal, line, listed, money, pickPeople, pickTrader } from './A29.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [customer, owner] = pickPeople(rng, 2) as [string, string];
  const stock = rng.step(4000, 12_000, 500);
  const returns = rng.step(2500, 8500, 100);
  const store = rng.step(24_000, 60_000, 2000);
  const salary = rng.step(6000, 18_000, 500);
  const paid = rng.step(3200, 8800, 100);
  const premium = rng.step(5000, 14_000, 500);
  const capital = rng.step(3_00_000, 6_00_000, 10_000);
  const profitLast = rng.step(1_40_000, 2_80_000, 5000);
  const credits = store + premium;
  const debits = stock + returns + salary;
  const net = credits - debits;
  const opening = 2 * paid - returns; // credit balance brought forward
  if (net <= 3000 || !clean(opening) || new Set([stock, returns, salary, premium, paid]).size < 5) return null;
  const newCapital = capital + net - premium;
  const firm = pickTrader(rng);
  return {
    prompt: {
      text: `${firm}, owned by ${owner}, closed its accounts for the year ended 31 March 2026 with a net profit of ${inr(profitLast)} and a capital of ${inr(capital)}. The difference in the trial balance, ${inr(opening)}, was carried forward on the credit side of a Suspense Account. In May 2026 all the errors are found. They belong to the year 2025-26.\n\nPass journal entries, prepare the Profit and Loss Adjustment Account and the Suspense Account, and find the correct profit of 2025-26 and the correct capital on 1 April 2026.`,
      tables: [
        listed(['Error', 'What was found'], [
          ['(a)', `Closing stock was overcast by ${inr(stock)}.`],
          ['(b)', `The total of the sales returns book for March, ${inr(returns)}, was not posted. The customers’ accounts are right.`],
          ['(c)', `Wages of ${inr(store)} for building a new store were debited to Wages.`],
          ['(d)', `Salaries of ${inr(salary)} for March were neither paid nor recorded.`],
          ['(e)', `A receipt of ${inr(paid)} from ${customer}, a customer, was posted to the debit of ${customer}.`],
          ['(f)', `The premium of ${inr(premium)} on the life insurance of ${owner} was debited to Insurance.`],
        ]),
      ],
    },
    conventions: ['The store was completed on 31 March 2026, so no depreciation arises. The Profit and Loss Adjustment Account and drawings are closed to capital.'],
    checkpoints: [
      money('debits', 'Total of the errors that made the profit too high', debits, 'Stock, returns and salaries.'),
      money('credits', 'Total of the errors that made the profit too low', credits, 'Wages of the store, and the private premium.'),
      money('net', 'Net amount taken to capital from the adjustment account', net, 'The difference between the two totals.', (o) => Math.abs((o.credits ?? 0) - (o.debits ?? 0))),
      money('profit', 'Correct net profit of 2025-26', profitLast + net, 'The profit shown, corrected by the balance of the adjustment account.', (o) => profitLast + (o.credits ?? 0) - (o.debits ?? 0)),
      money('capital', 'Correct capital on 1 April 2026', newCapital, 'The adjustment raises it, and the premium is drawings.', (o) => capital + (o.credits ?? 0) - (o.debits ?? 0) - premium),
    ],
    answer: [
      {
        text: '**1. Journal**',
        tables: [
          journal(`Journal of ${firm}, May 2026`, [
            { on: '(a)', dr: [['Profit and Loss Adjustment', stock]], cr: [['Stock', stock]], being: 'closing stock of last year overcast, now corrected' },
            { on: '(b)', dr: [['Profit and Loss Adjustment', returns]], cr: [['Suspense', returns]], being: 'total of the sales returns book not posted last year' },
            { on: '(c)', dr: [['Buildings', store]], cr: [['Profit and Loss Adjustment', store]], being: 'wages spent on a new store, charged to Wages last year' },
            { on: '(d)', dr: [['Profit and Loss Adjustment', salary]], cr: [['Outstanding Salaries', salary]], being: 'salaries for March 2026 not recorded' },
            { on: '(e)', dr: [['Suspense', 2 * paid]], cr: [[customer, 2 * paid]], being: 'receipt posted to the wrong side, now put right' },
            { on: '(f)', dr: [['Drawings', premium]], cr: [['Profit and Loss Adjustment', premium]], being: `private premium of ${owner} charged to Insurance last year` },
            { dr: [['Profit and Loss Adjustment', net]], cr: [['Capital', net]], being: 'balance of the adjustment account transferred' },
            { dr: [['Capital', premium]], cr: [['Drawings', premium]], being: 'drawings of last year closed to capital' },
          ]),
        ],
      },
      {
        text: '**2. Ledger accounts**',
        tables: [
          account('Profit and Loss Adjustment Account', ['₹'], [['To Stock A/c (a)', stock], ['To Suspense A/c (b)', returns], ['To Outstanding Salaries A/c (d)', salary], ['To Capital A/c', net]], [['By Buildings A/c (c)', store], ['By Drawings A/c (f)', premium]]),
          account('Suspense Account', ['₹'], [[`To ${customer} A/c (e)`, 2 * paid]], [['By Balance b/d', opening], ['By Profit and Loss Adjustment A/c (b)', returns]]),
        ],
      },
      {
        text: [
          '**3. Correct figures**',
          `- Errors that made the profit too high: ${inr(stock)} + ${inr(returns)} + ${inr(salary)} = ${inr(debits)}.`,
          `- Errors that made it too low: ${inr(store)} + ${inr(premium)} = ${inr(credits)}.`,
          `- Correct net profit of 2025-26: ${inr(profitLast)} + ${inr(credits)} − ${inr(debits)} = ${inr(profitLast + net)}.`,
          `- Correct capital on 1 April 2026: ${inr(capital)} + ${inr(net)} − ${inr(premium)} = ${inr(newCapital)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `(a) and (d): the adjustment account debited with ${inr(stock)} and ${inr(salary)}`),
      step(1, `(b): ${inr(returns)} debited to the adjustment account and credited to suspense`),
      step(0.5, `(c): Buildings debited with ${inr(store)}`),
      step(0.5, `(e): ${customer} credited with twice the receipt, ${inr(2 * paid)}, through suspense`),
      step(1, `(f): Drawings debited with ${inr(premium)}`),
      step(1, `Profit and Loss Adjustment Account closed to capital with ${inr(net)}`),
      step(0.5, 'Suspense Account that closes without a balance'),
      step(0.5, `Correct profit of ${inr(profitLast + net)}`),
      step(1, `Correct capital of ${inr(newCapital)}, after the drawings`),
    ],
    watch: [
      'Never debit or credit Wages, Salaries or Sales Returns of this year with an error of last year.',
      'Closing stock of last year is opening stock now, so the Stock Account itself is corrected.',
      'The premium raises last year’s profit and is drawings as well, so it does not change the capital in the end.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const one = (k: string) => line(s, k)[0] as number;
  const debits = one('(a)') + one('(b)') + one('(d)');
  const credits = one('(c)') + one('(f)');
  const net = credits - debits;
  const closes = 2 * one('(e)') === one('(b)') + grab(s, /trial balance, ₹ ([\d,]+)/);
  return closes && agrees(s, { debits, credits, net, profit: grab(s, /net profit of ₹ ([\d,]+)/) + net, capital: grab(s, /a capital of ₹ ([\d,]+)/) + net - one('(f)') });
}

export const nextYearUnit = unitsFor('A32')(2, 'Errors of a year that is closed', 'Journal, Profit and Loss Adjustment Account, Suspense Account and corrected capital', { build, verify });
