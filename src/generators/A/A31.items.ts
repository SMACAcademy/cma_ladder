/** The bank of differences between cash book and bank used by A31: each prints one fact and says what it changes. */
import { formatRupees as r } from '@/engine/math/money';
import type { Rng } from '../rng';
import { pickPerson } from './A29.shared';

export interface Item {
  kind: string;
  /** Printed in the question. */
  text: string;
  /** Still to be entered in the cash book. */
  own: number;
  /** Still to be entered or put right by the bank. */
  bank: number;
  /** For the working and for the accounts: 'Bank charges'. */
  short: string;
  /** The account named in the amended cash book. */
  account: string;
}

type Make = (rng: Rng) => Item;
const round = (rng: Rng, lo: number, hi: number, step = 100) => rng.step(lo, hi, step);
const own = (kind: string, text: string, amount: number, short: string, account: string): Item => ({ kind, text, own: amount, bank: 0, short, account });
const bank = (kind: string, text: string, amount: number, short: string): Item => ({ kind, text, own: 0, bank: amount, short, account: '' });

/** Corrections of the cash book that lower the balance. */
export const OWN_DOWN: readonly Make[] = [
  (rng) => { const x = round(rng, 350, 1900, 50); return own('charges', `Bank charges of ${r(x)} appear only in the pass book.`, -x, 'Bank charges', 'Bank Charges'); },
  (rng) => { const x = round(rng, 4000, 14_000, 200); return own('premium', `The bank paid an insurance premium of ${r(x)} under a standing order. The cash book does not show it.`, -x, 'Premium paid by standing order', 'Insurance'); },
  (rng) => { const x = round(rng, 3000, 16_000); return own('returned', `A cheque of ${r(x)} from a customer was paid in and came back unpaid. The cash book shows only the receipt.`, -x, 'Cheque returned unpaid', 'Customer'); },
  (rng) => { const [b, d, m] = [round(rng, 8000, 24_000, 1000), round(rng, 200, 600, 50), round(rng, 100, 300, 50)]; return own('bill', `A bill of ${r(b)}, discounted earlier at a discount of ${r(d)}, was dishonoured. The bank charged the bill and ${r(m)} for noting. No entry was made.`, -(b + m), 'Discounted bill dishonoured, with noting', 'Acceptor of the bill'); },
  (rng) => { const x = round(rng, 5000, 18_000); return own('twice', `A cheque of ${r(x)} from a customer was paid in once, but entered twice in the cash book.`, -x, 'Cheque entered twice', 'Customer'); },
];

/** Corrections of the cash book that raise the balance. */
export const OWN_UP: readonly Make[] = [
  (rng) => { const x = round(rng, 2000, 12_000); return own('dividend', `The bank collected dividends of ${r(x)}. The firm has not entered them.`, x, 'Dividends collected by the bank', 'Dividend'); },
  (rng) => { const x = round(rng, 5000, 20_000); return own('direct', `A customer paid ${r(x)} straight into the bank account. The firm learns of it from the pass book.`, x, 'Paid in by a customer', 'Customer'); },
  (rng) => { const [b, d] = [round(rng, 15_000, 48_000, 1000), round(rng, 200, 900, 50)]; return own('rebate', `A bill payable of ${r(b)} was paid before its due date under a rebate of ${r(d)}. The cash book shows the full amount of the bill as paid.`, d, 'Rebate on a bill paid early', 'Rebate on Bills Payable'); },
  (rng) => { const x = round(rng, 1500, 9000); return own('savings', `A cheque of ${r(x)} drawn on the savings account was entered in the cash book as drawn on the current account.`, x, 'Cheque drawn on the savings account', 'Savings Bank'); },
  (rng) => { const x = round(rng, 3000, 14_000); return own('cancelled', `A cheque of ${r(x)} drawn for a supplier was cancelled before it was sent. The cash book still shows it as paid.`, x, 'Cancelled cheque', 'Supplier'); },
];

/** Differences that the bank will clear, which make the pass book higher than the amended cash book. */
export const BANK_HIGH: readonly Make[] = [
  (rng) => { const [p, u] = [round(rng, 14_000, 40_000, 500), round(rng, 6000, 24_000, 500)]; return bank('unpresented', `Cheques of ${r(p + u)} were issued in March. By 31 March the bank had paid ${r(p)} of them.`, -u, 'Cheques not yet presented'); },
  (rng) => { const x = round(rng, 4000, 16_000); return bank('credited', `The bank credited the account with ${r(x)} that belongs to another customer.`, -x, 'Wrong credit by the bank'); },
];

/** Differences that make the pass book lower than the amended cash book. */
export const BANK_LOW: readonly Make[] = [
  (rng) => { const [c, u] = [round(rng, 14_000, 40_000, 500), round(rng, 5000, 22_000, 500)]; return bank('uncollected', `Cheques of ${r(c + u)} were paid in during the last week. By 31 March the bank had credited ${r(c)} of them.`, u, 'Cheques not yet credited'); },
  (rng) => { const x = round(rng, 3000, 13_000); return bank('debited', `The bank charged this account with a cheque of ${r(x)} drawn by another customer.`, x, 'Wrong debit by the bank'); },
  (rng) => { const x = round(rng, 2000, 12_000); return bank('box', `A cheque of ${r(x)} from ${pickPerson(rng)} was entered in the bank column, but it was still in the office on 31 March. The firm lets the entry stand.`, x, 'Cheque not yet sent to the bank'); },
];

export const ALL_KINDS = { OWN_DOWN, OWN_UP, BANK_HIGH, BANK_LOW };

/** `n` different kinds from a list, with amounts that differ. */
export const drawItems = (rng: Rng, from: readonly Make[], n: number): Item[] => rng.shuffle(from).slice(0, n).map((m) => m(rng));

const clean = (s: string) => (s.match(/₹ [\d,]*\d/g) ?? []).map((x) => Number(x.replace(/[₹, ]/g, '')));
/** What a printed item changes, worked out from its words. Null if it is none of ours. */
export function readItem(text: string): Pick<Item, 'own' | 'bank'> | null {
  const [a = 0, b = 0, c = 0] = clean(text);
  const rules: [RegExp, number, number][] = [
    [/^Bank charges/, -a, 0],
    [/standing order/, -a, 0],
    [/came back unpaid/, -a, 0],
    [/dishonoured/, -a - c, 0],
    [/entered twice/, -a, 0],
    [/collected dividends/, a, 0],
    [/straight into the bank/, a, 0],
    [/under a rebate/, b, 0],
    [/savings account/, a, 0],
    [/cancelled/, a, 0],
    [/were issued/, 0, b - a],
    [/belongs to another/, 0, -a],
    [/were paid in during/, 0, a - b],
    [/drawn by another/, 0, a],
    [/still in the office/, 0, a],
  ];
  const hit = rules.find(([re]) => re.test(text));
  return hit ? { own: hit[1], bank: hit[2] } : null;
}
