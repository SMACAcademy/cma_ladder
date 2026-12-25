/**
 * V24: the figures of the SEBI rules for mutual funds that the topic uses, in one place, as in force in December 2026.
 * Regulations: SEBI (Mutual Funds) Regulations, 2026, in force from 1 April 2026, last amended on 10 October 2026.
 * Circular: Master Circular for Mutual Funds of 20 March 2026, in force from 1 April 2026.
 */
import type { Slab } from '@/engine/investment/fundExpenses';

export const RULES = {
  /** Regulation 5: net worth of the asset management company, ₹ crore, and the sponsor's least share of it, per cent. */
  netWorth: 50,
  netWorthWithoutProfits: 150,
  sponsorShare: 40,
  /** Regulation 44: highest exit load of an open-ended scheme, per cent of the NAV. */
  exitLoad: 3,
  /** Regulation 46: interest on late payments, per cent a year; circular: working days to pay a redemption. */
  lateInterest: 15,
  payWithin: 3,
  /** Regulation 42: borrowing, per cent of net assets, and months. */
  borrow: 20,
  borrowMonths: 6,
  /** Circular, paragraph 13.1: one company's shares, per cent of a scheme's NAV; votes in one company, all schemes together. */
  oneCompany: 10,
  votes: 10,
  /** Debt of one issuer by rating, per cent of the NAV. */
  debt: { AAA: 10, AA: 8, A: 6 },
  /** Circular, paragraph 5.6: liquid assets of a liquid fund, per cent of net assets. */
  liquid: 20,
  /** Circular, paragraph 3.8: least part of a multi cap fund in large, mid and small companies each, per cent. */
  multiCapEach: 25,
} as const;

/** Regulation 66(7)(c): limits of the base expense ratio of open-ended, actively managed schemes; slabs in ₹ crore. Above ₹ 10,000 crore the rate falls further. */
export const SLABS: Record<'equity' | 'other', readonly Slab[]> = {
  equity: [{ width: 500, rate: 2.1 }, { width: 250, rate: 1.9 }, { width: 1250, rate: 1.6 }, { width: 3000, rate: 1.5 }, { width: 5000, rate: 1.4 }],
  other: [{ width: 500, rate: 1.85 }, { width: 250, rate: 1.65 }, { width: 1250, rate: 1.4 }, { width: 3000, rate: 1.25 }, { width: 5000, rate: 1.15 }],
};
