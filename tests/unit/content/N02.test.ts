import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N02.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N02';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { aimIn, bestOf, cornersOf, figuresOf, printedOnes, rowsIn, uses, type Row } from './N01.kit';
import { M, faultsOf, gridIn, indexAt, solveAgain, totalOf, value } from './N02.kit';

const text = (q: McqQuestion) => q.prompt.text;
const num = (s: string) => Number(s.replace(/,/g, ''));
const read = (q: McqQuestion, re: RegExp) => num(re.exec(text(q))![1]!);
const X3 = ['x₁', 'x₂', 'x₃'];
const SUB = ['₁', '₂', '₃'];
const one = (q: McqQuestion, fits: (s: string) => boolean): string => {
  const found = q.options.filter((o) => fits(o.text));
  expect(found, `${q.id}: ${text(q)}`).toHaveLength(1);
  return found[0]!.text;
};
/** The problem printed in x₁, x₂ and perhaps x₃. */
const model = (q: McqQuestion) => {
  const names = X3.slice(0, text(q).includes('x₃') ? 3 : 2);
  const rows = rowsIn(text(q).split('subject to')[1]!, names).filter((r) => r.rhs !== 0);
  return { ...aimIn(text(q), names), rows, names };
};
const best = (q: McqQuestion) => { const m = model(q); const b = bestOf(m.rows, m.worth, m.aim); expect(b.at).toHaveLength(1); return b.value; };
/** The first table by hand: basis, costs with M, and the last row. */
const first = (q: McqQuestion) => {
  const m = model(q);
  const cb = m.rows.map((r) => (r.sense === '<=' ? 0 : m.aim === 'max' ? -M : M));
  return { ...m, cb, index: m.worth.map((c, j) => c - m.rows.reduce((s, r, i) => s + cb[i]! * r.takes[j]!, 0)), z: m.rows.reduce((s, r, i) => s + cb[i]! * r.rhs, 0) };
};

describe('N02 the simplex method and special cases: templates', () => {
  templateSuite(templates, {
    atLeast: 28,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N02.columns-of-the-first-table': (q) => { const [n, a, b, c] = [...text(q).matchAll(/(\d+)/g)].map((m) => Number(m[1])) as [number, number, number, number]; return n + a + b + b + c; },
      'N02.line-with-a-negative-right-side': (q) => {
        const m = /is (.+) ([≤≥]) −(\d+)\./.exec(text(q))!;
        const given = figuresOf(m[1]!, ['x₁', 'x₂']);
        const r = Number(m[3]);
        return one(q, (s) => {
          const e = /^(.+) = (−?\d+)$/.exec(s)!;
          if (e[2]!.startsWith('−')) return false;
          const f = figuresOf(e[1]!, ['x₁', 'x₂']);
          const extra = /([+−]) s/.exec(e[1]!)![1] === '+' ? 1 : -1;
          // For plans on a grid: the slack that the line leaves is nil or more just when the given limit is kept.
          const same = [...Array(144).keys()].every((k) => { const x = [k % 12, Math.floor(k / 12) * 6]; const kept = m[2] === '≤' ? uses(given, x) <= -r : uses(given, x) >= -r; return kept === extra * (Number(e[2]) - uses(f, x)) >= 0; });
          return same && /A/.test(s) === (extra < 0);
        });
      },
      'N02.objective-with-penalties': (q) => {
        const m = model(q);
        return one(q, (s) => {
          const ok = X3.slice(0, 2).every((x, j) => figuresOf(s.split(' = ')[1]!, [x])[0] === m.worth[j]);
          const signs = m.rows.map((r, i) => new RegExp(`([+−]) M?A${SUB[i]}`).exec(s)?.[0] ?? '');
          return ok && m.rows.every((r, i) => (r.sense === '<=' ? signs[i] === '' : signs[i] === `${m.aim === 'max' ? '−' : '+'} MA${SUB[i]}`)) && !/Ms/.test(s);
        });
      },
      'N02.first-basis': (q) => model(q).rows.map((r, i) => `${r.sense === '<=' ? 's' : 'A'}${SUB[i]}`).join(', '),
      'N02.worth-behind-an-index-figure': (q) => { const g = gridIn(q); const j = g.names.indexOf(/contribution of (\S+) is/.exec(text(q))![1]!); return g.index[j]! + g.rows.reduce((s, r, i) => s + g.cb[i]! * r[j]!, 0); },
      'N02.quantity-behind-the-total': (q) => {
        const g = gridIn(q);
        const r = g.rhs.findIndex(Number.isNaN);
        const known = g.rhs.reduce((s, v, i) => (i === r ? s : s + v * g.cb[i]!), 0);
        expect(text(q)).toContain(`units of ${g.basis[r]} `);
        return (g.z - known) / g.cb[r]!;
      },
      'N02.hours-behind-a-last-table': (q) => {
        const g = gridIn(q);
        const qty = (n: string) => (g.basis.includes(n) ? g.rhs[g.basis.indexOf(n)]! : 0);
        return qty('x₁') * read(q, /x₁ takes (\d+)/) + qty('x₂') * read(q, /x₂ takes (\d+)/) + qty(`s${SUB[read(q, /in department (\d)/) - 1]}`);
      },
      'N02.wrong-figure-in-the-last-row': (q) => {
        const g = gridIn(q);
        const off = g.names.filter((_, j) => Math.abs(indexAt(g, j) - g.index[j]!) > 1e-9);
        expect(off).toHaveLength(1);
        return one(q, (s) => { const m = /^(\S+): it should be (.+)$/.exec(s)!; return m[1] === off[0] && Math.abs(value(m[2]!) - indexAt(g, g.names.indexOf(off[0]!))) < 1e-9; });
      },
      'N02.next-turn': (q) => {
        const g = gridIn(q);
        const col = g.index.indexOf(Math.max(...g.index));
        expect(g.index[col]).toBeGreaterThan(0);
        const units = Math.min(...g.rows.map((r, i) => (r[col]! > 0 ? g.rhs[i]! / r[col]! : Infinity)));
        const out = g.rows.findIndex((r, i) => Math.abs(g.rhs[i]! - r[col]! * units) < 1e-9);
        return `${g.names[col]} enters, ${g.basis[out]} leaves`;
      },
      'N02.highest-z-from-a-middle-table': (q) => { const g = gridIn(q); expect(Math.max(...g.index)).toBeGreaterThan(0); return solveAgain(g).value; },
      'N02.first-index-of-a-material': (q) => { const f = first(q); const j = X3.indexOf(/Zj of (x.) in/.exec(text(q))![1]!); return one(q, (s) => Math.abs(value(s) - f.index[j]!) < 1e-6); },
      'N02.first-total-in-m': (q) => { const f = first(q); return one(q, (s) => value(s) === f.z); },
      'N02.lowest-cost-with-an-equation': best,
      'N02.entering-with-m-in-a-maximum': (q) => { const f = first(q); const j = f.index.indexOf(Math.max(...f.index)); return one(q, (s) => { const m = /^(\S+), with (.+)$/.exec(s)!; return m[1] === X3[j] && Math.abs(value(m[2]!) - f.index[j]!) < 1e-6; }); },
      'N02.highest-z-with-an-equation': best,
      'N02.what-the-table-shows': (q) => {
        const g = gridIn(q);
        const index = g.names.map((_, j) => indexAt(g, j));
        if (g.basis.some((b, i) => b.startsWith('A') && g.rhs[i]! > 0)) { expect(Math.max(...index)).toBeLessThanOrEqual(1e-6); return 'No plan keeps all limits'; }
        const up = index.findIndex((v) => v > 1e-6);
        if (up >= 0) { expect(g.rows.every((r) => r[up]! <= 0)).toBe(true); return 'Z can rise without end'; }
        return solveAgain(g).at.length > 1 || index.filter((v) => Math.abs(v) < 1e-9).length > g.basis.length ? 'There are many best plans' : 'There is one best plan';
      },
      'N02.most-that-can-be-promised': (q) => {
        const g = gridIn(q);
        const takes = figuresOf(/where (.+) ≥/.exec(text(q))![1]!, ['x₁', 'x₂']);
        const qty = ['x₁', 'x₂'].map((n) => (g.basis.includes(n) ? g.rhs[g.basis.indexOf(n)]! : 0));
        // The most of the promise over all plans under the same hours: rows of the table without the promise.
        const hours: Row[] = g.rows.flatMap((r, i) => (g.basis[i]!.startsWith('A') ? [] : [{ takes: r, sense: '=' as const, rhs: g.rhs[i]! }]));
        const worth = g.names.map((n) => (n === 'x₁' ? takes[0]! : n === 'x₂' ? takes[1]! : 0));
        const slack = g.names.indexOf('s₃');
        const free = hours.map((h) => ({ ...h, takes: h.takes.filter((_, j) => j !== slack) }));
        const top = bestOf(free, worth.filter((_, j) => j !== slack), 'max').value;
        expect(uses(takes, qty)).toBeCloseTo(top, 6);
        return top;
      },
      'N02.plan-on-the-open-side': (q) => {
        const g = gridIn(q);
        const m = /large is (\S+) when (\d+) units of (\S+) have/.exec(text(q))!;
        const [r, j, k] = [g.basis.indexOf(m[1]!), g.names.indexOf(m[3]!), Number(m[2])];
        expect(indexAt(g, j)).toBeGreaterThan(0);
        expect(g.rows.every((row) => row[j]! <= 0)).toBe(true);
        return g.rhs[r]! - g.rows[r]![j]! * k;
      },
      'N02.other-best-plan': (q) => {
        const g = gridIn(q);
        const all = solveAgain(g);
        expect(all.at).toHaveLength(2);
        expect(all.value).toBeCloseTo(totalOf(g), 6);
        const j = g.names.findIndex((n, k) => !g.basis.includes(n) && Math.abs(indexAt(g, k)) < 1e-9);
        return Math.max(...all.at.map((p) => p[j]!));
      },
      'N02.mixture-of-two-best-plans': (q) => {
        const [P, Q] = [...text(q).matchAll(/Plan [PQ]: \(([\d,]+), ([\d,]+), ([\d,]+)\)/g)].map((m) => [1, 2, 3].map((i) => num(m[i]!))) as [number[], number[]];
        const want = read(q, /exactly ([\d,]+) units/);
        const t = want / Q[2]!;
        expect(t > 0 && t < 1).toBe(true);
        return (1 - t) * P[1]! + t * Q[1]!;
      },
      'N02.tie-of-two-rows': (q) => {
        const g = gridIn(q);
        const j = g.names.indexOf(/table, (\S+) enters/.exec(text(q))![1]!);
        expect(g.index[j]).toBe(Math.max(...g.index));
        const units = Math.min(...g.rows.map((r, i) => g.rhs[i]! / r[j]!));
        const nil = g.basis.filter((_, i) => Math.abs(g.rhs[i]! - g.rows[i]![j]! * units) < 1e-9);
        expect(nil).toHaveLength(2);
        const out = /and (\S+) is chosen/.exec(text(q))![1]!;
        expect(nil).toContain(out);
        return `${nil.find((n) => n !== out)} stays in the basis at nil`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('every printed table is whole, and none is wider than seven columns', () => {
    for (const t of templates) for (let seed = 1; seed <= 120; seed++) {
      const q = build<McqQuestion>(templates, t.id, seed);
      expect([q.prompt.text, q.explanation, ...(q.working ?? []).map((w) => w.text)].join('\n'), q.id).not.toMatch(/[×÷+−] −\d/);
      if (!q.prompt.tables?.[0]?.head[0]?.startsWith('Basis')) continue;
      expect(q.prompt.tables[0].head.length).toBeLessThanOrEqual(7);
      const g = gridIn(q);
      const faults = faultsOf(g).filter((f) => !/NaN/.test(f));
      expect(faults.length, `${q.id}: ${faults.join('; ')}`).toBe(t.id === 'N02.wrong-figure-in-the-last-row' ? 1 : 0);
    }
  });

  it('what the table shows: all four ends come up, about equally often', () => {
    const seen: Record<string, number> = {};
    for (let seed = 1; seed <= 200; seed++) { const q = build<McqQuestion>(templates, 'N02.what-the-table-shows', seed); const a = answerOf(q); seen[a] = (seen[a] ?? 0) + 1; }
    expect(Object.keys(seen)).toHaveLength(4);
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(25);
  });

  it('cheapest and best plans: the corners of the printed problem agree, and there is a region', () => {
    for (const id of ['N02.lowest-cost-with-an-equation', 'N02.highest-z-with-an-equation']) for (let seed = 1; seed <= 60; seed++) {
      const m = model(build<McqQuestion>(templates, id, seed));
      expect(m.rows).toHaveLength(2);
      expect(cornersOf(m.rows).length).toBeGreaterThan(0);
    }
  });

  it('no factor 1 before an unknown, and no plural after a single one', () => {
    for (const t of templates) for (let seed = 1; seed <= 150; seed++) expect(printedOnes(build<McqQuestion>(templates, t.id, seed)), `${t.id} ${seed}`).toEqual([]);
  });

  it('a tie of two rows: each of the three slacks is the one that stays at nil, about equally often', () => {
    const seen: Record<string, number> = {};
    for (let seed = 1; seed <= 200; seed++) { const a = answerOf(build<McqQuestion>(templates, 'N02.tie-of-two-rows', seed)); seen[a] = (seen[a] ?? 0) + 1; }
    expect(Object.keys(seen)).toHaveLength(3);
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(40);
  });
});
