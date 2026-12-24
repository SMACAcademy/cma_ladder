/**
 * Dates and amounts of the law on limited liability partnerships used in A50, as they stand in December 2026:
 * the Act of 2008 as amended from 1 April 2022 (sections 34 and 35) and the Rules of 2009 (rules 24 and 25).
 */
export const LAW = {
  /** Rule 24(8): the accounts need no audit within these limits, in ₹ lakh. */
  auditTurnoverLakh: 40,
  auditContributionLakh: 25,
  /** Section 34(5) and section 35(2): a day, and at most for the LLP and for each designated partner. */
  penaltyPerDay: 100,
  penaltyMaxLlp: 1_00_000,
  penaltyMaxPartner: 50_000,
  booksYears: 8,
} as const;

/** The penalty for a late Statement of Account and Solvency or a late annual return: the LLP, and each designated partner. */
export const latePenalty = (days: number): { llp: number; partner: number } => ({
  llp: Math.min(days * LAW.penaltyPerDay, LAW.penaltyMaxLlp),
  partner: Math.min(days * LAW.penaltyPerDay, LAW.penaltyMaxPartner),
});

/**
 * The year in which the first financial year ends at the latest, on 31 March (section 2(1)(l)), for an LLP formed from April to
 * December. Formed after 30 September, it may skip the next 31 March.
 */
export const lastFirstYearEnd = (month: number, year: number): number => (month <= 9 ? year + 1 : year + 2);
