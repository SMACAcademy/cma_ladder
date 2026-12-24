/** A32.d4: the same five errors put right before the trial balance, after it, and after the final accounts. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { line, listed, money, pickPeople, pickTrader } from './A29.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [payee, customer] = pickPeople(rng, 2) as [string, string];
  const paid = rng.step(3100, 9400, 100);
  const posted = paid - 100 * rng.pick([9, 18, 27]);
  const cast = rng.step(1200, 4800, 100);
  const computer = rng.step(18_000, 52_000, 2000);
  const sale = rng.step(5100, 9700, 100);
  const entered = sale - 100 * rng.pick([9, 18, 27, 36]);
  const interest = rng.step(700, 2400, 50);
  if (!clean(posted, entered) || new Set([paid - posted, cast, sale - entered, 2 * interest]).size < 4) return null;
  const short = paid - posted;
  const more = sale - entered;
  // Suspense: sales returns and the payee are debited; interest is credited.
  const debitGap = short + cast - 2 * interest;
  if (debitGap < 300) return null;
  const net = computer + more + 2 * interest - cast;
  const firm = pickTrader(rng);
  const dr = (x: string, y: string, n: number) => `${x} Dr. To ${y} ${num(n)}`;
  const PL = 'P&L Adjustment';
  return {
    prompt: {
      text: `The five errors below were made in the books of ${firm} in the year 2025-26.\n\nState how each is put right if it is found (i) before the trial balance, (ii) after the trial balance but before the final accounts, and (iii) after the final accounts. Then prepare the Suspense Account and the Profit and Loss Adjustment Account for stage (iii), if these are the only errors.`,
      tables: [
        listed(['Error', 'What was done'], [
          ['(a)', `${inr(paid)} paid to ${payee}, a supplier, was posted to the debit of ${payee} as ${inr(posted)}.`],
          ['(b)', `The sales returns book was undercast by ${inr(cast)}.`],
          ['(c)', `A computer bought for the office for ${inr(computer)} was entered in the purchases book.`],
          ['(d)', `Goods sold on credit to ${customer} for ${inr(sale)} were entered in the sales book as ${inr(entered)}.`],
          ['(e)', `Interest received of ${inr(interest)} was posted to the debit of Interest Received.`],
        ]),
      ],
    },
    conventions: ['Entries need no narration. Depreciation on the computer is left out. P&L Adjustment is short for Profit and Loss Adjustment.'],
    checkpoints: [
      money('payee', `Amount missing in the account of ${payee}`, short, 'It stands on the right side, so compare the two amounts.'),
      money('interest', 'Correction of Interest Received', 2 * interest, 'It stands on the wrong side.'),
      money('sale', `Correction for ${customer}`, more, 'The sales book gave the wrong figure to two accounts.'),
      money('suspense', 'Balance of suspense before the corrections', debitGap, 'Two accounts lack a debit; one has too much.', (o) => Math.abs((o.payee ?? 0) + cast - (o.interest ?? 0))),
      money('net', 'Balance of the adjustment account', net, 'Bring together the nominal accounts of (b) to (e).', (o) => computer + (o.sale ?? 0) + (o.interest ?? 0) - cast),
    ],
    answer: [
      {
        text: '**1. The three stages**',
        tables: [
          {
            caption: 'Correction at each stage (₹)',
            head: ['Error', '(i) Before the trial balance', '(ii) After the trial balance', '(iii) After the final accounts'],
            rows: [
              ['(a)', `Debit ${payee} with ${num(short)}, with a note`, dr(payee, 'Suspense', short), dr(payee, 'Suspense', short)],
              ['(b)', `Debit Sales Returns with ${num(cast)}, with a note`, dr('Sales Returns', 'Suspense', cast), dr(PL, 'Suspense', cast)],
              ['(c)', dr('Computers', 'Purchases', computer), dr('Computers', 'Purchases', computer), dr('Computers', PL, computer)],
              ['(d)', dr(customer, 'Sales', more), dr(customer, 'Sales', more), dr(customer, PL, more)],
              ['(e)', `Credit Interest Received with ${num(2 * interest)}, with a note`, dr('Suspense', 'Interest Received', 2 * interest), dr('Suspense', PL, 2 * interest)],
            ],
          },
        ],
      },
      {
        text: '**2. Accounts at stage (iii)**',
        tables: [
          account('Suspense Account', ['₹'], [['To Balance b/d', debitGap], ['To P&L Adjustment A/c (e)', 2 * interest]], [[`By ${payee} A/c (a)`, short], ['By P&L Adjustment A/c (b)', cast]]),
          account('Profit and Loss Adjustment Account', ['₹'], [['To Suspense A/c (b)', cast], ['To Capital A/c', net]], [['By Computers A/c (c)', computer], [`By ${customer} A/c (d)`, more], ['By Suspense A/c (e)', 2 * interest]]),
        ],
      },
      { text: `**3. Note.** Errors (c) and (d) touch two accounts, so they need a journal entry even before the trial balance and never enter suspense. Suspense opens with a debit balance of ${inr(debitGap)}, because the debits posted were short by that amount.` },
    ],
    guide: [
      step(1, `(a) ${payee} debited with ${inr(short)} at every stage, through suspense from stage (ii) on`),
      step(1, '(b) A note, then Sales Returns, then the adjustment account, each debited'),
      step(1, '(c) The same entry at stages (i) and (ii), and the adjustment account credited at stage (iii)'),
      step(1, `(d) ${customer} debited with ${inr(more)}, with no use of suspense`),
      step(1, `(e) Twice the interest, ${inr(2 * interest)}, on the credit side`),
      step(1, `Suspense Account that opens with ${inr(debitGap)} and closes`),
      step(1, `Adjustment account with a balance of ${inr(net)} to capital`),
    ],
    watch: [
      'Before the trial balance no Suspense Account exists. A one-sided error is corrected in the account itself.',
      'At stage (iii) only nominal accounts are replaced. Personal and real accounts keep their names.',
      'An amount on the right side needs the difference; an amount on the wrong side needs both amounts together.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [paid, posted] = line(s, '(a)') as [number, number];
  const cast = line(s, '(b)')[0] as number;
  const computer = line(s, '(c)')[0] as number;
  const [sale, entered] = line(s, '(d)') as [number, number];
  const interest = line(s, '(e)')[0] as number;
  // The totals posted: debits short of (a) and (b), but holding interest that should be a credit.
  const debits = posted - paid - cast + interest;
  const credits = -interest;
  return agrees(s, { payee: paid - posted, interest: 2 * interest, sale: sale - entered, suspense: credits - debits, net: computer + sale - entered + 2 * interest - cast });
}

export const stagesUnit = unitsFor('A32')(4, 'The same errors at three stages', 'Corrections side by side, with the two accounts of the last stage', { build, verify });
