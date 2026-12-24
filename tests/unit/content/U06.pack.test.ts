import { describe, expect, it } from 'vitest';
import { EXPECTED_FEES, HOSTEL, pack } from '@/content/U/U06.pack';
import { templates } from '@/generators/U/U06';
import { theoryPack } from './U01.suite';

describe('U06 topic pack', () => {
  theoryPack(pack, templates);

  it('the hostel example adds up', () => {
    const { rooms, fee, months, empty, emptyMonths, ledger } = HOSTEL;
    expect(EXPECTED_FEES).toBe(5_520_000);
    expect((rooms * months - empty * emptyMonths) * fee).toBe(EXPECTED_FEES);
    expect(EXPECTED_FEES - ledger).toBe(720_000);
    expect(10 * fee * 12).toBe(720_000);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['₹ 57,60,000', '₹ 2,40,000', '**₹ 55,20,000**', '**₹ 7,20,000**']) expect(text).toContain(s);
  });

  it('the figures of the hand-written questions and cards add up', () => {
    expect((90 / 15) * 24_000).toBe(144_000);
    expect((400 * 150 * 3 * 30) / 2).toBe(2_700_000);
    expect((1_500_000 * 0.1 * 3) / 12).toBe(37_500);
    expect(6_790_000 / 0.7).toBeCloseTo(9_700_000, 4);
  });
});
