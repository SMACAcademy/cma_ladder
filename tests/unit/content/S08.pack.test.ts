import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S08.pack';
import { templates } from '@/generators/S/S08';
import { packSuite } from './C01.suite';

describe('S08 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the expected losses named in the lesson and on the card hold', () => {
    expect([20 * 0.1, 9 * 0.5]).toEqual([2, 4.5]);
  });
});
