import { describe, expect, it } from 'vitest';
import { EX, as3, ind7, investing, operating, pack } from '@/content/A/A76.pack';
import { templates } from '@/generators/A/A76';
import { packSuite } from './C01.suite';

describe('A76 topic pack', () => {
  packSuite(pack, templates, 15);

  it('one cash book gives two statements that differ only by the overdraft', () => {
    // 96 − 21; 40 − 3 − 52 + 4; 30 − 18 − 12 − 10, and 3 more of overdraft under AS 3.
    expect([operating, investing, ind7.financing, as3.financing]).toEqual([75, -11, -10, -7]);
    expect([as3.net, ind7.net]).toEqual([57, 54]);
    expect([as3.closing, ind7.closing]).toEqual([80, 71]);
    expect(as3.closing - EX.overdraft[1]).toBe(ind7.closing);
  });
});
