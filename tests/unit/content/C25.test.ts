import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C25.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C25';
import { answerOf, at, build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const say = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')} ${x > 0 ? 'favourable' : 'adverse'}`;
const directed = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+) (adverse|favourable)/g)].map((m) => (m[2] === 'adverse' ? -1 : 1) * n(m[1]));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** One line of a mix: share, standard price, used, price paid. */
const lines = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => n(c)) as [number, number, number, number]);
const lossOf = (q: McqQuestion) => Number(/loss of (\d+)%/.exec(q.conventions.join(' '))![1]);

describe('C25 standard costing and material variances: templates', () => {
  templateSuite(templates, {
    atLeast: 28,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C25.standard-price-for-the-year': (q) => {
        const [a, b] = [cap(q, /for ([\d,]+) kg/), cap(q, /other ([\d,]+) kg/)];
        const [p = NaN, s = NaN, f = NaN] = rs(q);
        // At the right standard the year's price variance is nil.
        const x = n(answerOf(q));
        expect(a * (x - p - f) + b * (x - s - f)).toBeCloseTo(0, 6);
        return x;
      },
      'C25.standard-quantity-with-loss': (q) => {
        const x = n(answerOf(q));
        const kg = x / (rs(q)[0] ?? NaN) / 100;
        const loss = Number(/(\d+)% of the material/.exec(q.prompt.text)![1]);
        expect(kg * 1000 * (1 - loss / 100)).toBeCloseTo(cap(q, /holds ([\d,]+) g/), 6);
        return x;
      },
      'C25.variances-to-report': (q) => {
        const limit = Number(/than (\d+)%/.exec(q.prompt.text)![1]);
        const names = q.prompt.tables![0]!.rows.filter((r) => { const [s, a] = [n(r[1]), n(r[2])]; return a * 100 > s * (100 + limit) || a * 100 < s * (100 - limit); }).map((r) => r[0]);
        expect(names).toHaveLength(2);
        return names.join(' and ');
      },
      'C25.material-cost-variance': (q) => {
        // Usage and price found apart, then added.
        const [sp = NaN, paid = NaN] = rs(q);
        const used = cap(q, /used ([\d,]+) kg/);
        return say((cap(q, /and made ([\d,]+)/) * cap(q, /is (\d+) kg/) - used) * sp + (used * sp - paid));
      },
      'C25.material-usage-variance': (q) => {
        const sp = rs(q)[0] ?? NaN;
        return say(cap(q, /, ([\d,]+) were/) * cap(q, /is (\d+) kg/) * sp - cap(q, /from ([\d,]+) kg/) * sp);
      },
      'C25.price-variance-on-use': (q) => {
        const [paid = NaN, sp = NaN] = rs(q);
        const used = cap(q, /used ([\d,]+) kg/);
        return say(used * (sp - paid / used));
      },
      'C25.price-variance-on-purchase': (q) => {
        const [sp = NaN, paid = NaN] = rs(q);
        // Stock account at standard price: opening + purchases = used + closing.
        const [open, close, used] = [cap(q, /began with ([\d,]+)/) * sp, cap(q, /ended with ([\d,]+)/) * sp, cap(q, /and ([\d,]+) kg were/) * sp];
        return say(used + close - open - paid);
      },
      'C25.price-variance-with-two-lots': (q) => {
        const [p0 = NaN, p1 = NaN, sp = NaN] = rs(q);
        const [o, b, c] = [cap(q, /with ([\d,]+) kg/), cap(q, /bought ([\d,]+)/), cap(q, /had ([\d,]+) kg left/)];
        return say((o + b - c) * sp - (o * p0 + (b - c) * p1));
      },
      'C25.amount-paid-worked-back': (q) => {
        const [cost = NaN, usage = NaN] = directed(q);
        const [used, sp] = [cap(q, /used ([\d,]+) kg/), cap(q, /price is ₹ ([\d,]+)/)];
        const paid = n(answerOf(q));
        expect(used * sp - paid).toBe(cost - usage);
        return paid;
      },
      'C25.quantity-used-worked-back': (q) => {
        const [cost = NaN, price = NaN] = directed(q);
        const used = n(answerOf(q));
        expect((cap(q, /made ([\d,]+)/) * cap(q, /is (\d+) kg/) - used) * cap(q, /at ₹ ([\d,]+) a kg/)).toBe(cost - price);
        return used;
      },
      'C25.usage-from-a-change-in-price': (q) => {
        const [each = NaN, paid = NaN] = rs(q);
        const pct = Number(/at (\d+)%/.exec(q.prompt.text)![1]) * (/above/.test(q.prompt.text) ? 1 : -1);
        return say(cap(q, /made ([\d,]+)/) * each - paid / (1 + pct / 100));
      },
      'C25.usage-of-two-materials': (q) => {
        const units = cap(q, /made ([\d,]+) units/);
        const rows = q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => n(c)) as [number, number, number, number]);
        // Cost variance less price variance.
        const cost = add(rows.map(([per, sp, used, ap]) => units * per * sp - used * ap));
        return say(cost - add(rows.map(([, sp, used, ap]) => used * (sp - ap))));
      },
      'C25.quantity-in-the-standard-mix': (q) => {
        const name = /quantity of (.+?) used/.exec(q.prompt.text)![1]!;
        const row = q.prompt.tables![0]!.rows.find((r) => r[0]!.toLowerCase() === name)!;
        return (n(row[1]) * add(lines(q).map((l) => l[2]))) / 100;
      },
      'C25.mix-of-two-materials': (q) => {
        // With two materials: kilograms moved × the difference of the two prices.
        const [a, b] = lines(q) as [[number, number, number, number], [number, number, number, number]];
        return say(((a[0] * (a[2] + b[2])) / 100 - a[2]) * (a[1] - b[1]));
      },
      'C25.mix-of-three-materials': (q) => {
        // Average standard price of the standard mix against that of the actual mix.
        const l = lines(q);
        const total = add(l.map((x) => x[2]));
        return say(total * (add(l.map((x) => x[0] * x[1])) / 100 - add(l.map((x) => x[2] * x[1])) / total));
      },
      'C25.yield-from-the-loss': (q) => {
        const [input, output, good] = [cap(q, /, ([\d,]+) kg of material gave/), cap(q, /gave ([\d,]+) kg/), cap(q, /give (\d+) kg/)];
        return say(((output * 100) / good - input) * ((rs(q)[0] ?? NaN) / 100));
      },
      'C25.yield-of-a-mix': (q) => {
        // From the output: kilograms gained × standard material cost of a kilogram of output.
        const l = lines(q);
        const good = 1 - lossOf(q) / 100;
        return say((cap(q, /output was ([\d,]+)/) - add(l.map((x) => x[2])) * good) * (add(l.map((x) => x[0] * x[1])) / 100 / good));
      },
      'C25.yield-from-the-other-variances': (q) => {
        const [each = NaN, paid = NaN] = rs(q);
        const [price = NaN, mix = NaN] = directed(q);
        // Bridge from the amount paid up to the standard cost.
        return say(cap(q, /made ([\d,]+) units/) * each - (paid + price + mix));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('mix and yield data are sound: a whole mix, and a loss that leaves whole kilograms', () => {
    for (const id of ['C25.mix-of-two-materials', 'C25.mix-of-three-materials', 'C25.yield-of-a-mix']) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        const l = lines(q);
        expect(add(l.map((x) => x[0]))).toBe(100);
        const out = cap(q, /output was ([\d,]+)/);
        expect(out).toBeLessThan(add(l.map((x) => x[2])));
        expect(l.every((x) => x[2] > 0 && x[3] !== x[1])).toBe(true);
      }
    }
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C25.yield-from-the-loss', seed);
      expect(cap(q, /gave ([\d,]+) kg/)).toBeLessThan(cap(q, /, ([\d,]+) kg of material gave/));
    }
  });
});
