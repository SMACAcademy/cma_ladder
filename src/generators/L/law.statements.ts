/** Turns the true/false entries of a law topic into statements for the one-answer forms of `L21.kit.ts`. */
import type { TfEntry } from './law.shared';
import type { Stmt } from './L21.kit';

/**
 * The entries printed the same way on every seed (those without tokens). `same` names entries that make the same
 * point as another one, so that the two are never shown together: `{ 'past-bad': 'past-good' }`.
 */
export const statementsOf = (entries: readonly TfEntry[], same: Record<string, string> = {}): Stmt[] =>
  entries
    .filter((e) => !/\{\w+\}/.test(e.text + e.reason))
    .map((e) => ({ grp: same[e.id] ?? e.id, text: e.text, ok: e.answer, why: e.reason, slip: e.mistake }));
