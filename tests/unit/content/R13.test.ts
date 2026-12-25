import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R13.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R13';
import { answerOf, cap, n, pc, templateSuite } from './C01.suite';
import { bothWays, finalChecks, quotes } from './R13.kit';

const round = (x: number) => Math.round(x + 1e-6);
const inr = (x: number) => `₹ ${round(x).toLocaleString('en-IN')}`;
const table = (q: McqQuestion) => q.prompt.tables![0]!;
const f4 = (x: number) => (Math.round(x * 1e4 + 1e-6) / 1e4).toFixed(4);
const p2 = (x: number) => `${(Math.round(x * 100 + 1e-7) / 100).toFixed(2)}%`;
/** Days as text through the calendar of the machine. */
const long = (d: Date) => `${d.toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' })}, ${d.getUTCDate()} ${d.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' })} ${d.getUTCFullYear()}`;
const daysOf = (q: McqQuestion) => [...q.prompt.text.matchAll(/\w+day, (\d+ \w+ \d{4})/g)].map((m) => new Date(`${m[1]} UTC`));
const deliver = (deal: Date, count: number, shut: Date[] = []) => {
  const off = new Set(shut.map((d) => d.toISOString().slice(0, 10)));
  const d = new Date(deal);
  for (let k = 0; k < count;) { d.setUTCDate(d.getUTCDate() + 1); if (d.getUTCDay() % 6 !== 0 && !off.has(d.toISOString().slice(0, 10))) k++; }
  return long(d);
};
/** Hand-made list of what each line does: exchange position, nostro account. */
const EFFECT: Record<string, [number, number]> = {
  'Received by wire for exporters': [1, 1], 'Sent by wire for importers': [-1, -1], 'Export bills bought, not yet collected': [1, 0], 'Bought forward from exporters': [1, 0], 'Sold forward to importers': [-1, 0],
  'Drafts sold, not yet presented abroad': [-1, 0], 'Drafts of last week, paid abroad today': [0, -1], 'Export bills of last month, collected today': [0, 1], 'Old forward purchases, dollars received today': [0, 1],
  'Old forward sales, dollars delivered today': [0, -1], 'Forward purchases from exporters, cancelled today': [-1, 0], 'Moved from the nostro account to a deposit': [0, -1],
};
const lines = (q: McqQuestion, k: 0 | 1) => table(q).rows.reduce((s, r) => s + EFFECT[r[0]!]![k] * n(r[1]), 0);
const side = (x: number) => `${x > 0 ? 'overbought' : 'oversold'} by US $ ${Math.abs(x).toLocaleString('en-IN')}`;

describe('R13 Foreign exchange market and quotations: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R13.quotation-turned-round': (q) => { const x = quotes(q)[0]!; expect(1 / (1 / x.ask)).toBeCloseTo(x.ask, 9); return `bid ${f4(100 / x.ask)}, ask ${f4(100 / x.bid)}`; },
      'R13.rupees-of-one-deal': (q) => { const x = quotes(q)[0]!; return round(cap(q, /(?:receives|must pay) \D+([\d,]+)/) * (/has sold/.test(q.prompt.text) ? x.bid : x.ask)); },
      'R13.receipt-and-payment-in-two-currencies': (q) => { const [a, b] = quotes(q); return round(cap(q, /receives \D+([\d,]+)/) * a!.bid) - round(cap(q, /must pay \D+([\d,]+)/) * b!.ask); },
      'R13.rate-with-the-margin-of-the-bank': (q) => { const [x, m] = [quotes(q)[0]!, pc(q)[0]! / 100]; return /wants to buy/.test(q.prompt.text) ? x.ask * (1 + m) : x.bid * (1 - m); },
      'R13.spread-in-per-cent': (q) => { const x = quotes(q)[0]!; return (1 - x.bid / x.ask) * 100; },
      'R13.money-changed-there-and-back': (q) => {
        const [x, y] = quotes(q);
        const fee = cap(q, /charges ₹ ([\d,]+) for each/);
        return round(cap(q, /buys \D+([\d,]+) in notes/) * x!.ask) - round(cap(q, /journey, \D+([\d,]+) is left/) * y!.bid) + 2 * fee;
      },
      'R13.premium-in-per-cent-a-year': (q) => {
        const [s, f] = [cap(q, /₹ ([\d.]+) for spot/), cap(q, /₹ ([\d.]+) for delivery/)];
        expect(/At which premium/.test(q.prompt.text)).toBe(f > s);
        return (Math.abs(f - s) / s / (/one month/.test(q.prompt.text) ? 1 : cap(q, /in (\d+) months/))) * 1200;
      },
      'R13.discount-of-the-rupee': (q) => {
        const [s, f] = [cap(q, /₹ ([\d.]+) spot/), cap(q, /₹ ([\d.]+) for delivery/)];
        const [a, b] = [1 / s, 1 / f];
        return (((a - b) / a) * 1200) / (/one month/.test(q.prompt.text) ? 1 : cap(q, /in (\d+) months/));
      },
      'R13.highest-premium-of-three-dates': (q) => {
        const s = cap(q, /costs ₹ ([\d.]+) spot/);
        const xs = [...q.prompt.text.matchAll(/₹ ([\d.]+) for (\d+ months?)/g)].map((m) => [m[2]!, (Number(m[1]) / s - 1) * (1200 / parseInt(m[2]!))] as const).sort((a, b) => b[1] - a[1]);
        return `${xs[0]![0]}: ${p2(xs[0]![1])} a year`;
      },
      'R13.day-of-delivery': (q) => deliver(daysOf(q)[0]!, /for tom/.test(q.prompt.text) ? 1 : 2),
      'R13.delivery-with-a-holiday': (q) => { const [d, ...shut] = daysOf(q); expect(shut.length).toBeGreaterThan(0); for (const x of shut) expect(x.getUTCDay() % 6).not.toBe(0); return deliver(d!, 2, shut); },
      'R13.rate-for-value-today': (q) => { const g = [...q.prompt.text.matchAll(/ is ₹ (0\.\d+)/g)].map((m) => Number(m[1])); expect(g.length).toBe(2); return round(cap(q, /receive \D+([\d,]+) today/) * (g[0]! + g[1]!)); },
      'R13.exchange-position-at-the-close': (q) => `Position ${side((/starts the day overbought/.test(q.prompt.text) ? 1 : -1) * cap(q, /by US \$ ([\d,]+)/) + lines(q, 0))}`,
      'R13.nostro-balance-at-the-close': (q) => cap(q, /balance of US \$ ([\d,]+)/) + lines(q, 1),
      'R13.deals-that-reach-both-targets': (q) => {
        const t = q.prompt.text;
        const [pos, cash] = [(/ is oversold/.test(t) ? -1 : 1) * cap(q, /(?:sold|bought) by US \$ ([\d,]+)/), /overdraft/.test(t) ? -cap(q, /overdraft of US \$ ([\d,]+)/) : cap(q, /shows a credit balance of US \$ ([\d,]+)/)];
        const [wantCash, wantPos] = [cap(q, /ask for a credit balance of US \$ ([\d,]+)/), /square/.test(t) ? 0 : cap(q, /overbought position of US \$ ([\d,]+)/)];
        // Play the answer through.
        const m = /today (buy|sell) US \$ ([\d,]+), and (buy|sell) US \$ ([\d,]+) forward/.exec(answerOf(q))!;
        const [a, b] = [(m[1] === 'buy' ? 1 : -1) * n(m[2]), (m[3] === 'buy' ? 1 : -1) * n(m[4])];
        expect([cash + a, pos + a + b]).toEqual([wantCash, wantPos]);
        return answerOf(q);
      },
      'R13.result-of-a-day-of-dealing': (q) => {
        const m = /buys \D+([\d,]+) at an average of ₹ ([\d.]+) and sells \D+([\d,]+) at an average of ₹ ([\d.]+) .* is ₹ ([\d.]+\d)\./.exec(q.prompt.text)!.slice(1).map(n) as [number, number, number, number, number];
        const both = Math.min(m[0], m[2]);
        return round(both * (m[3] - m[1]) + (m[0] - both) * (m[4] - m[1]) + (m[2] - both) * (m[3] - m[4]));
      },
      'R13.best-of-three-banks': (q) => {
        const sells = /sells/.test(q.prompt.text);
        const amount = cap(q, /(?:sells|buys) \D+([\d,]+)/);
        const charges = [...q.prompt.text.matchAll(/charge (nil|₹ [\d,]+)/g)].map((m) => (m[1] === 'nil' ? 0 : n(m[1])));
        const names = [...q.prompt.text.matchAll(/^- (.+?):/gm)].map((m) => m[1]!);
        const rows = quotes(q).map((x, i) => [names[i]!, sells ? round(amount * x.bid - charges[i]!) : round(amount * x.ask + charges[i]!)] as const).sort((a, b) => (sells ? b[1] - a[1] : a[1] - b[1]));
        return `${rows[0]![0]}: ${inr(rows[0]![1])} in all`;
      },
      'R13.two-banks-two-ways-to-quote': (q) => {
        const [x, y] = quotes(q);
        const sells = /wants to sell/.test(q.prompt.text);
        const amount = cap(q, /to (?:sell|buy) \D+([\d,]+)/);
        const [a, b] = sells ? [amount * x!.bid, (amount * 100) / y!.ask] : [-amount * x!.ask, (-amount * 100) / y!.bid];
        const names = [/\. (.+?) quotes/.exec(q.prompt.text)![1], /\. ([^.]+?) quotes the other/.exec(q.prompt.text)![1]];
        return `${a > b ? names[0] : names[1]}, by about ${inr(Math.round(Math.abs(a - b) / 100 + 1e-9) * 100)}`;
      },
    },
  });
  finalChecks(templates, pack);

  it('directions and verdicts go both ways', () => {
    bothWays(templates, 'R13.rupees-of-one-deal', (q) => q.prompt.text.includes('has sold'));
    bothWays(templates, 'R13.best-of-three-banks', (q) => q.prompt.text.includes(' sells '));
    bothWays(templates, 'R13.two-banks-two-ways-to-quote', (q) => answerOf(q).startsWith(/\. (.+?) quotes/.exec(q.prompt.text)![1]!));
    bothWays(templates, 'R13.highest-premium-of-three-dates', (q) => answerOf(q).startsWith([...q.prompt.text.matchAll(/for (\d+ months?)/g)].at(-1)![1]!));
    bothWays(templates, 'R13.exchange-position-at-the-close', (q) => answerOf(q).includes('overbought'));
    bothWays(templates, 'R13.result-of-a-day-of-dealing', (q) => cap(q, /buys \D+([\d,]+)/) > cap(q, /sells \D+([\d,]+)/));
    bothWays(templates, 'R13.direct-or-indirect', (q) => answerOf(q).startsWith('A direct'));
  });
});
