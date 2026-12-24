import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F08';
import { billUnit } from '@/desk/P11/F08.bill';
import { papersUnit } from '@/desk/P11/F08.papers';
import { repoUnit } from '@/desk/P11/F08.repo';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

describe('F08 written questions', () => {
  deskSuite(units, { theory: ['F08.d1'], noAccounts: units.map((u) => u.id) });

  it('theory: both first parts and all three second parts come up', () => {
    const seen = [new Set<string>(), new Set<string>()];
    sweep(papersUnit, (s) => {
      seen[0]!.add(s.answer[0]!.text.split('\n')[0]!);
      seen[1]!.add(s.answer[1]!.text.split('\n')[0]!);
    });
    expect(seen.map((x) => x.size)).toEqual([2, 3]);
  });

  it('bill: money laid out at the stated yields grows to the face value', () => {
    sweep(billUnit, (s) => {
      const v = values(s);
      const n = (re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const [face, days, held] = [n(/face value of ₹ ([\d,]+\d)/), n(/due in (\d+) days/), n(/After (\d+) days/)];
      expect(Math.abs(v.paid! + (v.paid! * n(/yield of ([\d.]+)% a year/) * days) / 36_500 - face)).toBeLessThan(2);
      expect(Math.abs(v.sale! + (v.sale! * n(/yield of ([\d.]+)% on such/) * (days - held)) / 36_500 - face)).toBeLessThan(2);
      expect(v.gain! + (face - v.sale!)).toBe(v.end);
    });
  });

  it('repo: the loan stays below the value of the bonds, and the repo costs less than call money', () => {
    sweep(repoUnit, (s) => {
      const v = values(s);
      expect(v.cash!).toBeLessThan(v.worth!);
      expect(v.back!).toBeGreaterThan(v.cash!);
      expect(v.saving!).toBeGreaterThan(0);
      expect(v.extra!).toBeLessThan(0.05 * v.worth!);
    });
  });
});
