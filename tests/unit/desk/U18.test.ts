import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U18';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

describe('the written questions of U18', () => {
  theoryDesk(units);

  it('each company is decided one way, and the cases are never all alike', () => {
    sweep(units[0]!, (s) => {
      const text = answerTextOf(s);
      expect(text).toContain('**CARO applies**');
      expect(text).toContain('**CARO does not apply**');
    });
  });
});
