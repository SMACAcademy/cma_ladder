/**
 * A05 templates written for the multiple-choice exam: the Bank Book (c10), how a cheque is entered at each stage (c6),
 * the two systems of petty cash (c8), and the multi-step questions on a customer's account (c7), cash and bank together
 * (c6), a raised imprest (c8) and a Bank Book balance (c10).
 */
import type { McqQuestion, TfQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { RUPEES, numericMcq, rupeesIn, shows, textMcq, withRetries } from '../shared/objective';
import { CUSTOMERS, SUPPLIERS, acc, answerText, dateIn, daysIn, err, mcqOk, meta, pickFirm, pickMonth, pickNames, readAmount, rupees, tfTemplate, type TfItem } from './A05.shared';

const step = (rng: Rng, lo: number, hi: number, by = 500) => rng.step(lo, hi, by);

// ---------------------------------------------------------------- c10: the Bank Book

interface Pick {
  stem: string;
  correct: string;
  why: string;
  wrong: [text: string, mistake: string, why: string][];
}

/** One item per seed; verify finds the item by its printed stem. */
function pickOne(p: { id: string; conceptId: string; difficulty: 'easy' | 'medium'; hint: string; items: Pick[] }): Template<McqQuestion> {
  return {
    ...meta(p.id, p.conceptId, 'mcq', p.difficulty, 1),
    generate(rng) {
      const x = rng.pick(p.items);
      return textMcq(rng, {
        prompt: rich(x.stem),
        conventions: [],
        hints: [p.hint],
        working: [{ title: 'Why', text: x.why }],
        explanation: x.why,
        correct: x.correct,
        errors: x.wrong.map(([value, mistake, why], i) => err(value, mistake, why, i === 0 ? true : undefined)),
      });
    },
    verify: (q) => mcqOk(q, p.items.find((x) => x.stem === q.prompt.text)?.correct),
  };
}

export const mcqBankBookTemplate = pickOne({
  id: 'A05.mcq-bank-book',
  conceptId: 'c10',
  difficulty: 'easy',
  hint: 'The Bank Book is the firm’s own record of money moving through the bank.',
  items: [
    {
      stem: 'A company makes most of its receipts and payments through the bank. Which book would it keep in place of a bank column in the Cash Book?',
      correct: 'Bank Book',
      why: 'A Bank Book takes every receipt and payment through the bank, so the Cash Book is left with cash alone.',
      wrong: [
        ['Pass Book', 'Chose the bank’s record.', 'The Pass Book is a copy of the account kept by the bank, not by the company.'],
        ['Petty Cash Book', 'Chose the book for small payments.', 'The Petty Cash Book takes small payments made in cash.'],
        ['Bills Payable Book', 'Chose the book for bills accepted.', 'It takes bills the company has accepted, not payments through the bank.'],
      ],
    },
    {
      stem: 'On which side of the firm’s Bank Book is a cheque received from a customer and banked entered?',
      correct: 'The debit side, as a receipt',
      why: 'The Bank Book works like a Cash Book: receipts are debited and payments are credited.',
      wrong: [
        ['The credit side, as a receipt', 'Used the bank’s side.', 'The bank credits the firm in its own books; the firm debits its Bank Book.'],
        ['The credit side, as a payment', 'Took money in for money out.', 'A cheque from a customer brings money in.'],
        ['Both sides, as a contra entry', 'Treated every cheque as contra.', 'Only a movement between the firm’s own cash and bank is contra.'],
      ],
    },
    {
      stem: 'A firm has accounts with two banks. How may it keep its Bank Books?',
      correct: 'A separate Bank Book for each account',
      why: 'Each bank account has its own balance, so a separate Bank Book makes it easy to compare with that bank’s statement.',
      wrong: [
        ['One Bank Book, with the two balances added', 'Mixed two accounts.', 'The total could not be compared with either bank’s statement.'],
        ['A Bank Book for the larger account only', 'Left one account out.', 'Every receipt and payment needs a first record.'],
        ['No Bank Book, as each bank keeps a record', 'Relied on the banks’ records.', 'The firm keeps its own books and compares them with the bank’s.'],
      ],
    },
    {
      stem: 'How does a Bank Book differ from a Bank Statement?',
      correct: 'The firm writes the Bank Book; the bank writes the statement',
      why: 'The statement is a copy of the firm’s account in the bank’s books. The Bank Book is the firm’s own record.',
      wrong: [
        ['The bank writes the Bank Book; the firm writes the statement', 'Swapped the two.', 'The word statement refers to what the bank sends out.'],
        ['The Bank Book shows payments only; the statement shows both', 'Left out the receipts.', 'A Bank Book has a receipts side and a payments side.'],
        ['The Bank Book is yearly; the statement is written daily', 'Made up a difference of time.', 'Both are kept up as the transactions happen.'],
      ],
    },
    {
      stem: 'With a separate Bank Book, which kind of Cash Book does a firm need?',
      correct: 'A single column Cash Book, for cash only',
      why: 'Bank transactions are already in the Bank Book, so the Cash Book needs one amount column, for cash.',
      wrong: [
        ['A three column Cash Book, with a bank column', 'Recorded the bank twice.', 'The bank transactions are already in the Bank Book.'],
        ['A two column Cash Book, for cash and bank', 'Recorded the bank twice.', 'A bank column would repeat the Bank Book.'],
        ['No Cash Book at all, as the bank handles cash', 'Forgot the cash in hand.', 'Cash received and paid still needs its own book.'],
      ],
    },
  ],
});

const tf = (statement: string, answer: boolean, reason: string, mistake: string, why: string): TfItem => ({ statement, answer, reason, mistake, why });

/** Source of the statement pair on the Bank Book. */
export const tfBankBookTemplate: Template<TfQuestion> = tfTemplate({
  id: 'A05.tf-bank-book',
  conceptId: 'c10',
  difficulty: 'medium',
  hints: ['The Bank Book is written up by the firm, like a Cash Book for the bank.'],
  items: [
    (f) => tf(`Receipts through the bank go on the debit side of the Bank Book of ${f.firm}.`, true, 'The Bank Book is the firm’s own record, and money in is debited.', 'Used the bank’s side for the firm’s book.', 'Only the bank’s own record shows the firm’s receipts as credits.'),
    (f) => tf(`The Bank Book of ${f.firm} is a copy of its account sent by the bank.`, false, 'The copy sent by the bank is the statement or Pass Book. The Bank Book is written by the firm.', 'Took the Bank Book for the Pass Book.', 'One is kept by the firm and the other by the bank.'),
    (f) => tf(`${f.firm} keeps a separate Bank Book, so cash it deposits is recorded in both its Cash Book and its Bank Book.`, true, 'The cash leaves one book and reaches the other, so both are written up.', 'Recorded only one half of the deposit.', 'Cash in hand falls and the bank balance rises.'),
    (f) => tf(`If the two sides of the Bank Book of ${f.firm} show more paid out than received, it has money in the bank.`, false, 'When payments are larger, the firm has overdrawn and owes the bank.', 'Read an overdraft as a balance in hand.', 'A larger credit side means money owed to the bank.'),
    (f) => tf(`A Bank Book helps ${f.firm} to compare its own records with those of the bank.`, true, 'Bank transactions are in one place, which makes reconciliation easier.', 'Did not see the use of a separate book.', 'Entries can be ticked against the statement one by one.'),
    (f) => tf(`${f.firm} may keep only one Bank Book, however many bank accounts it has.`, false, 'A separate Bank Book can be kept for each bank account.', 'Thought one book is the limit.', 'Each account has its own balance to be checked.'),
  ],
  judge: [
    [/^Receipts through the bank/, true],
    [/copy of its account/, false],
    [/both its Cash Book/, true],
    [/it has money in the bank/, false],
    [/helps/, true],
    [/may keep only one/, false],
  ],
});

/** A Bank Book for one month: opening balance, two receipts (one dishonoured), cash paid in, payments and charges. */
export const mcqBankBookBalanceTemplate: Template<McqQuestion> = {
  ...meta('A05.mcq-bank-book-balance', 'c10', 'mcq', 'complex', 1),
  generate: withRetries((rng) => {
    const f = pickFirm(rng);
    const m = pickMonth(rng);
    const [c1, c2] = pickNames(rng, CUSTOMERS, 2) as [string, string];
    const d = daysIn(rng, 7) as [number, number, number, number, number, number, number];
    const [od, a, back, dep, cashSale, paid] = [step(rng, 8000, 30000), step(rng, 30000, 80000), step(rng, 6000, 20000), step(rng, 5000, 25000), step(rng, 3000, 15000), step(rng, 10000, 40000)];
    const charge = step(rng, 200, 900, 50);
    const closing = -od + a + dep - paid - charge;
    if (closing < 4000) return null;
    return numericMcq(rng, {
      prompt: rich(`${f.firm} keeps a Cash Book for cash and a separate Bank Book. From the events of ${m.name} ${m.year} below, what balance does the Bank Book show at the end of the month?`, [
        table(['Date', 'Event', 'Amount'], [
          [dateIn(m, 1), 'Overdraft at the bank', rupees(od)],
          [dateIn(m, d[0]), `Cheque from ${c1} banked`, rupees(a)],
          [dateIn(m, d[1]), 'Goods sold for cash, kept in the office', rupees(cashSale)],
          [dateIn(m, d[2]), `Cheque from ${c2} banked`, rupees(back)],
          [dateIn(m, d[3]), 'Office cash paid into the bank', rupees(dep)],
          [dateIn(m, d[4]), `Cheque from ${c2} dishonoured`, rupees(back)],
          [dateIn(m, d[5]), `Paid ${rng.pick(SUPPLIERS)} by cheque`, rupees(paid)],
          [dateIn(m, d[6]), 'Bank charges taken by the bank', rupees(charge)],
        ]),
      ]),
      conventions: ['The firm has recorded every event in its books.'],
      hints: ['An overdraft at the start is an amount owed to the bank.', 'A dishonoured cheque cancels its own receipt.'],
      working: [
        { title: 'Receipts', text: `${rupees(a)} + ${rupees(back)} + ${rupees(dep)} = ${rupees(a + back + dep)}` },
        { title: 'Overdraft and payments', text: `${rupees(od)} + ${rupees(back)} + ${rupees(paid)} + ${rupees(charge)} = ${rupees(od + back + paid + charge)}` },
        { title: 'Balance', text: `${rupees(a + back + dep)} − ${rupees(od + back + paid + charge)} = ${rupees(closing)}` },
      ],
      explanation: `The Bank Book shows ${rupees(closing)} in the bank. The cash sale stays in the Cash Book.`,
      answer: closing,
      errors: [
        err(closing + 2 * od, 'Started with the overdraft as money in the bank.', 'An overdraft is owed to the bank, so it opens on the credit side.', true),
        err(closing + back, 'Ignored the dishonoured cheque.', 'The bank did not collect it, so its receipt is cancelled.'),
        err(closing + cashSale, 'Added the cash sale.', 'Cash kept in the office belongs to the Cash Book.'),
        err(closing - 2 * dep, 'Took the cash paid in as a payment.', 'Cash paid into the bank raises the bank balance.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    let bal = 0;
    for (const [, event = '', amount] of q.prompt.tables?.[0]?.rows ?? []) {
      const n = readAmount(amount);
      if (/banked$|paid into the bank/.test(event)) bal += n;
      else if (/^Overdraft|dishonoured|by cheque$|^Bank charges/.test(event)) bal -= n;
      else if (!/kept in the office/.test(event)) return false;
    }
    return shows(q, bal);
  },
};

// ---------------------------------------------------------------- c6: a cheque at each stage

type Stage = 'same-day' | 'held' | 'later' | 'dishonoured';
const STAGES: Record<Stage, { text: (c: string, n: string) => string; dr: (c: string) => string; cr: (c: string) => string; why: string }> = {
  'same-day': { text: (c, n) => `receives a cheque for ${n} from ${c} and nothing more is said about when it is banked`, dr: () => 'Bank A/c', cr: (c) => acc(c), why: 'With no other information, a cheque is taken as banked on the day it is received.' },
  held: { text: (c, n) => `receives a cheque for ${n} from ${c}, which it will pay into the bank next week. What is the entry on the day of receipt`, dr: () => 'Cash A/c', cr: (c) => acc(c), why: 'Until it is banked, the cheque is held like cash.' },
  later: { text: (c, n) => `now pays into the bank a cheque for ${n} received from ${c} last week and held in the office until today`, dr: () => 'Bank A/c', cr: () => 'Cash A/c', why: 'The cheque was treated as cash when it came in, so banking it moves the amount from cash to bank.' },
  dishonoured: { text: (c, n) => `learns that a cheque for ${n} from ${c}, already banked, has been dishonoured`, dr: (c) => acc(c), cr: () => 'Bank A/c', why: 'The bank did not collect the money, so the customer owes it again.' },
};
const stageOf = (t: string): Stage => (/dishonoured/.test(t) ? 'dishonoured' : /held in the office/.test(t) ? 'later' : /next week/.test(t) ? 'held' : 'same-day');
const pairText = (dr: string, cr: string) => `Dr ${dr}; Cr ${cr}`;

export const mcqChequeStageTemplate: Template<McqQuestion> = {
  ...meta('A05.mcq-cheque-stage', 'c6', 'mcq', 'medium', 1),
  generate(rng) {
    const f = pickFirm(rng);
    const c = rng.pick(CUSTOMERS);
    const stage = rng.pick(Object.keys(STAGES) as Stage[]);
    const s = STAGES[stage];
    const all = (Object.keys(STAGES) as Stage[]).filter((x) => x !== stage).map((x) => STAGES[x]);
    const text = s.text(c, rupees(step(rng, 5000, 60000)));
    return textMcq(rng, {
      prompt: rich(`${f.firm} ${text}${stage === 'held' ? '?' : '. Which entry records this?'}`),
      conventions: [],
      hints: ['Ask where the cheque was before, and where it is now.'],
      working: [{ title: 'Entry', text: pairText(s.dr(c), s.cr(c)) }],
      explanation: `${s.why} The entry is ${pairText(s.dr(c), s.cr(c))}.`,
      correct: pairText(s.dr(c), s.cr(c)),
      errors: all.map((x, i) => err(pairText(x.dr(c), x.cr(c)), 'Used the entry for another stage of the cheque.', x === STAGES['same-day'] ? 'That fits a cheque banked on the day it is received.' : x === STAGES.held ? 'That fits a cheque received and held in the office.' : x === STAGES.later ? 'That fits a cheque moved from the office to the bank.' : 'That fits a cheque the bank could not collect.', i === 0 ? true : undefined)),
    });
  },
  verify(q) {
    const c = /from ([A-Z]\w+ [A-Z]\w+)/.exec(q.prompt.text)?.[1] ?? '';
    const s = STAGES[stageOf(q.prompt.text)];
    return mcqOk(q, pairText(s.dr(c), s.cr(c)));
  },
};

// ---------------------------------------------------------------- c6: cash and bank together

const bothText = (cash: number, bank: number) => `Cash ${rupees(cash)}; bank ${rupees(bank)}`;

export const mcqCashAndBankTemplate: Template<McqQuestion> = {
  ...meta('A05.mcq-cash-and-bank', 'c6', 'mcq', 'complex', 1),
  generate: withRetries((rng) => {
    const f = pickFirm(rng);
    const c = rng.pick(CUSTOMERS);
    const s = rng.pick(SUPPLIERS);
    const [cash0, bank0, dep, sales, draw] = [step(rng, 12000, 30000), step(rng, 40000, 90000), step(rng, 4000, 10000), step(rng, 6000, 20000), step(rng, 2000, 6000)];
    const [due, owed] = [step(rng, 10000, 40000, 1000), step(rng, 10000, 30000, 1000)];
    const [d1, d2] = [(due * rng.pick([2, 3, 5])) / 100, (owed * rng.pick([2, 4, 5])) / 100];
    const cash = cash0 + sales - dep;
    const bank = bank0 + dep + due - d1 - (owed - d2) - draw;
    return textMcq(rng, {
      prompt: rich(`The three-column Cash Book of ${f.firm} opens with cash ${rupees(cash0)} and bank ${rupees(bank0)}. What are the closing balances after the transactions below?`, [
        table(['Transaction', 'Amount'], [
          ['Cash sales', rupees(sales)],
          [`Cheque from ${c}, banked, settling ${rupees(due)}`, rupees(due - d1)],
          ['Office cash paid into the bank', rupees(dep)],
          [`Cheque to ${s}, settling ${rupees(owed)}`, rupees(owed - d2)],
          ['Drawn from the bank for the owner’s own use', rupees(draw)],
        ]),
      ]),
      conventions: [],
      hints: ['Work out the two columns one at a time.', 'Only what was really received or paid goes in the cash and bank columns.'],
      working: [
        { title: 'Cash', text: `${rupees(cash0)} + ${rupees(sales)} − ${rupees(dep)} = ${rupees(cash)}` },
        { title: 'Bank', text: `${rupees(bank0)} + ${rupees(due - d1)} + ${rupees(dep)} − ${rupees(owed - d2)} − ${rupees(draw)} = ${rupees(bank)}` },
      ],
      explanation: `Cash closes at ${rupees(cash)} and the bank at ${rupees(bank)}. The discounts of ${rupees(d1)} and ${rupees(d2)} stay in the discount columns.`,
      correct: bothText(cash, bank),
      errors: [
        err(bothText(cash + draw, bank), 'Added the owner’s drawing to the cash.', 'Money drawn for personal use leaves the business; it does not reach the cash box.', true),
        err(bothText(cash, bank + d1 - d2), 'Entered the full debts in the bank column.', 'The bank column takes the cheque amount; the discount has its own column.'),
        err(bothText(cash + dep, bank), 'Left the deposit out of the cash column.', 'A deposit is a contra entry: cash falls and bank rises.'),
        err(bothText(cash, bank - dep), 'Left the deposit out of the bank column.', 'A deposit is a contra entry: cash falls and bank rises.'),
      ],
    });
  }),
  verify(q) {
    const [cash0 = NaN, bank0 = NaN] = rupeesIn(q.prompt.text);
    const n = (q.prompt.tables?.[0]?.rows ?? []).map((r) => readAmount(r[1])) as [number, number, number, number, number];
    return n.length === 5 && mcqOk(q, bothText(cash0 + n[0] - n[2], bank0 + n[1] + n[2] - n[3] - n[4]));
  },
};

// ---------------------------------------------------------------- c7: from invoice to settlement

export const mcqCustomerSettlesTemplate: Template<McqQuestion> = {
  ...meta('A05.mcq-customer-settles', 'c7', 'mcq', 'complex', 1),
  generate: withRetries((rng) => {
    const f = pickFirm(rng);
    const c = rng.pick(CUSTOMERS);
    const list = step(rng, 20000, 80000, 2000);
    const back = (list * rng.pick([10, 20, 25])) / 100;
    const [t, k] = [rng.pick([10, 15, 20]), rng.pick([2, 4, 5])];
    const owes = ((list - back) * (100 - t)) / 100;
    const pays = (owes * (100 - k)) / 100;
    if (!Number.isInteger(pays)) return null;
    return numericMcq(rng, {
      prompt: rich(`${f.firm} sold goods to ${c} at a list price of ${rupees(list)}, less ${t}% trade discount. ${c} sent back goods with a list price of ${rupees(back)}, and paid the rest by cheque within ten days, taking ${k}% cash discount. What amount is entered in the bank column of the Cash Book?`),
      conventions: ['Goods sent back are credited at the price charged for them.'],
      hints: ['Trade discount applies to the goods sent back as well.', 'Cash discount is worked out on what the customer still owes.'],
      working: [
        { title: 'Goods kept, at list price', text: `${rupees(list)} − ${rupees(back)} = ${rupees(list - back)}` },
        { title: `Less ${t}% trade discount`, text: `${rupees(owes)}` },
        { title: `Less ${k}% cash discount`, text: `${rupees(owes)} − ${rupees(owes - pays)} = ${rupees(pays)}` },
      ],
      explanation: `${c} owes ${rupees(owes)} for the goods kept and pays ${rupees(pays)}. The ${rupees(owes - pays)} goes in the discount column.`,
      answer: pays,
      errors: [
        err(owes, 'Left out the cash discount.', 'The customer paid early, so the cheque is smaller by the cash discount.', true),
        err((((list * (100 - t)) / 100 - back) * (100 - k)) / 100, 'Took the goods back at list price.', 'They were charged net of trade discount, so they are credited at that price.'),
        err(((list - back) * (100 - t - k)) / 100, 'Added the two discount rates.', 'Cash discount is worked out on the amount left after trade discount.'),
        err(((list * (100 - t)) / 100 * (100 - k)) / 100, 'Ignored the goods sent back.', 'The customer does not pay for goods returned.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const [list = NaN, back = NaN] = rupeesIn(q.prompt.text);
    const [t = NaN, k = NaN] = [...q.prompt.text.matchAll(/(\d+)%/g)].map((x) => Number(x[1]));
    return shows(q, ((list - back) * (100 - t) * (100 - k)) / 10000);
  },
};

// ---------------------------------------------------------------- c8: petty cash

export const mcqPettySystemTemplate = pickOne({
  id: 'A05.mcq-petty-system',
  conceptId: 'c8',
  difficulty: 'easy',
  hint: 'Compare what the petty cashier starts each period with.',
  items: [
    {
      stem: 'Under which system does the petty cashier begin every period with the same sum in hand?',
      correct: 'Imprest system',
      why: 'The main cashier pays back exactly what was spent, so the fixed sum is restored each time.',
      wrong: [
        ['Ordinary system', 'Chose the lump sum system.', 'There a lump sum is given and is made up again only when it has been used.'],
        ['Double entry system', 'Chose a system of keeping accounts.', 'It describes how every transaction is recorded, not how petty cash is given.'],
        ['Columnar system', 'Took the layout for the system.', 'Columns sort the payments by head; they do not fix the sum.'],
      ],
    },
    {
      stem: 'A petty cashier is given a lump sum and hands in the details only when all of it has been spent. Which system is this?',
      correct: 'Ordinary system',
      why: 'On the ordinary system a sum is given, used up, and then reported for review and a further payment.',
      wrong: [
        ['Imprest system', 'Chose the fixed sum system.', 'On the imprest system, the amount spent is paid back at the end of each fixed period.'],
        ['Contra system', 'Took a kind of entry for a system.', 'A contra entry is one with both sides in the Cash Book.'],
        ['Accrual system', 'Took a basis of accounting for it.', 'Accrual decides the period to which an expense belongs.'],
      ],
    },
    {
      stem: 'What does the Petty Cash Book have on its payments side besides a total column?',
      correct: 'A column for each common head of expense',
      why: 'Each payment is entered twice, in the total column and under its head, so each head can be posted in total.',
      wrong: [
        ['A column for discount allowed and received', 'Mixed it up with the main Cash Book.', 'Discounts belong to the three column Cash Book.'],
        ['A column for cheques paid into the bank', 'Added a bank column.', 'Petty cash is notes and coins for small payments.'],
        ['A column for each supplier of the firm', 'Sorted by supplier.', 'The columns sort payments by the kind of expense.'],
      ],
    },
    {
      stem: 'What is the imprest in petty cash?',
      correct: 'The fixed sum given to the petty cashier',
      why: 'It is estimated from the spending expected in a period and is restored at the start of the next.',
      wrong: [
        ['The amount spent in the period', 'Took it for the spending.', 'The amount spent is what is paid back.'],
        ['The balance left at the end of the period', 'Took it for the balance.', 'The balance is the imprest less what was spent.'],
        ['The largest single payment allowed', 'Took it for a limit on one payment.', 'A firm may set such a limit, but it is not the imprest.'],
      ],
    },
  ],
});

export const mcqPettyRaisedTemplate: Template<McqQuestion> = {
  ...meta('A05.mcq-imprest-raised', 'c8', 'mcq', 'complex', 1),
  generate: withRetries((rng) => {
    const f = pickFirm(rng);
    const imprest = step(rng, 3000, 8000);
    const raised = imprest + rng.pick([500, 1000, 1500, 2000]);
    const spent = [step(rng, 300, 1500, 50), step(rng, 300, 1500, 50), step(rng, 200, 1200, 50)] as const;
    const total = spent[0] + spent[1] + spent[2];
    const left = imprest - total;
    if (left < 300 || left === total) return null;
    const answer = total + raised - imprest;
    return numericMcq(rng, {
      prompt: rich(`${f.firm} keeps petty cash on the imprest system with an imprest of ${rupees(imprest)}. In the month the petty cashier paid ${rupees(spent[0])} for postage, ${rupees(spent[1])} for travelling and ${rupees(spent[2])} for stationery. From next month the imprest is to be ${rupees(raised)}. How much does the main cashier hand over now?`),
      conventions: [],
      hints: ['How much is still with the petty cashier?', 'How much more is needed to reach the new imprest?'],
      working: [
        { title: 'Spent', text: `${rupees(spent[0])} + ${rupees(spent[1])} + ${rupees(spent[2])} = ${rupees(total)}` },
        { title: 'Left in hand', text: `${rupees(imprest)} − ${rupees(total)} = ${rupees(left)}` },
        { title: 'To hand over', text: `${rupees(raised)} − ${rupees(left)} = ${rupees(answer)}` },
      ],
      explanation: `The petty cashier holds ${rupees(left)}, so ${rupees(answer)} brings the sum to ${rupees(raised)}.`,
      answer,
      errors: [
        err(total, 'Paid back only the amount spent.', 'That restores the old imprest; the increase is needed as well.', true),
        err(raised, 'Handed over the whole new imprest.', 'The petty cashier still holds what was not spent.'),
        err(raised - total, 'Took the spending off the new imprest.', 'The amount in hand is the old imprest less the spending.'),
        err(raised - imprest, 'Paid only the increase.', 'The amount spent has to be paid back too.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const n = rupeesIn(q.prompt.text) as [number, number, number, number, number];
    return n.length === 5 && shows(q, n[4] - (n[0] - n[1] - n[2] - n[3])) && answerText(q) !== '';
  },
};

export const examStyleTemplates: Template[] = [
  mcqBankBookTemplate,
  tfBankBookTemplate,
  mcqBankBookBalanceTemplate,
  mcqChequeStageTemplate,
  mcqCashAndBankTemplate,
  mcqCustomerSettlesTemplate,
  mcqPettySystemTemplate,
  mcqPettyRaisedTemplate,
] as Template[];
