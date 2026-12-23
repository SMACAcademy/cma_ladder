import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C09';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (k: number): DeskUnit => units.find((u) => u.id === `C09.d${k}`) as DeskUnit;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.join(' | '));

describe('the written units on employee cost', () => {
  it('are numbered in order, 7 marks each', () => {
    expect(units.map((u) => u.id)).toEqual(units.map((_, i) => `C09.d${i + 1}`));
    for (const u of units) expect([u.paperId, u.topicId, u.marks]).toEqual(['P08', 'C09', 7]);
  });
  deskSuite(units, { theory: ['C09.d5'], noAccounts: ['C09.d1', 'C09.d2', 'C09.d3', 'C09.d4'] });
});

describe('the shape of the questions', () => {
  const sheets = (k: number) => Array.from({ length: 120 }, (_, i) => deskSheet(unit(k), i + 1));

  it('a job under the Rowan plan is compared on both sides of the halfway point', () => {
    const texts = sheets(1).map((s) => s.answer.map((p) => p.text).join('\n'));
    expect(texts.some((t) => t.includes('saved less than half'))).toBe(true);
    expect(texts.some((t) => t.includes('saved more than half'))).toBe(true);
  });

  it('every rupee of the week’s wages is charged somewhere', () => {
    for (const s of sheets(3)) {
      const v = values(s);
      expect((v.first ?? 0) + (v.second ?? 0) + (v.loss ?? 0) + (v.overheads ?? 0)).toBe(v.gross);
    }
  });

  it('the statement of profit forgone shows the sum of the costs of the departures', () => {
    for (const s of sheets(4)) {
      const rows = Object.fromEntries((s.answer.at(-1)?.tables?.[0]?.rows ?? []).map((r) => [r[0], Number((r[1] ?? '').replace(/[*,]/g, ''))]));
      expect(rows['**Costs caused by the departures**']).toBe((rows.Settlement ?? 0) + (rows.Hiring ?? 0) + (rows.Training ?? 0));
    }
  });

  it('the theory question asks about both matters, with each of three second parts', () => {
    const texts = sheets(5).map((s) => s.prompt.text);
    expect(new Set(texts.map((t) => t.includes('causes of overtime'))).size).toBe(2);
    expect(new Set(texts.map((t) => /\(b\).*/.exec(t)?.[0])).size).toBe(3);
  });
});

describe('worked by hand', () => {
  it('Halsey and Rowan', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual([
      'Time allowed for one boiler door | 32 hours', 'Time taken by Asha | 28 hours', 'Time taken by Bharat | 24 hours',
      'Hourly wage of both workers | ₹ 140', 'Material used for one boiler door | ₹ 11,600', 'Factory overheads for each hour worked | ₹ 65',
    ]);
    // Asha: 30 hours' pay = 4,200; 11,600 + 4,200 + 1,820. Bharat saved a quarter: 3,360 x 1.25 = 4,200, 175 an hour;
    // 11,600 + 4,200 + 1,560. Under Halsey 28 hours' pay = 3,920: 17,360 - 280.
    expect(values(s)).toEqual({ first: 4200, firstCost: 17620, second: 4200, secondHour: 175, secondCost: 17360, other: 17080 });
  });

  it('three task schemes', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['Manoj | 520', 'Neelam | 460', 'Omkar | 740', 'Standard output an hour (pieces) | 15', 'Time wage an hour | ₹ 75']);
    // 75 / 15 = 5; standard 600, and 83 1/3% of it is 500. Omkar earns 740 x 6 = 4,440 everywhere.
    // Taylor: 980 x 4 = 3,920. Merrick: 520 x 5.5 = 2,860 and 460 x 5 = 2,300. Gantt: 2 x 40 x 75 = 6,000.
    expect(values(s)).toEqual({ piece: 5, taylor: 8360, merrick: 9600, gantt: 10440, gap: 2080 });
  });

  it('a week’s wages', () => {
    const s = deskSheet(unit(3), 11);
    expect(s.prompt.text).toContain('A gang of 11 workers');
    expect(s.prompt.text).toContain('is paid ₹ 80 an hour');
    expect(s.prompt.text).toContain('double the normal rate');
    expect(cells(s)).toEqual(['Job 51 | 236 | 40', 'Job 84 | 204 | 16', 'Cleaning of machines | 11 | —', 'Usual waiting for tools and material | 33 | —', 'Idle after the event described | 44 | —']);
    // 528 + 56 = 584 hours x 80 = 46,720; premium 56 x 80 = 4,480. Job 51: 276 x 80. Job 84: 220 x 80 + 16 x 80 = 236 x 80.
    // Idle 44 x 80. Overheads (11 + 33 + 40) x 80. In hours: 276 + 236 + 44 + 84 = 640 = 51,200 / 80.
    expect(values(s)).toEqual({ ordinary: 46720, gross: 51200, first: 22080, second: 18880, loss: 3520, overheads: 6720 });
  });

  it('labour turnover', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s)).toEqual([
      'At the start of the year | 1,184', 'Left during the year | 56', 'Joined in vacant places | 33', 'Joined in new posts | 55',
      'Sales | ₹ 91,70,00,000', 'Contribution as a share of sales | 16%', 'Hours paid, training included | 26,36,000', 'Hours of training without output | 16,000',
      'Hours lost through late filling, not paid | 50,000', 'Settlement paid to those who left | ₹ 2,40,000', 'Cost of hiring | ₹ 1,60,000', 'Cost of training | ₹ 1,35,000',
    ]);
    // Net growth 88 - 56 = 32, so the average is 1,184 + 16 = 1,200. Movements 144, half 72: 6%.
    // 91,70,00,000 / 26,20,000 = 350. An hour contributes 56: 50,000 x 56 = 28,00,000. Costs 5,35,000.
    expect(values(s)).toEqual({ average: 1200, flux: 6, hour: 350, margin: 2800000, forgone: 3335000 });
  });
});
