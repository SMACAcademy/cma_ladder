import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R01.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/R/R01';
import { answerOf, build, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const d = (q: Question, re: RegExp) => Number(re.exec(q.prompt.text)![1]!.replace(/,/g, ''));
const z = (q: Question) => Number(/−([\d.]+) standard/.exec(q.conventions.join(' '))![1]);
const list = (q: Question, re: RegExp) => re.exec(q.prompt.text)![1]!.split(', ').map(Number).sort((a, b) => b - a);

describe('R01 financial risks and value at risk: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      // Back from the answer to what the question gives.
      'R01.value-at-risk-of-one-day': (q) => {
        const x = n(answerOf(q));
        expect((x / z(q) / d(q, /worth ₹ ([\d,]+)/)) * 100).toBeCloseTo(pc(q)[0]!, 4);
        expect(z(q)).toBe(pc(q)[1] === 95 ? 1.65 : 2.33);
        return x;
      },
      'R01.how-many-days-beyond-the-limit': (q) => {
        const k = (d(q, /of (\d+) days/) * (100 - pc(q)[0]!)) / 100;
        return `On about ${Math.round(k)} day${k === 1 ? '' : 's'}`;
      },
      'R01.from-one-day-to-several': (q) => {
        const days = d(q, /(\d+) (?:trading )?days/);
        const x = d(q, /is ₹ ([\d.]+) lakh/);
        return q.prompt.text.includes('for **one day**') ? x * Number(Math.sqrt(days).toFixed(3)) : x / Math.sqrt(days);
      },
      'R01.one-day-from-a-yearly-spread': (q) => {
        const days = Number(/Take (\d+) trading/.exec(q.conventions.join(' '))![1]);
        return (d(q, /worth ₹ (\d+) lakh/) * z(q) * pc(q)[0]!) / Math.sqrt(days) / 100;
      },
      'R01.two-positions-together': (q) => {
        const [a, b] = [...q.prompt.text.matchAll(/₹ ([\d.]+) lakh/g)].map((m) => Number(m[1])) as [number, number];
        const r = Number(/returns is ([−+][\d.]+\d)/.exec(q.prompt.text)![1]!.replace('−', '-'));
        // Cosine rule with the angle whose cosine is the correlation.
        const angle = Math.acos(r);
        return Math.hypot(a + b * Math.cos(angle), b * Math.sin(angle));
      },
      'R01.value-at-risk-of-a-year-with-a-gain': (q) => {
        const x = n(answerOf(q));
        const v = d(q, /worth ₹ (\d+) lakh/);
        // The bad case lies z deviations below the expected value.
        expect((v * (1 + pc(q)[0]! / 100) - (v - x)) / ((v * pc(q)[1]!) / 100)).toBeCloseTo(z(q), 2);
        return x;
      },
      'R01.value-at-risk-of-a-bond-fund': (q) => {
        const mod = Math.round((d(q, /duration is ([\d.]+) years/) / (1 + pc(q)[0]! / 100)) * 100) / 100;
        return d(q, /worth ₹ (\d+) lakh/) * mod * z(q) * d(q, /yield is (\d+) basis/) * 1e-4;
      },
      'R01.may-the-position-be-added': (q) => {
        const [a, b] = [d(q, /one day is ₹ (\d+) lakh/), (d(q, /worth ₹ (\d+) lakh/) * d(q, /deviation of ([\d.]+)%/) * 2.33) / 100];
        const r = Number(/correlation of ([−+][\d.]+\d)/.exec(q.prompt.text)![1]!.replace('−', '-'));
        const t = Math.sqrt(a * a + b * b + 2 * r * a * b);
        return `₹ ${t.toFixed(2)} lakh: ${t > d(q, /limit is ₹ (\d+) lakh/) ? 'above the limit' : 'within the limit'}`;
      },
      'R01.value-at-risk-from-past-results': (q) => {
        const x = n(answerOf(q));
        const xs = list(q, /dates: ([\d, ]+)\./);
        expect(xs.filter((l) => l > x).length / d(q, /last (\d+) trading/)).toBeCloseTo(1 - pc(q)[0]! / 100, 9);
        expect(xs).toContain(x);
        return x;
      },
      'R01.average-loss-beyond-the-limit': (q) => {
        const k = Math.round(d(q, /last (\d+) trading/) * (1 - pc(q)[0]! / 100));
        const xs = list(q, /lakh: ([\d, ]+)\./);
        expect(new Set(xs).size).toBe(xs.length);
        return xs.slice(0, k).reduce((a, b) => a + b / k, 0);
      },
      'R01.cheapest-response-on-average': (q) => {
        const t = q.prompt.text;
        const [p, less] = pc(q) as [number, number];
        const [loss, guard, premium, own] = [/then cost ₹ ([\d,]+)\./, /(?:guard|warden|firm) for ₹ ([\d,]+)/, /premium of ₹ ([\d,]+)/, /first ₹ ([\d,]+)/].map((re) => Number(re.exec(t)![1]!.replace(/,/g, ''))) as [number, number, number, number];
        const costs = { Accept: (loss * p) / 100, Reduce: guard + (loss * less) / 100, Transfer: premium + (own * p) / 100 };
        const [name, x] = Object.entries(costs).sort((a, b) => a[1] - b[1])[0]!;
        return `${name}: ₹ ${x.toLocaleString('en-IN')} a year`;
      },
      'R01.expected-loss-of-a-loan': (q) => {
        const [p, i, back] = pc(q) as [number, number, number];
        return d(q, /lent ₹ ([\d,]+)/) * (1 + i / 100) * (p / 100) * (1 - back / 100);
      },
      'R01.expected-loss-with-security': (q) => {
        const [drawn, extra, cost, p] = pc(q).map((x) => x / 100) as [number, number, number, number];
        const line = d(q, /line of ₹ ([\d,]+)/);
        return p * (line * drawn + line * (1 - drawn) * extra - d(q, /bring ₹ ([\d,]+)/) * (1 - cost));
      },
      'R01.expected-loss-of-three-loans': (q) => q.prompt.tables![0]!.rows.reduce((t, r) => t + n(r[1]!) * n(r[2]!) * n(r[3]!) * 1e-4, 0),
      'R01.does-the-loan-pay-for-its-risk': (q) => {
        const [rate, money, office, p, lost] = pc(q) as [number, number, number, number, number];
        const x = Math.round(d(q, /lend ₹ ([\d,]+)/) * ((rate - money - office) / 100 - (p * lost) / 1e4));
        return `${x > 0 ? 'Yes' : 'No'}: ₹ ${Math.abs(x).toLocaleString('en-IN')} ${x > 0 ? 'is left' : 'is missing'}`;
      },
      'R01.highest-fee-for-a-guarantee': (q) => {
        const [p, lost, part] = pc(q) as [number, number, number];
        return d(q, /lent ₹ ([\d,]+)/) * p * lost * part * 1e-6 + d(q, /save ₹ ([\d,]+)/);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('verdicts of both kinds come up', () => {
    for (const [id, words] of [['R01.may-the-position-be-added', ['above', 'within']], ['R01.does-the-loan-pay-for-its-risk', ['Yes', 'No']], ['R01.cheapest-response-on-average', ['Accept', 'Reduce', 'Transfer']]] as const) {
      const seen = words.map(() => 0);
      for (let s = 1; s <= 300; s++) {
        const q = build<McqQuestion>(templates, id, s);
        words.forEach((w, i) => { if (answerOf(q).includes(w)) seen[i]!++; });
      }
      expect(Math.min(...seen), `${id} ${seen}`).toBeGreaterThan(60);
    }
  });

  it('sums and percentages take the singular, and a holding that lowers the risk is said to do so', () => {
    let lower = 0;
    for (const t of templates) for (let s = 1; s <= 200; s++) {
      const text = JSON.stringify(build(templates, t.id, s));
      expect(text, `${t.id} ${s}`).not.toMatch(/% (?:of the \w+ )?(?:are|were) (?:lost|drawn)|₹ [\d,.]+ (?:are|were) (?:left|missing)|₹ -|(?<![\d,.])1 (?:days|loans|losses)\b/);
      if (text.includes('even lowers the risk')) lower++;
    }
    expect(lower).toBeGreaterThan(0);
  });
  it('a year with an expected gain: leaving out z means spread less return', () => {
    let seen = 0;
    for (let s = 1; s <= 200; s++) {
      const q = build<McqQuestion>(templates, 'R01.value-at-risk-of-a-year-with-a-gain', s);
      const slip = q.errors!.find((e) => e.mistake === 'Left out the z value.');
      if (!slip) continue;
      seen++;
      const [m, sd] = pc(q) as [number, number];
      expect(n(q.options.find((o) => o.id === slip.value)!.text)).toBeCloseTo((d(q, /worth ₹ (\d+) lakh/) * (sd - m)) / 100, 2);
    }
    expect(seen).toBeGreaterThan(40);
  });
});
