import { describe, expect, it } from 'vitest';
import { loanUnit } from '@/desk/P11/F02.loan';
import { offersUnit } from '@/desk/P11/F02.offers';
import { pensionUnit } from '@/desk/P11/F02.pension';
import { units } from '@/desk/P11/F02';
import { deskSuite } from './desk.suite';
import { line, sweep, values } from './C22.kit';

const nums = (s: string) => (s.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((x) => Number(x.replace(/,/g, '')));

describe('F02 written questions', () => {
  deskSuite(units, { noAccounts: units.map((u) => u.id) });

  it('both plans clear the loan, and cost the same rate', () => {
    sweep(loanUnit, (s) => {
      const v = values(s);
      const [loan, rate, years] = [Number(/borrows ₹ ([\d,]+)/.exec(s.prompt.text)![1]!.replace(/,/g, '')), nums(/at (\d+)% a year/.exec(s.prompt.text)![0])[0]! / 100, nums(/for (\d+) years/.exec(s.prompt.text)![0])[0]!];
      let [a, b] = [loan, loan];
      for (let y = 1; y <= years; y++) {
        a = a * (1 + rate) - v.pay!;
        b = b * (1 + rate) - line(s, /Plan B/, new RegExp(`^Year ${y}$`), 4);
        expect(line(s, /Plan A/, new RegExp(`^Year ${y}$`), 5)).toBeCloseTo(a, 0);
      }
      expect(Math.abs(a)).toBeLessThan(1);
      expect(Math.abs(b)).toBeLessThan(1);
      expect(v.ib!).toBeLessThan(v.ia!);
    });
  });

  it('the pension plan runs down to nil', () => {
    sweep(pensionUnit, (s) => {
      const v = values(s);
      const t = s.prompt.text;
      const [n, m, rate] = [/exactly (\d+) years/, /each year for (\d+) years/, /earns (\d+)%/].map((re) => Number(re.exec(t)![1])) as [number, number, number];
      const [pension, saved] = [/pension of ₹ ([\d,]+)/, /savings of ₹ ([\d,]+)/].map((re) => Number(re.exec(t)![1]!.replace(/,/g, ''))) as [number, number];
      for (const start of [false, true]) {
        let x = saved;
        for (let y = 1; y <= n; y++) x = start ? (x + v.early!) * (1 + rate / 100) : x * (1 + rate / 100) + v.deposit!;
        expect(Math.abs(x - v.need!)).toBeLessThan(v.need! * 0.002);
      }
      let fund = v.need!;
      for (let y = 1; y <= m; y++) fund = fund * (1 + rate / 100) - pension;
      expect(Math.abs(fund)).toBeLessThan(v.need! * 0.01);
    });
  });

  it('the offers are worth what their cash flows are worth, one by one', () => {
    const best = new Set<string>();
    sweep(offersUnit, (s) => {
      const v = values(s);
      const t = s.prompt.text;
      const r = Number(/worth (\d+)% a year/.exec(t)![1]) / 100;
      const [, wait, pay, years] = /nothing for (\d) years, and then ₹ ([\d,]+) at the end of each year for (\d) years/.exec(t)!;
      const p = Number(pay!.replace(/,/g, ''));
      const c = Array.from({ length: Number(years) }, (_, i) => p / (1 + r) ** (Number(wait) + i + 1)).reduce((a, b) => a + b, 0);
      expect(Math.abs(c - v.c!)).toBeLessThan(c * 0.002);
      const [, next, g] = /Offer D:\*\* ₹ ([\d,]+) at the end of year 1, and (\d)%/.exec(t)!;
      // 2,000 years stand in for ever.
      const d = Array.from({ length: 2000 }, (_, i) => (Number(next!.replace(/,/g, '')) * (1 + Number(g) / 100) ** i) / (1 + r) ** (i + 1)).reduce((a, b) => a + b, 0);
      expect(Math.abs(d - v.d!)).toBeLessThan(2);
      best.add(/Offer (\w) is the best/.exec(s.answer.map((x) => x.text).join(' '))![1]!);
    });
    expect(best.size).toBeGreaterThan(2);
  });
});
