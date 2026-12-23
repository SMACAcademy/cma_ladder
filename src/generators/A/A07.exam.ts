/**
 * A07 multiple choice on what a bank reconciliation statement is (c1), and the longer problems: the adjusted cash
 * book balance together with the pass book balance (c7), a deposit entered on the wrong side of the cash book (c4),
 * and cheques only partly cleared (c2).
 */
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, answerText, numericMcq, shows, textMcq, withRetries } from '../shared/objective';
import { adjustedBalance, otherBalance, readItems, readStart } from './A07.check';
import { WHY, adjustedOf, buildCase, casePrompt, dOf, itemsTable, startConvention, targetOf, transpose } from './A07.model';
import { NOT_ADJUSTED, WHOLE, err, meta, pickCustomer, pickFirm, pickSupplier, pickYear, rupees, rupeesIn, statementDate, sumOf } from './A07.shared';

// ---------------------------------------------------------------- c1: what the statement is

const TRUE_POINTS: [text: string, why: string][] = [
  ['It explains why two balances of one date differ', 'It lists each item that makes the cash book balance and the pass book balance of one day unequal.'],
  ['It is drawn up by the firm, and not by the bank', 'The firm holds both the cash book and a copy of the bank’s record, so the firm compares them.'],
  ['It is a statement and not an account in the ledger', 'Nothing is posted from it; it only sets out the items that separate the two balances.'],
  ['It can bring to light mistakes in the cash book', 'Ticking one book against the other shows entries that are missing or wrong.'],
  ['It may be drawn up at the end of any month', 'It is prepared whenever the firm wants to check the bank balance, not only at the year end.'],
];
const FALSE_POINTS: [text: string, mistake: string, why: string][] = [
  ['It is sent to the firm by the bank every month', 'Took the bank statement for the reconciliation statement.', 'The bank sends the pass book or bank statement; the firm itself prepares the reconciliation.'],
  ['It is a ledger account whose two sides must agree', 'Took the statement for an account.', 'It has no debit and credit postings; it starts from one balance and arrives at the other.'],
  ['It compares the cash in hand with the cash book', 'Mixed up the bank balance with cash in hand.', 'It deals with the bank column only; cash in hand is checked by counting it.'],
  ['It replaces the bank column of the cash book', 'Took the statement for a book of account.', 'The cash book goes on as before; the statement only explains a difference on one date.'],
  ['It shows the profit made on bank dealings', 'Took the statement for a part of the final accounts.', 'It says nothing about profit; it explains the gap between two balances.'],
  ['It is needed only when the firm has an overdraft', 'Limited the statement to overdrafts.', 'The two books can differ whether the balance is favourable or overdrawn.'],
];

export const mcqStatementNatureTemplate: Template<McqQuestion> = {
  ...meta('A07.mcq-statement-nature', 'c1', 'mcq', 'easy', 1),
  generate(rng) {
    const [text, why] = rng.pick(TRUE_POINTS);
    const wrong = rng.shuffle(FALSE_POINTS).slice(0, 3);
    const firm = pickFirm(rng).name;
    return textMcq(rng, {
      prompt: rich(rng.pick([`The accountant of ${firm} prepares a bank reconciliation statement. Which of these is true of it?`, `Which of these correctly describes the bank reconciliation statement of ${firm}?`])),
      conventions: [],
      hints: ['Who prepares it, from which two records, and for what?'],
      working: [{ title: 'What it is', text: 'A statement the firm draws up on a date to explain the gap between its cash book (bank column) and the pass book.' }],
      explanation: why,
      correct: text,
      errors: wrong.map(([value, mistake, because], i) => err(value, mistake, because, i === 0 ? true : undefined)),
    });
  },
  verify: (q) => q.options.filter((o) => TRUE_POINTS.some(([t]) => t === o.text)).length === 1 && TRUE_POINTS.some(([t]) => t === answerText(q)),
};

// ---------------------------------------------------------------- c7: both balances

const both = (cash: number, pass: number) => `Cash book ${rupees(cash)}; pass book ${rupees(pass)}`;

export const mcqBothBalancesTemplate: Template<McqQuestion> = {
  ...meta('A07.mcq-both-balances', 'c7', 'mcq', 'complex', 2),
  generate: withRetries((rng) => {
    const c = buildCase(rng, { book: 'cash', overdraft: false, adjusted: true, mix: { timing: [2, 2], bank: [1, 2], cbError: [0, 1], bankError: [0, 0], simpleTiming: true } });
    if (c === null || c.items.length > 4) return null;
    const adj = adjustedOf(c);
    const pass = targetOf(c);
    const timing = pass - adj;
    const fix = adj - c.start;
    const wrongFix = c.start - fix;
    if ([adj - timing, wrongFix, wrongFix + timing, c.start + timing].some((v) => v < 1000)) return null;
    const timed = c.items.filter((i) => i.kind === 'issued' || i.kind === 'deposited');
    const fixed = c.items.filter((i) => !timed.includes(i));
    const list = (items: typeof c.items) => items.map((i) => `${i.label} ${dOf(i) > 0 ? '+' : '-'}${rupees(i.amount)}`).join('; ');
    return textMcq(rng, {
      prompt: casePrompt(c, 'The firm first enters in the cash book whatever belongs there, and then draws up the bank reconciliation statement. Which pair of balances does it find?'),
      conventions: [startConvention(c, true), NOT_ADJUSTED, 'The options give the adjusted cash book balance first. Both balances are favourable.'],
      hints: ['Which items has the cash book missed or recorded wrongly? Enter those first.', 'The cheques still being cleared are left for the statement.'],
      working: [
        { title: 'Adjusted cash book', text: `${rupees(c.start)}; ${list(fixed)}: ${rupees(adj)}` },
        { title: 'Pass book', text: `${rupees(adj)}; ${list(timed)}: ${rupees(pass)}` },
      ],
      explanation: `The cash book is corrected only for what it missed or got wrong, which gives ${rupees(adj)}. The cheques still being cleared then explain the rest of the way to the pass book balance of ${rupees(pass)}.`,
      correct: both(adj, pass),
      errors: [
        err(both(adj, adj - timing), 'Turned the cheques still being cleared the wrong way round.', timed.map((i) => WHY[i.kind]).join(' '), true),
        err(both(c.start + timing, pass), 'Entered the cheques still being cleared in the cash book.', 'They are already in the cash book. It is the other items that it lacks.'),
        err(both(wrongFix, wrongFix + timing), 'Entered the missing items on the wrong side of the cash book.', fixed.map((i) => WHY[i.kind]).join(' ')),
      ],
    });
  }),
  verify(q) {
    const s = readStart(q.prompt.text);
    const reads = readItems(q.prompt.tables?.[0]);
    if (s === null || reads === null || s.book !== 'cash') return false;
    return answerText(q) === both(adjustedBalance(s.balance, reads), otherBalance('cash', s.balance, reads));
  },
};

// ---------------------------------------------------------------- c4: a deposit on the wrong side

export const mcqWrongSideTemplate: Template<McqQuestion> = {
  ...meta('A07.mcq-wrong-side', 'c4', 'mcq', 'complex', 2),
  generate: withRetries((rng) => {
    const x = rng.step(2000, 15000, 100);
    const paid = rng.step(1200, 9900, 10);
    const shown = transpose(paid);
    if (shown === null || shown === paid) return null;
    const out = rng.step(2000, 12000, 100);
    const start = rng.step(30000, 90000, 100);
    const slip = shown - paid;
    const pass = start + 2 * x + slip + out;
    const f = pickFirm(rng);
    const items = [
      { text: `A cheque of ${rupees(x)} received from ${pickCustomer(rng)} was banked, but it was entered on the payments side of the bank column.` },
      { text: `A cheque of ${rupees(paid)} issued to ${pickSupplier(rng)} was entered in the cash book as ${rupees(shown)}. The bank has paid it.` },
      { text: `Cheques of ${rupees(out)} issued in March had not been presented by 31 March.` },
    ];
    return numericMcq(rng, {
      prompt: rich(`On ${statementDate(pickYear(rng))} the bank column of the cash book of ${f.name} showed a debit balance of ${rupees(start)}. The items below are the only differences. What is the balance as per the pass book?`, [itemsTable(items)]),
      conventions: ['The debit balance in the cash book is a favourable balance.', 'The bank credited the deposit correctly in March.', WHOLE],
      hints: ['A receipt entered as a payment does harm twice: the receipt is missing and a payment is there that never happened.', 'For the cheque entered at a wrong amount, only the difference counts.'],
      working: [
        { title: 'Deposit on the wrong side', text: `Add 2 × ${rupees(x)} = ${rupees(2 * x)}` },
        { title: 'Cheque at a wrong amount', text: `${slip > 0 ? 'Entered too high: add' : 'Entered too low: deduct'} ${rupees(Math.abs(slip))}` },
        { title: 'Not presented', text: `Add ${rupees(out)}` },
        { title: 'Pass book', text: `${rupees(start)} + ${rupees(2 * x)} ${slip > 0 ? '+' : '-'} ${rupees(Math.abs(slip))} + ${rupees(out)} = ${rupees(pass)}` },
      ],
      explanation: `The deposit lowered the cash book by ${rupees(x)} when it should have raised it by ${rupees(x)}, so the pass book is higher by twice the cheque. With the other two items the pass book shows ${rupees(pass)}.`,
      answer: pass,
      errors: [
        err(pass - x, 'Adjusted the deposit only once.', 'The cash book both left out the receipt and showed a payment, so the gap is twice the cheque.', true),
        err(pass - 2 * slip, 'Adjusted the cheque entered at a wrong amount the wrong way.', slip > 0 ? 'The cash book deducted too much, so the pass book is higher.' : 'The cash book deducted too little, so the pass book is lower.'),
        err(pass - 2 * out, 'Deducted the cheques not yet presented.', 'The bank has not paid them, so the pass book is higher.'),
        err(pass - 2 * x, 'Left out the deposit because the bank had recorded it correctly.', 'The bank is right and the cash book is wrong, so the two balances differ.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const start = rupeesIn(q.prompt.text)[0] ?? NaN;
    const [a = '', b = '', c = ''] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r[1] ?? '');
    const [right = NaN, entered = NaN] = rupeesIn(b);
    // What the cash book would have shown without its two errors, then the cheques the bank has still to pay.
    const deposit = rupeesIn(a)[0] ?? NaN;
    const corrected = start + deposit + deposit + entered - right;
    return /payments side/.test(a) && /not been presented/.test(c) && shows(q, corrected + (rupeesIn(c)[0] ?? NaN));
  },
};

// ---------------------------------------------------------------- c2: cheques partly cleared

export const mcqPartlyClearedTemplate: Template<McqQuestion> = {
  ...meta('A07.mcq-partly-cleared', 'c2', 'mcq', 'complex', 2),
  generate: withRetries((rng) => {
    const issued = rng.step(20000, 60000, 500);
    const presented = rng.step(Math.round(issued * 0.4), Math.round(issued * 0.8), 500);
    const paidIn = rng.step(20000, 60000, 500);
    const credited = rng.step(Math.round(paidIn * 0.4), Math.round(paidIn * 0.8), 500);
    const [u, d] = [issued - presented, paidIn - credited];
    if (Math.abs(u - d) < 1000 || Math.abs(presented - credited) < 1000) return null;
    const toCash = rng.bool();
    const start = rng.step(35000, 95000, 500);
    const move = toCash ? d - u : u - d;
    const f = pickFirm(rng);
    const [from, to] = toCash ? ['pass book', 'cash book'] : ['cash book', 'pass book'];
    const side = toCash ? 'credit' : 'debit';
    return numericMcq(rng, {
      prompt: rich(
        `On ${statementDate(pickYear(rng))} the ${from} of ${f.name} showed a ${side} balance of ${rupees(start)}. In March the firm issued cheques of ${rupees(issued)}, of which ${rupees(presented)} were presented by 31 March. It paid in cheques of ${rupees(paidIn)}, of which ${rupees(credited)} were credited by 31 March. What balance does the ${to} show?`,
      ),
      conventions: [`The ${side} balance in the ${from} is a favourable balance.`, 'All the cheques are in the cash book. There is no other difference.', WHOLE],
      hints: ['Only the cheques the bank has not yet dealt with cause a difference.', `Find the two amounts still outstanding, then decide which raises and which lowers the ${to} figure.`],
      working: [
        { title: 'Not presented', text: `${rupees(issued)} - ${rupees(presented)} = ${rupees(u)}` },
        { title: 'Not credited', text: `${rupees(paidIn)} - ${rupees(credited)} = ${rupees(d)}` },
        { title: to === 'cash book' ? 'Cash book' : 'Pass book', text: toCash ? `${rupees(start)} - ${rupees(u)} + ${rupees(d)} = ${rupees(start + move)}` : `${rupees(start)} + ${rupees(u)} - ${rupees(d)} = ${rupees(start + move)}` },
      ],
      explanation: `Cheques of ${rupees(u)} are still to be presented and cheques of ${rupees(d)} still to be credited. Starting from the ${from}, the first are ${toCash ? 'deducted' : 'added'} and the second ${toCash ? 'added' : 'deducted'}.`,
      answer: start + move,
      errors: [
        err(start - move, 'Took the two outstanding amounts the wrong way round.', 'Cheques not presented leave the pass book higher than the cash book; cheques not credited leave it lower.', true),
        err(start + (toCash ? credited - presented : presented - credited), 'Used the cheques already cleared.', 'Those are in both books. Only the cheques still outstanding cause a difference.'),
        err(start + (toCash ? paidIn - issued : issued - paidIn), 'Used all the cheques of the month.', 'Part of them had been cleared by 31 March and are in both books.'),
        err(start + u + d, 'Added both outstanding amounts.', 'The two work in opposite directions.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const [start = NaN, issued = NaN, presented = NaN, paidIn = NaN, credited = NaN] = rupeesIn(q.prompt.text);
    const passHigherBy = sumOf([issued, credited]) - sumOf([presented, paidIn]);
    return shows(q, /the pass book of/.test(q.prompt.text) ? start - passHigherBy : start + passHigherBy);
  },
};

export const examOnlyTemplates: Template[] = [mcqStatementNatureTemplate, mcqBothBalancesTemplate, mcqWrongSideTemplate, mcqPartlyClearedTemplate];
