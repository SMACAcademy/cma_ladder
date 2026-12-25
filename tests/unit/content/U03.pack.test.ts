import { describe, expect, it } from 'vitest';
import { CLOCKS, pack } from '@/content/U/U03.pack';
import { templates } from '@/generators/U/U03';
import { theoryPack } from './U01.suite';

describe('U03 topic pack', () => {
  theoryPack(pack, templates);

  it('the worked example adds up', () => {
    const owned = CLOCKS.listed - CLOCKS.stored;
    const value = (owned - CLOCKS.broken) * CLOCKS.cost + CLOCKS.broken * CLOCKS.brokenPrice;
    expect(value).toBe(CLOCKS.right);
    expect(CLOCKS.listed * CLOCKS.cost - value).toBe(76_000);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['₹ 4,00,000', '= 440', '₹ 3,24,000', '₹ 76,000 too high']) expect(text).toContain(s);
  });
});
