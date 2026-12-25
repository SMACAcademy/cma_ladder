/** Convertible bonds and warrants. Money comes back unrounded. */

/** Shares for one bond: from the face value and the conversion price. */
export const conversionRatio = (face: number, conversionPrice: number): number => face / conversionPrice;

/** The least a convertible should cost: the larger of its worth as shares and its worth as a plain bond. */
export const convertibleFloor = (ratio: number, share: number, straight: number): number => Math.max(ratio * share, straight);

/** Premium of `price` over `base` in per cent of `base`. */
export const premiumOver = (price: number, base: number): number => ((price - base) / base) * 100;

/** Years until the higher income of the bond has paid for the premium over the shares; both counted for one share. */
export const paybackYears = (bond: { price: number; ratio: number; coupon: number }, share: { price: number; dividend: number }): number =>
  (bond.price / bond.ratio - share.price) / (bond.coupon / bond.ratio - share.dividend);

/** What a warrant brings if it is used at once; never below nil. */
export const warrantFloor = (share: number, exercise: number, sharesEach = 1): number => Math.max(0, (share - exercise) * sharesEach);

/** Price of a share after `extra` new shares have been paid for at the exercise price, if the worth of the firm rises by just this money. */
export const priceAfterWarrants = (shares: number, price: number, extra: number, exercise: number): number => (shares * price + extra * exercise) / (shares + extra);
