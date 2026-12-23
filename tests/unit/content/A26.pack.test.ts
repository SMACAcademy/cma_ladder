import { expect, it } from 'vitest';
import { RESULT, pack } from '@/content/A/A26.pack';
import { templates } from '@/generators/A/A26';
import { describePack } from './A25.kit';

describePack(pack, templates, { cards: 12 });

it('A26 worked example, by hand', () => {
  // 1,26,000 − 6,000 = 1,20,000; 5% = 6,000; 2% of 1,14,000 = 2,280; 5,000 + 6,000 + 6,000 − 3,500 = 13,500
  expect(RESULT).toMatchObject({ remaining: 120000, provision: 6000, discountProvision: 2280, net: 111720, change: 2500, charge: 13500 });
});
