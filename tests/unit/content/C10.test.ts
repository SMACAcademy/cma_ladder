import { describe, expect, it } from 'vitest';
import type { McqQuestion, TfQuestion } from '@/content/types';
import { templates } from '@/generators/C/C10';
import { answerOf, build, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';

/** All numbers in the cell beside a label. */
const nums = (q: McqQuestion, label: string, col = 1) => [...(cellOf(q, label, col) ?? '').matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => n(m[0]));
const one = (q: McqQuestion, label: string, col = 1) => nums(q, label, col)[0] ?? NaN;

/** A printed process with a loss, as a list of who carries the cost after scrap: a route apart from the generator's. */
function lossFigures(q: McqQuestion) {
  const [units = NaN, price = NaN] = nums(q, 'Material introduced');
  const spent = units * price + one(q, 'Direct wages') + one(q, 'Production overheads');
  const expected = units - (units * one(q, 'Normal loss')) / 100;
  const scrap = one(q, 'Scrap value of lost units');
  const output = one(q, 'Good output');
  const left = spent - (units - expected) * scrap;
  const outputValue = (left * output) / expected;
  // What the good output does not take is the abnormal loss (or, negative, the gain).
  return { rate: outputValue / output, abnormal: left - outputValue, short: expected - output, scrap };
}

const stage = (q: McqQuestion) => {
  const [open = 0, openPct = 0] = nums(q, 'Opening work in progress');
  const [close = NaN, closePct = NaN] = nums(q, 'Closing work in progress');
  return { open, openPct, close, closePct, done: one(q, 'Units completed and transferred'), started: one(q, 'Units introduced') };
};

describe('C10 process costing: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C10.unit-cost-normal-loss': (q) => (rs(q)[0] ?? NaN) / (cap(q, /put ([\d,]+)/) * (1 - (pc(q)[0] ?? NaN) / 100)),
      'C10.unit-cost-with-scrap': (q) => lossFigures(q).rate,
      'C10.abnormal-loss-or-gain-units': (q) => {
        const expected = cap(q, /put ([\d,]+)/) * (1 - (pc(q)[0] ?? NaN) / 100);
        const got = cap(q, /got ([\d,]+)/);
        return `Abnormal ${got < expected ? 'loss' : 'gain'} of ${Math.round(Math.abs(expected - got)).toLocaleString('en-IN')} ${/ kg into/.test(q.prompt.text) ? 'kg' : 'litres'}`;
      },
      'C10.abnormal-loss-value': (q) => lossFigures(q).abnormal,
      'C10.abnormal-loss-written-off': (q) => {
        const f = lossFigures(q);
        expect(f.short).toBeGreaterThan(0);
        return f.abnormal - f.short * f.scrap;
      },
      'C10.abnormal-gain-value': (q) => -lossFigures(q).abnormal,
      'C10.abnormal-gain-to-profit': (q) => {
        const f = lossFigures(q);
        expect(f.short).toBeLessThan(0);
        return -f.abnormal + f.short * f.scrap;
      },
      'C10.scrap-money-with-gain': (q) => {
        const [input, output] = [cap(q, /put ([\d,]+)/), cap(q, /output was ([\d,]+)/)];
        expect(input - output).toBeLessThan((input * (pc(q)[0] ?? NaN)) / 100);
        return (input - output) * (rs(q)[0] ?? NaN);
      },
      'C10.output-after-two-processes': (q) => {
        const first = cap(q, /II\. ([\d,]+) (?:kg|litres)/);
        const second = first - (first * (pc(q)[0] ?? NaN)) / 100;
        return second - (second * (pc(q)[1] ?? NaN)) / 100;
      },
      'C10.unit-cost-second-process': (q) => {
        const [from = NaN, added = NaN, scrap = NaN] = rs(q);
        const [units, lost] = [cap(q, /received ([\d,]+)/), cap(q, /lost ([\d,]+)/)];
        return (from * units - scrap * lost + added) / (units - lost);
      },
      'C10.input-for-required-output': (q) => {
        // Try the keyed input going forward: it must give the output asked for.
        const input = n(answerOf(q));
        expect(pc(q).reduce((u, p) => u - (u * p) / 100, input)).toBeCloseTo(cap(q, /\. ([\d,]+) (?:kg|litres) of finished/), 6);
        return input;
      },
      'C10.final-cost-of-two-processes': (q) => {
        const [money, loss] = q.prompt.tables?.[0]?.rows ?? [];
        const units = [1, 2].reduce((u, i) => u - (u * n(loss?.[i])) / 100, cap(q, /2026 ([\d,]+)/));
        return (n(money?.[1]) + n(money?.[2])) / units;
      },
      'C10.transfer-price': (q) => {
        const [c, p] = [rs(q)[0] ?? NaN, pc(q)[0] ?? NaN];
        return q.prompt.text.includes('% on cost') ? (c * (100 + p)) / 100 : (c * 100) / (100 - p);
      },
      'C10.unrealised-profit-in-stock': (q) => ((rs(q)[1] ?? NaN) * (pc(q)[0] ?? NaN)) / (100 + (pc(q)[0] ?? NaN)),
      'C10.profit-realised': (q) => {
        const [price = NaN, cost = NaN, profit = NaN, stock = NaN, sales = NaN] = rs(q);
        expect(cost + profit).toBe(price);
        // Profit shown by the processes and the sale, less what is still in stock.
        return sales - (price - stock) + profit - (stock * profit) / price;
      },
      'C10.equivalent-units-of-closing-stock': (q) => (cap(q, /had ([\d,]+) units/) * (pc(q)[0] ?? NaN)) / 100,
      'C10.equivalent-units-no-opening': (q) => {
        const s = stage(q);
        expect(s.started).toBe(s.done + s.close);
        return s.started - (s.close * (100 - s.closePct)) / 100;
      },
      'C10.value-of-closing-stock': (q) => {
        const s = stage(q);
        const part = (s.close * s.closePct) / 100;
        return (one(q, 'Cost of material') / s.started) * s.close + (one(q, 'Labour and overheads') / (s.done + part)) * part;
      },
      'C10.fifo-work-on-opening-stock': (q) => cap(q, /with ([\d,]+) units/) * (1 - (pc(q)[0] ?? NaN) / 100),
      'C10.fifo-equivalent-units': (q) => {
        const s = stage(q);
        expect(s.open + s.started).toBe(s.done + s.close);
        return (s.open * (100 - s.openPct)) / 100 + (s.done - s.open) + (s.close * s.closePct) / 100;
      },
      'C10.average-equivalent-units': (q) => {
        const s = stage(q);
        return s.done + (s.close * s.closePct) / 100;
      },
      'C10.average-cost-per-unit': (q) => {
        const s = stage(q);
        return (
          (one(q, 'Material', 1) + one(q, 'Material', 2)) / (s.open + s.started) +
          (one(q, 'Labour and overheads', 1) + one(q, 'Labour and overheads', 2)) / (s.done + (s.close * s.closePct) / 100)
        );
      },
      'C10.fifo-cost-of-finished-units': (q) => {
        const [brought = NaN, material = NaN, conversion = NaN] = rs(q);
        const open = cap(q, /with ([\d,]+) units/);
        const fresh = cap(q, /transferred ([\d,]+)/) - open;
        return brought + (open * (100 - (pc(q)[0] ?? NaN)) * conversion) / 100 + fresh * material + fresh * conversion;
      },
    },
  });

  it('the place of the right figure among the sorted options does not give it away', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const places = [0, 0, 0, 0];
      let figures = true;
      for (let seed = 1; seed <= 200 && figures; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const values = q.options.map((o) => (/^(₹ )?[\d,]+$/.test(o.text) ? n(o.text) : NaN));
        figures = values.every(Number.isFinite);
        const place = values.filter((v) => v < n(answerOf(q))).length;
        places[place] = (places[place] ?? 0) + 1;
      }
      if (figures) expect(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.7);
    }
  });

  it('is mostly multiple choice, as Question 1 of the paper is', () => {
    expect(templates.filter((t) => t.kind === 'mcq').length / templates.length).toBeGreaterThanOrEqual(0.9);
  });

  it('true/false questions give both verdicts', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      const yes = Array.from({ length: 100 }, (_, i) => build<TfQuestion>(templates, t.id, i + 1).answer).filter(Boolean).length;
      expect(yes, t.id).toBeGreaterThan(30);
      expect(yes, t.id).toBeLessThan(70);
    }
  });

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const place = build<McqQuestion>(templates, 'C10.place-in-process-account', seed);
      const text = place.prompt.text;
      const want = /advertising|Commission|Money from selling/.test(text)
        ? 'Not in the process account'
        : /normal loss, which|Trimmings/.test(text)
          ? 'On the credit side, at scrap value only'
          : /^Good output|^Units lost/.test(text)
            ? 'On the credit side, at the cost of a good unit'
            : 'On the debit side';
      expect(answerOf(place), text).toBe(want);

      const method = build<McqQuestion>(templates, 'C10.fifo-or-average', seed);
      if (/opening (units|stock)/.test(method.prompt.text)) expect(['FIFO only', 'Weighted average only'], method.prompt.text).toContain(answerOf(method));
    }
  });
});
