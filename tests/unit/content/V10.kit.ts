/** Checks shared by the tests of V10 to V12: signed amounts in lakh, and a right figure that its size does not give away. */
import { expect, it } from 'vitest';
import type { McqQuestion, Question } from '@/content/types';
import type { Template } from '@/generators/api';
import { answerOf, build, n } from './C01.suite';

/** '−₹ 4.50 lakh' as −4.5. */
export const sn = (s: string | undefined): number => (/−\s*(₹ )?\d/.test(s ?? '') ? -1 : 1) * n(s);
/** Every amount in lakh in the text, signed. */
export const lk = (q: Question): number[] => (q.prompt.text.match(/−?₹ [\d.]+ lakh/g) ?? []).map(sn);
export const words2 = (x: number): string => `${x < -0.005 ? '−' : ''}₹ ${(Math.round(Math.abs(x) * 100 + 1e-7) / 100).toFixed(2)} lakh`;

const FIGURE = /^−?(₹ )?[\d,.]+%?( lakh| years| runs)?$/;
export function sizeChecks(templates: readonly Template[], least: number) {
  it('the place of the right figure among the options does not give it away', () => {
    let seen = 0;
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const places = [0, 0, 0, 0];
      let figures = true;
      for (let seed = 1; seed <= 200 && figures; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const texts = q.options.map((o) => o.text);
        if (!texts.every((x) => FIGURE.test(x))) { figures = false; break; }
        const right = sn(answerOf(q));
        const sizes = texts.map(sn);
        expect(new Set(sizes).size, q.id).toBe(4);
        const place = sizes.filter((v) => v < right).length;
        places[place] = (places[place] ?? 0) + 1;
      }
      if (!figures) continue;
      seen += 1;
      expect(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.72);
    }
    expect(seen).toBeGreaterThanOrEqual(least);
  });
}

/** Each start of an answer named in `ways` comes up in at least `share` of 200 seeds. */
export function waysOut(templates: readonly Template[], id: string, ways: readonly string[], share = 0.15) {
  it(`${id}: no way out is rare`, () => {
    const answers = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)));
    for (const w of ways) expect(answers.filter((a) => a.startsWith(w)).length, w).toBeGreaterThanOrEqual(200 * share);
    expect(answers.every((a) => ways.some((w) => a.startsWith(w)))).toBe(true);
  });
}
