import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T08';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T08.d1', 'T08.d2', 'T08.d3'], noAccounts: units.map((u) => u.id) });

describe('the banks are used in full', () => {
  it.each(units.map((u) => [u.id, u] as const))('%s: five cases and three second questions', (_id, unit) => {
    const texts = Array.from({ length: 120 }, (_, i) => deskSheet(unit, i + 1).prompt.text);
    expect(new Set(texts.map((t) => t.split('. ')[0])).size).toBe(5);
    expect(new Set(texts.map((t) => t.split('\n').at(-1))).size).toBe(3);
  });

  it('names the stage that the case describes', () => {
    const words = { Vidyut: 'introduction', Hawa: 'growth', Shanti: 'maturity', Smriti: 'decline', Zenith: 'maturity, and near to decline' };
    for (let seed = 1; seed <= 60; seed++) {
      const s = deskSheet(units[1]!, seed);
      const stage = Object.entries(words).find(([firm]) => s.prompt.text.includes(firm))![1];
      expect(s.answer[0]!.text).toContain(`The product is in ${stage}: `);
    }
  });
});
