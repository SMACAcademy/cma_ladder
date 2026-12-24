import { describe, expect, it } from 'vitest';
import { DEAL, FAIR, GROSS, PLAN, START, pack } from '@/content/A/A51.pack';
import { templates } from '@/generators/A/A51';
import { packSuite } from './C01.suite';

describe('A51 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the worked example agrees with a hand working', () => {
    // 2,48,600 for the rents, 30,040 for the guarantee, 15,020 for the rest of the residual value.
    expect(START).toBe(2_78_640);
    expect(FAIR).toBe(2_93_660);
    expect(GROSS - FAIR).toBe(66_340);
    // 27,864; then 2,06,504 at 10%; then what is left of 1,40,000 after 1,27,154.
    expect(PLAN.map((y) => y.finance)).toEqual([27_864, 20_650, 12_846]);
    expect(PLAN.map((y) => y.closing)).toEqual([2_06_504, 1_27_154, 0]);
    // All charges together are the payments less the first liability.
    expect(PLAN.reduce((s, y) => s + y.finance, 0)).toBe(DEAL.rent * 3 + DEAL.own - START);
  });
});
