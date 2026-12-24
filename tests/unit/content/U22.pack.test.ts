import { describe, expect, it } from 'vitest';
import { SHARE as S, pack } from '@/content/U/U22.pack';
import { templates } from '@/generators/U/U22';
import { theoryPack } from './U01.suite';

describe('U22 topic pack', () => {
  theoryPack(pack, templates);

  it('the worked example adds up', () => {
    expect(S.profit - S.interest - (S.old - S.held)).toBe(S.net);
    expect([S.net / 4, S.net / 10, S.net / 100]).toEqual([S.reserve, S.losses, S.education]);
    expect(S.net - S.reserve - S.losses - S.education).toBe(S.left);
    expect(0.64 * S.profit).toBe(S.before);
    expect(S.before - S.left).toBe(S.over);
    const text = JSON.stringify(pack.lesson);
    // 64% is right only for a society that owes nothing to the rehabilitation fund.
    expect(text).toContain('It made a loss two years ago, so it owes nothing to the rehabilitation fund');
    for (const x of ['₹ 30,00,000', '₹ 7,50,000', '₹ 3,00,000', '₹ 30,000', '₹ 19,20,000', '₹ 25,60,000', '₹ 6,40,000']) expect(text).toContain(x);
  });
});
