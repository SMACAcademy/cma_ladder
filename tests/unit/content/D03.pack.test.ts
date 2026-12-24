import { describe, expect, it } from 'vitest';
import { none, one, pack, twoOrMore } from '@/content/D/D03.pack';
import { templates } from '@/generators/D/D03';
import { packSuite } from './C01.suite';

describe('D03 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the chances of the five loans hold, by going through all 32 cases', () => {
    const p = [0, 0, 0, 0, 0, 0];
    for (let m = 0; m < 32; m++) { const k = m.toString(2).replace(/0/g, '').length; p[k]! += 0.1 ** k * 0.9 ** (5 - k); }
    expect(none).toBeCloseTo(p[0]!, 10);
    expect(one).toBeCloseTo(p[1]!, 10);
    expect(twoOrMore).toBeCloseTo(p[2]! + p[3]! + p[4]! + p[5]!, 10);
    expect(JSON.stringify(pack.lesson)).toContain('0.0815');
  });
});
