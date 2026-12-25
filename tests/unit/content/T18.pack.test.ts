import { describe, expect, it } from 'vitest';
import { AVERAGE, DESK, FORTY, RUN, THIRTY, pack } from '@/content/T/T18.pack';
import { templates } from '@/generators/T/T18';
import { packSuite } from './C01.suite';

describe('T18 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson hold', () => {
    expect(RUN).toEqual([30, 20, 50, 40, 30, 40]);
    expect(AVERAGE).toBe(34.5);
    expect([THIRTY.sold.reduce((a, b) => a + b), THIRTY.left, THIRTY.profit]).toEqual([170, 10, 1700 + 10 - 1080]);
    expect([FORTY.sold.reduce((a, b) => a + b), FORTY.left, FORTY.profit]).toEqual([200, 40, 2000 + 40 - 1440]);
    expect(DESK.map((v) => [v.arrive, v.start, v.end, v.wait, v.idle])).toEqual([[4, 4, 9, 0, 4], [6, 9, 13, 3, 0], [15, 15, 18, 0, 2], [16, 18, 24, 2, 0], [19, 24, 26, 5, 0]]);
  });
});
