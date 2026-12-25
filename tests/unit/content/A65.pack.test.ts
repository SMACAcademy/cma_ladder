import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A65.pack';
import { templates } from '@/generators/A/A65';
import { packSuite } from './C01.suite';

describe('A65 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the issue of the lesson holds by hand', () => {
    // 15,000 × 3 = 45,000 for 10,000 × 3; 15,000 goes to allotment of 40,000.
    expect(P.split).toMatchObject({ received: 45_000, onApplication: 30_000, excess: 15_000, toAllotment: 15_000, allotmentLeft: 25_000 });
    expect([P.herPaid, P.herLate]).toEqual([900, 500]);
    // 2,000 + 400 = 1,500 + 900.
    expect(P.gone).toEqual({ capital: 2000, premium: 400, unpaid: 1500, forfeited: 900 });
    expect(P.sold).toEqual({ bank: 1200, discount: 300, capital: 1500, premium: 0, capitalReserve: 375 });
    expect(900 - 300 - 375).toBe(225);
  });

  it('the questions of the pack hold by hand', () => {
    expect(400 * 4 - 200 * 3).toBe(1000);
    expect(900 - 200 * 2).toBe(500);
    expect((24_000 * 0.1 * 5) / 12 - (30_000 * 0.12 * 4) / 12).toBe(-200);
    expect(((900_000 - 150_000) / 125) * 100).toBe(600_000);
  });
});
