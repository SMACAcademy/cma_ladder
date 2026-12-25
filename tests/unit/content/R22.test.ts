import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R22.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R22';
import { build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rs = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+(?:\.\d+)?)/g)].map((m) => n(m[1]));
const cell = (s: string | undefined) => n((s ?? '').replace('₹ ', ''));
const withCess = (x: number) => x * 0.3 + x * 0.3 * 0.04;

describe('R22 digital assets: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R22.tax-on-one-sale': (q) => withCess(rs(q)[1]! - rs(q)[0]!),
      'R22.tax-deducted-by-four-buyers': (q) => {
        const limits: Record<string, number> = { 'A salaried person': 50_000, 'A retired person': 50_000, 'A trading company': 10_000, 'A firm of architects': 10_000 };
        return q.prompt.tables![0]!.rows.map((row) => ({ price: cell(row[1]), limit: limits[row[0]!]! })).filter((x) => x.price > x.limit).reduce((s, x) => s + x.price * 0.01, 0);
      },
      'R22.tax-with-a-loss-beside-a-gain': (q) => q.prompt.tables![0]!.rows.map((row) => cell(row[2]) - cell(row[1])).filter((d) => d > 0).reduce((s, d) => s + withCess(d), 0),
      'R22.tax-still-to-be-paid': (q) => withCess(rs(q)[0]! - rs(q)[1]!) - rs(q)[0]! / 100,
      'R22.part-of-the-real-profit-that-goes-in-tax': (q) => (withCess(rs(q)[0]!) / (rs(q)[0]! - rs(q)[1]! - rs(q)[2]!)) * 100,
      'R22.income-of-tokens-on-a-building': (q) => {
        const net = rs(q)[2]! * (1 - pc(q)[0]! / 100);
        return (net * cap(q, /holder of (\d+) tokens/) * rs(q)[1]!) / rs(q)[0]!;
      },
      'R22.fall-that-triggers-the-sale-of-the-coins': (q) => (1 - ((rs(q)[1]! / 100) * pc(q)[0]!) / rs(q)[0]!) * 100,
      'R22.what-is-left-after-a-run-on-a-stablecoin': (q) => {
        const t = q.prompt.text;
        const [issued, cash, bonds, gone] = [/^(\d+)/, /\$ ([\d.]+) million in a bank/, /value of \$ ([\d.]+)/, /holders of ([\d.]+)/].map((re) => Number(re.exec(t)![1])) as [number, number, number, number];
        return ((cash + bonds * (pc(q)[0]! / 100) - gone) / (issued - gone)) * 100;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('asks about the equipment of miners only, as no official text speaks of power, and calls fees those for selling', () => {
    for (let i = 1; i <= 80; i++) {
      const scene = build<McqQuestion>(templates, 'R22.what-does-the-tax-law-say-here', i);
      if (scene.prompt.text.includes('miner')) expect(JSON.stringify(scene)).not.toMatch(/power/);
      expect(build<McqQuestion>(templates, 'R22.tax-on-one-sale', i).prompt.text).toContain('For the sale the exchange took fees');
    }
  });

  it('in the table of buyers, two payments lie below their limits', () => {
    for (let i = 1; i <= 40; i++) {
      const q = build<McqQuestion>(templates, 'R22.tax-deducted-by-four-buyers', i);
      expect(q.prompt.tables![0]!.rows.filter((row) => cell(row[1]) <= (/person/.test(row[0]!) ? 50_000 : 10_000))).toHaveLength(2);
    }
  });
});
