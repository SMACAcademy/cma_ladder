import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N15';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (s: string) => Number(s.replace(/[₹%,*\s]/g, '').replace('−', '-'));
const read = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)![1]!);
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const tables = (s: DeskSheet) => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])];
/** Coefficient of a term of a function printed in bold. */
const coef = (s: DeskSheet, name: string, term: string): number => {
  const body = new RegExp(`\\*\\*${name} = ([^*]+)\\*\\*`).exec(s.prompt.text)![1]!;
  for (const part of body.replace(/ − /g, '|−').replace(/ \+ /g, '|').split('|')) {
    const m = /^(−?)([\d,.]*)(.*)$/.exec(part)!;
    if (m[3] === term) return (m[1] ? -1 : 1) * (m[2] ? num(m[2]) : 1);
  }
  return 0;
};
/** The best of all whole plans that fit. */
const tried = (value: (x: number, y: number) => number, fits: (x: number, y: number) => boolean) => {
  let best = [0, 0, value(0, 0)] as [number, number, number];
  for (let x = 0; x <= 130; x++) for (let y = 0; y <= 130; y++) if (fits(x, y) && value(x, y) > best[2]) best = [x, y, value(x, y)];
  return best;
};

describe('N15 written units, worked by hand from the printed figures', () => {
  it('no table is wider than seven columns, and no box carries the label “units”', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of tables(s)) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      for (const c of s.checkpoints) expect(c.unit).not.toBe('units');
    });
  });

  it('two goods: all whole plans tried, prices above cost, the trap of the multiplier, and both kinds of advice', () => {
    const verdicts = new Set<string>();
    const links = new Set<boolean>();
    let trap = 0;
    sweep(unit(1), (s) => {
      const c = values(s);
      const [cx, cy] = [read(s, /variable cost is ₹ ([\d,]+)/), read(s, /and ₹ ([\d,]+) for a/)];
      const [hx, m, H, w] = [read(s, /takes (\d) hour/), read(s, /There are (\d+) hours/), read(s, /offers (\d+) further/), read(s, /hours a week at ₹ ([\d,]+)/)];
      const [[A, a, e1], [B, e2, b]] = ['p', 'q'].map((n) => ['', 'x', 'y'].map((t) => coef(s, n, t))) as [[number, number, number], [number, number, number]];
      const p = (x: number, y: number) => A + a * x + e1 * y;
      const q = (x: number, y: number) => B + e2 * x + b * y;
      const P = (x: number, y: number) => (p(x, y) - cx) * x + (q(x, y) - cy) * y;
      const [free, held, more] = [Infinity, m, m + H].map((h) => tried(P, (x, y) => hx * x + y <= h)) as [number, number, number][];
      expect([c.freeX, c.freeY, c.heldX]).toEqual([free![0], free![1], held![0]]);
      expect(hx * free![0] + free![1]).toBeGreaterThan(m + H - 1);
      for (const [x, y] of [free!, held!, more!]) { expect(p(x, y)).toBeGreaterThan(cx); expect(q(x, y)).toBeGreaterThan(cy); expect(Math.max(p(x, y), q(x, y))).toBeLessThan(900); expect(Math.min(cx, cy)).toBeGreaterThanOrEqual(80); }
      expect(c.gain).toBe(more![2] - held![2]);
      const net = c.gain! - H * w;
      expect(c.net).toBe(Math.abs(net));
      expect(c.worth!).toBeGreaterThan(w);
      expect(c.worth! * H).toBeGreaterThan(c.gain!);
      verdicts.add(net > 0 ? 'take' : 'refuse');
      if (net < 0) trap++;
      expect(all(s)).toContain(net > 0 ? '**Advice:** take the' : '**Advice:** refuse the');
      links.add(coef(s, 'p', 'y') > 0);
      expect(all(s)).toContain(coef(s, 'p', 'y') > 0 ? 'help each other' : 'press on each other');
    });
    expect([verdicts.size, links.size]).toEqual([2, 2]);
    expect(trap).toBeGreaterThan(0);
  });

  it('two plants: every whole split tried, with and without tonnes from outside', () => {
    const verdicts = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [Q, w] = [read(s, /deliver (\d+) tonnes/), read(s, /tonnes at ₹ ([\d,]+) a tonne/)];
      const [c1, d1, c2, d2] = [coef(s, 'C', 'x'), coef(s, 'C', 'x²'), coef(s, 'K', 'y'), coef(s, 'K', 'y²')];
      const C = (x: number) => c1 * x + d1 * x * x;
      const K = (y: number) => c2 * y + d2 * y * y;
      const own = Array.from({ length: Q + 1 }, (_, x) => C(x) + K(Q - x));
      expect(own.indexOf(Math.min(...own))).toBe(c.x);
      expect([c.best, c.saving]).toEqual([own[c.x!], C(Q / 2) + K(Q / 2) - own[c.x!]!]);
      expect(c.worth).toBe(coef(s, 'K', 'y') + 2 * coef(s, 'K', 'y²') * (Q - c.x!));
      const [x, y, less] = tried((a, b) => -(C(a) + K(b) + (Q - a - b) * w), (a, b) => a + b <= Q);
      const bought = Q - x - y;
      expect(c.own).toBe(x + y);
      expect(Math.min(c1, c2)).toBeGreaterThanOrEqual(100);
      verdicts.add(bought > 0);
      if (bought > 0) {
        expect(all(s)).toContain(`**Recommendation:** buy ${bought} tonnes a day, make ${x} in the first plant and ${y} in the second`);
        expect(all(s)).toContain((-less).toLocaleString('en-IN'));
        expect(2 * (c.best! + less)).toBe(bought * c.gap!);
      } else {
        expect([x, -less]).toEqual([c.x, c.best]);
        expect(all(s)).toContain('**Recommendation:** buy nothing');
      }
    });
    expect(verdicts.size).toBe(2);
  });

  it('two media: splits and budgets tried in small steps, and three kinds of advice', () => {
    const verdicts = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [M, r, t] = [read(s, /spends ₹ (\d+) thousand/), read(s, /advertising: ₹ (\d+) thousand/), read(s, /and ₹ (\d+) thousand on/)];
      expect(r + t).toBe(M);
      const [k, l] = [coef(s, 'E', '√x'), coef(s, 'E', '√y')];
      const E = (x: number, y: number) => k * Math.sqrt(x) + l * Math.sqrt(y);
      const best = c.x! / 1000;
      for (let x = 0; x <= M; x += 0.25) expect(E(x, M - x)).toBeLessThanOrEqual(E(best, M - best) + 1e-9);
      expect(c.more).toBeCloseTo(1000 * E(best, M - best), 3);
      expect(c.gain).toBeCloseTo(1000 * (E(best, M - best) - E(r, t)), 3);
      const size = c.budget! / 1000;
      const left = (B: number) => E((best / M) * B, (1 - best / M) * B) - B;
      for (let B = 1; B <= 3 * M; B += 0.5) expect(left(B)).toBeLessThanOrEqual(left(size) + 1e-9);
      // The advice stays within the budgets for which the function was fitted.
      expect(size).toBeLessThanOrEqual(num(/up to ₹ (\d+) thousand/.exec(s.conventions.join(' '))![1]!));
      const kind = size > M ? 'and raise it to' : size < M ? 'and cut it to' : 'and leave its size as it is';
      verdicts.add(kind);
      expect(all(s)).toContain(kind);
      expect(Math.sign(c.paise! - 100)).toBe(Math.sign(size - M));
    });
    expect(verdicts.size).toBe(3);
  });

  it('mix of hours: other mixes with the same output cost more, and the change pays in some cases only', () => {
    const verdicts = new Set<boolean>();
    sweep(unit(4), (s) => {
      const c = values(s);
      const [Q, N] = [read(s, /contract for ([\d,]+)/), read(s, /another (\d+) weeks/)];
      const [w, r] = [read(s, /machine hour costs ₹ ([\d,]+)/), read(s, /hour of handwork ₹ ([\d,]+)/)];
      const [x0, y0, once] = [read(s, /uses ([\d,]+) machine/), read(s, /and ([\d,]+) hours of handwork a week/), read(s, /training for ₹ ([\d,]+)/)];
      const k = coef(s, 'Q', '√(xy)');
      expect(k * Math.sqrt(x0 * y0)).toBeCloseTo(Q, 6);
      const cost = (x: number) => w * x + (r * (Q / k) ** 2) / x;
      for (let x = 1; x <= 900; x++) expect(cost(x)).toBeGreaterThanOrEqual(c.best! - 1e-6);
      expect(c.best).toBeCloseTo(cost(c.x!), 6);
      expect([c.now, c.worth]).toEqual([w * x0 + r * y0, c.best! / Q]);
      const net = (c.now! - c.best!) * N - once;
      expect(c.net).toBe(Math.abs(net));
      verdicts.add(net > 0);
      expect(all(s)).toContain(net > 0 ? '**Advice:** change the mix' : '**Advice:** keep the present mix');
      expect(all(s)).toContain(`too much of the ${x0 > c.x! ? 'machine hours' : 'handwork'}`);
      const weeks = num(/(?:back after|at least) (\d+) weeks/.exec(all(s))![1]!);
      expect(weeks * (c.now! - c.best!)).toBeGreaterThanOrEqual(once);
      expect((weeks - 1) * (c.now! - c.best!)).toBeLessThan(once);
      expect(Math.min(w, r)).toBeGreaterThanOrEqual(60);
      expect(r).toBeLessThanOrEqual(360);
      expect(weeks <= N).toBe(net > 0);
    });
    expect(verdicts.size).toBe(2);
  });
});
