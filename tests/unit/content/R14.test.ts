import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R14.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R14';
import { answerOf, cap, n, templateSuite } from './C01.suite';
import { bothWays, finalChecks, quotes } from './R13.kit';

const round = (x: number) => Math.round(x + 1e-6);
const f4 = (x: number) => (Math.round(x * 1e4 + 1e-5) / 1e4).toFixed(4);
const pair = (b: number, a: number) => `bid ${f4(b)}, ask ${f4(a)}`;
/** All six chains of three deals between rupees, dollars and a third currency; the best one counts. */
const bestRound = (q: McqQuestion, start: number) => {
  const [r, u, d] = quotes(q) as unknown as [{ bid: number; ask: number }, { bid: number; ask: number }, { bid: number; ask: number }];
  const viaDollar = [(x: number) => x / r.ask, (x: number) => x / u.ask, (x: number) => x * d.bid].reduce((x, f) => f(x), start);
  const direct = [(x: number) => x / d.ask, (x: number) => x * u.bid, (x: number) => x * r.bid].reduce((x, f) => f(x), start);
  return { viaDollar, direct, best: Math.max(viaDollar, direct) };
};
const inr = (x: number) => `₹ ${round(x).toLocaleString('en-IN')}`;

describe('R14 Cross rates and arbitrage in the spot market: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'R14.one-rate-through-the-dollar': (q) => {
        const [a, b] = [cap(q, /dollar costs ₹ ([\d.]+\d)/), cap(q, /costs (?:US \$|S \$|CHF) ([\d.]+\d)/)];
        // A rate that prices the dollar in the third currency is turned round first.
        return a * (/also costs/.test(q.prompt.text) ? 1 / b : b);
      },
      'R14.a-chain-of-three-rates': (q) => {
        const [a, b, c] = [cap(q, /₹ ([\d.]+) for one US/), cap(q, /US \$ ([\d.]+) for one/), cap(q, /and (?:S \$|CHF) ([\d.]+) for/)];
        const perDollar = c / b;
        return a / perDollar;
      },
      'R14.direct-or-through-the-dollar': (q) => {
        const [d, r, u] = quotes(q);
        const pays = q.prompt.text.includes('must pay');
        const amount = cap(q, /(?:must pay|received) \D+([\d,]+)/);
        const [one, two] = pays ? [-amount * d!.ask, -amount * u!.ask * r!.ask] : [amount * d!.bid, amount * u!.bid * r!.bid];
        return `${two > one ? 'Through the dollar' : 'Directly'}, better by ${inr(Math.abs(two - one))}`;
      },
      'R14.rupees-by-way-of-two-quotations': (q) => {
        const [r, u] = quotes(q);
        const amount = cap(q, /(?:must pay|received) \D+([\d,]+)/);
        const k = q.prompt.text.includes('must pay') ? 'ask' : 'bid';
        return round(round(amount * u![k]) * r![k]);
      },
      'R14.cross-quotation-by-multiplying': (q) => { const [r, u] = quotes(q); return pair(r!.bid * u!.bid, r!.ask * u!.ask); },
      'R14.cross-quotation-by-dividing': (q) => { const [r, u] = quotes(q); const per = /100 yen/.test(q.prompt.text) ? 100 : 1; return pair(per * r!.bid * (1 / u!.ask), per * r!.ask * (1 / u!.bid)); },
      'R14.receipt-and-payment-through-the-dollar': (q) => { const [u, r] = quotes(q); return round((cap(q, /receives \D+([\d,]+)/) / u!.ask - cap(q, /must pay US \$ ([\d,]+)/)) * r!.bid); },
      'R14.gain-between-two-places': (q) => {
        const [a, b] = [...q.prompt.text.matchAll(/₹ ([\d.]+\d)(?= in )/g)].map((m) => Number(m[1])) as [number, number];
        return round(cap(q, /moves \D+([\d,]+)/) * (Math.max(a, b) - Math.min(a, b))) - 2 * cap(q, /charge of ₹ ([\d,]+)/);
      },
      'R14.gain-between-two-banks': (q) => {
        const [x, y] = quotes(q);
        const amount = cap(q, /deals \D+([\d,]+) with/);
        const results = [amount * (y!.bid - x!.ask), amount * (x!.bid - y!.ask)];
        expect(results.filter((v) => v > 0).length).toBe(1);
        return round(Math.max(...results));
      },
      'R14.gain-when-one-place-quotes-the-other-way': (q) => {
        const [here, there] = quotes(q);
        const amount = cap(q, /buys \D+([\d,]+) at/);
        const abroad = { bid: 100 / there!.ask, ask: 100 / there!.bid };
        return round(Math.max(amount * abroad.bid - amount * here!.ask, amount * here!.bid - amount * abroad.ask));
      },
      'R14.round-of-three-single-rates': (q) => {
        const [a, b, d] = [cap(q, /dollar costs ₹ ([\d.]+)/), cap(q, /costs US \$ ([\d.]+)/), cap(q, /costs ₹ ([\d.]+) directly/)];
        const s = cap(q, /sends ₹ ([\d,]+)/);
        return round(Math.max((s * d) / (a * b), (s * a * b) / d) - s);
      },
      'R14.which-way-round': (q) => {
        const x = bestRound(q, 1000);
        const many = q.prompt.text.includes('₹ per £') ? 'pounds' : q.prompt.text.includes('₹ per €') ? 'euros' : 'Australian dollars';
        return x.best < 1000 ? 'Neither: each round ends with fewer rupees' : x.viaDollar > 1000 ? `Rupees into US dollars, these into ${many}, these into rupees` : `Rupees into ${many}, these into US dollars, these into rupees`;
      },
      'R14.round-of-three-with-bid-and-ask': (q) => { const s = cap(q, /sends ₹ ([\d,]+)/); return round(bestRound(q, s).best - s); },
      'R14.round-that-starts-with-foreign-money': (q) => {
        // Both rounds, with one unit of the foreign money at the start.
        const [r, u, d] = quotes(q);
        const s = cap(q, /dealer abroad has \D+([\d,]+\d), sends/);
        return round(Math.max(((s * d!.bid) / r!.ask) / u!.ask, (s * u!.bid * r!.bid) / d!.ask)) - s;
      },
      'R14.round-after-charges': (q) => { const s = cap(q, /has ₹ ([\d,]+)/); const x = bestRound(q, s).best - s - 3 * cap(q, /charges ₹ ([\d,]+)/); return `A ${x > 0 ? 'gain' : 'loss'} of ${inr(Math.abs(x))}`; },
      'R14.smallest-sum-that-pays': (q) => {
        const [x, y] = quotes(q);
        const amount = n(answerOf(q));
        // At this sum, gain and charges are equal.
        expect(amount * (y!.bid - x!.ask)).toBeCloseTo(2 * cap(q, /charges ₹ ([\d,]+)/), 4);
        return amount;
      },
      'R14.direct-quotation-that-leaves-no-gain': (q) => {
        const [r, u] = quotes(q);
        const safe = q.options.filter((o) => {
          const [bid, ask] = [...o.text.matchAll(/[\d.]+\d/g)].map((m) => Number(m[0])) as [number, number];
          return bid / (r!.ask * u!.ask) <= 1 && (r!.bid * u!.bid) / ask <= 1;
        });
        expect(safe.length).toBe(1);
        return safe[0]!.text;
      },
    },
  });
  finalChecks(templates, pack);

  it('directions and verdicts go both ways', () => {
    bothWays(templates, 'R14.one-rate-through-the-dollar', (q) => q.prompt.text.includes('also costs'));
    bothWays(templates, 'R14.direct-or-through-the-dollar', (q) => answerOf(q).startsWith('Directly'));
    bothWays(templates, 'R14.gain-between-two-banks', (q) => quotes(q)[0]!.bid < quotes(q)[1]!.bid);
    bothWays(templates, 'R14.gain-when-one-place-quotes-the-other-way', (q) => quotes(q)[0]!.ask < 100 / quotes(q)[1]!.ask);
    bothWays(templates, 'R14.which-way-round', (q) => (answerOf(q).startsWith('Neither') ? 'none' : answerOf(q).startsWith('Rupees into US')), 40, 3);
    bothWays(templates, 'R14.round-of-three-with-bid-and-ask', (q) => bestRound(q, 1).viaDollar > 1);
    bothWays(templates, 'R14.round-after-charges', (q) => answerOf(q).startsWith('A gain'));
  });
});
