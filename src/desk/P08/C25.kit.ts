/** Shared by the written questions on variances (C25 and C26): amounts with their direction, and checkpoints that follow the learner's own amounts. */
import type { Checkpoint } from '../types';
import { inr, num } from './kit';

export const side = (n: number): string => (n > 0 ? 'favourable' : 'adverse');
/** '₹ 1,200 adverse' for −1,200. */
export const way = (n: number): string => `${inr(Math.abs(n))} ${side(n)}`;
/** The same for a money column: '1,200 adverse'. */
export const tag = (n: number): string => (n === 0 ? 'Nil' : `${num(Math.abs(n))} ${side(n)}`);

/**
 * Follows amounts that the learner gave without their direction: each takes its direction from the
 * question's own figures, and the result is read in the direction of `total`.
 */
export const follow =
  (total: number, parts: Readonly<Record<string, number>>): NonNullable<Checkpoint['fromOwn']> =>
  (own) =>
    Math.sign(total) * Object.entries(parts).reduce((s, [id, x]) => s + Math.sign(x) * (own[id] ?? 0), 0);

export const AMOUNT_ONLY = 'Enter variances as amounts. In your answer, write adverse or favourable beside each one.';
