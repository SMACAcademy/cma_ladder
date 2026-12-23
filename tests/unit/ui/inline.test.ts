import { describe, expect, it } from 'vitest';
import { boldRuns, minusSigns } from '@/ui/question/inline';

describe('minusSigns', () => {
  it('shows a spaced hyphen between figures as a minus sign', () => {
    expect(minusSigns('₹ 5,000 - ₹ 1,200 - (300 + 200) = ₹ 3,300')).toBe('₹ 5,000 − ₹ 1,200 − (300 + 200) = ₹ 3,300');
    expect(minusSigns('(12 + 8) - 5, and 100% - 20%')).toBe('(12 + 8) − 5, and 100% − 20%');
  });

  it('leaves words, compounds and codes alone', () => {
    for (const s of ['a one-year-old bill', 'Cash - drawings', '2026-27', 'Section 178A - pledge', 'sub-section 2-B']) expect(minusSigns(s)).toBe(s);
  });
});

describe('boldRuns', () => {
  it('splits on pairs of markers and keeps a lone one', () => {
    expect(boldRuns('A **bold** word')).toEqual([{ text: 'A ', bold: false }, { text: 'bold', bold: true }, { text: ' word', bold: false }]);
    expect(boldRuns('2 ** 3')).toEqual([{ text: '2 ** 3', bold: false }]);
  });
});
