import { describe, expect, it } from 'vitest';
import { CODE, pack } from '@/content/U/U07.pack';
import { templates } from '@/generators/U/U07';
import { theoryPack } from './U01.suite';

describe('U07 topic pack', () => {
  theoryPack(pack, templates);

  it('the check digit of the example is right, and the slip is caught', () => {
    const sum = (d: readonly number[]) => d.reduce((s, x, i) => s + x * CODE.weights[i]!, 0);
    expect(sum(CODE.digits)).toBe(58);
    expect((58 + CODE.check) % 11).toBe(0);
    expect(sum([3, 7, 1, 4]) + CODE.check).toBe(62);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['= **58**', '66 − 58 = **8**', '**73148**', '= **62**']) expect(text).toContain(s);
  });

  it('states the first day of the rule on the audit trail in the same way everywhere', () => {
    const years = [...JSON.stringify(pack).matchAll(/(?<!\d)1 April (20\d\d)/g)].map((m) => m[1]);
    expect(new Set(years)).toEqual(new Set(['2023']));
  });
});
