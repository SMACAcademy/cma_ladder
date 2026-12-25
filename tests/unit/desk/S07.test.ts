import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/S07';
import { deskSuite } from './desk.suite';
import { theorySuite } from './S01.kit';

deskSuite(units, { theory: units.map((u) => u.id) });
theorySuite(units, { scenes: 5, ends: 3 });

describe('S07.d2', () => {
  it('names the three ways to an advantage in one of its second parts', () => {
    const answers = Array.from({ length: 100 }, (_, i) => deskSheet(units[1]!, i + 1).answer[1]!.text).filter((t) => t.includes('Cost leadership'));
    expect(answers.length).toBeGreaterThan(10);
    for (const a of answers) expect(a).toMatch(/\*\*Cost leadership\.[^]*\*\*Differentiation\.[^]*\*\*Focus\./);
  });
});

describe('S07.d1', () => {
  it('gives a verdict on each of the four forces', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const points = deskSheet(units[0]!, seed).answer[0]!.text.split('\n').slice(1);
      for (const p of points) expect(p).toMatch(/\b(strong|weak|growing|mixed|present)\b[^.]*(because|:)/);
    }
  });

  it('claims nothing about rivalry that the case does not say', () => {
    const answers = Array.from({ length: 100 }, (_, i) => deskSheet(units[0]!, i + 1).answer[1]!.text).join('\n');
    expect(answers).toMatch(/each is so busy that/);
    expect(answers).not.toMatch(/found their places/);
  });
});
