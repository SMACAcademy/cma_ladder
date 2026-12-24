import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U04.pack';
import { templates } from '@/generators/U/U04';
import { answerOf, build, theorySuite } from './U01.suite';

const rates = (q: McqQuestion) => [...q.prompt.text.matchAll(/(\d+(?:\.\d+)?)%/g)].map((m) => Number(m[1]));

describe('U04 audit risk, internal control and internal check: templates', () => {
  theorySuite(templates, pack, {
    'U04.detection-risk-to-accept': (q) => { const [ir = 0, cr = 0, ar = 0] = rates(q); return (ar * 10_000) / (ir * cr); },
    'U04.audit-risk-from-its-parts': (q) => { const [ir = 0, cr = 0, dr = 0] = rates(q); return (ir * cr * dr) / 10_000; },
  });

  it('when control risk rises, detection risk falls and the work grows', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'U04.when-control-risk-moves', seed);
      const [ir = 0, cr1 = 0, dr1 = 0, cr2 = 0] = rates(q);
      const key = answerOf(q);
      const dr2 = Number.parseFloat(key);
      expect((ir * cr2 * dr2) / 10_000).toBeCloseTo((ir * cr1 * dr1) / 10_000, 6);
      expect(key).toContain(cr2 > cr1 ? 'more substantive work' : 'less substantive work');
    }
  });

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U04.which-risk', /^(Small gems|Cash is more)/, /^Inherent/],
      ['U04.which-risk', /auditor chose|assistant of the auditor did not|auditor used/, /^Detection/],
      ['U04.which-risk', /books are in perfect order|records all costs correctly/, /^A risk of the business/],
      ['U04.which-limit-of-control', /share the money/, /^Collusion/],
      ['U04.which-limit-of-control', /finance head tells|owner takes/, /^Override/],
      ['U04.prevent-find-or-correct', /bank statement|counted without notice/, /^Detective/],
      ['U04.which-tool', /Boxes and arrows|symbols/, /^Flow chart/],
      ['U04.which-tool', /Yes \/ No/, /questionnaire/],
      ['U04.check-control-or-audit', /reports to the audit committee/, /^Internal audit/],
      ['U04.which-part-of-control', /second signature/, /^Control activities/],
    ];
    const seen = new Set<string>();
    for (const [id, scene, key] of want) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (scene.test(q.prompt.text)) { expect(answerOf(q), q.prompt.text).toMatch(key); seen.add(`${id}${key}`); }
      }
    }
    expect(seen.size).toBe(want.length);
  });

  it('the risks are said to be judgements, and none is given more finely than half a per cent', () => {
    for (const id of ['U04.detection-risk-to-accept', 'U04.audit-risk-from-its-parts', 'U04.when-control-risk-moves']) {
      for (let seed = 1; seed <= 300; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        expect(JSON.stringify(q)).toContain('no exact measure');
        expect(Number.isInteger(Number.parseFloat(answerOf(q)) * 2)).toBe(true);
        for (const r of rates(q)) expect(Number.isInteger(r * 2), `${id} ${seed}: ${r}%`).toBe(true);
      }
    }
  });

  it('no feature in the matching question fits two of the ideas', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const text = JSON.stringify(build(templates, 'U04.match-check-control-audit', seed));
      // Divided duties are internal check, and watching over controls is what internal audit does.
      expect(text).not.toMatch(/Segregation of duties|Monitoring/);
    }
  });
});
