import { describe, expect, it } from 'vitest';
import { bagConfidence, bagLift, confidence, lift, pack, support } from '@/content/D/D07.pack';
import { templates } from '@/generators/D/D07';
import { packSuite } from './C01.suite';

describe('D07 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the tea shop hold', () => {
    expect([support, confidence, lift, bagConfidence, bagLift]).toEqual([18, 45, 1.5, 90, 1]);
  });
});
