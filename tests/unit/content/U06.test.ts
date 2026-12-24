import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U06.pack';
import { templates } from '@/generators/U/U06';
import { answerOf, build, theorySuite } from './U01.suite';

const nums = (t: string) => [...t.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
const cells = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => nums(r[1] as string)[0] ?? NaN);
const LEFT: Record<string, number> = { 'July': 9, 'August': 8, 'December': 4, 'January': 3 };
const monthsOf = (t: string) => LEFT[/On 1 (\w+) it|from 1 (\w+) to/.exec(t)?.slice(1).find(Boolean) ?? ''] ?? NaN;

describe('U06 sampling, techniques and analytical procedures: templates', () => {
  theorySuite(templates, pack, {
    'U06.item-by-interval': (q) => {
      const [total = 0, n = 0, first = 0, m = 0] = [/has ([\d,]+) p/, /sample of (\d+)/, /no\. (\d+)/, /the (\d+)(?:st|nd|rd|th)/].map((r) => Number((r.exec(q.prompt.text)?.[1] ?? 'x').replace(/,/g, '')));
      let at = first;
      for (let i = 1; i < m; i++) at += total / n;
      return at;
    },
    'U06.projected-misstatement': (q) => { const [whole = 0, sample = 0, found = 0] = nums(q.prompt.text); return found * (whole / sample); },
    'U06.sales-after-cut-off': (q) => { const [book = 0] = nums(q.prompt.text); const [early = 0, late = 0, approval = 0] = cells(q); return book + late - (early + approval); },
    'U06.expected-interest': (q) => { const [a = 0, b = 0] = nums(q.prompt.text); const rate = Number(/is (\d+)% a year/.exec(q.prompt.text)?.[1]); return (a * rate) / 100 + ((b * rate) / 100) * (monthsOf(q.prompt.text) / 12); },
    'U06.expected-sales-from-margin': (q) => { const [cost = 0] = nums(q.prompt.text); return (cost * 100) / (100 - Number(/was (\d+)% of/.exec(q.prompt.text)?.[1])); },
  });

  it('the conclusion follows from the projection, and both conclusions occur', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'U06.projected-against-tolerable', seed);
      const [whole = 0, sample = 0, found = 0, limit = 0] = nums(q.prompt.text);
      const key = answerOf(q);
      expect(nums(key)[0]).toBeCloseTo((found * whole) / sample, 6);
      const end = (found * whole) / sample > limit ? 'need more work' : 'can be accepted';
      expect(key).toContain(end);
      seen.add(end);
    }
    expect(seen.size).toBe(2);
  });

  it('the wages follow the months, and the gap follows the limit', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'U06.expected-wages-and-the-gap', seed);
      const [n1 = 0, n2 = 0] = (/had (\d+) workers on 1 April and (\d+) from/.exec(q.prompt.text) ?? []).slice(1).map(Number);
      const [pay = 0, book = 0, limit = 0] = nums(q.prompt.text);
      const m = monthsOf(q.prompt.text);
      const want = pay * n1 * (12 - m) + pay * n2 * m;
      const key = answerOf(q);
      expect(nums(key)[0]).toBe(want);
      const end = Math.abs(want - book) > limit ? 'must be explained' : 'can be accepted';
      expect(key).toContain(end);
      seen.add(end);
    }
    expect(seen.size).toBe(2);
  });

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U06.which-method', /every 50th|Every 30th/, /^Systematic/],
      ['U06.which-method', /single rupee|nine times the chance/, /^Monetary unit/],
      ['U06.which-method', /80 shops|28 states/, /^Multi-stage/],
      ['U06.which-sampling-risk', /did not notice|tired assistant/, /^Non-sampling/],
      ['U06.which-technique', /first of April|on 31 March/, /^Cut-off/],
      ['U06.which-technique', /without a word|not announced/, /^Surprise/],
      ['U06.which-comparison', /planned|targets/, /budget/],
      ['U06.which-comparison', /like mills|industry/, /trade/],
      ['U06.what-the-trial-balance-shows', /left out of the books altogether|cancel each other/, /shows nothing unusual/],
      ['U06.what-the-trial-balance-shows', /under current liabilities/, /grouping is wrong/],
    ];
    const seen = new Set<string>();
    for (const [id, scene, key] of want) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (scene.test(q.prompt.text)) { expect(answerOf(q), q.prompt.text).toMatch(key); seen.add(`${id}${scene}`); }
      }
    }
    expect(seen.size).toBe(want.length);
  });

  it('a comparison with the trade does not use a ratio, which would fit ratio analysis as well', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'U06.which-comparison', seed);
      if (/trade/.test(answerOf(q))) expect(q.prompt.text).not.toMatch(/%| per /);
    }
  });
});
