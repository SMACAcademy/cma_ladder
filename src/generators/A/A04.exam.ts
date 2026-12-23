/**
 * A04 multi-step multiple-choice templates in the form of the exam: the balance of one account after a run of journal
 * entries (c3), the total of a trial balance once two balances are moved (c7), and the Suspense Account that is left
 * after a misplaced balance is put right (c9). Each `verify` works from the printed tables.
 */
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, numericMcq, shows, textMcq, withRetries } from '../shared/objective';
import {
  J,
  JOURNAL_RIGHT,
  ONLY_THESE,
  complete,
  draw,
  err,
  journalTable,
  mcqOk,
  meta,
  naturalSide,
  pickCustomer,
  pickFirm,
  pickYearEnd,
  printedTb,
  readJournal,
  readOpening,
  readPrinted,
  rupees,
  sideSum,
  type Head,
  type Side,
} from './A04.shared';
import { drawFaulty, suspenseAnswer, suspenseConvention } from './A04.trial';

const other = (s: Side): Side => (s === 'dr' ? 'cr' : 'dr');
const column = (s: Side) => (s === 'dr' ? 'debit' : 'credit');

// ---------------------------------------------------------------- c3: one account out of a month's journal

export const mcqBalanceFromJournalTemplate: Template<McqQuestion> = {
  ...meta('A04.mcq-balance-from-journal', 'c3', 'mcq', 'complex', 1),
  generate: withRetries((rng) => {
    const customer = pickCustomer(rng);
    const second = pickCustomer(rng);
    if (second === customer) return null;
    const account = `${customer} A/c`;
    const amt = (lo: number, hi: number, step = 500) => rng.step(lo, hi, step);
    const [opening, sale, returned, elsewhere, discount] = [amt(12000, 40000), amt(30000, 90000), amt(1500, 9000), amt(10000, 60000), amt(300, 1500, 100)];
    const received = amt(15000, 60000);
    const closing = opening + sale - returned - received - discount;
    if (closing < 5000) return null;
    return numericMcq(rng, {
      prompt: rich(`In the books of ${pickFirm(rng)}, ${account} has an opening debit balance of ${rupees(opening)} on 1 June. The journal for June is below. What is the balance of ${account} on 30 June?`, [
        journalTable([
          J('5 June', account, 'Sales A/c', sale),
          J('9 June', 'Sales Returns A/c', account, returned),
          J('14 June', `${second} A/c`, 'Sales A/c', elsewhere),
          J('22 June', 'Bank A/c', account, received),
          J('22 June', 'Discount Allowed A/c', account, discount),
        ]),
      ]),
      conventions: [JOURNAL_RIGHT],
      hints: ['Post only the lines that name this account.', 'The opening balance and the sale are on the debit side; the rest are credits.'],
      working: [
        { title: 'Debit side', text: `${rupees(opening)} + ${rupees(sale)} = ${rupees(opening + sale)}` },
        { title: 'Credit side', text: `${rupees(returned)} + ${rupees(received)} + ${rupees(discount)} = ${rupees(returned + received + discount)}` },
        { title: 'Balance', text: `${rupees(opening + sale)} − ${rupees(returned + received + discount)} = ${rupees(closing)}` },
      ],
      explanation: `${customer} still owes ${rupees(closing)}, a debit balance. The sale to ${second} belongs to another account.`,
      answer: closing,
      errors: [
        err(closing + discount, 'Left out the discount allowed.', 'The discount clears part of the debt, so it is credited to the customer along with the cheque.', true),
        err(closing - opening, 'Left out the opening balance.', 'What was owed on 1 June is part of the account.'),
        err(closing + 2 * returned, 'Added the goods returned.', 'Goods returned reduce what the customer owes.'),
        err(closing + elsewhere, `Posted the sale to ${second} here.`, 'That line debits another customer’s account.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const account = /What is the balance of (.+? A\/c) on 30 June/.exec(q.prompt.text)?.[1];
    const opening = readOpening(q.prompt.text);
    if (!account || !opening) return false;
    return shows(q, readJournal(q.prompt.tables?.[0]).reduce((s, l) => s + (l.debit === account ? l.amount : 0) - (l.credit === account ? l.amount : 0), opening.amount));
  },
};

// ---------------------------------------------------------------- c7: two balances in the wrong column

export const mcqCorrectedTotalTemplate: Template<McqQuestion> = {
  ...meta('A04.mcq-corrected-total', 'c7', 'mcq', 'complex', 1),
  generate: withRetries((rng) => {
    const drHead = rng.pick(['Drawings', 'Sales Returns', 'Discount Allowed'] as Head[]);
    const crHead = rng.pick(['Purchases Returns', 'Commission Received', 'Bank Overdraft'] as Head[]);
    const lines = complete(rng, draw(rng, ['Purchases', 'Sundry Debtors', 'Sundry Creditors', 'Cash in Hand', 'Machinery', 'Rent', drHead, crHead]));
    if (lines === null) return null;
    const printed = rng.shuffle(lines).map((b) => (b.name === drHead || b.name === crHead ? { ...b, side: other(b.side) } : b));
    const [d, c] = [sideSum(printed, 'dr'), sideSum(printed, 'cr')];
    const [a, b] = [drHead, crHead].map((h) => lines.find((l) => l.name === h)?.amount ?? 0) as [number, number];
    const total = sideSum(lines, 'dr');
    if (d === c) return null;
    return numericMcq(rng, {
      prompt: rich(`${pickFirm(rng)} drew up the trial balance below on 31 March ${pickYearEnd(rng)}. The amounts are right, but two balances are in the wrong column. What is the total of each column once both are moved?`, [printedTb(printed, 'Trial balance as drawn up')]),
      conventions: [ONLY_THESE],
      hints: ['Check each line: asset, expense or drawings on the left; liability, income or capital on the right.', 'Moving a balance changes both totals.'],
      working: [
        { title: 'Lines to move', text: `${drHead} ${rupees(a)} to the debit column; ${crHead} ${rupees(b)} to the credit column` },
        { title: 'Debit column', text: `${rupees(d)} + ${rupees(a)} − ${rupees(b)} = ${rupees(total)}` },
        { title: 'Credit column', text: `${rupees(c)} − ${rupees(a)} + ${rupees(b)} = ${rupees(total)}` },
      ],
      explanation: `${drHead} is a debit balance and ${crHead} a credit balance. With both in place, each column totals ${rupees(total)}.`,
      answer: total,
      errors: [
        err(total + b, `Moved only ${drHead}.`, `${crHead} is a credit balance, so it leaves the debit column as well.`, true),
        err(total + a, `Moved only ${crHead}.`, `${drHead} is a debit balance, so it leaves the credit column as well.`),
        err(d, 'Took the debit total as printed.', 'Both totals change when the two balances are moved.'),
        err(c, 'Took the credit total as printed.', 'Both totals change when the two balances are moved.'),
        err(total + a + b, 'Entered both balances in the proper columns but did not take them out of the wrong ones.', 'Each balance may appear only once.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const lines = readPrinted(q.prompt.tables?.[0]).map((b) => ({ ...b, side: naturalSide(b.name) }));
    return shows(q, sideSum(lines, 'dr')) && shows(q, sideSum(lines, 'cr'));
  },
};

// ---------------------------------------------------------------- c9: what is left for the Suspense Account

export const mcqSuspenseAfterMoveTemplate: Template<McqQuestion> = {
  ...meta('A04.mcq-suspense-after-move', 'c9', 'mcq', 'complex', 1),
  generate: withRetries((rng) => {
    const f = drawFaulty(rng);
    if (f === null) return null;
    const gap = sideSum(f.printed, 'dr') - sideSum(f.printed, 'cr');
    const moved = f.misplaced.amount;
    const right = suspenseAnswer(f.residual, column(f.short));
    return textMcq(rng, {
      prompt: rich(`The trial balance of ${pickFirm(rng)} on 31 March ${pickYearEnd(rng)} is below. One balance is in the wrong column, and there is also an error that cannot be traced. How does the corrected trial balance show the Suspense Account?`, [printedTb(f.printed, 'Trial balance as drawn up')]),
      conventions: [ONLY_THESE, suspenseConvention],
      hints: ['Find the misplaced balance and move it; both totals change.', 'Only the difference that is still left goes to the Suspense Account.'],
      working: [
        { title: 'Move', text: `${f.misplaced.name} ${rupees(moved)} belongs in the ${column(f.misplaced.side)} column` },
        { title: 'New totals', text: `Debit ${rupees(sideSum(f.placed, 'dr'))}; credit ${rupees(sideSum(f.placed, 'cr'))}` },
        { title: 'Suspense', text: `The ${column(f.short)} column is short by ${rupees(f.residual)}` },
      ],
      explanation: `Once ${f.misplaced.name} is moved, the ${column(f.short)} column is short by ${rupees(f.residual)}, and the Suspense Account fills that gap.`,
      correct: right,
      errors: [
        err(suspenseAnswer(Math.abs(gap), gap > 0 ? 'credit' : 'debit'), 'Took the difference as printed.', `Part of that gap comes from ${f.misplaced.name}, which is in the wrong column.`, true),
        err(suspenseAnswer(f.residual, column(other(f.short))), 'Put the Suspense Account in the bigger column.', 'It goes in the column that is short.'),
        err(suspenseAnswer(moved, column(f.misplaced.side)), 'Sent the misplaced balance to the Suspense Account.', 'That error has been found, so it is corrected by moving the balance.'),
      ],
    });
  }),
  verify(q) {
    const lines = readPrinted(q.prompt.tables?.[0]).map((b) => ({ ...b, side: naturalSide(b.name) }));
    const gap = sideSum(lines, 'dr') - sideSum(lines, 'cr');
    return gap !== 0 && mcqOk(q, suspenseAnswer(Math.abs(gap), gap > 0 ? 'credit' : 'debit'));
  },
};

export const examStyleTemplates: Template[] = [mcqBalanceFromJournalTemplate, mcqCorrectedTotalTemplate, mcqSuspenseAfterMoveTemplate] as Template[];
