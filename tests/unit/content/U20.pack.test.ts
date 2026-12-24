import { describe, expect, it } from 'vitest';
import { HOUSES, pack } from '@/content/U/U20.pack';
import { templates } from '@/generators/U/U20';
import { theoryPack } from './U01.suite';

describe('U20 topic pack', () => {
  theoryPack(pack, templates);

  it('the three worked examples add up', () => {
    const { school: s, pharmacy: p, hotel: h } = HOUSES;
    expect((s.pupils - s.free) * 4 * s.fee - s.booked).toBe(s.gap);
    expect(s.gap).toBe(10 * 4 * s.fee);
    expect(((p.open + p.bought - p.wards - p.close) * (100 + p.rate)) / 100 - p.booked).toBe(p.gap);
    expect((h.slept - h.billed - h.free - h.staff) * h.tariff).toBe(h.gap);
    const text = JSON.stringify(pack.lesson);
    for (const x of ['₹ 46,80,000', '₹ 45,60,000', '₹ 1,20,000', '₹ 20,00,000', '₹ 19,40,000', '₹ 60,000', '₹ 75,000']) expect(text).toContain(x);
  });
});
