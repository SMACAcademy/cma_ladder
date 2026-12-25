import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V17';
import { deskSuite } from './desk.suite';
import { line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V17.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const ask = (text: string, x: RegExp) => Number(x.exec(text)![1]!.replace(/,/g, ''));

describe('worked by hand from the printed figures', () => {
  it('the chain: the statement adds up in all three columns, and the price lies on either side', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      for (const col of [1, 2, 3]) {
        const x = (l: RegExp) => line(s, /Profit of three/, l, col);
        expect(x(/^Sales/) - x(/Variable/)).toBeCloseTo(x(/^Contribution/), 2);
        expect(x(/^Contribution/) - x(/Fixed/) - x(/Interest/)).toBeCloseTo(x(/before tax/), 2);
        expect(x(/before tax/) - x(/Tax at/)).toBeCloseTo(x(/after tax/), 2);
      }
      expect(line(s, /Profit of three/, /after tax/, 2)).toBe(c.pat);
      expect(c.low!).toBeLessThan(c.value!);
      expect(ask(s.prompt.text, /trades at ₹ ([\d,]+)/)).toBeGreaterThan(c.low!);
      seen.add(s.answer[5]!.text.includes('**below**') ? 'below' : 'above');
    });
    expect(seen.size).toBe(2);
  });

  it('the pair: the higher return comes from borrowing, and all three verdicts occur', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const rows = s.answer[0]!.tables![0]!.rows;
      const v = (i: number, col: number) => Number(rows[i]![col]!.replace(/[*%,]/g, ''));
      for (const col of [1, 2]) expect(v(0, col) * v(1, col) * v(3, col)).toBeCloseTo(v(4, col), 6);
      expect(v(4, 1)).toBeGreaterThan(v(4, 2));
      expect(v(2, 1)).toBeLessThan(v(2, 2));
      const t = s.answer[3]!.text;
      seen.add(t.includes('Neither') ? 'neither' : t.includes('covered in full') ? 'part' : 'full');
    });
    expect([...seen].sort()).toEqual(['full', 'neither', 'part']);
  });

  it('lasting earnings: the broker is too high every time, and the verdict turns in some cases only', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const naive = ask(s.prompt.text, /is worth ₹ ([\d,]+)/);
      expect(naive).toBeGreaterThan(c.value!);
      expect(naive).toBeGreaterThan(ask(s.prompt.text, /trades at ₹ ([\d,]+)/));
      seen.add(s.answer[4]!.text.includes('turns round'));
    });
    expect(seen.size).toBe(2);
  });

  it('the committee: every stage and every verdict comes up', () => {
    const [stages, verdicts] = [new Set<string>(), new Set<string>()];
    sweep(unit(4), (s) => {
      stages.add(/Stage: ([^*]+)\*\*/.exec(s.answer[0]!.text)![1]!);
      s.answer.slice(1).forEach((a) => verdicts.add(/\) ([^.]+)\.\*\*/.exec(a.text)![1]!));
    });
    expect(stages.size).toBe(5);
    expect([...verdicts].sort()).toEqual(['Not proved', 'Right', 'Right, as a rule', 'Wrong']);
  });
});
