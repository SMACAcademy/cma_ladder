import { describe, expect, it } from 'vitest';
import type { McqQuestion, TfQuestion } from '@/content/types';
import { templates } from '@/generators/C/C07';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';

/** Usage in the lead time of one kind, from the printed table. */
const wait = (q: McqQuestion, use: string, lead = use) => at(q, `${use} usage`) * at(q, `${lead} lead time`);
const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
/** Yearly cost of buying in lots, added up order by order. */
const year = (need: number, lot: number, perOrder: number, price: number, rate: number) => {
  let cost = need * price;
  for (let bought = 0; bought < need - 1e-9; bought += lot) cost += perOrder;
  return cost + (lot / 2) * price * (rate / 100);
};
/** The lot whose yearly ordering and carrying cost agree, found by halving the interval. */
const balance = (need: number, perOrder: number, carry: number) => {
  let [low, high] = [1, 1e6];
  for (let k = 0; k < 80; k++) {
    const mid = (low + high) / 2;
    if ((need / mid) * perOrder > (mid / 2) * carry) low = mid;
    else high = mid;
  }
  return low;
};

describe('C07 material, stock levels and order size: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C07.refill-of-sub-store': (q) => cap(q, /is ([\d,]+) \w+, and the week/) - (cap(q, /is ([\d,]+) \w+, and the week/) - cap(q, /issued ([\d,]+)/) + cap(q, /and ([\d,]+) \w+ came back/)),
      'C07.reorder-level': (q) => wait(q, 'Maximum'),
      'C07.minimum-level': (q) => wait(q, 'Maximum') - at(q, 'Normal usage') * ((at(q, 'Minimum lead time') + at(q, 'Maximum lead time')) / 2),
      'C07.maximum-level': (q) => {
        const least = at(q, 'Normal usage') - (at(q, 'Maximum usage') - at(q, 'Normal usage'));
        expect(least).toBeGreaterThan(0);
        return wait(q, 'Maximum') - least * at(q, 'Minimum lead time') + at(q, 'Reorder quantity');
      },
      'C07.average-stock-level': (q) => {
        const lowest = wait(q, 'Maximum') - wait(q, 'Normal');
        const highest = wait(q, 'Maximum') - wait(q, 'Minimum') + at(q, 'Reorder quantity');
        expect(lowest).toBeLessThan(highest);
        return lowest + (highest - lowest) / 2;
      },
      'C07.danger-level': (q) => wait(q, 'Normal', 'Normal') / at(q, 'Normal lead time') * at(q, 'Lead time for an emergency purchase'),
      'C07.usage-from-levels': (q) => {
        const [reorder, least] = [cap(q, /reorder level of .+? is ([\d,]+)/), cap(q, /minimum level is ([\d,]+)/)];
        return (reorder - least) / cap(q, /normally deliver in (\d+)/);
      },
      'C07.stock-turnover': (q) => {
        const [o, p, c] = [at(q, 'Opening stock'), at(q, 'Purchases'), at(q, 'Closing stock')];
        return (o + p - c) / ((o + c) / 2);
      },
      'C07.days-of-stock-held': (q) => {
        const [o, p, c] = [at(q, 'Opening stock'), at(q, 'Purchases'), at(q, 'Closing stock')];
        return (o + c) / 2 / ((o + p - c) / 360);
      },
      'C07.closing-stock-for-target': (q) => {
        // Put the keyed stock back: the wanted ratio must come out.
        const [open = NaN, used = NaN] = rs(q);
        const closing = n(answerOf(q));
        expect(used / ((open + closing) / 2)).toBeCloseTo(cap(q, /reach (\d+) times/), 9);
        return closing;
      },
      'C07.economic-order-quantity': (q) => balance(cap(q, /uses ([\d,]+)/), rs(q)[0] ?? NaN, rs(q)[1] ?? NaN),
      'C07.eoq-from-price-and-rate': (q) => balance(12 * cap(q, /uses ([\d,]+)/), rs(q)[1] ?? NaN, ((rs(q)[0] ?? NaN) * (pc(q)[0] ?? NaN)) / 100),
      'C07.ordering-and-carrying-cost': (q) => {
        const need = cap(q, /needs ([\d,]+)/);
        const [perOrder = NaN, price = NaN] = rs(q);
        return year(need, cap(q, /lots of ([\d,]+)/), perOrder, price, pc(q)[0] ?? NaN) - need * price;
      },
      'C07.saving-from-economic-lots': (q) => {
        const need = cap(q, /need of ([\d,]+)/);
        const [price = NaN, perOrder = NaN] = rs(q);
        const rate = pc(q)[0] ?? NaN;
        const lot = Math.round(balance(need, perOrder, (price * rate) / 100));
        return year(need, need / cap(q, /in (\d+) equal/), perOrder, price, rate) - year(need, lot, perOrder, price, rate);
      },
      'C07.days-between-orders': (q) => 360 / (cap(q, /needs ([\d,]+)/) / cap(q, /quantity is ([\d,]+)/)),
      'C07.carrying-rate-behind-eoq': (q) => {
        const [price = NaN, perOrder = NaN] = rs(q);
        const [need, lot] = [cap(q, /use is ([\d,]+)/), cap(q, /lots of ([\d,]+)/)];
        expect(balance(need, perOrder, (price * n(answerOf(q))) / 100)).toBeCloseTo(lot, 4);
        return n(answerOf(q));
      },
      'C07.what-moves-the-eoq': (q) => {
        const t = /Then (.+?)\. Nothing/.exec(q.prompt.text)?.[1] ?? '';
        const both = /both/.test(t);
        const factor = (s: string) => (/four times/.test(s) ? 4 : /quarter/.test(s) ? 0.25 : /rise by half/.test(s) ? 1.5 : /to half/.test(s) ? 0.5 : /doubles?/.test(s) ? 2 : NaN);
        let [top, below] = [1, 1];
        for (const part of both ? t.split(' and ') : t.split(', and ')) {
          const f = factor(both ? t : part);
          if (/carrying/.test(part)) below *= f;
          else top *= f;
        }
        const k = Math.sqrt(top / below);
        return k === 2 ? 'It becomes twice as large' : k === 0.5 ? 'It falls to one half' : k === 1 ? 'It stays as it was' : `none (${k})`;
      },
      'C07.accept-the-discount': (q) => {
        const need = cap(q, /buys ([\d,]+)/);
        const [price = NaN, perOrder = NaN] = rs(q);
        const [rate = NaN, off = NaN] = pc(q);
        const gain = year(need, cap(q, /lots of ([\d,]+)/), perOrder, price, rate) - year(need, cap(q, /each order is for ([\d,]+)/), perOrder, price - (price * off) / 100, rate);
        const text = Math.abs(Math.round(gain)).toLocaleString('en-IN');
        return gain > 0 ? `Accept: ₹ ${text} a year is saved` : `Refuse: it costs ₹ ${text} a year more`;
      },
      'C07.carrying-cost-of-a-big-lot': (q) => {
        const price = (rs(q)[0] ?? NaN) * (1 - (pc(q)[0] ?? NaN) / 100);
        return year(1, cap(q, /for buying ([\d,]+)/), 0, price, pc(q)[1] ?? NaN) - price;
      },
      'C07.cheapest-lot-from-price-breaks': (q) => {
        const need = cap(q, /needs ([\d,]+)/);
        const totals = rows(q).map((r) => {
          const [lot, price, shown] = [n(r[0]), n(r[1]), n(r[2])];
          const perOrder = (shown - need * price) / (need / lot);
          return { lot: r[0] ?? '', perOrder, total: year(need, lot, perOrder, price, pc(q)[0] ?? NaN) };
        });
        // One cost per order explains every row of the table.
        for (const t of totals) expect(t.perOrder).toBeCloseTo(totals[0]?.perOrder ?? NaN, 4);
        return totals.reduce((a, b) => (b.total < a.total ? b : a)).lot;
      },
      'C07.share-of-class-a': (q) => {
        const values = rows(q).map((r) => n(r[1]) * n(r[2]));
        const ranked = [...values].sort((a, b) => a - b);
        return 100 * (1 - ranked.slice(0, 3).reduce((a, b) => a + b, 0) / values.reduce((a, b) => a + b, 0));
      },
    },
  });

  it('the place of the right figure among the sorted options does not give it away', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const places = [0, 0, 0, 0];
      let figures = true;
      for (let seed = 1; seed <= 200 && figures; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const values = q.options.map((o) => (/^(₹ )?[\d,.]+(%| times| days| units| kg)?$/.test(o.text) ? n(o.text) : NaN));
        figures = values.every(Number.isFinite);
        const place = values.filter((v) => v < n(answerOf(q))).length;
        places[place] = (places[place] ?? 0) + 1;
      }
      if (figures) expect(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.7);
    }
  });

  it('every question carries 2 marks and most are multiple choice', () => {
    expect(templates.every((t) => t.marks === 2)).toBe(true);
    expect(templates.filter((t) => t.kind === 'mcq').length / templates.length).toBeGreaterThanOrEqual(0.9);
  });

  it('the discount is worth taking in some questions and not in others', () => {
    const accepted = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, 'C07.accept-the-discount', i + 1)).startsWith('Accept')).filter(Boolean).length;
    expect(accepted).toBeGreaterThan(40);
    expect(accepted).toBeLessThan(160);
  });

  it('true/false questions give both verdicts', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      const yes = Array.from({ length: 100 }, (_, i) => build<TfQuestion>(templates, t.id, i + 1).answer).filter(Boolean).length;
      expect(yes, t.id).toBeGreaterThan(30);
      expect(yes, t.id).toBeLessThan(70);
    }
  });

  it('where two changes cancel, each wrong option is what one of them alone would do, or that without the root', () => {
    let seen = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C07.what-moves-the-eoq', seed);
      if (answerOf(q) !== 'It stays as it was') continue;
      seen += 1;
      expect(q.prompt.text).toMatch(/four times as large|one quarter/);
      expect(q.options.map((o) => o.text)).toEqual(expect.arrayContaining(['It becomes twice as large', 'It falls to one half']));
    }
    expect(seen).toBeGreaterThan(10);
  });

  it('the kind of code follows from what is printed', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C07.which-code', seed);
      const text = q.prompt.text.split('\n')[0] ?? '';
      const mixed = /[A-Z]{2}\d/.test(text);
      const kind = mixed ? 'Combination' : / to \d/.test(text) ? 'Block' : /\d\.\d/.test(text) ? 'Decimal' : /\d/.test(text) ? 'Numerical' : 'Alphabetical';
      expect(answerOf(q), text).toBe(`${kind} code`);
    }
  });

  it('keyed documents and analyses follow simple rules', () => {
    const papers: [RegExp, string][] = [
      [/lists each part|one list/, 'Bill of material'], [/reorder level|special alloy/, 'Purchase requisition'], [/buyer writes|commits itself/, 'Purchase order'],
      [/unloaded|really arrived/, 'Goods received note'], [/foreman asks|charged to a job/, 'Material requisition'], [/another job nearby|next workshop/, 'Material transfer note'], [/faulty pieces|wrong grade/, 'Material return note'],
    ];
    const analyses: [RegExp, string][] = [
      [/multiplied by price|money spent|year’s spending/, 'ABC analysis'], [/fuse|could run without|danger to patients/, 'VED analysis'],
      [/no issue|every day|fast, slow/, 'FSN analysis'], [/₹ 5,000|unit price|one piece/, 'HML analysis'],
    ];
    for (let seed = 1; seed <= 200; seed++) {
      for (const [id, rules] of [['C07.which-document', papers], ['C07.which-analysis', analyses]] as const) {
        const q = build<McqQuestion>(templates, id, seed);
        expect(rules.filter(([re]) => re.test(q.prompt.text)).map(([, a]) => a), q.prompt.text).toEqual([answerOf(q)]);
      }
    }
  });
});
