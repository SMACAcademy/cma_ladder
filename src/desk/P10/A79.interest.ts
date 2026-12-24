/** A79.d2: doubtful interest kept in Interest Suspense Account, and a part payment in the next year. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, journal, money, pickPerson } from './company.kit';
import { pickBank } from './A78.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A79');
const TRADE = ['grain merchant', 'cloth merchant', 'timber merchant', 'printer', 'baker', 'builder'] as const;

function build(rng: Rng): DeskSheet | null {
  const loan = 10_000 * rng.int(15, 90);
  const interest = 1000 * Math.round((loan * rng.pick([0.1, 0.11, 0.12, 0.13])) / 1000);
  const paise = rng.pick([40, 45, 55, 60, 65, 70, 75, 80]);
  const debt = loan + interest;
  const cash = (debt * paise) / 100;
  const earned = (interest * paise) / 100;
  const lostInterest = interest - earned;
  const bad = loan - (loan * paise) / 100;
  if (!clean(cash / 10, earned / 10, lostInterest / 10, bad / 10)) return null;
  const who = pickPerson(rng);
  const bank = pickBank(rng);
  const acct = `${who} Loan`;
  return {
    prompt: {
      text: `On 31 March 2026 the loan ledger of ${bank} shows an unsecured balance of ${inr(loan)} due from ${who}, a ${rng.pick(TRADE)}. Interest of ${inr(interest)} for 2025-26 has not been charged yet. The bank has learned that recovery is doubtful, and it uses the interest suspense method.\n\nOn 31 March 2027 ${who} pays ${paise} paise in the rupee on the whole debt, in full settlement. The bank writes off the rest.\n\nPass the journal entries of both years. Prepare the loan account of ${who} and Interest Suspense Account for 2026-27.`,
    },
    conventions: ['No interest is charged for 2026-27, and no provision has been made. The payment covers loan and interest in the same proportion.'],
    checkpoints: [
      money('debt', `Balance due from ${who} on 31 March 2026`, debt, 'The interest is debited to the borrower.'),
      money('cash', 'Cash received', cash, `${paise} paise for each rupee due, interest included.`, (own) => ((own.debt ?? 0) * paise) / 100),
      money('earned', 'Interest credited to income in 2026-27', earned, 'Only the part of the interest that came in.'),
      money('lost', 'Interest Suspense set against the loan account', lostInterest, 'The interest that did not come in.', (own) => interest - (own.earned ?? 0)),
      money('bad', 'Bad debts', bad, 'What is left on the loan account after cash and lost interest.', (own) => (own.debt ?? 0) - (own.cash ?? 0) - (own.lost ?? 0)),
    ],
    answer: [
      {
        text: '**Journal**',
        tables: [
          journal(`Journal of ${bank}`, [
            { on: '31 March 2026', dr: [[acct, interest]], cr: [['Interest Suspense', interest]], being: 'interest for the year charged, recovery doubtful' },
            { on: '31 March 2027', dr: [['Cash', cash]], cr: [[acct, cash]], being: `${paise} paise in the rupee received` },
            { on: '31 March 2027', dr: [['Interest Suspense', earned]], cr: [['Interest', earned]], being: 'interest received taken to income' },
            { on: '31 March 2027', dr: [['Interest Suspense', lostInterest], ['Bad Debts', bad]], cr: [[acct, debt - cash]], being: 'interest and loan not received written off' },
          ]),
        ],
      },
      {
        text: '**Ledger for 2026-27**',
        tables: [
          account(`${who} Loan Account`, ['₹'], [['To Balance b/d', debt]], [['By Cash', cash], ['By Interest Suspense', lostInterest], ['By Bad Debts', bad]]),
          account('Interest Suspense Account', ['₹'], [['To Interest (received)', earned], [`To ${who} Loan (lost)`, lostInterest]], [['By Balance b/d', interest]]),
        ],
      },
      {
        text: `Working: cash ${num(debt)} × ${paise}% = ${num(cash)}. Interest received ${num(interest)} × ${paise}% = ${num(earned)}, lost ${num(lostInterest)}. On 31 March 2026 the ${inr(interest)} in Interest Suspense Account is shown as a liability, or deducted from the advance.`,
      },
    ],
    guide: [
      step(1, `Interest of ${inr(interest)} debited to the borrower and credited to Interest Suspense`),
      step(1, `Cash of ${inr(cash)} on the whole debt`),
      step(1, `Interest of ${inr(earned)} taken to income in 2026-27`),
      step(1, `Lost interest of ${inr(lostInterest)} set against Interest Suspense`),
      step(1, `Bad debts of ${inr(bad)}, for the loan only`),
      step(1, 'Loan account that balances'),
      step(1, 'Interest Suspense Account that closes'),
    ],
    watch: [
      'The interest lost was never income, so it is no bad debt.',
      'Interest is income of the year in which it is received.',
      'Under the rules of the Reserve Bank a bank stops charging interest once an advance is non-performing, and only notes it in a memorandum account. The income shown is the same.',
    ],
  };
}

export const interestUnit = unitOf(2, 'Doubtful interest under the interest suspense method', 'Journal of two years, the loan account and Interest Suspense Account', {
  build,
  verify(s) {
    const [loan = NaN, interest = NaN] = inText(s);
    const share = grab(s, /pays (\d+) paise/) / 100;
    const cash = (loan + interest) * share;
    return agrees(s, { debt: loan + interest, cash, earned: interest * share, lost: interest * (1 - share), bad: loan * (1 - share) });
  },
});
