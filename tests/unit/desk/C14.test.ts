import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C14';
import { deskSuite } from './desk.suite';

describe('the written questions of C14', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['C14.d1', 'C14.d2', 'C14.d3']));
  deskSuite(units, { theory: ['C14.d2', 'C14.d3'], noAccounts: ['C14.d1'] });

  it('the theory question draws on every doubtful point and every note', () => {
    const prompts = Array.from({ length: 60 }, (_, i) => deskSheet(units[1]!, i + 1).prompt.text).join(' ');
    for (const word of ['bury the ash', 'under debate', 'under warranty', 'revalued', 'still being built', 'no link', 'brand name', 'faulty goods', 'Old machines', 'CAS 19', 'advance stripping', 'an outsider']) expect(prompts).toContain(word);
  });

  it('the short notes draw on five standards and on every longer point', () => {
    const prompts = Array.from({ length: 60 }, (_, i) => deskSheet(units[2]!, i + 1).prompt.text).join(' ');
    for (const word of ['CAS 15:', 'CAS 16:', 'CAS 17:', 'CAS 19:', 'CAS 21:', 'How does CAS 24', 'How does CAS 18', 'How does CAS 14']) expect(prompts).toContain(word);
  });

  it('the statement says that works cost holds the administration of the factory', () => {
    const s = deskSheet(units[0]!, 11);
    expect(s.conventions.join(' ')).toMatch(/includes the administration of the factory/);
    expect(s.prompt.tables?.[0]?.rows.map((r) => r[0])).toContain('Administrative overheads (general management)');
  });

  it('the statement, worked by hand from its printed figures', () => {
    const s = deskSheet(units[0]!, 11);
    expect(s.prompt.text).toMatch(/sold 12,000 units.*life of 8 years.*idle for 3 months.*serve 1,00,000 units.*sales for 2 years/);
    expect(s.prompt.tables?.[0]?.rows.map((r) => r[1])).toEqual(['12,10,000', '7,32,000', '60,000', '6,00,000', '34,000', '13,000', '1,00,000', '90,000', '26,000', '72,000', '15,000', '19,28,000', '27,000']);
    // Plant: 6,72,000 over 96 months is 7,000 a month, for 9 months 63,000. Know-how: 6 a unit, 72,000.
    // 12,10 + 63 + 72 + 34 = 13,79 (thousands); + 100 + 45 + 26 + 57 = 16,07; 19,28 − 16,07 = 3,21.
    expect(Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]))).toEqual({ depreciation: 63_000, knowhow: 72_000, production: 13_79_000, selling: 71_000, total: 16_07_000, profit: 3_21_000 });
  });
});
