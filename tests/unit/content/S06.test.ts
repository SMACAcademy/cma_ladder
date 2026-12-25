import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S06.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/S/S06';
import { CHANGES, DRIVERS, ECONOMY, KEY, PESTEL, SCENARIOS, SHOCKS } from '@/generators/S/S06.factors';
import { ENVIRONMENT, LAYERS, LAYER_ITEMS, MARKS, RIVALS, TOOL_ITEMS } from '@/generators/S/S06.layers';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';
import { sortedSuite } from './S06.kit';

const num = (s: string) => Number(s.replace(/,/g, ''));

describe('S06 the business environment and PESTEL: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'S06.closest-rival': (q) => {
        const rows = q.prompt.tables![0]!.rows;
        const twins = rows.slice(1).filter((r) => r.slice(1, 4).join() === rows[0]!.slice(1, 4).join());
        return twins.length === 1 ? twins[0]![0]! : 'none';
      },
      'S06.exchange-rate-and-profit': (q) => {
        const [sell, buy] = [...q.prompt.text.matchAll(/\$ ([\d,]+)/g)].map((m) => num(m[1]!));
        const [before, after] = [...q.prompt.text.matchAll(/₹ (\d+)/g)].map((m) => num(m[1]!));
        const gain = (sell! - buy!) * (after! - before!);
        return `Profit ${gain > 0 ? 'rises' : 'falls'} by ₹ ${Math.abs(gain).toLocaleString('en-IN')}`;
      },
      'S06.driver-for-the-scenarios': (q) => {
        const high = q.prompt.tables![0]!.rows.filter((r) => Math.min(Number(r[1]), Number(r[2])) >= 7);
        return high.length === 1 ? high[0]![0]! : 'none';
      },
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { ENVIRONMENT, LAYERS, RIVALS, PESTEL, ECONOMY, DRIVERS, SCENARIOS }, scenes: { SHOCKS, KEY } });
  sortedSuite({
    MARKS: { items: MARKS, names: { complex: /complex/i, dynamic: /dynamic/i, multi: /facet/i, far: /far-reaching/i } },
    LAYER_ITEMS: { items: LAYER_ITEMS, names: { macro: /macro/i, industry: /industry/i, market: /competitor|market/i, inside: /inside/i } },
    TOOL_ITEMS: { items: TOOL_ITEMS, names: { pestel: /pestel/i, forces: /force/i, groups: /group/i, segments: /segment/i } },
    CHANGES: { items: CHANGES, names: { P: /politic/i, E: /econom/i, S: /social/i, T: /technolog/i, N: /environment/i, L: /\blaw|legal/i } },
  });

  it('scan with a gap: five different factors are listed and every factor is missing at times', () => {
    const met = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S06.gap-in-the-scan', seed);
      const listed = q.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => CHANGES.find((c) => c.short === l.slice(2))!.is);
      expect(new Set(listed).size).toBe(5);
      const gone = (['P', 'E', 'S', 'T', 'N', 'L'] as const).filter((k) => !listed.includes(k));
      expect(gone).toHaveLength(1);
      expect(answerOf(q)).toBe({ P: 'Political', E: 'Economic', S: 'Social', T: 'Technological', N: 'Environmental (green)', L: 'Legal' }[gone[0]!]);
      met.add(gone[0]!);
    }
    expect(met.size).toBe(6);
  });

  it('a case that could be argued for a factor is not offered when this factor is asked for or missing', () => {
    const LABEL = { P: 'political', E: 'economic', S: 'social', T: 'technological', N: 'environmental', L: 'legal' } as const;
    const doubtful = CHANGES.filter((c) => c.avoid !== undefined);
    expect(doubtful.length).toBeGreaterThan(3);
    for (let seed = 1; seed <= 400; seed++) {
      const [picked, gap] = ['S06.pick-the-factor', 'S06.gap-in-the-scan'].map((id) => build<McqQuestion>(templates, id, seed)) as [McqQuestion, McqQuestion];
      for (const c of doubtful) {
        if (picked.options.some((o) => o.text === c.short)) for (const k of c.avoid!) expect(picked.prompt.text).not.toContain(`**${LABEL[k]}**`);
        if (gap.prompt.text.includes(`- ${c.short}\n`)) for (const k of c.avoid!) expect(answerOf(gap).toLowerCase()).not.toContain(LABEL[k]);
      }
    }
  });

  it('exchange rate: gains and losses both come up, with a dearer and with a cheaper dollar', () => {
    const met = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S06.exchange-rate-and-profit', seed);
      const [a, b] = [...q.prompt.text.matchAll(/₹ (\d+)/g)].map((m) => Number(m[1]));
      met.add(`${b! > a!} ${answerOf(q).split(' ')[1]}`);
    }
    expect(met.size).toBe(4);
  });

  it('scenario table: the wrong options are the top impact, the top uncertainty and the middle', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S06.driver-for-the-scenarios', seed);
      const rows = q.prompt.tables![0]!.rows;
      const top = (c: number) => rows.reduce((a, b) => (Number(b[c]) > Number(a[c]) ? b : a))[0];
      const wrong = (re: RegExp) => q.options.find((o) => o.id === q.errors.find((e) => re.test(e.mistake))!.value)!.text;
      expect(wrong(/highest impact/)).toBe(top(1));
      expect(wrong(/highest uncertainty/)).toBe(top(2));
    }
  });
});
