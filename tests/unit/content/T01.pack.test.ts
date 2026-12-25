import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T01.pack';
import { templates } from '@/generators/T/T01';
import { packSuite } from './C01.suite';

describe('T01 topic pack', () => {
  packSuite(pack, templates, 15);

  it('is marked as theory and stands in the first module', () => {
    expect(pack.topic.theory).toBe(true);
    expect([pack.topic.unitId, pack.topic.courseId]).toEqual(['P09-M1', 'P09']);
  });

  it('the drawing uses only the colour of the text and names all parts', () => {
    const d = pack.lesson.find((b) => b.type === 'diagram')!;
    expect(d.svg).not.toMatch(/#[0-9a-f]{3}|rgb|fill="(?!none|currentColor)/i);
    for (const word of ['Inputs', 'Conversion', 'Outputs', 'Feedback and control']) expect(d.svg).toContain(word);
  });
});
