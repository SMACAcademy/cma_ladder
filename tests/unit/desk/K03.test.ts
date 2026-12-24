import { describe, expect, it } from 'vitest';
import type { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K03';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['K03.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
type Sheet = ReturnType<typeof deskSheet>;
const num = (x: string | undefined) => Number((x ?? '').replace(/[^\d.]/g, ''));
const all = (s: Sheet) => s.answer.map((p) => p.text).join('\n');
const g = (s: Sheet, re: RegExp) => num(re.exec(s.prompt.text)?.[1]);
const cells = (s: Sheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).map((x) => num(x)));

describe('K03 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('functions: only the looks cost too much, the unsafe idea would earn money and is still rejected, and the parts add up', () => {
    const seen = new Set<string>();
    const chosen = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s);
      const t = cells(s);
      for (const r of t) expect(r[1]! + r[2]! + r[3]!).toBe(100);
      const total = t.reduce((a, r) => a + r[0]!, 0);
      const cost = [1, 2, 3].map((c) => t.reduce((a, r) => a + (r[0]! * r[c]!) / 100, 0));
      const worth = [g(s, /function: (\d+)% for/), g(s, /, (\d+)% for/), g(s, /and (\d+)% for/)].map((w) => (w * total) / 100);
      expect(worth.reduce((a, b) => a + b, 0)).toBeCloseTo(total, 9);
      expect(cost[0]!).toBeLessThanOrEqual(worth[0]!);
      expect(cost[1]!).toBeLessThanOrEqual(worth[1]!);
      expect(v.over).toBeCloseTo(cost[2]! - worth[2]!, 9);
      const u = g(s, /makes ([\d,]+) /);
      const idea2 = u * g(s, /It saves ₹ ([\d,]+) a/) - ((u * g(s, /take back (\d)%/)) / 100) * g(s, /at a cost of ₹ ([\d,]+) each/);
      expect(idea2).toBeGreaterThan(0);
      expect(all(s)).toContain(`= ₹ ${idea2.toLocaleString('en-IN')}. But in the test`);
      seen.add(all(s).includes('used here too') ? 'both models' : 'one model');
      // The unsafe idea is refused in each case. The one that does more is taken only if buyers give more than it costs.
      const lines = s.prompt.text.split('\n').filter((l) => l.startsWith('- **Idea '));
      const no = (l: string) => /Idea (\d)/.exec(l)![1]!;
      const [unsafe, more] = [lines.find((l) => l.includes('needs no tools'))!, lines.find((l) => l.includes('more for it.'))!];
      const plain = lines.find((l) => l !== unsafe && l !== more)!;
      const reply = /\*\*(Ideas? .+ carried out.+|Only idea .+)/.exec(all(s))![1]!.split('Value is function')[0]!;
      expect(all(s)).toMatch(new RegExp(`Idea ${no(unsafe)}\\.\\*\\* In rupees .+Reject it, whatever it saves`));
      const years = num(/serve for (\d) years/.exec(s.conventions[0]!)![1]);
      const gain = u * (g(s, /would pay ₹ ([\d,]+) more/) - g(s, /It costs ₹ ([\d,]+) a/)) - num(/tools cost ₹ ([\d,]+)/.exec(more)![1]) / years;
      expect(v.gainC).toBeCloseTo(Math.abs(gain), 4);
      const good = [no(plain), ...(gain > 0 ? [no(more)] : [])].sort();
      expect(reply.startsWith(gain > 0 ? `Ideas ${good.join(' and ')} are carried out, and idea ${no(unsafe)} is not.` : `Only idea ${good[0]} is carried out.`)).toBe(true);
      chosen.add(good.join(' and '));
    });
    expect(seen.size).toBe(2);
    expect(chosen.size).toBe(6);
  });

  it('two plans: each of them can win, and the shops always have the higher return', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const t = cells(s);
      const back = t.map((r) => (r[2]! - r[0]! - r[1]!) / r[3]!);
      // "Nil" gives 0 for the first stage.
      expect(Math.max(...back)).toBe(back[3]);
      const u = g(s, /and sells ([\d,]+) /);
      const n = (u * g(s, /would sell (\d+)% of/)) / 100;
      const a = n * (t[3]![2]! - t[3]![0]! - t[3]![1]! - g(s, /selling would be ₹ ([\d,]+) a/)) - g(s, /buy a further ([\d,]+) /) * g(s, /contribution of ₹ ([\d,]+)/) - n * t[3]![3]! * 0.1;
      const b = u * (t[1]![2]! - t[1]![0]! - t[1]![1]! - g(s, /would cost ₹ ([\d,]+) a/) - t[1]![3]! * 0.1);
      expect(v.gainA).toBeCloseTo(a, 2);
      expect(v.gainB).toBeCloseTo(b, 2);
      seen.add(/\*\*Plan ([AB])\*\*, as it adds/.exec(all(s))![1]!);
    });
    expect([...seen].sort()).toEqual(['A', 'B']);
  });

  it('a study that went wrong: four phases, in three cases', () => {
    const starts = new Set<string>();
    sweep(unit(3), (s) => {
      expect([...all(s).matchAll(/\([iv]+\) \*\*[A-Z][a-z -]+\.\*\* .+ \*\*Better:\*\*/g)]).toHaveLength(4);
      starts.add(s.prompt.text.slice(0, 30));
    });
    expect(starts.size).toBe(3);
  });
});
