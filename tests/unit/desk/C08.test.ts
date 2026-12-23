import { describe, expect, it } from 'vitest';
import { checkFigures, deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C08';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (k: number): DeskUnit => units.find((u) => u.id === `C08.d${k}`) as DeskUnit;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

describe('the written units on issue prices and losses', () => {
  it('are numbered in order, 7 marks each', () => {
    expect(units.map((u) => u.id)).toEqual(units.map((_, i) => `C08.d${i + 1}`));
    for (const u of units) expect([u.paperId, u.topicId, u.marks]).toEqual(['P08', 'C08', 7]);
  });
  deskSuite(units, { theory: ['C08.d4'], noAccounts: ['C08.d1', 'C08.d2', 'C08.d3'] });

  it('the theory question asks both second parts and shows normal and abnormal spoilage', () => {
    const sheets = Array.from({ length: 80 }, (_, i) => deskSheet(unit(4), i + 1));
    expect(new Set(sheets.map((s) => s.prompt.text.includes('non-moving'))).size).toBe(2);
    expect(new Set(sheets.map((s) => s.guide.some((g) => g.text.includes('written off as abnormal')))).size).toBe(2);
  });

  it('the ledger adds up: what came in equals what went out and what is left', () => {
    for (const k of [2, 3])
      for (let seed = 1; seed <= 200; seed++) {
        const s = deskSheet(unit(k), seed);
        const value = (t: string | undefined) => Number((/= ([\d,]+)$/.exec(t ?? '')?.[1] ?? '0').replace(/,/g, ''));
        const rows = s.answer.flatMap((p) => p.tables ?? [])[0]?.rows ?? [];
        const total = (c: number) => rows.reduce((x, r) => x + value(r[c]), 0);
        expect(rows).toHaveLength(7);
        expect(total(2) - total(3), `d${k}, seed ${seed}`).toBe(value(rows[6]?.[4]));
        expect(value(rows[6]?.[4])).toBe(values(s).close);
      }
  });

  it('follows a slip in the first average price through to the end', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const s = deskSheet(unit(3), seed);
      const own: Record<string, number> = {};
      for (const c of s.checkpoints) own[c.id] = c.id === 'rate' ? c.value + 3 : c.fromOwn ? c.fromOwn(own) : c.value;
      const { verdicts, firstWrong } = checkFigures(s.checkpoints, own);
      expect(firstWrong?.id).toBe('rate');
      expect(Object.values(verdicts).filter((v) => v === 'wrong')).toHaveLength(1);
    }
  });
});

describe('worked by hand', () => {
  it('two materials in one lorry', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['2,500 | 4,500', '₹ 180 | ₹ 200', '2% | 10%', '2,450 | 3,580', '20% of the list price', '₹ 1,94,400', '₹ 42,000', '₹ 21,600']);
    // 2,500 x 144 = 3,60,000 and 4,500 x 160 = 7,20,000. Freight 6 a kg: 15,000 and 27,000. Insurance 1 : 2, so 7,200 and 14,400.
    // 3,82,200 / 2,450 = 156. 7,61,400 / 4,050 = 188. Lost beyond the normal: 4,050 - 3,580 = 470 x 188 = 88,360.
    expect(values(s)).toEqual({ net: 1080000, first: 382200, firstRate: 156, second: 761400, secondRate: 188, abnormal: 88360 });
  });

  it('first in, first out', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['Opening stock | 300 | ₹ 44', 'Received | 600 | ₹ 50', 'Issued to Job 41 | 560 | —', 'Returned to store by Job 41 | 10 | As issued', 'Received | 700 | ₹ 45', 'Issued to Job 45 | 370 | —']);
    // 13,200 + 260 x 50 = 26,200. Left 340 + 10 back = 350 at 50. 17,500 + 20 x 45 = 18,400. 3 x 45 = 135. 677 x 45 = 30,465.
    // Jobs 26,200 - 500 + 18,400 = 44,100. Check: 74,700 + 500 = 26,200 + 18,400 + 135 + 30,465.
    expect(values(s)).toEqual({ first: 26200, second: 18400, short: 135, close: 30465, jobs: 44100 });
  });

  it('weighted average', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['Opening stock | 300 | ₹ 77', 'Received | 600 | ₹ 71', 'Issued to Job 41 | 440 | —', 'Returned to store by Job 41 | 10 | As issued', 'Received | 470 | ₹ 77', 'Issued to Job 45 | 640 | —']);
    // 65,700 / 900 = 73. Left 460 + 10 = 470 at 73; equal lots at 73 and 77 give 75. 640 x 75 = 48,000. 292 x 75 = 21,900.
    // Jobs 430 x 73 = 31,390 + 48,000 = 79,390.
    expect(values(s)).toEqual({ rate: 73, rate2: 75, second: 48000, close: 21900, jobs: 79390 });
  });
});
