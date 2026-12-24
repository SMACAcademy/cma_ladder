import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A29';
import { CASES, REPLIES, SOURCES } from '@/desk/P06/A29.theory';
import { deskSuite } from './desk.suite';

const unit = (k: number) => units.find((u) => u.id === `A29.d${k}`)!;
const read = (x: string | undefined) => Number((x ?? '').replace(/[*,₹\s]/g, '') || 0);

describe('the written questions of A29', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A29.d1', 'A29.d2']));
  deskSuite(units, { theory: ['A29.d2'], noAccounts: ['A29.d1'] });

  it('d1: the division uses up the balance of the project account', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const s = deskSheet(unit(1), seed);
      const paid = (s.prompt.tables?.[0]?.rows ?? []).map((r) => read(r[1]));
      const back = [...s.prompt.text.matchAll(/₹ ([\d,]+) for/g)].reduce((a, m) => a + read(m[1]), 0);
      const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
      const columns = [1, 2, 3, 4].map((c) => rows.slice(0, -1).reduce((a, r) => a + read(r[c]), 0));
      columns.forEach((x, i) => expect(x).toBe(read(rows[rows.length - 1]?.[i + 1])));
      const stock = paid[paid.length - 1] as number;
      expect(columns.reduce((a, b) => a + b, 0) + stock).toBe(paid.reduce((a, b) => a + b, 0) - back);
      const value = (id: string) => s.checkpoints.find((c) => c.id === id)?.value as number;
      expect(value('charge') + value('kept') + stock).toBe(paid.reduce((a, b) => a + b, 0) - back);
    }
  });

  it('d2: every case, source and reply comes up', () => {
    const text = Array.from({ length: 200 }, (_, i) => deskSheet(unit(2), i + 1).prompt.text).join('\n');
    for (const x of [...CASES, ...SOURCES, ...REPLIES]) expect(text).toContain(x.says);
  });

  it('d2: the company is one that may follow the Accounting Standards', () => {
    // Other listed companies must follow Ind AS.
    expect(deskSheet(unit(2), 1).prompt.text).toMatch(/listed on an SME exchange .*not required to follow Ind AS/s);
  });

  it('d2: consistency of policies is not argued with a new method of depreciation, which is an estimate', () => {
    expect(REPLIES.map((x) => x.says).join(' ')).not.toMatch(/depreciation/);
  });
});
