import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U02.pack';
import { templates } from '@/generators/U/U02';
import { STANDARDS, byNo } from '@/generators/U/U02.standards';
import { answerOf, build, theorySuite } from './U01.suite';

describe('U02 Standards on Auditing: templates', () => {
  theorySuite(templates, pack);

  it('holds the 38 standards of the series 200 to 800, none twice, in the part of its hundred', () => {
    // Typed again from the list of ICAI, apart from the data file.
    const list = [200, 210, 220, 230, 240, 250, 260, 265, 299, 300, 315, 320, 330, 402, 450, 500, 501, 505, 510, 520, 530, 540, 550, 560, 570, 580, 600, 610, 620, 700, 701, 705, 706, 710, 720, 800, 805, 810];
    expect(STANDARDS.map((s) => s.no)).toEqual(list);
    for (const s of STANDARDS) expect(s.part).toBe(s.no < 500 ? 'plan' : s.no < 600 ? 'evidence' : 'report');
    expect(new Set(STANDARDS.map((s) => s.asks)).size).toBe(list.length);
  });

  it('a number asked for gets the subject of that number', () => {
    for (const id of ['U02.subject-of-a-planning-standard', 'U02.subject-of-an-evidence-standard', 'U02.subject-of-a-reporting-standard']) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        const no = Number(/SA (\d{3})/.exec(q.prompt.text)?.[1]);
        expect(answerOf(q).toLowerCase(), q.prompt.text).toBe(byNo(no).about.toLowerCase());
      }
    }
  });

  it('cases go to the standard whose words they use, read apart from the bank', () => {
    const want: [string, RegExp, string][] = [
      ['U02.which-planning-standard', /outside company, whose controls/, 'SA 402'],
      ['U02.which-planning-standard', /pollution laws/, 'SA 250'],
      ['U02.which-planning-standard', /surprise count/, 'SA 330'],
      ['U02.which-evidence-standard', /legal fees/, 'SA 501'],
      ['U02.which-evidence-standard', /number of flats/, 'SA 520'],
      ['U02.which-evidence-standard', /taken over from another firm/, 'SA 510'],
      ['U02.which-reporting-standard', /own audit department/, 'SA 610'],
      ['U02.which-reporting-standard', /opinion stays clean/, 'SA 706'],
      ['U02.which-reporting-standard', /chairperson’s letter/, 'SA 720'],
    ];
    const seen = new Set<string>();
    for (const [id, scene, key] of want) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (scene.test(q.prompt.text)) { expect(answerOf(q)).toContain(key); seen.add(key); }
      }
    }
    expect(seen.size).toBe(want.length);
  });

  it('no case asks for selected items where a letter to an outsider would point to confirmations as well', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'U02.which-evidence-standard', seed);
      if (/SA 50[01]/.test(answerOf(q))) expect(q.prompt.text).not.toMatch(/writes to|letter from/);
    }
  });
});
