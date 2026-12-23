import { expect, it } from 'vitest';
import { RESULT, pack } from '@/content/A/A28.pack';
import { templates } from '@/generators/A/A28';
import { describePack } from './A25.kit';

describePack(pack, templates, { cards: 12 });

it('A28 worked example, by hand', () => {
  // 1,10,000 + 5,000 − 85,000 = 30,000; 3 : 2 gives 18,000 and 12,000; 80,000 + 3,000 + 18,000 − 5,000 = 96,000
  expect(RESULT).toEqual({ profit: 30000, shares: [18000, 12000], balances: [96000, -96000] });
});
