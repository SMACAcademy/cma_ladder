/**
 * Shared pieces for the topics on the law of company audit (U08 to U13): the builders of `U01.shared`, a small
 * calendar for time limits, rupee words, and the cast. The limits are those in force in December 2026.
 */
import { toDecimals } from '@/engine/math/round';
import { rupees } from '../C/costing.shared';

export * from './U01.shared';
export { COUNT, rupees } from '../C/costing.shared';

export const LAKH = 100_000;

/** Limits of rule 10, Companies (Audit and Auditors) Rules, 2014, and of section 141(3)(g). */
export const LIMITS = { relativeFace: LAKH, debt: 5 * LAKH, guarantee: LAKH, audits: 20 } as const;

export const AS_IN_FORCE = 'The law is taken as in December 2026.';
export const DAY_ONE = 'The day of the event itself is not counted.';

// ---------------------------------------------------------------- calendar

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;

/** A calendar day, as the time at which it begins (UTC, so that no summer time interferes). */
export const day = (year: number, month: number, date: number): number => Date.UTC(year, month - 1, date);
const DAY = 86_400_000;
export const plusDays = (d: number, n: number): number => d + n * DAY;
/** The same date some months or years later (used only with dates up to the 28th). */
export const plusMonths = (d: number, n: number): number => { const x = new Date(d); return Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + n, x.getUTCDate()); };
export const plusYears = (d: number, n: number): number => plusMonths(d, 12 * n);
export const say = (d: number): string => { const x = new Date(d); return `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`; };

/** `₹ 5,00,000` for amounts below a crore, `₹ 60 crore` from there on. */
export const money = (n: number): string => (n >= 100 * LAKH && n % LAKH === 0 ? `₹ ${Number(toDecimals(n / (100 * LAKH), 2))} crore` : rupees(n));

/** Companies of invented name, all of them public unless a question says otherwise. */
export const CLIENTS = [
  'Alaknanda Paper', 'Betwa Steel', 'Cauvery Foods', 'Dhansiri Tea', 'Girna Textiles', 'Hemavati Cables', 'Indus Ceramics',
  'Kosi Chemicals', 'Lohit Timber', 'Manjira Motors', 'Netravati Shipping', 'Pennar Glass', 'Sharavathi Power', 'Tungabhadra Tiles',
] as const;

/** People of the scenes, always called by name and never by a pronoun. */
export const PEOPLE = ['Asha', 'Bimal', 'Chitra', 'Dinesh', 'Farida', 'Gopal', 'Harpreet', 'Imran', 'Jaya', 'Kiran', 'Leela', 'Mohan', 'Nandini', 'Omkar', 'Peter', 'Ruksana'] as const;
