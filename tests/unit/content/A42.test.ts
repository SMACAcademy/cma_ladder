import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A42.pack';
import { templates } from '@/generators/A/A42';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const ratio = (q: McqQuestion) => (/\d+(?::\d+)+/.exec(q.prompt.text)?.[0] ?? '').split(':').map(Number);
const MONTH = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March'];
/** Months from a date to 31 March, read from its words. */
const toEnd = (date: string) => (date.startsWith('31 March') ? 0 : 12 - MONTH.indexOf(date.split(' ')[1] ?? ''));
const dates = (q: McqQuestion) => [...q.prompt.text.matchAll(/on (\d+ [A-Z]\w+ \d{4})/g)].map((m) => toEnd(m[1] as string));

describe('A42 partnership accounts: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A42.profit-share-without-a-deed': (q) => cap(q, /net profit is ₹ ([\d,]+)/) * 0.5,
      'A42.interest-on-a-partners-loan': (q) => (cap(q, /further ₹ ([\d,]+)/) * 0.06 * (dates(q)[0] ?? NaN)) / 12,
      'A42.interest-on-capital-that-changed': (q) => {
        const [open = NaN, added = NaN, out = NaN] = rs(q);
        const [, m1 = NaN, m2 = NaN] = dates(q);
        // Month by month: the capital in the firm in each month earns a twelfth of the rate.
        let interest = 0;
        for (let left = 12; left > 0; left--) interest += (((open + (left <= m1 ? added : 0) - (left <= m2 ? out : 0)) / 12) * (pc(q)[0] ?? NaN)) / 100;
        return interest;
      },
      'A42.interest-on-regular-drawings': (q) => {
        const quarter = q.prompt.text.includes('quarter');
        const start = q.prompt.text.includes('beginning');
        const average = quarter ? (start ? 7.5 : 4.5) : start ? 6.5 : 5.5;
        return ((rs(q)[0] ?? NaN) * (quarter ? 4 : 12) * (average / 12) * (pc(q)[0] ?? NaN)) / 100;
      },
      'A42.interest-on-drawings-by-products': (q) => rows(q).reduce((s, r) => s + (n(r[1]) * toEnd(r[0] ?? '') * (pc(q)[0] ?? NaN)) / 1200, 0),
      'A42.interest-when-profit-is-short': (q) => {
        const [a = NaN, b = NaN, profit = NaN] = rs(q);
        const due = ((a + b) * (pc(q)[0] ?? NaN)) / 100;
        expect(due).toBeGreaterThan(profit);
        return ((a * (pc(q)[0] ?? NaN)) / 100) * (profit / due);
      },
      'A42.share-after-appropriations': (q) => {
        const [x = NaN, y = NaN] = ratio(q);
        const out = rows(q).slice(0, 2).flatMap((r) => r.slice(1)).reduce((s, c) => s + (c === 'None' ? 0 : n(c)), 0);
        return (((rs(q)[0] ?? NaN) - out + at(q, 'Interest on drawings', 1) + at(q, 'Interest on drawings', 2)) / (x + y)) * x;
      },
      'A42.commission-after-charging-itself': (q) => {
        const [m = NaN, p = NaN] = pc(q);
        const afterManager = ((rs(q)[0] ?? NaN) * 100) / (100 + m);
        const own = afterManager - (afterManager * 100) / (100 + p);
        expect(own).toBeCloseTo(((afterManager - own) * p) / 100, 6);
        return own;
      },
      'A42.closing-current-account': (q) => rows(q).reduce((s, r) => s + n(r[1]) * (/Drawings|drawings/.test(r[0] ?? '') ? -1 : /Further/.test(r[0] ?? '') ? 0 : 1), 0),
      'A42.interest-from-closing-capital': (q) => {
        const [close = NaN, profit = NaN, drawn = NaN] = rs(q);
        const [x = NaN, y = NaN] = ratio(q);
        const open = close - (profit / (x + y)) * x + drawn;
        return open * ((pc(q)[0] ?? NaN) / 100);
      },
      'A42.partner-who-bears-a-guarantee': (q) => {
        const [least = NaN, profit = NaN] = rs(q);
        const r = ratio(q);
        const [x = NaN, y = NaN, z = NaN] = r.map((p) => (profit * p) / r.reduce((s, v) => s + v, 0));
        return x - ((least - z) * x) / (x + y);
      },
      'A42.manager-made-a-partner': (q) => {
        const [salary = NaN, profit = NaN] = rs(q);
        const [x = NaN, y = NaN] = ratio(q);
        const pct = pc(q)[0] ?? NaN;
        const pay = salary + ((profit - salary) * pct) / (100 + pct);
        return ((profit - pay) * y) / (x + y) - (profit / cap(q, /1\/(\d)/) - pay);
      },
      'A42.guarantee-in-both-directions': (q) => {
        const [fees = NaN, least = NaN, profit = NaN, got = NaN] = rs(q);
        const r = ratio(q);
        const each = (profit + (fees - got)) / r.reduce((s, v) => s + v, 0);
        return each * (r[0] ?? NaN) - (least - each * (r[2] ?? NaN));
      },
      'A42.interest-on-capital-omitted': (q) => {
        const [ca = NaN, cb = NaN] = rs(q);
        const [x = NaN, y = NaN] = ratio(q);
        const rate = (pc(q)[0] ?? NaN) / 100;
        return ca * rate - ((ca + cb) * rate * x) / (x + y);
      },
      'A42.entry-for-a-wrong-ratio': (q) => {
        const [salary = NaN, p1 = NaN, p2 = NaN] = rs(q);
        const r = ratio(q);
        const names = [...(/^(\w+), (\w+) and (\w+)/.exec(q.prompt.text) ?? [])].slice(1);
        const net = [0, 0, 0];
        for (const p of [p1, p2]) r.forEach((x, i) => (net[i] = (net[i] ?? 0) + ((p - salary) * x) / r.reduce((s, v) => s + v, 0) + (i === 2 ? salary : 0) - p / 3));
        expect(net.reduce((s, x) => s + x, 0)).toBeCloseTo(0, 6);
        const list = (sign: number) => names.filter((_, i) => (net[i] ?? 0) * sign > 0).map((name) => `${name} ₹ ${Math.round(Math.abs(net[names.indexOf(name)] ?? 0)).toLocaleString('en-IN')}`).join(', ');
        return `Debit ${list(-1)}; credit ${list(1)}`;
      },
    },
  });
  levelSuite(templates, pack);

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const p = build<McqQuestion>(templates, 'A42.charge-or-appropriation', seed);
      if (/loan that a partner gave|Rent|manager|bank/.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toContain('charge');
      const a = build<McqQuestion>(templates, 'A42.account-when-capitals-are-fixed', seed);
      if (/Drawings|household|loss|on drawings/.test(a.prompt.text)) expect(answerOf(a), a.prompt.text).toContain('debit');
      const w = build<McqQuestion>(templates, 'A42.who-is-debited-for-a-past-error', seed);
      expect(answerOf(w).startsWith('No entry')).toBe(/equal capitals|capitals in the ratio 2:1/.test(w.prompt.text));
    }
  });
});
