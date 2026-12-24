import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A60.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A60';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const factor = (q: McqQuestion) => Number(/worth ₹ ([\d.]+) (?:now|today)/.exec(q.prompt.text)?.[1]);

describe('A60 property, plant and equipment: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A60.cost-of-a-bought-machine': (q) => {
        const list = rs(q)[0] as number;
        const paid = list - (list * (pc(q)[0] as number)) / 100;
        expect(at(q, 'GST, with input tax credit available')).toBeCloseTo(paid * 0.18, 6);
        return paid + at(q, 'Carriage to the factory') + at(q, 'Installation');
      },
      'A60.cost-of-a-self-made-machine': (q) => {
        const rows = (q.prompt.tables?.[0]?.rows ?? []).map((x) => n(x[1])) as [number, number, number, number, number, number, number, number];
        // All spending less what does not belong, less samples.
        return rows[0] + rows[2] + rows[3] + rows[4] + rows[6] - rows[1] - rows[4] - rows[7];
      },
      'A60.cost-on-deferred-payment': (q) => {
        const [down, each, cash, fitting] = rs(q) as [number, number, number, number];
        const interest = down + each * cap(q, /pay (\d) yearly/) - cash;
        expect(interest).toBeGreaterThan(0);
        return down + each * cap(q, /pay (\d) yearly/) + fitting - interest;
      },
      'A60.cost-of-an-asset-taken-in-exchange': (q) => {
        const [cash, cost, dep, value] = rs(q) as [number, number, number, number];
        return cash + (/change significantly/.test(q.prompt.text) ? value : cost - dep);
      },
      'A60.depreciation-by-parts': (q) => {
        const [all, part] = rs(q) as [number, number];
        const [a, b] = [...q.prompt.text.matchAll(/last (\d+) years/g)].map((m) => Number(m[1])) as [number, number];
        const start = new Date(`${/from (1 \w+ 2026)/.exec(q.prompt.text)?.[1]} UTC`);
        const months = 12 - ((start.getUTCMonth() + 9) % 12);
        return (part / a / 12) * months + ((all - part) / b / 12) * months;
      },
      'A60.carrying-amount-after-a-new-part': (q) => {
        const [all, fresh, old] = rs(q) as [number, number, number];
        const [used, life] = [cap(q, /exactly (\d+) years/), cap(q, /over (\d+) years/)];
        const written = (x: number) => x - (x / life) * used;
        return written(all) - written(old) + fresh;
      },
      'A60.second-revaluation-of-land': (q) => {
        const [cost, mid, last] = rs(q) as [number, number, number];
        // Keep a small ledger of surplus and profit.
        let surplus = 0;
        let charged = 0;
        let pl = 0;
        const move = (d: number) => {
          pl = 0;
          if (d > 0) { const back = Math.min(d, charged); charged -= back; pl = back; surplus += d - back; }
          else { const used = Math.min(-d, surplus); surplus -= used; pl = d + used; charged += -d - used; }
        };
        move(mid - cost);
        const before = surplus;
        move(last - mid);
        return Math.abs(/statement of profit and loss\?/.test(q.prompt.text) ? pl : surplus - before);
      },
      'A60.surplus-on-revaluing-a-machine': (q) => {
        const [cost, value] = rs(q) as [number, number];
        return value - (cost - (cost / cap(q, /life of (\d+)/)) * cap(q, /machine (\d+) years/));
      },
      'A60.yearly-transfer-from-surplus': (q) => {
        const [cost, value] = rs(q) as [number, number];
        const [life, used] = [cap(q, /life of (\d+)/), cap(q, /After (\d+)/)];
        return value / (life - used) - cost / life;
      },
      'A60.first-year-charge-with-dismantling': (q) => {
        const [price, sum] = rs(q) as [number, number];
        const pv = sum * factor(q);
        const life = cap(q, /after (\d+) years/);
        return price / life + pv / life + pv * ((pc(q)[0] as number) / 100);
      },
      'A60.depreciation-after-a-new-estimate': (q) => {
        const [book, old, now] = rs(q) as [number, number, number];
        return book / cap(q, /with (\d+) years/) + (now - old) / cap(q, /with (\d+) years/);
      },
      'A60.cost-with-dismantling': (q) => {
        const [price, site, sum] = rs(q) as [number, number, number];
        return price + site + sum * factor(q);
      },
      'A60.gain-or-loss-on-disposal': (q) => {
        const [cost, residual, price, fee] = rs(q) as [number, number, number, number];
        const day = (re: RegExp) => new Date(`${re.exec(q.prompt.text)?.[1]} UTC`);
        const [from, to] = [day(/on (1 April \d+)/), day(/until (1 \w+ \d+)/)];
        const months = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + to.getUTCMonth() - from.getUTCMonth();
        const x = price - fee - (cost - ((cost - residual) / cap(q, /put at (\d+) years/) / 12) * months);
        return `A ${x > 0 ? 'gain' : 'loss'} of ${inr(x)}`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('present value factors are right to three places', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const id of ['A60.first-year-charge-with-dismantling', 'A60.cost-with-dismantling']) {
        const q = build<McqQuestion>(templates, id, seed);
        expect(factor(q)).toBeCloseTo(1 / (1 + cap(q, /rate (?:is|of) (\d+)%/) / 100) ** cap(q, /after (\d+) years/), 3);
      }
    }
  });

  it('livestock kept for use is within AS 10, and exploration cost is not', () => {
    // AS 10, footnote to the scope: livestock is covered until a standard on agriculture is issued.
    const seen = new Map<string, string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'A60.what-kind-of-item', seed);
      for (const key of ['milch cows', 'search for oil', 'grows trees']) if (q.prompt.text.includes(key)) seen.set(key, answerOf(q));
    }
    expect(seen.get('milch cows')).toBe('Property, plant and equipment');
    expect(seen.get('search for oil')).toBe('An asset that AS 10 leaves out');
    expect(seen.get('grows trees')).toBe('An asset that AS 10 leaves out');
    expect(JSON.stringify(pack.lesson)).toContain('Livestock kept for use, such as dairy cows, is in');
  });

  it('a second revaluation smaller than the first goes wholly to one place', () => {
    let up = 0;
    let down = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const q = build<McqQuestion>(templates, 'A60.second-revaluation-of-land', seed);
      const [cost, mid, last] = rs(q) as [number, number, number];
      if ((mid - cost) * (last - cost) <= 0) continue;
      expect(answerOf(q)).toBe(inr(last - mid));
      if (mid > cost) { up++; expect(q.prompt.text).toMatch(/debited to revaluation surplus/); }
      else { down++; expect(q.prompt.text).toMatch(/credited to the statement of profit and loss/); }
    }
    expect(up).toBeGreaterThan(20);
    expect(down).toBeGreaterThan(20);
  });

  it('both sides of the rules are asked', () => {
    const share = (id: string, re: RegExp) => Array.from({ length: 200 }, (_, i) => re.test(build<McqQuestion>(templates, id, i + 1).prompt.text)).filter(Boolean).length;
    for (const [id, re] of [['A60.cost-of-an-asset-taken-in-exchange', /lacks commercial/], ['A60.second-revaluation-of-land', /credited to the statement/], ['A60.second-revaluation-of-land', /charged to the statement/]] as const) {
      expect(share(id, re), `${id} ${re}`).toBeGreaterThan(30);
      expect(share(id, re), `${id} ${re}`).toBeLessThan(140);
    }
    const gains = Array.from({ length: 200 }, (_, i) => /gain/.test(answerOf(build<McqQuestion>(templates, 'A60.gain-or-loss-on-disposal', i + 1)))).filter(Boolean).length;
    expect(gains).toBeGreaterThan(50);
    expect(gains).toBeLessThan(150);
  });
});
