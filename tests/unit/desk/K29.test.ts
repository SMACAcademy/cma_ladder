import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K29';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('K29 written units', () => {
  it('belong to Paper 16, one of them a whole question, and the answer gives each directed box in its direction', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]);
    for (const u of units) {
      expect(u.paperId).toBe('P16');
      sweep(u, (s) => {
        const text = JSON.stringify(s.answer);
        for (const c of s.checkpoints) {
          const way = /, (adverse|favourable)$/.exec(c.label)?.[1];
          if (way) expect(text, c.label).toContain(`${c.value.toLocaleString('en-IN')} ${way}`);
        }
      });
    }
  });

  it('worked by hand: two reports on a scarce material', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['₹ 1,000 | ₹ 990 each', '3 kg at ₹ 180 | 8,100 kg at ₹ 183', '2 hours at ₹ 80 | 5,440 hours at ₹ 80', '₹ 60 | as the standard']);
    expect(s.prompt.text).toMatch(/enough for 2,700 .* and 2,660 cable drums .* rent of ₹ 22,500 .* save 60% of/s);
    const actual = 2660 * (990 - 60) - 8100 * 183 - 5440 * 80;
    expect(values(s)).toEqual({ budget: 2700 * 240, volume: 9600, usual: 120 * 180, relevant: 120 * 260, actual, saving: 72 * 260 });
    expect(actual).toBe(648_000 - 9600 - 26_600 - 24_300 - 21_600 - 9600);
  });

  it('both reports end at the same contribution, and the offer is taken in some months only', () => {
    const ends = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s);
      expect(v.relevant).toBe(v.usual! + v.volume!);
      ends.add(/\*\*(Accept|Do not accept)/.exec(JSON.stringify(s.answer))![1]!);
    });
    expect(ends.size).toBe(2);
  });

  it('worked by hand: one figure for a works manager', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toMatch(/made 4,500 .*: ₹ 30,000 adverse/);
    const works = 100 * 93 - 80 * 95 + 4000;
    expect(values(s)).toEqual({ revision: 4500 * (12 + 5), buyer: 2 * 17_900, use: 9300, works, total: 76_500 - 35_800 - works - 5000 });
  });

  it('worked by hand: which stops should be cured?', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['140 | 260', '₹ 120 | ₹ 110', '3 | 2', '1,130', '350']);
    expect(values(s)).toEqual({ idle1: 16_800, idle2: 28_600, hours: 84, possible: 28, more: 25, gain: 25 * 780 });
    expect(s.checkpoints.find((c) => c.id === 'possible')!.fromOwn!({ hours: 60 })).toBe(20);
    const ends = new Set<string>();
    sweep(unit(3), (x) => ends.add(`${/\*\*Sign (the|no) contract/.exec(JSON.stringify(x.answer))![1]} ${values(x).more === values(x).possible}`));
    expect(ends.size).toBe(4);
  });

  it('worked by hand: a cheap lot, good by the books and bad for the firm', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s).slice(0, 2)).toEqual(['26 kg at ₹ 35 | 13,236 kg at ₹ 31', '3 hours at ₹ 190 | 1,620 hours at ₹ 190']);
    const [cheap, waste, slow] = [4 * 13_236, (13_236 - 496 * 26) * 35, 540 * 3 - 496 * 3 - 15];
    expect(values(s)).toEqual({ cheap, waste, usual: cheap - waste - slow * 190, hour: 630, real: slow * 630 + waste - cheap });
    const ends = new Set<string>();
    sweep(unit(4), (x) => ends.add(x.checkpoints.filter((c) => /in all/.test(c.label)).map((c) => c.label.split(', ').at(-1)).join(' ')));
    expect(ends.size).toBe(3);
  });

  it('the remark on repairs fits what was spent on them', () => {
    const seen = new Set<string>();
    sweep(units[1]!, (s) => {
      const [, plan, , spent] = s.prompt.tables![0]!.rows[2]!.map((x) => Number(x.replace(/[₹ ,]/g, '')));
      const word = /\*\* (Less|More) money spent on them/.exec(s.answer.at(-1)!.text)![1]!;
      expect(word).toBe(spent! < plan! ? 'Less' : 'More');
      seen.add(word);
    });
    expect(seen.size).toBe(2);
  });
});
