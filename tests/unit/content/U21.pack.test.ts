import { describe, expect, it } from 'vitest';
import { LOAN, pack } from '@/content/U/U21.pack';
import { templates } from '@/generators/U/U21';
import { theoryPack } from './U01.suite';

describe('U21 topic pack', () => {
  theoryPack(pack, templates);

  it('the worked example adds up', () => {
    expect(LOAN.held).toBe(0.15 * LOAN.balance);
    const need = LOAN.balance - LOAN.security + 0.25 * LOAN.security;
    expect(need).toBe(4_250_000);
    expect(need - LOAN.held).toBe(LOAN.missing);
    expect(LOAN.missing + LOAN.charged - LOAN.received).toBe(LOAN.effect);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['₹ 42,50,000', '₹ 30,50,000', '₹ 35,50,000', '₹ 12,50,000']) expect(text).toContain(s);
  });
});
