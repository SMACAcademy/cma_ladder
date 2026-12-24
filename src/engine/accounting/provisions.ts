/** Provisions: expected value, present value and its unwinding, reimbursement, onerous contracts, and the charge of a year. */

export interface Outcome {
  /** Chance in per cent. */
  chance: number;
  cost: number;
}
/** Every outcome weighed by its chance. Chances that do not add to 100 leave the rest at no cost. */
export const expectedValue = (outcomes: readonly Outcome[]): number => outcomes.reduce((s, o) => s + (o.chance * o.cost) / 100, 0);

/** Middle of a range in which every sum is as likely as any other. */
export const midPoint = (low: number, high: number): number => (low + high) / 2;

/** What a sum due after `years` is worth now, at `rate` per cent. */
export const presentValue = (amount: number, rate: number, years: number): number => amount / (1 + rate / 100) ** years;

export interface UnwindingYear {
  opening: number;
  interest: number;
  closing: number;
}
/** A provision that grows by interest year by year. */
export function unwind(opening: number, rate: number, years: number): UnwindingYear[] {
  const out: UnwindingYear[] = [];
  let at = opening;
  for (let i = 0; i < years; i++) {
    const interest = (at * rate) / 100;
    out.push({ opening: at, interest, closing: at + interest });
    at += interest;
  }
  return out;
}

/** The asset for a sum to be got back: only if it is virtually certain, and never above the provision. */
export const reimbursementAsset = (provision: number, expected: number, virtuallyCertain: boolean): number => (virtuallyCertain ? Math.min(provision, expected) : 0);

export interface Contract {
  /** What the contract will still bring in. */
  benefit: number;
  /** What it will still cost to fulfil it. */
  cost: number;
  /** What has to be paid if it is not fulfilled. */
  penalty: number;
}
/** The least net cost of getting out of a contract; nothing if the contract covers its cost. */
export const onerousProvision = (c: Contract): number => Math.max(0, Math.min(c.cost - c.benefit, c.penalty));

/** Charged to profit or loss in a year (a minus is a reversal): what brings the provision to its closing amount after payments. */
export const chargeOfYear = (opening: number, paid: number, closing: number): number => closing - (opening - paid);
