/**
 * U05 data: which companies must have an internal auditor, and for which the auditor need not report on internal
 * financial controls. Amounts in ₹ crore, as in force in December 2026.
 *
 * Internal auditor: section 138 of the Companies Act, 2013 with rule 13 of the Companies (Accounts) Rules, 2014.
 * The rule speaks of borrowings "exceeding one hundred crore rupees or more", so no question uses exactly 100.
 * Exemption: G.S.R. 583(E) of 13 June 2017, corrected on 13 July 2017 (both limits have to be kept).
 */
export const LIMITS = { capital: 50, turnover: 200, borrowings: 100, deposits: 25 } as const;
export const EXEMPT = { turnover: 50, borrowings: 25 } as const;

export type Kind = 'listed' | 'public' | 'private';
export interface Figures { kind: Kind; capital: number; turnover: number; borrowings: number; deposits: number }
export type Ground = 'listed' | 'capital' | 'turnover' | 'borrowings' | 'deposits';

/** The grounds on which a company must have an internal auditor; empty when it need not. */
export function grounds(f: Figures): Ground[] {
  if (f.kind === 'listed') return ['listed'];
  const both: Ground[] = [...(f.turnover >= LIMITS.turnover ? (['turnover'] as const) : []), ...(f.borrowings > LIMITS.borrowings ? (['borrowings'] as const) : [])];
  if (f.kind === 'private') return both;
  return [...(f.capital >= LIMITS.capital ? (['capital'] as const) : []), ...both, ...(f.deposits >= LIMITS.deposits ? (['deposits'] as const) : [])];
}

/** A private company that is neither a one person company nor a small company: must its auditor report on the controls? */
export const mustReport = (turnover: number, borrowings: number, filed: boolean): boolean => !filed || turnover >= EXEMPT.turnover || borrowings >= EXEMPT.borrowings;
