import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T12.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T12';
import { answerOf, build, cap, cellOf, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

interface L { a: number; b: number; s: string; r: number }
/** The limits of a printed model, read apart from the generator's own reader. */
function limits(q: McqQuestion): L[] {
  const k = (t: string | undefined) => (t === undefined ? 0 : t === '' ? 1 : Number(t.replace(/,/g, '')));
  return q.prompt.text.split('\n').flatMap((line) => {
    const m = /^(?:([\d,]*)x)?(?: ?([+−])? ?([\d,]*)y)? ([≤≥]) ([\d,]+)/.exec(line);
    return m ? [{ a: k(m[1]), b: (m[2] === '−' ? -1 : 1) * k(m[3]), s: m[4]!, r: n(m[5]) }] : [];
  });
}
const worths = (q: McqQuestion) => /Z = (\d+)x \+ (\d+)y/.exec(q.prompt.text)!.slice(1).map(Number) as [number, number];
const ok = (ls: L[], x: number, y: number) => ls.every((l) => (l.s === '≤' ? l.a * x + l.b * y <= l.r + 1e-9 : l.a * x + l.b * y >= l.r - 1e-9));
/** Search a grid of whole plans; every corner drawn by the generators is whole. */
function grid(ls: L[], z: [number, number], aim: 'max' | 'min', top = 700): { v: number; x: number; y: number } {
  let best = { v: aim === 'max' ? -Infinity : Infinity, x: 0, y: 0 };
  for (let x = 0; x <= top; x++) {
    // For each x, only the ends of the allowed stretch of y can be best.
    let [lo, hi] = [0, top];
    for (const l of ls) {
      const rest = l.r - l.a * x;
      if (l.b === 0) { if (l.s === '≤' ? rest < 0 : rest > 0) hi = -1; }
      else if ((l.s === '≤') === l.b > 0) hi = Math.min(hi, rest / l.b);
      else lo = Math.max(lo, rest / l.b);
    }
    if (hi < lo - 1e-9) continue;
    for (const y of [lo, hi]) {
      const v = z[0] * x + z[1] * y;
      if (aim === 'max' ? v > best.v + 1e-9 : v < best.v - 1e-9) best = { v, x, y };
    }
  }
  return best;
}
const pts = (s: string) => [...s.matchAll(/\(([\d,]+), ([\d,]+)\)/g)].map((m) => [n(m[1]), n(m[2])] as [number, number]);
const names = (q: McqQuestion) => [...q.prompt.text.matchAll(/^.*[≤≥] [\d,]+ \(([^)]+)\)$/gm)].map((m) => m[1]!);

describe('T12 linear programming by graph: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'T12.end-of-a-line': (q) => {
        const [, a, b, r] = /limit (\d+)x \+ (\d+)y ≤ ([\d,]+)/.exec(q.prompt.text)!;
        return n(r) / Number(/meet the X/.test(q.prompt.text) ? a : b);
      },
      'T12.best-of-the-corners': (q) => Math.max(...pts(q.prompt.text).map(([x, y]) => x * rs(q)[0]! + y * rs(q)[1]!)),
      'T12.best-plan-under-three-limits': (q) => grid(limits(q), worths(q), 'max').v,
      'T12.cheapest-of-the-corners': (q) => Math.min(...pts(q.prompt.text).map(([x, y]) => x * rs(q)[0]! + y * rs(q)[1]!)),
      'T12.least-cost-with-two-needs': (q) => grid(limits(q), worths(q), 'min').v,
      'T12.unused-hours-in-the-best-plan': (q) => {
        const best = grid(limits(q), worths(q), 'max');
        const l = limits(q)[names(q).indexOf(/How many (\w+ hours)/.exec(q.prompt.text)![1]!)]!;
        const left = l.r - l.a * best.x - l.b * best.y;
        return `${left.toLocaleString('en-IN')} ${left === 1 ? 'hour' : 'hours'}`;
      },
      'T12.contribution-that-makes-an-edge-best': (q) => {
        const [, a, b] = /line (\d*)x \+ (\d*)y =/.exec(q.prompt.text)!;
        return (rs(q)[0]! * Number(a || 1)) / Number(b || 1);
      },
      'T12.how-far-a-contribution-may-rise': (q) => {
        // Move the contribution of x a rupee at a time until the plan stops being a best one.
        const ls = limits(q);
        const [, d] = worths(q);
        const [x, y] = pts(q.prompt.text)[0]!;
        const step = /How high/.test(q.prompt.text) ? 1 : -1;
        let c = worths(q)[0];
        const holds = (k: number) => k >= 0 && Math.abs(grid(ls, [k, d], 'max').v - (k * x + d * y)) < 1e-6;
        expect(holds(c)).toBe(true);
        while (holds(c + step)) c += step;
        return c;
      },
      'T12.objective-from-costs': (q) => {
        const c = [1, 2].map((k) => n(cellOf(q, 'Selling price', k)) - n(cellOf(q, 'Material', k)) - n(cellOf(q, 'Wages (paid by the piece)', k)) - n(cellOf(q, 'Other variable cost', k)));
        return `Z = ${c[0]}x + ${c[1]}y`;
      },
    },
  });
  intermediateChecks(templates, pack);

  const each = (id: string, f: (q: McqQuestion) => void) => { for (let s = 1; s <= 300; s++) f(build<McqQuestion>(templates, id, s)); };

  it('exactly one line of symbols fits the sentence, tried with numbers', () => {
    const test = (line: string, x: number, y: number) => line.split(' and ').every((part) => {
      const [left, sign, right] = part.split(/ (≤|≥|=) /) as [string, string, string];
      const v = (e: string) => {
        const m = /^([\d.]+)\(x \+ y\)$/.exec(e);
        if (m) return Number(m[1]) * (x + y);
        return e.split(' + ').reduce((s, t) => s + (t.endsWith('x') ? Number(t.slice(0, -1) || 1) * x : t.endsWith('y') ? Number(t.slice(0, -1) || 1) * y : n(t)), 0);
      };
      const [l, r] = [v(left), v(right)];
      return sign === '≤' ? l <= r + 1e-9 : sign === '≥' ? l >= r - 1e-9 : Math.abs(l - r) < 1e-9;
    });
    each('T12.limit-from-words', (q) => {
      const t = q.prompt.text;
      const hours = /takes (\d+) .*? takes (\d+)\. There are ([\d,]+)/.exec(t);
      const least = /at least ([\d,]+) pieces in all/.exec(t);
      const go = /at least (\d+) \w+ must be made to go/.exec(t);
      const shop = /not take more than (\d+)/.exec(t);
      const share = /at least (\d+)%/.exec(t);
      const truth = (x: number, y: number) => hours ? x * Number(hours[1]) + y * Number(hours[2]) <= n(hours[3]) : least ? x + y >= n(least[1]) : go ? x >= y * Number(go[1]) : shop ? y <= x * Number(shop[1]) : x * 100 >= Number(share![1]) * (x + y) - 1e-9;
      const fits = q.options.filter((o) => {
        for (let x = 0; x <= 320; x += 5) for (let y = 0; y <= 320; y += 5) if (test(o.text, x, y) !== truth(x, y)) return false;
        return true;
      });
      expect(fits.map((o) => o.id), q.id).toEqual([q.answer]);
    });
  });

  it('the plan breaks just the limit that is named', () => each('T12.limit-that-a-plan-breaks', (q) => {
    const [x, y] = pts(q.prompt.text)[0]!;
    const bad = limits(q).map((l, i) => (ok([l], x, y) ? -1 : i)).filter((i) => i >= 0);
    expect(bad.length).toBeLessThanOrEqual(1);
    expect(answerOf(q)).toContain(bad.length === 0 ? 'None' : bad[0] === 2 ? 'least order' : names(q)[bad[0]!]!);
  }));

  it('one option is a corner, and the others lie outside the region', () => each('T12.corner-of-the-region', (q) => {
    const ls = limits(q);
    for (const o of q.options) {
      const [x, y] = pts(o.text)[0]!;
      expect(ok(ls, x, y), `${q.id} ${o.text}`).toBe(o.id === q.answer);
      if (o.id === q.answer) expect(ls.filter((l) => l.a * x + l.b * y === l.r).length + Number(x === 0) + Number(y === 0)).toBeGreaterThanOrEqual(2);
    }
  }));

  it('slack and surplus are told apart', () => each('T12.slack-or-surplus-of-a-plan', (q) => {
    const [, a, b, s, r] = /limit (\d+)x \+ (\d+)y ([≤≥]) ([\d,]+)/.exec(q.prompt.text)!;
    const used = Number(a) * cap(q, /plan is ([\d,]+)/) + Number(b) * cap(q, /plan is [\d,]+ \w+ and ([\d,]+)/);
    expect(answerOf(q)).toBe(`It has a ${s === '≤' ? 'slack' : 'surplus'} of ${Math.abs(used - n(r))} hours`);
    expect(s === '≤' ? used < n(r) : used > n(r)).toBe(true);
  }));

  it('a redundant limit changes no allowed plan, and only one is redundant', () => {
    let none = 0;
    each('T12.limit-that-never-bites', (q) => {
      const ls = limits(q);
      const area = (k: number) => {
        let c = 0;
        for (let x = 0; x <= 500; x += 1) {
          const y = Math.min(...ls.filter((_, i) => i !== k).map((l) => (l.b === 0 ? (l.a * x <= l.r ? 1e6 : -1) : (l.r - l.a * x) / l.b)));
          if (y >= 0) c += y + 1;
        }
        return c;
      };
      const idle = ls.map((_, i) => i).filter((i) => Math.abs(area(i) - area(-1)) < 1e-6);
      expect(idle.length, q.id).toBeLessThanOrEqual(1);
      if (idle.length === 0) none += 1;
      expect(answerOf(q)).toContain(idle.length === 0 ? 'None' : names(q)[idle[0]!]!);
    });
    expect(none).toBeGreaterThan(40);
    expect(none).toBeLessThan(120);
  });

  it('the special case is the one a search finds, and each comes up', () => {
    const seen: Record<string, number> = {};
    each('T12.what-the-graph-will-show', (q) => {
      const [ls, z] = [limits(q), worths(q)];
      const [a, b] = [grid(ls, z, 'max', 700), grid(ls, z, 'max', 1400)];
      let kind = 'Exactly one';
      if (a.v === -Infinity) kind = 'No plan';
      else if (b.v > a.v + 1e-6) kind = 'Z can be raised';
      else {
        const equal = Array.from({ length: 701 }, (_, x) => { const g = grid([...ls, { a: 1, b: 0, s: '≤', r: x }, { a: 1, b: 0, s: '≥', r: x }], z, 'max'); return g.v; }).filter((v) => Math.abs(v - a.v) < 1e-6);
        if (equal.length > 1) kind = 'Many plans';
      }
      expect(answerOf(q).startsWith(kind), `${q.id}: ${kind}`).toBe(true);
      seen[kind] = (seen[kind] ?? 0) + 1;
    });
    expect(Object.keys(seen)).toHaveLength(4);
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(30);
  });

  it('the slope keeps the total the same', () => each('T12.slope-of-the-profit-line', (q) => {
    const [c, d] = rs(q) as [number, number];
    const value = (s: string) => { const [p, r = '1'] = s.replace('−', '-').split('/') as [string, string?]; return Number(p) / Number(r); };
    expect(c + d * value(answerOf(q))).toBeCloseTo(0, 9);
    expect(new Set(q.options.map((o) => value(o.text))).size).toBe(4);
  }));

  it('the model of a blend takes one content from both kinds', () => each('T12.model-of-a-blend', (q) => {
    const [one, two, need] = q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => n(c)));
    const m = /^Minimise (\d*)x \+ (\d*)y, with (\d*)x \+ (\d*)y ≥ (\d+) and (\d*)x \+ (\d*)y ≥ (\d+)$/.exec(answerOf(q))!.slice(1).map((v) => (v === '' ? 1 : Number(v)));
    expect(m).toEqual([one![2], two![2], one![0], two![0], need![0], one![1], two![1], need![1]]);
  }));

  it('the reading of a result has at least twelve cases', () => {
    const seen = new Set<string>();
    each('T12.reading-a-result', (q) => seen.add(q.prompt.text));
    expect(seen.size).toBeGreaterThanOrEqual(12);
  });
});
