/** Employee benefits: projected unit credit, a year of a defined benefit plan under Ind AS 19 and AS 15, past service cost, and wages for gratuity. */

export interface CreditYear {
  year: number;
  opening: number;
  interest: number;
  /** Current service cost: this year’s share of the benefit at its present value. */
  service: number;
  closing: number;
}
/** A benefit of `perYear` is earned in each of `years` years and paid at the end of the last. Discount rate in per cent. */
export function projectedUnitCredit(perYear: number, rate: number, years: number): CreditYear[] {
  const out: CreditYear[] = [];
  let at = 0;
  for (let k = 1; k <= years; k++) {
    const service = perYear / (1 + rate / 100) ** (years - k);
    const interest = (at * rate) / 100;
    out.push({ year: k, opening: at, interest, service, closing: at + interest + service });
    at += interest + service;
  }
  return out;
}

export interface PlanYear {
  obligation: { opening: number; service: number; pastService?: number; paid: number; closing: number };
  assets: { opening: number; contributed: number; paid: number; closing: number };
  /** Discount rate at the start of the year, in per cent. */
  rate: number;
}
export interface PlanResult {
  interestCost: number;
  interestIncome: number;
  netInterest: number;
  /** A minus is an actuarial gain. */
  actuarialLoss: number;
  actualReturn: number;
  /** Return on plan assets above the interest income; a minus if below. */
  excessReturn: number;
  profitOrLoss: number;
  /** Loss in other comprehensive income; a minus is a gain. */
  oci: number;
  openingLiability: number;
  closingLiability: number;
}
/** Contributions and benefits are paid at the end of the year; a change of the plan takes effect at the end of the year too. */
export function planYear({ obligation: o, assets: a, rate }: PlanYear): PlanResult {
  const past = o.pastService ?? 0;
  const interestCost = (o.opening * rate) / 100;
  const interestIncome = (a.opening * rate) / 100;
  const actuarialLoss = o.closing - (o.opening + interestCost + o.service + past - o.paid);
  const actualReturn = a.closing - (a.opening + a.contributed - a.paid);
  const excessReturn = actualReturn - interestIncome;
  return {
    interestCost,
    interestIncome,
    netInterest: interestCost - interestIncome,
    actuarialLoss,
    actualReturn,
    excessReturn,
    profitOrLoss: o.service + past + interestCost - interestIncome,
    oci: actuarialLoss - excessReturn,
    openingLiability: o.opening - a.opening,
    closingLiability: o.closing - a.closing,
  };
}

/** Charge of a year under AS 15: expected return in place of interest income, and actuarial gains and losses at once. Past service cost is left out. */
export function chargeUnderAs15(p: PlanYear, expectedReturn: number): number {
  const r = planYear(p);
  return p.obligation.service + r.interestCost - expectedReturn + r.actuarialLoss - (r.actualReturn - expectedReturn);
}

/** A surplus is an asset only up to the ceiling. */
export const planAsset = (surplus: number, ceiling: number): number => Math.max(0, Math.min(surplus, ceiling));

/** Past service cost of the first year of a change that takes effect on its first day. */
export const pastServiceIndAs = (vested: number, unvested: number): number => vested + unvested;
export const pastServiceAs15 = (vested: number, unvested: number, yearsToVest: number): number => vested + unvested / yearsToVest;

/** Wages under the Labour Codes: basic pay, dearness and retaining allowance, plus what the other payments make up above one half of the total. */
export const wagesUnderCodes = (core: number, others: number): number => core + Math.max(0, others - (core + others) / 2);
