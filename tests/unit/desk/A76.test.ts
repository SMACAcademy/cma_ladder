import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/A76';
import { deskSuite } from './desk.suite';

describe('the written questions of A76', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A76.d1', 'A76.d2', 'A76.d3', 'A76.d4']));
  deskSuite(units, { theory: ['A76.d4'], noAccounts: ['A76.d1', 'A76.d2', 'A76.d3'] });
});
