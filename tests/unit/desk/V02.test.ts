import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V02';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V02.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const ask = (text: string, x: RegExp) => Number(x.exec(text)![1]!.replace(/,/g, ''));
const flat = (x: string) => (x === '—' ? 0 : Number(x.replace(/[(),*]/g, '')) * (x.includes('(') ? -1 : 1));
const pv = (f: readonly number[], pct: number) => f.reduce((s, x, i) => s + x / (1 + pct / 100) ** i, 0);
const flows = (s: DeskSheet, i: number) => s.prompt.tables![0]!.rows.map((r) => flat(r[i]!));

describe('worked by hand from the printed figures', () => {
  it('rivals: IRR and NPV disagree each time, the columns add up, and either plan may win in the end', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const [ra, rb] = [...s.prompt.text.matchAll(/(\d+\.\d)%/g)].map((m) => Number(m[1])) as [number, number];
      const [a, b] = [flows(s, 1), flows(s, 2)];
      const c = values(s);
      expect(ra).toBeGreaterThan(rb);
      expect(c.nb!).toBeGreaterThan(c.na!);
      expect(Math.abs(pv(a, ra))).toBeLessThan(0.002 * -a[0]!);
      expect(Math.abs(pv(b, rb))).toBeLessThan(0.002 * -b[0]!);
      for (const t of s.answer.flatMap((p) => p.tables ?? []).filter((x) => x.head[0] === 'Year')) {
        for (let i = t.head.length - 1; i >= t.head.length - 2; i--) {
          const x = t.rows.map((r) => flat(r[i]!));
          expect(Math.abs(x.slice(0, 4).reduce((p, q) => p + q, 0) - x[4]!)).toBeLessThanOrEqual(3);
        }
      }
      const step = b.map((x, i) => x - a[i]!);
      expect(pv(step, c.cross! - 0.5) * pv(step, c.cross! + 0.5)).toBeLessThan(0);
      const k = ask(s.prompt.text, /capital is (\d+)%/);
      const use = ask(s.prompt.text, /will earn (\d+)% a year/);
      const first = s.answer[6]!.text.includes(`**Take ${s.prompt.tables![0]!.head[1]!.replace(' (₹)', '')}.**`);
      // The order turns only if free cash earns more than the cost of capital.
      if (first) expect(use).toBeGreaterThan(k);
      seen.add(first);
    });
    expect(seen.size).toBe(2);
  });

  it('quarry: the fee and the plan are advised on in different ways', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const fee = ask(s.prompt.text, /fee of ₹ ([\d,]+)/);
      const t = s.answer[4]!.text;
      seen.add(`${t.includes('**Open') ? 'open' : 'leave'} ${fee < c.most! ? 'cheap' : 'dear'}`);
      const signed = (part: number, x: RegExp) => Number(x.exec(s.answer[part]!.text)![1]!.replace(/[₹, ]/g, '').replace('−', '-'));
      const [npv, alone] = [signed(1, /Net present value: \*\*(−?₹ [\d,]+)\*\*/), signed(3, /= \*\*(−?₹ [\d,]+)\*\*\.$/)];
      expect(Math.abs(npv)).toBe(c.npv);
      expect(Math.abs(alone - npv - (c.most! - fee))).toBeLessThanOrEqual(2);
      expect(t.includes('**Open')).toBe(Math.max(npv, alone) > 0);
      // The modified rate agrees with the sign of NPV.
      const rate = Number(/− 1 = (\d+\.\d)%/.exec(s.answer[2]!.text)![1]);
      const k = ask(s.prompt.text, /capital is (\d+)%/);
      expect(npv > 0 ? rate >= k : rate <= k).toBe(true);
    });
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });

  it('legacy: the growth of the whole sum lies between the deposit and the IRR, and either plan may win', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const text = s.prompt.text;
      const irr = Number(/Its IRR is (\d+\.\d)%/.exec(text)![1]);
      const rate = Number(/gives (\d+\.\d)% a year/.exec(s.answer[2]!.text)![1]);
      expect(rate).toBeLessThan(irr);
      expect(rate).toBeGreaterThan(ask(text, /deposit at (\d+)%/));
      const back = ask(text, /today and brings ₹ ([\d,]+) at the end of year/);
      const takeB = s.answer[5]!.text.includes('**Take plan B.**');
      expect(back > c.sumA!).toBe(takeB);
      expect(c.price! < ask(text, /costs ₹ ([\d,]+) today and brings ₹ [\d,]+ at the end of each/)).toBe(takeB);
      seen.add(takeB);
    });
    expect(seen.size).toBe(2);
  });

  it('remarks: right and wrong ones are mixed over the seeds', () => {
    const verdicts = new Set<string>();
    sweep(unit(4), (s) => s.answer.slice(0, 4).forEach((a) => verdicts.add(/\) ([^.]+)\.\*\*/.exec(a.text)![1]!)));
    expect([...verdicts].sort()).toEqual(['Partly right', 'Right', 'Wrong', 'Wrong, as a rule']);
    expect((100 / 1.12) * 1.12 ** 2).toBeCloseTo(112, 9);
    expect(120 / 1.12).toBeCloseTo(107.1, 1);
  });
});
