import { describe, expect, it } from 'vitest';
import { PL_ADJUSTMENT, correction, grossProfitChange, inLaterYear, openingSuspense, profitChange, suspensePosting, type Posting } from '@/engine/accounting/rectification';

const post = (account: string, kind: Posting['kind'], dr: number): Posting => ({ account, kind, dr });

describe('rectification of errors', () => {
  // Returns from a customer, ₹ 400, posted to the debit of the customer: only the customer is wrong, by twice the amount.
  const wrongSide = [post('Leela', 'asset', -800)];
  // The sales book was cast short by ₹ 1,000.
  const shortSales = [post('Sales', 'trading', -1000)];
  // Furniture of ₹ 6,000 in the purchases book.
  const furniture = [post('Furniture', 'asset', 6000), post('Purchases', 'trading', -6000)];
  // Rent of ₹ 500 paid and not posted.
  const rent = [post('Rent', 'income', 500)];

  it('sends the missing half of a one-sided correction to suspense', () => {
    expect([wrongSide, shortSales, furniture, rent].map(suspensePosting)).toEqual([800, 1000, 0, -500]);
    expect(openingSuspense([wrongSide, shortSales, furniture, rent])).toBe(-1300);
  });

  it('finds the change in gross and net profit', () => {
    expect([wrongSide, shortSales, furniture, rent].map(profitChange)).toEqual([0, 1000, 6000, -500]);
    expect([wrongSide, shortSales, furniture, rent].map(grossProfitChange)).toEqual([0, 1000, 6000, 0]);
  });

  it('replaces nominal accounts in a later year', () => {
    expect(inLaterYear(furniture)).toEqual([furniture[0], post(PL_ADJUSTMENT, 'capital', -6000)]);
    expect(inLaterYear(wrongSide)).toEqual(wrongSide);
    expect(suspensePosting(inLaterYear(rent))).toBe(-500);
    // Wages debited to repairs: both nominal, so nothing is left to correct.
    expect(inLaterYear([post('Wages', 'trading', 300), post('Repairs', 'income', -300)])).toEqual([]);
  });

  it('compares what should have been posted with what was posted', () => {
    // A sale of ₹ 4,500 entered in the purchases book as ₹ 5,400.
    const right = [post('Leela', 'asset', 4500), post('Sales', 'trading', -4500)];
    const done = [post('Purchases', 'trading', 5400), post('Leela', 'asset', -5400)];
    expect(correction(right, done)).toEqual([post('Leela', 'asset', 9900), post('Sales', 'trading', -4500), post('Purchases', 'trading', -5400)]);
    expect(correction(right, right)).toEqual([]);
  });
});
