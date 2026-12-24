import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U14';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

const n = (t: string | undefined) => Number((t ?? '').replace(/\D/g, ''));

describe('the written questions of U14', () => {
  theoryDesk(units);

  it('revenue and profit follow from the four findings', () => {
    sweep(units[1]!, (s) => {
      const get = (re: RegExp) => n(re.exec(s.prompt.text)![1]);
      const early = get(/Goods for (₹ [\d,]+)/);
      const advance = get(/advance of (₹ [\d,]+)/);
      const machine = get(/2026 for (₹ [\d,]+)|2025 for (₹ [\d,]+)/) || get(/2025 for (₹ [\d,]+)/);
      const share = s.prompt.text.includes('1 October 2025') ? 0.05 : 0.025;
      const profit = get(/before tax of (₹ [\d,]+)/) - early + get(/\(cost (₹ [\d,]+)\)/) - advance - get(/interest of (₹ [\d,]+)/) + machine - Math.round(machine * share);
      const text = answerTextOf(s);
      for (const x of [get(/revenue of (₹ [\d,]+)/) - early - advance, profit]) expect(text).toContain(`= ₹ ${x.toLocaleString('en-IN')}.`);
    });
  });
});
