import { describe, expect, it } from 'vitest';
import { STORY, STORY_TOTAL, pack } from '@/content/C/C01.pack';
import { templates } from '@/generators/C/C01';
import { packSuite } from './C01.suite';

describe('C01 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the workshop figures add up as the lesson and cards say', () => {
    expect(STORY.stools.sales - STORY.stools.cost).toBe(42000);
    expect(STORY.desks.sales - STORY.desks.cost).toBe(66000);
    expect(STORY.racks.sales - STORY.racks.cost).toBe(-12000);
    expect(STORY_TOTAL).toBe(96000);
  });
});
