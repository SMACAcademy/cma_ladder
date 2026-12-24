import { describe, expect, it } from 'vitest';
import { STORY, pack } from '@/content/U/U09.pack';
import { templates } from '@/generators/U/U09';
import { theoryPack } from './U01.suite';

describe('U09 topic pack', () => {
  theoryPack(pack, templates);

  it('the worked example keeps the days and the years of the Act', () => {
    const days = (Date.parse(STORY.boardUntil) - Date.parse(STORY.registered)) / 86_400_000;
    expect(days).toBe(30);
    expect([STORY.termUntil - STORY.firstMeeting, STORY.firmUntil - STORY.termUntil, STORY.back - STORY.firmUntil]).toEqual([5, 5, 5]);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['8 July 2026', '**2032**', '**2037**', '**2042**']) expect(text).toContain(s);
  });

  it('dates on the cards are counted rightly', () => {
    const plus = (from: string, n: number) => new Date(Date.parse(from) + n * 86_400_000).toISOString().slice(0, 10);
    expect(plus('2026-04-01', 180)).toBe('2026-09-28');
    // 1 April itself is not counted, as in the cost audit topic (U12).
    expect(JSON.stringify(pack.cards)).toContain('by 28 September');
    expect(plus('2026-06-01', 60)).toBe('2026-07-31');
    expect(plus('2026-03-02', 60)).toBe('2026-05-01');
    expect(plus('2026-03-02', 90)).toBe('2026-05-31');
  });
});
