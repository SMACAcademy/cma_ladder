import { describe, expect, it } from 'vitest';
import { charge, discCreditors, general, need, pack, specific } from '@/content/A/A34.pack';
import { templates } from '@/generators/A/A34';
import { packSuite } from './C01.suite';

describe('A34 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example', () => {
    expect(specific).toBe(9600);
    expect(general).toBe(5000);
    // The account balances: 7,000 + charge = 6,600 + 14,600.
    expect(7000 + charge).toBe(2600 + 4000 + need);
    expect(discCreditors).toBe(1800);
  });
});
