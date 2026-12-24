import { describe, expect, it } from 'vitest';
import { CASES, pack } from '@/content/U/U13.pack';
import { templates } from '@/generators/U/U13';
import { theoryPack } from './U01.suite';

describe('U13 topic pack', () => {
  theoryPack(pack, templates);

  it('the three companies of the worked example are judged by the limits', () => {
    const text = JSON.stringify(pack.lesson);
    for (const c of CASES) {
      expect((c.isPublic && (c.capital >= 50 || c.turnover >= 250)) || c.loans >= 100).toBe(c.needed);
      expect(text).toContain(`**${c.name}** is ${c.isPublic ? 'public' : 'private'}: capital ₹ ${c.capital} crore, turnover ₹ ${c.turnover} crore`);
    }
    expect(text.match(/\*\*Needed\.\*\*/g)).toHaveLength(2);
    expect((Date.UTC(2026, 4, 30) - Date.UTC(2026, 2, 31)) / 86_400_000).toBe(60);
  });
});
