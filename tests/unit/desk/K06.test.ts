import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K06';
import { cellsOf } from '@/desk/P16/K06.kit';
import type { DeskUnit } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

const [report, plans, parts, level, year] = units as unknown as [DeskUnit, DeskUnit, DeskUnit, DeskUnit, DeskUnit];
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
      // Where fewer faults are made, a smaller inspection is right and a cut in prevention wrong.
      const trial = s.prompt.text.includes('halve the final inspection');
      if (trial) expect(avoid).toBe(true);
      expect(say(s).includes('**Do not cut prevention.**')).toBe(avoid && !trial);
      expect(say(s).includes('**Agree, but step by step.**')).toBe(trial);
      expect(say(s).includes('Its price is not given')).toBe(!avoid);
      if (trial) {
        const each = Number(/= about ₹ ([\d,]+), lost/.exec(say(s))![1]!.replace(/,/g, ''));
        const more = Number(/if about ([\d,]+) more/.exec(say(s))![1]!.replace(/,/g, ''));
        expect(Math.abs(more * each - row('Final inspection')[2]! * 500)).toBeLessThanOrEqual(each);
      }
      expect(s.prompt.text.includes('sent engineers to its suppliers')).toBe(avoid);
      seen.add(trial ? 'trial' : String(avoid));
    }, 120);
    expect(seen.size).toBe(3);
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

  it('d5: lost sales of next year stay out of the profit of this year, and the proposal is right, doubtful or wrong', () => {
    const seen = { sure: 0, estimate: 0, no: 0 };
    sweep(year, (s) => {
      const v = values(s);
      const f = (label: RegExp) => cellsOf(s, label)[0]!;
      const paid = f(/^Training/) + f(/^Made/) * f(/^Inspection/) + f(/^Found/) * f(/^Rework of/) + f(/^Sent back/) * (f(/^Repair of/) + f(/^Freight/));
      expect(v.profit!).toBeCloseTo(f(/^Made/) * f(/^Selling/) - f(/^Made/) * f(/^Variable/) - f(/^Fixed/) - paid, 4);
      expect(v.all! - v.booked!).toBeCloseTo(v.lost!, 4);
      expect(v.profit!).toBeGreaterThan(0);
      const cut = Number(/avoid (\d+)%/.exec(s.prompt.text)![1]) / 100;
      const cost = Number(/It costs ₹ ([\d,]+) a year/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const kind = v.worth! < cost ? 'no' : v.worth! - cut * v.lost! > cost ? 'sure' : 'estimate';
      expect(say(s)).toContain({ sure: '**Accept it.**', estimate: '**Accept it, but check the estimate.**', no: '**Do not accept it at this cost.**' }[kind]);
      seen[kind] += 1;
    }, 200);
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(20);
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
