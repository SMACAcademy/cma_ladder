import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U16';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

const n = (t: string | undefined) => Number((t ?? '').replace(/\D/g, ''));

describe('the written questions of U16', () => {
  theoryDesk(units);

  it('debtors, allowance, bank and profit follow from the printed findings', () => {
    sweep(units[1]!, (s) => {
      const t = s.prompt.text;
      const get = (re: RegExp) => n(re.exec(t)![1]);
      const right = get(/receivables of (₹ [\d,]+)/) - get(/invoice of (₹ [\d,]+)/);
      const lost = get(/owes (₹ [\d,]+)/);
      const add = lost + ((right - lost) * get(/allowance of (\d+)%/)) / 100 - get(/doubtful debts of (₹ [\d,]+)/);
      const text = answerTextOf(s);
      expect(add).toBeGreaterThan(0);
      for (const x of [right, add, get(/balance of (₹ [\d,]+)/) + get(/Cheques of (₹ [\d,]+), paid in/) - get(/Cheques of (₹ [\d,]+), sent/), get(/invoice of (₹ [\d,]+)/) + add]) expect(text).toContain(`= ₹ ${x.toLocaleString('en-IN')}.`);
    });
  });
});
