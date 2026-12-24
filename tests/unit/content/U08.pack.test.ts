import { describe, expect, it } from 'vitest';
import { FIRM, pack } from '@/content/U/U08.pack';
import { templates } from '@/generators/U/U08';
import { theoryPack } from './U01.suite';

describe('U08 topic pack', () => {
  theoryPack(pack, templates);

  it('the worked example adds up', () => {
    const held = FIRM.held.reduce((a, b) => a + b, 0);
    expect(FIRM.held.length * FIRM.ceiling - held).toBe(FIRM.left);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['18 + 12 + 9 = 39', '**21**', '["Firm","39","21"]']) expect(text).toContain(s);
  });
});
