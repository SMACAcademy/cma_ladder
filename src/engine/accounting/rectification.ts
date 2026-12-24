/**
 * Rectification of errors. A correction is a list of signed postings, debit above zero and credit below,
 * to the accounts that are wrong. Whatever keeps the postings from balancing belongs to the Suspense Account.
 */
export type AccountKind = 'trading' | 'income' | 'asset' | 'liability' | 'capital';

export interface Posting {
  account: string;
  /** `trading` reaches gross profit; `income` reaches net profit only (expenses, losses and other income). */
  kind: AccountKind;
  /** Debit above zero, credit below zero. */
  dr: number;
}

const total = (xs: readonly Posting[]) => xs.reduce((s, p) => s + p.dr, 0);
const isNominal = (p: Posting) => p.kind === 'trading' || p.kind === 'income';

/** What the entry posts to the Suspense Account: debit above zero, nil for a two-sided error. */
export const suspensePosting = (fix: readonly Posting[]): number => -total(fix) + 0;

/** The rise in net profit when the error is put right; a fall is below zero. */
export const profitChange = (fix: readonly Posting[]): number => -total(fix.filter(isNominal)) + 0;
export const grossProfitChange = (fix: readonly Posting[]): number => -total(fix.filter((p) => p.kind === 'trading')) + 0;

/** The opening balance of the Suspense Account when `fixes` clear it: debit above zero. */
export const openingSuspense = (fixes: readonly (readonly Posting[])[]): number => -fixes.reduce((s, f) => s + suspensePosting(f), 0) + 0;

export const PL_ADJUSTMENT = 'Profit and Loss Adjustment';

/** The entry as passed in a later year: nominal accounts give way to the Profit and Loss Adjustment Account. */
export function inLaterYear(fix: readonly Posting[]): Posting[] {
  const change = profitChange(fix);
  const rest = fix.filter((p) => !isNominal(p));
  return change === 0 ? rest : [...rest, { account: PL_ADJUSTMENT, kind: 'capital', dr: -change }];
}

/** What was posted taken from what should have been posted, account by account; accounts that are right drop out. */
export function correction(right: readonly Posting[], done: readonly Posting[]): Posting[] {
  const out: Posting[] = [];
  const add = (p: Posting, sign: 1 | -1) => {
    const at = out.find((x) => x.account === p.account);
    if (at) at.dr += sign * p.dr;
    else out.push({ ...p, dr: sign * p.dr });
  };
  right.forEach((p) => add(p, 1));
  done.forEach((p) => add(p, -1));
  return out.filter((p) => p.dr !== 0);
}
