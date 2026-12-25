import { describe, expect, it } from 'vitest';
import { cellsOf, rowsOf } from '@/desk/P16/K06.kit';
import { units } from '@/desk/P16/K05';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

const [vital, stay, praise] = units as unknown as [DeskUnit, DeskUnit, DeskUnit];
const say = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const num = (re: RegExp, s: DeskSheet) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));

describe('K05 written questions', () => {
  deskSuite(units, { theory: ['K05.d3'], noAccounts: units.map((u) => u.id) });

  it('d1: the choice fits the money, no other pair or single cure gains more, and the speaker is right at times', () => {
    const chosen = new Set<string>();
    const speaker = { right: 0, wrong: 0 };
    sweep(vital, (s) => {
      const fund = num(/at most ₹ ([\d,]+)/, s);
      const cost = new Map(s.prompt.tables![0]!.rows.map((r) => [r[0]!, rowsOf(s)[s.prompt.tables![0]!.rows.indexOf(r)]!]));
      const cures = s.prompt.tables![1]!.rows.map((r) => {
        const [a, b] = cost.get(r[0]!) as [number, number];
        const price = Number(r[3]!.replace(/[^\d]/g, ''));
        return { name: r[0]!, price, net: (a * b * parseFloat(r[2]!)) / 100 - price };
      });
      let best = { gain: 0, names: '' };
      for (const x of cures) for (const y of cures) {
        const [price, gain] = x === y ? [x.price, x.net] : [x.price + y.price, x.net + y.net];
        if (price <= fund && gain > best.gain) best = { gain, names: x === y ? x.name : `${x.name} and ${y.name.toLowerCase()}` };
      }
      expect(values(s).best!).toBeCloseTo(best.gain, 4);
      expect(say(s)).toContain(`Best choice: **${best.names}**`);
      const often = [...cost].sort((a, b) => b[1][0]! - a[1][0]!)[0]![0].toLowerCase();
      expect(s.prompt.text).toContain(`start with ${often}`);
      const right = best.names.toLowerCase().split(' and ').includes(often);
      expect(say(s).includes(`**Not ${often} first.**`)).toBe(!right);
      expect(say(s).includes(`**The cure for ${often} is right, but not for the speaker’s reason.**`)).toBe(right);
      speaker[right ? 'right' : 'wrong'] += 1;
      chosen.add(best.names);
    }, 120);
    expect(chosen.size).toBeGreaterThan(10);
    expect(Math.min(speaker.right, speaker.wrong)).toBeGreaterThan(20);
  });

  it('d2: both plans win at times, and the table of the answer follows from the rule', () => {
    const wins = { Q: 0, R: 0 };
    sweep(stay, (s) => {
      const table = { prompt: { text: '', tables: s.answer[0]!.tables } } as unknown as DeskSheet;
      const row = (name: string) => cellsOf(table, name);
      const [start, fresh, more] = [num(/has ([\d,]+) /, s), num(/\. ([\d,]+) new/, s), num(/advertising\. ([\d,]+)/, s)];
      const [low, high] = [num(/only (\d+)%/, s) / 100, num(/guesses that (\d+)%/, s) / 100];
      for (const [name, share, add] of [['None', low, fresh], ['Plan Q', high, fresh], ['Plan R', low, fresh + more]] as const) {
        const r = row(name);
        [start, r[0]!, r[1]!].forEach((b, i) => expect(r[i]!).toBeCloseTo(b * share + add, 6));
        expect(r[3]!).toBe(r[0]! + r[1]! + r[2]!);
      }
      const q = row('Plan Q')[4]! > row('Plan R')[4]!;
      expect(say(s).includes('**Choose plan Q.**')).toBe(q);
      wins[q ? 'Q' : 'R'] += 1;
      expect(values(s).gain!).toBeGreaterThan(0);
    }, 200);
    expect(Math.min(wins.Q, wins.R)).toBeGreaterThan(40);
  });

  it('d3: three second questions, and six steps in their order', () => {
    const asks = new Set<string>();
    sweep(praise, (s) => {
      asks.add(/\n\(b\) (.*)/.exec(s.prompt.text)![1]!);
      const steps = [...s.answer[0]!.text.matchAll(/\d\. \*\*(\w)/g)].map((m) => m[1]).join('');
      expect(steps).toBe('PRAISE');
      expect(s.answer[1]!.text.match(/\n\d\. /g)).toHaveLength(3);
    }, 80);
    expect(asks.size).toBe(3);
  });

  it('d3: the things on which the answer rests stand in the case', () => {
    const things = ['pharmacy', ' hose', 'planning office', 'scale', 'screws', 'glue', 'lorry', 'sales office', 'shelves', 'thread', 'laundries', 'nurses', 'riders', 'binders', 'drivers', 'telephone', 'buyer is judged'];
    const used = new Set<string>();
    sweep(praise, (s) => {
      for (const x of things) if (say(s).includes(x)) {
        used.add(x);
        expect(s.prompt.text.toLowerCase(), x).toContain(x);
      }
    }, 80);
    expect(used.size).toBeGreaterThan(12);
  });
});
