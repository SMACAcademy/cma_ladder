import { describe, expect, it } from 'vitest';
import { CASE, pack } from '@/content/U/U11.pack';
import { templates } from '@/generators/U/U11';
import { theoryPack } from './U01.suite';

describe('U11 topic pack', () => {
  theoryPack(pack, templates);

  it('the losses of the worked example add up', () => {
    expect(CASE.claim).toEqual({ A: CASE.alone.A + CASE.joint, B: CASE.alone.B + CASE.joint });
    expect(CASE.total).toBe(CASE.alone.A + CASE.alone.B + CASE.joint);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['12 + 15 = **₹ 27 lakh**', '20 + 15 = **₹ 35 lakh**', '12 + 20 + 15 = **₹ 47 lakh**']) expect(text).toContain(s);
  });

  it('one more independent director makes a majority of a committee of four with two', () => {
    const q = pack.handwritten.find((x) => x.prompt.text.includes('consists of four directors'));
    expect(3 / 5).toBeGreaterThan(1 / 2);
    expect(JSON.stringify(q)).toContain('three of five');
    expect(JSON.stringify(pack.lesson)).toContain('**two thirds** of the members are independent');
  });
});
