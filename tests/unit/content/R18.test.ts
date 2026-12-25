import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R18.pack';
import type { McqQuestion } from '@/content/types';
import { roundTo } from '@/engine/math/round';
import { templates } from '@/generators/R/R18';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const round = (x: number) => roundTo(x, 0);
const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const rowsOf = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows;
const quote = (q: McqQuestion, i: number) => { const r = rowsOf(q)[i]!; expect(n(r[1])).toBeLessThan(n(r[2])); return { bid: n(r[1]), ask: n(r[2]) }; };
const NAMES = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
/** The first length of time in the question. */
const months = (q: McqQuestion) => NAMES.indexOf(/\b(one|two|three|four|five|six) months?/i.exec(q.prompt.text)![1]!.toLowerCase());
/** The first sum of foreign money. */
const foreign = (q: McqQuestion) => cap(q, /(?:US \$|A \$|S \$|€|£|CHF) ([\d,]*\d)/);
const gets = (q: McqQuestion) => /will get/.test(q.prompt.text);
const part = (r: number, m: number) => (r / 100) * (m / 12);
/** Follows the money of a cover in the money market until the due date; nothing may be left in foreign money. */
function moneyMarket(q: McqQuestion): number {
  const m = months(q);
  const [home, abroad] = [0, 1].map((i) => rowsOf(q, 1)[i]!.slice(1).map(n)) as [[number, number], [number, number]];
  expect(home[0] < home[1] && abroad[0] < abroad[1]).toBe(true);
  const spot = quote(q, 0);
  const sum = foreign(q);
  if (gets(q)) {
    const loan = round(sum / (1 + part(abroad[1], m)));
    expect(Math.abs(sum - loan - loan * part(abroad[1], m))).toBeLessThan(1e-6);
    const cash = loan * spot.bid;
    return round(cash + cash * part(home[0], m));
  }
  const placed = round(sum / (1 + part(abroad[0], m)));
  expect(Math.abs(sum - placed - placed * part(abroad[0], m))).toBeLessThan(1e-6);
  const loan = placed * spot.ask;
  return round(loan + loan * part(home[1], m));
}
function optionSum(q: McqQuestion, strike: number, premium: number, spot: number): number {
  const paid = foreign(q) * premium;
  const carried = paid + paid * part(pc(q)[0]!, months(q));
  const deal = foreign(q) * (gets(q) ? Math.max(strike, spot) : Math.min(strike, spot));
  return round(gets(q) ? deal - carried : deal + carried);
}
const net = (q: McqQuestion) => {
  const m = rowsOf(q).map((r) => r.slice(1).map((x) => (x === '—' ? 0 : n(x))));
  return { all: m.flat().reduce((a, b) => a + b, 0), nets: m.map((_, k) => m.reduce((s, r, i) => s + r[k]! - m[k]![i]!, 0)) };
};

describe('R18 Transaction exposure: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R18.open-sum-of-a-firm': (q) => { const v = rowsOf(q).map((r) => n(r[1])); return v[0]! + v[1]! - v[3]! - v[4]!; },
      'R18.gain-or-loss-of-an-open-bill': (q) => {
        const r = [...q.prompt.text.matchAll(/₹ ([\d.]+\d)/g)].map((x) => Number(x[1]));
        const up = r[2]! - r[0]!;
        const seller = / billed /.test(q.prompt.text);
        return `A ${up > 0 === seller ? 'gain' : 'loss'} of ${inr(foreign(q) * up)}`;
      },
      'R18.rate-that-halves-the-profit': (q) => {
        const [sum, cost] = [foreign(q), cap(q, /must pay US \$ ([\d,]+\d)/)];
        const [today, other, profit] = [cap(q, /rate of ₹ ([\d.]+\d) per/), cap(q, /and ₹ ([\d,]+) for all/), cap(q, /profit of ₹ ([\d,]+\d)/)];
        expect(Math.abs((sum - cost) * today - other - profit)).toBeLessThan(1);
        const x = today - profit / 2 / (sum - cost);
        expect(Math.abs((sum - cost) * x - other - profit / 2)).toBeLessThan(1);
        return x;
      },
      'R18.bill-in-two-currencies': (q) => { const r = [...q.prompt.text.matchAll(/₹ ([\d.]+\d)/g)].map((x) => Number(x[1])); const p = pc(q)[0]! / 100; return foreign(q) * (p * r[0]! + (1 - p) * r[1]!); },
      'R18.price-clause-with-a-band': (q) => {
        const [band, share] = pc(q) as [number, number];
        const [b, now] = [cap(q, /basic rate of ₹ ([\d.]+\d)/), cap(q, /rate is ₹ ([\d.]+\d)/)];
        const sum = foreign(q);
        const move = Math.abs(now - b);
        expect(move / b).toBeGreaterThan(band / 100);
        const beyond = move - (b * band) / 100;
        const other = sum * beyond * (1 - share / 100);
        return round(sum * now + (now > b ? -other : other));
      },
      'R18.cost-of-paying-early': (q) => { const x = foreign(q) * quote(q, 0).ask; return round(x + x * part(pc(q)[0]!, months(q))); },
      'R18.discount-now-or-credit-with-a-forward': (q) => {
        const [d, r] = pc(q) as [number, number];
        const a = foreign(q) * (1 - d / 100) * quote(q, 0).ask;
        const [now, late] = [round(a + a * part(r, months(q))), round(foreign(q) * quote(q, 1).ask)];
        return `Pay ${now < late ? 'now' : 'later'}, which saves ${inr(now - late)}`;
      },
      'R18.largest-discount-for-early-money': (q) => {
        const [s, f] = [quote(q, 0).bid, quote(q, 1).bid];
        const d = 100 * (1 - f / (s * (1 + part(pc(q)[0]!, months(q)))));
        // With this discount both ways bring the same rupees on the due date.
        expect(Math.abs(s * (1 - d / 100) * (1 + part(pc(q)[0]!, months(q))) - f)).toBeLessThan(1e-9);
        return d;
      },
      'R18.net-sum-of-one-company': (q) => {
        const { nets } = net(q);
        expect(nets.reduce((a, b) => a + b, 0)).toBe(0);
        const x = nets[rowsOf(q).findIndex((r) => r[0] === /company in (\w+)\?/.exec(q.prompt.text)![1])]!;
        return `It ${x > 0 ? 'receives' : 'pays'} US $ ${Math.abs(x)} thousand`;
      },
      'R18.cost-saved-by-netting': (q) => { const { all, nets } = net(q); return round(((all - nets.filter((x) => x > 0).reduce((a, b) => a + b, 0)) * 1000 * pc(q)[0]!) / 100); },
      'R18.what-matching-leaves-open': (q) => {
        const [a, b] = [foreign(q), cap(q, /must pay (?:US \$|A \$|S \$|€|£|CHF) ([\d,]*\d)/)];
        const r = quote(q, 0);
        return (a - b) * r.bid - (a * r.bid - b * r.ask);
      },
      'R18.rupees-fixed-by-a-forward-contract': (q) => { const r = quote(q, 2); return foreign(q) * (gets(q) ? r.bid : r.ask); },
      'R18.forward-contract-in-hindsight': (q) => {
        const [f, now] = [quote(q, 1), quote(q, 2)];
        const x = / sold /.test(q.prompt.text) ? f.bid - now.bid : now.ask - f.ask;
        return `It was ${inr(x * foreign(q))} ${x > 0 ? 'better' : 'worse'} off with the contract`;
      },
      'R18.money-market-cover-of-a-payment': moneyMarket,
      'R18.money-market-cover-of-a-receipt': moneyMarket,
      'R18.forward-or-money-market': (q) => {
        const [r, m] = [quote(q, 1), moneyMarket(q)];
        const f = round(foreign(q) * (gets(q) ? r.bid : r.ask));
        return `The ${(gets(q) ? f > m : f < m) ? 'forward contract' : 'money market'}, by ${inr(f - m)}`;
      },
      'R18.rupees-with-an-option': (q) => optionSum(q, cap(q, /that day at ₹ (\d+) each/), cap(q, /premium of ₹ ([\d.]+\d)/), cap(q, /is worth ₹ ([\d.]+\d)/)),
      'R18.rate-from-which-the-option-beats-the-forward': (q) => {
        const [k, p] = [cap(q, /option at ₹ (\d+) per/), cap(q, /premium of ₹ ([\d.]+\d)/)];
        const f = gets(q) ? quote(q, 1).bid : quote(q, 1).ask;
        const cost = p * (1 + part(pc(q)[0]!, months(q)));
        const x = gets(q) ? f + cost : f - cost;
        // On the one side of this rate the option wins, on the other side the forward contract does, also beyond the exercise price.
        const wins = (s: number) => (gets(q) ? Math.max(k, s) - cost > f : Math.min(k, s) + cost < f);
        const way = gets(q) ? 1 : -1;
        for (const d of [0.01, 1, 5]) { expect(wins(x + way * d), q.id).toBe(true); expect(wins(x - way * d), q.id).toBe(false); }
        return x;
      },
      'R18.best-cover-at-a-given-rate': (q) => {
        const all: [string, number][] = [
          ['Forward contract', foreign(q) * cap(q, /would fix ₹ ([\d.]+\d) per/)], ['Money market', cap(q, /market would fix ₹ ([\d,]+\d)/)],
          ['Option', optionSum(q, cap(q, /option at ₹ (\d+) per/), cap(q, /premium of ₹ ([\d.]+\d)/), cap(q, /is worth ₹ ([\d.]+\d)/))],
        ];
        all.sort((a, b) => (gets(q) ? b[1] - a[1] : a[1] - b[1]));
        return `${all[0]![0]}: ${inr(all[0]![1])}`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('verdicts go every way', () => {
    const kinds: Record<string, [number, (q: McqQuestion) => string]> = {
      'R18.gain-or-loss-of-an-open-bill': [2, (q) => answerOf(q).slice(0, 6)],
      'R18.lead-or-lag': [4, answerOf],
      'R18.discount-now-or-credit-with-a-forward': [2, (q) => answerOf(q).slice(0, 7)],
      'R18.net-sum-of-one-company': [2, (q) => answerOf(q).slice(0, 6)],
      'R18.forward-contract-in-hindsight': [2, (q) => String(answerOf(q).includes('better'))],
      'R18.forward-or-money-market': [2, (q) => answerOf(q).slice(0, 8)],
      'R18.best-cover-at-a-given-rate': [3, (q) => answerOf(q).slice(0, 6)],
      'R18.rupees-with-an-option': [2, (q) => String(q.working[0]!.text.includes('lapse'))],
    };
    for (const [id, [size, of]] of Object.entries(kinds)) {
      const seen = Array.from({ length: 240 }, (_, i) => of(build<McqQuestion>(templates, id, i + 1)));
      const counts = [...new Set(seen)].map((v) => seen.filter((x) => x === v).length);
      expect(counts.length, id).toBe(size);
      expect(Math.min(...counts), `${id} ${counts.join(' ')}`).toBeGreaterThan(size === 2 ? 60 : 30);
    }
  });
});
