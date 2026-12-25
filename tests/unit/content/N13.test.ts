import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/N/N13.pack';
import { templates } from '@/generators/N/N13';
import { factor } from '@/generators/N/N13.shared';
import { answerOf, at, build, cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
/** Total hours for n units: first time × n × printed factor, added up unit by unit. */
const upTo = (q: McqQuestion, first: number, n: number) => (n === 0 ? 0 : n === 1 ? first : Math.round(first * n * at(q, String(n)) * 1000) / 1000);

describe('N13 the learning curve: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N13.more-hours-for-twice-the-output': (q) => {
        const n = cap(q, /has built (\d+) /);
        const before = n * 1000;
        return (100 * (2 * n * 10 * pc(q)[0]! - before)) / before;
      },
      'N13.wages-for-a-number-of-lots': (q) => {
        const [all, lot] = [cap(q, /first (\d+) [a-z ]+\*\*/), cap(q, /in lots of (\d+)/)];
        return (all / lot) * cap(q, /first lot took ([\d,]+)/) * Number(/curve is ([\d.]+)\. /.exec(q.prompt.text)![1]) * rs(q)[0]!;
      },
      'N13.money-missing-at-the-first-delivery': (q) => {
        const [n, first] = [cap(q, /builds (\d+) /), cap(q, /first one takes ([\d,]+)/)];
        let avg = first;
        for (let k = 1; k < n; k *= 2) avg = (avg * pc(q)[0]!) / 100;
        return (first - avg) * rs(q)[0]!;
      },
      'N13.rate-over-two-doublings': (q) => {
        const early = cap(q, /took ([\d,]+) hours in all/) / cap(q, /The first (\d+) /);
        const late = cap(q, /finished, ([\d,]+) hours/) / cap(q, /When (\d+) were/);
        return [50, 70, 75, 80, 85, 90, 95].find((r) => Math.abs((early * r * r) / 1e4 - late) < 0.01)!;
      },
      'N13.rate-from-the-logs': (q) => {
        const [first, x, total] = [cap(q, /took ([\d,]+) hours\. After/), cap(q, /After (\d+) of them/), cap(q, /of them ([\d,]+) hours have/)];
        // The rate whose curve comes closest to the hours on record.
        const miss = (r: number) => Math.abs(first * x ** (1 + Math.log2(r / 100)) - total);
        return Array.from({ length: 49 }, (_, i) => i + 51).sort((a, b) => miss(a) - miss(b))[0]!;
      },
      'N13.hours-of-the-middle-batch': (q) => {
        const [a, b, first] = [cap(q, /other: (\d+), then/), cap(q, /, then (\d+), then/), cap(q, /takes ([\d,]+) hours, and/)];
        return upTo(q, first, a + b) - upTo(q, first, a);
      },
      'N13.what-the-next-unit-takes': (q) => {
        const b = Number(/b = −(0\.\d+)/.exec((q.conventions ?? []).join(' '))![1]);
        const avg = cap(q, /for all \d+ is (\d+) hours/);
        return Math.round((avg - avg * b) * 10) / 10;
      },
      'N13.first-unit-that-costs-less-than-its-price': (q) => {
        const [price, material, hour] = rs(q) as [number, number, number];
        const first = cap(q, /first one takes ([\d,]+)/);
        const cost = (n: number) => material + hour * (upTo(q, first, n) - upTo(q, first, n - 1));
        return `Number ${[1, 2, 3, 4, 5, 6, 7, 8].find((n) => cost(n) < price)}`;
      },
      'N13.order-in-which-the-learning-ends': (q) => {
        const [first, made, more, end] = [cap(q, /took ([\d,]+) hours, on/), cap(q, /has built (\d+) /), cap(q, /Now (\d+) more/), cap(q, /number \*\*(\d+)\*\*/)];
        const last = upTo(q, first, end) - upTo(q, first, end - 1);
        let hours = upTo(q, first, end) - upTo(q, first, made);
        for (let n = end + 1; n <= made + more; n++) hours += last;
        return hours;
      },
      'N13.loss-when-the-customer-stops': (q) => {
        const [all, done, first] = [cap(q, /to build (\d+) /), cap(q, /After (\d+) have/), cap(q, /took ([\d,]+) hours, a/)];
        return (upTo(q, first, done) - (done * upTo(q, first, all)) / all) * rs(q)[0]!;
      },
      'N13.most-to-pay-a-supplier': (q) => {
        const [material, hour, rent] = rs(q) as [number, number, number];
        const [made, more, first] = [cap(q, /has built (\d+) /), cap(q, /needs (\d+) more/), cap(q, /took ([\d,]+) hours, and/)];
        return material + (rent + hour * (upTo(q, first, made + more) - upTo(q, first, made))) / more;
      },
      'N13.hours-after-a-long-break': (q) => {
        const [first, keeps, more] = [cap(q, /took ([\d,]+) hours, on/), cap(q, /only (\d+) so far/), cap(q, /Now (\d+) more/)];
        return upTo(q, first, keeps + more) - upTo(q, first, keeps);
      },
      'N13.a-second-team-that-starts-new': (q) => {
        const [first, made, old, fresh] = [cap(q, /took ([\d,]+) hours, on/), cap(q, /has built (\d+) /), cap(q, /to build (\d+) of/), cap(q, /team\*\* (\d+)/)];
        const T = (n: number) => upTo(q, first, n);
        return rs(q)[0]! * (T(made + old) + T(fresh) - T(made + old + fresh));
      },
      'N13.variance-that-learning-does-not-explain': (q) => {
        const made = /April the first one/.test(q.prompt.text) ? 1 : cap(q, /April the first (\d+) /);
        const [first, more, real] = [cap(q, /at ([\d,]+) hours, the/), cap(q, /in May (\d+) more/), cap(q, /more, in ([\d,]+) hours/)];
        const v = (upTo(q, first, made + more) - upTo(q, first, made) - real) * rs(q)[0]!;
        return `${inr(v)} ${v > 0 ? 'favourable' : 'adverse'}`;
      },
      'N13.what-the-records-tell': (q) => {
        const [one, two, four, eight] = ['1', '2', '4', '8'].map((n) => at(q, n)) as [number, number, number, number];
        const r = (100 * two) / (2 * one);
        const late = (eight - four) / 4;
        if (Math.abs((four - two) / 2 - (two - one)) < 0.01) return `The ${r}% curve ends with number 2; each later one takes the same time as this one`;
        if (Math.abs(late - four / 4) < 0.01) return `The ${r}% curve holds for 4; then the work begins again like number 1`;
        return Math.abs(eight - (four * 2 * r) / 100) < 0.01 ? `The ${r}% curve holds for all 8` : `The ${r}% curve holds for 4; then the learning is slower`;
      },
    },
  });
  intermediateChecks(templates, pack);

  const sample = (id: string, n = 200) => Array.from({ length: n }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)));

  it('the records tell each of the four stories', () => {
    const seen = sample('N13.what-the-records-tell').map((a) => /for all 8|number 2;|number 1$|slower/.exec(a)![0]);
    for (const k of new Set(seen)) expect(seen.filter((x) => x === k).length).toBeGreaterThan(25);
    expect(new Set(seen).size).toBe(4);
  });

  it('where learning is slower, the later units still take fewer hours than the ones before', () => {
    let slow = 0;
    for (let s = 1; s <= 200; s++) {
      const q = build<McqQuestion>(templates, 'N13.what-the-records-tell', s);
      if (!answerOf(q).endsWith('slower')) continue;
      slow += 1;
      expect((at(q, '8') - at(q, '4')) / 4).toBeLessThan((at(q, '4') - at(q, '2')) / 2);
    }
    expect(slow).toBeGreaterThan(25);
  });

  it('the part of a variance that learning explains is never put above the whole', () => {
    for (let s = 1; s <= 200; s++) {
      const q = build<McqQuestion>(templates, 'N13.variance-that-learning-does-not-explain', s);
      const [whole, part] = [...q.explanation.matchAll(/₹ ([0-9,]+)/g)].map((m) => Number(m[1]!.replace(/,/g, ''))) as [number, number];
      expect(/ of it was to be expected/.test(q.explanation)).toBe(part < whole);
    }
  });

  it('a factor that ends in a half is rounded up, as in a printed table', () => {
    expect([factor(4, 85), factor(4, 75), factor(2, 85), factor(8, 85)]).toEqual([0.723, 0.563, 0.85, 0.614]);
  });

  it('beyond the end of learning an order takes more hours than the curve promises', () => {
    for (let s = 1; s <= 300; s++) {
      const q = build<McqQuestion>(templates, 'N13.order-in-which-the-learning-ends', s);
      const [first, made, more] = [cap(q, /took ([0-9,]+) hours, on/), cap(q, /has built ([0-9]+) /), cap(q, /Now ([0-9]+) more/)];
      expect(Number(answerOf(q).replace(/[^0-9]/g, ''))).toBeGreaterThan(upTo(q, first, made + more) - upTo(q, first, made));
    }
  });

  it('what is left of the variance is adverse in some months and favourable in others', () => {
    const bad = sample('N13.variance-that-learning-does-not-explain').filter((a) => a.endsWith('adverse')).length;
    expect(bad).toBeGreaterThan(50);
    expect(bad).toBeLessThan(150);
  });

  it('the first unit that pays is not always the same', () => {
    expect(new Set(sample('N13.first-unit-that-costs-less-than-its-price')).size).toBeGreaterThanOrEqual(3);
  });
});
