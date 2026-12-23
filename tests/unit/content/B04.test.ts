import { describe, expect, it } from 'vitest';
import { pack } from '@/content/B/B04.pack';
import { templates } from '@/generators/B/B04';
import { STAGE_SCENES, TOOL_SCENES } from '@/generators/B/B04.bank';
import { answerOf, build, find, templateChecks } from './B01.kit';

templateChecks('B04', templates, pack);

/** The stages written out again, apart from the bank. */
const STAGES = ['Denial', 'Defence', 'Minimisation', 'Acceptance', 'Adaptation', 'Integration'];

describe('B04 answers worked again from the printed question', () => {
  it('stage order and stage neighbours follow the model', () => {
    for (let seed = 1; seed <= 120; seed++) {
      const q = build(find(templates, 'B04.stage-order'), seed);
      const rows = [...(q.prompt.tables?.[0]?.rows ?? [])].sort((a, b) => STAGES.indexOf(a[1] ?? '') - STAGES.indexOf(b[1] ?? ''));
      expect(answerOf(q), `order ${seed}`).toBe(rows.map((r) => r[0]).join(', '));
      const n = build(find(templates, 'B04.stage-next'), seed);
      const m = /immediately (after|before) “(.+)”/.exec(n.prompt.text);
      expect(answerOf(n), `next ${seed}`).toBe(STAGES[STAGES.indexOf(m?.[2] ?? '') + (m?.[1] === 'after' ? 1 : -1)]);
    }
  });

  it('stage-match: each remark shows its stage', () => {
    const says: Record<string, RegExp> = {
      Denial: /I see none|never come up/,
      Defence: /theirs is wrong|inferior/,
      Minimisation: /the same|too small/,
      Acceptance: /as valid as|respect that custom/,
      Adaptation: /their way|have changed how/,
      Integration: /both/i,
    };
    for (let seed = 1; seed <= 120; seed++) {
      const q = build(find(templates, 'B04.stage-match'), seed);
      const rows = q.prompt.tables?.[0]?.rows ?? [];
      const code = rows.map((r) => {
        const stage = r[0]?.slice(3) ?? '';
        const hits = rows.map((x, i) => (says[stage]?.test(x[1] ?? '') ? i + 1 : 0)).filter(Boolean);
        // "Their way is as valid as mine" also carries "their way": acceptance wins there.
        const pick = hits.find((i) => stage !== 'Adaptation' || !/as valid as/.test(rows[i - 1]?.[1] ?? ''));
        return `${r[0]?.charAt(0)}-${pick}`;
      });
      expect(answerOf(q), `seed ${seed}`).toBe(code.join(', '));
    }
  });

  it('scenes cover every stage and tool, and voice-only scenes say so', () => {
    expect(STAGES.map((s) => STAGE_SCENES.filter((x) => x[1] === ({ Denial: 'denial', Defence: 'defence', Minimisation: 'min', Acceptance: 'accept', Adaptation: 'adapt', Integration: 'integ' } as Record<string, string>)[s]).length)).toEqual([2, 2, 2, 2, 2, 2]);
    expect(new Set(TOOL_SCENES.map((s) => s[1])).size).toBe(7);
    for (const [text, is] of TOOL_SCENES) {
      if (is === 'voip') expect(text).toMatch(/voice alone/);
      if (is === 'video') expect(text).toMatch(/see and hear|on screen/);
    }
  });
});
