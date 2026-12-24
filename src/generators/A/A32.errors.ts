/**
 * A32: the bank of errors. Each kind says what should have been posted and what was posted; the correction
 * is the difference. `parseError` finds the kind and the figures again from the printed sentence.
 */
import { correction, type Posting } from '@/engine/accounting/rectification';
import { rupees as r } from '../C/costing.shared';
import type { Rng } from '../rng';
import { pickPerson } from './A29.shared';

export interface ErrorKind {
  id: string;
  /** Draws the amounts: the right one first, and the wrong one where there is one. */
  draw(rng: Rng): [number, number?];
  say(a: string, b: string, who: string): string;
  right(a: number, b: number, who: string): Posting[];
  done(a: number, b: number, who: string): Posting[];
}

export interface FoundError {
  kind: ErrorKind;
  text: string;
  a: number;
  b: number;
  who: string;
  right: Posting[];
  done: Posting[];
  fix: Posting[];
}

const p = (account: string, kind: Posting['kind'], dr: number): Posting => ({ account, kind, dr });

/** Two amounts with two figures exchanged: ₹ 4,500 and ₹ 5,400. */
const swapped = (rng: Rng, unit: number): [number, number] => {
  const x = rng.int(1, 8);
  const y = rng.int(x + 1, 9);
  const [lo, hi] = [(10 * x + y) * unit, (10 * y + x) * unit];
  return rng.bool() ? [lo, hi] : [hi, lo];
};
const one = (lo: number, hi: number, by: number) => (rng: Rng): [number] => [rng.step(lo, hi, by)];

/** Errors that leave the trial balance in agreement. */
export const TWO_SIDED: ErrorKind[] = [
  {
    id: 'sale-in-purchases-book',
    draw: (rng) => swapped(rng, 100),
    say: (a, b, who) => `Goods sold on credit to ${who} for ${a} were entered in the purchases book as ${b}.`,
    right: (a, _b, who) => [p(who, 'asset', a), p('Sales', 'trading', -a)],
    done: (_a, b, who) => [p('Purchases', 'trading', b), p(who, 'asset', -b)],
  },
  {
    id: 'return-in-wrong-book',
    draw: one(1200, 9800, 200),
    say: (a, _b, who) => `Goods of ${a} sent back by ${who}, a customer, were entered in the purchases returns book.`,
    right: (a, _b, who) => [p('Sales Returns', 'trading', a), p(who, 'asset', -a)],
    done: (a, _b, who) => [p(who, 'asset', a), p('Purchases Returns', 'trading', -a)],
  },
  {
    id: 'machine-in-sales-book',
    draw: (rng) => {
      const book = rng.step(12_000, 40_000, 1000);
      return [book, book + rng.pick([-1, 1]) * rng.step(1000, 6000, 500)];
    },
    say: (a, b, who) => `An old machine with a book value of ${a} was sold on credit to ${who} for ${b}, and the sale was entered in the sales book.`,
    right: (a, b, who) => [p(who, 'asset', b), p('Machinery', 'asset', -a), p(b > a ? 'Profit on Sale of Machinery' : 'Loss on Sale of Machinery', 'income', a - b)],
    done: (_a, b, who) => [p(who, 'asset', b), p('Sales', 'trading', -b)],
  },
  {
    id: 'bill-in-wrong-book',
    draw: one(4000, 30_000, 1000),
    say: (a, _b, who) => `A bill for ${a} accepted by ${who}, a customer, was entered in the bills payable book.`,
    right: (a, _b, who) => [p('Bills Receivable', 'asset', a), p(who, 'asset', -a)],
    done: (a, _b, who) => [p(who, 'asset', a), p('Bills Payable', 'liability', -a)],
  },
  {
    id: 'furniture-in-purchases-book',
    draw: one(6000, 45_000, 1000),
    say: (a, _b, who) => `Office furniture bought on credit from ${who} for ${a} was entered in the purchases book.`,
    right: (a, _b, who) => [p('Furniture', 'asset', a), p(who, 'liability', -a)],
    done: (a, _b, who) => [p('Purchases', 'trading', a), p(who, 'liability', -a)],
  },
  {
    id: 'wages-for-a-machine',
    draw: one(3000, 18_000, 500),
    say: (a) => `Wages of ${a} paid to the firm’s own workers for fixing a new machine in place were debited to Wages.`,
    right: (a) => [p('Machinery', 'asset', a), p('Cash', 'asset', -a)],
    done: (a) => [p('Wages', 'trading', a), p('Cash', 'asset', -a)],
  },
  {
    id: 'goods-taken-home',
    draw: one(2000, 12_000, 500),
    say: (a, _b, who) => `Goods costing ${a} taken home by ${who}, the owner, were not recorded.`,
    right: (a) => [p('Drawings', 'capital', a), p('Purchases', 'trading', -a)],
    done: () => [],
  },
  {
    id: 'recovery-credited-to-customer',
    draw: one(1500, 9000, 500),
    say: (a, _b, who) => `${a} received from ${who}, whose debt had been written off two years earlier, was credited to the personal account of ${who}.`,
    right: (a) => [p('Cash', 'asset', a), p('Bad Debts Recovered', 'income', -a)],
    done: (a, _b, who) => [p('Cash', 'asset', a), p(who, 'asset', -a)],
  },
  {
    id: 'cheque-returned',
    draw: one(3000, 24_000, 500),
    say: (a, _b, who) => `A cheque for ${a} from ${who}, a customer, came back unpaid, and Discount Allowed was debited with it.`,
    right: (a, _b, who) => [p(who, 'asset', a), p('Bank', 'asset', -a)],
    done: (a) => [p('Discount Allowed', 'income', a), p('Bank', 'asset', -a)],
  },
  {
    id: 'life-insurance',
    draw: one(2500, 16_000, 500),
    say: (a, _b, who) => `The premium of ${a} on the life insurance of ${who}, the owner, was paid by the firm and debited to Insurance.`,
    right: (a) => [p('Drawings', 'capital', a), p('Bank', 'asset', -a)],
    done: (a) => [p('Insurance', 'income', a), p('Bank', 'asset', -a)],
  },
  {
    id: 'return-not-entered',
    draw: one(1500, 9500, 500),
    say: (a, _b, who) => `Goods of ${a} sent back to ${who}, a supplier, were not entered in any book.`,
    right: (a, _b, who) => [p(who, 'liability', a), p('Purchases Returns', 'trading', -a)],
    done: () => [],
  },
];

/** Errors in one account only: the trial balance does not agree. */
export const ONE_SIDED: ErrorKind[] = [
  {
    id: 'receipt-on-wrong-side',
    draw: (rng) => swapped(rng, 100),
    say: (a, b, who) => `${a} received from ${who}, a customer, was entered correctly in the cash book, but posted to the debit of the account of ${who} as ${b}.`,
    right: (a, _b, who) => [p('Cash', 'asset', a), p(who, 'asset', -a)],
    done: (a, b, who) => [p('Cash', 'asset', a), p(who, 'asset', b)],
  },
  {
    id: 'return-on-wrong-side',
    draw: (rng) => swapped(rng, 100),
    say: (a, b, who) => `Goods of ${a} sent back to ${who}, a supplier, were entered correctly in the returns book, but posted to the credit of the account of ${who} as ${b}.`,
    right: (a, _b, who) => [p(who, 'liability', a), p('Purchases Returns', 'trading', -a)],
    done: (a, b, who) => [p(who, 'liability', -b), p('Purchases Returns', 'trading', -a)],
  },
  {
    id: 'discount-column',
    draw: one(600, 4800, 100),
    say: (a) => `The total of the discount column on the debit side of the cash book, ${a}, was posted to the credit of Discount Received. The customers’ accounts are right.`,
    right: (a) => [p('Discount Allowed', 'income', a), p('Customers', 'asset', -a)],
    done: (a) => [p('Discount Received', 'income', -a), p('Customers', 'asset', -a)],
  },
  {
    id: 'sales-page',
    draw: (rng) => swapped(rng, 1000),
    say: (a, b) => `The total of a page of the sales book, ${a}, was carried forward to the next page as ${b}.`,
    right: (a) => [p('Customers', 'asset', a), p('Sales', 'trading', -a)],
    done: (a, b) => [p('Customers', 'asset', a), p('Sales', 'trading', -b)],
  },
  {
    id: 'purchases-page',
    draw: (rng) => swapped(rng, 1000),
    say: (a, b) => `The total of a page of the purchases book, ${a}, was carried forward to the next page as ${b}.`,
    right: (a) => [p('Purchases', 'trading', a), p('Suppliers', 'liability', -a)],
    done: (a, b) => [p('Purchases', 'trading', b), p('Suppliers', 'liability', -a)],
  },
  {
    id: 'returns-total',
    draw: one(1500, 9500, 500),
    say: (a) => `The total of the sales returns book, ${a}, was not posted. The customers’ accounts are right.`,
    right: (a) => [p('Sales Returns', 'trading', a), p('Customers', 'asset', -a)],
    done: (a) => [p('Customers', 'asset', -a)],
  },
  {
    id: 'interest-on-wrong-side',
    draw: one(1000, 7500, 250),
    say: (a) => `Interest of ${a} received on a deposit was posted to the debit of Interest Received.`,
    right: (a) => [p('Bank', 'asset', a), p('Interest Received', 'income', -a)],
    done: (a) => [p('Bank', 'asset', a), p('Interest Received', 'income', a)],
  },
  {
    id: 'rent-posting',
    draw: (rng) => swapped(rng, 200),
    say: (a, b) => `Rent of ${a} paid by cheque was posted to the Rent Account as ${b}.`,
    right: (a) => [p('Rent', 'income', a), p('Bank', 'asset', -a)],
    done: (a, b) => [p('Rent', 'income', b), p('Bank', 'asset', -a)],
  },
];

export const ALL_ERRORS: ErrorKind[] = [...TWO_SIDED, ...ONE_SIDED];

const found = (kind: ErrorKind, a: number, b: number, who: string, text: string): FoundError => {
  const [right, done] = [kind.right(a, b, who), kind.done(a, b, who)];
  return { kind, text, a, b, who, right, done, fix: correction(right, done) };
};

export function drawError(rng: Rng, kind: ErrorKind, who = pickPerson(rng)): FoundError {
  const [a, b = 0] = kind.draw(rng);
  return found(kind, a, b, who, kind.say(r(a), r(b), who));
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const patterns = ALL_ERRORS.map((kind) => {
  let seen = 0;
  const source = escape(kind.say('AMOUNT', 'WRONG', 'PERSON'))
    .replace('AMOUNT', '₹ (?<a>[\\d,]+)')
    .replace('WRONG', '₹ (?<b>[\\d,]+)')
    .replace(/PERSON/g, () => (seen++ === 0 ? '(?<who>[A-Z][a-z]+)' : '\\k<who>'));
  return { kind, re: new RegExp(source) };
});

/** The error a printed sentence describes. */
export function parseError(text: string): FoundError | undefined {
  for (const { kind, re } of patterns) {
    const g = re.exec(text)?.groups;
    if (g) {
      const read = (s: string | undefined) => Number((s ?? '0').replace(/,/g, ''));
      return found(kind, read(g['a']), read(g['b']), g['who'] ?? '', text);
    }
  }
  return undefined;
}

/** 'Dr. Leela ₹ 9,900; Cr. Sales ₹ 4,500, Purchases ₹ 5,400'; the Suspense Account takes what is missing. */
export function entryText(lines: readonly Posting[]): string {
  const gap = -lines.reduce((s, x) => s + x.dr, 0);
  const all = gap === 0 ? lines : [...lines, p('Suspense', 'asset', gap)];
  const side = (xs: readonly Posting[]) => xs.map((x) => `${x.account} ${r(Math.abs(x.dr))}`).join(', ');
  return `Dr. ${side(all.filter((x) => x.dr > 0))}; Cr. ${side(all.filter((x) => x.dr < 0))}`;
}

export const reversed = (lines: readonly Posting[]): Posting[] => lines.map((x) => ({ ...x, dr: -x.dr }));
