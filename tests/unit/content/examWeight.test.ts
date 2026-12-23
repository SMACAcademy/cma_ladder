import { describe, expect, it } from 'vitest';
import { PAPERS } from '@/content/courseMap';
import { examWeight } from '@/content/examWeight';
import { modulesOf, SYLLABUS } from '@/content/syllabus';

describe('examWeight', () => {
  it('shares a module’s weight among its topics', () => {
    expect(examWeight('Q22')).toBe(modulesOf('P03').find((m) => m.no === 7)?.blockWeight);
    expect(examWeight('L02')).toBeCloseTo(30 / 10, 10);
    expect(examWeight('X99')).toBe(0);
  });

  it('gives every planned topic a weight above zero', () => {
    for (const t of SYLLABUS) expect(examWeight(t.id), t.id).toBeGreaterThan(0);
  });

  it('adds up to 100 for each paper whose every module is planned', () => {
    for (const p of PAPERS.filter((x) => modulesOf(x.id).every((m) => m.topics.length > 0))) {
      const total = SYLLABUS.filter((t) => t.courseId === p.id).reduce((sum, t) => sum + examWeight(t.id), 0);
      expect(total, p.id).toBeCloseTo(100, 8);
    }
  });
});
