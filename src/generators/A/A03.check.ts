/**
 * The independent reader for A03 entries: it takes the printed sentence of a transaction and rebuilds
 * the entry from the words and figures alone, without seeing what the builder chose. Every `verify`
 * goes through it.
 */
import type { EntryLine } from '@/content/types';
import { AC, line, loanAccount, partyAccount } from './A03.shared';

const R = '₹ ([\\d,]+)';
const N = '(.+?)';
const P = '([\\d.]+)';


const num = (s: string | undefined) => Number((s ?? '').replace(/,/g, ''));
const pair = (dr: string, cr: string, a: number): EntryLine[] => [line(dr, 'dr', a), line(cr, 'cr', a)];

const expenseAccount: Record<string, string> = {
  rent: AC.rent,
  salaries: AC.salaries,
  wages: AC.wages,
  'advertisement charges': AC.advertisement,
  'repair charges': AC.repairs,
};
const payOf = (how: string | undefined) => (how === 'by cheque' ? AC.bank : AC.cash);

type Reader = (m: RegExpExecArray) => EntryLine[] | null;

const RULES: [RegExp, Reader][] = [
  [new RegExp(`^The owner started the business by paying ${R} into its bank account\\.$`), (m) => pair(AC.bank, AC.capital, num(m[1]))],
  [new RegExp(`^Withdrew ${R} from the bank for office use\\.$`), (m) => pair(AC.cash, AC.bank, num(m[1]))],
  [new RegExp(`^Took a loan of ${R} from ${N} by cheque\\.$`), (m) => pair(AC.bank, loanAccount(m[2] ?? ''), num(m[1]))],
  [new RegExp(`^Bought goods for resale for ${R} in cash\\.$`), (m) => pair(AC.purchases, AC.cash, num(m[1]))],
  [new RegExp(`^Bought goods for resale on credit from ${N} for ${R}\\.$`), (m) => pair(AC.purchases, partyAccount(m[1] ?? ''), num(m[2]))],
  [new RegExp(`^Sold goods for ${R} and received a cheque\\.$`), (m) => pair(AC.bank, AC.sales, num(m[1]))],
  [new RegExp(`^Sold goods on credit to ${N} for ${R}\\.$`), (m) => pair(partyAccount(m[1] ?? ''), AC.sales, num(m[2]))],
  [new RegExp(`^Paid (rent|salaries|wages|advertisement charges|repair charges) of ${R} (by cheque|in cash)\\.$`), (m) => pair(expenseAccount[m[1] ?? ''] ?? '', payOf(m[3]), num(m[2]))],
  [new RegExp(`^Received (interest|commission) of ${R} (by cheque|in cash)\\.$`), (m) => pair(payOf(m[3]), m[1] === 'interest' ? AC.interestReceived : AC.commissionReceived, num(m[2]))],
  [new RegExp(`^Received ${R} by cheque from ${N}, a credit customer\\.$`), (m) => pair(AC.bank, partyAccount(m[2] ?? ''), num(m[1]))],
  [new RegExp(`^Paid ${R} by cheque to ${N}, a supplier\\.$`), (m) => pair(partyAccount(m[2] ?? ''), AC.bank, num(m[1]))],
  [new RegExp(`^Bought furniture for office use for ${R} by cheque\\.$`), (m) => pair(AC.furniture, AC.bank, num(m[1]))],
  [new RegExp(`^Paid wages of ${R} by cheque for installing a new machine\\.$`), (m) => pair(AC.machinery, AC.bank, num(m[1]))],
  [new RegExp(`^Paid the owner’s personal income tax of ${R} by cheque from the business\\.$`), (m) => pair(AC.drawings, AC.bank, num(m[1]))],
  [new RegExp(`^Paid ${R} by cheque for routine repairs to a machine in use\\.$`), (m) => pair(AC.repairs, AC.bank, num(m[1]))],
  [new RegExp(`^Bought a computer for use in the office for ${R} by cheque\\.$`), (m) => pair(AC.office, AC.bank, num(m[1]))],
  [new RegExp(`^The business deals in furniture and bought tables for resale for ${R} by cheque\\.$`), (m) => pair(AC.purchases, AC.bank, num(m[1]))],
  [new RegExp(`^Paid rent of ${R} and salaries of ${R} by cheque on the same day\\.$`), (m) => [line(AC.rent, 'dr', num(m[1])), line(AC.salaries, 'dr', num(m[2])), line(AC.bank, 'cr', num(m[1]) + num(m[2]))]],
  [new RegExp(`^Salaries for the month came to ${R}; ${R} was paid by cheque and the rest is still unpaid\\.$`), (m) => [line(AC.salaries, 'dr', num(m[1])), line(AC.bank, 'cr', num(m[2])), line(AC.outstandingSalary, 'cr', num(m[1]) - num(m[2]))]],
  [new RegExp(`^${N}, who owed ${R}, paid ${R} by cheque in full settlement\\.$`), (m) => [line(AC.bank, 'dr', num(m[3])), line(AC.discountAllowed, 'dr', num(m[2]) - num(m[3])), line(partyAccount(m[1] ?? ''), 'cr', num(m[2]))]],
  [new RegExp(`^Paid ${R} by cheque to ${N} in full settlement of ${R} owed\\.$`), (m) => [line(partyAccount(m[2] ?? ''), 'dr', num(m[3])), line(AC.bank, 'cr', num(m[1])), line(AC.discountReceived, 'cr', num(m[3]) - num(m[1]))]],
  [new RegExp(`^Bought goods on credit from ${N} at a list price of ${R} less ${P}% trade discount\\.$`), (m) => pair(AC.purchases, partyAccount(m[1] ?? ''), (num(m[2]) * (100 - num(m[3]))) / 100)],
  [new RegExp(`^Sold goods on credit to ${N} at a list price of ${R} less ${P}% trade discount\\.$`), (m) => pair(partyAccount(m[1] ?? ''), AC.sales, (num(m[2]) * (100 - num(m[3]))) / 100)],
  [
    new RegExp(`^Bought goods at a list price of ${R} less ${P}% trade discount, and paid at once by cheque after a further cash discount of ${R}\\.$`),
    (m) => {
      const net = (num(m[1]) * (100 - num(m[2]))) / 100;
      return [line(AC.purchases, 'dr', net), line(AC.bank, 'cr', net - num(m[3])), line(AC.discountReceived, 'cr', num(m[3]))];
    },
  ],
  [new RegExp(`^The owner took goods costing ${R} for personal use\\.$`), (m) => pair(AC.drawings, AC.purchases, num(m[1]))],
  [new RegExp(`^Goods costing ${R} were given away as free samples\\.$`), (m) => pair(AC.advertisement, AC.purchases, num(m[1]))],
  [new RegExp(`^The owner withdrew ${R} in cash for personal use\\.$`), (m) => pair(AC.drawings, AC.cash, num(m[1]))],
  [new RegExp(`^${N}, who owed ${R}, is declared insolvent and nothing can be recovered\\.$`), (m) => pair(AC.badDebts, partyAccount(m[1] ?? ''), num(m[2]))],
  [new RegExp(`^${N}, who owed ${R}, is declared insolvent and paid ${R} by cheque as a final payment; the rest is written off\\.$`), (m) => [line(AC.bank, 'dr', num(m[3])), line(AC.badDebts, 'dr', num(m[2]) - num(m[3])), line(partyAccount(m[1] ?? ''), 'cr', num(m[2]))]],
  [new RegExp(`^A debt of ${R} from ${N} was written off last year; ${N} has now paid ${R} by cheque\\.$`), (m) => pair(AC.bank, AC.badDebtsRecovered, num(m[4]))],
];

/** The entry a transaction sentence calls for, or null when no rule reads it. */
export function readSentence(sentence: string): EntryLine[] | null {
  for (const [re, read] of RULES) {
    const m = re.exec(sentence);
    if (m) return read(m);
  }
  return null;
}

/** The first line of a prompt, without a leading '(a) 3 April: ' part label. */
export function sentenceOf(text: string): string {
  return (text.split('\n')[0] ?? '').replace(/^\([a-z]\) \d+ [A-Z][a-z]+: /, '');
}

export const readPrompt = (text: string) => readSentence(sentenceOf(text));
