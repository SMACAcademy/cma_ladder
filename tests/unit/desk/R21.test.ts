import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R21';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R21.d2', 'R21.d3'], noAccounts: units.map((u) => u.id) });

const at = (s: DeskSheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));

describe('worked by hand from the printed figures', () => {
  it('cash and digital payments: day by day, and the advice follows the later fee', () => {
    const seen = new Set<boolean>();
    sweep(units[0]!, (s) => {
      const v = values(s);
      const day = at(s, /sells for ₹ ([\d,]+)/);
      const [upi, cards] = [at(s, /pay (\d+)% of the sales/) / 100, at(s, /and (\d+)% by card/) / 100];
      const running = (part: number) => part * (360 * day * (at(s, /cash costs ([\d.]+)%/) / 100) + at(s, /notes cost ₹ ([\d,]+)/) + day * at(s, /bank (\d) days/) * (at(s, /pays (\d+)% a year/) / 100));
      expect(v.now).toBeCloseTo(running(1), 4);
      const after = running(1 - upi - cards) + 360 * day * cards * (at(s, /but ([\d.]+)% on/) / 100) + at(s, /training cost ₹ ([\d,]+)/);
      expect(v.after).toBeCloseTo(after, 4);
      expect(v.saving).toBeCloseTo(running(1) - after, 4);
      const left = running(1) - after - 360 * day * upi * (at(s, /\. (\d+)% of the UPI/) / 100) * (at(s, /fee of ([\d.]+)%/) / 100);
      seen.add(left > 0);
      expect(s.answer.some((p) => p.text.includes('The change still pays.'))).toBe(left > 0);
    });
    expect(seen.size).toBe(2);
  });
});
