import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F26.pack';
import type { Question } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { templates } from '@/generators/F/F26';
import { cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const rowsOf = (q: Question) => q.prompt.tables![0]!.rows;
const inr = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
/** Yearly cost of selling `lot` at a time, with cash used evenly. */
const cost = (need: number, sale: number, pct: number, lot: number) => (need / lot) * sale + ((lot / 2) * pct) / 100;
/** The cheapest lot, found by search and not by the formula: narrow the range until it is a point. */
function cheapest(need: number, sale: number, pct: number): number {
  let [a, b] = [1, need];
  for (let i = 0; i < 200; i++) {
    const [m, k] = [a + (b - a) / 3, b - (b - a) / 3];
    if (cost(need, sale, pct, m) < cost(need, sale, pct, k)) b = k;
    else a = m;
  }
  return Math.round((a + b) / 2);
}

describe('F26 managing cash: templates', () => {
  templateSuite(templates, {
    atLeast: 21,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'F26.balance-at-the-bank-with-float': (q) => rs(q)[0]! - (rs(q)[2]! - rs(q)[1]!),
      'F26.gain-from-faster-collection': (q) => {
        const [d, fee] = rs(q) as [number, number];
        const interest = (days: number) => (d * days * pc(q)[0]!) / 100;
        return interest(cap(q, /, (\d+) days pass/)) - interest(cap(q, /to (\d+) days? for/)) - fee;
      },
      'F26.sum-worth-a-fast-transfer': (q) => {
        const perRupee = (pc(q)[0]! / 100 / 360) * cap(q, /arrives (\d+)/);
        return (rs(q)[1]! - rs(q)[0]!) / perRupee;
      },
      'F26.economic-lot-of-securities': (q) => cheapest(rs(q)[0]!, rs(q)[1]!, pc(q)[0]!),
      'F26.lot-when-periods-differ': (q) => cheapest(rs(q)[0]! * 12, rs(q)[1]!, pc(q)[0]!),
      'F26.yearly-cost-of-a-cash-plan': (q) => cost(rs(q)[0]!, rs(q)[1]!, pc(q)[0]!, rs(q)[0]! / cap(q, /(\d+) times a year/)),
      'F26.days-between-sales': (q) => rs(q)[1]! / (rs(q)[0]! / 360),
      'F26.saving-from-the-economic-lot': (q) => {
        const [need, lot, sale] = rs(q) as [number, number, number];
        return cost(need, sale, pc(q)[0]!, lot) - cost(need, sale, pc(q)[0]!, cheapest(need, sale, pc(q)[0]!));
      },
      'F26.return-point-by-miller-orr': (q) => {
        const [sd, sale, low] = rs(q) as [number, number, number];
        const target = (0.75 * sale * sd * sd * 100) / pc(q)[0]!;
        let gap = 0;
        while ((gap + 500) ** 3 <= target * 1.000001) gap += 500;
        return low + gap;
      },
      'F26.upper-limit-by-miller-orr': (q) => {
        const [low, back] = rs(q) as [number, number];
        const gap = back - low;
        return /upper limit\?/.test(q.prompt.text) ? low + 3 * gap : (low + back + (low + 3 * gap)) / 3;
      },
      'F26.what-to-do-today': (q) => {
        const [low, back, high, now] = rs(q) as [number, number, number, number];
        if (now > low && now < high) return 'Do nothing today';
        return `${now === high ? 'Buy' : 'Sell'} securities worth ${inr(Math.abs(now - back))}`;
      },
      'F26.loan-to-keep-a-minimum-balance': (q) => {
        const [open, inn, out, min, lot] = rs(q) as [number, number, number, number, number];
        let loan = 0;
        while (open + inn - out + loan < min) loan += lot;
        return loan;
      },
      'F26.loan-that-can-be-repaid': (q) => {
        const [, lot, cash, min] = rs(q) as [number, number, number, number];
        let part = 0;
        while (cash - (part + lot) - ((part + lot) * pc(q)[0]! * cap(q, /After (\d+) months/)) / 1200 >= min - 1e-6) part += lot;
        return part;
      },
      'F26.gain-on-spare-cash': (q) => (((rs(q)[0]! / 100) * pc(q)[0]!) / 360) * cap(q, /for (\d+) days/) - rs(q)[1]! - rs(q)[1]!,
      'F26.days-that-cover-the-cost': (q) => {
        const day = (rs(q)[0]! * pc(q)[0]!) / 100 / 360;
        return (rs(q)[1]! * (/Each purchase/.test(q.prompt.text) ? 2 : 1)) / day;
      },
      'F26.level-of-cash-with-the-lowest-cost': (q) => {
        const cost4 = rowsOf(q).map((r) => [n(r[0]), (n(r[0]) * pc(q)[0]!) / 100 + 12 * (n(r[1]) / 100) * rs(q)[0]!] as const);
        return cost4.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
      },
    },
  });
  financeChecks(templates, pack);

  it('the cheapest level of cash is not always the lowest one', () => {
    const t = templates.find((x) => x.id === 'F26.level-of-cash-with-the-lowest-cost')!;
    const seen = [0, 0, 0, 0];
    for (let seed = 1; seed <= 200; seed++) {
      const { question: q } = buildQuestion(t, seed);
      const total = rowsOf(q).map((r) => (n(r[0]) * pc(q)[0]!) / 100 + 12 * (n(r[1]) / 100) * rs(q)[0]!);
      seen[total.indexOf(Math.min(...total))]! += 1;
    }
    expect(Math.max(...seen)).toBeLessThan(120);
  });
});
