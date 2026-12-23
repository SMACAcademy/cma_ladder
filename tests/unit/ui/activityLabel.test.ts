import { describe, expect, it } from 'vitest';
import type { ActivityItem } from '@/learning/stats';
import { activityLabel } from '@/ui/progress/activityLabel';

const item = (levelId: string, over: Partial<ActivityItem> = {}): ActivityItem => ({
  at: 1,
  courseId: 'P02',
  levelId,
  score: 7,
  max: 10,
  stars: 2,
  passed: true,
  ...over,
});

describe('activityLabel', () => {
  it('names a ladder level by its topic and level, with its stars', () => {
    expect(activityLabel(item('A06.L04'))).toEqual({
      title: 'Rectification of errors · First rectifying entries',
      result: '★★☆',
    });
    expect(activityLabel(item('A06.L04', { stars: 0 })).result).toBe('☆☆☆');
    expect(activityLabel(item('A06.L04', { stars: 3 })).result).toBe('★★★');
  });

  it('names a practice set over a paper by its mode and paper, with its score', () => {
    expect(activityLabel(item('practice:smart:P03', { courseId: 'P03', score: 8, max: 10 }))).toEqual({
      title: 'Smart practice · Fundamentals of Business Mathematics and Statistics',
      result: '8 of 10',
    });
  });

  it('names a practice set over a topic by its mode and topic', () => {
    expect(activityLabel(item('practice:marathon:A09', { score: 12, max: 15 }))).toEqual({
      title: 'Marathon · Depreciation: straight line and diminishing balance',
      result: '12 of 15',
    });
    expect(activityLabel(item('practice:marathon:A09~neg')).title).toBe('Marathon · Depreciation: straight line and diminishing balance');
    expect(activityLabel(item('practice:concept:A09:c1')).title).toBe('Concept practice · Depreciation: straight line and diminishing balance');
    expect(activityLabel(item('practice:mission:P02:2026-10-20')).title).toBe('Daily mission · Fundamentals of Financial and Cost Accounting');
    expect(activityLabel(item('practice:challenge:P03:2026-10-20')).title).toBe('Daily challenge · Fundamentals of Business Mathematics and Statistics');
  });

  it('names a mock paper as the hub and the result do, over its paper, with its right answers and marks', () => {
    const paper = 'Fundamentals of Business Mathematics and Statistics';
    const mock = (kind: 'full' | 'half' | 'sprint' | 'topic', topicId?: string, isFull = true) =>
      item('mock:m1', { courseId: 'P03', score: 30, max: 50, stars: 0, mock: { kind, ...(topicId ? { topicId } : {}), isFull, earned: 60 } });
    expect(activityLabel(mock('full'))).toEqual({ title: `Full paper · ${paper}`, result: '30 of 50 (60 marks)' });
    expect(activityLabel({ ...mock('full', undefined, false), max: 40 }).title).toBe(`Practice paper (40 questions) · ${paper}`);
    expect(activityLabel(mock('half')).title).toBe(`Half paper · ${paper}`);
    expect(activityLabel(mock('sprint')).title).toBe(`MCQ sprint · ${paper}`);
    expect(activityLabel(mock('topic', 'A09')).title).toBe('Topic test · Depreciation: straight line and diminishing balance');
    expect(activityLabel({ ...mock('sprint'), score: 3, max: 20, mock: { kind: 'sprint', isFull: false, earned: 6 } }).result).toBe('3 of 20 (6 marks)');
  });

  it('falls back to the raw level id for ids it does not know', () => {
    expect(activityLabel(item('Z99.L01'))).toEqual({ title: 'Z99.L01', result: '★★☆' });
    expect(activityLabel(item('A06.L99')).title).toBe('A06.L99');
    expect(activityLabel(item('practice:juggling:P02'))).toEqual({ title: 'practice:juggling:P02', result: '7 of 10' });
    expect(activityLabel(item('practice:smart:Z99')).title).toBe('practice:smart:Z99');
  });
});
