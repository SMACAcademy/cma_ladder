import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K06';
import { cellsOf } from '@/desk/P16/K06.kit';
import type { DeskUnit } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

const [report, plans, parts, level] = units as unknown as [DeskUnit, DeskUnit, DeskUnit, DeskUnit];
const say = (s: { answer: readonly { text: string }[] }) => s.answer.map((p) => p.text).join('\n');

describe('K06 written questions', () => {
  deskSuite(units, { noAccounts: units.map((u) => u.id) });

  it('one of them is a whole question of 14 marks', () => {
    expect(units.filter((u) => u.marks === 14).map((u) => u.id)).toEqual(['K06.d1']);
  });

  it('d1: the advice follows from the share of faulty goods, and both stories occur', () => {
    const seen = new Set<string>();
    sweep(report, (s) => {
      const v = values(s);
      const row = (name: string) => cellsOf(s, name);
      const [f1, , f3] = row('Goods made with a fault') as [number, number, number];
      const [s1, , s3] = row('Sales') as [number, number, number];
      expect(v.saved!).toBeCloseTo((v.t1! / s1 - v.t3! / s3) * s3, 0);
      expect(v.saved!).toBeGreaterThan(0);
      const avoid = f3 < 0.7 * f1;
      if (!avoid) expect(Math.abs(f3 - f1)).toBeLessThan(0.6);
      // The story told by the case is the story told by the figures.
      const prevention = (i: number) => row('Training against faults')[i]! + row('Help for suppliers')[i]!;
      expect(prevention(2) / s3 > (2 * prevention(0)) / s1).toBe(avoid);
      expect(say(s).includes('**Do not cut prevention.**')).toBe(avoid);
      expect(s.prompt.text.includes('sent engineers to its suppliers')).toBe(avoid);
      seen.add(String(avoid));
    }, 120);
    expect(seen.size).toBe(2);
  });

  it('d2: plan S and plan A both win at times, and both are worth doing', () => {
    const seen = new Set<string>();
    sweep(plans, (s) => {
      const v = values(s);
      expect(Math.min(v.wS!, v.wA!)).toBeGreaterThan(0);
      expect(v.a1!).toBeLessThan(v.sort!);
      seen.add(v.wA! > v.wS! ? 'A' : 'S');
      expect(say(s)).toContain(`**Take plan ${v.wA! > v.wS! ? 'A' : 'S'}.**`);
    }, 120);
    expect(seen.size).toBe(2);
  });

  it('d3: at least four kinds of advice, always the cheapest plan', () => {
    const seen = new Set<string>();
    sweep(parts, (s) => {
      const v = values(s);
      const four = [v.pn!, v.pt!, v.qn!, v.qt!];
      const text = say(s);
      const sent = v.help! < Math.min(...four);
      expect(text.includes('**Send the engineer')).toBe(sent);
      // The point without a figure rests on a fact that the case gives.
      const ground = [['for a rival', 'a rival too'], ['one other buyer', 'one other buyer'], ['a pass that is closed', 'the pass is closed'], ['three works managers', 'works managers do not stay'], ['within ten days', '50 days earlier']] as const;
      expect(ground.filter(([fact, risk]) => s.prompt.text.includes(fact) && text.includes(risk))).toHaveLength(1);
      // The test pays exactly where the figures of a year say so.
      expect(/pays for both|pays there/.test(text)).toBe(v.pt! < v.pn!);
      expect(text.includes('pays for both')).toBe(v.pt! < v.pn! && v.qt! < v.qn!);
      seen.add(sent ? `help ${text.includes('and keep the test')}` : String(four.indexOf(Math.min(...four))));
    }, 200);
    expect(seen.size).toBeGreaterThanOrEqual(4);
  });

  it('d4: lost buyers always move the best level up, and the turning point is what makes both equal', () => {
    const seen = new Set<string>();
    sweep(level, (s) => {
      const v = values(s);
      expect(v.turn!).toBeLessThan(v.per!);
      const [, a, b] = /chooses \*\*level (\d)\*\*[\s\S]*Now \*\*level (\d)\*\*/.exec(say(s))!;
      expect(Number(b)).toBeGreaterThan(Number(a));
      seen.add(`${a}${b}`);
    }, 150);
    expect(seen.size).toBeGreaterThanOrEqual(4);
  });
});
