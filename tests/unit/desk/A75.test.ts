import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/A75';
import { deskSuite } from './desk.suite';

describe('the written questions of A75', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A75.d1', 'A75.d2', 'A75.d3', 'A75.d4']));
  deskSuite(units, { theory: ['A75.d4'], noAccounts: ['A75.d1', 'A75.d2', 'A75.d3'] });
});
