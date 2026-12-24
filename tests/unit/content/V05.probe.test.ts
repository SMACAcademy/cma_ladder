/** Examiner's probe for V05: one best set and one best plan in every question, a label that no line touches, and halves in rounding. */
import { describe, expect, it } from 'vitest';
import { region } from '@/content/V/V05.drawing';
import { pack } from '@/content/V/V05.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V05';
import { build, cap, n } from './C01.suite';
import { rows } from './V04.kit';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const q = (id: string, seed: number) => build<McqQuestion>(templates, id, seed);
const read = (x: McqQuestion) => rows(x).map((r) => ({ o: r.slice(1, -1).map(n), v: n(r.at(-1)) }));

type Seg = [number, number, number, number];
/** All straight strokes of the drawing. */
function strokes(svg: string): Seg[] {
  const out: Seg[] = [];
  for (const [, d] of svg.matchAll(/<path d="([^"]+)"/g)) {
    let [px, py] = [0, 0];
    for (const [, c, rest] of d!.matchAll(/([MLHV])([^MLHV]*)/g)) {
      const v = rest!.trim().split(/[ ,]+/).map(Number);
      const [nx, ny] = c === 'H' ? [v[0]!, py] : c === 'V' ? [px, v[0]!] : [v[0]!, v[1]!];
      if (c !== 'M') out.push([px, py, nx, ny]);
      [px, py] = [nx, ny];
    }
  }
  return out;
}

describe('V05, examined again', () => {
  it('no line of the drawing touches a word, and no word is cut off', () => {
    const lines = strokes(region);
    expect(lines.length).toBeGreaterThanOrEqual(7);
    for (const [, px, py, attrs, words] of region.matchAll(/<text x="([\d.]+)" y="([\d.]+)"([^>]*)>([^<]+)</g)) {
      const wide = words!.length * (attrs!.includes('700') ? 7.5 : 7);
      const from = Number(px) - (attrs!.includes('middle') ? wide / 2 : attrs!.includes('end') ? wide : 0);
      const [x0, x1, y0, y1] = [from - 3, from + wide + 3, Number(py) - 13, Number(py) + 4];
      expect(from + wide, words).toBeLessThan(360);
      for (const [a, b, c, d] of lines)
        for (let i = 0; i <= 200; i++) {
          const [x, y] = [a + ((c - a) * i) / 200, b + ((d - b) * i) / 200];
          expect(x > x0 && x < x1 && y > y0 && y < y1, `${words} is touched at ${x}, ${y}`).toBe(false);
        }
    }
    expect(region).toContain('75% of A and');
  });

  it('the table of the lesson leaves out no set that its caption promises', () => {
    const example = pack.lesson.find((b) => b.type === 'example')!;
    const table = example.type === 'example' ? example.table! : null;
    expect(table!.caption).toContain('and the first budget');
    const [now, next, npv] = [[50, 40, 30, 20, 20], [20, 10, 30, 20, 10], [24, 18, 15, 8, 12]];
    const made: number[] = [];
    let kept = 0;
    for (let m = 0; m < 32; m++) {
      const on = (i: number) => (m >> i) & 1;
      const add = (xs: number[] | undefined) => xs!.reduce((s, x, i) => s + x * on(i), 0);
      if ((on(0) && on(1)) || (on(4) && !on(2))) continue;
      kept++;
      if (add(now) <= 100 && add(npv) >= 32) made.push(add(npv));
      if (add(now) <= 100 && add(next) <= 50) expect(add(npv)).toBeLessThanOrEqual(45);
    }
    expect(kept).toBe(18);
    expect(table!.rows.map((r) => Number(r[3]!.replace(/\*/g, '')))).toEqual(made.sort((a, b) => b - a));
  });

  it('whole projects: the best set stands alone', () => {
    const cases: [string, (x: McqQuestion) => number[], (on: number[]) => boolean][] = [
      ['V05.best-set-of-four', (x) => [cap(x, /spend ₹ (\d+) lakh/)], (on) => on[3]! <= on[0]!],
      ['V05.best-set-with-conditions', (x) => [cap(x, /has ₹ (\d+) lakh/)], (on) => on[0]! + on[1]! <= 1 && on[4]! <= on[2]!],
      ['V05.best-set-over-two-budgets', (x) => [cap(x, /spend ₹ (\d+) lakh now/), cap(x, /now and ₹ (\d+) lakh/)], (on) => on[1]! * on[2]! === 0],
    ];
    for (const [id, budgets, ok] of cases)
      for (const seed of SEEDS) {
        const x = q(id, seed);
        const [ps, limits] = [read(x), budgets(x)];
        const totals: number[] = [];
        for (let m = 0; m < 2 ** ps.length; m++) {
          const on = ps.map((_, i) => (m >> i) & 1);
          if (ok(on) && limits.every((b, t) => ps.reduce((s, p, i) => s + p.o[t]! * on[i]!, 0) <= b)) totals.push(ps.reduce((s, p, i) => s + p.v * on[i]!, 0));
        }
        totals.sort((a, b) => b - a);
        expect(totals[0]! - totals[1]!, `${id} ${seed}`).toBeGreaterThan(0.5);
      }
  });

  it('projects in parts: a fine grid finds no better plan, and the best one is inside both shares', () => {
    for (const seed of SEEDS) {
      const x = q('V05.best-split-over-two-years', seed);
      const [a, b] = read(x) as [{ o: number[]; v: number }, { o: number[]; v: number }];
      const [b0, b1] = [cap(x, /spend ₹ (\d+) lakh now/), cap(x, /now and ₹ (\d+) lakh/)];
      const right = n(x.options.find((o) => o.id === x.answer)!.text);
      let [top, at] = [0, 0];
      for (let i = 0; i <= 1000; i++) {
        const s = i / 1000;
        const r = Math.min(1, (b0 - s * a.o[0]!) / b.o[0]!, (b1 - s * a.o[1]!) / b.o[1]!);
        if (r >= -1e-12 && s * a.v + r * b.v > top + 1e-9) [top, at] = [s * a.v + r * b.v, s];
      }
      expect(top, `seed ${seed}`).toBeCloseTo(right, 6);
      expect(at > 0 && at < 1).toBe(true);
    }
  });

  it('a year of waiting: no product lies between two roundings', () => {
    for (const seed of SEEDS) {
      const x = q('V05.value-lost-by-waiting-a-year', seed);
      const f = Number(/one year is (0\.\d+)/.exec(x.prompt.text)![1]);
      expect(Math.round(cap(x, /NPV is ₹ (\d+) lakh/) * f * 1000) % 10, `seed ${seed}`).toBe(0);
    }
  });

  it('loans: a dearer one pays only if it is paid back from money that is not short', () => {
    // The two loans of the lesson: 12% cost of capital, dual prices 0.275 and 0.25.
    expect(1.275 / (1 / 1.12) - 1).toBeGreaterThan(0.12);
    expect(1.275 / (1 / 1.12 + 0.25) - 1).toBeLessThan(0.12);
    const said = SEEDS.map((s) => q('V05.tf-dual-price', s).prompt.text).filter((t) => /loan/.test(t));
    expect(said.length).toBeGreaterThan(0);
    for (const t of said) expect(t).toContain('paid back in a year in which money is not short');
  });

  it('options stay distinct over 300 seeds', () => {
    for (const t of templates)
      for (const seed of SEEDS) {
        const x = q(t.id, seed);
        if (x.kind === 'mcq') expect(new Set(x.options.map((o) => o.text)).size, `${t.id} ${seed}`).toBe(x.options.length);
      }
  });
});
