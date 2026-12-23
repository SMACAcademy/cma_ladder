import { describe, expect, it } from 'vitest';
import { pack } from '@/content/E/E26.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/E/E26';
import { FN_SCENES, LENGTH_SCENES, PAPER_SCENES, SECTOR_ITEMS } from '@/generators/E/E26.words';
import { answerText, builderFor, checkFigures, keyText, num, nums, rowsOf, topicSuite } from './E24.suite';

describe('E26 the central bank and the money market', () => {
  topicSuite(pack, templates, true);
});

describe('E26 figures reworked from the printed question', () => {
  const build = builderFor(templates);

  it('treasury bills', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build('E26.tbill-gain', seed);
      const [face, p] = nums(q.prompt.text) as [number, number];
      const cost = Math.round((face / 100) * p);
      expect(nums(answerText(q)), `seed ${seed}`).toEqual([cost, face - cost]);
      expect(nums(keyText(q)), `seed ${seed}`).toEqual([face, face - cost]);
    }
    checkFigures(templates, 'E26.tbill-resale', (q) => {
      const [face, p1, , p2] = nums(q.prompt.text) as [number, number, number, number];
      return { answer: Math.round((face / 100) * (100 - p2)), key: (face / 100) * (100 - p1) };
    });
  });

  it('bill discounting', () => {
    checkFigures(templates, 'E26.bill-discount', (q) => {
      const [face, months, rate] = nums(q.prompt.text) as [number, number, number];
      return { answer: Math.round(face - (((face * rate) / 100) * months) / 12), key: face - (face * rate) / 100 };
    });
  });

  it('clearing', () => {
    const word = (n: number) => (n > 0 ? 'Rises' : 'Falls');
    let up = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const q: McqQuestion = build('E26.clearing', seed);
      const v = rowsOf(q).map((r) => num(r[2])) as [number, number, number, number];
      expect(q.prompt.text).toContain(`**${rowsOf(q)[0]?.[0]}**`);
      const net = v[0] + v[1] - v[2] - v[3];
      if (net > 0) up += 1;
      expect(answerText(q), `seed ${seed}`).toBe(`${word(net)} by ₹ ${Math.abs(net)} crore`);
      expect(keyText(q), `seed ${seed}`).toBe(`${word(-net)} by ₹ ${Math.abs(net)} crore`);
    }
    expect(up).toBeGreaterThan(60);
    expect(up).toBeLessThan(240);
  });

  it('call-need', () => {
    checkFigures(templates, 'E26.call-need', (q) => {
      const [deposits, r, out] = nums(q.prompt.text) as [number, number, number];
      return { answer: Math.round((r / 100) * (deposits - out) - ((r / 100) * deposits - out)), key: out };
    });
  });

  it('word banks are keyed as planned', () => {
    for (const s of LENGTH_SCENES) {
      const days = /(\d+) days/.exec(s.text)?.[1];
      if (days !== undefined) expect(s.is, s.text).toBe(Number(days) <= 14 ? 'notice' : 'term');
    }
    expect(PAPER_SCENES.filter((s) => s.text.includes('Government')).every((s) => s.is === 'tbill')).toBe(true);
    expect(FN_SCENES.filter((s) => s.text.includes('dollar')).every((s) => s.is === 'foreign')).toBe(true);
    expect(SECTOR_ITEMS.filter((s) => s.in)).toHaveLength(4);
  });
});
