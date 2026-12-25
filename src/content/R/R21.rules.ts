/**
 * Figures of the payment and lending rules that R21 uses, as in force in December 2026, with one set that starts on 1 January 2027.
 * Failed payments: Reserve Bank, circular of 20 September 2019. Small frauds: Responsible Business Conduct (Third Amendment) Directions, 24 June 2026.
 * Loss guarantee and cooling-off: Credit Facilities Directions, 28 November 2025. Lending between persons: Peer to Peer Lending Platform Directions, 28 November 2025.
 * Wallets: Master Directions on Prepaid Payment Instruments, updated to 30 September 2026.
 */
export const LATE = { perDay: 100, transferDays: 1, merchantDays: 5 } as const;
export const FRAUD = { sharePct: 85, most: 25_000, grossLimit: 50_000, reportDays: 5 } as const;
export const GUARANTEE_PCT = 5;
export const PEERS = { lender: 5_000_000, borrower: 1_000_000, pair: 50_000, months: 36 } as const;
export const SMALL_WALLET = { balance: 10_000, month: 10_000, year: 120_000 } as const;
export const FULL_WALLET = 200_000;
