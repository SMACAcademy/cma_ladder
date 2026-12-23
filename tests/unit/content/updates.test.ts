import { describe, expect, it } from 'vitest';
import { PAPER_IDS } from '@/content/courseMap';
import { fact } from '@/content/facts';
import { UPDATED_PAPERS } from '@/content/updatedPapers';
import { CHECKED, CUTOFF, NO_SUPPLEMENT, UNDECIDED, UPDATES } from '@/content/updates';

const items = UPDATES.flatMap((u) => u.items);

describe('updates', () => {
  it('names real papers, once each, and the light list matches', () => {
    const papers = UPDATES.map((u) => u.paperId);
    expect(papers.filter((id) => !(PAPER_IDS as readonly string[]).includes(id))).toEqual([]);
    expect(new Set(papers).size).toBe(papers.length);
    expect(UPDATED_PAPERS).toEqual(papers);
  });

  it('has unique ids that start with their paper', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    for (const { paperId, items: own } of UPDATES) {
      expect(own.length).toBeGreaterThan(0);
      for (const item of own) expect(item.id.startsWith(`${paperId.toLowerCase()}-`), item.id).toBe(true);
    }
  });

  it('has no empty text', () => {
    const texts = [
      CHECKED,
      CUTOFF,
      UNDECIDED.term,
      UNDECIDED.expected,
      ...items.flatMap((i) => Object.values(i)),
      ...UPDATES.flatMap((u) => u.readThere ?? []),
      ...NO_SUPPLEMENT.flatMap((n) => [n.papers, n.note]),
      ...UNDECIDED.points.flatMap((p) => [p.id, p.papers, p.text]),
    ];
    expect(texts.filter((t) => t.trim() === '')).toEqual([]);
  });

  it('gives each change a date', () => {
    expect(items.filter((i) => !/20\d{2}/.test(i.from)).map((i) => i.id)).toEqual([]);
  });

  it('agrees with the dated facts on the small company limits', () => {
    for (const id of ['p05-small-company', 'p13-small-company']) {
      const item = items.find((i) => i.id === id);
      expect(item?.from).toBe('1 December 2025');
      expect(item?.change).toContain(`₹ ${fact('smallCompanyPaidUpMaxCrore', '2025-12-01')} crore`);
      expect(item?.change).toContain(`₹ ${fact('smallCompanyTurnoverMaxCrore', '2025-12-01')} crore`);
    }
  });
});
