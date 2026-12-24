import { describe, expect, it } from 'vitest';
import { SAREES, TRUE_RESULT, pack } from '@/content/U/U01.pack';
import { templates } from '@/generators/U/U01';
import { theoryPack } from './U01.suite';

describe('U01 topic pack', () => {
  theoryPack(pack, templates);

  it('the worked example adds up', () => {
    expect(TRUE_RESULT).toBe(-30_000);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['₹ 60,000 − ₹ 90,000', 'a loss of ₹ 30,000', `₹ ${SAREES.clerk} too much`]) expect(text).toContain(s);
  });
});
