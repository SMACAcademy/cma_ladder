import { describe, expect, it } from 'vitest';
import { structurePicture } from '@/content/S/S12.drawing';
import { pack } from '@/content/S/S12.pack';
import { templates } from '@/generators/S/S12';
import { packSuite } from './C01.suite';

describe('S12 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the picture has the boxes of three charts, and six crossings in the matrix', () => {
    const svg = structurePicture();
    expect([...svg.matchAll(/<rect /g)]).toHaveLength(5 + 4 + 5);
    expect([...svg.matchAll(/<circle /g)]).toHaveLength(6);
    for (const x of [...svg.matchAll(/<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)]) expect(Number(x[1]) + Number(x[2])).toBeLessThanOrEqual(364);
  });
});
