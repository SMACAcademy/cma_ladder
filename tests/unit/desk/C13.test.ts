import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C13';
import { deskSuite } from './desk.suite';

describe('the written questions of C13', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['C13.d1', 'C13.d2', 'C13.d3']));
  deskSuite(units, { theory: ['C13.d2', 'C13.d3'], noAccounts: ['C13.d1'] });

  it('the statement, worked by hand from its printed figures', () => {
    const s = deskSheet(units[0]!, 11);
    expect(s.prompt.text).toMatch(/made 7,200 units.*capacity is 9,000 units.*serve 60,000 units/);
    expect(s.prompt.tables?.[0]?.rows.map((r) => r[1])).toEqual(['3,84,500', '48,000', '10,000', '4,500', '2,20,000', '13,000', '1,80,000', '72,000', '1,35,000', '27,000', '20,000', '23,000', '3,500']);
    // A unit: fee 3, variable 10, fixed 162 ÷ 9 = 18, together 31, or 2,23,200 for 7,200 units.
    // 3,46,500 + 2,33,000 + 2,23,200 − 3,500 = 7,99,200, which is ₹ 111 a unit. 1,800 units short × 18 = 32,400.
    expect(Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]))).toEqual({ material: 346500, fee: 21600, absorbed: 129600, total: 799200, unit: 111, left: 32400 });
  });

  it('the theory question draws on every doubtful item and every note', () => {
    const prompts = Array.from({ length: 60 }, (_, i) => deskSheet(units[1]!, i + 1).prompt.text).join(' ');
    for (const word of ['voluntary retirement', '2021-22', 'dollar', 'government towards', 'wooden cases', 'furnace', 'generator', 'directors', 'installed, practical', 'has to disclose', 'three reasons']) expect(prompts).toContain(word);
  });

  it('the short notes draw on the five standards on elements of cost and on every longer point', () => {
    const prompts = Array.from({ length: 60 }, (_, i) => deskSheet(units[2]!, i + 1).prompt.text).join(' ');
    for (const word of ['CAS 3:', 'CAS 6:', 'CAS 7:', 'CAS 10:', 'CAS 11:', 'CAS 1 classifies', 'Standards Board', 'legal provisions']) expect(prompts).toContain(word);
  });
});
