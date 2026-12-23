/** Year-end figures for debtors: further bad debts, the provision for doubtful debts and the provision for discount. */
export interface DebtorsYearEnd {
  /** Sundry debtors before the further bad debts are written off. */
  debtors: number;
  /** Bad debts written off at the year end, after the trial balance. */
  furtherBad?: number;
  /** Provision for doubtful debts, per cent of the remaining debtors. */
  ratePct: number;
  /** Provision for doubtful debts brought forward. */
  opening?: number;
  /** Bad debts already in the trial balance. */
  badInBooks?: number;
  /** Provision for discount, per cent of debtors after bad and doubtful debts. */
  discountPct?: number;
}

export interface DebtorsResult {
  /** Debtors after the further bad debts. */
  remaining: number;
  provision: number;
  discountProvision: number;
  /** Debtors less both provisions, as in the balance sheet. */
  net: number;
  /** Increase in the provision for doubtful debts (negative for a decrease). */
  change: number;
  /** Bad debts, old and further, plus the change in the provision: the net effect on profit. */
  charge: number;
}

export function debtorsAtYearEnd(b: DebtorsYearEnd): DebtorsResult {
  const { debtors, furtherBad = 0, ratePct, opening = 0, badInBooks = 0, discountPct = 0 } = b;
  if (furtherBad > debtors) throw new RangeError('bad debts exceed debtors');
  const remaining = debtors - furtherBad;
  const provision = (remaining * ratePct) / 100;
  const discountProvision = ((remaining - provision) * discountPct) / 100;
  const change = provision - opening;
  return { remaining, provision, discountProvision, net: remaining - provision - discountProvision, change, charge: badInBooks + furtherBad + change };
}
