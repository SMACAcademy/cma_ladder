import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U19';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

describe('the written questions of U19', () => {
  theoryDesk(units);

  it('one gap of the four is a material weakness, the one with no way out', () => {
    sweep(units[1]!, (s) => {
      const m = Number(/accounts is ₹ (\d+) lakh/.exec(s.prompt.text)![1]);
      const lines = s.prompt.text.split('\n').filter((l) => l.startsWith('- '));
      const weak = lines.filter((l) => Number(/error: ₹ (\d+)/.exec(l)![1]) > m && !l.includes('remote') && l.includes('No other control'));
      expect(weak).toHaveLength(1);
      const name = weak[0]!.slice(2).split('.')[0]!;
      expect(answerTextOf(s)).toContain(`${name[0]!.toLowerCase()}${name.slice(1)}.`);
      expect(answerTextOf(s).match(/\*\*Material weakness\*\*/g)).toHaveLength(1);
    });
  });
});
