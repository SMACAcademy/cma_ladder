import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A48.pack';
import { templates } from '@/generators/A/A48';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const S = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const ratios = (q: McqQuestion) => [...q.prompt.text.matchAll(/\d+(?::\d+)+/g)].map((m) => m[0].split(':').map(Number));
const tab = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const col = (q: McqQuestion, c = 1) => tab(q).map((r) => n(r[c]));
const four = (q: McqQuestion) => [...(/^(\w+) and (\w+) share .* and (\w+) and (\w+) share/.exec(q.prompt.text) ?? [])].slice(1);
const signed = (s: string) => n(/₹ ([\d,]+)/.exec(s)?.[1]) * (/^(Debit|Withdraws|Capital reserve)/.test(s) ? -1 : 1);
/** The wrong options with their mistakes, as printed. */
const wrongOnes = (q: McqQuestion) => (q.errors ?? []).map((e) => ({ mistake: e.mistake, value: n(q.options.find((o) => o.id === e.value)?.text) }));

describe('A48 amalgamation of firms: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A48.consideration-at-agreed-values': (q) => {
        const [m = NaN, s = NaN, d = NaN, g = NaN, , c = NaN] = col(q, 2);
        return m + s + d + g - c;
      },
      'A48.capital-credited-to-a-sole-trader': (q) => {
        const [s = NaN, d = NaN, v = NaN, c = NaN] = col(q);
        const [x = NaN, y = NaN] = pc(q);
        return Math.round((s * (100 - x) + d * (100 - y)) / 100 + v - c + rs(q)[0]!);
      },
      'A48.result-for-the-old-firm': (q) => {
        // Net assets after the sale less net assets before it.
        const [a = NaN, p = NaN, c = NaN, i = NaN] = col(q);
        const change = rs(q)[0]! + rs(q)[1]! - rs(q)[2]! - (a - p - c + i);
        expect(q.prompt.text.includes('What is the loss')).toBe(change < 0);
        return Math.abs(change);
      },
      'A48.consideration-from-the-result': (q) => {
        const [a = NaN, p = NaN, c = NaN, i = NaN] = col(q);
        const [v = NaN, e = NaN, res = NaN] = rs(q);
        return a - p - c + i + e - v + (q.prompt.text.includes('loss on') ? -res : res);
      },
      'A48.goodwill-credited-in-the-old-firm': (q) => {
        const o = ratios(q)[0]!;
        const i = four(q).indexOf(/is (\w+) credited/.exec(q.prompt.text)?.[1] ?? '');
        return Math.round((rs(q)[0]! / S(o)) * o[i]!);
      },
      'A48.capital-moved-to-the-new-firm': (q) => {
        const o = ratios(q)[0]!;
        const [c = NaN, res = NaN, g = NaN, l = NaN, van = NaN] = col(q);
        const first = q.prompt.text.split(' ')[0];
        const i = q.prompt.text.includes(`capital account of ${first} in`) ? 0 : 1;
        return Math.round(c - van + (res * o[i]!) / S(o) + (g * o[i]!) / S(o) - (l * o[i]!) / S(o));
      },
      'A48.cash-when-nobody-withdraws': (q) => {
        const o = ratios(q)[0]!;
        const c = col(q);
        // Raise the level until nobody has to withdraw.
        let level = 0;
        while (c.some((x, i) => level * o[i]! < x)) level += 1000;
        return S(o.map((x, i) => level * x - c[i]!));
      },
      'A48.debtors-without-mutual-debts': (q) => col(q)[0]! - rs(q)[0]! + col(q, 2)[0]!,
      'A48.stock-bought-from-the-other-firm': (q) => {
        const [a = NaN, b = NaN, x = NaN] = rs(q);
        return Math.round(a + b - x + x / (1 + pc(q)[0]! / 100));
      },
      'A48.total-of-the-opening-balance-sheet': (q) => {
        const [more = NaN, owed = NaN, cash = NaN] = rs(q);
        const [x, y] = [col(q, 1), col(q, 2)];
        // From the other side: creditors and capitals.
        const debts = x[4]! + y[4]! - owed;
        const capitals = S(x.slice(0, 4)) - x[4]! + S(y.slice(0, 4)) - y[4]! + more + cash;
        return debts + capitals;
      },
    },
  });
  levelSuite(templates, pack);

  it('answers in words agree with a second working', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const g = build<McqQuestion>(templates, 'A48.goodwill-of-both-firms-written-off', seed);
      const [a, b, neu] = ratios(g) as [number[], number[], number[]];
      const [x, y] = rs(g) as [number, number];
      const all = [(x * a[0]!) / S(a), (x * a[1]!) / S(a), (y * b[0]!) / S(b), (y * b[1]!) / S(b)].map((v, i) => v - ((x + y) * neu[i]!) / S(neu));
      expect(Math.abs(S(all))).toBeLessThan(1e-6);
      expect(signed(answerOf(g))).toBeCloseTo(all[four(g).indexOf(/capital of (\w+)\?/.exec(g.prompt.text)?.[1] ?? '')]!, 6);

      const c = build<McqQuestion>(templates, 'A48.cash-to-reach-the-agreed-capital', seed);
      const o = ratios(c)[0]!;
      const i = tab(c).findIndex((r) => r[0] === /does (\w+) do/.exec(c.prompt.text)?.[1]);
      expect(signed(answerOf(c))).toBeCloseTo((rs(c)[0]! * o[i]!) / S(o) - col(c)[i]!, 6);

      const k = build<McqQuestion>(templates, 'A48.goodwill-or-reserve-in-the-new-books', seed);
      expect(signed(answerOf(k))).toBe(S(rs(k)) - (col(k)[0]! + col(k, 2)[0]! - col(k)[1]! - col(k, 2)[1]!));

      for (const e of k.errors ?? []) expect(e.mistake).not.toContain('columns');

      // The text asks for a profit or for a loss, so no wrong option may come from the other side.
      const f = build<McqQuestion>(templates, 'A48.result-for-the-old-firm', seed);
      const [assets, prov, debts, inv] = col(f) as [number, number, number, number];
      const [price, sold, cost] = rs(f) as [number, number, number];
      const res = price + sold - cost - (assets - prov - debts + inv);
      const slips: Record<string, number> = {
        'Left out the provision.': res - prov, 'Left out the expenses.': res + cost, 'Forgot the money for the investments.': res - sold,
        'Kept the investments out of the account.': res + inv - sold, 'Debited the provision.': res - 2 * prov,
      };
      expect(wrongOnes(f).length).toBeGreaterThanOrEqual(3);
      for (const { mistake, value } of wrongOnes(f)) expect(value * Math.sign(res), mistake).toBe(slips[mistake]);

      const s = build<McqQuestion>(templates, 'A48.share-in-the-new-firm', seed);
      const [p, d] = answerOf(s).split('/').map(Number) as [number, number];
      const j = four(s).indexOf(/share of (\w+) in the new firm/.exec(s.prompt.text)?.[1] ?? '');
      const own = ratios(s)[j < 2 ? 0 : 1]!;
      const [gp, gd] = [cap(s, /together get (\d)\//), cap(s, /together get \d\/(\d)/)];
      expect(p / d).toBeCloseTo(((j < 2 ? gp : gd - gp) / gd) * (own[j % 2]! / S(own)), 9);
    }
  });
});
