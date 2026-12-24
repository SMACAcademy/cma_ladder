import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A61.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A61';
import { answerOf, build, cap, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const usd = (q: McqQuestion) => [...q.prompt.text.matchAll(/US\$ ([\d,.]*\d)/g)].map((m) => Number(m[1]?.replace(/,/g, '')));
const say = (x: number) => `A ${x > 0 ? 'gain' : 'loss'} of ₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
/** Months from the first day of the contract to 31 March 2027. */
const monthsToMarch = (q: McqQuestion) => 3 - new Date(`${/On (1 \w+ 2027)/.exec(q.prompt.text)?.[1]} UTC`).getUTCMonth();

describe('A61 changes in foreign exchange rates: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A61.difference-at-the-year-end': (q) => {
        const [first, last] = rs(q) as [number, number];
        const book = (usd(q)[0] as number) * first;
        const now = (usd(q)[0] as number) * last;
        return say(/supplier/.test(q.prompt.text) ? book - now : now - book);
      },
      'A61.rupees-paid-and-loss-in-the-second-year': (q) => {
        const [first, mid, end] = rs(q) as [number, number, number];
        const x = usd(q)[0] as number;
        return x * end - x * first - (x * mid - x * first);
      },
      'A61.loss-with-a-part-repaid': (q) => {
        const [first, mid, last] = rs(q) as [number, number, number];
        const [x, part] = usd(q) as [number, number];
        // What was paid and what is owed, against what came in.
        return part * mid + (x - part) * last - x * first;
      },
      'A61.imported-stock-at-the-year-end': (q) => {
        const [first, last] = rs(q) as [number, number];
        const [cost, nrv] = usd(q) as [number, number];
        return Math.min(cost * first, nrv * last) * cap(q, /holds (\d+)/);
      },
      'A61.depreciation-with-the-option': (q) => {
        const [own, first, last] = rs(q) as [number, number, number];
        const x = usd(q)[0] as number;
        return (own + x * first + x * (last - first)) / cap(q, /life of (\d+)/);
      },
      'A61.balance-of-the-translation-difference-account': (q) => {
        const [a, b, c] = rs(q) as [number, number, number];
        const [x, years] = [usd(q)[0] as number, cap(q, /after (\d) years/)];
        // The first difference is spread over the whole term, and the second over one year less.
        return x * (b - a) * ((years - 2) / years) + x * (c - b) * ((years - 2) / (years - 1));
      },
      'A61.premium-on-a-forward-contract': (q) => {
        const [spot, fwd] = rs(q) as [number, number];
        return (usd(q)[0] as number) * fwd - (usd(q)[0] as number) * spot;
      },
      'A61.premium-charged-in-the-year': (q) => {
        const [spot, fwd] = rs(q) as [number, number];
        return ((usd(q)[0] as number) * (fwd - spot) * monthsToMarch(q)) / cap(q, /after (\d) months/);
      },
      'A61.effect-of-a-hedging-contract': (q) => {
        const [spot, last, fwd] = rs(q) as [number, number, number];
        const x = usd(q)[0] as number;
        return say(x * last - x * spot - (x * (fwd - spot) * monthsToMarch(q)) / cap(q, /after (\d) months/));
      },
      'A61.trading-contract-at-the-year-end': (q) => {
        const [k, , , fwd] = rs(q) as [number, number, number, number];
        return say((usd(q)[0] as number) * (fwd - k) * (/contract on 1 February 2027 to sell/.test(q.prompt.text) ? -1 : 1));
      },
      'A61.trading-contract-settled-next-year': (q) => {
        const [k, , fwd, end] = rs(q) as [number, number, number, number];
        return (usd(q)[0] as number) * (end - k - (fwd - k));
      },
      'A61.machine-of-a-foreign-operation': (q) => {
        const [first, , last] = rs(q) as [number, number, number];
        const [cost, dep] = usd(q) as [number, number];
        return (cost - dep) * (/pays its way in dollars/.test(q.prompt.text) ? last : first);
      },
      'A61.addition-to-translation-reserve': (q) => {
        const [open, avg, close] = rs(q) as [number, number, number];
        const [net, profit] = usd(q) as [number, number];
        return (net + profit) * close - (net * open + profit * avg);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('gains and losses are both asked, and so are both kinds of operation', () => {
    for (const id of ['A61.difference-at-the-year-end', 'A61.effect-of-a-hedging-contract', 'A61.trading-contract-at-the-year-end']) {
      const gains = Array.from({ length: 200 }, (_, i) => /gain/.test(answerOf(build<McqQuestion>(templates, id, i + 1)))).filter(Boolean).length;
      expect(gains, id).toBeGreaterThan(50);
      expect(gains, id).toBeLessThan(150);
    }
    const own = Array.from({ length: 200 }, (_, i) => /pays its way/.test(build<McqQuestion>(templates, 'A61.machine-of-a-foreign-operation', i + 1).prompt.text)).filter(Boolean).length;
    expect(own).toBeGreaterThan(60);
    expect(own).toBeLessThan(140);
  });
});
