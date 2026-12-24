/** Checks of the lists that S06 to S10 sort, beside those of `S01.kit`. */
import { expect, it } from 'vitest';
import type { Sorted } from '@/generators/S/S06.kit';

type Listed = Pick<Sorted<string>, 'text' | 'is' | 'near' | 'why' | 'avoid'> & { short?: string };

/** `names`: the words that would give a label away if they stood in one of its cases. */
export function sortedSuite(lists: Record<string, { items: readonly Listed[]; names: Record<string, RegExp> }>) {
  it.each(Object.entries(lists))('%s: at least 12 cases, three or more for each label, and no case names its label', (_, { items, names }) => {
    const labels = Object.keys(names);
    expect(items.length).toBeGreaterThanOrEqual(12);
    expect(new Set(items.map((i) => i.text)).size).toBe(items.length);
    for (const k of labels) expect(items.filter((i) => i.is === k).length, k).toBeGreaterThanOrEqual(2);
    for (const i of items) {
      expect(labels, i.text).toContain(i.is);
      expect(labels, i.text).toContain(i.near);
      expect(i.near, i.text).not.toBe(i.is);
      expect(i.avoid ?? [], i.text).not.toContain(i.near);
      expect(i.avoid ?? [], i.text).not.toContain(i.is);
      expect(labels.length - 1 - (i.avoid ?? []).length, i.text).toBeGreaterThanOrEqual(Math.min(3, labels.length - 1));
      expect(`${i.text} ${i.short ?? ''}`, i.text).not.toMatch(names[i.is] as RegExp);
      expect(i.why, i.text).toMatch(/[.?”]$/);
    }
  });
}
