/** Examiner's probe for E24 to E28: every bank entry and branch is reached, and slips are recomputed from the printed question. */
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import type { Template } from '@/generators/api';
import { templates as t24 } from '@/generators/E/E24';
import { templates as t25 } from '@/generators/E/E25';
import { templates as t26 } from '@/generators/E/E26';
import { templates as t27 } from '@/generators/E/E27';
import { templates as t28 } from '@/generators/E/E28';
import type { PickItem, Scene, SortItem, StatementBank } from '@/generators/E/E24.builders';
import * as w24 from '@/generators/E/E24.words';
import * as w25 from '@/generators/E/E25.words';
import * as w26 from '@/generators/E/E26.words';
import * as w27 from '@/generators/E/E27.words';
import * as w28 from '@/generators/E/E28.words';
import { answerText, builderFor, num, nums, rowsOf } from './E24.suite';

const SEEDS = 900;
const topics = [
  { id: 'E24', templates: t24, words: w24 },
  { id: 'E25', templates: t25, words: w25 },
  { id: 'E26', templates: t26, words: w26 },
  { id: 'E27', templates: t27, words: w27 },
  { id: 'E28', templates: t28, words: w28 },
];

type Banks = { scenes: Scene<string>[]; items: SortItem[]; picks: PickItem[]; statements: StatementBank[] };
function banksOf(words: object): Banks {
  const out: Banks = { scenes: [], items: [], picks: [], statements: [] };
  for (const v of Object.values(words)) {
    if (Array.isArray(v)) {
      const first = v[0] as object;
      if ('is' in first) out.scenes.push(...(v as Scene<string>[]));
      else if ('in' in first) out.items.push(...(v as SortItem[]));
      else if ('correct' in first) out.picks.push(...(v as PickItem[]));
    } else if (typeof v === 'object' && v !== null && 'trues' in v) out.statements.push(v as StatementBank);
  }
  return out;
}

describe.each(topics)('$id word banks', ({ templates, words }) => {
  const b = banksOf(words);
  const everything = (templates as Template[]).flatMap((t) => {
    const build = builderFor([t]);
    return Array.from({ length: SEEDS }, (_, i) => build(t.id, i + 1));
  });
  const prompts = new Set(everything.flatMap((q) => q.prompt.text.split('\n')));
  const all = [...prompts].join('\n');
  const right = new Set(everything.map(answerText));

  it('no scene names a barred class, or its own class, as the usual mistake', () => {
    for (const s of b.scenes) {
      expect(s.near, s.text).not.toBe(s.is);
      expect(s.not ?? [], s.text).not.toContain(s.near);
      expect(s.not ?? [], s.text).not.toContain(s.is);
    }
  });

  it('every bank entry comes up', () => {
    expect(b.scenes.filter((s) => !all.includes(s.text)).map((s) => s.text)).toEqual([]);
    expect(b.items.filter((s) => !all.includes(s.text)).map((s) => s.text)).toEqual([]);
    expect(b.picks.filter((s) => !prompts.has(s.ask.split('\n')[0] ?? '')).map((s) => s.ask)).toEqual([]);
    for (const bank of b.statements) for (const [text] of [...bank.trues, ...bank.falses]) expect(right.has(text) || all.includes(text), text).toBe(true);
    if (b.items.length > 0) for (const text of ['None of the three', 'All of the three']) expect(right.has(text), text).toBe(true);
  });
});

type Work = (q: McqQuestion) => Record<string, number>;
/** Every slip that is printed must carry the value its name promises. */
function checkSlips(templates: Template[], id: string, work: Work, tolerance = 0.5000001) {
  const build = builderFor(templates);
  const seen = new Set<string>();
  const known = new Set<string>();
  for (let seed = 301; seed <= 1200; seed++) {
    const q = build(id, seed);
    const values = work(q);
    Object.keys(values).forEach((k) => known.add(k));
    for (const e of q.errors) {
      const name = Object.keys(values).find((k) => e.mistake.startsWith(k));
      expect(name, `${id}: ${e.mistake}`).toBeDefined();
      seen.add(name ?? '');
      const shown = num(q.options.find((o) => o.id === e.value)?.text);
      expect(Math.abs(shown - (values[name ?? ''] ?? NaN)), `${id} seed ${seed}: ${e.mistake}`).toBeLessThanOrEqual(tolerance);
    }
  }
  expect([...known].filter((k) => !seen.has(k)), `${id}: slips never offered`).toEqual([]);
}

describe('slips recomputed from the printed question', () => {
  const col = (q: McqQuestion, c = 1) => rowsOf(q).map((r) => num(r[c]));
  const add = (v: number[]) => v.reduce((x, y) => x + y, 0);

  it('E24 averages, trends and least squares', () => {
    checkSlips(t24, 'E24.moving-average', (q) => {
      const [a, b, c, d, e] = col(q) as [number, number, number, number, number];
      return { 'Averaged all five': (a + b + c + d + e) / 5, 'Took the latest year': e, 'Averaged the middle': (b + c + d) / 3, 'Averaged the first': (a + b + c) / 3 };
    });
    checkSlips(t24, 'E24.trend', (q) => {
      const y = col(q) as [number, number, number, number, number];
      const n = Number(/forecast for (\d{4})/.exec(q.prompt.text)?.[1]) - 2025;
      const rise = y[4] - y[0];
      return { 'Divided the total': y[4] + (n * rise) / 5, 'Added the increase for one': y[4] + rise / 4, 'Repeated the increase': y[4] + n * (y[4] - y[3]), 'Started from': add(y) / 5 + (n * rise) / 4, 'Added the whole': y[4] + rise };
    });
    checkSlips(t24, 'E24.ls-full', (q) => {
      const y = col(q) as [number, number, number, number, number];
      const xy = 2 * (y[4] - y[0]) + y[3] - y[1];
      const a = add(y) / 5;
      return { 'Divided ΣXY': a + (3 * xy) / 5, 'Took X = 1': a + xy / 10, 'Added the yearly rise': y[4] + xy / 10, 'Gave the average': a };
    });
    checkSlips(t24, 'E24.ls-slope', (q) => {
      const y = col(q) as [number, number, number, number, number];
      const xy = 2 * (y[4] - y[0]) + y[3] - y[1];
      return { 'Divided ΣXY': xy / 5, 'Used only the first': (y[4] - y[0]) / 4, 'Spread the total': (y[4] - y[0]) / 5, 'Took the increase': y[4] - y[3], 'Added the sizes': xy / 6 };
    });
  });

  it('E24 market test', () => {
    checkSlips(t24, 'E24.test-effect', (q) => {
      const [u, v] = rowsOf(q).map((r) => (100 * num(r[2])) / num(r[1]) - 100) as [number, number];
      return { 'Gave the whole': u, 'Added the two': u + v, 'Gave the rise in the unchanged': v, Averaged: (u + v) / 2 };
    });
  });

  it('E25 credit creation', () => {
    checkSlips(t25, 'E25.extra-reserves', (q) => {
      const [r, e, D] = nums(q.prompt.text) as [number, number, number];
      const total = (100 * D) / (r + e);
      return { 'Used the required': (100 * D) / r, 'Left out the first': total - D, 'Stopped after': D + (D * (100 - r - e)) / 100, 'Divided by the share that is lent': (100 * D) / (100 - r - e) };
    });
    checkSlips(t25, 'E25.credit-created', (q) => {
      const [r, D] = nums(q.prompt.text) as [number, number];
      const keep = (100 - r) / 100;
      return { 'Gave total': (100 * D) / r, 'Counted the first': D * keep, 'Added the first': (100 * D) / r + D, 'Counted only two': D * keep + D * keep * keep };
    });
  });

  it('E26 bills and call money', () => {
    checkSlips(t26, 'E26.tbill-resale', (q) => {
      const [face, p, , s] = nums(q.prompt.text) as [number, number, number, number];
      const unit = face / 100;
      return { 'Gave the whole': unit * (100 - p), 'Gave the gain of': unit * (s - p), 'Shared the': (unit * (100 - p)) / 2, 'Added the two': unit * (200 - p - s) };
    });
    checkSlips(t26, 'E26.call-need', (q) => {
      const [d, r, out] = nums(q.prompt.text) as [number, number, number];
      return { 'Borrowed the whole': out, 'Gave the fall': (out * r) / 100, 'Gave the whole reserve': ((d - out) * r) / 100, 'Gave the reserve that': (d * r) / 100 - out, 'Added the fall': out + (out * r) / 100 };
    });
  });

  it('E28 opening stock', () => {
    checkSlips(t28, 'E28.buffer-stock', (q) => {
      const make = Number(/makes (\d+) /.exec(q.prompt.text)?.[1]);
      const o = col(q);
      return {
        'Took the greatest gap': Math.max(...o) - make,
        'Added all the weekly': add(o.map((x) => Math.max(0, x - make))),
        'Took the difference': Math.max(...o) - Math.min(...o),
        'Looked only at the end': add(o) - 4 * make,
        'Stocked a full': Math.max(...o),
      };
    });
  });

  it('a stated rise is always a rise, and both directions of clearing occur', () => {
    const e24 = builderFor(t24);
    const e26 = builderFor(t26);
    const ways = new Set<string>();
    for (let seed = 1; seed <= 1500; seed++) {
      const y = col(e24('E24.moving-change', seed)) as [number, number, number, number, number];
      expect(y[4]).toBeGreaterThan(y[1]);
      ways.add(answerText(e26('E26.clearing', seed)).slice(0, 5));
    }
    expect([...ways].sort()).toEqual(['Falls', 'Rises']);
  });
});
