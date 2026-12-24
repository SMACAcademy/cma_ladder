/** For the written questions on final accounts: every two-sided statement in an answer adds up, on both sides alike. */
import { expect, it } from 'vitest';
import type { Table } from '@/content/types';
import { deskSheet } from '@/desk/desk';
import type { DeskSheet, DeskUnit } from '@/desk/types';

const n = (x: string | undefined) => Number((x ?? '').replace(/[*,]/g, ''));
export const sheetsOf = (s: DeskSheet): Table[] => s.answer.flatMap((p) => p.tables ?? []).filter((t) => t.head.length === 4 && !t.head[0]?.startsWith('Dr.') && t.head[1] === '₹' && t.head[3] === '₹');
export const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
/** The figures printed under a question's tables, row by row. */
export const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

export function sheetsAgree(units: readonly DeskUnit[], ids: readonly string[]) {
  it('every balance sheet and statement of affairs agrees', () => {
    for (const u of units.filter((x) => ids.includes(x.id))) {
      for (let seed = 1; seed <= 400; seed++) {
        const sheets = sheetsOf(deskSheet(u, seed));
        expect(sheets.length, u.id).toBeGreaterThan(0);
        for (const t of sheets) {
          const last = t.rows.at(-1) ?? [];
          const side = (i: number) => t.rows.slice(0, -1).reduce((sum, r) => sum + (r[i - 1]?.startsWith('Less') ? -1 : 1) * n(r[i]), 0);
          expect([side(1), side(3)], `${u.id} seed ${seed}: ${t.caption}`).toEqual([n(last[1]), n(last[3])]);
          expect(last[1], `${u.id} seed ${seed}: ${t.caption}`).toBe(last[3]);
        }
      }
    }
  });
}
