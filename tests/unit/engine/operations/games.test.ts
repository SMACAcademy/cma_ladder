import { describe, expect, it } from 'vitest';
import { againstColumns, againstRows, maximin, minimax, otherSide, part, reduceGame, rowLows, columnHighs, saddles, solveTwo, solveTwoColumns, solveTwoRows, type Mixed, type PayOffs } from '@/engine/operations/games';
import { makeRng } from '@/generators/rng';

const DEMO = [[2, -3, 5], [6, 4, 7], [9, 1, 3]];
const draw = (seed: string, rows: number, cols: number) => {
  const rng = makeRng(seed);
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => rng.int(-9, 12)));
};
/** Nobody gains by leaving the mix: no column gives the row player less than the value, and no row more. */
const settles = (m: PayOffs, s: Mixed) => {
  const v = s.value.toNumber();
  for (const side of [s.rows, s.cols]) {
    expect(side.reduce((a, f) => a + f.toNumber(), 0)).toBeCloseTo(1, 9);
    expect(side.every((f) => f.numerator >= 0)).toBe(true);
  }
  expect(Math.min(...againstColumns(m, s.rows).map((f) => f.toNumber()))).toBeCloseTo(v, 9);
  expect(Math.max(...againstRows(m, s.cols).map((f) => f.toNumber()))).toBeCloseTo(v, 9);
};

describe('games', () => {
  it('finds lows, highs and the saddle point', () => {
    expect([rowLows(DEMO), columnHighs(DEMO), maximin(DEMO), minimax(DEMO)]).toEqual([[-3, 4, 1], [9, 4, 7], 4, 4]);
    expect(saddles(DEMO)).toEqual([{ row: 1, col: 1 }]);
    expect(saddles([[1, 5], [4, 2]])).toEqual([]);
  });
  it('writes the game from the other side, and back again', () => {
    expect(otherSide([[2, -3], [0, 4]])).toEqual([[-2, 0], [3, -4]]);
    expect(otherSide(otherSide(DEMO))).toEqual(DEMO);
  });
  it('strikes out rows and columns, and the value stays', () => {
    expect(reduceGame(DEMO)).toMatchObject({ rows: [1], cols: [1] });
    expect(reduceGame([[9, 1], [2, 8], [4, 4]]).cuts).toEqual([]);
    expect(reduceGame([[9, 1], [2, 8], [4, 4]], true).cuts).toEqual([{ line: 'row', index: 2, by: [0, 1] }]);
    for (let i = 0; i < 400; i++) {
      const m = draw(`cut${i}`, 3, 4);
      const r = reduceGame(m, true);
      const small = part(m, r.rows, r.cols);
      if (saddles(m).length > 0) expect(maximin(small)).toBe(maximin(m));
      else if (r.rows.length === 2 && r.cols.length === 2) {
        const s = solveTwo(small);
        const spread = <T>(live: number[], xs: T[], n: number, none: T) => Array.from({ length: n }, (_, k) => (live.includes(k) ? (xs[live.indexOf(k)] as T) : none));
        const none = s.value.sub(s.value);
        settles(m, { value: s.value, rows: spread(r.rows, s.rows, 3, none), cols: spread(r.cols, s.cols, 4, none) });
      }
    }
  });
  it('solves two by two, two by n and m by two games so that no single choice does better', () => {
    expect(solveTwo([[1, 5], [4, 2]]).value.toString()).toBe('3');
    expect(() => solveTwo([[1, 2], [3, 4]])).toThrow(RangeError);
    let seen = 0;
    for (let i = 0; i < 600; i++) {
      const [two, wide, tall] = [draw(`a${i}`, 2, 2), draw(`b${i}`, 2, 4), draw(`c${i}`, 4, 2)];
      if (saddles(two).length === 0) { settles(two, solveTwo(two)); seen += 1; }
      const [w, t] = [saddles(wide).length === 0 ? solveTwoRows(wide) : null, saddles(tall).length === 0 ? solveTwoColumns(tall) : null];
      if (w) settles(wide, w);
      if (t) settles(tall, t);
    }
    expect(solveTwoRows([[3, 9, 0], [3, 0, 9]])).toBeNull();
    expect(solveTwoRows([[1, 3, 12], [8, 6, 2]])).toMatchObject({ used: [1, 2], unique: true });
    expect(seen).toBeGreaterThan(100);
  });
});
