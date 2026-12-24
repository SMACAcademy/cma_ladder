import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U01.pack';
import { templates } from '@/generators/U/U01';
import { answerOf, build, theorySuite } from './U01.suite';

describe('U01 auditing, nature, scope, aims and kinds: templates', () => {
  theorySuite(templates, pack);

  it('keys agree with words of the scene, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U01.kind-by-time', /all through the year|every month|week by week|come so often/, /^Continuous/],
      ['U01.kind-by-time', /admits a partner|dividend during the year|will merge/, /^Interim/],
      ['U01.kind-by-time', /unaudited results|moderate and not high/, /^Limited review/],
      ['U01.whose-work-is-it', /buy a mill|Cash is missing|borrower can repay|new partner/, /^Investigation/],
      ['U01.which-principle-is-broken', /brother|holds shares|fee will be doubled/, /independence/],
      ['U01.which-limit-of-an-audit', /120 were examined|60 of 2,000/, /samples/],
      ['U01.which-limit-of-an-audit', /forged stamp/, /evidence|persuade/],
      ['U01.kind-by-subject', /for a court|falsified/, /^Forensic/],
      ['U01.kind-by-subject', /gold watches|proper use of public money/, /^Propriety/],
    ];
    const seen = new Set<string>();
    for (const [id, scene, key] of want) {
      for (let seed = 1; seed <= 150; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (scene.test(q.prompt.text)) { expect(answerOf(q), q.prompt.text).toMatch(key); seen.add(`${id}${key}`); }
      }
    }
    expect(seen.size).toBe(want.length);
  });

  it('no question asks for the finding of fraud as the main aim', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'U01.aims-of-an-audit', seed);
      if (/is correct\?$/.test(q.prompt.text)) expect(answerOf(q)).not.toMatch(/every fraud|complete assurance that/);
    }
  });

  it('a forged paper is not told with people acting together, which would also be a limit of internal control', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'U01.which-limit-of-an-audit', seed);
      if (/forge/.test(q.prompt.text)) expect(q.prompt.text).not.toMatch(/agreed|together/);
    }
  });
});
