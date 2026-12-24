import { describe, expect, it } from 'vitest';
import { amendedOverdraft, pack, passOverdraft } from '@/content/A/A31.pack';
import { templates } from '@/generators/A/A31';
import { packSuite } from './C01.suite';

describe('A31 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example', () => {
    expect(amendedOverdraft).toBe(24_000 + 12_200 - 6500 - 300);
    expect(passOverdraft).toBe(29_400 - 9000 + 14_000 + 2500);
  });
});
