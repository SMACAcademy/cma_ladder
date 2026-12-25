import { describe, it } from 'vitest';
import { pack } from '@/content/R/R16.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R16';
import { answerOf, cap, templateSuite } from './C01.suite';
import { bothWays, finalChecks } from './R13.kit';

const round = (x: number) => Math.round(x + 1e-6);
const p2 = (x: number) => `${(Math.round(x * 100 + 1e-7) / 100).toFixed(2)}%`;
const india = (q: McqQuestion) => cap(q, /([\d.]+)%(?: a year)? in India/) / 100;
const other = (q: McqQuestion) => cap(q, /([\d.]+)%(?: a year)? in (?!India)/) / 100;
const spot = (q: McqQuestion) => cap(q, /cost(?:s)? ₹ ([\d.]+\d)/);
/** Later rate by following a basket that costs the same at the start: prices in rupees ÷ prices abroad. */
const byBasket = (s: number, home: number[], abroad: number[]) => home.reduce((p, h) => p * (1 + h), s * 1000) / abroad.reduce((p, f) => p * (1 + f), 1000);

describe('R16 Parity relationships: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R16.rate-from-two-baskets': (q) => cap(q, /costs ₹ ([\d,]+) in India/) / cap(q, /and \D+([\d,]+) in/),
      'R16.too-dear-or-too-cheap': (q) => {
        const [home, abroad, market] = [cap(q, /costs ₹ ([\d,]+) in India/), cap(q, /and \D+([\d,]+) in/), cap(q, /one [A-Za-z ]+ costs ₹ ([\d.]+\d)/)];
        // What the rupees for the Indian basket buy abroad: a share of the foreign basket.
        const share = home / market / abroad;
        return `The rupee is ${share > 1 ? 'over' : 'under'}valued by ${p2(Math.abs(share - 1) * 100)}`;
      },
      'R16.rate-after-one-year-of-inflation': (q) => byBasket(spot(q), [india(q)], [other(q)]),
      'R16.inflation-behind-a-change-of-the-rate': (q) => {
        const [a, b, k] = [cap(q, /cost ₹ ([\d.]+\d)/), cap(q, /and ₹ ([\d.]+\d)/), cap(q, /was ([\d.]+)%/)];
        const known = 100 + k;
        return (q.prompt.text.includes('Inflation in India was') ? known / (b / a) : known * (b / a)) - 100;
      },
      'R16.rate-after-several-years': (q) => { const n = cap(q, /end of year (\d+)/); return byBasket(spot(q), Array<number>(n).fill(india(q)), Array<number>(n).fill(other(q))); },
      'R16.rate-with-inflation-that-changes': (q) => {
        const m = /expected: ([^a-z]+) in India, and ([^a-z]+) in/.exec(q.prompt.text)!;
        const list = (x: string) => x.split(',').map((y) => parseFloat(y) / 100);
        return byBasket(spot(q), list(m[1]!), list(m[2]!));
      },
      'R16.fall-of-the-rupee-over-years': (q) => { const n = cap(q, /in (\d+) years\?/); const now = byBasket(1, Array<number>(n).fill(india(q)), Array<number>(n).fill(other(q))); return ((now - 1) / now) * 100; },
      'R16.index-of-the-real-rate': (q) => {
        const [a, b] = [cap(q, /from ₹ ([\d.]+\d)/), cap(q, /to ₹ ([\d.]+\d)/)];
        return (b / byBasket(a, [india(q)], [other(q)])) * 100;
      },
      'R16.gain-of-an-exporter-after-inflation': (q) => {
        const now = cap(q, /later, the rate is ₹ ([\d.]+\d)/) * cap(q, /gets \D+([\d,]+) in/) * (1 + cap(q, /abroad has risen by (\d+)%/) / 100);
        return round(now - cap(q, /costs the firm ₹ ([\d,]+\d)/) * (1 + cap(q, /the cost by (\d+)%/) / 100));
      },
      'R16.interest-that-pays-for-inflation': (q) => {
        const prices = 1 + cap(q, /prices to rise by ([\d.]+)%/) / 100;
        return q.prompt.text.includes('nominal') ? (prices * (1 + cap(q, /gain of ([\d.]+)%/) / 100) - 1) * 100 : ((1 + cap(q, /bring ([\d.]+)%/) / 100) / prices - 1) * 100;
      },
      'R16.interest-abroad-with-the-same-real-rate': (q) => {
        const real = (1 + cap(q, /India is ([\d.]+)%/) / 100) / (1 + cap(q, /expected inflation is ([\d.]+)%/) / 100);
        return (real * (1 + cap(q, /inflation of ([\d.]+)% is/) / 100) - 1) * 100;
      },
      'R16.spot-rate-that-interest-lets-expect': (q) => {
        const n = /Interest for one year/.test(q.prompt.text) ? 1 : cap(q, /Interest for (\d) years/);
        const [h, f] = [cap(q, /([\d.]+)% a year on rupees/) / 100, cap(q, /([\d.]+)% a year on (?!rupees)/) / 100];
        return byBasket(spot(q), Array<number>(n).fill(h), Array<number>(n).fill(f));
      },
      'R16.cost-of-an-open-loan-abroad': (q) => {
        const [a, b, f] = [cap(q, /cost ₹ ([\d.]+\d)/), cap(q, /costs ₹ ([\d.]+\d)/), cap(q, /at ([\d.]+)%/)];
        return ((b + (b * f) / 100 - a) / a) * 100;
      },
      'R16.rate-at-which-an-open-loan-costs-the-same': (q) => {
        const n = /rupees for one year/.test(q.prompt.text) ? 1 : cap(q, /rupees for (\d) years/);
        const got = cap(q, /costs ₹ ([\d.]+\d) now/) * (1 - cap(q, /keeps back ([\d.]+)%/) / 100);
        const owedAtHome = got * (1 + cap(q, /loan in rupees costs ([\d.]+)%/) / 100) ** n;
        return owedAtHome / (1 + cap(q, /costs [\d.]+% a year\. A loan in [A-Za-z ]+ costs ([\d.]+)%/) / 100) ** n;
      },
      'R16.from-inflation-to-the-forward-rate': (q) => {
        const m = /gain of ([\d.]+)% in India and ([\d.]+)% in .* inflation of ([\d.]+)% in India and ([\d.]+)% in/.exec(q.prompt.text)!.slice(1).map((x) => Number(x) / 100) as [number, number, number, number];
        return spot(q) * (((1 + m[0]) * (1 + m[2])) / ((1 + m[1]) * (1 + m[3])));
      },
      'R16.interest-at-home-from-the-parity': (q) => {
        const [prem, f] = [cap(q, /lies ([\d.]+)%/), cap(q, /bring ([\d.]+)% a year/)];
        return prem + f + (prem * f) / 100;
      },
    },
  });
  finalChecks(templates, pack);

  it('directions go both ways', () => {
    bothWays(templates, 'R16.too-dear-or-too-cheap', (q) => answerOf(q).includes('overvalued'));
    bothWays(templates, 'R16.inflation-behind-a-change-of-the-rate', (q) => q.prompt.text.includes('Inflation in India was'));
    bothWays(templates, 'R16.index-of-the-real-rate', (q) => Number(answerOf(q)) > 100);
    bothWays(templates, 'R16.interest-that-pays-for-inflation', (q) => q.prompt.text.includes('nominal'));
    bothWays(templates, 'R16.cost-of-an-open-loan-abroad', (q) => `${q.prompt.text.includes('borrowed')}${cap(q, /costs ₹ ([\d.]+\d)/) > cap(q, /cost ₹ ([\d.]+\d)/)}`, 25, 4);
  });
});
