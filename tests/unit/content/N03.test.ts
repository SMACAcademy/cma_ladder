import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N03.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N03';
import { build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { aimIn, bestOf, cornersOf, figuresOf, printedOnes, rowsIn, uses, type Row } from './N01.kit';
import { behind, faultsOf, gridIn, type Grid } from './N02.kit';

const text = (q: McqQuestion) => q.prompt.text;
const num = (s: string) => Number(s.replace(/[₹,\s]/g, '').replace('−', '-'));
const read = (q: McqQuestion, re: RegExp) => num(re.exec(text(q))![1]!);
const X3 = ['x₁', 'x₂', 'x₃'];
const Y3 = ['y₁', 'y₂', 'y₃'];
const S3 = ['s₁', 's₂', 's₃'];
const SENSE: Record<string, Row['sense']> = { '≤': '<=', '≥': '>=', '=': '=' };
const one = (q: McqQuestion, fits: (s: string) => boolean): string => {
  const found = q.options.filter((o) => fits(o.text));
  expect(found, `${q.id}: ${text(q)}`).toHaveLength(1);
  return found[0]!.text;
};
const model = (t: string) => {
  const names = X3.slice(0, t.includes('x₃') ? 3 : 2);
  const rows = rowsIn(t.split('subject to')[1]!.split('\n\n')[0]!, names).filter((r) => r.rhs !== 0);
  return { ...aimIn(t, names), rows, names };
};
/** The best Z when right sides move: rows of the table are equations, and a unit of slack is a column of them. */
const after = (g: Grid, moves: Record<string, number>, aim: 'max' | 'min' = 'max', worth = g.cj): number => {
  const { rows } = behind(g);
  const moved = rows.map((r) => ({ ...r, rhs: r.rhs + Object.entries(moves).reduce((s, [name, by]) => s + by * r.takes[g.names.indexOf(name)]!, 0) }));
  return bestOf(moved, worth, aim).value;
};
/** The slack that the conventions give to a department. */
const slackOf = (q: McqQuestion, dept: string) => S3[(/slacks of the (.+?) hours/.exec(q.conventions.join(' '))![1]!).replace(/ and /g, ', ').split(', ').map((s) => s.replace('the ', '')).indexOf(dept)]!;
const EPS = 0.01;
const slope = (g: Grid, s: string, at = 0) => (after(g, { [s]: at + EPS }) - after(g, { [s]: at })) / EPS;
/** The best Z of a printed model with a changed right side for the department. */
const withHours = (q: McqQuestion, dept: string, by: number) => {
  const m = model(text(q));
  const i = [...text(q).matchAll(/\((\S+) hours\)/g)].findIndex((h) => h[1] === dept);
  expect(i).toBeGreaterThanOrEqual(0);
  return bestOf(m.rows.map((r, k) => (k === i ? { ...r, rhs: r.rhs + by } : r)), m.worth, 'max').value;
};
/** All limits in the welcome direction, so that prices are nil or more. */
const turned = (q: McqQuestion) => { const m = model(text(q)); const bad = m.aim === 'max' ? '>=' : '<='; return { ...m, rows: m.rows.map((r) => (r.sense === bad ? { takes: r.takes.map((k) => -k), sense: (bad === '>=' ? '<=' : '>=') as Row['sense'], rhs: -r.rhs } : r)) }; };

describe('N03 duality and sensitivity: templates', () => {
  templateSuite(templates, {
    atLeast: 28,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N03.objective-of-a-mixed-dual': (q) => {
        const m = turned(q);
        return one(q, (s) => s.startsWith(m.aim === 'max' ? 'Minimise' : 'Maximise') && figuresOf(s.split(' = ')[1]!, Y3).join() === m.rows.map((r) => r.rhs).join());
      },
      'N03.signs-of-the-prices': (q) => {
        const m = model(text(q));
        const good = m.aim === 'max' ? '<=' : '>=';
        return m.rows.map((r, i) => `${Y3[i]} ${r.sense === '=' ? 'free' : r.sense === good ? '≥ 0' : '≤ 0'}`).join(', ');
      },
      'N03.limit-for-a-variable': (q) => {
        const m = model(text(q));
        const x = /belongs to (x.)\?/.exec(text(q))![1]!;
        const j = X3.indexOf(x);
        const sense = text(q).includes(`and ${x} may`) ? '=' : m.aim === 'max' ? '>=' : '<=';
        return one(q, (s) => { const e = /^(.+) ([≤≥=]) (\d+)$/.exec(s)!; return SENSE[e[2]!] === sense && Number(e[3]) === m.worth[j] && figuresOf(e[1]!, Y3).join() === m.rows.map((r) => r.takes[j]).join(); });
      },
      'N03.price-from-the-plan': (q) => {
        const m = model(text(q));
        const i = read(q, /price of limit (\d)/) - 1;
        const z = (by: number) => bestOf(m.rows.map((r, k) => (k === i ? { ...r, rhs: r.rhs + by } : r)), m.worth, 'max');
        const plan = /x₁ = (\d+) and x₂ = (\d+)/.exec(text(q))!;
        expect(z(0).at.map((p) => p.map(Math.round))).toEqual([[Number(plan[1]), Number(plan[2])]]);
        return Math.round((z(EPS).value - z(0).value) / EPS);
      },
      'N03.product-the-prices-leave-out': (q) => {
        const y = [read(q, /hour is worth ₹ (\d+) and/), read(q, /hour ₹ (\d+)\. Which/)];
        const gaps = q.prompt.tables![0]!.rows.map((r) => uses([num(r[1]!), num(r[2]!)], y) - num(r[3]!));
        expect(gaps.filter((v) => v === 0)).toHaveLength(2);
        return `Product ${gaps.findIndex((v) => v > 0) + 1}`;
      },
      'N03.quantity-from-the-dual-table': (q) => {
        // The further cost of the dual when the right side of this product's line, its contribution, rises a little: the units made.
        const g = gridIn(q);
        const t = `t${['₁', '₂', '₃'][read(q, /units of product (\d)/) - 1]}`;
        return Math.round((after(g, { [t]: -EPS }, 'min') - after(g, {}, 'min')) / EPS);
      },
      'N03.one-more-unit-of-a-limit': (q) => {
        const g = gridIn(q);
        const dept = /one more (\S+) hour/.exec(text(q))?.[1];
        const v = Math.round(dept ? slope(g, slackOf(q, dept)) : (after(g, { 's₃': -EPS }) - after(g, {})) / EPS);
        return v === 0 ? 'Z stays as it is' : `Z ${v > 0 ? 'rises' : 'falls'} by ₹ ${Math.abs(v)}`;
      },
      'N03.z-from-two-results': (q) => {
        const [h1, h2, h3] = [...text(q).matchAll(/[Ww]ith (\d+)/g)].map((m) => Number(m[1])) as [number, number, number];
        const [z1, z2] = [...text(q).matchAll(/₹ ([\d,]+)/g)].map((m) => num(m[1]!)) as [number, number];
        return z2 + ((z2 - z1) / (h2 - h1)) * (h3 - h2);
      },
      'N03.cost-of-a-tighter-need': (q) => {
        const g = gridIn(q);
        const m = /needs for (\S+) \(at least ([\d,]+) units\) and (\S+) \(at least ([\d,]+) units\).+need for (\S+) rises to ([\d,]+)/.exec(text(q))!;
        const [s, from] = m[5] === m[1] ? ['s₁', m[2]!] : ['s₂', m[4]!];
        return after(g, { [s]: num(from) - num(m[6]!) }, 'min') - after(g, {}, 'min');
      },
      'N03.range-of-hours': (q) => {
        const g = gridIn(q);
        const m = /has ([\d,]+) (\S+) hours/.exec(text(q))!;
        const s = slackOf(q, m[2]!);
        const b = num(m[1]!);
        const y = slope(g, s);
        // Just inside both ends the price is the same, and just outside it is another one.
        const same = (d: number) => Math.abs(slope(g, s, d) - y) < 1e-3;
        return one(q, (o) => { const [lo, hi] = o.match(/[\d,]+/g)!.map((v) => num(v) - b) as [number, number]; return lo < hi && same(lo) && same(hi - EPS) && !same(hi) && !same(lo - EPS); });
      },
      'N03.quantity-after-a-change-of-hours': (q) => {
        const g = gridIn(q);
        const m = /firm (gets|loses) (\d+) (\S+) hours\. How many units of (\S+) /.exec(text(q))!;
        const s = slackOf(q, m[3]!);
        const by = (m[1] === 'gets' ? 1 : -1) * Number(m[2]);
        const rows = behind(g).rows.map((r) => ({ ...r, rhs: r.rhs + by * r.takes[g.names.indexOf(s)]! }));
        const best = bestOf(rows, g.cj, 'max');
        expect(best.at).toHaveLength(1);
        return best.at[0]![g.names.indexOf(m[4]!)]!;
      },
      'N03.gain-beyond-the-range': (q) => { const m = /have (\d+) more (\S+) hours/.exec(text(q))!; return withHours(q, m[2]!, Number(m[1])) - withHours(q, m[2]!, 0); },
      'N03.rise-for-a-product-left-out': (q) => {
        const g = gridIn(q);
        const j = g.names.indexOf(/leaves (\S+) out/.exec(text(q))![1]!);
        const best = (c: number) => after(g, {}, 'max', g.cj.map((v, k) => (k === j ? c : v)));
        const base = best(0);
        return Number(one(q, (s) => Math.abs(best(num(s)) - base) < 1e-6 && best(num(s) + 1) > base + 1e-6).replace(/[₹,\s]/g, ''));
      },
      'N03.range-of-a-contribution': (q) => {
        const g = gridIn(q);
        const j = g.names.indexOf(/contribution of (\S+) is/.exec(text(q))![1]!);
        const stays = (c: number) => { const cj = g.cj.map((v, k) => (k === j ? c : v)); return Math.abs(after(g, {}, 'max', cj) - g.rhs.reduce((z, v, i) => z + v * cj[g.names.indexOf(g.basis[i]!)]!, 0)) < 1e-6; };
        return one(q, (o) => { const [lo, hi] = o.match(/[\d,]+/g)!.map(num) as [number, number]; return stays(lo) && stays(hi) && !stays(lo - 0.5) && !stays(hi + 0.5); });
      },
      'N03.z-after-a-changed-contribution': (q) => {
        const g = gridIn(q);
        const m = /contribution of (\S+) (rises|falls) by ₹ (\d+)/.exec(text(q))!;
        return after(g, {}, 'max', g.cj.map((v, k) => (g.names[k] === m[1] ? v + (m[2] === 'rises' ? 1 : -1) * Number(m[3]) : v)));
      },
      'N03.highest-pay-for-an-hour': (q) => read(q, /wages of ₹ (\d+)/) + Math.round(slope(gridIn(q), slackOf(q, /further (\S+) hour/.exec(text(q))![1]!))),
      'N03.lowest-price-for-a-new-product': (q) => {
        const g = gridIn(q);
        const m = /take (\d+) (\S+), (\d+) (\S+) and (\d+) (\S+) hours/.exec(text(q))!;
        const takes = [1, 3, 5].map((k) => [slackOf(q, m[k + 1]!), -Number(m[k]) * EPS / 10] as const);
        return read(q, /cost is ₹ ([\d,]+)/) + Math.round((after(g, {}) - after(g, Object.fromEntries(takes))) / (EPS / 10));
      },
      'N03.gain-from-moving-hours': (q) => {
        const g = gridIn(q);
        const m = /moves (\d+) hours a week from (\S+) to (\S+)\./.exec(text(q))!;
        return after(g, { [slackOf(q, m[2]!)]: -Number(m[1]), [slackOf(q, m[3]!)]: Number(m[1]) }) - after(g, {});
      },
      'N03.overtime-worth-buying': (q) => {
        const m = /up to (\d+) further (\S+) hours at ₹ (\d+)/.exec(text(q))!;
        const net = Array.from({ length: Number(m[1]) + 1 }, (_, e) => withHours(q, m[2]!, e) - e * Number(m[3]));
        const top = Math.max(...net);
        expect(net.filter((v) => Math.abs(v - top) < 1e-6)).toHaveLength(1);
        return net.findIndex((v) => Math.abs(v - top) < 1e-6);
      },
      'N03.z-from-the-prices': (q) => q.prompt.tables![0]!.rows.reduce((z, r) => z + num(r[1]!.slice(2)) * num(r[2]!.replace('+', '')), 0),
      'N03.ceiling-from-trial-prices': (q) => {
        const m = model(text(q));
        const y = [read(q, /y₁ = ₹ (\d+)/), read(q, /y₂ = ₹ (\d+)/)];
        const x = [read(q, /x₁ = (\d+) and/), read(q, /x₂ = (\d+), and/)];
        m.worth.forEach((c, j) => expect(uses(m.rows.map((r) => r.takes[j]!), y)).toBeGreaterThanOrEqual(c));
        m.rows.forEach((r) => expect(uses(r.takes, x)).toBeLessThanOrEqual(r.rhs));
        const W = uses(m.rows.map((r) => r.rhs), y);
        const best = bestOf(m.rows, m.worth, 'max').value;
        expect(best).toBeLessThanOrEqual(W + 1e-6);
        expect(best).toBeGreaterThanOrEqual(uses(m.worth, x) - 1e-6);
        return W;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('every printed table is whole and the last one, and none is wider than seven columns', () => {
    for (const t of templates) for (let seed = 1; seed <= 120; seed++) {
      const q = build<McqQuestion>(templates, t.id, seed);
      expect([q.prompt.text, q.explanation, ...(q.working ?? []).map((w) => w.text)].join('\n'), q.id).not.toMatch(/[×÷+−] −\d/);
      if (!q.prompt.tables?.[0]?.head[0]?.startsWith('Basis')) continue;
      expect(q.prompt.tables[0].head.length).toBeLessThanOrEqual(7);
      const g = gridIn(q);
      expect(faultsOf(g), q.id).toEqual([]);
      const min = /N03\.(quantity-from-the-dual-table|cost-of-a-tighter-need)/.test(q.id);
      expect(g.index.every((v) => (min ? v >= 0 : v <= 0)), q.id).toBe(true);
    }
  });

  it('models printed with their last table have the same best plan', () => {
    for (const id of ['N03.gain-beyond-the-range', 'N03.overtime-worth-buying']) for (let seed = 1; seed <= 80; seed++) {
      const q = build<McqQuestion>(templates, id, seed);
      const [m, g] = [model(text(q)), gridIn(q)];
      expect(m.rows).toHaveLength(3);
      const best = bestOf(m.rows, m.worth, 'max');
      expect(best.at.length).toBe(1);
      expect(best.value).toBeCloseTo(g.z, 6);
      expect(cornersOf(m.rows).length).toBeGreaterThan(2);
    }
  });

  it('no factor 1 before an unknown, and no plural after a single one', () => {
    for (const t of templates) for (let seed = 1; seed <= 150; seed++) expect(printedOnes(build<McqQuestion>(templates, t.id, seed)), `${t.id} ${seed}`).toEqual([]);
  });

  it('beyond the range: the second price is nil in some questions and above nil in others', () => {
    for (const id of ['N03.gain-beyond-the-range', 'N03.overtime-worth-buying']) {
      let above = 0;
      for (let seed = 1; seed <= 100; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        const m = model(text(q));
        const [, first, last] = /(?:can have|offer up to) (\d+) (?:more|further) (\S+) hours/.exec(text(q))!;
        const i = [...text(q).matchAll(/\((\S+) hours\)/g)].findIndex((h) => h[1] === last);
        const z = (by: number) => bestOf(m.rows.map((r, k) => (k === i ? { ...r, rhs: r.rhs + by } : r)), m.worth, 'max').value;
        if (z(Number(first)) - z(Number(first) - 1) > 0.5) above += 1;
      }
      expect(above, id).toBeGreaterThan(30);
      expect(above, id).toBeLessThan(70);
    }
  });

  it('ranges run upwards in every option', () => {
    for (const id of ['N03.range-of-hours', 'N03.range-of-a-contribution']) for (let seed = 1; seed <= 150; seed++) for (const o of build<McqQuestion>(templates, id, seed).options) {
      const r = /From (?:₹ )?([\d,]+) to (?:₹ )?([\d,]+)/.exec(o.text);
      if (r) expect(num(r[1]!), o.text).toBeLessThan(num(r[2]!));
    }
  });

  it('price from the plan: no two limits run in the same direction', () => {
    for (let seed = 1; seed <= 150; seed++) {
      const { rows } = model(text(build<McqQuestion>(templates, 'N03.price-from-the-plan', seed)));
      expect(new Set(rows.map((r) => r.takes[0]! / r.takes[1]!)).size).toBe(3);
    }
  });
});
