import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R11.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R11';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const minus = (s: string) => Number(s.replace('−', '-').replace(/,/g, ''));
const usd = (q: McqQuestion) => [...q.prompt.text.matchAll(/\$ ([\d,]+(?:\.\d+)?)/g)].map((m) => n(m[1]));
const sdr = (q: McqQuestion) => [...q.prompt.text.matchAll(/SDR ([\d,]+) million/g)].map((m) => n(m[1]));
const way = (x: number, up: string, down: string) => `${x < 0 ? down : up} $ ${Math.abs(x)} billion`;

describe('R11 international institutions and markets: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R11.dollars-for-a-larger-quota': (q) => ((sdr(q)[1]! - sdr(q)[0]!) / 4) * usd(q)[0]!,
      'R11.interest-on-used-drawing-rights': (q) => (sdr(q)[0]! * pc(q)[0]!) / 100 - (sdr(q)[1]! * pc(q)[0]!) / 100,
      'R11.rupee-value-of-a-basket-unit': (q) => {
        const [us, eu, cn, jp] = rows(q);
        const inr = cap(q, /costs ₹ (\d+)/);
        const last = (r: string[] | undefined) => Number(/([\d.]+)(?: renminbi| yen)?$/.exec(r![2]!)![1]);
        return Number(us![1]) * inr + Number(eu![1]) * last(eu) * inr + (Number(cn![1]) * inr) / last(cn) + (Number(jp![1]) * inr) / last(jp);
      },
      'R11.interest-on-a-eurodollar-deposit': (q) => (usd(q)[0]! * 1e4 * pc(q)[0]! * cap(q, /for (\d+) days/)) / 360,
      'R11.rate-a-bank-abroad-can-offer': (q) => {
        const [home = NaN, keep = NaN, fee = NaN] = pc(q);
        // On 100 of lendable money the home bank needs a deposit of 100 ÷ (1 − reserve).
        return (100 / (1 - keep / 100)) * ((home + fee) / 100);
      },
      'R11.half-year-interest-on-a-note-with-bounds': (q) => {
        const [margin = NaN, low = NaN, high = NaN, ref = NaN] = pc(q);
        const rate = [low, high, ref + margin].sort((a, b) => a - b)[1]!;
        return (usd(q)[0]! * 1e6 * rate) / 100 / 2;
      },
      'R11.balance-on-current-account': (q) => {
        const x = rows(q).slice(0, 4).reduce((s, r) => s + minus(r[1]!) - minus(r[2]!), 0);
        return way(x, 'Surplus of', 'Deficit of');
      },
      'R11.months-of-imports-covered': (q) => usd(q)[0]! / (usd(q)[1]! / 12),
      'R11.change-of-the-reserves': (q) => {
        const list = /dollars: (.+)\. How/.exec(q.prompt.text)![1]!;
        const x = [...list.matchAll(/ (−?\d+)(?=,|$)/g)].map((m) => minus(m[1]!));
        expect(x).toHaveLength(5);
        return way(x.reduce((a, b) => a + b, 0), 'Rise of', 'Fall of');
      },
      'R11.errors-and-omissions': (q) => {
        const t = q.prompt.text;
        const [start = NaN, end = NaN, price = NaN] = usd(q);
        const current = minus(/account was (−?\d+)/.exec(t)![1]!);
        const capital = minus(/reserves, (−?\d+)/.exec(t)![1]!);
        const x = end - start - (t.includes('a gain of') ? price : -price) - current - capital;
        return way(x, 'Plus', 'Minus');
      },
      'R11.capital-needed-for-safe-reserves': (q) => {
        const [imports = NaN, have = NaN, gap = NaN] = usd(q);
        return Math.round((imports * (1 + pc(q)[0]! / 100) * cap(q, /cover (\d+) months/)) / 12 - have + gap);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the note meets its lower bound, its upper bound and neither; accounts end in surplus and in deficit', () => {
    const kinds = new Set<string>();
    const signs = new Set<string>();
    for (let i = 1; i <= 80; i++) {
      const q = build<McqQuestion>(templates, 'R11.half-year-interest-on-a-note-with-bounds', i);
      const [m = 0, low = 0, high = 0, ref = 0] = pc(q);
      kinds.add(ref + m < low ? 'low' : ref + m > high ? 'high' : 'free');
      for (const id of ['balance-on-current-account', 'change-of-the-reserves', 'errors-and-omissions']) signs.add(answerOf(build<McqQuestion>(templates, `R11.${id}`, i)).split(' ')[0]!);
    }
    expect(kinds.size).toBe(3);
    expect([...signs].sort()).toEqual(['Deficit', 'Fall', 'Minus', 'Plus', 'Rise', 'Surplus']);
  });
});
