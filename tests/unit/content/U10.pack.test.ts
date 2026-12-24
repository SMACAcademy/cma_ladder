import { describe, expect, it } from 'vitest';
import { CASE, pack } from '@/content/U/U10.pack';
import { templates } from '@/generators/U/U10';
import { theoryPack } from './U01.suite';

describe('U10 topic pack', () => {
  theoryPack(pack, templates);

  it('the calendar of the worked example keeps 2, 45 and 15 days', () => {
    const gap = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86_400_000;
    expect([gap(CASE.learnt, CASE.told), gap(CASE.told, CASE.replyBy), gap(CASE.replied, CASE.governmentBy)]).toEqual([2, 45, 15]);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['**4 March**', '**18 April**', '**25 April**']) expect(text).toContain(s);
    expect(gap('2026-06-03', '2026-07-18')).toBe(45);
  });
});
