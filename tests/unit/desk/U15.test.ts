import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U15';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

const n = (t: string | undefined) => Number((t ?? '').replace(/\D/g, ''));

describe('the written questions of U15', () => {
  theoryDesk(units);

  it('the count is worked back and written down from the printed figures', () => {
    sweep(units[1]!, (s) => {
      const money = [...s.prompt.text.matchAll(/₹ [\d,]+/g)].map((m) => n(m[0]));
      const [count, bought, sold, cost, price, sell, limit] = money as [number, number, number, number, number, number, number];
      const pct = n(/is (\d+)% of/.exec(s.prompt.text)![1]);
      const items = n(/are (\d+) old items/.exec(s.prompt.text)![1]);
      const back = count - bought + sold - (sold * pct) / 100;
      const down = items * (cost - price + sell);
      expect(answerTextOf(s)).toContain(`= ₹ ${back.toLocaleString('en-IN')}.`);
      expect(answerTextOf(s)).toContain(`= ₹ ${(back - down).toLocaleString('en-IN')}.`);
      expect(answerTextOf(s)).toContain(down > limit ? 'the opinion is qualified' : 'is below the materiality');
    });
  });
});
