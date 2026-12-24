/**
 * Cash book against bank. Balances are signed: above zero is money in the bank, below zero an overdraft.
 * `own` is what the cash book still has to enter; `bank` is what the bank still has to enter or put right.
 */
export interface Difference {
  own: number;
  bank: number;
}

const add = (xs: readonly Difference[], k: keyof Difference): number => xs.reduce((s, x) => s + x[k], 0);

/** The balance of the cash book after its own omissions and mistakes are put right. */
export const amendedBalance = (cashBook: number, items: readonly Difference[]): number => cashBook + add(items, 'own');
/** The balance that the bank shows, from the balance of the cash book as it stands. */
export const passBookBalance = (cashBook: number, items: readonly Difference[]): number => amendedBalance(cashBook, items) - add(items, 'bank');
/** The way back: the balance of the cash book as it stands, from the balance that the bank shows. */
export const cashBookBalance = (passBook: number, items: readonly Difference[]): number => passBook + add(items, 'bank') - add(items, 'own');
/** Cheques not yet presented: those of the month before, and those drawn, less those the bank has paid. */
export const unpresented = (before: number, drawn: number, paid: number): number => before + drawn - paid;
