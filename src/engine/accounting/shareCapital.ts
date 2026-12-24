/** Share capital of a company: pro-rata allotment, calls, forfeiture and reissue, rights, bonus, and the limits on a buy-back. */

const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------- applications and allotment

/** Sums due for each share, premium included. */
export interface IssueTerms {
  application: number;
  allotment: number;
  /** Calls in order; empty where nothing is called after allotment. */
  calls: readonly number[];
}

/** One group of applicants: shares applied for and shares allotted. */
export interface AllotmentCategory {
  applied: number;
  allotted: number;
}

export interface ExcessApplication {
  received: number;
  /** What the shares allotted needed on application. */
  onApplication: number;
  /** Received beyond that. */
  excess: number;
  toAllotment: number;
  /** Kept as calls in advance. */
  toCalls: number;
  refund: number;
  allotmentDue: number;
  /** Still to be received on allotment. */
  allotmentLeft: number;
}

/**
 * What happens to the application money of one group: first the application money of the shares allotted, then the
 * allotment, then the calls if `keepForCalls`; the rest is refunded.
 */
export function splitApplicationMoney(c: AllotmentCategory, t: IssueTerms, keepForCalls: boolean): ExcessApplication {
  const received = c.applied * t.application;
  const onApplication = c.allotted * t.application;
  const excess = received - onApplication;
  const allotmentDue = c.allotted * t.allotment;
  const toAllotment = Math.min(excess, allotmentDue);
  const toCalls = keepForCalls ? Math.min(excess - toAllotment, c.allotted * total(t.calls)) : 0;
  return { received, onApplication, excess, toAllotment, toCalls, refund: excess - toAllotment - toCalls, allotmentDue, allotmentLeft: allotmentDue - toAllotment };
}

/** Shares that a holder of `allotted` shares had applied for in a pro-rata allotment. */
export const sharesAppliedFor = (allotted: number, c: AllotmentCategory): number => (allotted * c.applied) / c.allotted;
/** Shares allotted to a person who applied for `applied` shares in a pro-rata allotment. */
export const sharesAllotted = (applied: number, c: AllotmentCategory): number => (applied * c.allotted) / c.applied;

/** Simple interest on calls in arrears or in advance. */
export const interestOnCalls = (amount: number, rate: number, months: number): number => (amount * rate * months) / 1200;

// ---------------------------------------------------------------- forfeiture and reissue

export interface ForfeitedShares {
  shares: number;
  /** Share capital called up on each share to date. */
  calledUp: number;
  /** All the money received on these shares towards capital, in rupees. Premium received is left out. */
  capitalReceived: number;
  /** Premium that was called on these shares but never received, in rupees. */
  premiumNotReceived: number;
}

/** The entry on forfeiture: debit `capital` and `premium`, credit `unpaid` (calls in arrears) and `forfeited`. */
export function forfeitureEntry(f: ForfeitedShares): { capital: number; premium: number; unpaid: number; forfeited: number } {
  const capital = f.shares * f.calledUp;
  return { capital, premium: f.premiumNotReceived, unpaid: capital + f.premiumNotReceived - f.capitalReceived, forfeited: f.capitalReceived };
}

export interface Reissue {
  shares: number;
  /** Money received for each share. */
  price: number;
  /** Capital credited as paid up on each share. */
  paidUp: number;
  /** Balance of Forfeited Shares for each share now reissued. */
  forfeitedPerShare: number;
}

/** The entry on reissue, and the profit that goes to Capital Reserve for these shares alone. */
export function reissueEntry(r: Reissue): { bank: number; discount: number; capital: number; premium: number; capitalReserve: number } {
  const discount = Math.max(0, r.paidUp - r.price);
  if (discount > r.forfeitedPerShare + 1e-9) throw new RangeError('A reissue may not be cheaper than the sum still unpaid on the share');
  return {
    bank: r.shares * r.price,
    discount: r.shares * discount,
    capital: r.shares * r.paidUp,
    premium: r.shares * Math.max(0, r.price - r.paidUp),
    capitalReserve: r.shares * (r.forfeitedPerShare - discount),
  };
}

/** The lowest price for a forfeited share reissued as paid up to `paidUp`. */
export const lowestReissuePrice = (paidUp: number, forfeitedPerShare: number): number => Math.max(0, paidUp - forfeitedPerShare);

// ---------------------------------------------------------------- rights and bonus

/** A rights issue of `fresh` shares for every `held`, at `price`, when a share with the right sells at `market`. */
export function rightsValue(r: { held: number; fresh: number; market: number; price: number }): { exRights: number; perShareHeld: number; perFreshShare: number } {
  const exRights = (r.held * r.market + r.fresh * r.price) / (r.held + r.fresh);
  return { exRights, perShareHeld: r.market - exRights, perFreshShare: exRights - r.price };
}

/** Takes `need` from the reserves in the order given, each to its end before the next. Throws when they are not enough. */
export function drawInOrder<K extends string>(need: number, reserves: readonly (readonly [K, number])[]): [K, number][] {
  let left = need;
  const drawn = reserves.map(([name, has]): [K, number] => {
    const take = Math.min(left, has);
    left -= take;
    return [name, take];
  });
  if (left > 1e-6) throw new RangeError(`The reserves are short by ${left}`);
  return drawn;
}

// ---------------------------------------------------------------- buy-back

export interface BuyBackBase {
  shares: number;
  /** Paid-up value of a share. */
  face: number;
  /** Free reserves for section 68, securities premium included. */
  freeReserves: number;
  /** Paid-up preference capital. */
  preference?: number;
  /** Secured and unsecured debts after the buy-back. */
  debt: number;
  price: number;
  /** Debts may be this many times capital and free reserves. */
  ratio?: number;
}

export interface BuyBackLimits {
  /** 25% of the equity shares. */
  byShares: number;
  /** 25% of paid-up capital and free reserves, divided by the price. */
  byResources: number;
  /** Shares that leave debts at `ratio` times what remains, after the transfer to Capital Redemption Reserve. Nil when there is no room. */
  byDebt: number;
  most: number;
}

/**
 * The most equity shares that can be bought back in a year with a special resolution. Each share takes its price out of
 * capital and free reserves, and its paid-up value moves from free reserves to Capital Redemption Reserve, which is not free.
 * Every limit is rounded down to a whole share.
 */
export function buyBackLimits(b: BuyBackBase): BuyBackLimits {
  const down = (x: number) => Math.max(0, Math.floor(x + 1e-9));
  const funds = b.shares * b.face + (b.preference ?? 0) + b.freeReserves;
  const byShares = down(b.shares / 4);
  const byResources = down(funds / 4 / b.price);
  const byDebt = down((funds - b.debt / (b.ratio ?? 2)) / (b.price + b.face));
  return { byShares, byResources, byDebt, most: Math.min(byShares, byResources, byDebt) };
}

/** Capital Redemption Reserve needed on a buy-back: the nominal value that no fresh issue has replaced. */
export const redemptionReserveNeeded = (nominalBoughtBack: number, nominalOfFreshIssue = 0): number => Math.max(0, nominalBoughtBack - nominalOfFreshIssue);

// ---------------------------------------------------------------- sweat equity

/** Sweat equity shares recorded at fair value: cash paid, an asset at its valued amount, and the rest as pay of employees. */
export function sweatEquityEntry(s: { shares: number; face: number; fair: number; price: number; asset: number }): { value: number; cash: number; asset: number; expense: number; capital: number; premium: number } {
  const value = s.shares * s.fair;
  const cash = s.shares * s.price;
  const capital = s.shares * s.face;
  return { value, cash, asset: s.asset, expense: value - cash - s.asset, capital, premium: value - capital };
}

/** Sweat equity shares allowed in a year: 15% of paid-up equity capital, or shares with an issue value of ₹ 5 crore, whichever is more. */
export const sweatEquityLimit = (paidUpEquity: number, face: number, price: number): number => Math.floor(Math.max((0.15 * paidUpEquity) / face, 50_000_000 / price) + 1e-9);
