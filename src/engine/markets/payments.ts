/** International payments: the balance of payments with its change of reserves, cover of imports, and the value of a unit that holds a basket of currencies. */

export interface CurrentParts { goods: number; services: number; primary: number; secondary: number }
/** Balance on current account from the net figures of its four parts. */
export const currentAccount = (p: CurrentParts): number => p.goods + p.services + p.primary + p.secondary;

/** Change of the reserves through payments: a plus is a rise. `capital` is the capital and financial account without the reserves. */
export const reserveChange = (p: { current: number; capital: number; errors: number }): number => p.current + p.capital + p.errors;

/** What the two accounts leave unexplained when the reserves changed by `reserves` through payments. */
export const errorsAndOmissions = (p: { current: number; capital: number; reserves: number }): number => p.reserves - p.current - p.capital;

/** Months of imports, at the pace of a year, for which the reserves last. */
export const monthsOfImports = (reserves: number, importsOfYear: number): number => (reserves * 12) / importsOfYear;

/** An amount of one currency in a basket, quoted as units per dollar or as dollars per unit. */
export type BasketPart = { amount: number; perDollar: number; dollars?: undefined } | { amount: number; dollars: number; perDollar?: undefined };
/** Dollars that one unit of the basket is worth. */
export const unitValue = (parts: readonly BasketPart[]): number =>
  parts.reduce((s, p) => s + (p.dollars === undefined ? p.amount / p.perDollar : p.amount * p.dollars), 0);
