import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P09/T22';
import { deskSuite } from './desk.suite';
import { sweep } from './C22.kit';

deskSuite(units, { theory: ['T22.d1', 'T22.d2'], noAccounts: units.map((u) => u.id) });

describe('the questions vary', () => {
  it('all firms and all second questions come up', () => {
    for (const u of units) {
      const [firms, asks] = [new Set<string>(), new Set<string>()];
      sweep(u, (s) => {
        firms.add(s.prompt.text.split(' ').slice(0, 2).join(' '));
        asks.add(s.prompt.text.split('\n').at(-1)!);
      });
      expect([firms.size, asks.size]).toEqual([5, 3]);
    }
  });

  it('the planned label is always turned down', () => {
    sweep(units[1]!, (s) => {
      const label = /with the words (“[^”]+”)/.exec(s.prompt.text)![1]!;
      expect(s.answer[0]!.text).toContain(`${label} would be wrong`);
    });
  });
});
