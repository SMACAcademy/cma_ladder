import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K20.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K20';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
/** A printed amount with its sign. */
const s = (x: string | undefined) => (/^\s*−/.test(x ?? '') ? -1 : 1) * n((x ?? '').replace(/^\s*−/, ''));
const show = (x: number) => `${x < 0 ? '−' : ''}₹ ${Math.abs(Math.round(x)).toLocaleString('en-IN')}`;
/** Factors printed for year 1 and year 2. */
const fs = (q: McqQuestion) => (q.prompt.text.match(/0\.\d{3}/g) ?? []).map(Number);
const share = (q: McqQuestion) => pc(q).map((x) => x / 100);

describe('K20 decision trees and the value of information: templates', () => {
  templateSuite(templates, {
    atLeast: 23,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K20.branch-in-money-of-today': (q) => {
        const [c, y, hi, lo] = rs(q) as [number, number, number, number];
        const [f1, f2] = fs(q) as [number, number];
        const p = share(q)[0]!;
        return y * f1 + f2 * (lo + p * (hi - lo)) - c;
      },
      'K20.average-cost-of-up-to-two-tries': (q) => {
        const [c1, c2, buy] = rs(q) as [number, number, number];
        const [a, b] = share(q) as [number, number];
        return c1 + (1 - a) * c2 + (1 - a) * (1 - b) * buy;
      },
      'K20.plan-with-a-second-try': (q) => {
        const [c1, c2, win] = rs(q) as [number, number, number];
        const [a, b] = share(q) as [number, number];
        return a * win + (1 - a) * Math.max(0, b * win - c2) - c1;
      },
      'K20.order-of-two-tests': (q) => {
        const [x, y] = rs(q) as [number, number];
        const [a, b] = share(q) as [number, number];
        const names = [...q.prompt.text.matchAll(/The (\w+ test) costs/g)].map((m) => m[1]!);
        // The first test comes first if its cost for each case it sorts out is lower.
        const one = x / (1 - a) < y / (1 - b);
        const name = names[one ? 0 : 1]!;
        return `${name[0]!.toUpperCase()}${name.slice(1)} first, ${show(one ? x + a * y : y + b * x)} on average`;
      },
      'K20.best-first-step': (q) => {
        const [big, small, grow] = rows(q) as [string[], string[], string[]];
        const [f1, f2] = fs(q) as [number, number];
        const p = share(q)[0]!;
        const large = f2 * (p * n(big[3]) + (1 - p) * n(big[4])) - n(big[1]);
        const little = p * Math.max(f2 * n(small[3]), f2 * n(grow[3]) - f1 * n(grow[1])) + (1 - p) * f2 * n(small[4]) - n(small[1]);
        return little > large ? `Start small, worth ${show(little)} today` : `Build large now, worth ${show(large)} today`;
      },
      'K20.worth-of-the-right-to-grow': (q) => {
        const [c, g, st] = rs(q) as [number, number, number];
        const [f1, f2] = fs(q) as [number, number];
        return share(q)[0]! * ((g - st) * f2 - c * f1);
      },
      'K20.build-now-or-wait-a-year': (q) => {
        const [c, g, b, lost] = rs(q) as [number, number, number, number];
        const p = share(q)[0]!;
        const now = p * g + (1 - p) * b - c;
        const wait = p * (g - lost - c) * fs(q)[0]!;
        expect(b - lost).toBeLessThan(c);
        return now > wait ? `Build now, worth ${show(now)} today` : `Wait a year, worth ${show(wait)} today`;
      },
      'K20.chance-that-the-plan-reaches-its-aim': (q) => {
        const [c, c2, aim] = rs(q) as [number, number, number];
        const p = share(q)[0]!;
        const [g, l] = rows(q).map((r) => [Number(r[1]!.replace('%', '')), n(r[2]), n(r[3])]) as [number[], number[]];
        const part = (r: number[], cost: number) => (r[1]! - cost >= aim ? r[0]! : 0) + (r[2]! - cost >= aim ? 100 - r[0]! : 0);
        return p * part(g, c + c2) + (1 - p) * part(l, c);
      },
      'K20.best-plan-whose-worst-end-can-be-borne': (q) => {
        const own = cap(q, /more than ₹ (\d+) lakh/);
        const all = rows(q).map((r) => {
          const ps = r[4]!.split('; ').map(Number);
          return { name: r[0]!, mean: add(ps.map((p, i) => p * s(r[i + 1]))), worst: s(r[3]) };
        });
        const top = [...all].sort((a, b) => b.mean - a.mean);
        expect(top[0]!.worst).toBeLessThan(-own);
        return top.find((x) => x.worst >= -own)!.name;
      },
      'K20.chance-at-which-a-pilot-pays': (q) => {
        const [c, win, lose, sale = 0] = rs(q) as [number, number, number, number?];
        const p = share(q)[0]!;
        const x = n(answerOf(q)) / 100;
        const main = p * win - (1 - p) * lose;
        expect(Math.abs(x * main + (1 - x) * sale - c)).toBeLessThanOrEqual(0.000051 * main);
        return (100 * (c - sale)) / (main - sale);
      },
      'K20.offer-at-which-giving-up-is-right': (q) => {
        const [, repair, hi, lo] = rs(q) as [number, number, number, number];
        const p = share(q)[0]!;
        return p * hi - (1 - p) * lo - repair;
      },
      'K20.most-to-pay-for-sure-news': (q) => {
        const [win, lose] = rs(q) as [number, number];
        const p = share(q)[0]!;
        return Math.min(p * win, (1 - p) * lose);
      },
      'K20.news-about-one-of-two-doubts': (q) => {
        const [price, fixed, , c2] = rs(q) as [number, number, number, number];
        const [pd, pc2] = share(q) as [number, number];
        const m = /will be ([\d,]+) \w+ \(chance \d+%\) or ([\d,]+)\./.exec(q.prompt.text)!;
        const d = pd * n(m[1]) + (1 - pd) * n(m[2]);
        return (1 - pc2) * (fixed - d * (price - c2));
      },
      'K20.sure-news-that-costs-time': (q) => {
        const late = cap(q, /profit is (\d+)% lower/) / 100;
        const ps = q.prompt.tables![0]!.head.slice(1).map((h) => Number(/\d+/.exec(h)![0]) / 100);
        const pay = rows(q).map((r) => r.slice(1).map(s));
        return (1 - late) * add(ps.map((p, j) => p * Math.max(...pay.map((r) => r[j]!)))) - Math.max(...pay.map((r) => add(r.map((x, j) => x * ps[j]!))));
      },
      'K20.how-near-a-report-comes-to-sure-news': (q) => {
        const [a, b, c] = rs(q) as [number, number, number];
        return (100 * (b - a)) / (c - a);
      },
      'K20.worth-of-a-report-from-its-record': (q) => {
        const [win, lose] = rs(q) as [number, number];
        const [p, h, f] = share(q) as [number, number, number];
        expect(p * (1 - h) * win).toBeLessThan((1 - p) * (1 - f) * lose);
        return p * h * win - (1 - p) * f * lose - Math.max(0, p * win - (1 - p) * lose);
      },
      'K20.which-of-two-reports-to-buy': (q) => {
        const [win, lose] = rs(q) as [number, number];
        const p = share(q)[0]!;
        const net = rows(q).map((r) => {
          const [h, f] = [Number(r[1]!.replace('%', '')) / 100, Number(r[2]!.replace('%', '')) / 100];
          expect(p * (1 - h) * win).toBeLessThan((1 - p) * (1 - f) * lose);
          return p * h * win - (1 - p) * f * lose - n(r[3]) - Math.max(0, p * win - (1 - p) * lose);
        }) as [number, number];
        const top = Math.max(...net);
        return top <= 0 ? 'Neither report, since each costs more than it adds' : `Report ${net[0] > net[1] ? 'A' : 'B'}, which adds ${show(top)} after its fee`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it.each([['K20.best-first-step', 11], ['K20.build-now-or-wait-a-year', 5], ['K20.which-of-two-reports-to-buy', 8]] as const)('%s: neither way out is rare', (id, len) => {
    const seen: Record<string, number> = {};
    for (let seed = 1; seed <= 100; seed++) {
      const k = answerOf(build<McqQuestion>(templates, id, seed)).slice(0, len);
      seen[k] = (seen[k] ?? 0) + 1;
    }
    expect(Object.values(seen).filter((x) => x >= 25).length).toBe(2);
  });

  it('at times neither report is worth its fee', () => {
    const answers = Array.from({ length: 100 }, (_, i) => answerOf(build<McqQuestion>(templates, 'K20.which-of-two-reports-to-buy', i + 1)));
    expect(answers.filter((a) => a.startsWith('Neither')).length).toBeGreaterThanOrEqual(10);
  });

  it('the right to try again is worth nothing at times', () => {
    const texts = Array.from({ length: 100 }, (_, i) => build<McqQuestion>(templates, 'K20.plan-with-a-second-try', i + 1).explanation);
    expect(texts.filter((t) => t.includes('worth nothing')).length).toBeGreaterThan(10);
  });
});
