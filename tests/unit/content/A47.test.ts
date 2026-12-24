import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A47.pack';
import { templates } from '@/generators/A/A47';
import { answerOf, build, cap, n, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const S = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const ratio = (q: McqQuestion) => (/\d+(?::\d+)+/.exec(q.prompt.text)?.[0] ?? '').split(':').map(Number);
const tab = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const col = (q: McqQuestion, c = 1) => tab(q).map((r) => n(r[c]));
const who = (q: McqQuestion, re: RegExp) => tab(q).findIndex((r) => r[0] === re.exec(q.prompt.text)?.[1]);

/** Pays rupee by rupee (in steps of 500) to the partners who stand highest for one unit: a slow, separate way. */
function slowly(capitals: number[], o: number[], cash: number): number[] {
  const left = [...capitals];
  let still = cash;
  for (let guard = 0; still > 1e-6 && guard < 200_000; guard++) {
    const u = left.map((x, i) => x / o[i]!);
    const top = Math.max(...u);
    const group = u.map((x) => top - x < 1e-6);
    const next = Math.max(0, ...u.filter((_, i) => !group[i]));
    const units = S(o.filter((_, i) => group[i]));
    const step = Math.min(top - next, still / units);
    for (let i = 0; i < left.length; i++) if (group[i]) left[i] = left[i]! - step * o[i]!;
    still -= step * units;
  }
  return capitals.map((c, i) => c - left[i]!);
}

describe('A47 piecemeal distribution: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A47.cash-that-can-be-paid-out': (q) => S(col(q).map((x, i) => [1, 1, 0, -1, -1][i]! * x)),
      'A47.last-payment-with-provisions-set-free': (q) => {
        const [plan = NaN, bill = NaN, got = NaN, spent = NaN] = rs(q);
        const inHand = plan + bill + got;
        return inHand - spent - (q.prompt.text.includes('becomes insolvent') ? bill : 0);
      },
      'A47.partner-takes-an-asset-in-part-payment': (q) => {
        const [cash = NaN, v = NaN] = rs(q);
        return Math.round(slowly(col(q), ratio(q), cash + v)[who(q, /does (\w+) receive/)]! - v);
      },
      'A47.payment-to-unsecured-creditors': (q) => {
        const [pref = NaN, sec = NaN, open = NaN, plant = NaN, rest = NaN] = col(q);
        return Math.round((open * (rest - pref)) / (open + sec - plant));
      },
      'A47.partners-loans-paid-in-part': (q) => {
        const [owed = NaN, a = NaN, b = NaN, now = NaN] = rs(q);
        return Math.round(a * ((now - owed) / (a + b)));
      },
      'A47.surplus-capital-of-a-partner': (q) => {
        const c = col(q);
        const o = ratio(q);
        const base = Math.min(...c.map((x, i) => x / o[i]!));
        const i = who(q, /surplus capital of (\w+) over/);
        return Math.round(c[i]! - base * o[i]!);
      },
      'A47.amount-paid-to-one-partner-alone': (q) => {
        const [c, o] = [col(q), ratio(q)];
        // Pay 500 at a time and count how long one partner stands alone.
        let alone = 0;
        while (slowly(c, o, alone + 500).filter((x) => x > 1e-6).length === 1) alone += 500;
        return alone;
      },
      'A47.share-of-an-instalment': (q) => Math.round(slowly(col(q), ratio(q), rs(q)[0]!)[who(q, /does (\w+) receive/)]!),
      'A47.received-in-the-whole-dissolution': (q) => Math.round(slowly(col(q), ratio(q), rs(q)[0]!)[who(q, /did (\w+) receive/)]!),
      'A47.amount-of-the-maximum-loss': (q) => {
        const [res = NaN, all = NaN, debts = NaN] = rs(q);
        return S(col(q)) + res + debts - all;
      },
      'A47.payment-by-maximum-loss': (q) => Math.round(slowly(col(q), ratio(q), rs(q)[0]!)[who(q, /does (\w+) receive/)]!),
      'A47.payment-with-a-possible-deficiency': (q) => {
        const [a = NaN, b = NaN, c = NaN] = col(q);
        const [x = NaN, y = NaN, z = NaN] = ratio(q);
        const cash = cap(q, /and ₹ ([\d,]+) is ready/);
        const one = (a + b + c - cash) / (x + y + z);
        const lack = one * z - c;
        const pay = a - one * x - (lack / (a + b)) * a;
        // The two payments use up the cash.
        expect(Math.round(pay + b - one * y - (lack / (a + b)) * b)).toBe(cash);
        return Math.round(pay);
      },
      'A47.later-instalment-by-maximum-loss': (q) => {
        const still = col(q, 1).map((x, i) => x - col(q, 2)[i]!);
        return Math.round(slowly(still, ratio(q), rs(q)[0]!)[who(q, /does (\w+) receive/)]!);
      },
    },
  });
  levelSuite(templates, pack);

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const g = build<McqQuestion>(templates, 'A47.rank-of-a-claim', seed);
      if (/partner gave|sister/.test(g.prompt.text)) expect(answerOf(g)).toContain(/sister/.test(g.prompt.text) ? 'unsecured' : 'before capital');
      if (/reserve|surplus capital|current account/.test(g.prompt.text)) expect(answerOf(g)).toContain('After the partners’ loans');
      const f = build<McqQuestion>(templates, 'A47.who-is-paid-first', seed);
      const first = slowly(col(f), ratio(f), 100);
      expect(answerOf(f)).toBe(`${tab(f)[first.findIndex((x) => x > 0)]?.[0]} alone`);
    }
  });
});
