import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T29.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T29';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const col = (q: McqQuestion, c: number) => q.prompt.tables![0]!.rows.map((r) => n(r[c]));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** The line for a stock of s. */
const enough = (q: McqQuestion, s: number) => col(q, 1)[col(q, 0).indexOf(s)]!;
const right = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)!.text;

describe('T29 spare parts: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'T29.service-level-that-pays': (q) => (100 * rs(q)[0]!) / (rs(q)[0]! + rs(q)[1]!),
      'T29.level-from-prices': (q) => {
        const [price, back, hour, express] = rs(q) as [number, number, number, number];
        const [few, many] = [cap(q, /still for (\d+)/) * hour + express, price - back];
        // At this level, one more part costs on average as much as it saves.
        const p = few / (few + many);
        expect((1 - p) * few).toBeCloseTo(p * many, 6);
        return 100 * p;
      },
      'T29.stock-that-pays': (q) => {
        const [few, many] = rs(q) as [number, number];
        const s = cap({ prompt: { text: right(q) } } as McqQuestion, /^(\d+)/);
        // The last part pays, the next one does not.
        expect((1 - enough(q, s - 1)) * few).toBeGreaterThan(enough(q, s - 1) * many);
        expect((1 - enough(q, s)) * few).toBeLessThan(enough(q, s) * many + 1e-6);
        return right(q);
      },
      'T29.average-need-in-the-lead-time': (q) => cap(q, /each of (\d+)/) * (cap(q, /takes ([\d.]+)/) / cap(q, /lasts (\d+)/)),
      'T29.buffer-stock': (q) => {
        const [mean, want] = [cap(q, /lead time, (\d+)/), cap(q, /at least (\d+)%/) / 100];
        const s = mean + cap({ prompt: { text: right(q) } } as McqQuestion, /^(\d+)/);
        expect(enough(q, s)).toBeGreaterThanOrEqual(want);
        expect(enough(q, s - 1)).toBeLessThan(want);
        return right(q);
      },
      'T29.chance-of-running-out': (q) => 100 * (1 - enough(q, cap(q, /holds (\d+)/))),
      'T29.expected-loss-without-the-spare': (q) => rs(q)[0]! - (rs(q)[0]! * cap(q, /chance of ([\d.]+)%/)) / 100,
      'T29.gain-from-an-insurance-spare': (q) => {
        const [day, price, back] = rs(q) as [number, number, number];
        const [p, long, short] = [cap(q, /chance of (\d+)%/) / 100, cap(q, /still for (\d+) days/), cap(q, /only (\d+) days/)];
        // All costs of both ways; without a spare, the part is bought only after a failure.
        const without = p * (long * day + price);
        const withIt = price + p * short * day - (1 - p) * back;
        return without - withIt;
      },
      'T29.worth-of-one-more-spare': (q) => {
        const k = ['first', 'second', 'third'].indexOf(/\*\*(\w+)\*\*/.exec(q.prompt.text)![1]!) + 1;
        const p = col(q, 1).map((x) => x / 100);
        const missing = (have: number) => add(p.map((x, need) => x * Math.max(0, need - have)));
        return (missing(k - 1) - missing(k)) * rs(q)[0]!;
      },
      'T29.spares-to-buy-with-the-machine': (q) => {
        const [price, loss] = rs(q) as [number, number];
        const p = col(q, 1);
        expect(add(p)).toBe(100);
        let k = 0;
        while (k < 4 && (add(p.slice(k + 1)) / 100) * loss >= price) k++;
        const many = /^With a new [a-z ]+, spare (.+?) can/.exec(q.prompt.text)![1]!;
        return k === 0 ? 'None' : k === 1 ? `1 ${many.slice(0, -1)}` : `${k} ${many}`;
      },
      'T29.units-in-the-workshop': (q) => cap(q, /of the (\d+)/) * (cap(q, /again, (\d+)/) / cap(q, /every (\d+)/)),
      'T29.saving-by-a-shorter-round': (q) => {
        const [pay, price] = rs(q) as [number, number];
        const year = (weeks: number) => cap(q, /exchanges (\d+)/) * weeks * price * (cap(q, /costs (\d+)%/) / 100);
        return year(cap(q, /overhaul after (\d+)/)) - year(cap(q, /back after (\d+)/)) - pay;
      },
      'T29.yearly-cost-of-dead-stock': (q) => {
        const kept = /The ([a-z ]+) are still held/.exec(q.prompt.text)![1]!;
        const dead = q.prompt.tables![0]!.rows.filter((r) => r[0]!.toLowerCase() !== kept);
        expect(dead).toHaveLength(2);
        return add(dead.map((r) => (n(r[1]) * n(r[2]) * cap(q, /costs (\d+)%/)) / 100));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('from none to four spares: each number is right often enough', () => {
    const seen = new Map<string, number>();
    for (let s = 1; s <= 200; s++) {
      const k = right(build<McqQuestion>(templates, 'T29.spares-to-buy-with-the-machine', s)).split(' ')[0]!;
      seen.set(k, (seen.get(k) ?? 0) + 1);
    }
    expect([...seen.keys()].sort()).toEqual(['1', '2', '3', '4', 'None']);
    expect(Math.min(...seen.values())).toBeGreaterThan(10);
  });
});
