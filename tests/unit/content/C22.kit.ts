/** Checks shared by the tests of the marginal and standard costing topics (C22 to C26), beside those of `C01.suite`. */
import { expect, it } from 'vitest';
import type { McqQuestion, TfQuestion, TopicPack } from '@/content/types';
import type { Template } from '@/generators/api';
import { answerOf, build, n } from './C01.suite';

/** '₹ 1,200 adverse' as −1,200, and a plain figure as itself. */
export const signed = (s: string): number => (/adverse|under-|marginal/i.test(s) ? -1 : 1) * n(s);

export function intermediateChecks(templates: readonly Template[], pack: TopicPack) {
  it('carries 2 marks a question and is mostly multiple choice', () => {
    const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
    expect([...pack.handwritten, ...checks].every((q) => q.marks === 2)).toBe(true);
    expect(templates.every((t) => t.marks === 2)).toBe(true);
    expect(templates.filter((t) => t.kind === 'mcq').length / templates.length).toBeGreaterThanOrEqual(0.9);
  });

  it('neither the size of the right figure nor its direction gives it away', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const places = [0, 0, 0, 0];
      let [pairs, directions, directed] = [0, 0, 0];
      let figures = true;
      for (let seed = 1; seed <= 200 && figures; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const texts = q.options.map((o) => o.text);
        expect(new Set(texts).size, q.id).toBe(4);
        const way = /(adverse|favourable|over-|under-|absorption costing by|marginal costing by)/i;
        const isDirected = texts.every((x) => way.test(x) && /₹/.test(x));
        if (!isDirected && !texts.every((x) => /^(₹ )?[\d,.]+%?( units| hours| kg)?$/.test(x))) { figures = false; break; }
        const sizes = texts.map(n);
        const right = n(answerOf(q));
        for (const v of sizes) if (v !== right) expect(Math.abs(v - right), `${q.id}: ${texts.join(' / ')}`).toBeGreaterThanOrEqual(right * 0.002);
        const place = sizes.filter((v) => v < right).length;
        places[place] = (places[place] ?? 0) + 1;
        if (isDirected) {
          directed += 1;
          if (sizes.filter((v) => v === right).length === 2) { pairs += 1; expect(new Set(sizes).size, q.id).toBe(2); }
          if (signed(answerOf(q)) > 0) directions += 1;
        }
      }
      if (!figures) continue;
      expect(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.72);
      if (directed > 0) {
        expect(pairs, `${t.id}: two amounts in both directions`).toBeGreaterThan(50);
        expect(directions, `${t.id}: directions`).toBeGreaterThan(20);
        expect(directions, `${t.id}: directions`).toBeLessThan(180);
      }
    }
  });

  it('true/false questions give both verdicts', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      const yes = Array.from({ length: 100 }, (_, i) => build<TfQuestion>(templates, t.id, i + 1).answer).filter(Boolean).length;
      expect(yes, t.id).toBeGreaterThan(30);
      expect(yes, t.id).toBeLessThan(70);
    }
  });
}
