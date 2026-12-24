import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { BEFORE, COSTS, NOW, RETURNS, SALES, pack } from '@/content/T/T22.pack';
import { templates } from '@/generators/T/T22';
import { packSuite } from './C01.suite';

describe('T22 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the returned kettles, worked by hand', () => {
    expect(RETURNS.map((x) => x.cases).reduce((a, b) => a + b, 0)).toBe(200);
    const picture = JSON.stringify(pack.lesson);
    for (const s of ['42%', '70%', '82%', '91%', '96%', '100%']) expect(picture).toContain(`>${s}<`);
    expect([(84 + 56) / 200, 10 / 200, 8 / 200]).toEqual([0.7, 0.05, 0.04]);
  });

  it('the costs of quality, worked by hand', () => {
    expect([BEFORE, NOW, COSTS.length]).toEqual([300_000, 200_000, 4]);
    expect([BEFORE / SALES, NOW / SALES]).toEqual([0.12, 0.08]);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['₹ 50,000 more', '₹ 1,50,000 less', '₹ 1,00,000**', 'from 12% to 8% of sales']) expect(text).toContain(s);
  });

  it('the figures of the hand-written questions hold', () => {
    const c = [30, 45, 60, 75];
    const all = c.reduce((a, b) => a + b, 0);
    expect([135, 75, 180, 60].map((x) => toDecimals((100 * x) / all, 1))).toEqual(['64.3', '35.7', '85.7', '28.6']);
  });

  it('says which version to name in an exam, and what became of the eighth principle', () => {
    const text = JSON.stringify(pack.lesson);
    for (const s of ['What to write in an exam', 'ISO 9001:2026', 'answer for that one', 'now part of the process approach']) expect(text).toContain(s);
    expect(JSON.stringify(pack.cards)).toContain('Eight principles of quality management, or seven?');
  });

  it('names the seven principles', () => {
    const text = JSON.stringify(pack.lesson).toLowerCase();
    for (const p of ['customer focus', 'leadership', 'engagement of people', 'process approach', 'improvement', 'evidence-based decision making', 'relationship management']) expect(text).toContain(p);
  });
});
