import { describe, it } from 'vitest';
import { pack } from '@/content/R/R15.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R15';
import { answerOf, cap, templateSuite } from './C01.suite';
import { bothWays, finalChecks, quotes } from './R13.kit';

const round = (x: number) => Math.round(x + 1e-6);
const f4 = (x: number) => (Math.round(x * 1e4 + 1e-5) / 1e4).toFixed(4);
type Pair = { bid: number; ask: number };
const points = (q: McqQuestion): Pair[] => [...q.prompt.text.matchAll(/([\d,]+)\/([\d,]+) points/g)].map((m) => ({ bid: Number(m[1]!.replace(/,/g, '')), ask: Number(m[2]!.replace(/,/g, '')) }));
const months = (q: McqQuestion) => (/one year/.test(q.prompt.text) ? 12 : /one month/.test(q.prompt.text) ? 1 : cap(q, /(\d+) months/));
const receives = (q: McqQuestion) => q.prompt.text.includes('will receive');
const side = (q: McqQuestion) => (receives(q) ? 'bid' : 'ask') as keyof Pair;
/** Outright rate in units of 0.0001, so that no fraction can hide a slip. */
const full = (s: Pair, p: Pair, k: keyof Pair) => (Math.round(s[k] * 1e4) + (p.ask > p.bid ? p[k] : -p[k])) / 1e4;
const single = (q: McqQuestion) => {
  const t = months(q) / 12;
  return { s: cap(q, /costs ₹ ([\d.]+) for spot/), f: cap(q, /and ₹ ([\d.]+) for delivery/), home: 1 + (t * cap(q, /([\d.]+)% on rupees/)) / 100, abroad: 1 + (t * cap(q, /([\d.]+)% on (?!rupees)/)) / 100 };
};
const terms = (q: McqQuestion) => {
  const m = /ask ([\d.]+)% on rupees and ([\d.]+)% on [^.]+\. For deposits, they pay ([\d.]+)% on rupees and ([\d.]+)%/.exec(q.prompt.text)!.slice(1).map((x) => 1 + (Number(x) / 100) * (months(q) / 12));
  return { loanHome: m[0]!, loanAbroad: m[1]!, depositHome: m[2]!, depositAbroad: m[3]! };
};

describe('R15 Forward rates and covered interest arbitrage: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R15.rupees-of-a-forward-deal': (q) => round(cap(q, /(?:receive|pay) \D+([\d,]+)/) * full(quotes(q)[0]!, points(q)[0]!, side(q))),
      'R15.a-day-between-two-dates': (q) => {
        const [a, b] = points(q);
        const day = cap(q, /in (\d+) days/);
        const [m1, m2] = [...q.prompt.text.matchAll(/points for (one|\d+) month/g)].map((m) => (m[1] === 'one' ? 1 : Number(m[1])) * 30) as [number, number];
        const share = (day - m1) / (m2 - m1);
        return quotes(q)[0]![side(q)] + ((1 - share) * a![side(q)] + share * b![side(q)]) / 1e4;
      },
      'R15.outright-quotation-from-points': (q) => { const [s, p] = [quotes(q)[0]!, points(q)[0]!]; return `bid ${f4(full(s, p, 'bid'))}, ask ${f4(full(s, p, 'ask'))}`; },
      'R15.forward-rate-through-the-dollar': (q) => { const [s, p] = [quotes(q), points(q)]; return round(cap(q, /(?:receive|pay) \D+([\d,]+)/) * full(s[0]!, p[0]!, side(q)) * full(s[1]!, p[1]!, side(q))); },
      'R15.rate-with-an-open-day': (q) => { const both = points(q).map((p) => full(quotes(q)[0]!, p, side(q))); return receives(q) ? Math.min(...both) : Math.max(...both); },
      'R15.price-of-an-open-day': (q) => { const [a, b] = points(q).map((p) => full(quotes(q)[0]!, p, side(q))); return round(cap(q, /(?:receive|pay) \D+([\d,]+)/) * Math.abs(b! - a!)); },
      'R15.fair-forward-rate-for-months': (q) => { const x = single({ ...q, prompt: { text: `${q.prompt.text} and ₹ 1 for delivery` } }); return (x.s * x.home) / x.abroad; },
      'R15.fair-forward-rate-for-years': (q) => {
        const [h, f, n] = [cap(q, /([\d.]+)% a year on rupees/), cap(q, /([\d.]+)% a year on (?!rupees)/), cap(q, /for (\d+) years\?/)];
        return cap(q, /costs ₹ ([\d.]+) for spot/) * Math.exp(n * (Math.log(1 + h / 100) - Math.log(1 + f / 100)));
      },
      'R15.fair-forward-rate-for-days': (q) => {
        const [h, f, d] = [cap(q, /([\d.]+)% a year on rupees/), cap(q, /([\d.]+)% a year on (?!rupees)/), cap(q, /for (\d+) days\?/)];
        return (cap(q, /costs ₹ ([\d.]+) for spot/) * (100 + (h * d) / 365)) / (100 + (f * d) / 360);
      },
      'R15.interest-hidden-in-a-forward-rate': (q) => {
        const [s, f, k] = [cap(q, /costs ₹ ([\d.]+) for spot/), cap(q, /and ₹ ([\d.]+) for delivery/), cap(q, /time is ([\d.]+)%/)];
        const t = months(q) / 12;
        const growth = 1 + (k / 100) * t;
        return ((/is [\d.]+% on rupees/.test(q.prompt.text) ? (growth * s) / f : (growth * f) / s) - 1) * (100 / t);
      },
      'R15.premium-that-fits-two-interest-rates': (q) => {
        const t = /^For one year/.test(q.prompt.text) ? 1 : months(q) / 12;
        const forward = (100 * (1 + (cap(q, /is ([\d.]+)% on rupees/) / 100) * t)) / (1 + (cap(q, /and ([\d.]+)% on/) / 100) * t);
        return (forward - 100) / t;
      },
      'R15.borrow-here-or-there': (q) => {
        const x = single(q);
        const many = /on (?!rupees)([A-Za-z ]+)\. What/.exec(q.prompt.text)![1]!;
        // A dealer who starts with one rupee or one unit abroad.
        const [here, there] = [(1 / x.s) * x.abroad * x.f - x.home, x.s * x.home - x.abroad * x.f];
        if (Math.abs(here) < 1e-5 && Math.abs(there) < 1e-3) return 'None: the forward rate is fair';
        return here > 0 ? `Borrow rupees, lend ${many}, sell ${many} forward` : `Borrow ${many}, lend rupees, buy ${many} forward`;
      },
      'R15.gain-from-a-loan-in-rupees': (q) => { const x = single(q); const sum = cap(q, /borrows ₹ ([\d,]+)/); return round((sum / x.s) * x.abroad * x.f - sum * x.home); },
      'R15.gain-from-a-loan-abroad': (q) => { const x = single(q); const n = cap(q, /borrows \D+([\d,]+),/); return round(n * (x.s * x.home - x.abroad * x.f)); },
      'R15.sum-of-the-forward-deal': (q) => { const x = single(q); const inRupees = /borrows ₹/.test(q.prompt.text); const n = cap(q, /borrows \D+([\d,]+\d)/); return round((inRupees ? n / x.s : n) * x.abroad); },
      'R15.covered-arbitrage-with-both-sides': (q) => {
        const [s, f] = quotes(q);
        const r = terms(q);
        if (/borrows ₹/.test(q.prompt.text)) { const sum = cap(q, /borrows ₹ ([\d,]+)/); return round((sum / s!.ask) * r.depositAbroad * f!.bid - sum * r.loanHome); }
        const n = cap(q, /borrows \D+([\d,]+),/);
        return round(n * s!.bid * r.depositHome - n * r.loanAbroad * f!.ask);
      },
      'R15.forward-rate-at-which-a-gain-begins': (q) => {
        const [s] = quotes(q);
        const r = terms(q);
        return /Above/.test(q.prompt.text) ? (s!.ask / r.depositAbroad) * r.loanHome : (s!.bid / r.loanAbroad) * r.depositHome;
      },
    },
  });
  finalChecks(templates, pack);

  it('directions, signs and customers go both ways', () => {
    const up = (q: McqQuestion) => points(q)[0]!.bid < points(q)[0]!.ask;
    bothWays(templates, 'R15.rupees-of-a-forward-deal', receives);
    bothWays(templates, 'R15.a-day-between-two-dates', receives);
    bothWays(templates, 'R15.outright-quotation-from-points', up);
    bothWays(templates, 'R15.rate-with-an-open-day', (q) => `${up(q)}${receives(q)}`, 25, 4);
    bothWays(templates, 'R15.borrow-here-or-there', (q) => (answerOf(q).startsWith('None') ? 'none' : answerOf(q).startsWith('Borrow rupees')), 40, 3);
    bothWays(templates, 'R15.interest-hidden-in-a-forward-rate', (q) => /is [\d.]+% on rupees/.test(q.prompt.text));
    bothWays(templates, 'R15.covered-arbitrage-with-both-sides', (q) => /borrows ₹/.test(q.prompt.text));
    bothWays(templates, 'R15.forward-rate-at-which-a-gain-begins', (q) => /Above/.test(q.prompt.text));
  });
});
