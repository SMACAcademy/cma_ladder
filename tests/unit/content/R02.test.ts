import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R02.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/R/R02';
import { answerOf, build, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const WORDS = ['one', 'two', 'three', 'four', 'five', 'six'];
const months = (q: Question) => [...q.prompt.text.matchAll(/(one|two|three|four|five|six) months?/g)].map((m) => WORDS.indexOf(m[1]!) + 1);
const d = (q: Question, re: RegExp) => Number(re.exec(q.prompt.text)![1]!.replace(/,/g, ''));
const e = (x: number) => Math.round(Math.exp(x) * 10_000) / 10_000;
const inr = (x: number) => `₹ ${Math.abs(x).toLocaleString('en-IN', Math.abs(x - Math.round(x)) < 1e-6 ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const long = (q: Question) => q.prompt.text.includes(' buys ');
const UP = 'Buy the share, sell the futures';
const DOWN = 'Sell the share short, buy the futures';

/** Balance on each evening, before and after a payment. */
function account(q: Question) {
  const [start, initial, keep] = rs(q) as [number, number, number];
  const units = d(q, /futures for (\d+) shares/);
  let [last, balance] = [start, initial];
  return q.prompt.tables![0]!.rows.map((r) => {
    const price = n(r[1]);
    balance += (long(q) ? price - last : last - price) * units;
    last = price;
    const pay = balance < keep ? initial - balance : 0;
    balance += pay;
    return { pay, balance };
  });
}

describe('R02 forwards and futures: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R02.basis-and-its-name': (q) => {
        const [s, f] = rs(q) as [number, number];
        return `${f > s ? '+' : '−'}${inr(f - s)}: ${f > s ? 'contango' : 'backwardation'}`;
      },
      'R02.fair-price-with-simple-interest': (q) => {
        const f = n(answerOf(q));
        // Whoever buys now and delivers then earns exactly the rate.
        expect(((f / rs(q)[0]! - 1) * 12) / months(q)[0]! * 100).toBeCloseTo(pc(q)[0]!, 1);
        return f;
      },
      'R02.fair-price-with-continuous-interest': (q) => rs(q)[0]! * e(((pc(q)[0]! / 100) * months(q)[0]!) / 12),
      'R02.rate-hidden-in-the-price': (q) => {
        const [s, f] = rs(q) as [number, number];
        return ((f - s) / s) * (12 / months(q)[0]!) * 100;
      },
      'R02.fair-price-with-a-dividend': (q) => {
        const [s, div] = rs(q) as [number, number];
        const [k, m] = months(q) as [number, number];
        const r = pc(q)[0]! / 1200;
        const f = n(answerOf(q));
        // The dividend grown from its day to the delivery gives nearly the same.
        expect(Math.abs(s * Math.exp(r * m) - div * Math.exp(r * (m - k)) - f)).toBeLessThan(0.12);
        return (s - div * e(-r * k)) * e(r * m);
      },
      'R02.fair-index-futures-with-a-yield': (q) => d(q, /stands at ([\d,]+)\./) * e(((pc(q)[0]! - pc(q)[1]!) / 1200) * months(q)[0]!),
      'R02.fair-price-of-goods-in-store': (q) => {
        const [s, rent] = rs(q) as [number, number];
        const m = months(q)[0]!;
        return s + m * (rent + (s * (pc(q)[0]! + pc(q)[1]!)) / 1200);
      },
      'R02.arbitrage-and-its-gain': (q) => {
        const [s, f] = rs(q) as [number, number];
        const x = (f - s - (s * pc(q)[0]! * months(q)[0]!) / 1200) * d(q, /has (\d+) shares/);
        return `${x > 0 ? UP : DOWN}: ${inr(Math.round(x * 100) / 100)}`;
      },
      'R02.arbitrage-after-its-costs': (q) => {
        const [s, f, c] = rs(q) as [number, number, number];
        const [b, l] = pc(q) as [number, number];
        const t = months(q)[0]! / 1200;
        const [top, low] = [s + s * b * t + c, s + s * l * t - c].map((x) => Math.round(x * 100) / 100) as [number, number];
        const tidy = (x: number) => Math.round(x * 100) / 100;
        return f > top ? `${UP}: ${inr(tidy(f - top))} per share` : f < low ? `${DOWN}: ${inr(tidy(low - f))} per share` : `No trade pays between ${inr(low)} and ${inr(top)}`;
      },
      'R02.value-of-an-old-forward': (q) => {
        const [k, s] = rs(q) as [number, number];
        const x = s - k * e((-pc(q)[0]! * months(q).at(-1)!) / 1200);
        // The contract is an advantage to the side that holds it.
        expect(q.prompt.text.includes('agreed to buy')).toBe(x > 0);
        return Math.abs(x) * d(q, /(?:buy|sell) ([\d,]+) shares/);
      },
      'R02.result-of-a-futures-position': (q) => {
        const [a, b] = [d(q, / at (?:₹ )?([\d,]+)\. One/), d(q, /closed at (?:₹ )?([\d,]+)\./)];
        const x = (long(q) ? b - a : a - b) * d(q, /stands for (?:₹ )?(\d+)/) * d(q, / (\d) lots/);
        return `${x > 0 ? 'Gain' : 'Loss'} of ${inr(x)}`;
      },
      'R02.return-on-the-margin': (q) => (pc(q)[1]! / pc(q)[0]!) * 100,
      'R02.size-of-the-margin-call': (q) => {
        const calls = account(q).filter((x) => x.pay > 0);
        expect(calls, q.id).toHaveLength(1);
        return calls[0]!.pay;
      },
      'R02.balance-after-four-days': (q) => account(q).at(-1)!.balance,
      'R02.price-that-brings-a-margin-call': (q) => {
        const p = n(answerOf(q));
        const start = rs(q)[0]!;
        const margin = (start * pc(q)[0]!) / 100;
        expect(long(q) ? p < start : p > start).toBe(true);
        expect((margin - Math.abs(p - start)) / margin).toBeCloseTo(pc(q)[1]! / 100, 6);
        return p;
      },
      'R02.what-the-delivered-shares-cost': (q) => {
        const [f, s] = rs(q) as [number, number];
        const k = d(q, /futures for (\d+) shares/);
        return `${inr(s * k)} on delivery, ${inr(f * k)} in all`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('all outcomes come up', () => {
    const want: [string, RegExp[]][] = [
      ['R02.basis-and-its-name', [/: contango/, /: backwardation/]],
      ['R02.arbitrage-and-its-gain', [/^Buy/, /^Sell/]],
      ['R02.arbitrage-after-its-costs', [/^Buy/, /^Sell/, /^No trade/]],
      ['R02.result-of-a-futures-position', [/^Gain/, /^Loss/]],
    ];
    for (const [id, kinds] of want) {
      const all = Array.from({ length: 300 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)));
      for (const re of kinds) expect(all.filter((x) => re.test(x)).length, `${id} ${re}`).toBeGreaterThan(60);
    }
  });

  it('the compounded rate never looks like a rounding of the answer', () => {
    for (let s = 1; s <= 400; s++) {
      const q = build<McqQuestion>(templates, 'R02.rate-hidden-in-the-price', s);
      const x = n(answerOf(q));
      for (const o of q.options) if (o.id !== q.answer) expect(Math.abs(n(o.text) - x), q.id).toBeGreaterThan(0.14);
    }
  });
  it('sums take the singular, and no goods whose futures are suspended until March 2027 turn up', () => {
    const all = [JSON.stringify(pack), ...templates.flatMap((t) => Array.from({ length: 150 }, (_, i) => JSON.stringify(build(templates, t.id, i + 1))))];
    for (const text of all) {
      expect(text).not.toMatch(/₹ [\d,.]+ (?:are|were|have) (?:left|paid|been|still)|(?<![\d,.])1 (?:lots|shares|points|days)\b/);
      expect(text).not.toMatch(/\bchana\b|soya|mustard|moong|palm oil/);
    }
  });
  it('the lesson says plainly that the margin is no limit to the loss', () => {
    const text = JSON.stringify(pack.lesson);
    expect(text).toContain('**not** the most you can lose');
    expect(text).toContain('no invitation to trade');
  });
});
