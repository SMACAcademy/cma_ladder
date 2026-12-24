/**
 * U18 data: to which companies the Companies (Auditor's Report) Order, 2020 (CARO 2020) applies. Amounts in rupees.
 *
 * S.O. 849(E) of 25 February 2020, for financial years beginning on or after 1 April 2021 (S.O. 4588(E) of 17 December 2020).
 * The limits for a small company come from the dated facts: ₹ 10 crore and ₹ 100 crore since 1 December 2025.
 */
import { fact as lawFact } from '@/content/facts';

export const CRORE = 1_00_00_000;
/** Order, paragraph 1(2)(v): a private company that is no subsidiary or holding company of a public company; all three have to be kept. */
export const PRIVATE = { funds: 1 * CRORE, borrowings: 1 * CRORE, revenue: 10 * CRORE } as const;
/** Section 2(85), read on the balance sheet date of the questions. */
export const YEAR_END = '2026-03-31';
export const SMALL = { capital: lawFact('smallCompanyPaidUpMaxCrore', YEAR_END) * CRORE, turnover: lawFact('smallCompanyTurnoverMaxCrore', YEAR_END) * CRORE } as const;
/** Clause (ii)(a): discrepancies in a class of inventory; clause (i)(d): change on revaluation. */
export const TENTH = 10;

export type Tie = 'none' | 'private' | 'public';
export interface Company { tie: Tie; capital: number; reserves: number; borrowings: number; lastTurnover: number; revenue: number }
export type Ground = 'small' | 'within' | 'funds' | 'borrowings' | 'revenue' | 'public';

/** All grounds that decide; more than one crossed limit gives more than one ground. */
export function caroGrounds(c: Company): Ground[] {
  if (c.tie === 'public') return ['public'];
  if (c.tie === 'none' && c.capital <= SMALL.capital && c.lastTurnover <= SMALL.turnover) return ['small'];
  const crossed: Ground[] = [
    ...(c.capital + c.reserves > PRIVATE.funds ? (['funds'] as const) : []),
    ...(c.borrowings > PRIVATE.borrowings ? (['borrowings'] as const) : []),
    ...(c.revenue > PRIVATE.revenue ? (['revenue'] as const) : []),
  ];
  return crossed.length ? crossed : ['within'];
}
