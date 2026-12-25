import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K27';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('K27 written units', () => {
  it('belong to Paper 16, one of them a whole question, and every variance names the direction that the answer gives', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]);
    for (const u of units) {
      expect(u.paperId).toBe('P16');
      const seen = new Set<string>();
      sweep(u, (s) => {
        const text = JSON.stringify(s.answer);
        for (const c of s.checkpoints.filter((x) => /variance/i.test(x.label) && x.unit === 'rupees')) {
          const way = /, (adverse|favourable)$/.exec(c.label)?.[1];
          expect(way, c.label).toBeDefined();
          expect(text, c.label).toContain(`${c.value.toLocaleString('en-IN')} ${way}`);
          seen.add(way!);
        }
      });
      if (u.id !== 'K27.d2') expect(seen.size, u.id).toBe(2);
    }
  });

  it('worked by hand: a new mix and a new gang', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['40% | ₹ 70 | 1,388 | ₹ 69', '40% | ₹ 30 | 1,478 | ₹ 28', '20% | ₹ 65 | 754 | ₹ 65', '6 | ₹ 150 | 7 | ₹ 147', '4 | ₹ 90 | 4 | ₹ 90', '5 | ₹ 55 | 4 | ₹ 55']);
    expect(s.prompt.text).toMatch(/20% is normally lost.* 40 kg .*output was 2,800 kg.*paid for 78 hours\. For 5 of them/);
    const crew = 7 * 150 + 4 * 90 + 4 * 55;
    expect(values(s)).toEqual({
      need: 3500, mix: 60 * 70 - 30 * 30 - 30 * 65, yield: 120 * 53, idle: 5 * crew, gang: 73 * crew - 70 * 1535, labour: 78 * (crew - 21) - 70 * 1535,
    });
  });

  it('worked by hand: one look, two variances', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['40% | 20%', '₹ 4,000 | ₹ 3,500', '₹ 5,000 | ₹ 10,000', '₹ 45,000 | ₹ 1,20,000']);
    // B: 12% of the cases are found and 8% are missed.
    const lookB = 3500 + 0.12 * 10_000 + 0.08 * 120_000;
    expect(values(s)).toEqual({ lookA: 6000, gainA: 18_000 - 6000, even: 10, lookB, gainB: 24_000 - lookB });
  });

  it('the advice on two variances turns out in more than one way', () => {
    const ends = new Set<string>();
    sweep(unit(2), (s) => {
      const text = s.answer.at(-1)!.text;
      ends.add(/The advice stays the same|neither look pays|comes first\./.exec(text)![0]);
      ends.add(/comes second|left alone and watched/.exec(text)![0]);
    });
    expect(ends.size).toBe(5);
  });

  it('worked by hand: ten batches, and each of the three stories turns up', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['89 | 92 | 88 | 90 | 91', '92 | 93 | 94 | 95 | 97']);
    expect(values(s)).toEqual({ upper: 102, lower: 78, warn: 98, total: 921, eff: 2100 });
    const stories = new Set<string>();
    sweep(unit(3), (x) => stories.add(/blades|trainee|lorry/.exec(x.prompt.text)![0]));
    expect(stories.size).toBe(3);
  });

  it('worked by hand: one cost, two reports', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s)).toEqual(['27,900 | 25,200', '31 | 30', '₹ 1,39,500 | ₹ 1,37,300']);
    expect(values(s)).toEqual({ expU: 2200, volU: 2700 * 5, fair: 28, expB: 137_300 - 30 * 4500, effB: 2 * 4500, total: 137_300 - 28 * 4500 });
  });

  it('a slip in the first figure moves the later ones as well', () => {
    // Loss left out: 2,800 kg in place of 3,500 kg, against 3,620 kg used, at ₹ 53.
    expect(deskSheet(unit(1), 11).checkpoints.find((c) => c.id === 'yield')!.fromOwn!({ need: 2800 })).toBeCloseTo(820 * 53, 6);
    // The budgeted 31 batches in place of 28, against 30 run.
    expect(deskSheet(unit(4), 11).checkpoints.find((c) => c.id === 'effB')!.fromOwn!({ fair: 31 })).toBe(4500);
  });

  it('the advice on two variances argues for the look that it recommends', () => {
    const picks = new Set<string>();
    sweep(unit(2), (s) => {
      const [, a = '', b = ''] = s.prompt.tables![0]!.head;
      const text = s.answer.at(-1)!.text;
      const pick = /Look into \*\*(.+?)\*\*/.exec(text)![1]!;
      expect([a.toLowerCase(), b.toLowerCase()]).toContain(pick);
      const first = pick === a.toLowerCase();
      expect(text.includes('does not decide by itself')).toBe(first);
      expect(text.includes('saves more all the same')).toBe(!first);
      expect(text).not.toMatch(/to cost .* net/);
      picks.add(first ? 'a' : 'b');
    });
    expect(picks.size).toBe(2);
  });

  it('what the answer says of the other batches is true of the table', () => {
    sweep(unit(3), (s) => {
      const mean = Number(/takes (\d+) labour/.exec(s.prompt.text)![1]);
      const gaps = s.prompt.tables![0]!.rows.flatMap((r) => r.slice(1).map((x) => Number(x) - mean));
      const text = s.answer.map((p) => p.text).join('\n');
      const k = Number(/Batch (\d+) took/.exec(text)?.[1] ?? 0);
      const bothSides = (xs: number[]) => xs.some((x) => x > 0) && xs.some((x) => x < 0);
      if (k === 0) {
        expect(gaps[3]).toBeLessThanOrEqual(0);
        expect(gaps.slice(4).every((x, i, all) => x > 0 && (i === 0 || x > all[i - 1]!))).toBe(true);
      } else expect(bothSides(/also after batch/.test(text) ? gaps.slice(k) : gaps.filter((_, i) => i !== k - 1))).toBe(true);
    }, 600);
  });
});
