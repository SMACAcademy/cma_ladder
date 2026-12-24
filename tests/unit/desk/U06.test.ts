import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U06';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

const nums = (t: string) => [...t.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));

describe('the written questions of U06', () => {
  theoryDesk(units);

  it('the misstatement is projected by value, and the advice follows', () => {
    const seen = new Set<boolean>();
    sweep(units[0]!, (s) => {
      const [whole = 0, sample = 0, found = 0, limit = 0] = nums(s.prompt.text);
      const projected = found * (whole / sample);
      expect(nums(s.answer[2]!.text)).toContain(projected);
      const over = projected > limit;
      expect(answerTextOf(s)).toContain(over ? 'cannot be accepted as it stands' : 'the balance can be accepted');
      seen.add(over);
    });
    expect(seen.size).toBe(2);
  });

  it('exactly one item is beyond the limit, and its reason fits the direction', () => {
    const seen = new Set<string>();
    sweep(units[1]!, (s) => {
      const limit = nums(s.prompt.text)[0]!;
      const expected = [...s.answer[0]!.text.matchAll(/expected\*\*: .*= ₹ ([\d,]+)\.$/gm)].map((m) => Number(m[1]!.replace(/,/g, '')));
      const rows = s.prompt.tables![0]!.rows;
      expect(expected).toHaveLength(2);
      const far = rows.filter((r, i) => Math.abs(nums(r[1]!)[0]! - expected[i]!) > limit);
      expect(far).toHaveLength(1);
      const item = far[0]![0]!;
      const less = nums(far[0]![1]!)[0]! < expected[rows.indexOf(far[0]!)]!;
      const text = s.answer[1]!.text;
      expect(text).toContain(`**Item**: ${item}.`);
      expect(/may be missing|not entered/.test(text)).toBe(less);
      seen.add(`${item}${less}`);
    });
    expect(seen.size).toBeGreaterThanOrEqual(6);
  });

  it('two techniques are explained, each with its use', () => {
    const seen = new Set<string>();
    sweep(units[2]!, (s) => {
      const heads = [...s.answer[0]!.text.matchAll(/^\d\. \*\*(.+?)\*\*/gm)].map((m) => m[1] as string);
      expect(heads).toHaveLength(4);
      expect(heads[1]).toBe(`${heads[0]}, use`);
      expect(heads[3]).toBe(`${heads[2]}, use`);
      seen.add(heads[0]!);
    });
    expect(seen.size).toBe(6);
  });
});
