import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U03.pack';
import { templates } from '@/generators/U/U03';
import { answerOf, build, theorySuite } from './U01.suite';

describe('U03 engagement, programme, documents and evidence: templates', () => {
  theorySuite(templates, pack);

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U03.permanent-or-current', /memorandum and articles|last ten years/, /^Permanent/],
      ['U03.permanent-or-current', /of this year|this year’s|found this year/, /^Current/],
      ['U03.permanent-or-current', /original purchase invoices|stock register/, /^Records of the client/],
      ['U03.which-paper', /Voucher 218 is missing/, /note book/],
      ['U03.which-paper', /Trace 40 receipts/, /programme/],
      ['U03.which-procedure', /watches|stands at the gate/, /^Observation/],
      ['U03.which-procedure', /ratio of freight/, /^Analytical/],
      ['U03.which-procedure', /afresh|had to do/, /^Reperformance/],
      ['U03.which-claim-is-wrong', /4 April|6 April/, /^Cut-off/],
      ['U03.which-claim-is-wrong', /only for storage|belongs to a director/, /^Rights/],
      ['U03.which-claim-is-wrong', /never entered|appears nowhere/, /^Completeness/],
      ['U03.what-is-the-test-for', /write[s]? to 60 customers|counts the cash/, /details/],
      ['U03.direction-of-the-test', /never entered\?/, /^From the delivery notes/],
      ['U03.direction-of-the-test', /find false sales/, /^From the sales book to the delivery/],
      ['U03.whose-papers', /20 August 2026/, /2033/],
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

  it('an analytical procedure is never told as a question to the staff', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'U03.which-procedure', seed);
      if (/^Analytical/.test(answerOf(q))) expect(q.prompt.text).not.toMatch(/ asks | talks /);
    }
  });
});
