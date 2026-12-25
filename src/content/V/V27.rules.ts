/**
 * V27: the figures of the SEBI rules that the topic uses, in one place, as in force in December 2026.
 * REIT: SEBI (Real Estate Investment Trusts) Regulations, 2014, last amended on 15 October 2026.
 * InvIT: SEBI (Infrastructure Investment Trusts) Regulations, 2014, last amended on 16 October 2026.
 * ETF: Master Circular for Mutual Funds of 20 March 2026, paragraph 4.5.
 */
export const TRUSTS = {
  /** Least part of the net distributable cash flows that an SPV and the trust hand on, per cent. */
  handOn: 90,
  /** REIT, and publicly offered InvIT: least part of the value in completed properties or projects that earn. */
  completed: 80,
  /** Highest net borrowings, per cent of the value of the assets without cash. */
  reitDebt: 49,
  invitDebt: 70,
  /** Above this, a rating and the approval of the unit holders are needed for any further loan. */
  ratingFrom: 25,
} as const;
