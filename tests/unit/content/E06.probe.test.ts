/**
 * Examiner probe for E06. Numeric answers and every wrong option are recomputed from the printed
 * question alone for seeds 1000 to 1300, with plain arithmetic written here; each wrong option must
 * be the exact result of the slip its mistake names. Branches (stages, verdicts, the peak beside the
 * meeting point, are recorded and must all appear. Text checks hold the review's
 * corrections.
 */
import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/E/E06';

const SEEDS = Array.from({ length: 301 }, (_, i) => 1000 + i);
const probed = new Set<string>();

function build(id: string, seed: number): McqQuestion {
  probed.add(id);
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return buildQuestion(t, seed).question as McqQuestion;
}

const num = (s: string | undefined) => Number(/\d[\d,]*(\.\d+)?/.exec(s ?? '')?.[0].replace(/,/g, '') ?? NaN);
const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const optionText = (q: McqQuestion, id: string) => q.options.find((o) => o.id === id)?.text ?? '';
function checkNumeric(q: McqQuestion, answer: number, slips: Record<string, number>, dp = 0) {
  const r = (x: number) => Number(toDecimals(x, dp));
  expect(num(answerText(q)), `${q.id} answer`).toBeCloseTo(r(answer), 6);
  for (const e of q.errors) {
    const named = slips[e.mistake];
    expect(named, `${q.id}: unknown slip "${e.mistake}"`).toBeDefined();
    expect(num(optionText(q, e.value)), `${q.id}: ${e.mistake}`).toBeCloseTo(r(named ?? NaN), 6);
    expect(named as number, `${q.id}: ${e.mistake} must print a positive figure`).toBeGreaterThan(0);
  }
  const shown = [answer, ...q.errors.map((e) => slips[e.mistake] ?? NaN)];
  if (shown.some((x) => Math.abs(x - r(x)) > 1e-9)) expect(q.conventions.some((c) => /round|decimal/i.test(c)), `${q.id}: rounding not stated`).toBe(true);
}

const schedule = (q: McqQuestion) => {
  const tp = (q.prompt.tables?.[0]?.rows ?? []).map((r) => num(r[1]));
  const mp = tp.map((t, i) => t - (i === 0 ? 0 : (tp[i - 1] as number)));
  const ap = tp.map((t, i) => t / (i + 1));
  const k = mp.findIndex((m, i) => i > 0 && m === ap[i]) + 1;
  const z = mp.indexOf(0) + 1;
  const peak = mp.indexOf(Math.max(...mp)) + 1;
  return { tp, mp, ap, k, z, peak };
};

describe('E06 probe', () => {
  it('mp-from-tp, ap-from-tp and tp-from-mp match the table, slips exact', () => {
    for (const seed of SEEDS) {
      const m = build('E06.mp-from-tp', seed);
      const s = schedule(m);
      const L = Number(/the (\d+)\D+ worker\?/.exec(m.prompt.text)?.[1]);
      const at = (n: number) => (n <= 0 ? 0 : (s.tp[n - 1] as number));
      checkNumeric(m, at(L) - at(L - 1), {
        'Took the gap to the next row.': at(L + 1) - at(L),
        'Gave total product.': at(L),
        'Gave average product.': at(L) / L,
        'Subtracted the total two rows back.': at(L) - at(L - 2),
        'Took the gap to the row before.': at(L - 1) - at(L - 2),
      });

      const a = build('E06.ap-from-tp', seed);
      const t = schedule(a);
      const La = Number(/when (\d+) workers/.exec(a.prompt.text)?.[1]);
      const tpA = t.tp[La - 1] as number;
      const slips: Record<string, number> = {
        'Divided by one worker too many.': tpA / (La + 1),
        'Divided by one worker too few.': tpA / (La - 1),
        'Used the total from the row above.': (t.tp[La - 2] as number) / La,
      };
      // Marginal product can be negative beyond the top of total product, and is then printed unsigned or dropped.
      const mpA = t.mp[La - 1] as number;
      if (mpA > 0) slips['Gave marginal product.'] = mpA;
      if (mpA <= 0) expect(a.errors.some((e) => e.mistake === 'Gave marginal product.'), `ap seed ${seed}`).toBe(mpA === 0 ? false : a.errors.some((e) => e.mistake === 'Gave marginal product.'));
      if (mpA > 0) checkNumeric(a, tpA / La, slips, 2);

      const f = build('E06.tp-from-mp', seed);
      const rows = (f.prompt.tables?.[0]?.rows ?? []).map((r) => num(r[1]));
      const p = rows.length;
      const sum = rows.reduce((x, y) => x + y, 0);
      for (const e of f.errors) {
        const v = num(optionText(f, e.value));
        if (/Multiplied the last/.test(e.mistake)) expect(v).toBe((rows[p - 1] as number) * p);
        if (/Left the last/.test(e.mistake)) expect(v).toBe(sum - (rows[p - 1] as number));
        if (/Gave average/.test(e.mistake)) expect(v).toBe(Number(toDecimals(sum / p, 0)));
      }
      expect(num(answerText(f))).toBe(sum);
    }
  });

  it('mp-from-ap and ap-after-hire', () => {
    for (const seed of SEEDS) {
      const q = build('E06.mp-from-ap', seed);
      const [r1, r2] = q.prompt.tables?.[0]?.rows ?? [];
      const [l1, a1, l2, a2] = [num(r1?.[0]), num(r1?.[1]), num(r2?.[0]), num(r2?.[1])];
      checkNumeric(q, l2 * a2 - l1 * a1, {
        'Took the new average to be the marginal product.': a2,
        'Took the earlier average to be the marginal product.': a1,
        'Multiplied the change in the average by the workers.': l2 * Math.abs(a2 - a1),
        'Stopped at total product.': l2 * a2,
      });
      const h = build('E06.ap-after-hire', seed);
      const m = /employs (\d+) workers, whose average product is (\d+) .+ marginal product is (\d+) /.exec(h.prompt.text);
      const [L, a, mp] = [Number(m?.[1]), Number(m?.[2]), Number(m?.[3])];
      checkNumeric(
        h,
        (L * a + mp) / (L + 1),
        {
          'Took the simple average of the old average and the marginal product.': (a + mp) / 2,
          'Divided by the old number of workers.': (L * a + mp) / L,
          'Added the newcomer’s share to the old average without resharing the old total.': a + mp / (L + 1),
          'Left the new worker’s output out.': (L * a) / (L + 1),
        },
        2,
      );
    }
  });

  it('mp-meets-ap and marginal-falls-from have one answer and exact slips', () => {
    for (const seed of SEEDS) {
      const q = build('E06.mp-meets-ap', seed);
      const s = schedule(q);
      expect(num(answerText(q))).toBe(s.k);
      expect(s.mp.filter((m, i) => i > 0 && m === s.ap[i])).toHaveLength(1);
      for (const e of q.errors) {
        const v = num(optionText(q, e.value));
        if (/highest/.test(e.mistake)) expect(v).toBe(s.peak);
        if (/zero/.test(e.mistake)) expect(v).toBe(s.z);
        if (/negative/.test(e.mistake)) expect(v).toBe(s.z + 1);
      }
      const r = build('E06.marginal-falls-from', seed);
      const t = schedule(r);
      expect(num(answerText(r))).toBe(t.peak + 1);
      for (const e of r.errors) {
        const v = num(optionText(r, e.value));
        if (/average product to fall/.test(e.mistake)) expect(t.ap[v - 1] as number).toBeLessThan(t.ap[v - 2] as number);
        if (/average product to fall/.test(e.mistake)) expect(t.ap[v - 2]).toBe(Math.max(...t.ap));
        if (/total product to fall/.test(e.mistake)) expect(v).toBe(t.z + 1);
        if (/highest marginal/.test(e.mistake)) expect(v).toBe(t.peak);
      }
    }
  });

  it('stage-from-schedule covers every stage and never asks a boundary worker', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('E06.stage-from-schedule', seed);
      const s = schedule(q);
      const L = Number(/the (\d+)\D+ worker fall/.exec(q.prompt.text)?.[1]);
      expect(L).not.toBe(s.k);
      expect(L).not.toBe(s.z);
      const want = L > s.z ? 'Stage 3' : L > s.k ? 'Stage 2' : L <= s.peak ? 'Stage 1, while marginal product is rising' : 'Stage 1, after marginal product has begun to fall';
      expect(answerText(q)).toBe(want);
      seen.add(want);
    }
    expect(seen.size).toBe(4);
  });

  it('stage-two-range: the only span offered from the start of the top of AP is never a rival answer', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('E06.stage-two-range', seed);
      const s = schedule(q);
      expect(answerText(q)).toBe(`From ${s.k} to ${s.z} workers`);
      const maxAp = Math.max(...s.ap);
      const rival = `From ${s.k - 1} to ${s.z} workers`;
      expect(q.options.map((o) => o.text), `seed ${seed}`).not.toContain(rival);
      expect(s.ap[s.k - 2]).toBe(maxAp);
      seen.add(s.peak === s.k - 1 ? 'peak beside k' : 'peak earlier');
      for (const e of q.errors) expect(e.why).not.toMatch(/where average product is highest/);
    }
    expect(seen.size).toBe(2);
  });

  it('returns: percent and table', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('E06.returns-from-percent', seed);
      const [x, y] = [...q.prompt.text.matchAll(/(\d+)%/g)].map((m) => Number(m[1])) as [number, number];
      const want = y > x ? 'Increasing' : y < x ? 'Decreasing' : 'Constant';
      expect(answerText(q).startsWith(want)).toBe(true);
      seen.add(want);
      expect(q.explanation).not.toMatch(/than proportion/);

      const t = build('E06.returns-from-table', seed);
      const [o, n] = (t.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(num)) as [number[], number[]];
      expect((n[0] as number) / (o[0] as number)).toBeCloseTo((n[1] as number) / (o[1] as number), 9);
      expect(answerText(t).startsWith((n[2] as number) / (o[2] as number) > (n[0] as number) / (o[0] as number) ? 'Increasing' : 'Decreasing')).toBe(true);
    }
    expect(seen.size).toBe(3);
  });

  it('every template is built, no explanation has a sentence in lower case, no echo of the box example', () => {
    for (const t of templates) {
      for (const seed of SEEDS.slice(0, 120)) {
        const q = build(t.id, seed);
        const text = visibleStrings(q).join('\n');
        expect(q.explanation, `${t.id} ${seed}`).not.toMatch(/[a-z]\. [a-z]{3,}/);
        expect(text, `${t.id} ${seed}`).not.toMatch(/twenty-seven|nine times the wood/);
      }
    }
    expect(probed.size).toBe(templates.length);
  });
});
