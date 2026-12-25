import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/A77';
import { deskSuite } from './desk.suite';

describe('the written questions of A77', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A77.d1', 'A77.d2', 'A77.d3', 'A77.d4']));
  deskSuite(units, { theory: ['A77.d4'], noAccounts: ['A77.d1', 'A77.d3'] });
});
