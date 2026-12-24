import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/F/F08.pack';
import { templates } from '@/generators/F/F08';
import { build, cap, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const CR = 1e7;

describe('F08 money market and its instruments: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F08.yield-of-a-treasury-bill': (q) => {
        const p = cap(q, /sold at ₹ ([\d.]+)/);
        return (100 / p - 1) * 100 * (365 / cap(q, /bill of (\d+) days/));
      },
      'F08.interest-on-call-money': (q) => {
        const t = q.prompt.text;
        const days = /back on Wednesday/.test(t) ? 1 : /back on Monday/.test(t) ? 3 : 4;
        return Math.round((cap(q, /borrows ₹ ([\d,]+) crore/) * CR * days * pc(q)[0]!) / 36_500);
      },
      'F08.half-yearly-coupon-of-a-government-bond': (q) => (rs(q)[0]! / 200) * pc(q)[0]!,
      'F08.price-of-a-treasury-bill': (q) => Math.round((rs(q)[0]! * 36_500) / (36_500 + pc(q)[0]! * cap(q, /bills of (\d+) days/))),
      'F08.repo-rate-from-the-two-prices': (q) => {
        const [out, back] = rs(q) as [number, number];
        return (((back - out) / cap(q, /after (\d+) days/)) * 36_500) / out;
      },
      'F08.price-of-a-certificate-sold-early': (q) => {
        const days = cap(q, /for (\d+) days/);
        const end = Math.round(rs(q)[0]! + (rs(q)[0]! * pc(q)[0]! * days) / 36_500);
        return Math.round((end * 36_500) / (36_500 + pc(q)[1]! * (days - cap(q, /After (\d+) days/))));
      },
      'F08.cash-for-a-trade-bill': (q) => {
        const left = cap(q, /payable after (\d+) days/) - cap(q, /bill for (\d+) days/);
        return Math.round(rs(q)[0]! * (1 - (pc(q)[0]! * left) / 36_500));
      },
      'F08.return-on-a-bill-sold-early': (q) => {
        const gone = cap(q, /After (\d+) days/);
        const left = cap(q, /bill of (\d+) days/) - gone;
        const sale = Math.round(1e4 * (3_650_000 / (36_500 + pc(q)[1]! * left))) / 1e4;
        return ((sale - rs(q)[0]!) * 36_500) / gone / rs(q)[0]!;
      },
      'F08.sum-paid-back-in-a-repo': (q) => {
        const face = cap(q, /face value of ₹ ([\d,]+\d)/);
        const cash = (face * cap(q, /stand at ₹ ([\d.]+) for/) * (100 - pc(q)[0]!)) / 10_000;
        return Math.round(cash + (cash * pc(q)[1]! * cap(q, /for (\d+) days/)) / 36_500);
      },
      'F08.yearly-return-from-certificates-in-a-row': (q) => 100 * ((1 + (pc(q)[0]! * 73) / 36_500) ** 5 - 1),
      'F08.bills-allotted-at-the-cut-off': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => ({ who: r[0], y: parseFloat(r[1]!), n: Number(r[2]!.replace(/,/g, '')) }));
        const r = rows.find((x) => x.who === 'Fund R')!;
        const before = rows.filter((x) => x.y < r.y).reduce((t, x) => t + x.n, 0);
        const same = rows.filter((x) => x.y === r.y).reduce((t, x) => t + x.n, 0);
        return (r.n / same) * (cap(q, /bills of ₹ ([\d,]+) crore/) - before);
      },
    },
  });
  financeChecks(templates, pack);

  it('the rules for commercial paper are given beside the question on them', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'F08.may-this-paper-be-issued', seed);
      expect(q.conventions!.join(' ')).toMatch(/seven days to one year.*₹ 5 lakh.*A3 or better/);
    }
  });

  it('a treasury bill is told apart from a cash management bill by its term', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const text = JSON.stringify(build(templates, 'F08.match-instrument-and-mark', seed));
      expect(text).not.toContain('without a coupon');
      if (text.includes('Treasury bill')) expect(text).toContain('91, 182 or 364 days');
    }
  });
});
