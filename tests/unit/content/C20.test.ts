import { describe, expect, it } from 'vitest';
import type { McqQuestion, TfQuestion } from '@/content/types';
import { templates } from '@/generators/C/C20';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';

const row = (q: McqQuestion, i: number): number[] => (q.prompt.tables?.[0]?.rows[i] ?? []).slice(1).map((x) => (x === 'Nil' ? 0 : n(x.replace('%', ''))));
const output = (q: McqQuestion): number[] => [...q.prompt.text.matchAll(/([\d,]+) (?:kg|litres) of/g)].map((m) => n(m[1]));
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('C20 joint products and by-products: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C20.joint-cost-by-quantity': (q) => (rs(q)[0]! / sum(output(q))) * output(q)[0]!,
      'C20.joint-cost-by-points': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => n(r[1]) * n(r[2]));
        return (rs(q)[0]! / sum(rows)) * rows[1]!;
      },
      'C20.fixed-joint-cost-by-contribution': (q) => {
        const [variable, fixed] = rs(q) as [number, number];
        const [out, price] = [row(q, 0), row(q, 1)];
        // Each product keeps the same share of its contribution as profit: cost borne = sales − that profit.
        const sales = out.map((x, i) => x * price[i]!);
        const kept = (sum(sales) - variable - fixed) / (sum(sales) - variable);
        return sales[0]! - (sales[0]! - (variable * out[0]!) / sum(out)) * kept;
      },
      'C20.joint-cost-by-sales-value': (q) => {
        const [joint, a, b] = rs(q) as [number, number, number];
        const [qa, qb] = output(q) as [number, number];
        return joint * (1 - (qb * b) / (qa * a + qb * b));
      },
      'C20.closing-stock-of-a-joint-product': (q) => {
        const [out, stock, price] = [row(q, 0), row(q, 1), row(q, 2)];
        // Joint cost is one percentage of all sales value, so stock is its selling value × that percentage.
        return stock[1]! * price[1]! * (rs(q)[0]! / sum(out.map((x, i) => x * price[i]!)));
      },
      'C20.net-realisable-value': (q) => {
        const sales = cap(q, /gets ([\d,]+)/) * cap(q, /sold for ₹ ([\d,]+)/);
        return sales - rs(q)[0]! - (sales * pc(q)[0]!) / 100;
      },
      'C20.joint-cost-by-net-realisable-value': (q) => {
        const nrv = row(q, 0).map((s, i) => s - row(q, 1)[i]!);
        return rs(q)[0]! * (nrv[0]! / sum(nrv));
      },
      'C20.unit-cost-with-later-processing': (q) => {
        const nrv = row(q, 0).map((s, i) => s - row(q, 1)[i]!);
        return (rs(q)[0]! * (nrv[1]! / sum(nrv)) + row(q, 1)[1]!) / cap(q, /was ([\d,]+) (?:kg|litres)/);
      },
      'C20.constant-gross-margin-rate': (q) => (100 * (sum(row(q, 0)) - sum(row(q, 1)) - rs(q)[0]!)) / sum(row(q, 0)),
      'C20.joint-cost-by-constant-margin': (q) => {
        const cost = (rs(q)[0]! + sum(row(q, 1))) / sum(row(q, 0));
        return row(q, 0)[0]! * cost - row(q, 1)[0]!;
      },
      'C20.joint-cost-after-by-product': (q) => {
        const kg = cap(q, /leaves ([\d,]+)/);
        return rs(q)[0]! - kg * rs(q)[1]! + kg * rs(q)[2]!;
      },
      'C20.joint-cost-share-after-by-product': (q) => {
        const [spent, by, a, b] = rs(q) as [number, number, number, number];
        return (spent - by) / (1 + a / b);
      },
      'C20.by-product-by-reverse-cost': (q) => {
        const [sales, after] = rs(q) as [number, number];
        return sales - after - (sales * pc(q)[0]!) / 100 - (sales * pc(q)[1]!) / 100;
      },
      'C20.main-product-after-reverse-cost': (q) => {
        const [s, c, p] = [row(q, 0), row(q, 1), row(q, 2)];
        return rs(q)[0]! - s.reduce((t, x, i) => t + (x * (100 - p[i]!)) / 100 - c[i]!, 0);
      },
      'C20.joint-cost-from-overall-profit': (q) => {
        const sales = sum(row(q, 0));
        const profit = (sales * pc(q)[0]!) / (100 + pc(q)[0]!);
        return sales - profit - sum(row(q, 1));
      },
      'C20.gain-from-further-processing': (q) => {
        const kg = cap(q, /its ([\d,]+)/);
        const [now, extra, later] = rs(q) as [number, number, number];
        return kg * later - kg * extra - kg * now;
      },
      'C20.least-price-after-processing': (q) => {
        const lot = cap(q, /lot of ([\d,]+)/);
        const [now, , each, hire] = rs(q) as [number, number, number, number];
        return (lot * now + lot * each + hire) / lot;
      },
      'C20.profit-from-the-best-plan': (q) => {
        const [now, later, cost] = [row(q, 0), row(q, 1), row(q, 2)];
        // Try all eight plans and keep the best.
        const plans = [0, 1, 2, 3, 4, 5, 6, 7].map((m) => sum(now.map((x, i) => (m & (1 << i) ? later[i]! - cost[i]! : x))));
        return Math.max(...plans) - rs(q)[0]!;
      },
    },
  });

  it('the place of the right figure among the sorted options does not give it away', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const places = [0, 0, 0, 0];
      let figures = true;
      for (let seed = 1; seed <= 200 && figures; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const values = q.options.map((o) => (/^(₹ )?[\d,.]+%?$/.test(o.text) ? n(o.text.replace('%', '')) : NaN));
        figures = values.every(Number.isFinite);
        const place = values.filter((v) => v < n(answerOf(q).replace('%', ''))).length;
        places[place] = (places[place] ?? 0) + 1;
      }
      if (figures) expect(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.7);
    }
  });

  it('is mostly multiple choice, and true/false questions give both verdicts', () => {
    expect(templates.filter((t) => t.kind === 'mcq').length / templates.length).toBeGreaterThanOrEqual(0.9);
    const yes = Array.from({ length: 100 }, (_, i) => build<TfQuestion>(templates, 'C20.tf-joint-and-by-products', i + 1).answer).filter(Boolean).length;
    expect(yes).toBeGreaterThan(30);
    expect(yes).toBeLessThan(70);
  });

  it('every question on net realisable value or equal margins says what the words mean', () => {
    for (let seed = 1; seed <= 50; seed++) {
      expect(build<McqQuestion>(templates, 'C20.joint-cost-by-net-realisable-value', seed).conventions.join(' ')).toMatch(/final sales value less all costs after split-off/);
      expect(build<McqQuestion>(templates, 'C20.joint-cost-by-constant-margin', seed).conventions.join(' ')).toMatch(/sales less joint cost and cost after split-off/);
    }
  });

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const kind = build<McqQuestion>(templates, 'C20.kind-of-output', seed);
      const k = kind.prompt.text;
      const want = /nothing\.|no use/.test(k) ? 'Waste' : /1% of the sales|little money|cheaply/.test(k) ? 'By-product' : /decides each year|at will/.test(k) ? 'Co-product' : 'Joint product';
      expect(answerOf(kind), k).toBe(want);

      const bears = build<McqQuestion>(templates, 'C20.matters-for-further-processing', seed);
      const b = bears.prompt.text;
      const how = /sells for more|pays ₹/.test(b)
        ? 'It counts in favour of processing further'
        : /hired only|needed only|would pay/.test(b)
          ? 'It counts against processing further'
          : /all the joint products together|no plan/.test(b)
            ? 'It decides whether to run the common process at all'
            : 'It does not matter, as it is the same either way';
      expect(answerOf(bears), b).toBe(how);
    }
  });
});
