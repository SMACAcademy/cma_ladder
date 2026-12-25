import { describe, expect, it } from 'vitest';
import { pack } from '@/content/D/D02.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/D/D02';
import { answerOf, at, build, cap, n, templateSuite } from './C01.suite';
import { dataChecks, rowsOf } from './D01.kit';

describe('D02 doubt and ethics: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'D02.honest-cases-flagged': (q) => {
        const [all, bad, rate] = [cap(q, /over ([\d,]+) claims/), cap(q, /claims\. ([\d,]+) of/), cap(q, /flags (\d+)%/)];
        return (all * rate) / 100 - (bad * rate) / 100;
      },
      'D02.share-of-flags-that-are-right': (q) => {
        // Per fraud caught, how many honest payments are flagged?
        const [all, bad] = [cap(q, /checks ([\d,]+) payments/), cap(q, /which ([\d,]+) are/)];
        const each = (((all - bad) / bad) * at(q, 'Honest payments that it flags by mistake')) / at(q, 'Fraudulent payments that it flags');
        return 100 / (1 + each);
      },
      'D02.gain-from-following-up': (q) => {
        const [flags, share, saved, check, lost] = rowsOf(q).map((r) => n(r[1])) as [number, number, number, number, number];
        const real = (flags * share) / 100;
        return real * (saved - check) - (flags - real) * (check + lost);
      },
      'D02.gap-between-two-groups': (q) => {
        const [a, b] = rowsOf(q).map((r) => (100 * n(r[2])) / n(r[1])) as [number, number];
        return a - b;
      },
    },
  });
  dataChecks(templates, pack, ['D02.honest-cases-flagged', 'D02.share-of-flags-that-are-right', 'D02.gain-from-following-up', 'D02.gap-between-two-groups']);

  it('asks for every trap, outcome, principle, safeguard and role', () => {
    for (const [id, many] of [['D02.how-the-figures-mislead', 5], ['D02.right-or-wrong-alarm', 4], ['D02.which-principle-is-broken', 5], ['D02.which-safeguard', 6], ['D02.who-is-who-under-the-act', 4]] as const) {
      expect(new Set(Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)))).size, id).toBe(many);
    }
  });

  it('no question rests on a provision of the Act that begins only in May 2027', () => {
    for (const id of ['D02.who-is-who-under-the-act', 'D02.true-of-the-act', 'D02.statements-on-the-act']) {
      for (let seed = 1; seed <= 100; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        expect([q.prompt.text, ...q.options.map((o) => o.text)].join(' ')).not.toMatch(/must (give|issue) notice|right to|penalty of|crore/i);
      }
    }
  });

  it('where ownership is broken, the use is open, so transparency is not broken as well', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'D02.which-principle-is-broken', seed);
      expect(q.prompt.text).not.toMatch(/housing society’s register|bank statements as class examples|without their leave/);
      for (const m of q.prompt.text.match(/says openly|tells its users|puts up a notice/g) ?? []) {
        seen.add(m);
        expect(answerOf(q)).toMatch(/owner/i);
      }
    }
    expect(seen.size).toBe(3);
  });

  it('the lesson gives the three stages of the Act, and says that the rights begin in May 2027', () => {
    const text = JSON.stringify(pack);
    expect(text).toMatch(/set up the Board apply since November 2025/);
    expect(text).toMatch(/Consent Managers since November 2026/);
    expect(text).toMatch(/main duties and rights begin in \*\*May 2027\*\*/);
  });
});
