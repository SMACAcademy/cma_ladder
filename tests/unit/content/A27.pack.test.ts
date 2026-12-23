import { expect, it } from 'vitest';
import { COMMISSION, DUE, RESULT, pack } from '@/content/A/A27.pack';
import { templates } from '@/generators/A/A27';
import { describePack } from './A25.kit';

describePack(pack, templates, { cards: 12 });

it('A27 worked example, by hand', () => {
  // Sales 300 × 700 = 2,10,000; 6% = 12,600; stock 100 × (500 + 12,000/400) = 53,000
  // Profit 300 × (700 − 530) − 3,000 − 12,600 = 35,400; due 2,10,000 − 7,000 − 12,600 − 60,000 = 1,30,400
  expect([COMMISSION, RESULT.unsold, RESULT.stock, RESULT.profit, DUE]).toEqual([12600, 100, 53000, 35400, 130400]);
});
