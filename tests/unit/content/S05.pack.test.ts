import { describe, expect, it } from 'vitest';
import { FIRM, pack, revathi } from '@/content/S/S05.pack';
import { templates } from '@/generators/S/S05';
import { packSuite } from './C01.suite';

describe('S05 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a calculation by hand', () => {
    const k = revathi();
    expect(k.store).toEqual([20, 60]);
    expect(k.capital).toEqual([180, 240]);
    expect(k.value[0]).toBeCloseTo(30 - 21.6, 9);
    expect(k.value[1]).toBeCloseTo(27 - 28.8, 9);
    expect(k.firm).toBeCloseTo(57 - 2 - 0.12 * (180 + 240 + 10), 9);
    expect(k.change.total).toBeCloseTo(33 - 25 - 8.4, 9);
    expect(k.change.profit + k.change.capital + k.change.rate).toBeCloseTo(k.change.total, 9);
    const shown = JSON.stringify(pack.lesson);
    for (const x of ['3.4 lakh', '21.6', '28.8', '−2.4', '−0.4', 'from 8.4 to 8,']) expect(shown).toContain(x);
    expect(FIRM.rate).toBe(12);
  });
});
