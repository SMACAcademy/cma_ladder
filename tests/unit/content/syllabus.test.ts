import { describe, expect, it } from 'vitest';
import { PAPER_IDS, PAPERS } from '@/content/courseMap';
import { PLACEMENT } from '@/content/placement';
import { placementErrors } from '@/content/schema';
import { MODULES, modulesOf, SYLLABUS, syllabusOf } from '@/content/syllabus';
import { loadTopic } from '@/learning/load';
import outline from '@/generated/outline.json';

describe('the course map', () => {
  it('has the 22 papers and 231 modules of the 2022 syllabus', () => {
    expect(PAPERS.map((p) => p.id)).toEqual([...PAPER_IDS]);
    expect(PAPERS).toHaveLength(22);
    const inLevel = (level: string) => PAPERS.filter((p) => p.level === level).reduce((n, p) => n + modulesOf(p.id).length, 0);
    expect([inLevel('foundation'), inLevel('intermediate'), inLevel('final')]).toEqual([22, 74, 135]);
  });

  it('weighs every section by its modules and every paper at 100', () => {
    for (const p of PAPERS) {
      for (const s of p.sections) expect(s.blocks.reduce((n, b) => n + b.weight, 0), `${p.id} ${s.id}`).toBe(s.weight);
      expect(p.sections.reduce((n, s) => n + s.weight, 0), p.id).toBe(100);
      expect(modulesOf(p.id).map((m) => m.no), p.id).toEqual(modulesOf(p.id).map((_, i) => i + 1));
    }
  });
});

describe('where topics are placed', () => {
  it('places each topic once, under modules that exist', () => {
    const ids = SYLLABUS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[A-Z]\d{2}$/);
    for (const [paper, modules] of Object.entries(PLACEMENT)) {
      const real = modulesOf(paper as (typeof PAPER_IDS)[number]).map((m) => m.no);
      for (const no of Object.keys(modules)) expect(real, `${paper} module ${no}`).toContain(Number(no));
    }
  });

  it('plans every module of the Foundation papers', () => {
    for (const m of MODULES.filter((x) => ['P01', 'P02', 'P03', 'P04'].includes(x.paperId))) expect(m.topics.length, m.id).toBeGreaterThan(0);
  });

  it('says how each topic’s weight is shared', () => {
    expect(syllabusOf('P01').find((t) => t.id === 'L02')?.weight).toBe('30% of the paper, shared by 10 topics');
    expect(syllabusOf('P03').find((t) => t.id === 'Q22')?.weight).toMatch(/^\d+% of the paper$/);
    expect(syllabusOf('P08').find((t) => t.id === 'C10')?.weight).toBe('part of a module worth 30% of the paper');
  });

  it('agrees with every written pack', async () => {
    const written = outline.courses.flatMap((c) => c.units.flatMap((u) => u.topics.map((t) => t.id)));
    expect(written.length).toBeGreaterThan(0);
    for (const id of written) expect(placementErrors((await loadTopic(id)).pack), id).toEqual([]);
  }, 60_000);
});
