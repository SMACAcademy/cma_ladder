import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V37.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/V/V37';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const s = (x: string | undefined) => Number((x ?? 'x').replace('−', '-').replace(/[^\d.-]/g, ''));
const rows = (q: Question) => q.prompt.tables![0]!.rows;
const d = (q: Question, re: RegExp) => Number(re.exec(q.prompt.text)![1]);
const gap = (x: number) => `${x < 0 ? '−' : '+'}${Number(Math.abs(x).toFixed(2))} point${Math.abs(Math.abs(x) - 1) < 1e-9 ? '' : 's'}`;
const line = (q: Question) => [d(q, /share = ([\d.]+) \+/), d(q, /\+ ([\d.]+) × market/)] as const;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe('V37 efficient market hypothesis: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V37.price-after-half-expected-news': (q) => {
        const p = n(answerOf(q));
        const [w, chance, today] = [cap(q, /add ₹ (\d+) crore/) / cap(q, /has (\d+) crore/), cap(q, /chance at (\d+)%/) / 100, cap(q, /stands at ₹ (\d+)/)];
        const good = !/refused|against the company|rival|Another supplier|another supplier/.test(q.prompt.text.split('Now the news comes')[1]!);
        // The two possible prices differ by the whole value, and today is their average.
        const [yes, no] = good ? [p, p - w] : [p + w, p];
        expect(chance * yes + (1 - chance) * no, q.id).toBeCloseTo(today, 6);
        return p;
      },
      'V37.best-forecast-after-a-rise': (q) => {
        const p = n(answerOf(q));
        const start = cap(q, /stands at ₹ ([\d,]+)/);
        expect((p + cap(q, /dividend of ₹ (\d+)/)) / start - 1).toBeCloseTo(cap(q, /require (\d+)%/) / 100, 9);
        return p;
      },
      'V37.abnormal-return-of-a-day': (q) => {
        const [a, b] = line(q);
        const [, up, r, mUp, m] = /the share (rose|fell) by ([\d.]+)% and the market (rose|fell) by ([\d.]+)%/.exec(q.prompt.text)!;
        return gap((up === 'rose' ? 1 : -1) * Number(r) - b * (mUp === 'rose' ? 1 : -1) * Number(m) - a);
      },
      'V37.cumulative-abnormal-return': (q) => {
        const [a, b] = line(q);
        const sum = (i: number) => rows(q).reduce((t, r) => t + s(r[i]), 0);
        return gap(sum(1) - b * sum(2) - 4 * a);
      },
      'V37.part-of-the-move-before-the-news': (q) => {
        const xs = rows(q).map((r) => s(r[1]!.replace('+', '')));
        return ((xs[0]! + xs[1]! + xs[2]!) / (mean(xs) * 5)) * 100;
      },
      'V37.is-the-average-more-than-chance': (q) => {
        const [x, sd] = pc(q) as [number, number];
        const t = x / (sd / Math.sqrt(cap(q, /For (\d+) companies/)));
        return `${t.toFixed(2)} standard errors: ${t > 2 ? 'more than chance explains' : 'chance alone may explain it'}`;
      },
      'V37.count-the-runs': (q) => {
        const signs = q.prompt.text.split('\n\n')[1]!.split(' ');
        expect(signs).toHaveLength(16);
        let runs = 1;
        for (let i = 1; i < 16; i++) if (signs[i] !== signs[i - 1]) runs++;
        return `${runs} runs`;
      },
      'V37.verdict-of-the-runs-test': (q) => {
        const [u, f] = [cap(q, /rose on (\d+)/), cap(q, /fell on (\d+)/)];
        const z = (cap(q, /were (\d+) runs/) - ((2 * u * f) / (u + f) + 1)) / cap(q, /deviation of ([\d.]+\d)/);
        return `z = ${z < 0 ? '−' : '+'}${Math.abs(z).toFixed(2)}: ${z < -1.96 ? 'moves tend to go on' : z > 1.96 ? 'moves tend to turn round' : 'no more than chance gives'}`;
      },
      'V37.serial-correlation-of-six-days': (q) => {
        const xs = /in percent: ([^.]+)\./.exec(q.prompt.text)![1]!.split(', ').map((x) => s(x.replace('+', '')));
        expect(mean(xs)).toBeCloseTo(0, 9);
        let [top, bottom] = [0, 0];
        xs.forEach((x, i) => { bottom += x * x; if (i > 0) top += x * xs[i - 1]!; });
        const r = top / bottom;
        return `${r < 0 ? '−' : '+'}${Math.abs(r).toFixed(2)}`;
      },
      'V37.small-edge-against-its-costs': (q) => {
        const f = d(q, /correlation of \+(0\.\d+)/) * d(q, /rose by ([\d.]+)%/);
        const c = d(q, /cost ([\d.]+)%\?/);
        return `${Number((f + 1e-9).toFixed(2))}%: ${f > c ? 'buying pays after costs' : 'costs eat up the gain'}`;
      },
      'V37.filter-rule-after-costs': (q) => {
        const xs = rows(q).map((r) => Number(r[1]));
        const [size, cost] = [d(q, /rule of (\d)%/) / 100, d(q, /costs of ([\d.]+)%/) / 100];
        const buy = xs.findIndex((x, i) => i > 0 && x >= Math.min(...xs.slice(0, i)) * (1 + size));
        const sell = xs.findIndex((x, i) => i > buy && x <= Math.max(...xs.slice(buy, i)) * (1 - size));
        expect(buy).toBeGreaterThan(0);
        expect(sell).toBeGreaterThan(buy);
        const net = Math.round(1000 * (xs[sell]! - xs[buy]! - cost * (xs[sell]! + xs[buy]!)));
        return `${net < 0 ? 'Loss' : 'Gain'} of ₹ ${Math.abs(net).toLocaleString('en-IN')}`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('verdicts of every kind come up often enough', () => {
    const count = (id: string, re: RegExp) => Array.from({ length: 300 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1))).filter((x) => re.test(x)).length;
    const both: [string, RegExp][] = [
      ['V37.is-the-average-more-than-chance', /more than chance/], ['V37.small-edge-against-its-costs', /pays/], ['V37.abnormal-return-of-a-day', /^\+/],
      ['V37.cumulative-abnormal-return', /^\+/], ['V37.serial-correlation-of-six-days', /^\+/], ['V37.verdict-of-the-runs-test', /go on/],
      ['V37.verdict-of-the-runs-test', /turn/], ['V37.verdict-of-the-runs-test', /no more/], ['V37.filter-rule-after-costs', /^Gain/],
    ];
    for (const [id, re] of both) {
      expect(count(id, re), `${id} ${re}`).toBeGreaterThan(50);
      expect(count(id, re), `${id} ${re}`).toBeLessThan(230);
    }
  });

  it('the printed steps give the printed answer', () => {
    for (let s = 1; s <= 400; s++) {
      for (const [id, last] of [['V37.verdict-of-the-runs-test', 1], ['V37.is-the-average-more-than-chance', 1]] as const) {
        const q = build<McqQuestion>(templates, id, s);
        const t = q.working[last]!.text.replace(/−/g, '-');
        const [lhs, rhs] = t.split(' = ') as [string, string];
        const [a, b, c] = [...lhs.matchAll(/[\d.]+/g)].map((m) => Number(m[0]));
        const value = c === undefined ? a! / b! : (a! - b!) / c;
        expect(Math.abs(value - Number(rhs)), `${q.id}: ${t}`).toBeLessThanOrEqual(0.005 + 1e-9);
      }
    }
  });
  it('no change is written without a sign, and one of a thing stays singular', () => {
    for (const t of templates) for (let s = 1; s <= 60; s++) expect(JSON.stringify(build(templates, t.id, s))).not.toMatch(/[+−]0 points|(?<![\d,.])1 (?:points|runs|days|shares)\b|₹ [\d,.]+ (?:are|were) (?:left|paid)/);
  });
});
