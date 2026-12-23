import { describe, expect, it } from 'vitest';
import { DESK_PAPERS, deskUnit, deskUnits } from '@/desk';
import { allTopicIds } from '@/generated/catalogue';

describe('loading the written units', () => {
  it('gives each paper its units in course order, every one from a topic of the course', async () => {
    expect(DESK_PAPERS).toContain('P08');
    for (const paperId of DESK_PAPERS) {
      const units = await deskUnits(paperId);
      expect(units.length).toBeGreaterThan(0);
      expect(units.every((u) => u.paperId === paperId)).toBe(true);
      const places = units.map((u) => allTopicIds.indexOf(u.topicId));
      expect(places).not.toContain(-1);
      expect(places).toEqual([...places].sort((a, b) => a - b));
    }
    expect(await deskUnits('P01')).toEqual([]);
  });

  it('finds one unit by its id, and nothing for an id that is not one', async () => {
    expect((await deskUnit('C10.d2'))?.topicId).toBe('C10');
    for (const id of ['C10.d99', 'L01.d1', 'nope', '', 'constructor.d1']) expect(await deskUnit(id)).toBeUndefined();
  });
});
