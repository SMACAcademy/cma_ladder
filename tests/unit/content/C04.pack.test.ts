import { describe, expect, it } from 'vitest';
import { SOAP_SHEET, pack } from '@/content/C/C04.pack';
import { templates } from '@/generators/C/C04';
import { packSuite } from './C01.suite';

describe('C04 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the soap maker’s sheet shows the totals quoted in the lesson', () => {
    expect(SOAP_SHEET).toMatchObject({ materialConsumed: 150000, primeCost: 240000, worksCost: 280000, costOfProduction: 308000, costOfSales: 330000 });
  });
});
