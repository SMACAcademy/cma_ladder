import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T13.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T13';
import { answerOf, build, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** Fractions as plain numbers, read apart from the generators' own reader. */
const f = (s: string | undefined) => {
  const [a, b = '1'] = (s ?? '').replace('−', '-').replace(/,/g, '').split('/');
  return Number(a) / Number(b);
};
const rowsOf = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const heads = (q: McqQuestion) => q.prompt.tables![0]!.head;
const body = (q: McqQuestion) => rowsOf(q).filter((r) => r[0] !== 'Zj − Cj');
const index = (q: McqQuestion) => rowsOf(q).find((r) => r[0] === 'Zj − Cj')!.slice(2).map(f);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

/** The programme in the prompt: contributions, then [takes…, sense, right side]. */
function programme(q: McqQuestion) {
  const xs = ['x₁', 'x₂', 'x₃'];
  const read = (s: string) => xs.map((x) => { const m = new RegExp(`(\\d*)${x}`).exec(s); return m ? Number(m[1] || 1) : 0; });
  const lines = q.prompt.text.split('\n');
  const k = xs.filter((x) => lines.some((l) => l.startsWith('Maximise') && l.includes(x))).length;
  const c = read(lines.find((l) => l.startsWith('Maximise'))!).slice(0, k);
  const ls = lines.flatMap((l) => { const m = /^(\d*x.*) (≤|≥) ([\d,]+)/.exec(l); return m && !l.startsWith('x₁, ') ? [{ a: read(m[1]!).slice(0, k), s: m[2]!, b: n(m[3]) }] : []; });
  return { c, ls };
}
/** Highest c·x with A x ≤ b, x ≥ 0, for any number of variables and two or three limits: every pair or triple of basic columns. */
function highest(c: number[], ls: { a: number[]; b: number }[]): number {
  const m = ls.length;
  const cols = [...c.map((_, j) => ls.map((l) => l.a[j]!)), ...ls.map((_, i) => ls.map((__, r) => (r === i ? 1 : 0)))];
  const worth = [...c, ...ls.map(() => 0)];
  let best = 0;
  const pick = (start: number, set: number[]) => {
    if (set.length === m) {
      // Gauss-Jordan on the chosen columns.
      const a = ls.map((l, r) => [...set.map((j) => cols[j]![r]!), l.b]);
      for (let p = 0; p < m; p++) {
        const r = a.findIndex((row, i) => i >= p && Math.abs(row[p]!) > 1e-9);
        if (r < 0) return;
        [a[p], a[r]] = [a[r]!, a[p]!];
        a[p] = a[p]!.map((v) => v / a[p]![p]!);
        for (let i = 0; i < m; i++) if (i !== p) { const k = a[i]![p]!; a[i] = a[i]!.map((v, j) => v - k * a[p]![j]!); }
      }
      const x = a.map((row) => row[m]!);
      if (x.every((v) => v >= -1e-9)) best = Math.max(best, set.reduce((s, j, i) => s + worth[j]! * x[i]!, 0));
      return;
    }
    for (let j = start; j < cols.length; j++) pick(j + 1, [...set, j]);
  };
  pick(0, []);
  return best;
}
const ask = (q: McqQuestion, re: RegExp) => re.exec(q.prompt.text)!.slice(1);
const columnOf = (q: McqQuestion, name: string) => heads(q).indexOf(name);
const cj = (q: McqQuestion, name: string) => Number(new RegExp(`${name} ₹ (\\d+)`).exec(q.prompt.text)?.[1] ?? 0);
const slackOf = (q: McqQuestion, hours: string) => new RegExp(`${hours} \\((s.)\\)`).exec(q.prompt.text)![1]!;

describe('T13 the simplex method and the dual: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'T13.rise-of-z-in-one-turn': (q) => {
        const ix = index(q).slice(0, -1);
        const j = ix.indexOf(Math.min(...ix));
        const rs = body(q).filter((r) => f(r[2 + j]) > 0).map((r) => f(r.at(-1)) / f(r[2 + j]));
        return -ix[j]! * Math.min(...rs);
      },
      'T13.new-quantity-of-another-row': (q) => {
        const [out, own] = ask(q, /and (\S+) leaves.*row of (\S+)\?/);
        const [a, b] = [out, own].map((v) => rowsOf(q).find((r) => r[0] === v)!.slice(1).map(f));
        return b![1]! - (a![1]! / a![0]!) * b![0]!;
      },
      'T13.best-contribution-of-three-products': (q) => { const p = programme(q); return highest(p.c, p.ls); },
      'T13.lowest-cost-through-the-dual': (q) => {
        // Every mix of at most two materials that meets both needs.
        const need = ask(q, /at least ([\d,]+) units of \w+ and ([\d,]+) of/).map((v) => n(v));
        const m = rowsOf(q).map((r) => r.slice(1).map((c) => n(c)));
        let low = Infinity;
        m.forEach(([a, b, c], i) => {
          low = Math.min(low, c! * Math.max(need[0]! / a!, need[1]! / b!));
          m.slice(i + 1).forEach(([d, e, g]) => {
            const det = a! * e! - d! * b!;
            if (det === 0) return;
            const [u, v] = [(need[0]! * e! - d! * need[1]!) / det, (a! * need[1]! - b! * need[0]!) / det];
            if (u >= -1e-9 && v >= -1e-9) low = Math.min(low, c! * u + g! * v);
          });
        });
        return low;
      },
      'T13.worth-of-one-more-hour': (q) => index(q)[columnOf(q, slackOf(q, ask(q, /one more of the (.*) raise/)[0]!)) - 2]!,
      'T13.gain-from-extra-hours': (q) => {
        const [k, hours, fee] = ask(q, /get (\d+) more (.*?) if it pays ₹ (\d+)/);
        const j = columnOf(q, slackOf(q, hours!));
        // The quantities after the extra hours, valued one by one, prove both the price and its range.
        const after = body(q).map((r) => f(r.at(-1)) + Number(k) * f(r[j]));
        expect(Math.min(...after)).toBeGreaterThanOrEqual(-1e-9);
        return body(q).reduce((s, r, i) => s + f(r[1]) * (after[i]! - f(r.at(-1))), 0) - Number(k) * Number(fee);
      },
      'T13.how-far-the-hours-may-rise': (q) => {
        const j = columnOf(q, `s${['₁', '₂', '₃'][Number(ask(q, /present limit (\d)/)[0]) - 1]}`);
        let k = 0;
        while (body(q).every((r) => f(r.at(-1)) + (k + 1) * f(r[j]) >= -1e-9)) k += 1;
        return k;
      },
    },
  });
  intermediateChecks(templates, pack);

  const each = (id: string, g: (q: McqQuestion) => void) => { for (let s = 1; s <= 300; s++) g(build<McqQuestion>(templates, id, s)); };

  it('printed tables hold together: index row, Z, and one column for each basic variable', () => {
    for (const id of ['T13.variable-that-enters', 'T13.rise-of-z-in-one-turn', 'T13.plan-in-the-last-table', 'T13.what-a-table-says', 'T13.how-far-the-hours-may-rise', 'T13.test-of-a-new-product']) {
      each(id, (q) => {
        body(q).forEach((r, i) => {
          const j = columnOf(q, r[0]!);
          expect(body(q).map((x) => f(x[j]))).toEqual(body(q).map((_, k) => (k === i ? 1 : 0)));
          expect(near(index(q)[j - 2]!, 0)).toBe(true);
          expect(f(r.at(-1))).toBeGreaterThan(0);
        });
        const z = body(q).reduce((s, r) => s + f(r[1]) * f(r.at(-1)), 0);
        expect(near(z, index(q).at(-1)!), q.id).toBe(true);
      });
    }
  });

  it('extra variables fit the sign', () => each('T13.extra-variable-for-a-limit', (q) => {
    const sign = /x₂ (≤|≥|=)/.exec(q.prompt.text)![1]!;
    expect(answerOf(q)).toMatch({ '≤': /x₂ \+ s₁ = /, '≥': /x₂ − s₁ \+ A₁ = /, '=': /x₂ \+ A₁ = / }[sign]!);
  }));

  it('index figure, entering and leaving variable, worked again', () => {
    each('T13.index-figure-of-a-column', (q) => {
      const name = ask(q, /column (\S+)\?/)[0]!;
      const z = body(q).reduce((s, r) => s + f(r[1]) * f(r[columnOf(q, name)]), 0);
      expect(near(f(answerOf(q)), z - cj(q, name)), q.id).toBe(true);
    });
    each('T13.variable-that-enters', (q) => {
      const ix = index(q).slice(0, -1);
      const own = ix[columnOf(q, answerOf(q)) - 2]!;
      expect(own).toBeLessThan(0);
      expect(ix.filter((v) => v <= own)).toHaveLength(1);
    });
    each('T13.variable-that-leaves', (q) => {
      const r = rowsOf(q).find((x) => x[0] === answerOf(q))!;
      const units = f(r[2]) / f(r[1]);
      expect(units).toBeGreaterThan(0);
      for (const x of rowsOf(q)) expect(f(x[2]) - units * f(x[1])).toBeGreaterThanOrEqual(-1e-9);
    });
  });

  it('the new row belongs to the same equation as the old one', () => each('T13.new-row-of-the-entering-variable', (q) => {
    const [inn, out] = ask(q, /, (\S+) enters and (\S+) leaves/);
    const old = body(q).find((r) => r[0] === out)!;
    const now = answerOf(q).replace('; quantity ', ', ').split(', ').map(f);
    const k = f(old[columnOf(q, inn!)]);
    expect(k).toBeGreaterThan(0);
    now.forEach((v, i) => expect(near(v * k, f(old[2 + i])), q.id).toBe(true));
    expect(now[columnOf(q, inn!) - 2]).toBe(1);
    for (const r of body(q)) if (f(r[columnOf(q, inn!)]) > 0) expect(f(r.at(-1)) / f(r[columnOf(q, inn!)])).toBeGreaterThanOrEqual(f(old.at(-1)) / k - 1e-9);
  }));

  it('the plan after one turn keeps every limit and uses one up', () => each('T13.plan-after-the-first-turn', (q) => {
    const { c, ls } = programme(q);
    const at: Record<string, number> = Object.fromEntries(answerOf(q).split(', ').map((t) => { const [v, x] = t.split(' = '); return [v!, f(x)]; }));
    const x = ['x₁', 'x₂'].map((v) => at[v] ?? 0);
    expect(x[c.indexOf(Math.max(...c))]).toBeGreaterThan(0);
    expect(Math.min(...x)).toBe(0);
    const left = ls.map((l) => l.b - l.a[0]! * x[0]! - l.a[1]! * x[1]!);
    left.forEach((v, i) => expect(near(v, at[['s₁', 's₂', 's₃'][i]!] ?? 0), q.id).toBe(true));
    expect(left.filter((v) => near(v, 0))).toHaveLength(1);
  }));

  it('the last plan is worth Z', () => each('T13.plan-in-the-last-table', (q) => {
    const z = answerOf(q).split(', ').reduce((s, t) => { const [v, x] = t.split(' = '); return s + (v!.startsWith('x') ? cj(q, v!) : 0) * f(x); }, 0);
    expect(near(z, index(q).at(-1)!)).toBe(true);
    for (const t of answerOf(q).split(', ')) { const [v, x] = t.split(' = '); expect(body(q).find((r) => r[0] === v)!.at(-1)).toBe(x); }
  }));

  it('the dual that is written down has the same best value as the given problem', () => {
    each('T13.dual-with-a-mixed-sign', (q) => {
      const { c, ls } = programme(q);
      const k = (s: string) => [1, 2].map((i) => { const m = new RegExp(`([+−]? ?)(\\d*)y${'₁₂'[i - 1]}`).exec(s)!; return (m[1]!.includes('−') ? -1 : 1) * Number(m[2] || 1); });
      const [, cost, one, two] = /^Minimise W = (.*), with (.*) and (.*)$/.exec(answerOf(q))!;
      const needs = [one!, two!].map((l) => ({ y: k(l.split(' ≥ ')[0]!), r: n(l.split(' ≥ ')[1]) }));
      ls.forEach((l, i) => {
        const s = l.s === '≥' ? -1 : 1;
        expect(k(cost!)[i]).toBe(s * l.b);
        needs.forEach((d, j) => { expect(d.y[i]).toBe(s * l.a[j]!); expect(d.r).toBe(c[j]); });
      });
    });
    each('T13.limit-of-the-dual', (q) => {
      const { c, ls } = programme(q);
      const j = ['x₁', 'x₂', 'x₃'].indexOf(ask(q, /product (\S+)\?/)[0]!);
      const want = ls.map((l, i) => `${l.a[j] === 1 ? '' : l.a[j]}y${'₁₂₃'[i]}`).join(' + ');
      expect(answerOf(q)).toBe(`${want} ≥ ${c[j]}`);
    });
    each('T13.objective-of-the-dual', (q) => expect(answerOf(q)).toBe(`Minimise W = ${programme(q).ls.map((l, i) => `${l.b}y${'₁₂₃'[i]}`).join(' + ')}`));
  });

  it('a new product is judged as a full solution would judge it', () => {
    let yes = 0;
    each('T13.test-of-a-new-product', (q) => {
      const [a, b, c] = ask(q, /take (\d+) of the .*? and (\d+) of the .*?contribute ₹ (\d+)/).map(Number) as [number, number, number];
      // One unit of x₃ takes a and b hours: the quantities change along the columns of the slacks.
      const change = Math.round((body(q).reduce((s, r) => s - f(r[1]) * (a * f(r[columnOf(q, 's₁')]) + b * f(r[columnOf(q, 's₂')])), 0) + c) * 1e6) / 1e6;
      expect(answerOf(q)).toBe(change > 0 ? `Yes: each unit would raise Z by ₹ ${change}` : `No: each unit would lower Z by ₹ ${-change}`);
      yes += Number(change > 0);
    });
    expect(yes).toBeGreaterThan(90);
    expect(yes).toBeLessThan(210);
  });

  it('all four cases of a table come up', () => {
    const seen: Record<string, number> = {};
    each('T13.what-a-table-says', (q) => { seen[answerOf(q)] = (seen[answerOf(q)] ?? 0) + 1; });
    expect(Object.keys(seen)).toHaveLength(4);
    expect(Math.min(...Object.values(seen)), JSON.stringify(seen)).toBeGreaterThan(40);
  });

  /** Costs and needs of a least cost problem, read apart from the generators' own reader. */
  const feed = (q: McqQuestion) => {
    const lines = q.prompt.text.split('\n');
    const two = (l: string) => ['x₁', 'x₂'].map((x) => { const m = new RegExp(`(\\d*)${x}`).exec(l); return m ? Number(m[1] || 1) : 0; }) as [number, number];
    const cost = two(lines.find((l) => l.startsWith('Minimise C'))!);
    const needs = lines.flatMap((l) => { const m = /^(\d*x₁ \+ \d*x₂) (≤|≥|=) ([\d,]+)$/.exec(l); return m ? [{ a: two(m[1]!), s: m[2]!, b: n(m[3]) }] : []; });
    return { cost, needs };
  };

  it('a table that prints an index row says which difference it is', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) each(t.id, (q) => {
      if (!(q.prompt.tables ?? []).some((x) => x.rows.some((r) => r[0] === 'Zj − Cj'))) return;
      expect([q.prompt.text, ...(q.conventions ?? [])].join(' '), q.id).toMatch(/Zj − Cj/);
    });
  });

  it('the product that stays out is named as in the problem', () => each('T13.best-contribution-of-three-products', (q) => {
    const { c, ls } = programme(q);
    const out = ['x₁', 'x₂', 'x₃'].indexOf(/(x.) stays out/.exec(q.explanation)![1]!);
    // Without it, nothing is lost.
    expect(near(highest(c.map((v, j) => (j === out ? 0 : v)), ls), n(answerOf(q))), q.id).toBe(true);
  }));

  it('big M: the index of a column is what a very large penalty gives', () => each('T13.index-with-a-penalty', (q) => {
    const { cost, needs } = feed(q);
    const j = ['x₁', 'x₂'].indexOf(ask(q, /column (\S+) in the first/)[0]!);
    const M = 1e6;
    const zj = needs.reduce((s, l) => s + (l.s === '≤' ? 0 : -M * l.a[j]!), 0);
    const [, k, rest] = /^−(\d*)M \+ (\d+)$/.exec(answerOf(q))!;
    expect(-Number(k || 1) * M + Number(rest), q.id).toBe(zj + cost[j]!);
  }));

  it('big M: the first turn goes by the numbers of M, and the plan stays above nil', () => {
    let dear = 0;
    each('T13.first-turn-with-big-m', (q) => {
      const { cost, needs } = feed(q);
      const m = [0, 1].map((j) => needs.reduce((s, l) => s + l.a[j]!, 0));
      const j = m[0]! > m[1]! ? 0 : 1;
      expect(m[0]).not.toBe(m[1]);
      const r = needs.map((l) => l.b / l.a[j]!);
      expect(r[0]).not.toBe(r[1]);
      expect(answerOf(q)).toBe(`x${'₁₂'[j]} enters, A${'₁₂'[r[0]! < r[1]! ? 0 : 1]} leaves`);
      dear += Number(cost[j]! > cost[1 - j]!);
    });
    expect(dear).toBeGreaterThan(200);
  });

  it('the advice from a last table has at least twelve cases', () => {
    const seen = new Set<string>();
    each('T13.advice-from-a-last-table', (q) => seen.add(q.prompt.text));
    expect(seen.size).toBeGreaterThanOrEqual(12);
  });
});
