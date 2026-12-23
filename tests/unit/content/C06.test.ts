import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C06.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C06';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const nums = (q: McqQuestion) => rows(q).map((r) => n(r[1]));
const p1 = (q: McqQuestion, i = 0) => (pc(q)[i] ?? NaN) / 100;

describe('C06 cost terms, classification and the full cost sheet: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C06.replace-or-keep': (q) => {
        const [, sale = NaN, price = NaN, saving = NaN] = nums(q);
        // Net cash of replacing, year by year.
        let cash = sale - price;
        for (let y = 0; y < cap(q, /next (\d) years/); y++) cash += saving;
        return cash;
      },
      'C06.relevant-cost-of-an-order': (q) => {
        const [, today = NaN, , lotToday = NaN, , casual = NaN] = nums(q);
        return today * cap(q, /needs ([\d,]+) kg/) + lotToday + casual;
      },
      'C06.cost-with-steps-at-a-capacity': (q) => {
        const [base = NaN, more = NaN] = rs(q);
        const [from = NaN, every = NaN, used = NaN] = pc(q);
        const steps = Math.floor((used - from + every - 1) / every);
        return (at(q, 'Variable cost') * cap(q, /can make ([\d,]+)/) * used) / 100 + at(q, 'Fixed cost') + base + more * steps;
      },
      'C06.high-low-after-a-price-rise': (q) => {
        const [a, b] = rows(q).map((r) => [n(r[1]), n(r[2])] as const);
        return ((b?.[1] ?? NaN) / (1 + p1(q)) - (a?.[1] ?? NaN)) / ((b?.[0] ?? NaN) - (a?.[0] ?? NaN));
      },
      'C06.fixed-cost-by-least-squares': (q) => {
        const pts = rows(q).map((r) => [n(r[1]), n(r[2])] as const);
        const mean = (i: 0 | 1) => pts.reduce((s, p) => s + p[i], 0) / pts.length;
        const [mx, my] = [mean(0), mean(1)];
        const slope = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
        return my - slope * mx;
      },
      'C06.works-cost-after-scrap': (q) => {
        const [prime = NaN, fo = NaN, o = NaN, c = NaN, scrap = NaN] = nums(q);
        return prime + fo + o - c - scrap;
      },
      'C06.goods-sold-with-three-stocks': (q) => {
        const [mo = NaN, buy = NaN, freight = NaN, mc = NaN, w = NaN, wo = NaN, wc = NaN, a = NaN, fo = NaN, fc = NaN] = nums(q);
        return mo + buy + freight - mc + w * (1 + p1(q)) + wo - wc + a + fo - fc;
      },
      'C06.factory-overheads-after-sharing': (q) => {
        const [paid = NaN, due = NaN, power = NaN, rent = NaN, dep = NaN] = nums(q);
        const part = /two-thirds/.test(q.prompt.text) ? 2 / 3 : /three-quarters/.test(q.prompt.text) ? 3 / 4 : 4 / 5;
        return paid + due + dep + (power * cap(q, /ratio (\d)/)) / 10 + rent * part;
      },
      'C06.material-cost-and-gst': (q) => {
        const [list = NaN, , b = NaN, tax = NaN, freight = NaN] = nums(q);
        return list - list * p1(q) + b + tax + freight;
      },
      'C06.office-rate-on-works-cost': (q) => {
        const [prime = NaN, fo = NaN, o = NaN, c = NaN, office = NaN] = nums(q);
        return (office / (prime + fo + o - c)) * 100;
      },
      'C06.one-overhead-on-two-bases': (q) => {
        // Share of material in the works cost: what overheads and wages leave.
        const [k, w] = [p1(q), p1(q, 1)];
        return (rs(q)[0] ?? NaN) / (1 - w - w / k);
      },
      'C06.from-sales-back-to-purchases': (q) => {
        const [sales = NaN, sd = NaN, fo = NaN, fc = NaN, w = NaN, mo = NaN, mc = NaN] = nums(q);
        const works = (sales * (1 - p1(q, 2)) - sd + fc - fo) / (1 + p1(q, 1));
        return works - w - w * p1(q) + mc - mo;
      },
      'C06.price-to-quote': (q) => {
        const works = rs(q)[0] ?? NaN;
        const production = works + works * p1(q);
        return (production + production * p1(q, 1)) / (1 - p1(q, 2));
      },
      'C06.wages-of-next-year': (q) => (((rs(q)[0] ?? NaN) * (1 + p1(q))) / (1 + p1(q, 2))) * (1 + p1(q, 1)),
      'C06.tender-from-last-years-figures': (q) => {
        const [m = NaN, w = NaN] = rs(q);
        const [m0 = NaN, w0 = NaN, f0 = NaN, a0 = NaN, s0 = NaN] = nums(q);
        const works = m + w + w * (f0 / w0);
        const cost = works * (1 + a0 / (m0 + w0 + f0));
        return cost / ((m0 + w0 + f0 + a0) / s0);
      },
      'C06.price-for-the-same-profit-rate': (q) => {
        const [units = NaN, price = NaN, varc = NaN, fixed = NaN] = nums(q);
        const margin = (price - varc - fixed / units) / price;
        const next = units * (1 + p1(q));
        return (varc * (1 + p1(q, 1)) + (fixed + (rs(q)[0] ?? NaN)) / next) / (1 - margin);
      },
      'C06.price-for-the-rest-of-the-year': (q) => {
        const [target = NaN, first = NaN] = rs(q);
        const [varc = NaN, fixed = NaN] = nums(q);
        const [months, sold, left, togo] = [cap(q, /first (\d) months/), cap(q, /it sold ([\d,]+)/), cap(q, /other (\d) months/), cap(q, /expects to sell ([\d,]+)/)];
        const soFar = sold * (first - varc) - months * fixed;
        return (target - soFar + left * fixed) / togo + varc;
      },
    },
  });
  levelSuite(templates, pack);

  it('scrap money always lowers the works cost, and recoverable GST never enters the material cost', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const s = build<McqQuestion>(templates, 'C06.works-cost-after-scrap', seed);
      expect(n(answerOf(s))).toBeLessThan(at(s, 'Prime cost') + at(s, 'Factory overheads') + at(s, 'Opening work in progress') - at(s, 'Closing work in progress'));
      const m = build<McqQuestion>(templates, 'C06.material-cost-and-gst', seed);
      const key = m.errors.find((e) => e.key);
      expect(n(m.options.find((o) => o.id === key?.value)?.text) - n(answerOf(m))).toBe(at(m, 'Material A: GST charged, credit available'));
    }
  });

  it('the parts printed for one overhead on two bases lead exactly to the works cost', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C06.one-overhead-on-two-bases', seed);
      const [material = NaN, parts = NaN] = (q.working[2]?.text ?? '').split('=')[0]!.replace(/[₹,]/g, '').split(/ ÷ | × /).map(Number);
      expect((material / parts) * 100).toBeCloseTo(n(answerOf(q)), 4);
    }
  });

  it('the case of an out-of-pocket cost is not one that could be avoided', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C06.match-cost-terms', seed);
      for (const r of rows(q)) if (/^Cash/.test(r[3] ?? '')) expect(r[3]).toMatch(/law demands/);
    }
  });
});
