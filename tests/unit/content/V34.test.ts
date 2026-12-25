import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V34.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/V/V34';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const d = (q: Question, re: RegExp) => Number(re.exec(q.prompt.text)![1]);
/** Every "beta of x" in the order of the text, whole figures and decimals. */
const betas = (q: Question) => [...q.prompt.text.matchAll(/beta (?:of|is|of the shares is) (\d(?:\.\d+)?)/g)].map((m) => Number(m[1]));
const crores = (q: Question) => [...q.prompt.text.matchAll(/₹ ([\d.]+) crore/g)].map((m) => Number(m[1]));
const tax = (q: Question) => d(q, /tax rate is (\d+)%/) / 100;
const ratio = (q: Question) => { const m = /equity as (\d) : (\d)/.exec(q.prompt.text)!; return Number(m[1]) / Number(m[2]); };
/** Risk in rupees: the shares carry all of it, on the value of the firm less the tax saving. */
const clear = (be: number, debt: number, equity: number, t: number) => (be * equity) / (equity + debt - t * debt);

describe('V34 levered and unlevered beta: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V34.asset-beta-without-tax': (q) => {
        const [e, debt] = crores(q) as [number, number];
        const m = /shares is ([\d.]+), that of the debt ([\d.]+\d)/.exec(q.prompt.text)!;
        return Number(m[2]) + ((Number(m[1]) - Number(m[2])) * e) / (e + debt);
      },
      'V34.equity-beta-with-tax': (q) => {
        const [debt, e] = crores(q) as [number, number];
        return betas(q)[0]! / clear(1, debt, e, tax(q));
      },
      'V34.asset-beta-with-tax-and-risky-debt': (q) => {
        const [[e, debt], [be, bd]] = [crores(q), betas(q)] as [[number, number], [number, number]];
        return bd + (be - bd) * clear(1, debt, e, tax(q));
      },
      'V34.debt-free-beta-of-a-peer': (q) => {
        const [e, debt] = crores(q) as [number, number];
        return clear(betas(q)[0]!, debt, e, tax(q));
      },
      'V34.peer-beta-to-project-beta': (q) => {
        const [debt, e] = crores(q) as [number, number];
        return clear(betas(q)[0]!, debt, e, tax(q)) / clear(1, ratio(q), 1, tax(q));
      },
      'V34.project-beta-from-three-peers': (q) => {
        const u = q.prompt.tables![0]!.rows.map((r) => clear(Number(r[1]), Number(r[2]), Number(r[3]), tax(q)));
        expect(u).toHaveLength(3);
        return (u[0]! + u[1]! + u[2]!) / 3 / clear(1, ratio(q), 1, tax(q));
      },
      'V34.equity-beta-after-a-buy-back': (q) => {
        const [e, , more] = crores(q) as [number, number, number];
        return (betas(q)[0]! * e) / (e - more);
      },
      'V34.debt-behind-a-beta': (q) => {
        const [bu, top, t] = [betas(q)[0]!, d(q, /above (\d(?:\.\d+)?)\./), tax(q)];
        let [lo, hi] = [0, 20];
        for (let i = 0; i < 80; i++) { const x = (lo + hi) / 2; if (bu * (1 + x - t * x) > top) hi = x; else lo = x; }
        return lo;
      },
      'V34.beta-after-a-buy-back-with-tax': (q) => {
        const [v, debt] = crores(q) as [number, number];
        return (betas(q)[0]! * v) / (v + tax(q) * debt - debt);
      },
      'V34.equity-rate-after-more-debt': (q) => {
        const [ke, f] = pc(q) as [number, number];
        const [x, y] = [d(q, /to equity of (\d(?:\.\d+)?)\./), d(q, /ratio to (\d(?:\.\d+)?) for/)];
        const p = cap(q, /beat it by (\d) points/);
        return f + (clear((ke - f) / p, x, 1, tax(q)) / clear(1, y, 1, tax(q))) * p;
      },
      'V34.rate-for-a-project-without-debt': (q) => {
        const w = d(q, /makes up (\d+)%/);
        return d(q, /risk-free rate is (\d)%/) + clear(betas(q)[0]!, w, 100 - w, tax(q)) * d(q, /premium is (\d) points/);
      },
      'V34.points-lost-by-the-wrong-beta': (q) => {
        const [debt, e] = crores(q) as [number, number];
        const [own, peer] = betas(q) as [number, number];
        const gap = clear(peer, debt, e, tax(q)) - own;
        expect(/too low/.test(q.prompt.text)).toBe(gap > 0);
        return Math.abs(gap) * d(q, /premium is (\d) points/);
      },
      'V34.average-rate-of-a-project-from-a-peer': (q) => {
        const [w, kd] = pc(q) as [number, number];
        const [debt, e] = crores(q) as [number, number];
        const ke = d(q, /risk-free rate is (\d)%/) + (clear(betas(q)[0]!, debt, e, tax(q)) / clear(1, w, 100 - w, tax(q))) * d(q, /premium is (\d) points/);
        return (ke * (100 - w) + kd * (1 - tax(q)) * w) / 100;
      },
      'V34.beta-of-the-business-behind-idle-cash': (q) => {
        const [v, cash] = crores(q) as [number, number];
        return (betas(q)[0]! * v) / (v - cash);
      },
      'V34.beta-of-the-other-division': (q) => {
        const [e, debt] = crores(q) as [number, number];
        const [be, known] = betas(q) as [number, number];
        const w = d(q, /makes up (\d+)%/) / 100;
        return (clear(be, debt, e, tax(q)) - w * known) / (1 - w);
      },
      'V34.equity-beta-after-a-sale-of-a-division': (q) => {
        const [va, vb, debt] = crores(q) as [number, number, number];
        const [ba, bb] = betas(q) as [number, number];
        // Before the sale the shares carry the risk of both; the sale takes that of the first away.
        const e = va + vb - debt;
        return (va * ba + vb * bb) / e - (va * ba) / e;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('with safe debt, the equity beta is always above the asset beta', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const up = build<McqQuestion>(templates, 'V34.equity-beta-with-tax', seed);
      expect(n(answerOf(up))).toBeGreaterThan(betas(up)[0]!);
      const down = build<McqQuestion>(templates, 'V34.debt-free-beta-of-a-peer', seed);
      expect(n(answerOf(down))).toBeLessThan(betas(down)[0]!);
    }
  });
});
