import { describe, expect, it } from 'vitest';
import type { FormatQuestion, McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/C/C05';
import { at, build, cap, n, pc, rs, templateSuite } from './C01.suite';

const one = (q: McqQuestion, i: number) => rs(q)[i] ?? NaN;
const rate = (q: Question, i: number) => (pc(q)[i] ?? NaN) / 100;
/** Printed rows added up: opening stocks and costs plus, closing stocks minus, the rest left out. */
const net = (q: Question, skip = /^$/) =>
  (q.prompt.tables?.[0]?.rows ?? []).filter((r) => !skip.test(r[0] ?? '')).reduce((s, r) => s + (/^Closing/.test(r[0] ?? '') ? -1 : 1) * n(r[1]), 0);
const made = (q: Question) => cap(q, /made (?:and sold )?([\d,]+)/);
const sold = (q: Question) => cap(q, /sold ([\d,]+)/);
const cellIn = (q: FormatQuestion, label: string, col = 0) => q.answer.find((r) => r.label === label)?.cells[col] ?? NaN;

describe('C05 cost sheet, stocks, profit and quotations: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C05.works-cost-with-wip': (q) => net(q),
      'C05.works-cost-from-the-elements': (q) => net(q) + at(q, 'Direct wages') * rate(q, 0),
      'C05.find-closing-wip': (q) => {
        const closing = net(q, /^Works/) - at(q, 'Works cost');
        expect(net(q, /^Works/) - closing).toBe(at(q, 'Works cost'));
        return closing;
      },
      'C05.cost-of-goods-sold': (q) => net(q),
      'C05.cost-of-production-worked-back': (q) => {
        const p = at(q, 'Cost of sales') - net(q, /^Cost of sales/);
        expect(p + net(q, /^Cost of sales/)).toBe(at(q, 'Cost of sales'));
        return p;
      },
      'C05.units-in-closing-stock': (q) => cap(q, /had ([\d,]+)/) - (sold(q) - made(q)),
      'C05.value-of-closing-stock': (q) => {
        const cost = at(q, 'Works cost') + at(q, 'Administration overheads');
        return cost - (cost / made(q)) * sold(q);
      },
      'C05.goods-sold-with-opening-units': (q) => {
        // All the opening units, and this year's units for the rest of the sales.
        const opening = cap(q, /with ([\d,]+)/);
        return one(q, 0) + (sold(q) - opening) * (one(q, 1) / made(q));
      },
      'C05.cost-of-production-per-unit': (q) => net(q) / made(q),
      'C05.profit-per-unit': (q) => (one(q, 0) * sold(q) - net(q)) / sold(q),
      'C05.price-with-profit-on-cost': (q) => one(q, 0) + one(q, 0) * rate(q, 0),
      'C05.price-with-profit-on-sales': (q) => one(q, 0) / (1 - rate(q, 0)),
      'C05.profit-on-cost-to-sales': (q) => {
        const x = rate(q, 0);
        return /this on sales/.test(q.prompt.text) ? 100 * (1 - 1 / (1 + x)) : 100 * (1 / (1 - x) - 1);
      },
      'C05.sales-for-a-wanted-profit': (q) => net(q) / (1 - rate(q, 0)),
      'C05.profit-of-the-year': (q) => at(q, 'Sales') - net(q, /^Sales/),
      'C05.profit-with-unsold-units': (q) => {
        const closing = (one(q, 0) / made(q)) * (made(q) - sold(q));
        return sold(q) * one(q, 1) - (one(q, 0) - closing) - sold(q) * one(q, 2);
      },
      'C05.price-to-quote': (q) => {
        const cost = one(q, 0) + one(q, 1) + one(q, 1) * rate(q, 0);
        return cost + cost * rate(q, 1);
      },
      'C05.tender-from-last-years-rates': (q) => {
        const works0 = net(q, /^Administration/);
        const works = one(q, 0) + one(q, 1) * (1 + at(q, 'Factory overheads') / at(q, 'Direct wages'));
        return (works * (1 + at(q, 'Administration, selling and distribution overheads') / works0)) / (1 - rate(q, 0));
      },
      'C05.most-that-material-may-cost': (q) => {
        const material = one(q, 0) - one(q, 0) * rate(q, 0) - one(q, 1) - one(q, 1) * rate(q, 1);
        // The full cost and the wanted profit must use up the price exactly.
        expect(material + one(q, 1) * (1 + rate(q, 1)) + one(q, 0) * rate(q, 0)).toBeCloseTo(one(q, 0), 6);
        return material;
      },
    },
  });

  it('the cost sheets agree with the printed figures', () => {
    for (let seed = 1000; seed < 1300; seed++) {
      const a = build<FormatQuestion>(templates, 'C05.sheet-to-goods-sold', seed);
      expect(cellIn(a, 'Cost of goods sold'), a.id).toBe(net(a));
      expect(cellIn(a, 'Works cost'), a.id).toBe(net(a, /finished goods|^Administration/));

      const b = build<FormatQuestion>(templates, 'C05.sheet-with-cost-per-unit', seed);
      const units = sold(b);
      expect(cellIn(b, 'Cost of sales'), b.id).toBe(net(b));
      expect(cellIn(b, 'Profit'), b.id).toBe(units * (rs(b)[0] ?? NaN) - net(b));
      for (const r of b.answer) expect((r.cells[1] ?? NaN) * units, `${b.id} ${r.label}`).toBe(r.cells[0]);

      const c = build<FormatQuestion>(templates, 'C05.full-sheet-to-profit', seed);
      expect(cellIn(c, 'Cost of sales'), c.id).toBe(net(c, /^Sales/));
      expect(cellIn(c, 'Profit'), c.id).toBe(at(c, 'Sales') - net(c, /^Sales/));
      expect(cellIn(c, 'Prime cost'), c.id).toBe(net(c, /^Sales|progress|finished|overheads/));

      const d = build<FormatQuestion>(templates, 'C05.estimate-for-a-tender', seed);
      const [m = NaN, w = NaN] = rs(d);
      const cost = (m + w * (1 + rate(d, 0))) * (1 + rate(d, 1) + rate(d, 2));
      const price = /on cost is/.test(d.prompt.text) ? cost * (1 + rate(d, 3)) : cost / (1 - rate(d, 3));
      expect(cellIn(d, 'Cost of sales'), d.id).toBeCloseTo(cost, 6);
      expect(cellIn(d, 'Price to quote'), d.id).toBeCloseTo(price, 6);
      expect(cellIn(d, 'Profit'), d.id).toBeCloseTo(price - cost, 6);
    }
  });
});
