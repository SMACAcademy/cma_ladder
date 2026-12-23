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
 * question's own figures. The result is an amount too, even if an early slip turns its direction round.
 */
export const follow =
  (parts: Readonly<Record<string, number>>): NonNullable<Checkpoint['fromOwn']> =>
  (own) =>
    Math.abs(Object.entries(parts).reduce((s, [id, x]) => s + Math.sign(x) * (own[id] ?? 0), 0));

/** 'Usage variance, adverse': boxes take amounts only, so the name of each one gives the direction to check. */
export const towards = (label: string, n: number): string => `${label}, ${side(n)}`;

export const AMOUNT_ONLY = 'In your answer, write adverse or favourable beside each variance. When you check it, enter amounts only: the name of each box gives the right direction, so compare yours with it.';
