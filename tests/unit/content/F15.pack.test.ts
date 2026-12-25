import { describe, expect, it } from 'vitest';
import { FIGURES as F, pack } from '@/content/F/F15.pack';
import { templates } from '@/generators/F/F15';
import { packSuite } from './C01.suite';

describe('F15 topic pack', () => {
  packSuite(pack, templates, 15);

  it('is a theory topic, and its figures hold', () => {
    expect(pack.topic.theory).toBe(true);
    expect(F).toEqual({ angelShare: 20, founders: 60, longTerm: 300 });
  });

  it('states the date with every limit that may change', () => {
    const texts = [...pack.lesson.flatMap((b) => (b.type === 'text' ? b.md.split('\n\n') : [])), ...pack.cards.map((c) => JSON.stringify(c))];
    const dated = texts.filter((t) => /7 days/.test(t));
    expect(dated.length).toBe(2);
    for (const t of dated) expect(t).toMatch(/December 2026/);
  });
});
