import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/A73';
import { deskSuite } from './desk.suite';

describe('the written questions of A73', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A73.d1', 'A73.d2', 'A73.d3', 'A73.d4']));
  deskSuite(units, { theory: ['A73.d4'], noAccounts: ['A73.d1', 'A73.d3'] });
});
