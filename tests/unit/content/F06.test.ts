import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/F/F06.pack';
import { templates } from '@/generators/F/F06';
import { answerOf, build, cap, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

describe('F06 capital market, instruments and ways to issue them: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F06.current-yield-of-a-bond': (q) => (10 * pc(q)[0]!) / (rs(q)[1]! / 100),
      'F06.shares-for-each-group-of-bidders': (q) => {
        const n = cap(q, /offers ([\d,]+) shares/);
        const t = q.prompt.text;
        if (/anchor/.test(t)) return (n / 2) * 0.6;
        return /for retail/.test(t) ? n - n / 2 - n * 0.15 : n - n / 2 - n * 0.35;
      },
      'F06.what-the-company-gets-from-an-issue': (q) => cap(q, /sells ([\d,]+) new/) * rs(q)[0]! - rs(q)[2]!,
      'F06.price-with-interest-since-the-last-coupon': (q) => {
        const face = rs(q)[0]!;
        const bond = /Government/.test(q.prompt.text);
        const days = bond ? cap(q, /paid (\d+) month/) * 30 + cap(q, /and (\d+) days ago/) : cap(q, /paid (\d+) days ago/);
        const half = (face * pc(q)[0]!) / 200;
        return Math.round((face / 100) * rs(q)[1]! + (half * days) / (bond ? 180 : 182.5));
      },
      'F06.extra-price-paid-through-a-convertible': (q) => {
        const each = rs(q)[1]! / cap(q, /for (\d+) shares/);
        return ((each - rs(q)[2]!) / rs(q)[2]!) * 100;
      },
      'F06.price-after-a-rights-issue': (q) => {
        const [before, offer] = rs(q) as [number, number];
        return before - (before - offer) / (cap(q, /every (\d+) shares/) + 1);
      },
      'F06.fair-price-of-a-depository-receipt': (q) => rs(q)[0]! / rs(q)[1]! * cap(q, /for (\d+) equity/),
      'F06.price-found-by-book-building': (q) => {
        const [p, n] = [0, 1].map((c) => q.prompt.tables![0]!.rows.map((r) => Number(r[c]))) as [number[], number[]];
        const offer = cap(q, /offers (\d+) lakh/);
        return Math.max(...p.filter((x) => p.reduce((t, y, i) => t + (y >= x ? n[i]! : 0), 0) >= offer));
      },
      'F06.shares-issued-after-a-green-shoe': (q) => {
        const base = cap(q, /offers ([\d,]+) new/);
        return base + (base * pc(q)[0]!) / 100 - cap(q, /buys ([\d,]+) shares/);
      },
      'F06.deep-discount-bond-sold-early': (q) => {
        const left = cap(q, /end of (\d+) years/) - cap(q, /After (\d+) years Sofia/);
        return Math.round(100_000 * Number(toDecimals((1 + pc(q)[1]! / 100) ** -left, 3)));
      },
      'F06.cost-of-a-dollar-bond-in-rupees': (q) => {
        const [s0, s1] = rs(q) as [number, number];
        return ((100 + pc(q)[0]!) * s1 - 100 * s0) / s0;
      },
    },
  });
  financeChecks(templates, pack);

  it('a deal in short papers has one right market: the other labels are for the capital market', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'F06.in-which-market-is-this-deal', seed);
      expect(q.options.map((o) => o.text)).not.toContain('Primary market');
      if (/91-day|120 days/.test(q.prompt.text)) expect(answerOf(q)).toBe('Money market');
      for (const o of q.options.filter((x) => /primary|secondary/i.test(x.text))) expect(o.text).toMatch(/^Capital market/);
    }
  });

  it('the hint on book building does not print the price that is asked for', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'F06.price-found-by-book-building', seed);
      expect(q.hints!.join(' ')).not.toContain(answerOf(q));
    }
  });

  it('a limit that a case turns on is given in the question', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const shoe = build<McqQuestion>(templates, 'F06.cases-of-price-support', seed).prompt.text;
      if (/16 lakh extra/.test(shoe)) expect(shoe).toContain('15%');
      const road = build<McqQuestion>(templates, 'F06.which-road-would-you-take', seed).prompt.text;
      if (/only 72%/.test(road)) expect(road).toContain('90%');
    }
  });
});
