/**
 * A07 theory templates: true/false with a reason, recognition multiple choice (direction of an item,
 * nature of a difference, what the adjusted cash book takes), the journal entry for an item found in
 * the pass book, and long answers.
 */
import type { CommonError, EntryLine, EntryQuestion, McqQuestion, TfQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { mcqFromErrors } from '../errors';
import type { Rng } from '../rng';
import { classify, fixesCashBook, gapSign, natureOf, readItem, type Nature } from './A07.check';
import {
  EFFECT,
  GENERIC,
  STANDING,
  WHY,
  itemsTable,
  makeItemRetry,
  other,
  type Book,
  type ItemKind,
} from './A07.model';
import { WHOLE, customerIn, err, meta, pickFirm, rupees, rupeesIn, sumOf, type Body, type Firm } from './A07.shared';

const TF_ASK = 'State whether the statement is true or false, and give a reason.';

// ---------------------------------------------------------------- true/false

interface TfItem {
  statement: string;
  answer: boolean;
  reason: string;
  mistake: string;
  working: string;
}

type TfBuilder = (f: Firm, rng: Rng) => TfItem | null;

/** A statement with a true and a false wording; the reason is one sentence that settles either. */
function pairItem(p: { t: (f: Firm) => string; f: (f: Firm) => string; reason: string; mistake: string }): TfBuilder {
  return (firm, rng) => {
    const answer = rng.bool();
    return { statement: answer ? p.t(firm) : p.f(firm), answer, reason: p.reason, mistake: p.mistake, working: p.reason };
  };
}

function tfTemplate(p: {
  id: string;
  conceptId: string;
  difficulty: 'easy' | 'medium';
  items: TfBuilder[];
  hints: string[];
  judge: (prompt: string) => boolean | undefined;
  version?: number;
}): Template<TfQuestion> {
  return {
    ...meta(p.id, p.conceptId, 'tf', p.difficulty, 2, p.version),
    generate(rng): Body<TfQuestion> | null {
      const item = rng.pick(p.items)(pickFirm(rng), rng);
      if (item === null) return null;
      return {
        prompt: { text: `${TF_ASK}\n\n${item.statement}` },
        conventions: [],
        hints: p.hints,
        working: [{ title: 'Check the statement', text: item.working }],
        explanation: `${item.answer ? 'True' : 'False'}. ${item.reason}`,
        answer: item.answer,
        reason: item.reason,
        errors: [err(!item.answer, item.mistake, item.reason, true)],
      };
    },
    verify(q) {
      return p.judge(q.prompt.text) === q.answer && q.errors.every((e) => e.value !== q.answer);
    },
  };
}

export const tfMirrorTemplate = tfTemplate({
  id: 'A07.tf-mirror-entries',
  conceptId: 'c1',
  difficulty: 'easy',
  items: [
    pairItem({
      t: (f) => `When ${f.name} deposits a cheque, the bank column of its cash book is debited and the bank credits the firm’s account in the pass book.`,
      f: (f) => `When ${f.name} deposits a cheque, the bank column of its cash book and the firm’s account in the pass book are both debited.`,
      reason: 'The pass book is kept by the bank from its own side, so money paid in is a debit in the cash book and a credit in the pass book.',
      mistake: 'Thought both books record a deposit on the same side.',
    }),
    pairItem({
      t: (f) => `A debit balance in the pass book of ${f.name} means the firm has an overdraft.`,
      f: (f) => `A debit balance in the pass book of ${f.name} means the firm has money lying in the bank.`,
      reason: 'In the bank’s books a debit balance is money the customer owes the bank, which is an overdraft.',
      mistake: 'Read the pass book as if it were the firm’s own cash book.',
    }),
    pairItem({
      t: (f) => `A credit balance in the bank column of the cash book of ${f.name} means the firm has an overdraft.`,
      f: (f) => `A credit balance in the bank column of the cash book of ${f.name} means the firm has money lying in the bank.`,
      reason: 'In the cash book a credit balance in the bank column shows that more has been paid out than paid in, which is an overdraft.',
      mistake: 'Mixed up the sides of the cash book.',
    }),
    pairItem({
      t: (f) => `A cheque issued by ${f.name} is credited in its cash book on the day it is issued, but the bank debits the account only when the cheque is presented for payment.`,
      f: (f) => `A cheque issued by ${f.name} is debited by the bank on the day the firm writes it, before it is presented for payment.`,
      reason: 'The bank learns of a cheque only when the payee presents it, so for a while the cash book shows the payment and the pass book does not.',
      mistake: 'Assumed the bank records a cheque as soon as it is written.',
    }),
    pairItem({
      t: (f) => `The pass book of ${f.name} is a copy of the firm’s account in the bank’s books, so its entries mirror those in the bank column of the cash book.`,
      f: (f) => `The pass book of ${f.name} is written up from the firm’s side, so its entries are on the same side as those in the bank column of the cash book.`,
      reason: 'The pass book copies the bank’s ledger account of the customer, so every entry is on the opposite side to the cash book.',
      mistake: 'Thought the pass book is kept from the customer’s side.',
    }),
  ],
  hints: ['Whose books does the pass book come from?', 'Money in the bank is an asset for the firm and a liability for the bank.'],
  judge(text) {
    if (text.includes('deposits a cheque')) return text.includes('cash book is debited and the bank credits');
    if (text.includes('debit balance in the pass book')) return text.includes('has an overdraft');
    if (text.includes('credit balance in the bank column')) return text.includes('has an overdraft');
    if (text.includes('cheque issued by')) return text.includes('only when the cheque is presented');
    if (text.includes('pass book of') && text.includes('copy')) return text.includes('mirror');
    if (text.includes('written up from the firm’s side')) return false;
    return undefined;
  },
});

/** 'debit' or 'credit' side of a favourable or overdraft balance in a book. */
const sideOf = (book: Book, favourable: boolean) => ((book === 'cash') === favourable ? 'debit' : 'credit');

export const tfBalanceMeaningTemplate = tfTemplate({
  id: 'A07.tf-balance-meaning',
  conceptId: 'c5',
  difficulty: 'easy',
  items: [
    (f, rng) => {
      const a = rng.step(10000, 250000, 10);
      const book: Book = rng.pick(['cash', 'pass'] as const);
      const favourable = rng.bool();
      const answer = rng.bool();
      const side = sideOf(book, favourable);
      const otherSide = sideOf(other(book), answer ? favourable : !favourable);
      const where = (b: Book) => (b === 'cash' ? 'the bank column of the cash book' : 'the pass book');
      return {
        statement: `On 31 March ${where(book)} of ${f.name} shows a ${side} balance of ${rupees(a)}. If the two books have no differences, ${where(other(book))} shows a ${otherSide} balance of ${rupees(a)} on the same date.`,
        answer,
        reason: 'The two books record the same account from opposite sides, so with no differences a debit balance in one is a credit balance of the same amount in the other.',
        mistake: 'Expected both books to show the balance on the same side.',
        working: `A ${side} balance in ${where(book)} is ${favourable ? 'a favourable balance' : 'an overdraft'}; ${where(other(book))} shows that as a ${sideOf(other(book), favourable)} balance.`,
      };
    },
    (f, rng) => {
      const a = rng.step(10000, 250000, 10);
      const book: Book = rng.pick(['cash', 'pass'] as const);
      const favourable = rng.bool();
      const answer = rng.bool();
      const claimFavourable = answer ? favourable : !favourable;
      const where = book === 'cash' ? 'The bank column of the cash book' : 'The pass book';
      return {
        statement: `${where} of ${f.name} shows a ${sideOf(book, favourable)} balance of ${rupees(a)}. This means ${claimFavourable ? `the bank owes the firm ${rupees(a)}` : `the firm owes the bank ${rupees(a)}`}.`,
        answer,
        reason: 'A favourable balance (debit in the cash book, credit in the pass book) is money the bank owes the firm; an overdraft (credit in the cash book, debit in the pass book) is money the firm owes the bank.',
        mistake: 'Read the side of the balance without asking whose book it is.',
        working: `A ${sideOf(book, favourable)} balance in the ${book === 'cash' ? 'cash book' : 'pass book'} is ${favourable ? 'a favourable balance' : 'an overdraft'}.`,
      };
    },
  ],
  hints: ['First ask whose record it is, then read the side.', 'Cash book: debit is favourable. Pass book: credit is favourable.'],
  version: 2,
  judge(text) {
    const m = /(cash book|pass book) of .+? shows a (debit|credit) balance of ₹ [\d,]+\. (If the two books have no differences, the bank column of the cash book|If the two books have no differences, the pass book|This means)(?: shows a (debit|credit) balance)?/.exec(text);
    if (!m) return undefined;
    const book: Book = m[1] === 'cash book' ? 'cash' : 'pass';
    const favourable = (book === 'cash') === (m[2] === 'debit');
    if (m[3] === 'This means') {
      if (text.includes('the bank owes the firm')) return favourable;
      if (text.includes('the firm owes the bank')) return !favourable;
      return undefined;
    }
    return m[4] !== undefined && m[4] !== m[2];
  },
});

export const tfTimingOrErrorTemplate = tfTemplate({
  id: 'A07.tf-timing-or-error',
  conceptId: 'c4',
  difficulty: 'medium',
  items: [
    pairItem({
      t: (f) => `Cheques issued by ${f.name} but not presented by 31 March are a timing difference, so the cash book needs no correction for them.`,
      f: (f) => `Cheques issued by ${f.name} but not presented by 31 March are an error in the cash book and must be corrected there.`,
      reason: 'The cash book recorded the cheques correctly when they were issued; the bank will record them when they are presented.',
      mistake: 'Treated a timing difference as a mistake in the cash book.',
    }),
    pairItem({
      t: (f) => `A cheque wrongly debited to the account of ${f.name} by the bank is put right by the bank, and the firm makes no entry for it in the cash book.`,
      f: (f) => `A cheque wrongly debited to the account of ${f.name} by the bank must be credited in the bank column of the firm’s cash book.`,
      reason: 'The error is in the bank’s records; the cash book is correct, so the item appears only in the reconciliation until the bank reverses it.',
      mistake: 'Corrected the bank’s mistake in the firm’s own books.',
    }),
    pairItem({
      t: (f) => `If ${f.name} enters a cheque deposited in the cash column instead of the bank column, the bank balance in the cash book is understated.`,
      f: (f) => `If ${f.name} enters a cheque deposited in the cash column instead of the bank column, the bank balance in the cash book is overstated.`,
      reason: 'The bank received the cheque but the bank column never recorded it, so the cash book shows less in the bank than there is.',
      mistake: 'Did not follow which column missed the receipt.',
    }),
    pairItem({
      t: (f) => `Overcasting the receipts side of the bank column of ${f.name} makes the cash book balance higher than it should be.`,
      f: (f) => `Overcasting the receipts side of the bank column of ${f.name} makes the cash book balance lower than it should be.`,
      reason: 'The receipts side adds to the balance, so totalling it too high raises the balance above the true figure.',
      mistake: 'Mixed up the effect of the receipts and payments sides.',
    }),
    pairItem({
      t: (f) => `Undercasting the payments side of the bank column of ${f.name} makes the cash book balance higher than it should be.`,
      f: (f) => `Undercasting the payments side of the bank column of ${f.name} makes the cash book balance lower than it should be.`,
      reason: 'The payments side reduces the balance, so totalling it too low leaves the balance above the true figure.',
      mistake: 'Mixed up the effect of the receipts and payments sides.',
    }),
  ],
  hints: ['Ask which book made a mistake, if any.', 'A receipt raises the bank balance and a payment lowers it.'],
  judge(text) {
    if (text.includes('not presented by 31 March')) return text.includes('timing difference');
    if (text.includes('wrongly debited')) return text.includes('put right by the bank');
    if (text.includes('cash column')) return text.includes('understated');
    if (text.includes('Overcasting the receipts side')) return text.includes('higher than');
    if (text.includes('Undercasting the payments side')) return text.includes('higher than');
    return undefined;
  },
});

export const tfAdjustedCashBookTemplate = tfTemplate({
  id: 'A07.tf-adjusted-cash-book',
  conceptId: 'c7',
  difficulty: 'medium',
  items: [
    pairItem({
      t: (f) => `When ${f.name} prepares an adjusted cash book, bank charges shown only in the pass book are entered on the credit side of the bank column.`,
      f: (f) => `When ${f.name} prepares an adjusted cash book, bank charges shown only in the pass book are entered on the debit side of the bank column.`,
      reason: 'Bank charges reduce the bank balance, so the bank column is credited with them.',
      mistake: 'Entered a deduction by the bank on the receipts side.',
    }),
    pairItem({
      t: (f) => `When ${f.name} prepares an adjusted cash book, interest credited by the bank is entered on the debit side of the bank column.`,
      f: (f) => `When ${f.name} prepares an adjusted cash book, interest credited by the bank is entered on the credit side of the bank column.`,
      reason: 'Interest allowed by the bank raises the bank balance, so the bank column is debited with it.',
      mistake: 'Copied the side used in the pass book.',
    }),
    pairItem({
      t: (f) => `A customer’s cheque deposited by ${f.name} and later dishonoured, shown so far only in the pass book, is entered on the credit side of the adjusted cash book.`,
      f: (f) => `A customer’s cheque deposited by ${f.name} and later dishonoured, shown so far only in the pass book, is entered on the debit side of the adjusted cash book.`,
      reason: 'The dishonour takes back money the cash book had counted, so the bank column is credited and the customer debited.',
      mistake: 'Treated the dishonoured cheque as a fresh receipt.',
    }),
    pairItem({
      t: (f) => `Cheques issued by ${f.name} but not yet presented are left out of the adjusted cash book and shown in the bank reconciliation statement.`,
      f: (f) => `Cheques issued by ${f.name} but not yet presented are entered in the adjusted cash book.`,
      reason: 'The cash book already recorded those cheques correctly; only items it has missed or got wrong go into the adjusted cash book.',
      mistake: 'Put a timing difference into the adjusted cash book.',
    }),
    pairItem({
      t: (f) => `After ${f.name} adjusts its cash book, a bank reconciliation statement is still needed for the timing differences and the bank’s own errors.`,
      f: (f) => `After ${f.name} adjusts its cash book, no bank reconciliation statement is needed because the two balances now agree.`,
      reason: 'The adjusted cash book corrects only the cash book; timing differences and bank errors still separate it from the pass book.',
      mistake: 'Thought the adjusted cash book always equals the pass book.',
    }),
  ],
  hints: ['Only items the cash book has missed or got wrong go into the adjusted cash book.', 'In the cash book, a receipt is a debit and a payment a credit.'],
  judge(text) {
    if (text.includes('bank charges shown only')) return text.includes('credit side');
    if (text.includes('interest credited by the bank')) return text.includes('debit side');
    if (text.includes('later dishonoured')) return text.includes('credit side');
    if (text.includes('not yet presented')) return text.includes('left out of the adjusted');
    if (text.includes('adjusts its cash book')) return text.includes('still needed');
    return undefined;
  },
});

// ---------------------------------------------------------------- recognition multiple choice

const direction = (book: Book, kind: ItemKind) => (book === 'cash' ? 1 : -1) * EFFECT[kind].e;
const PICKABLE = (Object.keys(GENERIC) as ItemKind[]).filter((k) => k !== 'odInterest');

export const mcqPickTheItemTemplate: Template<McqQuestion> = {
  ...meta('A07.mcq-pick-the-item', 'c6', 'mcq', 'easy', 1),
  generate(rng) {
    const book: Book = rng.pick(['cash', 'pass'] as const);
    const want = rng.pick([1, -1]);
    const firm = pickFirm(rng);
    const rightPool = PICKABLE.filter((k) => direction(book, k) === want);
    const wrongPool = PICKABLE.filter((k) => direction(book, k) === -want);
    const right = rng.pick(rightPool);
    const wrong = rng.shuffle(wrongPool).slice(0, 3);
    const verb = want > 0 ? 'added' : 'deducted';
    const opp = want > 0 ? 'deducted' : 'added';
    const errors: CommonError<string>[] = wrong.map((k, i) => err(GENERIC[k] ?? '', `Chose an item that is ${opp}.`, `${WHY[k]} Starting from the ${book === 'cash' ? 'cash book' : 'pass book'}, it is ${opp}.`, i === 0 ? true : undefined));
    let built;
    try {
      built = mcqFromErrors(rng, GENERIC[right] ?? '', errors);
    } catch {
      return null;
    }
    const start = book === 'cash' ? 'the favourable balance as per the cash book' : 'the favourable balance as per the pass book';
    const target = book === 'cash' ? 'the pass book' : 'the cash book';
    return {
      prompt: rich(`${firm.name} prepares a bank reconciliation statement starting from ${start}. Which of these items is ${verb} to arrive at the balance as per ${target}?`),
      conventions: [`The statement starts from a favourable ${book === 'cash' ? 'cash book (debit)' : 'pass book (credit)'} balance.`],
      hints: ['For each item decide whether the pass book is higher or lower than the cash book because of it.', book === 'cash' ? 'From the cash book, what makes the pass book higher is added.' : 'From the pass book, what makes the pass book higher is deducted.'],
      working: [{ title: 'The item', text: `${WHY[right]} Starting from the ${book === 'cash' ? 'cash book' : 'pass book'}, it is ${verb}.` }],
      explanation: `${GENERIC[right] ?? ''}: ${WHY[right].charAt(0).toLowerCase()}${WHY[right].slice(1)}`,
      ...built,
    };
  },
  verify(q) {
    const book: Book = /starting from the favourable balance as per the cash book/.test(q.prompt.text) ? 'cash' : 'pass';
    const want = /is added to arrive/.test(q.prompt.text) ? 1 : /is deducted to arrive/.test(q.prompt.text) ? -1 : 0;
    const signOf = (text: string) => {
      const k = classify(text);
      return k === null ? 0 : (book === 'cash' ? 1 : -1) * gapSign(k);
    };
    const chosen = q.options.find((o) => o.id === q.answer)?.text ?? '';
    return (
      want !== 0 &&
      signOf(chosen) === want &&
      q.options.filter((o) => o.id !== q.answer).every((o) => signOf(o.text) === -want) &&
      q.errors.some((e) => e.key === true)
    );
  },
};

const NATURE_TEXT: Record<Nature, string> = {
  timing: 'A timing difference',
  bank: 'An item recorded by the bank but not yet in the cash book',
  'cash book error': 'An error in the cash book',
  'bank error': 'An error made by the bank',
};

const NATURE_WHY: Record<Nature, string> = {
  timing: 'Both books will record it correctly; one has simply not caught up yet.',
  bank: 'The bank has recorded it correctly; the firm learns of it only from the pass book and must enter it.',
  'cash book error': 'The firm’s own cash book recorded it wrongly and must be corrected.',
  'bank error': 'The cash book is right; the bank recorded something it should not have and will reverse it.',
};

/** The tempting wrong answer for each true nature. */
const NATURE_KEY: Record<Nature, Nature> = {
  timing: 'cash book error',
  bank: 'timing',
  'cash book error': 'bank error',
  'bank error': 'cash book error',
};

const NATURE_KINDS: ItemKind[] = ['issued', 'issuedPart', 'deposited', 'depositedPart', 'charges', 'interest', 'direct', 'dividend', 'dishonoured', 'standing', 'cashColumn', 'paymentOver', 'paymentUnder', 'receiptOver', 'receiptUnder', 'debitOver', 'creditUnder', 'bankDebit', 'bankCredit'];

export const mcqNatureTemplate: Template<McqQuestion> = {
  ...meta('A07.mcq-nature-of-difference', 'c4', 'mcq', 'easy', 1),
  generate(rng) {
    const item = makeItemRetry(rng, rng.pick(NATURE_KINDS));
    if (item === null) return null;
    const firm = pickFirm(rng);
    const cat = EFFECT[item.kind].cat;
    const nature: Nature = cat === 'timing' ? 'timing' : cat === 'bank' ? 'bank' : cat === 'cbError' ? 'cash book error' : 'bank error';
    const key = NATURE_KEY[nature];
    const errors = (Object.keys(NATURE_TEXT) as Nature[])
      .filter((n) => n !== nature)
      .map((n) => err(NATURE_TEXT[n], `Called it ${NATURE_TEXT[n].charAt(0).toLowerCase()}${NATURE_TEXT[n].slice(1)}.`, NATURE_WHY[nature], n === key ? true : undefined));
    const built = mcqFromErrors(rng, NATURE_TEXT[nature], errors);
    return {
      prompt: rich(`While reconciling its bank balance on 31 March, ${firm.name} finds the item below. What kind of difference is it?`, [itemsTable([item])]),
      conventions: [],
      hints: ['Ask whether either book has made a mistake.', 'If nobody has made a mistake, has one book simply not recorded it yet?'],
      working: [{ title: 'The item', text: `${NATURE_TEXT[nature]}. ${NATURE_WHY[nature]}` }],
      explanation: `${NATURE_TEXT[nature]}: ${NATURE_WHY[nature].charAt(0).toLowerCase()}${NATURE_WHY[nature].slice(1)}`,
      ...built,
    };
  },
  verify(q) {
    const r = readItem(q.prompt.tables?.[0]?.rows[0]?.[1] ?? '');
    if (r === null) return false;
    const chosen = q.options.find((o) => o.id === q.answer)?.text;
    return chosen === NATURE_TEXT[natureOf(r.kind)] && q.errors.some((e) => e.key === true) && q.options.length === 4;
  },
};

const NOT_FIXED: ItemKind[] = ['issued', 'deposited', 'bankDebit', 'bankCredit'];
const FIXED: ItemKind[] = ['charges', 'interest', 'direct', 'dividend', 'dishonoured', 'standing', 'cashColumn', 'debitOver', 'debitUnder', 'creditOver', 'creditUnder'];

export const mcqAdjustCashBookTemplate: Template<McqQuestion> = {
  ...meta('A07.mcq-adjusted-cash-book-item', 'c7', 'mcq', 'medium', 1),
  generate(rng) {
    const firm = pickFirm(rng);
    const askEntered = rng.bool();
    const right = rng.pick(askEntered ? FIXED : NOT_FIXED);
    const wrong = rng.shuffle(askEntered ? NOT_FIXED : FIXED).slice(0, 3);
    const errors = wrong.map((k, i) =>
      err(
        GENERIC[k] ?? '',
        askEntered ? 'Chose an item that stays out of the adjusted cash book.' : 'Chose an item that the cash book must record or correct.',
        askEntered
          ? EFFECT[k].cat === 'timing'
            ? 'The cash book recorded it correctly; only the bank has not caught up, so it appears in the statement.'
            : 'It is the bank’s mistake; the bank corrects it and the cash book stays as it is.'
          : 'The cash book has missed it or got it wrong, so it is entered in the adjusted cash book.',
        i === 0 ? true : undefined,
      ),
    );
    let built;
    try {
      built = mcqFromErrors(rng, GENERIC[right] ?? '', errors);
    } catch {
      return null;
    }
    const ask = askEntered
      ? `${firm.name} prepares an adjusted cash book before its bank reconciliation statement. Which of these items is entered in the adjusted cash book?`
      : `${firm.name} prepares an adjusted cash book before its bank reconciliation statement. Which of these items is not entered in the adjusted cash book, and appears only in the statement?`;
    const why = askEntered ? 'The cash book has missed it or got it wrong, so the cash book itself must record or correct it.' : EFFECT[right].cat === 'timing' ? 'The cash book recorded it correctly; the difference will clear when the bank records it.' : 'It is the bank’s own mistake, which the bank corrects.';
    return {
      prompt: rich(ask),
      conventions: [],
      hints: ['The adjusted cash book takes only what the cash book has missed or got wrong.', 'Timing differences and the bank’s errors stay for the statement.'],
      working: [{ title: 'The item', text: `${GENERIC[right] ?? ''}. ${why}` }],
      explanation: `${GENERIC[right] ?? ''}: ${why.charAt(0).toLowerCase()}${why.slice(1)}`,
      ...built,
    };
  },
  verify(q) {
    const entered = !q.prompt.text.includes('is not entered');
    const fixed = (text: string) => {
      const k = classify(text);
      return k === null ? undefined : fixesCashBook(k);
    };
    const chosen = q.options.find((o) => o.id === q.answer)?.text ?? '';
    return (
      fixed(chosen) === entered &&
      q.options.filter((o) => o.id !== q.answer).every((o) => fixed(o.text) === !entered) &&
      q.errors.some((e) => e.key === true)
    );
  },
};

// ---------------------------------------------------------------- the journal entry for an item found in the pass book

const ENTRY_KINDS: ItemKind[] = ['charges', 'interest', 'direct', 'dividend', 'dishonoured', 'standing'];

const line = (account: string, side: 'dr' | 'cr', amount: number): EntryLine => ({ account, side, amount });
const lineKey = (l: EntryLine) => `${l.account}|${l.side}|${l.amount}`;
const sameLines = (a: EntryLine[], b: EntryLine[]) => a.length === b.length && a.map(lineKey).sort().join() === b.map(lineKey).sort().join();

/** The other account of the entry, read from the printed item. */
function otherAccount(kind: ItemKind, text: string): string | undefined {
  switch (kind) {
    case 'charges':
      return 'Bank Charges A/c';
    case 'interest':
      return 'Interest Received A/c';
    case 'dividend':
      return 'Dividend Received A/c';
    case 'direct':
    case 'dishonoured': {
      const c = customerIn(text);
      return c === undefined ? undefined : `${c} A/c`;
    }
    case 'standing': {
      const s = STANDING.find((x) => text.includes(x.what));
      return s === undefined ? undefined : `${s.head} A/c`;
    }
    default:
      return undefined;
  }
}

export const entryPassBookItemTemplate: Template<EntryQuestion> = {
  ...meta('A07.entry-pass-book-item', 'c3', 'entry', 'medium', 2, 2),
  generate(rng) {
    const kind = rng.pick(ENTRY_KINDS);
    const item = makeItemRetry(rng, kind);
    if (item === null) return null;
    const firm = pickFirm(rng);
    const acct = otherAccount(kind, item.text);
    if (acct === undefined) return null;
    const a = item.amount;
    const inflow = EFFECT[kind].e > 0;
    const answer = inflow ? [line('Bank A/c', 'dr', a), line(acct, 'cr', a)] : [line(acct, 'dr', a), line('Bank A/c', 'cr', a)];
    const reversed = answer.map((l) => ({ ...l, side: l.side === 'dr' ? ('cr' as const) : ('dr' as const) }));
    const cash = answer.map((l) => (l.account === 'Bank A/c' ? { ...l, account: 'Cash A/c' } : l));
    const errors: CommonError<EntryLine[]>[] = [
      err(reversed, 'Reversed the entry.', `${WHY[kind]} So the bank account is ${inflow ? 'debited' : 'credited'}.`, true),
      err(cash, 'Used the cash account instead of the bank account.', 'The money moved through the bank, so it is the bank column that changes.'),
    ];
    const extra: string[] = ['Cash A/c', 'Suspense A/c'];
    if (kind === 'charges' || kind === 'standing') {
      errors.push(err([line(acct, 'dr', a), line('Suspense A/c', 'cr', a)], 'Credited the Suspense Account.', 'Nothing is in doubt: the pass book shows that the bank paid the money out.'));
    }
    if (kind === 'interest' || kind === 'dividend') {
      errors.push(err([line('Bank A/c', 'dr', a), line('Suspense A/c', 'cr', a)], 'Credited the Suspense Account.', 'The pass book shows what the receipt is, so the income account is credited at once.'));
    }
    if (kind === 'direct') {
      errors.push(err([line('Bank A/c', 'dr', a), line('Sales A/c', 'cr', a)], 'Treated the deposit as a fresh sale.', 'The customer was paying off what was owed, so the customer’s account is credited.'));
      extra.push('Sales A/c');
    }
    if (kind === 'dishonoured') {
      errors.push(err([line('Bad Debts A/c', 'dr', a), line('Bank A/c', 'cr', a)], 'Wrote the amount off as a bad debt at once.', 'A dishonoured cheque revives the customer’s debt; it is written off only if it later proves irrecoverable.'));
      extra.push('Bad Debts A/c');
    }
    const accounts = rng.shuffle([...new Set([...answer.map((l) => l.account), ...extra])]);
    const narration =
      kind === 'charges'
        ? 'Being bank charges debited by the bank, as shown in the pass book.'
        : kind === 'interest'
          ? 'Being interest allowed by the bank, as shown in the pass book.'
          : kind === 'dividend'
            ? 'Being dividend collected by the bank.'
            : kind === 'direct'
              ? 'Being amount deposited directly into the bank by the customer.'
              : kind === 'dishonoured'
                ? 'Being the customer’s cheque dishonoured by the bank.'
                : 'Being payment made by the bank under a standing instruction.';
    return {
      prompt: rich(`While comparing its cash book with the pass book on 31 March, ${firm.name} finds the item below. Pass the journal entry the firm makes to record it.`, [itemsTable([item])]),
      conventions: ['Use only the accounts offered.', WHOLE],
      hints: ['Did the item put money into the bank account or take it out?', 'Money into the bank: debit Bank A/c. Money out: credit Bank A/c.'],
      working: [{ title: 'The entry', text: `${answer.map((l) => `${l.account} ${l.side === 'dr' ? 'Dr' : 'Cr'} ${rupees(l.amount)}`).join('; ')}.` }],
      explanation: `${WHY[kind]} The firm records it now: ${answer[0]?.account} is debited and ${answer[1]?.account} credited with ${rupees(a)}.`,
      accounts,
      answer,
      narration,
      errors,
    };
  },
  verify(q) {
    const text = q.prompt.tables?.[0]?.rows[0]?.[1] ?? '';
    const r = readItem(text);
    if (r === null) return false;
    const acct = otherAccount(r.kind, text);
    const a = rupeesIn(text)[0] ?? NaN;
    if (acct === undefined || !(a > 0)) return false;
    const intoBank = r.bank > 0;
    const want = intoBank ? [line('Bank A/c', 'dr', a), line(acct, 'cr', a)] : [line(acct, 'dr', a), line('Bank A/c', 'cr', a)];
    return (
      sameLines(q.answer, want) &&
      want.every((l) => q.accounts.includes(l.account)) &&
      q.errors.some((e) => e.key === true) &&
      q.errors.every((e) => !sameLines(e.value, q.answer)) &&
      sumOf(q.answer.filter((l) => l.side === 'dr').map((l) => l.amount)) === sumOf(q.answer.filter((l) => l.side === 'cr').map((l) => l.amount))
    );
  },
};

// ---------------------------------------------------------------- long answers

export const theoryTemplates: Template[] = [
  tfMirrorTemplate,
  tfBalanceMeaningTemplate,
  tfTimingOrErrorTemplate,
  tfAdjustedCashBookTemplate,
  mcqPickTheItemTemplate,
  mcqNatureTemplate,
  mcqAdjustCashBookTemplate,
  entryPassBookItemTemplate,
];

