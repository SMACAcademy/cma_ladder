import { describe, expect, it } from 'vitest';
import { RISKS, pack } from '@/content/U/U04.pack';
import { templates } from '@/generators/U/U04';
import { theoryPack } from './U01.suite';

describe('U04 topic pack', () => {
  theoryPack(pack, templates);

  it('the worked example holds the audit risk at 4%', () => {
    const { accept, inherent, controlPlanned, detectionPlanned, controlFound, detectionFound } = RISKS;
    expect((inherent * controlPlanned * detectionPlanned) / 10_000).toBe(accept);
    expect((inherent * controlFound * detectionFound) / 10_000).toBe(accept);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['4% ÷ 20% = **20%**', '4% ÷ 40% = **10%**']) expect(text).toContain(s);
  });

  it('teaches teeming and lading with its signs and its remedy', () => {
    const text = JSON.stringify(pack.lesson);
    for (const s of ['teeming and lading', 'lapping', '**Signs**', '**Remedy**']) expect(text).toContain(s);
  });
});
