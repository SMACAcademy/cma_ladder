/**
 * Examiner probe for E08. Every figure is recomputed from the printed question alone, over seeds
 * beyond the report, and every wrong option is matched to the exact result of its named slip.
 */
import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { templates } from '@/generators/E/E08';

const FROM = 1000;
const TO = 1400;

function each(name: string, fn: (q: McqQuestion, seed: number) => void) {
  const t = templates.find((x) => x.id === `E08.${name}`);
  if (!t) throw new Error(name);
  for (let seed = FROM; seed <= TO; seed++) fn(buildQuestion(t, seed).question as McqQuestion, seed);
}

const answer = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const slips = (q: McqQuestion) => q.errors.map((e) => ({ mistake: e.mistake, text: q.options.find((o) => o.id === e.value)?.text ?? '' }));
const money = (s: string) => {
  const m = /(−?)₹ ([\d,]+)/.exec(s);
  return m ? Number((m[2] ?? '').replace(/,/g, '')) * (m[1] === '−' ? -1 : 1) : NaN;
};
const num = (s: string) => Number(/\d[\d,]*(\.\d+)?/.exec(s)?.[0].replace(/,/g, '') ?? NaN);
const rupees = (s: string) => [...s.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
const rows = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(num));
/** A slip shown to the option's precision. */
const shown = (v: number, dp = 0) => Number(toDecimals(Math.round(Number(toDecimals(v, 6)) * 10 ** dp) / 10 ** dp, dp));

function table(q: McqQuestion, value: (s: string) => number, map: Record<string, number | undefined>, dp = 0) {
  for (const { mistake, text } of slips(q)) {
    const want = map[mistake];
    expect(want, `${mistake} in ${q.id}`).toBeDefined();
    expect(value(text), `${mistake} in ${q.id}`).toBeCloseTo(shown(want as number, dp), 6);
  }
}

describe('E08 examiner probe', () => {
  it('AR and MR from revenue totals', () => {
    each('ar-from-total-revenue', (q) => {
      const [tr0, tr1] = rupees(q.prompt.text) as [number, number];
      const [q0, q1] = [...q.prompt.text.matchAll(/(\d+) units/g)].map((m) => Number(m[1])) as [number, number];
      expect(money(answer(q))).toBe(tr1 / q1);
      table(q, money, {
        'Found marginal revenue instead.': (tr1 - tr0) / (q1 - q0),
        'Used last month’s figures.': tr0 / q0,
        'Divided this month’s revenue by last month’s units.': tr1 / q0,
        'Stopped at the change in revenue.': tr1 - tr0,
      });
    });
    each('mr-from-total-revenue', (q) => {
      const [tr0, tr1] = rupees(q.prompt.text) as [number, number];
      const m = /from (\d+) to (\d+) units/.exec(q.prompt.text);
      const [q0, q1] = [Number(m?.[1]), Number(m?.[2])];
      expect(money(answer(q))).toBe((tr1 - tr0) / (q1 - q0));
      table(q, money, {
        'Found the new average revenue.': tr1 / q1,
        'Found the old average revenue.': tr0 / q0,
        'Did not divide by the change in units.': tr1 - tr0,
        'Divided by total units.': (tr1 - tr0) / q1,
      });
    });
  });

  it('MR of a unit, and the loss on earlier units', () => {
    each('mr-from-price-schedule', (q) => {
      const n = Number(/of unit (\d+)/.exec(q.prompt.text)?.[1]);
      const p = rows(q).map((r) => r[1] as number);
      const [now, before] = [p[n - 1] as number, p[n - 2] as number];
      expect(money(answer(q))).toBe(n * now - (n - 1) * before);
      table(q, money, {
        'Took the price of the unit as its MR.': now,
        'Found the fall in price.': before - now,
        'Stopped at total revenue.': n * now,
        'Stopped at the earlier total revenue.': (n - 1) * before,
        'Took the price cut off every unit, the new one too.': now - n * (before - now),
      });
    });
    each('loss-on-earlier-units', (q) => {
      const [p0, p1] = rupees(q.prompt.text) as [number, number];
      const n = Number(/sells (\d+) units/.exec(q.prompt.text)?.[1]);
      expect(money(answer(q))).toBe(p1 * (n + 1) - p0 * n);
      const loss = (p0 - p1) * n;
      table(q, money, {
        'Took the new price as MR.': p1,
        'Added the loss on earlier units.': p1 + loss,
        'Gave only the loss on earlier units.': loss,
        'Started from the old price.': p0 - loss,
      });
    });
  });

  it('the highest revenue output has one peak, and each slip sits where it says', () => {
    each('highest-revenue-output', (q) => {
      const r = rows(q);
      const tr = r.map((x) => (x[0] as number) * (x[1] as number));
      const top = Math.max(...tr);
      expect(tr.filter((x) => x === top)).toHaveLength(1);
      const at = tr.indexOf(top);
      expect(num(answer(q))).toBe(r[at]?.[0]);
      table(q, num, {
        'Chose the highest price.': r[0]?.[0],
        'Chose the largest sales.': r[r.length - 1]?.[0],
        'Went one step past the peak.': r[at + 1]?.[0],
        'Stopped one step short of the peak.': r[at - 1]?.[0],
      });
    });
  });

  it('MR and elasticity', () => {
    const es = new Set<number>();
    each('mr-from-ar-elasticity', (q) => {
      const [ar] = rupees(q.prompt.text) as [number];
      const e = Number(/at this price is (\d+\.\d+)/.exec(q.prompt.text)?.[1]);
      es.add(e);
      expect(money(answer(q))).toBeCloseTo((ar * (e - 1)) / e, 6);
      table(q, money, {
        'Turned the fraction upside down.': (ar * e) / (e - 1),
        'Did not divide by e.': ar * (e - 1),
        'Dropped the −1.': ar / e,
        'Used e + 1.': (ar * (e + 1)) / e,
        'Dropped the minus sign.': -(ar * (e - 1)) / e,
      });
    });
    // e = 1.25 never survives: its key slip, 5 × AR, is over ten times the answer, so such seeds redraw.
    expect(es.size).toBe(8);
    expect(es.has(1.25)).toBe(false);
    each('elasticity-from-ar-mr', (q) => {
      const [ar, mr] = rupees(q.prompt.text) as [number, number];
      expect(num(answer(q))).toBeCloseTo(ar / (ar - mr), 6);
      table(q, num, {
        'Put MR on top.': mr / (ar - mr),
        'Divided AR by MR.': ar / mr,
        'Turned the fraction upside down.': (ar - mr) / ar,
        'Added MR at the bottom.': ar / (ar + mr),
      }, 2);
      const rounded = q.options.some((o) => Math.abs(num(o.text) * 100 - Math.round(num(o.text) * 100)) > 1e-6);
      expect(rounded).toBe(false);
    });
  });

  it('sign of MR: no slip carries a label from another branch', () => {
    each('mr-sign-from-elasticity', (q) => {
      expect(q.working[0]?.text).not.toContain('-');
      const e = Number(/demand is (\d+\.\d+)/.exec(q.prompt.text)?.[1]);
      expect(answer(q)).toContain(e > 1 ? 'MR is positive' : e === 1 ? 'MR is zero' : 'MR is negative');
      for (const s of slips(q)) {
        if (s.text.startsWith('MR equals AR')) expect(s.mistake).toBe('Treated AR and MR as equal at any elasticity.');
      }
    });
  });

  it('straight line: position from the printed price intercept and slope', () => {
    const seen = new Set<string>();
    each('straight-line-position', (q) => {
      const [a, b] = rupees(q.prompt.text) as [number, number];
      const sold = Number(/sells (\d+) units/.exec(q.prompt.text)?.[1]);
      const price = a - b * sold;
      const e = price / (b * sold);
      seen.add(answer(q));
      expect(answer(q)).toContain(e > 1 ? 'above 1, MR is positive' : e === 1 ? 'Elasticity is 1' : 'below 1');
    });
    expect(seen.size).toBe(3);
  });

  it('profit from a table: slips are the revenue peak and the best margin', () => {
    each('profit-max-from-table', (q) => {
      const r = rows(q);
      const profit = r.map((x) => (x[1] as number) - (x[2] as number));
      const top = Math.max(...profit);
      expect(profit.filter((p) => p === top)).toHaveLength(1);
      const i = profit.indexOf(top);
      expect(num(answer(q))).toBe(r[i]?.[0]);
      // Lot by lot: the last lot adds more to revenue than to cost, and the next adds less.
      const add = (k: number) => (r[k]?.[1] as number) - (r[k - 1]?.[1] as number) - ((r[k]?.[2] as number) - (r[k - 1]?.[2] as number));
      expect(add(i)).toBeGreaterThan(0);
      expect(add(i + 1)).toBeLessThan(0);
      const tr = r.map((x) => x[1] as number);
      const margin = profit.map((p, k) => p / (r[k]?.[0] as number));
      table(q, num, {
        'Maximised revenue instead of profit.': r[tr.indexOf(Math.max(...tr))]?.[0],
        'Maximised profit per unit.': r[margin.indexOf(Math.max(...margin))]?.[0],
        'Took the largest output.': 60,
        'Took the smallest output.': 10,
      });
    });
  });

  it('profit from lines', () => {
    each('profit-max-from-lines', (q) => {
      const m = /AR = (\d+) − (\d+)Q and marginal cost MC = (\d+) \+ (\d+)Q/.exec(q.prompt.text);
      const [a, b, c, d] = (m?.slice(1) ?? []).map(Number) as [number, number, number, number];
      expect(num(answer(q))).toBe((a - c) / (2 * b + d));
      table(q, num, {
        'Set AR = MC.': (a - c) / (b + d),
        'Set MR = 0.': a / (2 * b),
        'Ignored the rise in MC.': (a - c) / (2 * b),
        'Added the constant in MC.': (a + c) / (2 * b + d),
        'Doubled the slope of MC as well.': (a - c) / (2 * b + 2 * d),
      });
    });
  });

  it('shut-down price from a table', () => {
    each('shutdown-price-from-table', (q) => {
      const fixed = rupees(q.prompt.text)[0] as number;
      const r = rows(q);
      const avc = r.map((x) => (x[1] as number) / (x[0] as number));
      const atc = r.map((x) => ((x[1] as number) + fixed) / (x[0] as number));
      expect(money(answer(q))).toBe(Math.min(...avc));
      table(q, money, {
        'Used minimum ATC.': Math.min(...atc),
        'Used fixed cost per unit at the largest output.': fixed / 50,
        'Used AVC at the largest output.': avc[4],
        'Used AVC at the smallest output.': avc[0],
        'Added fixed cost per unit at the largest output.': Math.min(...avc) + fixed / 50,
      });
    });
  });

  it('better of two losses, both branches', () => {
    let stops = 0;
    each('better-of-two-losses', (q) => {
      const [avc, fixed, p] = rupees(q.prompt.text) as [number, number, number];
      const units = num(/best output is ([\d,]+) units/.exec(q.prompt.text)?.[1] ?? '');
      const producing = fixed - (p - avc) * units;
      expect(money(answer(q))).toBe(Math.min(producing, fixed));
      expect(q.prompt.text.startsWith('If it produces')).toBe(true);
      if (p < avc) stops += 1;
      table(q, money, {
        'Kept producing.': producing,
        'Counted variable cost as well as fixed cost after shutting down.': fixed + avc * units,
        'Counted only the shortfall on variable cost.': (avc - p) * units,
        'Deducted the shortfall from fixed cost.': fixed - (avc - p) * units,
        'Shut down although price covers AVC.': fixed,
        'Added the amount left over after variable cost to fixed cost.': fixed + (p - avc) * units,
        'Gave the amount left over after variable cost.': (p - avc) * units,
        'Gave total variable cost.': avc * units,
      });
    });
    expect(stops).toBeGreaterThan(0);
  });

  it('shut-down decision: each branch, and no slip offers the reasoning of the right branch', () => {
    const seen = new Set<string>();
    each('shutdown-decision', (q) => {
      const [avc, atc, p] = rupees(q.prompt.text) as [number, number, number];
      const want = p < avc ? 'Shut down' : p < atc ? 'at a loss' : p === atc ? 'at normal profit' : 'at supernormal profit';
      expect(answer(q)).toContain(want);
      seen.add(want);
      for (const e of q.errors) expect(e.why).not.toMatch(/different relation|one step/);
    });
    expect(seen.size).toBe(4);
  });

  it('every bank item appears, on every stem, and a word question names its basis', () => {
    for (const name of ['market-meaning', 'market-classes', 'classify-example', 'structure-feature', 'structure-traits', 'revenue-terms', 'behavioural-principle']) {
      const answers = new Set<string>();
      each(name, (q) => {
        answers.add(answer(q));
        expect(q.prompt.text).not.toMatch(/undefined/);
        expect(q.errors.map((e) => e.why).join(' ')).not.toContain('does not fit');
      });
      expect(answers.size, name).toBeGreaterThanOrEqual(3);
    }
    each('classify-example', (q) => expect(q.prompt.text).toMatch(/basis of area|By (area|time|competition)/));
  });
});

describe('E08 probe: the answer’s place among the options', () => {
  const middleShare = (name: string, value: (s: string) => number, newSlip: (q: McqQuestion) => [string, number]) => {
    let mid = 0;
    let total = 0;
    let drawn = 0;
    const t = templates.find((x) => x.id === `E08.${name}`);
    if (!t) throw new Error(name);
    for (let seed = 1000; seed <= 1300; seed++) {
      const q = buildQuestion(t, seed).question as McqQuestion;
      total++;
      const vs = q.options.map((o) => value(o.text));
      const a = value(answer(q));
      if (a !== Math.min(...vs) && a !== Math.max(...vs)) mid++;
      const [mistake, want] = newSlip(q);
      const s = slips(q).find((x) => x.mistake === mistake);
      if (s !== undefined) {
        drawn++;
        expect(value(s.text), `${mistake} in ${q.id}`).toBeCloseTo(want, 6);
      }
    }
    expect(drawn, name).toBeGreaterThan(0);
    return mid / total;
  };

  it('mr-from-price-schedule: the cut on every unit is exact, and the answer is not always the smallest', () => {
    const share = middleShare('mr-from-price-schedule', money, (q) => {
      const n = Number(/of unit (\d+)/.exec(q.prompt.text)?.[1]);
      const p = rows(q).map((r) => r[1] as number);
      const [now, before] = [p[n - 1] as number, p[n - 2] as number];
      return ['Took the price cut off every unit, the new one too.', now - n * (before - now)];
    });
    expect(share).toBeGreaterThanOrEqual(0.25);
  });

  it('elasticity-from-ar-mr: AR ÷ MR overshoots below e = 2, and the answer is not always the largest', () => {
    const share = middleShare('elasticity-from-ar-mr', num, (q) => {
      const [ar, mr] = rupees(q.prompt.text) as [number, number];
      const e = ar / (ar - mr);
      if (e < 2) expect(ar / mr).toBeGreaterThan(e);
      return ['Divided AR by MR.', Math.round((ar / mr) * 100) / 100];
    });
    expect(share).toBeGreaterThanOrEqual(0.25);
  });

    it('profit-max-from-lines: doubling the MC slope is the slip shown, and the answer is not always the smallest', () => {
    const share = middleShare('profit-max-from-lines', num, (q) => {
      const m = /AR = (\d+) − (\d+)Q and marginal cost MC = (\d+) \+ (\d+)Q/.exec(q.prompt.text);
      const [a, b, c, d] = (m?.slice(1) ?? []).map(Number) as [number, number, number, number];
      return ['Doubled the slope of MC as well.', shown((a - c) / (2 * b + 2 * d))];
    });
    expect(share).toBeGreaterThanOrEqual(0.25);
  });
});
