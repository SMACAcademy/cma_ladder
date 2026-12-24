import { describe, expect, it } from 'vitest';
import { FLAT, PRINTED, Z, pack } from '@/content/F/F12.pack';
import { templates } from '@/generators/F/F12';
import { packSuite } from './C01.suite';

describe('F12 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the example and the flat firm come out as printed', () => {
    expect(Z).toBeCloseTo(0.18 + 0.28 + 0.396 + 0.72 + 1.2, 9);
    expect(FLAT).toBeCloseTo(-2.48, 9);
    const text = JSON.stringify(pack.lesson);
    expect(text).toContain('**2.78**, grey zone');
    expect(text).toContain('scores −2.48');
  });

  it('prints the weights of the model', () => {
    const steps = pack.lesson.find((b) => b.type === 'steps') as { steps: { title: string }[] };
    const titles = steps.steps.slice(0, 8).map((s) => Number(s.title.split('weight ')[1]!.replace('−', '-')));
    expect(titles).toEqual([PRINTED.dsri, PRINTED.gmi, PRINTED.aqi, PRINTED.sgi, PRINTED.depi, PRINTED.sgai, PRINTED.tata, PRINTED.lvgi]);
  });

  it('states one band for a weak F-score, the one that the written question uses', () => {
    expect(JSON.stringify(pack.lesson)).toContain('8 or 9 is strong, and one of 0 to 2 is weak');
  });
});
