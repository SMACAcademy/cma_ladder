/**
 * A03 templates on the accounting cycle (c10), the chart of accounts and its codes (c11), the expanded accounting
 * equation (c2) and what a run of journal entries adds up to (c6). Every `verify` reads the printed question alone.
 */
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, numericMcq, shows, textMcq, withRetries } from '../shared/objective';
import { GOODS, err, mcqOk, meta, pickCast, readAmount, rupees } from './A03.shared';

const options = (q: McqQuestion) => q.options.map((o) => ({ text: o.text, right: o.id === q.answer }));

// ---------------------------------------------------------------- c10: the order of the steps

const STEPS = ['Identify the transactions', 'Record them in the journal', 'Post them to the ledger', 'Draw up a trial balance', 'Pass the adjusting entries', 'Draw up the adjusted trial balance'] as const;

const STEP_WHY: Record<(typeof STEPS)[number], string> = {
  'Identify the transactions': 'Everything starts here: an event is recorded only if it changes the financial position.',
  'Record them in the journal': 'The journal is the first book in which a transaction is written.',
  'Post them to the ledger': 'The ledger is written up from the journal.',
  'Draw up a trial balance': 'The first trial balance lists the ledger balances before any adjustment.',
  'Pass the adjusting entries': 'Adjustments are made once the first trial balance has been drawn up.',
  'Draw up the adjusted trial balance': 'The second trial balance takes in the adjusting entries.',
};

export const mcqNextStepTemplate: Template<McqQuestion> = {
  ...meta('A03.mcq-next-step', 'c10', 'mcq', 'easy', 1),
  generate(rng) {
    const at = rng.int(0, STEPS.length - 2);
    const [now, next] = [STEPS[at] ?? '', STEPS[at + 1] ?? ''];
    const others = STEPS.filter((s) => s !== now && s !== next);
    const skipped = STEPS[at + 2] ?? STEPS[at - 1];
    return textMcq(rng, {
      prompt: rich(`In the accounting cycle, which step comes straight after “${now}”?`),
      conventions: [],
      hints: ['Follow one sale: it is noticed, written in the first book, copied to its accounts, then checked and adjusted.'],
      working: [{ title: 'The order', text: `${STEPS.map((s, i) => `${i + 1}. ${s}`).join('; ')}; then the books are closed and the financial statements are prepared.` }],
      explanation: `${next}. ${STEP_WHY[next as (typeof STEPS)[number]]}`,
      correct: next,
      errors: others.map((s) => err(s, STEPS.indexOf(s) < at ? 'Went back to an earlier step.' : 'Skipped a step.', STEP_WHY[s], s === skipped ? true : undefined)),
    });
  },
  verify(q) {
    const now = /after “(.+)”/.exec(q.prompt.text)?.[1];
    const at = STEPS.findIndex((s) => s === now);
    return at >= 0 && mcqOk(q, STEPS[at + 1]);
  },
};

const WORK: { doing: string; step: string; key: string; test: RegExp }[] = [
  { doing: 'reads through the day’s papers and sets aside an appointment letter, because it changes nothing in the accounts', step: 'Identifying transactions', key: 'Journalising', test: /appointment letter/ },
  { doing: 'writes each sale and purchase in date order, with the debit, the credit and a short narration', step: 'Journalising', key: 'Posting to the ledger', test: /narration/ },
  { doing: 'copies every amount from the first record into the account it belongs to', step: 'Posting to the ledger', key: 'Journalising', test: /account it belongs to/ },
  { doing: 'lists the balance of every account in two columns to see whether the totals agree', step: 'Preparing a trial balance', key: 'Preparing the financial statements', test: /two columns/ },
  { doing: 'records rent that is due for the year but has not been paid', step: 'Passing adjusting entries', key: 'Closing the books', test: /has not been paid/ },
  { doing: 'transfers the balances of the expense and income accounts at the year end, so that they start the next year at zero', step: 'Closing the books', key: 'Passing adjusting entries', test: /at zero/ },
];

export const mcqStageOfWorkTemplate: Template<McqQuestion> = {
  ...meta('A03.mcq-stage-of-work', 'c10', 'mcq', 'medium', 1),
  generate(rng) {
    const w = rng.pick(WORK);
    return textMcq(rng, {
      prompt: rich(`The accountant of ${pickCast(rng).firm} ${w.doing}. Which stage of the accounting cycle is this?`),
      conventions: [],
      hints: ['Is the work about a first record, a sorted record, a check, or the year end?'],
      working: [{ title: 'Match the work to the stage', text: `The accountant ${w.doing}: ${w.step.toLowerCase()}.` }],
      explanation: `This is ${w.step.toLowerCase()}.`,
      correct: w.step,
      errors: WORK.filter((x) => x !== w).map((x) => err(x.step, `Took this for ${x.step.toLowerCase()}.`, `At that stage the accountant ${x.doing}.`, x.step === w.key ? true : undefined)),
    });
  },
  verify: (q) => mcqOk(q, WORK.find((w) => w.test.test(q.prompt.text))?.step),
};

const TRANSACTIONS: [string, string][] = [
  ['Paid this month’s electricity bill', 'Cash falls and an expense arises.'],
  ['Sold goods to a customer on credit', 'A debt due to the shop arises, even though no money has come in yet.'],
  ['Took goods from the shop for the owner’s home', 'The goods of the shop fall, and so does the owner’s claim.'],
  ['Bought a weighing scale, to be paid for next month', 'The shop has a new asset and owes its price.'],
];
const EVENTS: [string, string][] = [
  ['Appointed a new manager', 'No work has been done yet, so nothing is owed.'],
  ['Placed an order for goods with a supplier', 'No goods have come and nothing is owed yet.'],
  ['Received a price list from a new supplier', 'A price list changes nothing the shop owns or owes.'],
  ['Announced a sale for the festival week', 'An announcement brings in no money and no debt.'],
  ['Agreed with a customer to talk about credit next month', 'Nothing has been sold.'],
];

export const mcqEventOrTransactionTemplate: Template<McqQuestion> = {
  ...meta('A03.mcq-event-or-transaction', 'c10', 'mcq', 'easy', 1),
  generate(rng) {
    const wantEvent = rng.bool();
    const [text, why] = rng.pick(wantEvent ? EVENTS : TRANSACTIONS);
    const wrong = rng.shuffle(wantEvent ? TRANSACTIONS : EVENTS).slice(0, 3);
    return textMcq(rng, {
      prompt: rich(`Four things happened at ${pickCast(rng).firm} this week. Which one is ${wantEvent ? 'an event that is not recorded in the books' : 'a transaction to be recorded in the books'}?`),
      conventions: [],
      hints: ['Ask whether anything the business owns or owes has changed.'],
      working: [{ title: 'Test the change', text: why }],
      explanation: `${text}. ${why} A transaction is an event that changes the financial position and can be measured in money.`,
      correct: text,
      errors: wrong.map(([t, w], i) => err(t, wantEvent ? 'Left out a real transaction.' : 'Recorded an event that changes nothing yet.', w, i === 0 ? true : undefined)),
    });
  },
  verify(q) {
    const wantEvent = /not recorded/.test(q.prompt.text);
    const changes = (s: string) => /^(Paid|Sold|Took|Bought)/.test(s);
    return options(q).length === 4 && options(q).every((o) => (changes(o.text) !== wantEvent) === o.right);
  },
};

// ---------------------------------------------------------------- c11: codes

const RANGES: [from: number, name: string][] = [
  [1000, 'Assets'],
  [2000, 'Liabilities'],
  [3000, 'Owner’s equity'],
  [4000, 'Operating revenue'],
  [5000, 'Cost of goods sold'],
  [6000, 'Overhead expenses'],
  [7000, 'Other income'],
  [8000, 'Other expenses and losses'],
];
const rangeTable = () => table(['Codes', 'Kind of account'], RANGES.map(([f, n]) => [`${f} to ${f + 999}`, n]));

const CODED: Record<number, string[]> = {
  1000: ['Furniture', 'Trade receivables', 'Prepaid insurance'],
  2000: ['Trade payables', 'Bank loan', 'Rent outstanding'],
  3000: ['Capital', 'Drawings'],
  4000: ['Sales of goods'],
  6000: ['Office salaries', 'Shop rent', 'Telephone charges'],
  7000: ['Bad debts recovered', 'Rent received'],
  8000: ['Loss on sale of a van', 'Loss by theft'],
};
const TWIN_RANGE: Record<number, number> = { 1000: 6000, 2000: 6000, 3000: 2000, 4000: 7000, 6000: 2000, 7000: 4000, 8000: 6000 };

export const mcqCodeForAccountTemplate: Template<McqQuestion> = {
  ...meta('A03.mcq-code-for-account', 'c11', 'mcq', 'medium', 1),
  generate(rng) {
    const want = Number(rng.pick(Object.keys(CODED)));
    const name = rng.pick(CODED[want] ?? []);
    const tail = rng.int(11, 98) * 10;
    const key = TWIN_RANGE[want] ?? 1000;
    const rest = rng.shuffle(RANGES.map(([f]) => f).filter((f) => f !== want && f !== key && f !== 5000)).slice(0, 2);
    const kind = (f: number) => RANGES.find(([x]) => x === f)?.[1].toLowerCase() ?? '';
    return textMcq(rng, {
      prompt: rich(`${pickCast(rng).firm} numbers its accounts as below. Which code suits a new account called ${name}?`, [rangeTable()]),
      conventions: [],
      hints: ['Decide what kind of account it is before you look at the numbers.'],
      working: [{ title: 'Class, then range', text: `${name} belongs under ${kind(want)}, so its code lies between ${want} and ${want + 999}.` }],
      explanation: `${name} belongs under ${kind(want)}, so ${want + tail} is the only code in the right range.`,
      correct: String(want + tail),
      errors: [key, ...rest].map((f, i) => err(String(f + tail), `Placed it under ${kind(f)}.`, `${name} belongs under ${kind(want)}.`, i === 0 ? true : undefined)),
    });
  },
  verify(q) {
    const name = /called (.+)\?/.exec(q.prompt.text)?.[1] ?? '';
    const digit = /^(Furniture|Trade receivables|Prepaid)/.test(name) ? 1 : /^(Trade payables|Bank loan)|outstanding/.test(name) ? 2 : /^(Capital|Drawings)/.test(name) ? 3 : /^Sales/.test(name) ? 4 : /salaries|Shop rent|Telephone/.test(name) ? 6 : /recovered|received/.test(name) ? 7 : /^Loss/.test(name) ? 8 : 0;
    return options(q).length === 4 && options(q).every((o) => o.text.startsWith(String(digit)) === o.right);
  },
};

const DIVISIONS = ['Nagpur', 'Surat', 'Kochi', 'Mysuru'];
const DEPARTMENTS = ['Production', 'Stores', 'Sales', 'Accounts'];
const HEADS = ['Wages', 'Rent', 'Stationery', 'Travelling'];

export const mcqFullCodeTemplate: Template<McqQuestion> = {
  ...meta('A03.mcq-full-code', 'c11', 'mcq', 'easy', 1),
  generate(rng) {
    const [d1, d2] = rng.shuffle(DIVISIONS) as [string, string];
    const [p1, p2] = rng.shuffle(DEPARTMENTS) as [string, string];
    const [h1, h2] = rng.shuffle(HEADS) as [string, string];
    const [a, b] = [rng.int(10, 40), rng.int(50, 90)];
    const h = rng.int(61, 68) * 10;
    const code = (d: number, p: number, x: number) => `${String(d).padStart(2, '0')}-${p}-${x}`;
    const answer = code(2, a, h + 1);
    return textMcq(rng, {
      prompt: rich(`${pickCast(rng).firm} writes each code as division, department, account. What is the code for ${h2.toLowerCase()} of the ${p1} department at ${d2}?`, [
        table(['Division', 'Code', 'Department', 'Code', 'Account', 'Code'], [
          [d1, '01', p1, String(a), h1, String(h)],
          [d2, '02', p2, String(b), h2, String(h + 1)],
        ]),
      ]),
      conventions: [],
      hints: ['Take the three parts one at a time, in the order the firm uses.'],
      working: [{ title: 'Build the code', text: `${d2} 02, ${p1} ${a}, ${h2} ${h + 1}: ${answer}` }],
      explanation: `The division comes first, then the department, then the account: ${answer}.`,
      correct: answer,
      errors: [
        err(`${a}-02-${h + 1}`, 'Put the department before the division.', 'The firm writes the division first.', true),
        err(code(1, a, h + 1), 'Used the code of the other division.', `${d2} is division 02.`),
        err(code(2, b, h + 1), 'Used the code of the other department.', `${p1} is department ${a}.`),
        err(code(2, a, h), 'Used the code of the other account.', `${h2} is account ${h + 1}.`),
      ],
    });
  },
  verify(q) {
    const m = /code for (.+) of the (.+) department at (.+)\?/.exec(q.prompt.text);
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const look = (col: number, name: string | undefined) => rows.find((r) => r[col]?.toLowerCase() === name?.toLowerCase())?.[col + 1];
    return mcqOk(q, `${look(0, m?.[3])}-${look(2, m?.[2])}-${look(4, m?.[1])}`);
  },
};

export const mcqProfitByCodeTemplate: Template<McqQuestion> = {
  ...meta('A03.mcq-profit-by-code', 'c11', 'mcq', 'complex', 1),
  generate: withRetries((rng) => {
    const amt = (lo: number, hi: number) => rng.step(lo, hi, 1000);
    const [sales, cost, overhead, other, loss, debtors, loan] = [amt(500000, 900000), amt(250000, 450000), amt(60000, 150000), amt(8000, 40000), amt(5000, 30000), amt(60000, 200000), amt(50000, 250000)];
    const answer = sales - cost - overhead + other - loss;
    const code = (f: number) => String(f + rng.int(10, 95) * 10);
    return numericMcq(rng, {
      prompt: rich(`The system of ${pickCast(rng).firm} prints balances by code only. What is the profit for the year?`, [
        rangeTable(),
        table(['Code', 'Balance'], [
          [code(1000), rupees(debtors)],
          [code(2000), rupees(loan)],
          [code(4000), rupees(sales)],
          [code(5000), rupees(cost)],
          [code(6000), rupees(overhead)],
          [code(7000), rupees(other)],
          [code(8000), rupees(loss)],
        ]),
      ]),
      conventions: [],
      hints: ['The first digit tells you the kind of account.', 'Codes from 1000 to 3999 belong to the Balance Sheet.'],
      working: [{ title: 'Income less expenses', text: `${rupees(sales)} + ${rupees(other)} − ${rupees(cost)} − ${rupees(overhead)} − ${rupees(loss)} = ${rupees(answer)}` }],
      explanation: `Codes 4000 and 7000 are income; 5000, 6000 and 8000 are costs. The asset and the liability play no part, so the profit is ${rupees(answer)}.`,
      answer,
      errors: [
        err(sales - cost - overhead, 'Left out the codes from 7000 upwards.', 'Other income and other losses are part of the profit for the year too.', true),
        err(sales - cost - overhead - other - loss, 'Deducted the other income.', 'Codes from 7000 to 7999 are income, so the balance is added.'),
        err(sales - cost - overhead + other + loss, 'Added the other losses.', 'Codes from 8000 upwards are expenses and losses, so the balance is deducted.'),
        err(sales - cost + other - loss, 'Left out the overhead expenses.', 'Codes from 6000 to 6999 are expenses of the year.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const sign: Record<string, number> = { 4: 1, 5: -1, 6: -1, 7: 1, 8: -1 };
    return shows(q, (q.prompt.tables?.[1]?.rows ?? []).reduce((s, r) => s + (sign[(r[0] ?? '').charAt(0)] ?? 0) * readAmount(r[1]), 0));
  },
};

// ---------------------------------------------------------------- c2: the equation with its six parts

export const mcqExpandedEquationTemplate: Template<McqQuestion> = {
  ...meta('A03.mcq-expanded-equation', 'c2', 'mcq', 'complex', 1),
  generate: withRetries((rng) => {
    const amt = (lo: number, hi: number) => rng.step(lo, hi, 5000);
    const [expenses, drawings, liabilities, capital, revenue] = [amt(80000, 300000), amt(10000, 60000), amt(60000, 250000), amt(300000, 800000), amt(150000, 450000)];
    const assets = liabilities + capital + revenue - expenses - drawings;
    const askCapital = rng.bool();
    const answer = askCapital ? capital : assets;
    const claims = liabilities + capital + revenue;
    return numericMcq(rng, {
      prompt: rich(`Before the books of ${pickCast(rng).firm} are closed, its totals are as below. What is the ${askCapital ? 'capital at the start of the year' : 'total of its assets'}?`, [
        table(['Item', 'Amount'], [
          ...(askCapital ? [['Assets', rupees(assets)]] : []),
          ['Expenses', rupees(expenses)],
          ['Drawings', rupees(drawings)],
          ['Liabilities', rupees(liabilities)],
          ...(askCapital ? [] : [['Capital at the start of the year', rupees(capital)]]),
          ['Revenue', rupees(revenue)],
        ]),
      ]),
      conventions: ['The owner brought in no fresh capital during the year.'],
      hints: ['Debit balances: assets, expenses, drawings. Credit balances: liabilities, capital, revenue.', 'The two groups have the same total.'],
      working: askCapital
        ? [
            { title: 'Debit side', text: `${rupees(assets)} + ${rupees(expenses)} + ${rupees(drawings)} = ${rupees(claims)}` },
            { title: 'Capital', text: `${rupees(claims)} − ${rupees(liabilities)} − ${rupees(revenue)} = ${rupees(capital)}` },
          ]
        : [
            { title: 'Credit side', text: `${rupees(liabilities)} + ${rupees(capital)} + ${rupees(revenue)} = ${rupees(claims)}` },
            { title: 'Assets', text: `${rupees(claims)} − ${rupees(expenses)} − ${rupees(drawings)} = ${rupees(assets)}` },
          ],
      explanation: `Assets + expenses + drawings = liabilities + capital + revenue, so the missing figure is ${rupees(answer)}.`,
      answer,
      errors: askCapital
        ? [
            err(assets - liabilities, 'Used only assets less liabilities.', 'That is the capital now, after this year’s revenue, expenses and drawings. The question asks for the start of the year.', true),
            err(claims - liabilities - revenue - drawings, 'Left out the drawings.', 'Drawings are a debit balance, so they join the assets and the expenses.'),
            err(capital - expenses, 'Left out the expenses.', 'Expenses are a debit balance, so they join the assets.'),
            err(capital + revenue, 'Left out the revenue.', 'Revenue is a credit balance, so it is taken off with the liabilities.'),
          ]
        : [
            err(liabilities + capital, 'Used only liabilities plus opening capital.', 'Revenue, expenses and drawings have changed the owner’s claim since the year began.', true),
            err(claims - expenses, 'Left out the drawings.', 'Drawings have taken assets out of the business.'),
            err(claims, 'Stopped at the total of the credit side.', 'Expenses and drawings are part of the debit side too, so they are taken off.'),
            err(claims - expenses + drawings, 'Added the drawings.', 'Drawings reduce the assets.'),
          ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const at = (name: string) => readAmount((q.prompt.tables?.[0]?.rows ?? []).find((r) => r[0]?.startsWith(name))?.[1] ?? '₹ 0');
    const debits = at('Expenses') + at('Drawings');
    return shows(q, /capital at the start/.test(q.prompt.text) ? at('Assets') + debits - at('Liabilities') - at('Revenue') : at('Liabilities') + at('Capital') + at('Revenue') - debits);
  },
};

// ---------------------------------------------------------------- c6: what the week's entries add up to

export const mcqJournalTotalTemplate: Template<McqQuestion> = {
  ...meta('A03.mcq-journal-total', 'c6', 'mcq', 'complex', 1),
  generate: withRetries((rng) => {
    const c = pickCast(rng);
    const list = rng.step(40000, 200000, 10000);
    const pct = rng.pick([5, 10, 15, 20]);
    const discount = (list * pct) / 100;
    const owed = rng.step(20000, 90000, 1000);
    const allowed = rng.step(400, 2000, 200);
    const order = rng.step(15000, 80000, 5000);
    const [cost, price] = [rng.step(3000, 9000, 500), rng.step(500, 2500, 500)];
    const answer = list - discount + owed + cost;
    return numericMcq(rng, {
      prompt: rich(`These are the events of a week at ${c.firm}. When every entry has been passed, what is the total of the debit column of the journal?`, [
        table(['Day', 'Event'], [
          ['1', `Bought goods on credit: list price ${rupees(list)}, trade discount ${pct}%`],
          ['2', `Placed an order for goods worth ${rupees(order)}`],
          ['4', `${c.customer}, who owed ${rupees(owed)}, paid ${rupees(owed - allowed)} in full settlement`],
          ['6', `The owner took home goods costing ${rupees(cost)}, with a selling price of ${rupees(cost + price)}`],
        ]),
      ]),
      conventions: [GOODS],
      hints: ['One of the four events needs no entry at all.', 'A trade discount is never recorded; a cash discount is.'],
      working: [
        { title: 'Day 1', text: `${rupees(list)} − ${rupees(discount)} = ${rupees(list - discount)}` },
        { title: 'Day 4', text: `Cash or bank ${rupees(owed - allowed)} + discount allowed ${rupees(allowed)} = ${rupees(owed)}` },
        { title: 'Day 6', text: `Drawings at cost: ${rupees(cost)}` },
        { title: 'Total', text: `${rupees(list - discount)} + ${rupees(owed)} + ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `An order is not a transaction, trade discount stays out of the books, and goods taken by the owner leave at cost. The debits total ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer + order, 'Journalised the order.', 'No goods have arrived, so there is nothing to record yet.', true),
        err(answer + discount, 'Recorded the purchase at the list price.', 'Trade discount is taken off before the entry is made.'),
        err(answer - allowed, 'Left out the discount allowed.', 'The whole debt is cleared, so the discount is debited along with the money received.'),
        err(answer + price, 'Recorded the drawings at the selling price.', 'The owner’s goods were not sold; they leave at cost.'),
      ],
      format: RUPEES,
    });
  }),
  verify(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const nums = (i: number) => [...(rows[i]?.[1] ?? '').matchAll(/₹ [\d,]+/g)].map((m) => readAmount(m[0]));
    const pct = Number(/discount (\d+)%/.exec(rows[0]?.[1] ?? '')?.[1]);
    return shows(q, (nums(0)[0] ?? 0) * (1 - pct / 100) + (nums(2)[0] ?? 0) + (nums(3)[0] ?? 0));
  },
};

export const cycleTemplates: Template[] = [
  mcqNextStepTemplate,
  mcqStageOfWorkTemplate,
  mcqEventOrTransactionTemplate,
  mcqCodeForAccountTemplate,
  mcqFullCodeTemplate,
  mcqProfitByCodeTemplate,
  mcqExpandedEquationTemplate,
  mcqJournalTotalTemplate,
] as Template[];
