import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F03';
import { betaUnit } from '@/desk/P11/F03.beta';
import { mixUnit } from '@/desk/P11/F03.mix';
import { portfolioUnit } from '@/desk/P11/F03.portfolio';
import { statesUnit } from '@/desk/P11/F03.states';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

const s = (x: string | undefined) => Number((x ?? 'x').replace('−', '-').replace(/[%₹,\s*]/g, ''));
const col = (d: DeskSheet, i: number) => d.prompt.tables![0]!.rows.map((r) => s(r[i]));
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const said = (d: DeskSheet) => d.answer.map((x) => x.text).join('\n');
const cov = (xs: readonly number[], ys: readonly number[]) => {
  const [mx, my] = [mean(xs), mean(ys)];
  return mean(xs.map((x, i) => (x - mx) * (ys[i]! - my)));
};

describe('F03 written questions', () => {
  deskSuite(units, { noAccounts: units.map((u) => u.id) });

  it('three states: a thousand equal draws give the same spread', () => {
    sweep(statesUnit, (d) => {
      const v = values(d);
      const draw = (i: number) => col(d, 1).flatMap((p, k) => Array.from({ length: Math.round(p * 1000) }, () => col(d, i)[k]!));
      const [a, b] = [draw(2), draw(3)];
      expect(cov(a, a)).toBeCloseTo(v.sa! ** 2, 6);
      expect(cov(b, b)).toBeCloseTo(v.sb! ** 2, 6);
      expect(Math.abs(cov(a, b))).toBeCloseTo(v.cov!, 6);
      const half = a.map((x, i) => (x + b[i]!) / 2);
      expect(cov(half, half)).toBeCloseTo(v.mix! ** 2, 6);
      const least = v.sa! / mean(a) < v.sb! / mean(b) ? 'A' : 'B';
      expect(said(d)).toContain(`Share ${least} has less risk`);
    });
  });

  it('beta: what the market does not explain is unrelated to it', () => {
    const verdicts = new Set<string>();
    sweep(betaUnit, (d) => {
      const v = values(d);
      const [y, x] = [col(d, 1), col(d, 2)];
      const b = v.cross! / v.square!;
      const rest = y.map((q, i) => q - b * x[i]!);
      expect(cov(rest, x)).toBeCloseTo(0, 6);
      expect(cov(rest, rest)).toBeCloseTo(v.alone!, 6);
      const hoped = Number(/share to return (\d+)%/.exec(d.prompt.text)![1]);
      const word = hoped > v.need! ? 'low' : 'high';
      expect(said(d)).toContain(`priced **too ${word}**`);
      verdicts.add(word);
    });
    expect(verdicts.size).toBe(2);
  });

  it('the safest mix: no other split in rupees has less risk', () => {
    sweep(mixUnit, (d) => {
      const v = values(d);
      const [a, b] = [col(d, 1)[1]!, col(d, 2)[1]!];
      const money = Number(/will put ₹ ([\d,]+)/.exec(d.prompt.text)![1]!.replace(/,/g, ''));
      const c = v.cov! * (/without its minus/.test(d.checkpoints[0]!.label) ? -1 : 1);
      const risk = (p: number) => ((p * a) ** 2 + ((money - p) * b) ** 2 + 2 * p * (money - p) * c) / money ** 2;
      expect(risk(v.risky!)).toBeCloseTo(v.least!, 6);
      for (const off of [-0.02, 0.02]) expect(risk(v.risky! + off * money)).toBeGreaterThan(v.least!);
      expect(v.least!).toBeLessThan(b * b);
    });
  });

  it('the trust: after the sale beta is what the trustees want', () => {
    const counts = new Set<number>();
    sweep(portfolioUnit, (d) => {
      const v = values(d);
      const [m, b] = [col(d, 1), col(d, 2)];
      const want = Number(/beta of (\d\.\d)/.exec(d.prompt.text)![1]);
      const total = m.reduce((x, y) => x + y, 0);
      const after = m.map((x, i) => x - (i === 2 ? v.sell! : 0));
      expect(after[2]!).toBeGreaterThan(0);
      expect(after.reduce((t, x, i) => t + x * b[i]!, 0) / total).toBeCloseTo(want, 6);
      counts.add(v.count!);
    });
    expect(counts.size).toBe(3);
  });
});
