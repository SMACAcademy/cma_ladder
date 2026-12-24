import { describe, expect, it } from 'vitest';
import { hours, net, pack, payback } from '@/content/D/D09.pack';
import { templates } from '@/generators/D/D09';
import { packSuite } from './C01.suite';

describe('D09 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the software robot hold', () => {
    // 4,800 bills of 5 minutes
    expect([hours, net, payback]).toEqual([400, 60_000, 5]);
  });
});
