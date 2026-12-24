import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A71.pack';
import { templates } from '@/generators/A/A71';
import { packSuite } from './C01.suite';

describe('A71 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('reserve, deposit and the two prices hold by hand', () => {
    expect([P.RESERVE, P.DEPOSIT]).toEqual([400_000, 120_000]);
    expect(P.CUM).toEqual({ interest: 6000, cost: 186_000, paid: 192_000, profit: 14_000 });
    expect(P.EX).toEqual({ interest: 6000, cost: 192_000, paid: 198_000, profit: 8000 });
  });

  it('the sinking fund holds by hand', () => {
    expect(P.FUND.map((x) => x.closing)).toEqual([300_000, 630_000, 993_000]);
    expect(P.FUND.map((x) => x.invested)).toEqual([300_000, 330_000, 0]);
    // The table figure for three years at 10%, and the yearly sum that it gives.
    expect(1 + 1.1 + 1.21).toBeCloseTo(P.TABLE, 10);
    expect(993_000 / P.TABLE).toBeCloseTo(300_000, 6);
  });

  it('teaches that shares for debentures issued at a discount stand for the money received', () => {
    const q = P.pack.handwritten.find((x) => x.prompt.text.includes('in effect issued at a discount'))!;
    expect(q.kind === 'mcq' && q.options.find((o) => o.id === q.answer)?.text).toBe('9,400');
    expect(P.pack.ladder.some((l) => JSON.stringify(l).includes(q.id))).toBe(true);
  });
});
