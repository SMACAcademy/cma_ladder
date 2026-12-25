import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R20.pack';
import type { McqQuestion } from '@/content/types';
import { roundTo } from '@/engine/math/round';
import { templates } from '@/generators/R/R20';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const round = (x: number) => roundTo(x, 0);
const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const verdict = (x: number) => `${x > 0 ? 'A gain' : 'A loss'} of ${inr(round(x))}`;
const rowsOf = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const FC = '(?:US \\$|A \\$|S \\$|€|£) ';
const money = (q: McqQuestion, before: string, after = '') => cap(q, new RegExp(`${before}${FC}([\\d,]*\\d)${after}`));
const move = (q: McqQuestion) => [cap(q, /from ₹ ([\d.]+\d) to/), cap(q, /from ₹ [\d.]+\d to ₹ ([\d.]+\d)/)] as [number, number];

/** The four methods written out as lists of the items that take the new rate. */
const AT_NEW: Record<string, readonly string[]> = {
  'closing rate method': ['Cash', 'Debtors', 'Stock', 'Plant', 'Creditors', 'Loan'],
  'current and non-current method': ['Cash', 'Debtors', 'Stock', 'Creditors'],
  'monetary and non-monetary method': ['Cash', 'Debtors', 'Creditors', 'Loan'],
  'temporal method': ['Cash', 'Debtors', 'Creditors', 'Loan'],
};
const methodOf = (q: McqQuestion) => Object.keys(AT_NEW).find((m) => q.prompt.text.includes(m))!;
const entries = (q: McqQuestion) => rowsOf(q).map((r) => ({ name: r[0]!.split(/[ ,]/)[0]!, today: /market price/.test(r[0]!), sum: n(r[1]) * (/^(Creditors|Loan)/.test(r[0]!) ? -1 : 1), rupees: n(r[2]) }));
const rateOf = (m: string, e: { name: string; today: boolean }, [old, now]: [number, number]) => (AT_NEW[m]!.includes(e.name) || (m === 'temporal method' && e.today) ? now : old);
/** Both sides of the balance sheet in rupees, less the owners' money at the old rate. */
const difference = (q: McqQuestion, m: string) => { const r = move(q); return entries(q).reduce((a, e) => a + e.sum * rateOf(m, e, r), 0) - entries(q).reduce((a, e) => a + e.sum, 0) * r[0]; };
const figure = (q: McqQuestion, label: RegExp) => { const r = rowsOf(q).find((x) => label.test(x[0]!)); return r ? n(r[1]) : 0; };
/** Yearly account of a firm that sells abroad, line by line. */
const account = (q: McqQuestion, rate: number) => {
  const units = figure(q, /^Units/);
  return units * figure(q, /^Price/) * rate - units * figure(q, /^Material/) * rate - units * figure(q, /^Other cost/) - figure(q, /^Fixed/);
};

describe('R20 Translation and operating exposure: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R20.rupees-of-one-item-under-a-method': (q) => {
        const [, name, sum] = new RegExp(`\\*\\*(\\w+).*, ${FC}([\\d,]*\\d)\\*\\*`).exec(q.prompt.text)!;
        const rates = rowsOf(q).map((r) => n(r[1]));
        return n(sum) * rateOf(methodOf(q), { name: name!, today: false }, [rates[0]!, rates[2]!]);
      },
      'R20.all-assets-under-a-method': (q) => round(1000 * entries(q).filter((e) => e.sum > 0).reduce((a, e) => a + e.sum * rateOf(methodOf(q), e, move(q)), 0)),
      'R20.which-method-has-been-used': (q) => {
        const fits = Object.keys(AT_NEW).filter((m) => entries(q).every((e) => Math.abs(Math.abs(e.sum) * rateOf(m, e, move(q)) - e.rupees) <= 0.5));
        expect(fits.length).toBe(1);
        return `The ${fits[0]}`;
      },
      'R20.net-sum-that-takes-the-new-rate': (q) => {
        const [old, now] = move(q);
        const x = Math.round(difference(q, methodOf(q)) / (now - old));
        return `Net ${x > 0 ? 'assets' : 'debts'} of ${rowsOf(q) && q.prompt.tables![0]!.head[0]!.replace(' thousand', '')} ${Math.abs(x).toLocaleString('en-IN')} thousand`;
      },
      'R20.gain-or-loss-of-translation': (q) => verdict(1000 * difference(q, methodOf(q))),
      'R20.difference-of-a-year-with-profit': (q) => {
        const [a, p] = [money(q, 'net assets were ', ' thousand'), money(q, 'It earned ', ' thousand')];
        const [open, mid, close] = [cap(q, /₹ ([\d.]+\d) at the start/), cap(q, /₹ ([\d.]+\d) on average/), cap(q, /₹ ([\d.]+\d) at the end/)];
        return verdict(1000 * ((a + p) * close - (a * open + p * mid)));
      },
      'R20.method-with-the-largest-difference': (q) => {
        const way = q.prompt.text.includes('largest **gain**') ? 1 : -1;
        const all = Object.keys(AT_NEW).map((m) => ({ m, x: way * difference(q, m) })).sort((a, b) => b.x - a.x);
        expect(all[0]!.x).toBeGreaterThan(all[1]!.x);
        expect(all[0]!.x).toBeGreaterThan(0);
        return `The ${all[0]!.m}`;
      },
      'R20.loan-that-closes-the-exposure': (q) => {
        const m = methodOf(q);
        const x = entries(q).filter((e) => AT_NEW[m]!.includes(e.name)).reduce((a, e) => a + e.sum, 0);
        return x;
      },
      'R20.forward-contract-against-a-loss-in-the-books': (q) => {
        const net = money(q, 'net assets of ', ',');
        const [old, f, now] = [cap(q, /stood at ₹ ([\d.]+\d)/), cap(q, /forward at ₹ ([\d.]+\d)/), cap(q, /stands at ₹ ([\d.]+\d)/)];
        return `Cash: ${verdict(net * f - net * now).toLowerCase()}. Books: ${verdict(net * now - net * old).toLowerCase()}`;
      },
      'R20.real-change-of-the-rate': (q) => {
        // A basket worth one unit abroad, against a basket worth the old rate at home.
        const [a, b] = move(q);
        const [home, abroad] = pc(q) as [number, number];
        const x = ((1 + abroad / 100) * b) / (a * (1 + home / 100)) - 1;
        return `The ${/the ([\w ]+?) went from/.exec(q.prompt.text)![1]} has become ${(Math.round(Math.abs(x) * 1000) / 10).toFixed(1)}% ${x > 0 ? 'dearer' : 'cheaper'} in real terms`;
      },
      'R20.exposure-from-two-results': (q) => {
        const [a, b] = [cap(q, /At ₹ ([\d.]+\d) per/), cap(q, /and at ₹ ([\d.]+\d) it/)];
        const [p, r] = [...q.prompt.text.matchAll(/it is ₹ ([\d,]*\d)/g)].map((m) => n(m[1])) as [number, number];
        return (r - p) / (b - a);
      },
      'R20.profit-of-an-exporter-at-the-new-rate': (q) => round(account(q, move(q)[1])),
      'R20.change-of-profit-with-inputs-from-abroad': (q) => { const [a, b] = move(q); return verdict(account(q, b) - account(q, a)); },
      'R20.lower-the-price-or-keep-the-margin': (q) => {
        const units = cap(q, / sells ([\d,]+) /);
        const [p, low, k] = [money(q, ' at ', ' each'), money(q, 'lower it to '), cap(q, /costs are ₹ ([\d,]*\d) for/)];
        const b = move(q)[1];
        const more = units * (1 + pc(q)[0]! / 100);
        const [keep, cut] = [units * p * b - units * k, more * low * b - more * k];
        return `${cut > keep ? 'Lower' : 'Keep'} the price: ${inr(cut - keep)} better`;
      },
      'R20.home-producer-against-imports': (q) => {
        const [units, abroad, duty, share] = [cap(q, / makes ([\d,]+) /), money(q, ' in for ', ' each'), cap(q, /pays (\d+)% import/), cap(q, /price by (\d+)% of this/)];
        const [a, b] = move(q);
        const landed = (r: number) => abroad * r + (abroad * r * duty) / 100;
        return round((units * (landed(a) - landed(b)) * share) / 100);
      },
      'R20.worth-of-a-lasting-change': (q) => {
        const [a, b] = move(q);
        const year = (money(q, 'takes in ') - money(q, 'spends ')) * (b - a);
        const tax = Number(/Tax is (\d+)%/.exec(q.conventions.join(' '))![1]);
        return round(-rowsOf(q).reduce((s, r) => s + (year - (year * tax) / 100) * n(r[1]), 0));
      },
      'R20.price-that-keeps-the-rupee-receipt': (q) => { const [a, b] = move(q); return roundTo((money(q, ' at ', ' each') * a) / b, 2); },
      'R20.purchases-to-move-abroad': (q) => {
        const [income, spend, debt] = [money(q, 'abroad for '), money(q, 'spends '), money(q, 'from there and ')];
        const x = income - spend - debt - (income * pc(q)[0]!) / 100;
        // After the move the open sum is just what the board allows.
        expect(((income - spend - debt - x) / income) * 100).toBeCloseTo(pc(q)[0]!, 9);
        return x;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('verdicts go both ways', () => {
    const kinds: Record<string, (q: McqQuestion) => string> = {
      'R20.rupees-of-one-item-under-a-method': (q) => String(/closing rate|balance sheet date/.test(q.working[0]!.text)),
      'R20.net-sum-that-takes-the-new-rate': (q) => answerOf(q).slice(0, 7),
      'R20.gain-or-loss-of-translation': (q) => answerOf(q).slice(0, 6),
      'R20.difference-of-a-year-with-profit': (q) => answerOf(q).slice(0, 6),
      'R20.forward-contract-against-a-loss-in-the-books': (q) => answerOf(q).slice(0, 12),
      'R20.real-change-of-the-rate': (q) => String(answerOf(q).includes('dearer')),
      'R20.change-of-profit-with-inputs-from-abroad': (q) => answerOf(q).slice(0, 6),
      'R20.lower-the-price-or-keep-the-margin': (q) => answerOf(q).slice(0, 4),
    };
    for (const [id, of] of Object.entries(kinds)) {
      const seen = Array.from({ length: 240 }, (_, i) => of(build<McqQuestion>(templates, id, i + 1)));
      const counts = [...new Set(seen)].map((v) => seen.filter((x) => x === v).length);
      expect(counts.length, id).toBe(2);
      expect(Math.min(...counts), `${id} ${counts.join(' ')}`).toBeGreaterThan(50);
    }
  });

  it('no method is always the answer', () => {
    for (const [id, most] of [['R20.which-method-has-been-used', 100], ['R20.method-with-the-largest-difference', 130]] as const) {
      const seen = Array.from({ length: 240 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)));
      const counts = [...new Set(seen)].map((v) => seen.filter((x) => x === v).length);
      expect(counts.length, id).toBeGreaterThanOrEqual(3);
      expect(Math.max(...counts), `${id} ${counts.join(' ')}`).toBeLessThan(most);
    }
  });
});
