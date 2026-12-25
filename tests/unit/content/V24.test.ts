import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V24.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V24';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const col = (q: McqQuestion, c = 1) => rows(q).map((r) => n(r[c]));

describe('V24 rules for mutual funds: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'V24.capital-the-manager-has-to-add': (q) => {
        const [start = NaN, dividend = NaN, loss = NaN, least = NaN] = rs(q);
        return least - (start - dividend - loss);
      },
      'V24.room-left-for-one-share': (q) => rs(q)[0]! * 0.1 - rs(q)[2]!,
      'V24.shares-that-may-still-be-bought': (q) => {
        const [net = NaN, price = NaN] = rs(q);
        const [own, others, votes] = [cap(q, /holds (\d+) lakh shares/), cap(q, /fund hold (\d+) lakh/), cap(q, /has ([\d,]+) lakh shares/)];
        // ₹ crore × 100 = ₹ lakh; ÷ price = lakhs of shares.
        const answer = Math.min((net * 10) / price - own, votes / 10 - own - others);
        return `${Math.round(answer)} lakh shares`;
      },
      'V24.which-borrower-is-over-the-limit': (q) => {
        const caps: Record<string, number> = { AAA: 0.1, AA: 0.08, A: 0.06 };
        const over = rows(q).filter((r) => n(r[2]) / rs(q)[0]! > caps[r[1]!]! + 1e-9);
        expect(over).toHaveLength(1);
        return over[0]![0]!;
      },
      'V24.securities-that-must-be-sold': (q) => rs(q)[0]! - rs(q)[2]! - rs(q)[1]! / 5,
      'V24.highest-expenses-in-slabs': (q) => {
        const assets = rs(q)[0]!;
        const rates = col(q);
        const edges = [0, 500, 750, 2000, 5000];
        return rates.reduce((t, rate, i) => t + (Math.max(0, Math.min(assets, edges[i + 1]!) - edges[i]!) * rate) / 100, 0);
      },
      'V24.total-expense-ratio-of-a-scheme': (q) => {
        const [base = NaN, broker = NaN, trade = NaN, levies = NaN, , mean = NaN] = col(q);
        return (base + broker + trade + levies) / mean;
      },
      'V24.interest-for-a-late-payment': (q) => {
        const days = cap(q, /paid on (\d+)/) - cap(q, /paid by (\d+)/);
        const month = { June: 5, July: 6, August: 7 }[/on \d+ (\w+) 2026/.exec(q.prompt.text)![1]! as 'June'];
        // The due date is the third day that is no Saturday or Sunday.
        const open = Array.from({ length: 12 }, (_, i) => cap(q, /units on (\d+)/) + 1 + i).filter((d) => ![0, 6].includes(new Date(Date.UTC(2026, month, d)).getUTCDay()));
        expect(open[2]).toBe(cap(q, /paid by (\d+)/));
        return Math.round((rs(q)[0]! * 0.15 * days) / 365);
      },
      'V24.liquid-assets-to-be-restored': (q) => {
        const [net = NaN, liquid = NaN, out = NaN] = rs(q);
        const x = (net - out) * 0.2 - (liquid - out);
        expect((liquid - out + x) / (net - out)).toBeCloseTo(0.2, 9);
        return x;
      },
      'V24.which-nav-does-the-buyer-get': (q) => {
        const t = q.prompt.text;
        const days = rows(q).map((r) => r[0]!);
        const i = days.indexOf(/on (\w+day) at/.exec(t)![1]!);
        const late = /3:40|2:10/.test(t) ? 1 : 0;
        const [day, nav] = rows(q)[i + late - (/liquid/.test(t) ? 1 : 0)]!;
        return `${nav}, of ${day}`;
      },
      'V24.bringing-a-multi-cap-fund-into-line': (q) => {
        const w = col(q);
        const total = w.reduce((a, b) => a + b, 0);
        return w.slice(0, 3).filter((x) => x < total / 4).reduce((t, x) => t + total / 4 - x, 0);
      },
      'V24.who-pays-for-a-wrong-value': (q) => {
        const [assets = NaN, loss = NaN] = rs(q);
        const stay = 1 - pc(q)[0]! / 100;
        const units = cap(q, /has (\d+) crore units/);
        return assets / units - loss / (units * stay);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('either limit can be the tighter one, and any day can give the NAV', () => {
    const which = new Set<boolean>();
    const navs = new Set<string>();
    for (let i = 1; i <= 80; i++) {
      const q = build<McqQuestion>(templates, 'V24.shares-that-may-still-be-bought', i);
      which.add(n(answerOf(q)) === (rs(q)[0]! * 10) / rs(q)[1]! - cap(q, /holds (\d+) lakh shares/));
      const p = build<McqQuestion>(templates, 'V24.which-nav-does-the-buyer-get', i);
      navs.add(answerOf(p).split(' of ')[1]!);
    }
    expect(which.size).toBe(2);
    expect(navs.size).toBe(4);
  });
});
