import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A84.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A84';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rowsOf = (q: McqQuestion) => q.prompt.tables![0]!.rows;
/** Each unit of the period, one by one: bought at a price, and still there or sold. */
const buys = (q: McqQuestion) => rowsOf(q).filter((r) => r[1] !== 'Sale').map((r) => [n(r[2]), n(r[3])] as const);
const sales = (q: McqQuestion) => rowsOf(q).filter((r) => r[1] === 'Sale').reduce((s, r) => s + n(r[2]), 0);

describe('A84 inventories: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A84.cost-of-purchase': (q) => {
        const list = at(q, 'List price');
        // GST is 18% of price and duty, which gives the net price back.
        const net = at(q, 'GST, with full input tax credit') / 0.18 - at(q, 'Import duty, not refundable');
        expect(net).toBeCloseTo(list - (list * pc(q)[0]!) / 100, 4);
        return net + at(q, 'Import duty, not refundable') + at(q, 'Carriage and insurance to the warehouse');
      },
      'A84.goods-bought-on-long-credit': (q) => {
        const [due, cash, freight] = rs(q) as [number, number, number];
        return ((due + freight - (due - cash)) * pc(q)[0]!) / 100;
      },
      'A84.overhead-in-each-unit': (q) => {
        const [normal, made] = [cap(q, /normal years it makes ([\d,]+)/), cap(q, /This year it made ([\d,]+)/)];
        const [fixed, variable] = rs(q) as [number, number];
        return Math.min(fixed / normal, fixed / made) + variable / made;
      },
      'A84.stock-in-a-year-of-low-output': (q) => {
        const [made, normal, left] = [cap(q, /made ([\d,]+)/), cap(q, /normal output is ([\d,]+)/), cap(q, /and ([\d,]+) units/)];
        expect(made).toBeLessThan(normal);
        const direct = at(q, 'Direct materials') + at(q, 'Direct labour') + at(q, 'Variable production overheads');
        return (direct / made) * left + (at(q, 'Fixed production overheads') / normal) * left;
      },
      'A84.overhead-of-idle-capacity': (q) => {
        const [normal, made] = [cap(q, /is ([\d,]+) units/), cap(q, /only ([\d,]+) units/)];
        return rs(q)[0]! - made * (rs(q)[0]! / normal);
      },
      'A84.stock-of-a-joint-product': (q) => {
        const [cost, pa, pb, by] = rs(q) as [number, number, number, number];
        const [qa, qb, left] = [cap(q, /gave ([\d,]+) kg/), cap(q, /([\d,]+) kg of product B/), cap(q, /([\d,]+) kg of A are/)];
        const all = qa * pa + qb * pb;
        return (((cost - by) * (qa * pa)) / all / qa) * left;
      },
      'A84.stock-after-abnormal-waste': (q) => {
        const input = cap(q, /put ([\d,]+) kg/);
        const good = input - input * (pc(q)[0]! / 100);
        expect(cap(q, /only ([\d,]+) kg/)).toBeLessThan(good);
        return (rs(q)[0]! / good) * cap(q, /failed\. ([\d,]+) kg/);
      },
      'A84.closing-stock-first-in-first-out': (q) => {
        const units = buys(q).flatMap(([k, c]) => Array.from({ length: k / 100 }, () => c * 100));
        return units.slice(sales(q) / 100).reduce((s, x) => s + x, 0);
      },
      'A84.closing-stock-moving-average': (q) => {
        let price = 0;
        let units = 0;
        for (const r of rowsOf(q)) {
          if (r[1] === 'Sale') units -= n(r[2]);
          else {
            price = (units * price + n(r[2]) * n(r[3])) / (units + n(r[2]));
            units += n(r[2]);
          }
        }
        return units * price;
      },
      'A84.net-realisable-value-of-unfinished-goods': (q) => {
        const [, more, price, freight] = rs(q) as [number, number, number, number];
        return price - (more + freight + (price * pc(q)[0]!) / 100);
      },
      'A84.item-by-item': (q) => rowsOf(q).reduce((s, r) => s + (n(r[2]) - n(r[3]) < n(r[1]) ? n(r[2]) - n(r[3]) : n(r[1])), 0),
      'A84.stock-held-for-a-firm-contract': (q) => {
        const [c, firm, open, s] = rs(q) as [number, number, number, number];
        const [held, k] = [cap(q, /holds ([\d,]+)/), cap(q, /supply ([\d,]+)/)];
        // Start at cost and take off the loss on each part.
        return held * c - k * Math.max(0, c - firm + s) - (held - k) * Math.max(0, c - open + s);
      },
      'A84.profit-after-correcting-the-stock': (q) => {
        const [profit, cost, price, repair, others] = rs(q) as [number, number, number, number, number];
        return profit - cost + price - repair - others;
      },
      'A84.materials-held-for-use': (q) => {
        const [c, r, v, price, s] = rs(q) as [number, number, number, number, number];
        const pays = price - s >= cap(q, /takes (\d+) kg/) * c + v;
        return cap(q, /has ([\d,]+) kg/) * (pays ? c : r);
      },
      'A84.reversal-of-a-write-down': (q) => {
        const [cost, first, now] = rs(q) as [number, number, number];
        return now > cost ? cost - first : now - first;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('both sides of each rule are asked', () => {
    const share = (id: string, f: (q: McqQuestion) => boolean) => Array.from({ length: 200 }, (_, i) => f(build<McqQuestion>(templates, id, i + 1))).filter(Boolean).length;
    const sides = [
      share('A84.overhead-in-each-unit', (q) => cap(q, /This year it made ([\d,]+)/) > cap(q, /normal years it makes ([\d,]+)/)),
      share('A84.materials-held-for-use', (q) => n(answerOf(q)) === cap(q, /has ([\d,]+) kg/) * rs(q)[0]!),
      share('A84.reversal-of-a-write-down', (q) => rs(q)[2]! > rs(q)[0]!),
      share('A84.stock-held-for-a-firm-contract', (q) => rs(q)[1]! > rs(q)[2]!),
    ];
    for (const x of sides) {
      expect(x).toBeGreaterThan(40);
      expect(x).toBeLessThan(160);
    }
  });

  it('has twelve cases or more to judge', () => {
    for (const id of ['A84.judge-the-case']) {
      const seen = new Set(Array.from({ length: 300 }, (_, s) => build<McqQuestion>(templates, id, s + 1).prompt.text));
      expect(seen.size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
