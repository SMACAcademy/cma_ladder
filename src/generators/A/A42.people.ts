/** The partners of the partnership topics (A42 to A45), for practice questions and written ones. */
import type { Rng } from '../rng';

const NAMES = [
  'Asha', 'Bala', 'Charu', 'Deepa', 'Eshan', 'Farhan', 'Gopal', 'Hema', 'Irfan', 'Jaya', 'Kiran', 'Latha',
  'Mohan', 'Nisha', 'Omkar', 'Priya', 'Rahul', 'Sonal', 'Tarun', 'Uma', 'Vinod', 'Yash', 'Zoya',
] as const;
/** `n` partners, in the order of the alphabet, so that a list of them is easy to follow. */
export const people = (rng: Rng, n: number): string[] => rng.shuffle(NAMES).slice(0, n).sort();

/** 'Asha, Bala and Charu' */
export const listed = (xs: readonly string[]): string => (xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
