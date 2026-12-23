import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C17';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `C17.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));
const read = (x: string | undefined) => Number((x ?? '').replace(/[*,]/g, ''));
const add = (rows: string[][], i: number) => rows.reduce((a, r) => a + read(r[i]), 0);

describe('the written questions of C17', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['C17.d1', 'C17.d2', 'C17.d3', 'C17.d4']));
  deskSuite(units, { theory: ['C17.d4'], noAccounts: ['C17.d2'] });

  it('trial balances, journals and balance sheets agree', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const trial = deskSheet(unit(1), seed).answer.at(-1)?.tables?.[0]?.rows ?? [];
      for (const i of [1, 2]) expect(add(trial.slice(0, -1), i)).toBe(read(trial.at(-1)?.[i]));
      const lines = deskSheet(unit(2), seed).answer[0]?.tables?.[0]?.rows ?? [];
      expect(add(lines, 1)).toBe(add(lines, 2));
      const sheet = deskSheet(unit(3), seed).answer[1]?.tables?.[0]?.rows ?? [];
      for (const i of [1, 3]) expect(add(sheet.slice(0, -1), i)).toBe(read(sheet.at(-1)?.[i]));
    }
  });
});

it('the theory question raises both objections, and answers the one it raises', () => {
  const replies = new Set<string>();
  for (let seed = 1; seed <= 100; seed++) {
    const s = deskSheet(unit(4), seed);
    const onJobs = s.prompt.text.includes('cost of each job');
    const reply = s.answer[2]?.text ?? '';
    expect(reply.includes('third entry')).toBe(onJobs);
    expect(reply.includes('trial balance')).toBe(!onJobs);
    replies.add(reply);
  }
  expect(replies.size).toBe(2);
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the integrated ledger', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual([
      '1,60,000 | —', '32,500 | —', '28,500 | —', '17,500 | —', '39,000 | —', '58,000 | —', '— | 36,000', '— | 22,500', '— | 2,77,000',
      '1,11,500', '1,10,000', '7,000', '34,000', '12,000', '15,800', '3,500', '1,90,800', '1,88,800', '2,41,000', '2,27,500', '1,06,000',
    ]);
    expect(s.conventions[0]).toContain('120%');
    // Absorbed 40,800 against 38,300. Profit 2,41,000 − 1,88,800 + 2,500. Credits 39,500 + 28,000 + 2,77,000 + 54,700.
    expect(values(s)).toEqual({ gap: 2500, wip: 22500, creditors: 28000, bank: 117700, profit: 54700, total: 399200 });
  });

  it('the journal', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 1,31,000', '₹ 82,500', '₹ 7,000', '₹ 64,500', '₹ 12,000', '₹ 13,000', '₹ 15,500', '₹ 4,000', '₹ 7,000', '700', '₹ 50']);
    expect(values(s)).toEqual({ wages: 89500, rent: 11500, incurred: 12000 + 11500 + 7000, absorbed: 35000, gap: 4500 });
  });

  it('the final accounts', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s).map((c) => c.replace(/ \| —|— \| /, ''))).toEqual(['2,70,000', '19,000', '27,000', '30,500', '63,500', '34,500', '2,84,000', '44,000', '10,800', '3,500', '38,500', '31,000', '1,20,000', '4,00,000', '1,97,300']);
    expect(s.conventions.join(' ')).toMatch(/₹ 4,500 .* 12% a year.* 9 months.* ₹ 1,000 /);
    // 4,00,000 − 2,84,000 − 39,500 − 14,400 − 1,000 − 3,500 = 57,600.
    // 1,97,300 + 57,600 + 1,20,000 + 3,600 + 31,000 = 4,09,500.
    expect(values(s)).toEqual({ office: 39500, yearly: 14400, profit: 57600, debtors: 62500, total: 409500 });
  });
});
