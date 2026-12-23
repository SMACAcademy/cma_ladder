import { describe, expect, it } from 'vitest';
import { checkFigures, deskMarks, deskRecords } from '@/desk/desk';
import type { Checkpoint, DeskSheet } from '@/desk/types';
import type { StoredEvent } from '@/storage';

const point = (id: string, value: number, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({ id, label: id, unit: 'rupees', value, tolerance: 0.5, look: `Look at ${id}`, ...(fromOwn ? { fromOwn } : {}) });

// 1,000 units in, 10% normal loss at ₹ 5 scrap: cost per unit = (cost - scrap) / 900.
const POINTS = [point('cost', 90_500), point('rate', 100, (own) => ((own.cost ?? 0) - 500) / 900), point('output', 88_000, (own) => (own.rate ?? 0) * 880)];

describe('checkFigures', () => {
  it('passes right figures within rounding', () => {
    const r = checkFigures(POINTS, { cost: 90_500, rate: 100.4, output: 88_000 });
    expect(r).toEqual({ verdicts: { cost: 'right', rate: 'right', output: 'right' }, firstWrong: null });
  });

  it('names the first wrong figure, and accepts later ones worked from it', () => {
    const r = checkFigures(POINTS, { cost: 99_500, rate: 110, output: 96_800 });
    expect(r.verdicts).toEqual({ cost: 'wrong', rate: 'follows', output: 'follows' });
    expect(r.firstWrong?.id).toBe('cost');
  });

  it('marks a second, separate slip as wrong too, but still points at the first', () => {
    const r = checkFigures(POINTS, { cost: 99_500, rate: 111, output: 88_000 });
    expect(r.verdicts).toEqual({ cost: 'wrong', rate: 'wrong', output: 'right' });
    expect(r.firstWrong?.id).toBe('cost');
  });

  it('uses the right figure where nothing was typed', () => {
    const r = checkFigures(POINTS, { cost: null, rate: 90, output: 79_200 });
    expect(r.verdicts).toEqual({ cost: 'blank', rate: 'wrong', output: 'follows' });
    expect(r.firstWrong?.id).toBe('rate');
  });
});

describe('desk marks and records', () => {
  it('adds the ticked steps', () => {
    const sheet = { guide: [{ text: 'a', marks: 1 }, { text: 'b', marks: 0.5 }, { text: 'c', marks: 1 }] } as unknown as DeskSheet;
    expect(deskMarks(sheet, new Set([0, 1]))).toBe(1.5);
  });

  const day = 86_400_000;
  const marked = (at: number, earned: number, learnerId = 'me'): StoredEvent =>
    ({ learnerId, courseId: 'P08', type: 'desk_marked', at, payload: { unitId: 'C10.d1', version: 1, seed: 1, earned, outOf: 7, ms: 1, firstWrong: null } }) as StoredEvent;

  it('asks for a second try after a week, and settles once that one goes well', () => {
    expect(deskRecords([marked(0, 6)], 'me').get('C10.d1')).toMatchObject({ times: 1, retryAt: 7 * day });
    expect(deskRecords([marked(0, 6), marked(day, 7)], 'me').get('C10.d1')).toMatchObject({ times: 2, retryAt: 8 * day });
    expect(deskRecords([marked(0, 6), marked(7 * day, 4.5)], 'me').get('C10.d1')).toMatchObject({ retryAt: null });
    expect(deskRecords([marked(0, 6), marked(7 * day, 4)], 'me').get('C10.d1')).toMatchObject({ retryAt: 14 * day });
    expect(deskRecords([marked(0, 6, 'someone')], 'me').size).toBe(0);
  });
});
