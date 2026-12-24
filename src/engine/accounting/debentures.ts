/** Debentures: what an issue brings in and costs, interest and tax, writing off the loss on issue, and redemption by each method. */

const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------- issue

/** Percentages of the face value. An issue has a discount or a premium, not both. */
export interface DebentureTerms {
  nominal: number;
  discount?: number;
  premium?: number;
  /** Premium payable on redemption. */
  onRedemption?: number;
}

/** What the entry for an issue contains. `loss` is the discount and the premium payable on redemption together. */
export function debentureIssue(t: DebentureTerms): { cash: number; discount: number; premium: number; onRedemption: number; loss: number } {
  const part = (r = 0) => (t.nominal * r) / 100;
  if ((t.discount ?? 0) > 0 && (t.premium ?? 0) > 0) throw new RangeError('An issue cannot be at a discount and at a premium');
  const [discount, premium, onRedemption] = [part(t.discount), part(t.premium), part(t.onRedemption)];
  return { cash: t.nominal - discount + premium, discount, premium, onRedemption, loss: discount + onRedemption };
}

/** Interest on the face value. */
export const debentureInterest = (nominal: number, rate: number, months: number): number => (nominal * rate * months) / 1200;

/** Interest split between the holder and the tax deducted at source. */
export const lessTax = (gross: number, taxRate: number): { tax: number; net: number } => ({ tax: (gross * taxRate) / 100, net: (gross * (100 - taxRate)) / 100 });

/** Debentures outstanding during each year when `repaid[i]` is repaid at the end of year i + 1. */
export function outstandingEachYear(nominal: number, repaid: readonly number[]): number[] {
  let left = nominal;
  return repaid.map((x) => {
    const during = left;
    left -= x;
    return during;
  });
}

/** An amount written off in proportion to weights: the debentures outstanding, or 1 for each year. */
export const writeOff = (loss: number, weights: readonly number[]): number[] => weights.map((w) => (loss * w) / total(weights));

// ---------------------------------------------------------------- reserve and deposit (rule 18(7), Companies (Share Capital and Debentures) Rules, 2014)

/** Debenture Redemption Reserve of an unlisted company that must have one: % of the value of outstanding debentures. */
export const REDEMPTION_RESERVE_PERCENT = 10;
/** Least deposit or investment by 30 April: % of the debentures maturing in the year to the next 31 March. */
export const REDEMPTION_DEPOSIT_PERCENT = 15;

export const redemptionReserve = (outstanding: number): number => (outstanding * REDEMPTION_RESERVE_PERCENT) / 100;
export const redemptionDeposit = (maturing: number): number => (maturing * REDEMPTION_DEPOSIT_PERCENT) / 100;

// ---------------------------------------------------------------- purchase in the open market

export interface MarketPurchase {
  nominal: number;
  /** Money quoted for each ₹ 100 of face value. */
  price: number;
  /** Whether the quoted price contains the interest since the last interest date. */
  quoted: 'cum-interest' | 'ex-interest';
  rate: number;
  /** Months since the last interest date. */
  months: number;
}

/** The debentures cost `cost`, the holder of the past months is paid `interest`, and `paid` leaves the bank. */
export function marketPurchase(p: MarketPurchase): { interest: number; cost: number; paid: number; profit: number } {
  const quoted = (p.nominal * p.price) / 100;
  const interest = debentureInterest(p.nominal, p.rate, p.months);
  const cost = p.quoted === 'cum-interest' ? quoted - interest : quoted;
  return { interest, cost, paid: cost + interest, profit: p.nominal - cost };
}

// ---------------------------------------------------------------- sinking fund

export interface SinkingFundYear {
  opening: number;
  /** Interest received on the investments held during the year. */
  interest: number;
  contribution: number;
  closing: number;
  /** Invested at the end of the year; nothing in the last one, when the money is needed. */
  invested: number;
}

/** A fund that gets the same contribution each year end and invests all it has, with its interest, until the last year. */
export function sinkingFund(contribution: number, rate: number, years: number): SinkingFundYear[] {
  let opening = 0;
  return Array.from({ length: years }, (_, i) => {
    const interest = (opening * rate) / 100;
    const closing = opening + interest + contribution;
    const row = { opening, interest, contribution, closing, invested: i === years - 1 ? 0 : interest + contribution };
    opening = closing;
    return row;
  });
}
