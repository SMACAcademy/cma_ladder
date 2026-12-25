/**
 * Rules on virtual digital assets that R22 uses, as in force in December 2026.
 * Tax: Income-tax Act, 2025, section 194 (rate, only the cost deducted, no set-off) and section 393(1), Table, serial 8(vi) (deduction at source and its limits), in force since 1 April 2026.
 * Equipment for mining is no cost of acquisition: reply of the Government in the Lok Sabha, 21 March 2022, question 2800, given on the like rule of the Act of 1961. It does not speak of power, so no question does.
 * The cess of 4% stands beside them and is stated in each question that needs it.
 */
export const VDA = { ratePct: 30, cessPct: 4, tdsPct: 1, limit: 10_000, smallLimit: 50_000 } as const;
/** Records of service providers: guidelines of the Financial Intelligence Unit. */
export const RECORD_YEARS = 5;
