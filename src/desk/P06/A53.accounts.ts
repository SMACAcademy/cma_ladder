/** A53.d1 and A53.d2: bringing two current accounts to agree, and one entry for the dealings of three branches. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickOffice, pickTown, pickTowns } from '@/generators/A/A52.shared';
import { simple } from './A55.kit';
import { grab, journal, money, statement, type Posting } from './A60.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A53');

// ---------------------------------------------------------------- d1: agreeing the accounts

function buildAgree(rng: Rng): DeskSheet | null {
  const branch = rng.step(1_20_000, 2_60_000, 500);
  const [paid, dep, goods, cheque, got] = [rng.step(3000, 14_000, 500), rng.step(4000, 16_000, 500), rng.step(9000, 34_000, 500), rng.step(8000, 40_000, 500), rng.step(5000, 20_000, 500)];
  const profit = rng.step(40_000, 90_000, 500);
  const agreed = branch + paid + dep;
  const office = agreed + goods + cheque - got;
  if (new Set([paid, dep, goods, cheque, got]).size < 5) return null;
  const [who, town] = [pickOffice(rng), pickTown(rng)];
  const E = '31 March 2027';

  return {
    prompt: {
      text: [
        `On 31 March 2027 the ${town} Branch Account in the head office’s books of ${who} has a debit balance of ${inr(office)}. The Head Office Account in the books of this independent branch has a credit balance of ${inr(branch)}. A comparison brings these facts to light:`,
        `(a) Goods of ${inr(goods)} sent by the head office on 28 March reached the branch on 4 April.`,
        `(b) The head office paid insurance of ${inr(paid)} for the year on behalf of the branch. The branch has made no entry.`,
        `(c) Depreciation of ${inr(dep)} on branch vehicles, whose account is in the head office’s books, was debited to the branch. The branch has made no entry.`,
        `(d) The branch received ${inr(got)} from a customer of the head office on 20 March. The head office has made no entry.`,
        '(e) The rest of the difference is a cheque sent by the branch on 30 March and received by the head office on 3 April.',
        `Before these facts were known, the branch had worked out a net profit of ${inr(profit)}.`,
        'Give the entries needed in both sets of books, with narrations. Show the two accounts brought to agree, and find the corrected net profit of the branch.',
      ].join('\n'),
    },
    conventions: ['Goods and cash in transit are adjusted in the head office’s books.'],
    checkpoints: [
      money('agreed', 'Balance on which the two accounts agree', agreed, 'Begin with the side that has no unknown figure: the books of the branch.'),
      money('cheque', 'Cheque in transit', cheque, 'It is what is still missing after the other entries of the head office.', (own) => office - goods + got - (own.agreed ?? 0)),
      money('transit', 'Goods and cash in transit, as assets in the combined Balance Sheet', goods + cheque, 'Both belong to the business on the last day.', (own) => goods + (own.cheque ?? 0)),
      money('profit', 'Corrected net profit of the branch', profit - paid - dep, 'Which of the five facts are expenses of the branch?'),
    ],
    answer: [
      {
        text: '**1. Books of the branch**',
        tables: [
          journal(`Journal of the ${town} branch`, [
            { on: E, dr: [['Insurance', paid]], cr: [['Head Office', paid]], being: 'insurance of the branch paid by the head office' },
            { on: E, dr: [['Depreciation', dep]], cr: [['Head Office', dep]], being: 'depreciation of vehicles that stand in the head office’s books' },
          ]),
          simple('Head Office Account', [['To Balance c/d', agreed]], [['By Balance b/d', branch], ['By Insurance A/c', paid], ['By Depreciation A/c', dep]]),
        ],
      },
      {
        text: `**2. Books of the head office**\nCheque in transit: ${num(office)} + ${num(got)} − ${num(goods)} − ${num(agreed)} = ${inr(cheque)}.`,
        tables: [
          journal(`Journal of ${who}`, [
            { on: E, dr: [[`${town} Branch`, got]], cr: [['Debtors', got]], being: 'money of our customer received by the branch' },
            { on: E, dr: [['Goods in Transit', goods]], cr: [[`${town} Branch`, goods]], being: 'goods sent on 28 March and not received by 31 March' },
            { on: E, dr: [['Cash in Transit', cheque]], cr: [[`${town} Branch`, cheque]], being: 'cheque sent by the branch on 30 March and not received by 31 March' },
          ]),
          simple(`${town} Branch Account`, [['To Balance b/d', office], ['To Debtors A/c', got]], [['By Goods in Transit A/c', goods], ['By Cash in Transit A/c', cheque], ['By Balance c/d', agreed]]),
        ],
      },
      { text: `**3. Corrected net profit of the branch:** ${num(profit)} − ${num(paid)} − ${num(dep)} = ${inr(profit - paid - dep)}.\nThe combined Balance Sheet shows goods in transit of ${inr(goods)} and cash in transit of ${inr(cheque)}, together ${inr(goods + cheque)}. The two current accounts cancel out.` },
    ],
    guide: [
      step(1, 'Insurance and depreciation debited to the expenses and credited to Head Office in the branch’s books'),
      step(1, `Head Office Account closed at ${inr(agreed)}`),
      step(1, `Branch Account debited with ${inr(got)} collected by the branch`),
      step(1, 'Goods in transit credited to the Branch Account'),
      step(1, `Cheque in transit of ${inr(cheque)} found and entered`),
      step(0.5, 'Branch Account closed at the same balance'),
      step(0.5, 'Narrations and dates given'),
      step(1, `Corrected net profit of ${inr(profit - paid - dep)}`),
    ],
    watch: [
      'Adjust an item in transit in one set of books only. Two entries would open the gap again.',
      'Money that the branch collects for the head office is a debit to the Branch Account: the branch has to answer for it.',
      'Goods and cash in transit do not touch the profit of the branch.',
    ],
  };
}

function verifyAgree(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [office, branch] = [g(/debit balance of ₹ ([\d,]+)/), g(/credit balance of ₹ ([\d,]+)/)];
  const [goods, paid, dep, got, profit] = [g(/\(a\) Goods of ₹ ([\d,]+)/), g(/insurance of ₹ ([\d,]+)/), g(/Depreciation of ₹ ([\d,]+)/), g(/branch received ₹ ([\d,]+)/), g(/net profit of ₹ ([\d,]+)/)];
  // The whole gap, explained item by item.
  const cheque = office - branch - goods - paid - dep + got;
  return agrees(s, { agreed: office + got - goods - cheque, cheque, transit: goods + cheque, profit: profit - (paid + dep) });
}

export const agreeUnit = unitOf(1, 'Two current accounts brought to agree', 'Journal entries in both sets of books, with both accounts', { build: buildAgree, verify: verifyAgree });

// ---------------------------------------------------------------- d2: dealings between three branches

function buildBetween(rng: Rng): DeskSheet | null {
  const [p, q, r] = pickTowns(rng, 3) as [string, string, string];
  const [a, b, c, d, e, f] = [rng.step(24_000, 60_000, 500), rng.step(10_000, 30_000, 500), rng.step(6000, 24_000, 500), rng.step(4000, 16_000, 500), rng.step(8000, 26_000, 500), rng.step(3000, 14_000, 500)];
  // a: Q sends goods to P. b: P sends goods to R. c: Q accepts a bill of P. d: R collects for P. e: Q sends goods to R. f: P pays a creditor of Q.
  const [np, nq, nr] = [a - b + c - d - f, f - a - c - e, b + d + e];
  if (np < 6000 || nq > -20_000 || new Set([a, b, c, d, e, f]).size < 6) return null;
  const [op, oq, or] = [rng.step(80_000, 1_60_000, 1000), rng.step(1_00_000, 2_00_000, 1000), rng.step(60_000, 1_40_000, 1000)];
  if (!clean(np, nr) || oq + nq < 10_000) return null;
  const who = pickOffice(rng);
  const E = '31 March 2027';
  const post = (x: Omit<Posting, 'on'>): Posting => x;

  return {
    prompt: {
      text: [
        `${who} has independent branches in ${p}, ${q} and ${r}. Dealings between branches are passed through the head office, which makes **one entry at the end of each month** for all of them. In March 2027:`,
        `(a) ${q} sent goods of ${inr(a)} to ${p}.`,
        `(b) ${p} sent goods of ${inr(b)} to ${r}.`,
        `(c) ${p} received from ${q} an acceptance for ${inr(c)}.`,
        `(d) ${r} collected ${inr(d)} from a customer of ${p}.`,
        `(e) ${q} sent goods of ${inr(e)} to ${r}.`,
        `(f) ${p} paid ${inr(f)} to a creditor of ${q}.`,
        `Before this entry the Branch Accounts in the head office’s books had debit balances of ${inr(op)} for ${p}, ${inr(oq)} for ${q} and ${inr(or)} for ${r}.`,
        `Prepare the statement of dealings, and give the entry of the head office. Give the journal entries for the six items in the books of the ${p} branch, and show the ${p} Branch Account in the books of the head office.`,
      ].join('\n'),
    },
    conventions: ['All dealings reached the other branch within the month.', 'Each branch uses the account “Goods Received from Head Office” for goods that come from another branch, and “Goods Sent to Branches” for goods that it sends.'],
    checkpoints: [
      money('p', `Net debit to the ${p} branch`, np, `${p} is debited twice and credited three times.`),
      money('q', `Net credit to the ${q} branch`, -nq, `Three items are credits of ${q}, and one is a debit.`),
      money('r', `Net debit to the ${r} branch`, nr, 'The entry must have equal debits and credits.', (own) => (own.q ?? 0) - (own.p ?? 0)),
      money('bp', `${p} Branch Account after the entry`, op + np, 'Add the net debit to the balance before it.', (own) => op + (own.p ?? 0)),
      money('bq', `${q} Branch Account after the entry`, oq + nq, 'A net credit makes the balance smaller.', (own) => oq - (own.q ?? 0)),
    ],
    answer: [
      {
        text: '**1. Statement of dealings between branches, March 2027**\nReceipts are debits, and what a branch gave is a credit. Credits are shown in brackets.',
        tables: [
          statement('Net position of each branch', [
            ['(a) Goods', a, -a, null], ['(b) Goods', -b, null, b], ['(c) Acceptance', c, -c, null], ['(d) Money collected', -d, null, d], ['(e) Goods', null, -e, e], ['(f) Creditor paid', -f, f, null], ['**Net**', np, nq, nr],
          ], [`${p} ₹`, `${q} ₹`, `${r} ₹`], 'Item'),
        ],
      },
      { text: '**2. Books of the head office**', tables: [
        journal(`Journal of ${who}`, [{ on: E, dr: [[`${p} Branch`, np], [`${r} Branch`, nr]], cr: [[`${q} Branch`, -nq]], being: 'dealings between branches in March 2027' }]),
        simple(`${p} Branch Account`, [['To Balance b/d', op], ['To Dealings between branches', np]], [['By Balance c/d', op + np]]),
      ] },
      { text: `**3. Books of the ${p} branch**`, tables: [
        journal(`Journal of the ${p} branch, March 2027`, [
          post({ dr: [['Goods Received from Head Office', a]], cr: [['Head Office', a]], being: `goods received from ${q}` }),
          post({ dr: [['Head Office', b]], cr: [['Goods Sent to Branches', b]], being: `goods sent to ${r}` }),
          post({ dr: [['Bills Receivable', c]], cr: [['Head Office', c]], being: `acceptance received from ${q}` }),
          post({ dr: [['Head Office', d]], cr: [['Debtors', d]], being: `our customer’s money collected by ${r}` }),
          post({ dr: [['Head Office', f]], cr: [['Bank', f]], being: `payment to a creditor of ${q}` }),
        ]),
      ] },
      { text: `Item (e) needs no entry in ${p}.\n**Balances after the entry:** ${p} ${inr(op + np)}, ${q} ${inr(oq + nq)}, ${r} ${inr(or + nr)}. Their total is still ${inr(op + oq + or)}, as nothing has come from or gone to the head office.` },
    ],
    guide: [
      step(1, 'Goods entered on the right sides in all three columns'),
      step(1, 'Acceptance, money collected and creditor paid entered on the right sides'),
      step(1, `Net figures of ${inr(np)}, ${inr(-nq)} and ${inr(nr)}`),
      step(1, 'One balanced entry in the head office’s books, with a narration'),
      step(1, `${p} Branch Account carried down at ${inr(op + np)}`),
      step(1, `Entries of ${p} for goods and for the acceptance`),
      step(1, `Entries of ${p} for the money collected and the creditor paid, and none for item (e)`),
    ],
    watch: [
      'A branch never opens an account for another branch. The other name is always Head Office.',
      `When ${r} collects for ${p}, it is ${r} that has the money and is debited.`,
      'If the debits and credits of the single entry differ, look for an item that was posted to one branch only.',
    ],
  };
}

function verifyBetween(s: DeskSheet): boolean {
  const item = (k: string) => grab(s, new RegExp(`\\(${k}\\)[^\\n]*?₹ ([\\d,]+)`));
  const [a, b, c, d, e, f] = ['a', 'b', 'c', 'd', 'e', 'f'].map(item) as [number, number, number, number, number, number];
  const [op, oq] = [grab(s, /debit balances of ₹ ([\d,]+)/), grab(s, /debit balances of ₹ [\d,]+ for \w+, ₹ ([\d,]+)/)];
  const p = a + c - (b + d + f);
  const q = a + c + e - f;
  return agrees(s, { p, q, r: q - p, bp: op + p, bq: oq - q }) && q - p === b + d + e;
}

export const betweenUnit = unitOf(2, 'Dealings between three branches', 'A statement, one monthly entry, and the journal of one branch', { build: buildBetween, verify: verifyBetween });
