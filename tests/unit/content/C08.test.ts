import { describe, expect, it } from 'vitest';
import type { McqQuestion, TfQuestion } from '@/content/types';
import { templates } from '@/generators/C/C08';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];

/**
 * A store in which every single unit is written down with its price: a check on the ledger that knows nothing of
 * layers. Returns the value of the last issue and of the stock left.
 */
function units(q: McqQuestion, method: 'fifo' | 'lifo' | 'average') {
  let shelf: number[] = [];
  let last = 0;
  for (const r of rows(q)) {
    const qty = n(r[2]);
    if (r[1] !== 'Issued') shelf.push(...Array.from({ length: qty }, () => n(r[3])));
    else {
      const out = method === 'lifo' ? shelf.splice(-qty) : shelf.splice(0, qty);
      last = out.reduce((a, b) => a + b, 0);
    }
    if (method === 'average') {
      if (r[1] === 'Issued') last = qty * (shelf[0] ?? NaN);
      const mean = shelf.reduce((a, b) => a + b, 0) / shelf.length;
      shelf = shelf.map(() => mean);
    }
  }
  return { last, stock: shelf.reduce((a, b) => a + b, 0) };
}

describe('C08 issue prices, stock checks and losses: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C08.landed-cost-per-unit': (q) => {
        const qty = cap(q, /bought ([\d,]+)/);
        const list = qty * at(q, 'List price');
        return (list - (list * at(q, 'Trade discount')) / 100 + at(q, 'Freight inward') + at(q, 'Insurance in transit')) / qty;
      },
      'C08.rate-after-normal-loss-in-transit': (q) => {
        const qty = cap(q, /bought ([\d,]+)/);
        const [cost = NaN, back = NaN] = rs(q);
        return (cost - back) / (qty - (qty * (pc(q)[0] ?? NaN)) / 100);
      },
      'C08.abnormal-loss-in-transit': (q) => {
        const qty = cap(q, /bought ([\d,]+)/);
        const [cost = NaN, claim = NaN] = rs(q);
        const due = qty - (qty * (pc(q)[0] ?? NaN)) / 100;
        const came = cap(q, /Only ([\d,]+)/);
        expect(came).toBeLessThan(due);
        return (cost / due) * (due - came) - claim;
      },
      'C08.imported-material': (q) => {
        const [day = NaN, , freight = NaN] = rs(q);
        return freight + day * cap(q, /\$ ([\d,]+)/);
      },
      'C08.moving-average-price': (q) => {
        const [first = NaN, ...rest] = rows(q).map((r) => n(r[1]));
        // Take the month that drops out off the sum of all four.
        return (rest.reduce((a, b) => a + b, first) - first) / 3;
      },
      'C08.fifo-issue-value': (q) => units(q, 'fifo').last,
      'C08.fifo-closing-stock': (q) => units(q, 'fifo').stock,
      'C08.fifo-issue-after-a-return': (q) => {
        const [first, back] = [rows(q)[2], rows(q)[4]];
        // The first issue took just the opening stock, so the returned goods carry its price.
        if (back) back[3] = rows(q)[0]?.[3] ?? '';
        expect(n(first?.[2])).toBe(n(rows(q)[0]?.[2]));
        return units(q, 'fifo').last;
      },
      'C08.weighted-average-rate': (q) => {
        const [a = NaN, b = NaN] = rs(q);
        const share = cap(q, /received ([\d,]+)/) / (cap(q, /had ([\d,]+)/) + cap(q, /received ([\d,]+)/));
        return a + (b - a) * share;
      },
      'C08.weighted-average-second-issue': (q) => units(q, 'average').last,
      'C08.fifo-against-average': (q) => Math.abs(units(q, 'fifo').stock - units(q, 'average').stock),
      'C08.lifo-issue-in-cost-records': (q) => units(q, 'lifo').last,
      'C08.simple-average-price': (q) => rs(q).reduce((a, b) => a + b, 0) / rs(q).length,
      'C08.inflated-price': (q) => {
        const qty = cap(q, /bought ([\d,]+)/);
        return (qty * (rs(q)[0] ?? NaN)) / (qty - (qty * (pc(q)[0] ?? NaN)) / 100);
      },
      'C08.stock-record-put-right': (q) => {
        const wrong = cap(q, /issue of ([\d,]+)/) + cap(q, /receipt of ([\d,]+)/) - cap(q, /and ([\d,]+) \w+ returned/);
        return cap(q, /shows ([\d,]+)/) - wrong;
      },
      'C08.abnormal-part-of-a-shortage': (q) => {
        const missing = cap(q, /shows ([\d,]+)/) - cap(q, /count finds ([\d,]+)/);
        const usual = (cap(q, /issued ([\d,]+)/) / 100) * (pc(q)[0] ?? NaN);
        return missing * (rs(q)[0] ?? NaN) - usual * (rs(q)[0] ?? NaN);
      },
      'C08.slowest-moving-item': (q) => {
        const days = rows(q).map((r) => ({ name: r[0] ?? '', held: (180 * (n(r[1]) + n(r[3]))) / (n(r[1]) + n(r[2]) - n(r[3])) }));
        const longest = Math.max(...days.map((d) => d.held));
        return days.find((d) => d.held === longest)?.name ?? '';
      },
      'C08.loss-on-obsolete-stock': (q) => {
        const qty = cap(q, /with ([\d,]+)/);
        const [book = NaN, sale = NaN, cost = NaN] = rs(q);
        return qty * book - (qty * sale - cost);
      },
      'C08.material-cost-after-scrap': (q) => {
        const qty = cap(q, /issued ([\d,]+)/);
        return qty * (rs(q)[0] ?? NaN) - ((qty * (pc(q)[0] ?? NaN)) / 100) * (rs(q)[1] ?? NaN);
      },
      'C08.job-cost-with-abnormal-scrap': (q) => {
        const qty = cap(q, /drew ([\d,]+)/);
        const [rate = NaN, price = NaN] = rs(q);
        const all = cap(q, /scrap to ([\d,]+)/);
        const usual = (qty * (pc(q)[0] ?? NaN)) / 100;
        // Metal that went into good output, plus the net cost of the usual scrap.
        return (qty - all) * rate + usual * (rate - price);
      },
      'C08.cost-per-unit-with-defectives': (q) => {
        const made = cap(q, /batch of ([\d,]+)/);
        const [cost = NaN, repair = NaN] = rs(q);
        const usual = (made * (pc(q)[0] ?? NaN)) / 100;
        expect(cap(q, /Of these, ([\d,]+)/)).toBeGreaterThan(usual);
        return (cost + usual * repair) / made;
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

  it('true/false questions give both verdicts', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      const yes = Array.from({ length: 100 }, (_, i) => build<TfQuestion>(templates, t.id, i + 1).answer).filter(Boolean).length;
      expect(yes, t.id).toBeGreaterThan(30);
      expect(yes, t.id).toBeLessThan(70);
    }
  });

  it('the method for moving prices agrees with a small ledger', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C08.method-when-prices-move', seed);
      const t = q.prompt.text;
      const [first, second] = /rose/.test(t) ? [10, 20] : /fell/.test(t) ? [20, 10] : [10, 10];
      // Ten units at each price, and ten issued.
      const stock = { 'First in, first out': 10 * second, 'Last in, first out': 10 * first, 'Weighted average': 5 * (first + second) };
      const score = Object.entries(stock).map(([k, v]) => [k, /cost charged/.test(t) ? 10 * (first + second) - v : v] as const);
      const top = Math.max(...score.map(([, v]) => v));
      const best = score.filter(([, v]) => v === top).map(([k]) => k);
      expect(answerOf(q), t).toBe(best.length === 1 ? best[0] : 'None: all three give the same');
      seen.add(answerOf(q));
    }
    expect(seen.size).toBe(3);
  });

  it('keyed kinds of loss follow simple rules', () => {
    const rules: [RegExp, string][] = [
      [/vapour|carted away|dries in the kiln/, 'Waste'], [/sold to a foundry|key rings|melted again/, 'Scrap'],
      [/cannot be mended|seconds|given up/, 'Spoilage'], [/sets them right|painted again|adjusted/, 'Defectives'],
    ];
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C08.waste-scrap-spoilage-defective', seed);
      expect(rules.filter(([re]) => re.test(q.prompt.text)).map(([, a]) => a), q.prompt.text).toEqual([answerOf(q)]);
    }
  });
});
