import { describe, expect, it } from 'vitest';
import { pack } from '@/content/E/E11.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/E/E11';
import { bestAt, equilibriumRows, lowestAt } from '@/generators/E/E11.math';
import { answerText, builderFor, checkFigures, keyText, num, topicSuite } from './E24.suite';

const mcq = builderFor(templates);
const rupees = (s: string) => [...s.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
const col = (q: McqQuestion, c: number) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => num(r[c]));

describe('E11 monopolistic competition, oligopoly and duopoly', () => {
  topicSuite(pack, templates, true);

  it('the math helpers refuse ties and find the right rows', () => {
    expect(bestAt([1, 5, 3])).toBe(1);
    expect(bestAt([5, 1, 5])).toBeNull();
    expect(lowestAt([4, 2, 3])).toBe(1);
    expect(equilibriumRows([10, 8, 6, 4], [14, 8, 4, 4])).toEqual([3]);
  });

  it('Cournot sellers supply two-thirds of the competitive output between them', () => {
    checkFigures(templates, 'E11.cournot-output', (q) => {
      const full = num(/would sell ([\d,]+)/.exec(q.prompt.text)?.[1]);
      return /does each/.test(q.prompt.text) ? { answer: full / 3, key: (2 * full) / 3 } : { answer: (2 * full) / 3, key: full / 2 };
    });
  });

  it('the worked example of the lesson adds up', () => {
    const steps = pack.lesson.find((b) => b.type === 'steps');
    if (steps?.type !== 'steps') throw new Error('no steps');
    const md = steps.steps.map((s) => s.md).join(' ');
    for (const s of ['₹ 10 × 500 = ₹ 5,000', '₹ 2,500', '550 − 400 = 150']) expect(md).toContain(s);
  });

  it('profit at equilibrium uses price less average cost, and the key uses marginal cost', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const q = mcq('E11.supernormal-profit', seed);
      const output = num(/output of ([\d,]+) units/.exec(q.prompt.text)?.[1]);
      const [price, ac, mc] = rupees(q.prompt.text) as [number, number, number];
      expect(num(answerText(q)), `seed ${seed}`).toBe((price - ac) * output);
      expect(num(keyText(q)), `seed ${seed}`).toBe((price - mc) * output);
    }
  });

  it('loss at equilibrium is average cost less price', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const q = mcq('E11.short-run-loss', seed);
      const output = num(/output of ([\d,]+) units/.exec(q.prompt.text)?.[1]);
      const [price, ac, mc] = rupees(q.prompt.text) as [number, number, number];
      expect(ac).toBeGreaterThan(price);
      expect(num(answerText(q)), `seed ${seed}`).toBe((ac - price) * output);
      expect(num(keyText(q)), `seed ${seed}`).toBe((ac - mc) * output);
    }
  });

  it('the equilibrium table has two crossings; the answer is the one where MC cuts MR from below', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = mcq('E11.equilibrium-conditions', seed);
      const [out, mr, mc] = [col(q, 0), col(q, 1), col(q, 2)] as [number[], number[], number[]];
      const crossings = mr.flatMap((m, i) => (m === mc[i] ? [i] : []));
      expect(crossings, `seed ${seed}`).toHaveLength(2);
      const [first, second] = crossings as [number, number];
      expect((mc[first - 1] as number) > (mr[first - 1] as number), `seed ${seed}`).toBe(true);
      expect((mc[second - 1] as number) < (mr[second - 1] as number), `seed ${seed}`).toBe(true);
      expect((mc[second + 1] as number) > (mr[second + 1] as number), `seed ${seed}`).toBe(true);
      expect(num(answerText(q)), `seed ${seed}`).toBe(out[second]);
      expect(num(keyText(q)), `seed ${seed}`).toBe(out[first]);
      // The row before the answer earns the same profit in a table, so it is never offered.
      expect(q.options.map((o) => num(o.text)), `seed ${seed}`).not.toContain(out[second - 1]);
    }
  });

  it('the profit schedule has one best row, away from the revenue-maximising row', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = mcq('E11.profit-schedule', seed);
      const [out, price, tc] = [col(q, 0), col(q, 1), col(q, 2)] as [number[], number[], number[]];
      const tr = out.map((o, i) => o * (price[i] as number));
      const profit = tr.map((t, i) => t - (tc[i] as number));
      const best = bestAt(profit);
      expect(best, `seed ${seed}`).not.toBeNull();
      expect(bestAt(tr), `seed ${seed}`).not.toBe(best);
      expect(num(answerText(q)), `seed ${seed}`).toBe(profit[best as number]);
    }
  });

  it('excess capacity runs from the row where price equals average cost to the lowest average cost', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = mcq('E11.excess-capacity', seed);
      const [out, price, ac] = [col(q, 0), col(q, 1), col(q, 2)] as [number[], number[], number[]];
      const eq = price.findIndex((p, i) => p === ac[i]);
      const least = ac.indexOf(Math.min(...ac));
      expect(least, `seed ${seed}`).toBeGreaterThan(eq);
      expect(price.every((p, i) => p <= (ac[i] as number)), `seed ${seed}`).toBe(true);
      expect(num(answerText(q)), `seed ${seed}`).toBe((out[least] as number) - (out[eq] as number));
      expect(num(keyText(q)), `seed ${seed}`).toBe(out[least]);
    }
  });

  it('the campaign raises profit by the extra margin less its cost', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const q = mcq('E11.selling-cost-net-gain', seed);
      const [campaign, price] = rupees(q.prompt.text) as [number, number];
      const [q1, q2] = col(q, 1) as [number, number];
      const [ac1, ac2] = col(q, 2) as [number, number];
      const gross = q2 * (price - ac2) - q1 * (price - ac1);
      expect(num(answerText(q)), `seed ${seed}`).toBe(gross - campaign);
      expect(num(keyText(q)), `seed ${seed}`).toBe(gross);
    }
  });

  it('the prevailing price stays best at both costs, with no tie', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = mcq('E11.kinked-cost-change', seed);
      const [prices, sales] = [col(q, 0), col(q, 1)] as [number[], number[]];
      const [c1, c2] = rupees(q.prompt.text) as [number, number];
      expect(c2).toBeGreaterThan(c1);
      for (const c of [c1, c2]) expect(bestAt(prices.map((p, i) => (p - c) * (sales[i] as number))), `seed ${seed}`).toBe(1);
      expect(answerText(q).startsWith(`₹ ${(prices[1] as number).toLocaleString('en-IN')} both`), `seed ${seed}`).toBe(true);
    }
  });
});
