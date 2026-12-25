import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K26';
import { deskSuite } from './desk.suite';
import { sweep } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id), theory: ['K26.d3'] });
const unit = (n: number) => units[n - 1]!;
const text = (s: { answer: { text: string }[] }) => s.answer.map((p) => p.text).join('\n');
const counts = (k: number, re: RegExp) => {
  const seen: Record<string, number> = {};
  let all = 0;
  sweep(unit(k), (s) => { all += 1; const key = re.exec(text(s))?.[1] ?? 'none'; seen[key] = (seen[key] ?? 0) + 1; });
  return { seen, all };
};

describe('K26 written units', () => {
  it('belong to Paper 16 and carry 7 marks each', () => {
    expect(units.map((u) => u.marks)).toEqual([7, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('each way with the two offers wins in some cases', () => {
    const { seen, all } = counts(1, /1\. \*\*(Take neither|Learn from|Move the work|Take both)/);
    expect(Object.keys(seen)).toHaveLength(4);
    for (const n of Object.values(seen)) expect(n / all).toBeGreaterThan(0.08);
  });

  it('the parts of the gap add up to the whole gap of a year', () => {
    sweep(unit(1), (s) => {
      const rows = s.answer[0]!.tables![1]!.rows;
      const n = (r: number) => Number(rows[r]![2]!.replace(/[*,]/g, ''));
      expect(n(0) + n(1) + n(2)).toBe(n(3));
    });
  });

  it('the widest gap is in the plan in some cases and not in others', () => {
    const { seen, all } = counts(2, /1\. \*\*(The widest gap is not|The)/);
    expect(seen['The widest gap is not']! / all).toBeGreaterThan(0.3);
    expect(seen['The widest gap is not']! / all).toBeLessThan(0.8);
  });

  it('single studies and pairs both win', () => {
    const { seen, all } = counts(2, /\*\*Choose [a-z ]+?( and [a-z ]+)?\.\*\*/);
    expect((seen.none ?? 0) / all).toBeGreaterThan(0.08);
    expect((seen.none ?? 0) / all).toBeLessThan(0.6);
  });

  it('says so where the widest gap would save more for a week than the plan', () => {
    const n = (x: string) => Number(x.replace(/[^0-9]/g, ''));
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const [saved, ways] = [s.answer[0]!.tables![0]!, s.answer.flatMap((p) => p.tables ?? []).find((t) => t.caption?.startsWith('All ways'))!];
      const rates = [1, 2, 3].map((c) => ({ gap: parseInt(saved.rows[1]![c]!, 10), name: saved.head[c]!, week: n(saved.rows[3]![c]!.split(': ')[1]!) / n(saved.rows[4]![c]!) }));
      const wide = [...rates].sort((a, b) => b.gap - a.gap)[0]!;
      const plan = ways.rows.find((r) => r[0]!.startsWith('**'))!;
      const left = !plan[0]!.toLowerCase().includes(wide.name.toLowerCase());
      const quicker = left && wide.week > n(plan[3]!) / n(plan[1]!);
      expect(/For each week the .* would even bring more than the plan/.test(text(s))).toBe(quicker);
      seen.add(quicker);
    });
    expect(seen.size).toBe(2);
  });

  it('every story and every second part of the case turns up', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => { seen.add(s.prompt.text.split(' ').slice(0, 2).join(' ')); seen.add(s.answer[1]!.text.split('\n')[0]!); });
    expect(seen.size).toBe(5 + 3);
  });
});
