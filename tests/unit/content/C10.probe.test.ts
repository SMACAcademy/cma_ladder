import { describe, expect, it } from 'vitest';
import type { FormatQuestion, McqQuestion, Question } from '@/content/types';
import { pack as c04 } from '@/content/C/C04.pack';
import { pack as c10 } from '@/content/C/C10.pack';
import { templates as t1 } from '@/generators/C/C01';
import { templates as t2 } from '@/generators/C/C02';
import { templates as t3 } from '@/generators/C/C03';
import { templates as t4 } from '@/generators/C/C04';
import { templates as t5 } from '@/generators/C/C05';
import { templates as t10 } from '@/generators/C/C10';
import { visibleStrings } from '@/generators/harness';
import { mark } from '@/play/marking';
import { answerOf, at, build, cap, n, pc, rs } from './C01.suite';

/** Examiner's probes of the costing topics: every branch, the named mistakes, and what each question states. */
const SEEDS = Array.from({ length: 400 }, (_, i) => i + 5001);
const sets = { C01: t1, C02: t2, C03: t3, C04: t4, C05: t5, C10: t10 };
const wrongText = (q: McqQuestion, mistake: RegExp) => {
  const e = q.errors.find((x) => mistake.test(x.mistake));
  return e ? q.options.find((o) => o.id === e.value)?.text : undefined;
};
const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(0.51);

describe('all costing topics', () => {
  it('choices are four different figures, and no figure sits within half a per cent of the right one', () => {
    const close = new Set<string>();
    for (const set of Object.values(sets)) {
      for (const t of set.filter((x) => x.kind === 'mcq')) {
        for (const seed of SEEDS.slice(0, 200)) {
          const q = build<McqQuestion>(set, t.id, seed);
          expect(new Set(q.options.map((o) => o.text)).size, q.id).toBe(4);
          const figures = q.options.map((o) => (/^(₹ )?[\d,.]+%?$/.test(o.text) ? n(o.text) : NaN));
          if (!figures.every(Number.isFinite)) continue;
          const right = n(answerOf(q));
          if (figures.some((f) => f !== right && Math.abs(f - right) < right * 0.002)) close.add(t.id);
        }
      }
    }
    expect([...close]).toEqual([]);
  }, 120_000);

  it('no feedback calls a plural item “it”, and no text is doubled', () => {
    for (const [id, set] of Object.entries(sets)) {
      for (const t of set) {
        for (const seed of SEEDS.slice(0, 80)) {
          for (const s of visibleStrings(build<Question>(set, t.id, seed))) expect(s, `${id} ${t.id}`).not.toMatch(/\b(\w+) \1\b|(wages|expenses|repairs) [a-z ]*\bis one\b|\.\.(?!\.)(?<!\.\.\.)|(?<!of )sales is ₹/i);
        }
      }
    }
  }, 120_000);
});

describe('C01 information for a decision', () => {
  it('always offers a tempting pair of figures beside the right one', () => {
    const stems = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>(t1, 'C01.information-for-a-decision', seed);
      stems.add(q.prompt.text);
      const key = q.errors.find((e) => e.key);
      const text = q.options.find((o) => o.id === key?.value)?.text ?? '';
      expect(text, q.prompt.text).not.toMatch(/balance sheet|capital|income tax|total sales of the whole/i);
      expect(text.length / answerOf(q).length).toBeGreaterThan(0.75);
      expect(text.length / answerOf(q).length).toBeLessThan(1.4);
    }
    expect(stems.size).toBe(9);
  });
});

describe('C04 and C05: administration overheads', () => {
  const answerNeedsIt = (q: Question) => {
    const shown = [q.prompt.text, ...(q.prompt.tables ?? []).flatMap((t) => t.rows.map((r) => r[0] ?? ''))].join('\n');
    return /administration overheads/i.test(shown) && !/There are no administration overheads/.test(shown);
  };
  it('every question whose answer goes past works cost says how to treat them', () => {
    const silent = new Set<string>();
    for (const [set, list] of [['C04', t4], ['C05', t5]] as const) {
      for (const t of list.filter((x) => x.kind !== 'tf')) {
        for (const seed of SEEDS.slice(0, 40)) {
          const q = build<Question>(list, t.id, seed);
          if (answerNeedsIt(q) && !/related? to production/.test([q.prompt.text, ...q.conventions].join(' '))) silent.add(`${set} ${t.id}`);
        }
      }
    }
    // The answers of these stop before the administration overheads or leave them out.
    expect([...silent].sort()).toEqual(['C04 C04.conversion-cost', 'C04 C04.total-of-items-left-out', 'C04 C04.works-cost']);
  });
  it('the lesson gives the other presentation', () => {
    expect(JSON.stringify(c04.lesson)).toMatch(/whole of the office and administration overheads/);
  });
  it('a cost sheet written in another order inside a group still earns full marks', () => {
    for (const seed of SEEDS.slice(0, 40)) {
      const q = build<FormatQuestion>(t4, 'C04.full-sheet-from-a-list', seed);
      const rows = [...q.answer].reverse().map((r) => ({ label: r.label, cells: r.cells }));
      expect(mark(q, { kind: 'format', rows }).correct).toBe(true);
    }
  });
});

describe('C10', () => {
  it('says that joint products are left out', () => {
    expect(JSON.stringify(c10.lesson)).toMatch(/joint products/i);
    expect(c10.topic.summary).toMatch(/Joint products/);
  });

  it('loss and gain: named mistakes give the figures they name, on every branch', () => {
    const seen = { loss: 0, gain: 0 };
    for (const id of ['C10.abnormal-loss-value', 'C10.abnormal-loss-written-off', 'C10.abnormal-gain-value', 'C10.abnormal-gain-to-profit']) {
      for (const seed of SEEDS) {
        const q = build<McqQuestion>(t10, id, seed);
        const units = at(q, 'Material introduced');
        const price = n(/at ₹ ([\d,]+)/.exec(q.prompt.tables?.[0]?.rows[0]?.[1] ?? '')?.[1]);
        const cost = units * price + at(q, 'Direct wages') + at(q, 'Production overheads');
        const normal = (units * at(q, 'Normal loss')) / 100;
        const scrap = at(q, 'Scrap value of lost units');
        const good = at(q, 'Good output');
        const rate = (cost - normal * scrap) / (units - normal);
        const ab = Math.abs(units - normal - good);
        expect(units - normal > good).toBe(id.includes('loss'));
        seen[id.includes('loss') ? 'loss' : 'gain'] += 1;
        const net = /written-off|to-profit/.test(id) ? scrap : 0;
        near(n(answerOf(q)), ab * (rate - net));
        const all = wrongText(q, /^Valued every unit lost/);
        if (all) near(n(all), (units - good) * (rate - net));
        const input = wrongText(q, /^Found the rate on the input/);
        if (input) near(n(input), ab * ((cost - normal * scrap) / units - net));
        const noScrap = wrongText(q, /^Left the scrap value of the normal loss/);
        if (noScrap) near(n(noScrap), ab * (cost / (units - normal) - net));
      }
    }
    expect(seen.loss).toBe(800);
    expect(seen.gain).toBe(800);
  });

  it('FIFO and average: each named mistake is the figure it names', () => {
    for (const seed of SEEDS) {
      const f = build<McqQuestion>(t10, 'C10.fifo-equivalent-units', seed);
      const row = (l: string) => [...(f.prompt.tables?.[0]?.rows.find((r) => r[0] === l)?.[1] ?? '').matchAll(/\d[\d,]*/g)].map((m) => n(m[0]));
      const [o = 0, op = 0] = row('Opening work in progress');
      const [w = 0, wp = 0] = row('Closing work in progress');
      const [done = 0] = row('Units completed and transferred');
      const average = done + (w * wp) / 100;
      near(n(answerOf(f)), average - (o * op) / 100);
      near(n(wrongText(f, /weighted average/)), average);
      const twice = wrongText(f, /opening units twice/);
      if (twice) near(n(twice), average - (o * op) / 100 + o);
    }
  });

  it('transfer price: both bases', () => {
    const bases = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>(t10, 'C10.transfer-price', seed);
      const [c = NaN] = rs(q);
      const [p = NaN] = pc(q);
      const cost = q.prompt.text.includes('% on cost');
      bases.add(cost ? 'cost' : 'price');
      near(n(answerOf(q)), cost ? c + (c * p) / 100 : c / (1 - p / 100));
      near(n(wrongText(q, /percentage|base/i) ?? String(cost ? c / (1 - p / 100) : c + (c * p) / 100)), cost ? c / (1 - p / 100) : c + (c * p) / 100);
    }
    expect(bases.size).toBe(2);
  });

  it('back from a wanted output, two and three processes', () => {
    const counts = new Set<number>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>(t10, 'C10.input-for-required-output', seed);
      counts.add(pc(q).length);
      near(n(answerOf(q)), pc(q).reduceRight((u, p) => u / (1 - p / 100), cap(q, /\. ([\d,]+) (?:kg|litres) of finished/)));
    }
    expect([...counts].sort()).toEqual([2, 3]);
  });
});
