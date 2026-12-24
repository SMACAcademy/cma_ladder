import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U08.pack';
import { templates } from '@/generators/U/U08';
import { answerOf, build, theorySuite } from './U01.suite';

const nums = (q: McqQuestion) => [...q.prompt.text.matchAll(/\d[\d,]*/g)].map((m) => Number(m[0].replace(/,/g, '')));

describe('U08 who may be an auditor: templates', () => {
  theorySuite(templates, pack, {
    'U08.how-many-more-audits': (q) => { const [pub = 0, big = 0] = nums(q); return 20 - pub - big; },
    'U08.room-of-a-firm': (q) => { const [p = 0, held = 0, own = 0] = nums(q); return 20 * (p - 1) - held - own; },
    'U08.which-offers-to-accept': (q) => { const x = nums(q); return 20 - x[0]! + x[4]! + x[6]!; },
  });

  it('limits: a relative by face value, a partner none, a debt ₹ 5 lakh, a guarantee ₹ 1 lakh', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const a = build<McqQuestion>(templates, 'U08.shares-of-relative-or-partner', seed);
      const [count = 0, face = 0] = nums(a);
      const barred = a.prompt.text.startsWith('A partner') || count * face > 100_000;
      expect(answerOf(a).startsWith('Barred'), a.prompt.text).toBe(barred);
      const b = build<McqQuestion>(templates, 'U08.debt-or-guarantee', seed);
      const guarantee = /guarantee/.test(b.prompt.text);
      expect(answerOf(b).startsWith('Barred'), b.prompt.text).toBe(nums(b)[0]! > (guarantee ? 100_000 : 500_000));
      seen.add(`${barred}${guarantee}`);
    }
    expect(seen.size).toBe(4);
  });

  it('dates: sixty days, and ten years from the conviction', () => {
    const iso = (s: string) => new Date(`${s} UTC`).getTime();
    for (let seed = 1; seed <= 200; seed++) {
      const a = build<McqQuestion>(templates, 'U08.sixty-days-to-correct', seed);
      const bought = /on (\d+ \w+ \d{4})\. The next/.exec(a.prompt.text)![1]!;
      expect((iso(answerOf(a)) - iso(bought)) / 86_400_000).toBe(60);
      const b = build<McqQuestion>(templates, 'U08.end-of-the-ten-years', seed);
      const [, judged] = [...b.prompt.text.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((m) => m[0]);
      expect(answerOf(b)).toBe(judged!.replace(/\d{4}$/, (y) => String(Number(y) + 10)));
    }
  });

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U08.can-it-be-appointed', /Pvt\. Ltd\.|public company|one person company/, /body corporate/],
      ['U08.can-it-be-appointed', /limited liability partnership/, /^Eligible/],
      ['U08.can-it-be-appointed', /cost accountant|a lawyer who/, /no chartered accountant/],
      ['U08.which-personal-tie', /machine operator|school with/, /^Not barred/],
      ['U08.which-personal-tie', /chief financial officer|brother of/, /through a relative/],
      ['U08.which-business-tie', /warehouse|building/, /^A business relationship/],
      ['U08.which-business-tie', /tickets|hospital/, /ordinary purchase/],
      ['U08.what-follows-now', /mother buys|daughter inherits/, /60 days/],
      ['U08.what-follows-now', /buys ten shares|full-time post/, /vacate/],
      ['U08.what-follows-now', /as a driver|₹ 70,000|₹ 3 lakh from/, /stay in office/],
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

  it('a scene comes back only after at least twelve cases', () => {
    for (const id of ['U08.firm-and-signature', 'U08.decide-the-case', 'U08.services-by-another-door', 'U08.job-or-conviction', 'U08.bar-that-arises-later']) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 400; seed++) seen.add(build<McqQuestion>(templates, id, seed).prompt.text);
      expect(seen.size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
