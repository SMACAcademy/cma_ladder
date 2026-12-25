import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S09.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/S/S09';
import { ADVICE, AXES, CELLS, CELL_ITEMS, LIMITS, LIMIT_ITEMS, PORTFOLIO, SCREEN, SCREEN_ITEMS, WAY_ITEMS } from '@/generators/S/S09.words';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';
import { sortedSuite } from './S06.kit';

const n = (s: string | undefined) => Number((s ?? '').replace(/[%₹,\s]/g, ''));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const line = (q: McqQuestion) => Number(/more than (\d+)%/.exec(q.conventions.join(' '))![1]);
const cell = (share: number, growth: number, limit: number) => (growth > limit ? (share > 1 ? 'Star' : 'Question mark') : share > 1 ? 'Cash cow' : 'Dog');
const nums = (q: McqQuestion) => [...q.prompt.text.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => n(m[0]));
const byRow = (q: McqQuestion) => rows(q).map((r) => ({ name: r[0]!, share: n(r[1]) / n(r[2]), plain: n(r[1]), growth: n(r[3]) }));
const OUTER = /^(Market size|Market growth|Usual profit|Weak rivalry|Few legal)/;

describe('S09 Portfolio analysis and the BCG matrix: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'S09.relative-share': (q) => { const r = rows(q); return n(r[0]![1]) / Math.max(...r.slice(1).filter((x) => /^Rival/.test(x[0]!)).map((x) => n(x[1]))); },
      'S09.relative-share-from-sales': (q) => { const [market, share, rival] = nums(q); return (market! * share!) / 100 / rival!; },
      'S09.sales-from-relative-share': (q) => { const [market, share, rel] = nums(q); return ((market! * share!) / 100) * rel!; },
      'S09.market-growth': (q) => { const r = rows(q).find((x) => x[0] === 'Whole market')!; return ((n(r[2]) - n(r[1])) / n(r[1])) * 100; },
      'S09.place-the-unit': (q) => { const [own, rival, g] = nums(q); return cell(own! / rival!, g!, line(q)); },
      'S09.find-the-unit': (q) => { const want = /\*\*the (.*?)\*\*/.exec(q.prompt.text)![1]!; return byRow(q).find((r) => cell(r.share, r.growth, line(q)).toLowerCase() === want)!.name; },
      'S09.cash-from-outside': (q) => rows(q).filter((r) => cell(n(r[1]), n(r[2]), 10) !== 'Dog').reduce((a, r) => a + n(r[4]) - n(r[3]), 0) - nums(q)[0]!,
      'S09.wider-market': (q) => { const r = rows(q)[1]!; return cell(n(r[1]) / n(r[2]), n(r[3]), line(q)); },
      'S09.screen-score': (q) => rows(q).filter((r) => OUTER.test(r[0]!) === q.prompt.text.includes('attractiveness')).reduce((a, r) => a + (n(r[1]) * n(r[2])) / 100, 0),
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { PORTFOLIO, AXES, CELLS, LIMITS, SCREEN }, scenes: { ADVICE } });
  sortedSuite({
    CELL_ITEMS: { items: CELL_ITEMS, names: { star: /\bstar\b/i, question: /question mark/i, cow: /\bcow\b/i, dog: /\bdog\b/i } },
    WAY_ITEMS: { items: WAY_ITEMS, names: { build: /\bbuild\b/i, hold: /\bhold\b/i, harvest: /harvest/i, divest: /divest/i } },
    LIMIT_ITEMS: { items: LIMIT_ITEMS, names: { market: /vague/i, capital: /outside money/i, spirit: /\blabel/i, ties: /\blinks?\b/i } },
    SCREEN_ITEMS: { items: SCREEN_ITEMS, names: { industry: /attractive/i, unit: /strength/i } },
  });

  it('no share or growth stands on a line, and shares of one market stay below 100%', () => {
    for (let seed = 1; seed <= 300; seed++) {
      for (const id of ['S09.find-the-unit', 'S09.wider-market']) {
        const q = build<McqQuestion>(templates, id, seed);
        for (const r of byRow(q)) { expect(r.share).not.toBe(1); expect(r.growth).not.toBe(line(q)); expect(r.plain * (1 + 1 / r.share)).toBeLessThan(100); }
      }
      const shares = rows(build<McqQuestion>(templates, 'S09.relative-share', seed)).map((r) => n(r[1]));
      expect(shares.reduce((a, x) => a + x, 0)).toBe(100);
      const [market, share, rival] = nums(build<McqQuestion>(templates, 'S09.relative-share-from-sales', seed));
      expect((market! * share!) / 100 + rival!).toBeLessThan(market!);
    }
  });

  it('find the unit: each kind is asked for, and leaders have smaller plain shares than followers', () => {
    const asked = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S09.find-the-unit', seed);
      asked.add(/\*\*(.*?)\*\*/.exec(q.prompt.text)![1]!);
      const lead = byRow(q).filter((r) => r.share > 1);
      const follow = byRow(q).filter((r) => r.share < 1);
      expect([lead.length, follow.length]).toEqual([2, 2]);
      expect(Math.max(...lead.map((r) => r.plain))).toBeLessThan(Math.min(...follow.map((r) => r.plain)));
    }
    expect(asked.size).toBe(4);
  });

  it('wider market: the own share is smaller there than in the narrow one', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const [narrow, wide] = byRow(build<McqQuestion>(templates, 'S09.wider-market', seed));
      expect(wide!.plain).toBeLessThan(narrow!.plain);
    }
  });

  it('where the line stands is said wherever a unit has to be sorted', () => {
    const says = (id: string) => build<McqQuestion>(templates, id, 1).conventions.join(' ');
    for (const id of ['S09.which-cell', 'S09.advice-to-the-group', 'S09.place-the-unit', 'S09.find-the-unit', 'S09.wider-market', 'S09.cash-from-outside']) {
      expect(says(id), id).toMatch(/\d+%/);
      expect(says(id), id).toMatch(/largest rival|relative/i);
    }
  });

  it('place the unit: all four cells come up', () => {
    expect(new Set(Array.from({ length: 100 }, (_, i) => answerOf(build<McqQuestion>(templates, 'S09.place-the-unit', i + 1)))).size).toBe(4);
  });

  it('screen: the weights of each side add up to 100%', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const r = rows(build<McqQuestion>(templates, 'S09.screen-score', seed));
      for (const side of [true, false]) expect(r.filter((x) => OUTER.test(x[0]!) === side).reduce((a, x) => a + n(x[1]), 0)).toBe(100);
    }
  });
});
