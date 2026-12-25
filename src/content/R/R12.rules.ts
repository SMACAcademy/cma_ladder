/**
 * Figures of the borrowing and investment rules that R12 uses, as in force in December 2026.
 * Borrowing: Foreign Exchange Management (Borrowing and Lending) Regulations, 2018, as amended from 16 February 2026.
 * Cost: in line with the market. Below three years on average, the ceiling for trade credits holds.
 * Investment: Reserve Bank of India, Master Direction on foreign investment, updated to 15 June 2026.
 */
export const BORROWING = {
  /** Outstanding external borrowing, in millions of dollars. */
  ceiling: 1000,
  /** All borrowing, at home and abroad, as a multiple of net worth. */
  timesNetWorth: 3,
  averageYears: 3,
  /** Manufacturers: average maturity of one to three years up to this sum outstanding, in millions of dollars. */
  manufacturers: 150,
  /** Return after the end of each month in which money was drawn or paid (Form ECB 2). A month without either needs none. */
  reportDays: 7,
} as const;
export const INVESTMENT = { directFrom: 10 } as const;
