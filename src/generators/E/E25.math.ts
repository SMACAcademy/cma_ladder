/** Credit creation arithmetic of E25. `r` is the share of deposits held as reserves, as a decimal. */

/** Deposits in the whole system, the first one included, when all loans are deposited again. */
export const totalDeposits = (first: number, r: number) => first / r;
/** Loans made in all rounds: total deposits less the first deposit. */
export const creditCreated = (first: number, r: number) => first / r - first;
/** Loan made in round n (n = 1 for the bank that takes the first deposit). */
export const loanInRound = (first: number, r: number, n: number) => first * (1 - r) ** n;
