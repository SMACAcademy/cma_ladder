/** The checks every written unit of the Answer Desk passes. Use it from one test file per topic: `deskSuite(units)`. */
import { describe, expect, it } from 'vitest';
import type { RichText, Table } from '@/content/types';
import { deskSheet } from '@/desk/desk';
import { accountFaults, holds } from '@/desk/P08/kit';
import type { DeskSheet, DeskUnit } from '@/desk/types';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const tablesOf = (s: DeskSheet): Table[] => s.answer.flatMap((p) => p.tables ?? []);
const accountsOf = (s: DeskSheet) => tablesOf(s).filter((t) => t.head[0]?.startsWith('Dr.'));

const flat = (p: RichText) => [p.text, ...(p.tables ?? []).flatMap((t) => [t.caption ?? '', ...t.head, ...t.rows.flat()])];
/** Every string a learner can see. */
const strings = (s: DeskSheet) => [
  ...flat(s.prompt),
  ...s.conventions,
  ...s.checkpoints.flatMap((c) => [c.label, c.look]),
  ...s.answer.flatMap(flat),
  ...s.guide.map((g) => g.text),
  ...s.watch,
];

/** `theory`: ids of units with no figures. `noAccounts`: ids of units whose answer has no ledger account. */
export function deskSuite(units: readonly DeskUnit[], { theory = [], noAccounts = [] }: { theory?: readonly string[]; noAccounts?: readonly string[] } = {}): void {
  const NUMERIC = units.filter((u) => !theory.includes(u.id));

  describe.each(units.map((u) => [u.id, u] as const))('%s', (_, u) => {
    it('builds, passes its own check, and gives the same question again for a seed', () => {
      for (const seed of SEEDS) expect(u.verify(deskSheet(u, seed)), `seed ${seed}`).toBe(true);
      expect(JSON.stringify(deskSheet(u, 5))).toBe(JSON.stringify(deskSheet(u, 5)));
    });

    it('has a guide in small steps that adds to its marks, and the time those marks have in the exam', () => {
      for (const seed of SEEDS) {
        const { guide } = deskSheet(u, seed);
        expect(guide.every((g) => (u.marks === 7 ? [0.5, 1] : [1, 2]).includes(g.marks))).toBe(true);
        expect(guide.reduce((sum, g) => sum + g.marks, 0)).toBe(u.marks);
        expect(new Set(guide.map((g) => g.text)).size).toBe(guide.length);
        // An abbreviation after "Part (a): " keeps its first capital: IaaS and not iaaS.
        for (const g of guide) expect(g.text).not.toMatch(/: [a-z]+[A-Z]{2}|: [a-z]a[a-z]?S\b/);
      }
    });

    it('is worth 7 marks in 12½ minutes, or 14 in 25', () => {
      expect([[7, 12.5], [14, 25]]).toContainEqual([u.marks, u.minutes]);
    });

    it('prints clean text, and never speaks for an examining body', () => {
      for (const seed of SEEDS) {
        const s = deskSheet(u, seed);
        for (const text of strings(s)) {
          expect(text, `seed ${seed}`).not.toMatch(/undefined|NaN|null|Infinity|\[object| {2}|\{|\}/);
          expect(text).not.toMatch(/institute|marking scheme|examiner|ICMAI|suggested answer/i);
        }
        for (const t of s.prompt.tables ?? []) for (const r of t.rows) expect(r.length === t.head.length && r.every((x) => x.trim() !== '')).toBe(true);
        for (const t of tablesOf(s)) for (const r of t.rows) expect(r).toHaveLength(t.head.length);
        for (const list of [s.conventions, s.watch]) expect(new Set(list).size).toBe(list.length);
        expect(s.watch.length).toBeGreaterThanOrEqual(2);
        expect(s.watch.length).toBeLessThanOrEqual(4);
      }
    });
  });

  describe.each(NUMERIC.map((u) => [u.id, u] as const))('figures of %s', (_, u) => {
    it('has 3 to 6 whole, positive checkpoints that appear in the answer', () => {
      for (const seed of SEEDS) {
        const s = deskSheet(u, seed);
        expect(s.checkpoints.length).toBeGreaterThanOrEqual(3);
        expect(s.checkpoints.length).toBeLessThanOrEqual(6);
        expect(new Set(s.checkpoints.map((c) => c.id)).size).toBe(s.checkpoints.length);
        for (const c of s.checkpoints) {
          expect(Number.isInteger(c.value) && c.value > 0, `${c.id}, seed ${seed}`).toBe(true);
          expect(c.tolerance).toBeLessThan(Math.max(0.5, c.value * 0.01));
          expect(holds(s.answer, c.value), `${c.id}, seed ${seed}`).toBe(true);
        }
      }
    });

    it('has accounts whose sides agree', () => {
      for (const seed of SEEDS) {
        const accounts = accountsOf(deskSheet(u, seed));
        if (!noAccounts.includes(u.id)) expect(accounts.length).toBeGreaterThan(0);
        for (const t of accounts) expect(accountFaults(t), `seed ${seed}`).toEqual([]);
      }
    });

    it('works each later figure from the earlier ones', () => {
      let linked = 0;
      for (const seed of SEEDS) {
        const own: Record<string, number> = {};
        for (const c of deskSheet(u, seed).checkpoints) {
          if (c.fromOwn) {
            linked += 1;
            expect(Math.abs(c.fromOwn(own) - c.value), `${c.id}, seed ${seed}`).toBeLessThanOrEqual(c.tolerance);
            // It really depends on what the learner wrote before.
            const moved = Object.fromEntries(Object.entries(own).map(([k, v]) => [k, v * 1.1 + 1]));
            expect(c.fromOwn(moved)).not.toBe(c.fromOwn(own));
          }
          own[c.id] = c.value;
        }
      }
      expect(linked).toBeGreaterThanOrEqual(2 * SEEDS.length);
    });

    it('shows every rupee figure of the guide in the answer, and gives no checkpoint away in its hint', () => {
      for (const seed of SEEDS) {
        const s = deskSheet(u, seed);
        const answer = s.answer.flatMap(flat).join('\n');
        for (const g of s.guide) for (const m of g.text.matchAll(/₹ ([\d,]+\d|\d)/g)) expect(answer, `seed ${seed}: ${g.text}`).toContain(m[1]);
        for (const c of s.checkpoints) expect(`${c.look} `.includes(`₹ ${c.value.toLocaleString('en-IN')} `), c.look).toBe(false);
      }
    });

    it('fails its own check when a figure is changed', () => {
      const s = deskSheet(u, 9);
      const last = s.checkpoints.length - 1;
      expect(u.verify({ ...s, checkpoints: s.checkpoints.map((c, i) => (i === last ? { ...c, value: c.value + 1 } : c)) })).toBe(false);
      expect(u.verify({ ...s, guide: s.guide.slice(1) })).toBe(false);
    });
  });
}
