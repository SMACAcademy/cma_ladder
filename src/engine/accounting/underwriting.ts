/** Underwriting of shares and debentures: who takes up what the public leaves, and the commission. */

export interface UnderwriterTerms {
  /** Shares underwritten. */
  gross: number;
  /** Applications that bear this underwriter's stamp, without any firm shares. */
  marked: number;
  /** Shares taken firm. */
  firm?: number;
}

export interface IssueTerms {
  /** All applications received, firm shares included. */
  received: number;
  /** 'own': credit for firm shares goes to the underwriter who takes them, like marked ones. 'all': it is shared like unmarked ones. */
  firmCredit?: 'own' | 'all';
  /** The ratio in which unmarked applications are shared. */
  shareBy?: 'gross' | 'gross less marked';
}

export interface UnderwriterLine {
  gross: number;
  /** Marked applications, and firm shares too where they are the underwriter's own credit. */
  own: number;
  /** Share of the applications credited to all. */
  unmarked: number;
  /** Gross less both credits: below zero for an underwriter with more credit than liability. */
  before: number;
  /** Shares to be taken up under the contract, after the excess of others has been credited. */
  contract: number;
  firm: number;
  /** Contract and firm shares together. */
  total: number;
}

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Credits the excess of underwriters below zero to the others in the ratio of `weights`, until none is left below zero. */
export function spreadExcess(xs: readonly number[], weights: readonly number[]): number[] {
  let left = [...xs];
  while (left.some((x) => x < -1e-9) && left.some((x) => x > 1e-9)) {
    const excess = -sum(left.filter((x) => x < 0));
    const base = sum(weights.filter((_, i) => (left[i] as number) > 1e-9));
    left = left.map((x, i) => (x > 1e-9 ? x - (excess * (weights[i] as number)) / base : 0));
  }
  return left.map((x) => Math.max(0, x));
}

/** The liability of each underwriter when the whole issue is underwritten. */
export function underwrite(us: readonly UnderwriterTerms[], t: IssueTerms): UnderwriterLine[] {
  const gross = us.map((u) => u.gross);
  const own = us.map((u) => u.marked + ((t.firmCredit ?? 'own') === 'own' ? (u.firm ?? 0) : 0));
  const pool = t.received - sum(own);
  const byGross = (t.shareBy ?? 'gross') === 'gross';
  const after = gross.map((g, i) => g - (own[i] as number));
  const weights = byGross ? gross : spreadExcess(after, gross);
  const unmarked = weights.map((w) => (pool * w) / sum(weights));
  const before = after.map((x, i) => x - (unmarked[i] as number));
  const contract = byGross ? spreadExcess(before, gross) : spreadExcess(after, gross).map((x, i) => x - (unmarked[i] as number));
  return us.map((u, i) => ({
    gross: u.gross,
    own: own[i] as number,
    unmarked: unmarked[i] as number,
    before: before[i] as number,
    contract: contract[i] as number,
    firm: u.firm ?? 0,
    total: (contract[i] as number) + (u.firm ?? 0),
  }));
}

/** The liability of one underwriter of a part of the issue: never more than is unsubscribed. Unmarked applications are the company's credit first. */
export const partLiability = (p: { issue: number; gross: number; marked: number; received: number }): number =>
  Math.max(0, Math.min(p.gross - p.marked, p.issue - p.received));

/** Commission on the issue price of every share underwritten. */
export const underwritingCommission = (gross: number, price: number, rate: number): number => (gross * price * rate) / 100;

/** The highest rates that the Prospectus and Allotment Rules, 2014 allow (rule 13), in per cent of the issue price. */
export const COMMISSION_CAP = { shares: 5, debentures: 2.5 } as const;
