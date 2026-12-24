import { describe, expect, it } from 'vitest';
import { culturePicture } from '@/content/S/S02.drawing';
import { pack } from '@/content/S/S02.pack';
import { templates } from '@/generators/S/S02';
import { packSuite } from './C01.suite';

describe('S02 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the lesson states both usages of goal and objective, and what they have in common', () => {
    const text = JSON.stringify(pack.lesson);
    for (const t of ['a goal is broad', '**close-ended**', '**open-ended**', 'Both usages agree on the rest', 'say which usage you follow']) expect(text).toContain(t);
  });

  it('the picture shows the four layers, the core last', () => {
    const svg = culturePicture();
    expect([...svg.matchAll(/font-weight="700">([^<]+)</g)].map((m) => m[1])).toEqual(['Values', 'Beliefs', 'Behaviours', 'Assumptions']);
  });
});
