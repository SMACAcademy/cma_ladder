/**
 * A13 templates built on the case model: the Income and Expenditure Account, the closing Balance Sheet and
 * the opening statement of affairs as formats, the two final statements as a set (exam size), and the
 * closing cash, the surplus, the closing capital fund and the Balance Sheet total as figures. Each `verify`
 * reads the printed tables back through A13.check.ts and rebuilds the statements by its own route.
 */
import type { FormatQuestion, NumericQuestion, Table } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  BS_COLUMNS,
  IE_COLUMNS,
  alternativesFor,
  bsErrors,
  bsRows,
  buildCase,
  caseConventions,
  closingTable,
  figuresOf,
  ieErrors,
  ieRows,
  openingTable,
  rpTable,
  workingNotes,
  type CaseModel,
  type CaseOptions,
  type Figures,
} from './A13.case';
import { booksFrom, rebuild, type Rebuilt } from './A13.check';
import {
  FY_END,
  PRACTICE,
  T_FORM,
  WHOLE_ANSWER,
  err,
  formatBody,
  formatOk,
  meta,
  near,
  numericBody,
  readAmount,
  rupees,
  yearEnd,
  yearStart,
  type Body,
} from './A13.shared';

/** Build a case, trying a few draws so an awkward one does not reject the whole attempt. */
function caseFor(rng: Rng, opts: CaseOptions = {}, ok: (m: CaseModel, x: Figures) => boolean = () => true): CaseModel | null {
  for (let i = 0; i < 6; i++) {
    const m = buildCase(rng, opts);
    if (m !== null && ok(m, figuresOf(m))) return m;
  }
  return null;
}

const tablesOf = (q: { prompt: { tables?: Table[] } }) => q.prompt.tables;

function rebuilt(q: { prompt: { tables?: Table[] }; conventions: string[] }): Rebuilt | null {
  const b = booksFrom(tablesOf(q), q.conventions);
  return b === null ? null : rebuild(b);
}

type FormatBody = Body<FormatQuestion>;

const IE_DISTRACTORS = ['By Legacy', 'To Purchase of Furniture', 'By Sale of Old Furniture', 'By Life Membership Fees', 'To Balance c/d', 'By Balance b/d'];
const BS_DISTRACTORS = ['Legacy', 'Excess of Income over Expenditure', 'Depreciation on Furniture', 'Subscriptions Received', 'Sale of Old Furniture'];

/** A format body with the A13 label synonyms. */
function a13Format(rng: Rng, p: Parameters<typeof formatBody>[1]): FormatBody | null {
  const body = formatBody(rng, p);
  return body === null ? null : { ...body, alternatives: alternativesFor(body.answer) };
}

function ieBody(rng: Rng, m: CaseModel, x: Figures, prompt: FormatBody['prompt'], conventions: string[]): FormatBody | null {
  return a13Format(rng, {
    prompt,
    conventions: [...conventions, PRACTICE],
    hints: [
      'Only revenue items of this year go in: leave out capital receipts and payments, and the cash balances.',
      'Adjust subscriptions, salaries and the consumable for the balances at the start and the end.',
      'Rows already filled in need no adjustment; the surplus or deficit balances the account.',
    ],
    working: workingNotes(m, x).filter((w) => !/Capital fund|Fund$/.test(w.title) && w.title !== m.fund?.name),
    explanation: `Income of ${rupees(x.income)} against expenditure of ${rupees(x.expenditure)} gives ${x.surplus > 0 ? 'a surplus' : 'a deficit'} of ${rupees(Math.abs(x.surplus))}, carried to the capital fund.`,
    title: `Income and Expenditure Account of ${m.org.name} for the year ended ${yearEnd(m.y)}`,
    columns: IE_COLUMNS,
    answer: ieRows(m, x),
    distractors: IE_DISTRACTORS,
    errors: ieErrors(m),
  });
}

function bsBody(rng: Rng, m: CaseModel, x: Figures, prompt: FormatBody['prompt'], conventions: string[]): FormatBody | null {
  return a13Format(rng, {
    prompt,
    conventions: [...conventions, PRACTICE],
    hints: [
      'Capital fund: opening capital fund plus capital receipts plus the surplus (or less the deficit).',
      'Every balance on 31 March is here: outstanding and advance subscriptions, creditors, stock, prepaid items.',
      'Cash and bank is the closing balance of the Receipts and Payments Account.',
    ],
    working: workingNotes(m, x).filter((w) => /Capital fund|Depreciation/.test(w.title) || w.title === m.fund?.name),
    explanation: `The capital fund closes at ${rupees(x.capitalFund2)}; with the other liabilities and every asset on 31 March, both sides total ${rupees(x.bsTotal)}.`,
    title: `Balance Sheet of ${m.org.name} as at ${yearEnd(m.y)}`,
    columns: BS_COLUMNS,
    answer: bsRows(m, x),
    distractors: BS_DISTRACTORS,
    errors: bsErrors(m),
  });
}

const caseText = (rng: Rng, m: CaseModel, what: string) =>
  rng.pick([
    `From the Receipts and Payments Account of ${m.org.name}, ${m.org.city}, for the year ended ${yearEnd(m.y)}, its balances on ${yearStart(m.y)} and the information below, ${what}`,
    `The treasurer of ${m.org.name} gives you the balances on ${yearStart(m.y)}, the Receipts and Payments Account for the year ended ${yearEnd(m.y)} and the closing information below. ${what.charAt(0).toUpperCase()}${what.slice(1)}`,
  ]);

// ---------------------------------------------------------------- the Income and Expenditure Account

export const formatIeTemplate: Template<FormatQuestion> = {
  ...meta('A13.format-income-and-expenditure', 'c1', 'format', 'medium', 5, 4),
  generate(rng) {
    const m = caseFor(rng);
    if (m === null) return null;
    const x = figuresOf(m);
    const text = caseText(rng, m, `prepare the Income and Expenditure Account of the year to ${yearEnd(m.y)}.`);
    return ieBody(rng, m, x, rich(text, [openingTable(m), rpTable(m, x), closingTable(m)]), [...caseConventions(m), T_FORM]);
  },
  verify(q) {
    const r = rebuilt(q);
    return r !== null && formatOk(q, r.ie) && q.errors.some((e) => e.key === true);
  },
};

// ---------------------------------------------------------------- the closing Balance Sheet

const surplusSentence = (m: CaseModel, x: Figures) =>
  `The Income and Expenditure Account for the year shows ${x.surplus > 0 ? 'a surplus' : 'a deficit'} of ${rupees(Math.abs(x.surplus))}.`;

export const formatBsTemplate: Template<FormatQuestion> = {
  ...meta('A13.format-balance-sheet', 'c7', 'format', 'complex', 5, 3),
  generate(rng) {
    const m = caseFor(rng, { capitalReceipts: rng.bool(0.7) });
    if (m === null) return null;
    const x = figuresOf(m);
    const text = `${caseText(rng, m, `prepare the Balance Sheet as at ${yearEnd(m.y)}.`)} ${surplusSentence(m, x)}`;
    return bsBody(rng, m, x, rich(text, [openingTable(m), rpTable(m, x), closingTable(m)]), [...caseConventions(m), T_FORM]);
  },
  verify(q) {
    const r = rebuilt(q);
    const printed = /shows a (surplus|deficit) of ₹ ([\d,]+)/.exec(q.prompt.text);
    if (r === null || printed === null) return false;
    const surplus = (printed[1] === 'surplus' ? 1 : -1) * readAmount(printed[2]);
    return near(surplus, r.surplus) && formatOk(q, r.bs) && q.errors.some((e) => e.key === true);
  },
};

// ---------------------------------------------------------------- figures from a case

type NumBody = Body<NumericQuestion>;

function answerIs(q: NumericQuestion, want: number | undefined): boolean {
  return want !== undefined && Number.isFinite(want) && near(q.answer, want) && q.errors.some((e) => e.key === true) && q.errors.every((e) => !near(e.value, q.answer));
}

export const closingCashTemplate: Template<NumericQuestion> = {
  ...meta('A13.closing-cash-balance', 'c1', 'numeric', 'easy', 2, 2),
  generate(rng): NumBody | null {
    const m = caseFor(rng, {}, (c, x) => x.cash2 > c.cash1 + 2000);
    if (m === null) return null;
    const x = figuresOf(m);
    const capital = (m.legacy ?? 0) + (m.life ?? 0);
    return numericBody({
      prompt: rich(
        rng.pick([
          `The Receipts and Payments Account of ${m.org.name} for the year ended ${yearEnd(m.y)} is given below without its closing balance. Find the cash and bank balance on ${yearEnd(m.y)}.`,
          `What is the closing cash and bank balance of ${m.org.name}, ${m.org.city}, on ${yearEnd(m.y)}? Use its Receipts and Payments Account below.`,
        ]),
        [rpTable(m, x, false)],
      ),
      conventions: [FY_END, WHOLE_ANSWER, 'Cash and bank balances are shown together.'],
      hints: ['The Receipts and Payments Account is a summary of the cash book.', 'Opening balance plus all receipts, capital or revenue, less all payments.'],
      working: [{ title: 'Closing balance', text: `${rupees(m.cash1)} + ${rupees(x.receipts)} - ${rupees(x.payments)} = ${rupees(x.cash2)}` }],
      explanation: `Every receipt and payment of the year counts, whatever year or kind it relates to: ${rupees(x.cash2)} is carried down, and shown in the Balance Sheet.`,
      answer: x.cash2,
      errors: [
        err(x.cash2 - m.cash1, 'Left out the opening balance.', 'The account starts with the cash and bank brought down from last year.', true),
        err(m.cash1 + x.receipts, 'Gave the total of the receipts side.', 'The closing balance is what remains after the payments are taken off.'),
        ...(capital > 0 ? [err(x.cash2 - capital, 'Left out the capital receipts such as a legacy or life membership fees.', 'All cash received is recorded, capital or revenue.')] : []),
        ...(m.furnitureBought !== undefined ? [err(x.cash2 + m.furnitureBought, 'Left out the furniture bought.', 'Capital payments are recorded in the Receipts and Payments Account too.')] : []),
        err(x.cash2 - 2 * m.cash1, 'Deducted the opening balance instead of adding it.', 'The opening balance is cash in hand at the start: a debit, on the receipts side.'),
      ],
    });
  },
  verify(q) {
    const t = tablesOf(q)?.[0];
    if (!t) return false;
    let total = 0;
    for (const [a = '—', b, c = '—', d] of t.rows) {
      if (a !== '—') total += readAmount(b);
      if (c !== '—') total -= readAmount(d);
    }
    return answerIs(q, total);
  },
};

export const statementTemplates: Template[] = [
  formatIeTemplate,
  formatBsTemplate,
  closingCashTemplate,
];
