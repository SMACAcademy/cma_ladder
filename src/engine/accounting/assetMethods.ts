/** Charges for assets by methods other than straight line and written down value. Rupees; nothing is rounded here. */

/** Sum of years' digits: the charge of year `year` (1 for the first) of `life` years on the depreciable amount. */
export function digitsCharge(depreciable: number, life: number, year: number): number {
  if (!Number.isInteger(year) || year < 1 || year > life) throw new RangeError(`Year ${year} is outside a life of ${life}`);
  return (depreciable * (life - year + 1)) / ((life * (life + 1)) / 2);
}

/** Usage methods (units, machine hours, depletion): the depreciable amount spread over the expected total. */
export function usageCharge(depreciable: number, expectedTotal: number, used: number): number {
  if (!(expectedTotal > 0) || used < 0 || used > expectedTotal) throw new RangeError(`${used} of ${expectedTotal}`);
  return (depreciable * used) / expectedTotal;
}

export interface FundYear {
  interest: number;
  /** Contribution of the year. */
  charge: number;
  /** Balance of the fund after interest and charge; also the total invested, but for the last year. */
  fund: number;
}

/** Sinking fund: equal charges at each year end, invested with the interest at `ratePct`. */
export function sinkingFund(charge: number, ratePct: number, years: number): FundYear[] {
  const out: FundYear[] = [];
  let fund = 0;
  for (let i = 0; i < years; i++) {
    const interest = (fund * ratePct) / 100;
    fund += interest + charge;
    out.push({ interest, charge, fund });
  }
  return out;
}

export interface AnnuityYear {
  opening: number;
  interest: number;
  depreciation: number;
  closing: number;
}

/** Annuity method: interest on the opening book value is debited to the asset, and an equal charge is credited. */
export function annuitySchedule(cost: number, equalCharge: number, ratePct: number, years: number): AnnuityYear[] {
  const out: AnnuityYear[] = [];
  let opening = cost;
  for (let i = 0; i < years; i++) {
    const interest = (opening * ratePct) / 100;
    const closing = opening + interest - equalCharge;
    out.push({ opening, interest, depreciation: equalCharge, closing });
    opening = closing;
  }
  return out;
}
