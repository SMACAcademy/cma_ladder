import { describe, expect, it } from 'vitest';
import { amendedBalance, cashBookBalance, passBookBalance, unpresented } from '@/engine/accounting/bankReconciliation';

const items = [
  { own: -300, bank: 0 }, // charges not entered
  { own: 1200, bank: 0 }, // dividend collected by the bank
  { own: 0, bank: -5000 }, // cheque not presented
  { own: 0, bank: 2000 }, // cheque not collected
];

describe('bank reconciliation', () => {
  it('from the cash book to the bank and back', () => {
    expect(amendedBalance(10_000, items)).toBe(10_900);
    expect(passBookBalance(10_000, items)).toBe(13_900);
    expect(cashBookBalance(13_900, items)).toBe(10_000);
  });
  it('with an overdraft', () => {
    expect(amendedBalance(-10_000, items)).toBe(-9100);
    expect(passBookBalance(-10_000, items)).toBe(-6100);
  });
  it('cheques carried from one month to the next', () => expect(unpresented(4000, 30_000, 28_500)).toBe(5500));
});
