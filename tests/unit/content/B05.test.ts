import { describe, expect, it } from 'vitest';
import { pack } from '@/content/B/B05.pack';
import { templates } from '@/generators/B/B05';
import { CHART_SCENES, SOURCE_SCENES } from '@/generators/B/B05.bank';
import { answerOf, build, find, templateChecks } from './B01.kit';

templateChecks('B05', templates, pack);

function matchCode(rows: string[][], says: Record<string, RegExp>): string {
  return rows
    .map((r) => `${r[0]?.charAt(0)}-${rows.findIndex((x) => says[r[0]?.slice(3) ?? '']?.test(x[1] ?? '')) + 1}`)
    .join(', ');
}

describe('B05 answers worked again from the printed question', () => {
  it('chart-match and chart-use follow the purpose of each graphic', () => {
    const says: Record<string, RegExp> = {
      'Line graph': /daily|Monthly/,
      'Bar chart': /each of seven|five separate/,
      'Pie chart': /divided|split/,
      Table: /[Ee]xact/,
      Flowchart: /steps|path/,
      'Organisation chart': /reports to|posts/,
    };
    for (let seed = 1; seed <= 120; seed++) {
      const q = build(find(templates, 'B05.chart-match'), seed);
      expect(answerOf(q), `match ${seed}`).toBe(matchCode(q.prompt.tables?.[0]?.rows ?? [], says));
      const u = build(find(templates, 'B05.chart-use'), seed);
      const name = Object.keys(says).find((k) => u.prompt.text.toLowerCase().includes(k.toLowerCase()));
      expect(u.options.filter((o) => says[name ?? '']?.test(o.text)).map((o) => o.text), `use ${seed}`).toEqual([answerOf(u)]);
    }
  });

  it('data-match follows who decides and who only carries out', () => {
    const says: Record<string, RegExp> = {
      'Data Principal': /whose/,
      'Data Fiduciary': /decides/,
      'Data Processor': /directs|instructions/,
      'Data Protection Board': /body/,
    };
    for (let seed = 1; seed <= 120; seed++) {
      const q = build(find(templates, 'B05.data-match'), seed);
      expect(answerOf(q), `seed ${seed}`).toBe(matchCode(q.prompt.tables?.[0]?.rows ?? [], says));
    }
  });

  it('no bar chart is offered against a trend or shares, and a named source is never called plagiarism', () => {
    for (const [text, is, , opts] of CHART_SCENES) if (is === 'line' || is === 'pie') expect(opts?.not, text).toContain('bar');
    for (const [text, is] of SOURCE_SCENES) {
      if (is === 'plag') expect(text).toMatch(/lets readers think|says nothing/);
      if (is === 'para' || is === 'quote') expect(text).toMatch(/names the|adds the source|speaker’s name/);
    }
  });

  it('the figures in the hand-written questions agree', () => {
    expect(18 - 11).toBe(7);
    expect((100 - 97) / (98 - 97)).toBe(3);
    expect(Math.round(((100 - 98) / 98) * 100)).toBe(2);
  });

  it('no repealed code is named anywhere', () => {
    const all = JSON.stringify(pack) + Array.from({ length: 60 }, (_, i) => templates.map((t) => JSON.stringify(build(find(templates, t.id), i + 1)))).join('');
    expect(all).not.toMatch(/Indian Penal Code|\bIPC\b|Evidence Act/);
  });
});
