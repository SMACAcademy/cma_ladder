import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K24';
import { deskSuite } from './desk.suite';
import { sweep } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id), theory: ['K24.d5'] });
const unit = (n: number) => units[n - 1]!;
const ends = (k: number, re: RegExp) => {
  const seen = new Set<string>();
  sweep(unit(k), (s) => seen.add((re.exec(s.answer.map((p) => p.text).join('\n')) ?? ['none'])[0]));
  return [...seen].sort();
};

describe('K24 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('sometimes both offers should be taken, sometimes only the first', () => {
    expect(ends(1, /\*\*Take (both offers|only the time)/)).toHaveLength(2);
  });

  it('names in a table begin with a capital letter, and the offer for the time alone wins often enough', () => {
    let [first, all] = [0, 0];
    sweep(unit(1), (s) => {
      all += 1;
      if (s.answer.some((p) => /\*\*Take only the time/.test(p.text))) first += 1;
      for (const t of s.answer.flatMap((p) => p.tables ?? [])) for (const r of t.rows) expect(r[0]).not.toMatch(/^[a-z]/);
    });
    expect(first / all).toBeGreaterThan(0.15);
  });

  it('the pieces of the won minutes are said to be sound', () => {
    sweep(unit(4), (s) => expect((s.conventions ?? []).join(' ')).toContain('Pieces made in the won minutes are sound.'));
  });

  it('the talk with the home workers has something to share: they earn more, and the firm no less', () => {
    sweep(unit(2), (s) => {
      const v = Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
      expect(v.deal!).toBeGreaterThan(v.pay2!);
      expect(v.p2! - v.p1!).toBe(v.gain!);
    });
  });

  it('the throughput profit of April is the lowest, and that of May the highest', () => {
    sweep(unit(3), (s) => {
      const v = Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
      expect(v.t1! < v.m1! && v.m1! < v.a1! && v.t2! > v.a2!).toBe(true);
    });
  });

  it('each of the proposals for the week wins in some cases', () => {
    expect(ends(4, /\*\*Choose (the second fitter|the earlier inspection|both)/)).toHaveLength(3);
  });

  it('every story and every second part of the case turns up', () => {
    const seen = new Set<string>();
    sweep(unit(5), (s) => { seen.add(s.prompt.text.split(' ').slice(0, 2).join(' ')); seen.add(s.answer[1]!.text.split('\n')[0]!); });
    expect(seen.size).toBe(6 + 3);
  });
});
