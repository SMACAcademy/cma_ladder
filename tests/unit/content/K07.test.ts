import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K07.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K07';
import { answerOf, build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const cells = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const turn = (x: number) => `${x > 0 ? 'Rises' : 'Falls'} by ${inr(x)}`;

describe('K07 lean accounting: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'K07.average-cost-of-a-unit-sent': (q) => {
        const [material, pay, machines, space] = rs(q) as [number, number, number, number];
        const sent = cap(q, /sent ([\d,]+) to customers/);
        return material / sent + (pay + machines + space) / sent;
      },
      'K07.charge-for-a-shared-machine': (q) => rs(q)[0]! * (cap(q, /it for (\d+) hours and/) / cap(q, /run (\d+) hours/)),
      'K07.profit-of-a-value-stream': (q) => {
        const v = cells(q).map((r) => n(r[1]));
        const part = Number(/use (\d+)%/.exec(cells(q)[4]![0]!)![1]) / 100;
        return v[0]! - (v[1]! + v[2]! + v[3]! + v[4]! * part);
      },
      'K07.capacity-that-is-free': (q) => {
        const day = cap(q, /, (\d+) people/) * cap(q, /work (\d+) minutes/);
        const filled = cap(q, /brings ([\d,]+)/) * cap(q, /takes (\d+) minutes/) + cap(q, /on (\d+) set-ups/) * cap(q, /set-ups of (\d+)/) + cap(q, /([\d,]+) minutes on rework/) + cap(q, /([\d,]+) minutes on moving/);
        expect(filled).toBeLessThan(day);
        return (1 - filled / day) * 100;
      },
      'K07.profit-while-stock-falls': (q) => {
        // Both years in full: sales value cancels, so compare the cost of what is sold.
        const [last, fixed, vary] = rs(q) as [number, number, number];
        const [sold, made] = [cap(q, /sold ([\d,]+)/), cap(q, /make only ([\d,]+)/)];
        const full = vary + fixed / sold;
        const costLast = sold * full;
        const costNow = made * vary + fixed + (sold - made) * full;
        return last + costLast - costNow;
      },
      'K07.from-the-streams-to-the-accounts': (q) => {
        const [a, b, firm, open, close] = rs(q) as [number, number, number, number, number];
        return a + b - firm - open + close;
      },
      'K07.more-units-from-the-same-time': (q) => {
        const r = cells(q).map((x) => [n(x[1]), n(x[2])] as [number, number]);
        const cut = [cap(q, /by (\d+)% for people/), cap(q, /by (\d+)% for the machine/)];
        const most = [0, 1].map((i) => Math.floor((r[0]![i]! - (r[2]![i]! * (100 - cut[i]!)) / 100) / r[1]![i]! + 1e-9));
        // The present output is possible today.
        for (const i of [0, 1]) expect(cap(q, /makes ([\d,]+)/) * r[1]![i]! + r[2]![i]!).toBeLessThanOrEqual(r[0]![i]!);
        return Math.min(...most) - cap(q, /makes ([\d,]+)/);
      },
      'K07.order-below-the-average-cost': (q) => {
        const [avg, material, price, rate, tool] = rs(q) as [number, number, number, number, number];
        const k = cap(q, /each for ([\d,]+)/);
        expect(price).toBeLessThan(avg);
        const over = (k * cap(q, /needs (\d+) minutes/)) / 60 - cap(q, /shows ([\d,]+) free hours/);
        return turn(k * price - (k * material + over * rate + tool));
      },
      'K07.free-hours-put-to-work': (q) => {
        const [gain, buy, make] = rs(q) as [number, number, number];
        const [free, more, sale, need, rate] = [cap(q, /free ([\d,]+) hours/), cap(q, /Up to (\d+)/), cap(q, /takes (\d+) hours/), cap(q, /buys ([\d,]+)/), cap(q, /and (\d+) are made/)];
        const uses = [{ each: gain / sale, room: more * sale }, { each: (buy - make) * rate, room: need / rate }].sort((a, b) => b.each - a.each);
        const first = Math.min(free, uses[0]!.room);
        return first * uses[0]!.each + Math.min(free - first, uses[1]!.room) * uses[1]!.each;
      },
      'K07.cash-behind-the-profit': (q) => {
        const [now, last, open, close] = rs(q) as [number, number, number, number];
        return turn(now - last - (close - open));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('answers go both ways', () => {
    const qs = (id: string) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1));
    for (const id of ['K07.order-below-the-average-cost', 'K07.cash-behind-the-profit']) {
      const up = qs(id).filter((q) => answerOf(q).startsWith('Rises')).length;
      expect(up, id).toBeGreaterThan(50);
      expect(up, id).toBeLessThan(160);
    }
    const sales = qs('K07.free-hours-put-to-work').filter((q) => q.explanation.includes('More sales come first')).length;
    expect(sales).toBeGreaterThan(50);
    expect(sales).toBeLessThan(150);
    const people = qs('K07.more-units-from-the-same-time').filter((q) => q.explanation.includes('time of the people')).length;
    expect(people).toBeGreaterThan(50);
    expect(people).toBeLessThan(150);
  });
});
