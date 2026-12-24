import { describe, expect, it } from 'vitest';
import { draftCredit, draftDebit, EX, pack, rightTotal } from '@/content/A/A30.pack';
import { templates } from '@/generators/A/A30';
import { packSuite } from './C01.suite';

describe('A30 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees as drafted, and as corrected', () => {
    expect(draftDebit).toBe(draftCredit);
    expect(rightTotal).toBe(EX.sales + EX.creditors + EX.capital + EX.rentPayable);
  });
});
