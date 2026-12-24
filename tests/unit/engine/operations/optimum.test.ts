import { describe, expect, it } from 'vitest';
import { borderedFigure, highest, kindOf, levelPoint, lowest, pointOnLimit, quadAt, slopesAt, testFigure, type Quad } from '@/engine/operations/optimum';

const HILL: Quad = { xx: -2, xy: -1, yy: -3, x: 60, y: 80, k: -100 };
const BOWL: Quad = { xx: 1, xy: 1, yy: 2, x: -30, y: -50, k: 900 };

describe('search', () => {
  it('finds the top and the bottom of curves whose place is known', () => {
    expect(highest((x) => 60 * x - x * x, 0, 100)).toBeCloseTo(30, 6);
    expect(lowest((x) => 900 / x + x, 1, 200)).toBeCloseTo(30, 5);
    // A cubic with a low point at 2 and a top at 12; the end at nil is lower than the top.
    expect(highest((x) => -(x ** 3) / 3 + 7 * x * x - 24 * x, 0, 20)).toBeCloseTo(12, 5);
    expect(highest((x) => -(x ** 3) / 3 + 7 * x * x - 24 * x, 0, 3)).toBe(0);
  });
});

describe('quadratics in two variables', () => {
  it('level point: both slopes are nil, and no step to any side is better', () => {
    for (const [f, sign] of [[HILL, 1], [BOWL, -1]] as const) {
      const p = levelPoint(f);
      for (const s of slopesAt(f, p)) expect(s).toBeCloseTo(0, 9);
      for (const dx of [-0.5, 0, 0.5]) for (const dy of [-0.5, 0, 0.5]) expect(sign * quadAt(f, { x: p.x + dx, y: p.y + dy })).toBeLessThanOrEqual(sign * quadAt(f, p) + 1e-9);
    }
    expect([testFigure(HILL), kindOf(HILL), kindOf(BOWL)]).toEqual([23, 'top', 'bottom']);
    expect(kindOf({ ...HILL, xy: 6 })).toBe('saddle');
    expect(kindOf({ ...HILL, xx: -3, xy: 6 })).toBe('open');
    expect(() => levelPoint({ ...HILL, xx: -3, xy: 6 })).toThrow();
  });

  it('limit: the point lies on it, a walk along it finds nothing better, and the multiplier is the gain from one more unit', () => {
    for (const [f, sign] of [[HILL, 1], [BOWL, -1]] as const) for (const l of [{ a: 1, b: 1, m: 14 }, { a: 2, b: 5, m: 40 }, { a: 3, b: 1, m: 20 }]) {
      const p = pointOnLimit(f, l);
      expect(l.a * p.x + l.b * p.y).toBeCloseTo(l.m, 9);
      const along = (x: number) => sign * quadAt(f, { x, y: (l.m - l.a * x) / l.b });
      expect(highest(along, p.x - 9, p.x + 8)).toBeCloseTo(p.x, 5);
      expect(Math.sign(borderedFigure(f, l))).toBe(sign);
      const best = (m: number) => quadAt(f, pointOnLimit(f, { ...l, m }));
      expect((best(l.m + 1e-3) - best(l.m - 1e-3)) / 2e-3).toBeCloseTo(p.worth, 5);
    }
  });
});
