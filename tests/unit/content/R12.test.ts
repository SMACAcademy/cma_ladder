import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R12.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R12';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const all = (q: McqQuestion, re: RegExp) => [...q.prompt.text.matchAll(re)].map((m) => n(m[1]));
const usd = (q: McqQuestion) => all(q, /\$ ([\d,]+(?:\.\d+)?)/g);
const rs = (q: McqQuestion) => all(q, /₹ ([\d,]+(?:\.\d+)?)/g);

describe('R12 raising foreign currency: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R12.cost-with-a-dearer-dollar': (q) => (100 + pc(q)[0]!) * (1 + ((q.prompt.text.includes('fewer rupees') ? -1 : 1) * pc(q)[1]!) / 100) - 100,
      'R12.rupees-for-a-yearly-payment': (q) => {
        const years = cap(q, /in (\d+) equal parts/);
        const part = usd(q)[0]! / years;
        return ((part + part * (years - 1) * (pc(q)[0]! / 100)) * rs(q)[1]!) / 10;
      },
      'R12.all-in-cost-with-a-fee': (q) => (((100 + pc(q)[0]!) * rs(q)[1]!) / ((100 - pc(q)[1]!) * rs(q)[0]!)) * 100 - 100,
      'R12.dollar-at-which-both-loans-cost-the-same': (q) => (rs(q)[0]! / (100 + pc(q)[1]!)) * (100 + pc(q)[0]!),
      'R12.all-in-cost-over-two-years': (q) => {
        const [i = NaN, fee = NaN] = pc(q);
        const [s = NaN, a = NaN, b = NaN] = rs(q);
        // Halve the interval until both sides agree.
        let [low, high] = [0, 60];
        for (let k = 0; k < 60; k++) {
          const m = (low + high) / 2;
          if ((i * a) / (1 + m / 100) + ((100 + i) * b) / (1 + m / 100) ** 2 > (100 - fee) * s) low = m;
          else high = m;
        }
        return low;
      },
      'R12.lender-wants-a-net-rate': (q) => {
        const [net = NaN, tax = NaN, g = NaN, d = NaN] = pc(q);
        return (100 + net / (1 - tax / 100) + g) * (1 + d / 100) - 100;
      },
      'R12.average-maturity-of-a-loan': (q) => {
        const x = q.prompt.tables![0]!.rows.map((r) => (r[1] === 'Nil' ? 0 : n(r[1])));
        return x.reduce((s, v, i) => s + v * (i + 1), 0) / x.reduce((s, v) => s + v, 0);
      },
      'R12.how-much-more-may-it-borrow-abroad': (q) => {
        const [worth = NaN, debt = NaN, rate = NaN] = rs(q);
        return Math.max(1000 - usd(q)[0]!, ((worth * 3 - debt) * 10) / rate - usd(q)[0]!);
      },
      'R12.first-year-of-a-syndicated-loan': (q) => {
        const [size = NaN, used = NaN, agent = NaN] = usd(q);
        const [ref = NaN, margin = NaN, idle = NaN] = pc(q);
        return used * 1e6 * (ref / 100) + used * 1e6 * (margin / 100) + (size - used) * 1e6 * (idle / 100) + agent;
      },
      'R12.yearly-cost-of-euro-commercial-paper': (q) => {
        const got = usd(q)[0]! - usd(q)[2]!;
        return ((100 - got) / got) * (360 / cap(q, /runs for (\d+) days/)) * 100;
      },
      'R12.shares-for-one-convertible-bond': (q) => (usd(q)[0]! * rs(q)[1]!) / rs(q)[0]!,
      'R12.shares-or-repayment-at-the-end': (q) => Math.abs(usd(q)[1]! - (cap(q, /gives (\d+) shares/) * rs(q)[0]!) / rs(q)[1]!),
      'R12.price-of-one-receipt': (q) => (((rs(q)[0]! * (100 - pc(q)[0]!)) / 100) * cap(q, /stands for (\d+) shares/)) / rs(q)[1]!,
      'R12.sum-to-be-raised-with-issue-costs': (q) => (usd(q)[0]! / (100 - pc(q)[0]!)) * 100,
      'R12.number-of-receipts-to-be-issued': (q) => {
        const price = Math.round(((rs(q)[0]! * cap(q, /stands for (\d+) shares/) * (100 - pc(q)[1]!)) / rs(q)[1]!) * 1.0000000001) / 100;
        return usd(q)[0]! / (1 - pc(q)[0]! / 100) / price;
      },
      'R12.cost-of-equity-raised-by-receipts': (q) => {
        const [off = NaN, c = NaN, g = NaN] = pc(q);
        const net = rs(q)[0]! * (1 - off / 100) * (1 - c / 100);
        return ((rs(q)[1]! * (1 + g / 100)) / net) * 100 + g;
      },
      'R12.part-held-after-an-issue': (q) => {
        const old = cap(q, /has (\d+) million shares/);
        const fresh = cap(q, /takes (\d+) million/);
        const before = q.prompt.text.includes('holds none') ? 0 : cap(q, /bought (\d+) million/);
        const part = (100 * (before + fresh)) / (old + fresh);
        return `${part.toFixed(1)}%, so ${part >= 10 ? 'direct' : 'portfolio'} investment`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the dollar may rise or fall, and a fall makes the loan cheaper than its rate', () => {
    const seen = new Set<string>();
    for (let i = 1; i <= 60; i++) {
      const q = build<McqQuestion>(templates, 'R12.cost-with-a-dearer-dollar', i);
      const falls = q.prompt.text.includes('fewer rupees');
      expect(n(answerOf(q).replace(/[^\d.]/g, '')) < pc(q)[0]!).toBe(falls);
      seen.add(`${falls}`);
    }
    expect(seen.size).toBe(2);
  });

  it('no question or lesson asks for a return in a month without a drawing or a payment', () => {
    const text = JSON.stringify(pack);
    expect(text).not.toMatch(/a return every month/);
    for (let i = 1; i <= 40; i++) expect(JSON.stringify(build<McqQuestion>(templates, 'R12.what-stands-in-the-way-of-this-loan', i))).not.toMatch(/even when no money moves|report every month/);
  });

  it('both limits, both ends of a convertible bond and both kinds of holding turn up', () => {
    const seen = new Set<string>();
    for (let i = 1; i <= 60; i++) {
      const q = build<McqQuestion>(templates, 'R12.how-much-more-may-it-borrow-abroad', i);
      seen.add(n(answerOf(q).replace(/[^\d,]/g, '')) === 1000 - usd(q)[0]! ? 'ceiling' : 'worth');
      seen.add(/in favour of (the \w+)/.exec(build<McqQuestion>(templates, 'R12.shares-or-repayment-at-the-end', i).explanation)![1]!);
      seen.add(answerOf(build<McqQuestion>(templates, 'R12.part-held-after-an-issue', i)).split('so ')[1]!);
    }
    expect([...seen].sort()).toEqual(['ceiling', 'direct investment', 'portfolio investment', 'the repayment', 'the shares', 'worth']);
  });
});
